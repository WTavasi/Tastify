import { DatabaseSync } from 'node:sqlite';
import { suits } from './diets.js';
import { suggest, SUGGESTIONS } from './suggestions.js';

/** How much a match counts, in the order of dish_index's columns. A name matters most and a story least. */
const WEIGHTS = '0, 12, 8, 6, 5, 4, 3, 1';
const SORTS = { relevance: 'd.name', name: 'd.name', quickest: 'minutes IS NULL, minutes, d.name' };

/** Matches the start of a word, with or without a plural "s". Single characters must match exactly. */
const matchWord = (word) => {
  if (word.length === 1) return `"${word}"`;
  return word.length > 4 && word.endsWith('s')
    ? `("${word}"* OR "${word.slice(0, -1)}"*)`
    : `"${word}"*`;
};
/** Only letters and numbers reach here, so a word can never change the query's meaning. */
const matchAll = (words, { stories = true } = {}) =>
  `${stories ? '' : '{name other_names places families recipes ingredients} : '}(${words.map(matchWord).join(' AND ')})`;

/** The only module that knows how dishes are stored. Everything it returns is plain data. */
export function openCatalogue(file) {
  const db = new DatabaseSync(file, { readOnly: true });
  const all = (sql) => {
    const query = db.prepare(sql);
    return (...values) => query.all(...values).map((row) => ({ ...row }));
  };

  const regions = all(`
    SELECT r.slug, r.name, count(DISTINCT dc.dish) AS dishCount
    FROM region r LEFT JOIN country c ON c.region = r.slug LEFT JOIN dish_country dc ON dc.country = c.slug
    GROUP BY r.slug ORDER BY r.position`)();
  const countries = all(`
    SELECT c.slug, c.name, c.region, count(dc.dish) AS dishCount
    FROM country c LEFT JOIN dish_country dc ON dc.country = c.slug GROUP BY c.slug ORDER BY c.name`)();
  const families = all('SELECT slug, name, headline, intro FROM family ORDER BY name')();
  const diets = all('SELECT DISTINCT diet FROM recipe_diet ORDER BY diet')().map(
    ({ diet }) => diet,
  );
  const ingredients = all(`
    SELECT k.slug, k.name, k.also, k.is_a AS isA, k.basic, count(DISTINCT r.dish) AS dishCount
    FROM known_ingredient k LEFT JOIN recipe_ingredient ri ON ri.ingredient = k.slug LEFT JOIN recipe r ON r.id = ri.recipe
    GROUP BY k.slug ORDER BY k.name`)().map((row) => ({
    ...row,
    also: JSON.parse(row.also),
    basic: row.basic === 1,
  }));

  const dishRow = all('SELECT * FROM dish WHERE slug = ?');
  const allDishes = all('SELECT * FROM dish ORDER BY name');
  const quickestOf = all('SELECT min(minutes) AS minutes FROM recipe WHERE dish = ?');
  const originsOf = all(`
    SELECT c.slug, c.name, r.slug AS regionSlug, r.name AS regionName
    FROM dish_country dc JOIN country c ON c.slug = dc.country JOIN region r ON r.slug = c.region
    WHERE dc.dish = ? ORDER BY dc.position`);
  const familiesOf = all(
    'SELECT f.slug, f.name FROM dish_family df JOIN family f ON f.slug = df.family WHERE df.dish = ? ORDER BY f.name',
  );
  const sourcesOf = all('SELECT title, url FROM story_source WHERE dish = ? ORDER BY rowid');
  const variationsOf = all(
    'SELECT slug, name, place, cooked, tastes, difference FROM variation WHERE dish = ? ORDER BY rowid',
  );
  const recipesOf = all(`
    SELECT id, title, author, url, video, minutes, time_note AS timeNote, serves, difficulty, summary, variation
    FROM recipe WHERE dish = ? ORDER BY id`);
  const dietsOf = all('SELECT diet FROM recipe_diet WHERE recipe = ? ORDER BY diet');
  const ingredientsOf = all(
    'SELECT amount, item FROM ingredient WHERE recipe = ? ORDER BY position',
  );
  const relatedOf = all('SELECT related, why FROM related_dish WHERE dish = ? ORDER BY rowid');
  const flavoursOf = all(`
    SELECT DISTINCT k.slug, k.name FROM recipe r JOIN recipe_ingredient ri ON ri.recipe = r.id
    JOIN known_ingredient k ON k.slug = ri.ingredient WHERE r.dish = ? AND k.basic = 0 ORDER BY k.slug`);
  const indexed = all('SELECT count(*) AS total FROM dish_index WHERE dish_index MATCH ?');
  const searchable = all(
    'SELECT name, other_names AS otherNames, places, families, recipes, ingredients FROM dish_index',
  );

  const toCard = (row) => ({
    slug: row.slug,
    name: row.name,
    summary: row.summary,
    facts: JSON.parse(row.facts),
    photo: JSON.parse(row.photo),
    quickestMinutes: quickestOf(row.slug)[0].minutes,
    origins: originsOf(row.slug).map(({ regionSlug, regionName, ...country }) => ({
      ...country,
      region: { slug: regionSlug, name: regionName },
    })),
  });

  /** SQL for the filters. One recipe has to meet all the recipe filters, or a quick one could vouch for a slow one. */
  function conditions({
    words = [],
    stories,
    region,
    country,
    family,
    diets: wanted = [],
    maxMinutes,
    ingredients: using = [],
  }) {
    const dish = [];
    const recipe = [];
    const values = { dish: [], recipe: [] };
    const add = (list, key, sql, value) => {
      list.push(sql);
      values[key].push(value);
    };
    if (words.length)
      add(
        dish,
        'dish',
        'd.slug IN (SELECT dish FROM dish_index WHERE dish_index MATCH ?)',
        matchAll(words, { stories }),
      );
    if (region)
      add(
        dish,
        'dish',
        'EXISTS (SELECT 1 FROM dish_country dc JOIN country c ON c.slug = dc.country WHERE dc.dish = d.slug AND c.region = ?)',
        region,
      );
    if (country)
      add(
        dish,
        'dish',
        'EXISTS (SELECT 1 FROM dish_country WHERE dish = d.slug AND country = ?)',
        country,
      );
    if (family)
      add(
        dish,
        'dish',
        'EXISTS (SELECT 1 FROM dish_family WHERE dish = d.slug AND family = ?)',
        family,
      );
    if (maxMinutes) add(recipe, 'recipe', 'r.minutes <= ?', maxMinutes);
    for (const diet of wanted)
      add(
        recipe,
        'recipe',
        'EXISTS (SELECT 1 FROM recipe_diet WHERE recipe = r.id AND diet IN (SELECT value FROM json_each(?)))',
        JSON.stringify(suits(diet)),
      );
    for (const slug of using)
      add(
        recipe,
        'recipe',
        'EXISTS (SELECT 1 FROM recipe_ingredient WHERE recipe = r.id AND ingredient = ?)',
        slug,
      );
    return {
      sql: ['r.dish = d.slug', ...dish, ...recipe].join(' AND '),
      values: [...values.dish, ...values.recipe],
    };
  }

  function listDishes({ sort = 'relevance', page = 1, pageSize = 20, ...filters } = {}) {
    const { sql, values } = conditions(filters);
    const from = `FROM dish d JOIN recipe r ON ${sql}`;
    const totalItems = db
      .prepare(`SELECT count(DISTINCT d.slug) AS total ${from}`)
      .get(...values).total;
    const ranked = sort === 'relevance' && filters.words?.length;
    const order = ranked
      ? `(SELECT bm25(dish_index, ${WEIGHTS}) FROM dish_index WHERE dish_index MATCH ? AND dish = d.slug), d.name`
      : SORTS[sort];
    const rows = db
      .prepare(
        `SELECT d.*, min(r.minutes) AS minutes ${from} GROUP BY d.slug ORDER BY ${order} LIMIT ? OFFSET ?`,
      )
      .all(
        ...values,
        ...(ranked ? [matchAll(filters.words, filters)] : []),
        pageSize,
        (page - 1) * pageSize,
      );
    return {
      data: rows.map(toCard),
      pagination: { page, pageSize, totalItems, totalPages: Math.ceil(totalItems / pageSize) },
    };
  }

  /** Dishes with a recipe using some of the ingredients, best first, each with the ones it uses. */
  function dishesUsingSome({ ingredients: wanted, ...filters }) {
    const { sql, values } = conditions(filters);
    const rows = db
      .prepare(
        `
      SELECT d.*, group_concat(ri.ingredient) AS uses FROM dish d JOIN recipe r ON ${sql}
      JOIN recipe_ingredient ri ON ri.recipe = r.id AND ri.ingredient IN (${wanted.map(() => '?')})
      GROUP BY r.id ORDER BY count(*) DESC, d.name`,
      )
      .all(...values, ...wanted);
    const best = new Map();
    for (const row of rows)
      if (!best.has(row.slug)) best.set(row.slug, { ...toCard(row), uses: row.uses.split(',') });
    return [...best.values()];
  }

  /** What each dish shares with others is fixed once built, so it is only read once. */
  const traits = allDishes().map((row) => ({
    slug: row.slug,
    families: familiesOf(row.slug),
    origins: toCard(row).origins,
    ingredients: flavoursOf(row.slug),
  }));

  /** Dishes picked by hand come first. Shared families, places and ingredients fill the rest. */
  function relatedTo(slug) {
    const picked = relatedOf(slug).map(({ related, why }) => ({ slug: related, why }));
    const taken = new Set([slug, ...picked.map((item) => item.slug)]);
    const found = suggest(
      traits.find((item) => item.slug === slug),
      traits.filter((item) => item.slug !== slug),
    ).filter((item) => !taken.has(item.slug));
    return [...picked, ...found]
      .slice(0, Math.max(SUGGESTIONS, picked.length))
      .map((item) => ({ ...toCard(dishRow(item.slug)[0]), why: item.why }));
  }

  function getDish(slug) {
    const [row] = dishRow(slug);
    if (!row) return null;
    return {
      ...toCard(row),
      otherNames: JSON.parse(row.other_names),
      story: JSON.parse(row.story),
      sources: sourcesOf(slug),
      families: familiesOf(slug),
      variations: variationsOf(slug),
      recipes: recipesOf(slug).map(({ id, ...recipe }) => ({
        ...recipe,
        diets: dietsOf(id).map(({ diet }) => diet),
        ingredients: ingredientsOf(id),
      })),
      related: relatedTo(slug),
    };
  }

  const dishesIn = (filter) => listDishes({ ...filter, sort: 'name', pageSize: 50 }).data;

  function getRegion(slug) {
    const region = regions.find((item) => item.slug === slug);
    if (!region) return null;
    return {
      ...region,
      countries: countries.filter((country) => country.region === slug),
      dishes: dishesIn({ region: slug }),
    };
  }

  function getCountry(slug) {
    const country = countries.find((item) => item.slug === slug);
    if (!country) return null;
    return { ...country, region: getRegion(country.region), dishes: dishesIn({ country: slug }) };
  }

  function getFamily(slug) {
    const family = families.find((item) => item.slug === slug);
    return family ? { ...family, dishes: dishesIn({ family: slug }) } : null;
  }

  return {
    regions,
    countries,
    families,
    diets,
    ingredients,
    totals: db
      .prepare(
        'SELECT (SELECT count(*) FROM dish) AS dishes, (SELECT count(DISTINCT country) FROM dish_country) AS countries, (SELECT count(*) FROM recipe) AS recipes',
      )
      .get(),
    listDishes,
    dishesUsingSome,
    getDish,
    getRegion,
    getCountry,
    getFamily,
    /** Any dish but the one just seen. Gives undefined when there is no other. */
    surprise: (after = '') =>
      db.prepare('SELECT slug FROM dish WHERE slug <> ? ORDER BY random() LIMIT 1').get(after)
        ?.slug,
    isIndexed: (words) => indexed(matchAll(words))[0].total > 0,
    /** Every name in the index, for spotting spelling mistakes. */
    names: () => searchable().flatMap((row) => Object.values(row)),
    dishNames: () => allDishes().flatMap((row) => [row.name, ...JSON.parse(row.other_names)]),
    allCards: () => allDishes().map(toCard),
    photoCredits: () =>
      allDishes()
        .map(toCard)
        .filter((dish) => dish.photo)
        .map(({ name, photo }) => ({ name, photo })),
  };
}
