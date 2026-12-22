import { DatabaseSync } from 'node:sqlite';
import { searchText } from './search-text.js';

/** The only module that knows how dishes are stored. Everything it returns is plain data. */
export function openCatalogue(file) {
  const db = new DatabaseSync(file, { readOnly: true });
  const all = (sql) => {
    const query = db.prepare(sql);
    return (...values) => query.all(...values).map((row) => ({ ...row }));
  };

  const regions = all('SELECT slug, name FROM region ORDER BY position');
  const countries = all('SELECT slug, name FROM country ORDER BY name');
  const families = all('SELECT slug, name, headline, intro FROM family ORDER BY name');
  const diets = all('SELECT DISTINCT diet AS slug FROM recipe_diet');
  const dishRow = all('SELECT * FROM dish WHERE slug = ?');
  const allDishes = all('SELECT * FROM dish ORDER BY name');
  const originsOf = all(`
    SELECT c.slug, c.name, r.slug AS regionSlug, r.name AS regionName
    FROM dish_country dc JOIN country c ON c.slug = dc.country JOIN region r ON r.slug = c.region
    WHERE dc.dish = ? ORDER BY dc.position`);
  const familiesOf = all('SELECT f.slug, f.name FROM dish_family df JOIN family f ON f.slug = df.family WHERE df.dish = ? ORDER BY f.name');
  const sourcesOf = all('SELECT title, url FROM story_source WHERE dish = ? ORDER BY rowid');
  const variationsOf = all('SELECT slug, name, place, cooked, tastes, difference FROM variation WHERE dish = ? ORDER BY rowid');
  const recipesOf = all(`
    SELECT id, title, author, url, video, minutes, time_note AS timeNote, serves, difficulty, summary, variation
    FROM recipe WHERE dish = ? ORDER BY id`);
  const dietsOf = all('SELECT diet FROM recipe_diet WHERE recipe = ? ORDER BY diet');
  const ingredientsOf = all('SELECT amount, item FROM ingredient WHERE recipe = ? ORDER BY position');
  const relatedOf = all('SELECT related, why FROM related_dish WHERE dish = ? ORDER BY rowid');

  const toCard = (row) => ({
    slug: row.slug,
    name: row.name,
    summary: row.summary,
    facts: JSON.parse(row.facts),
    photo: JSON.parse(row.photo),
    origins: originsOf(row.slug).map(({ regionSlug, regionName, ...country }) => ({
      ...country,
      region: { slug: regionSlug, name: regionName },
    })),
  });

  function listDishes({ q = '', region, country, family, diet, maxMinutes, page = 1, pageSize = 20 } = {}) {
    const conditions = [];
    const values = [];
    const where = (sql, ...parameters) => {
      conditions.push(sql);
      values.push(...parameters);
    };

    for (const word of searchText(q).split(/\s+/).filter(Boolean)) where('instr(d.search_text, ?) > 0', word);
    if (region) where('EXISTS (SELECT 1 FROM dish_country dc JOIN country c ON c.slug = dc.country WHERE dc.dish = d.slug AND c.region = ?)', region);
    if (country) where('EXISTS (SELECT 1 FROM dish_country WHERE dish = d.slug AND country = ?)', country);
    if (family) where('EXISTS (SELECT 1 FROM dish_family WHERE dish = d.slug AND family = ?)', family);

    // One recipe has to meet both, or a quick recipe could vouch for a slow vegetarian one.
    if (diet || maxMinutes) {
      const recipe = [];
      const parameters = [];
      if (diet) {
        recipe.push('EXISTS (SELECT 1 FROM recipe_diet WHERE recipe = r.id AND diet = ?)');
        parameters.push(diet);
      }
      if (maxMinutes) {
        recipe.push('r.minutes <= ?');
        parameters.push(maxMinutes);
      }
      where(`EXISTS (SELECT 1 FROM recipe r WHERE r.dish = d.slug AND ${recipe.join(' AND ')})`, ...parameters);
    }

    const from = `FROM dish d ${conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''}`;
    const totalItems = db.prepare(`SELECT count(*) AS total ${from}`).get(...values).total;
    const rows = db.prepare(`SELECT d.* ${from} ORDER BY d.name LIMIT ? OFFSET ?`).all(...values, pageSize, (page - 1) * pageSize);
    return {
      data: rows.map(toCard),
      pagination: { page, pageSize, totalItems, totalPages: Math.ceil(totalItems / pageSize) },
    };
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
      related: relatedOf(slug).map(({ related, why }) => ({ ...toCard(dishRow(related)[0]), why })),
    };
  }

  function getFamily(slug) {
    const family = families().find((item) => item.slug === slug);
    return family ? { ...family, dishes: listDishes({ family: slug, pageSize: 50 }).data } : null;
  }

  return {
    regions: regions(),
    countries: countries(),
    families: families(),
    diets: diets(),
    listDishes,
    getDish,
    getFamily,
    photoCredits: () => allDishes().map(toCard).filter((dish) => dish.photo).map(({ name, photo }) => ({ name, photo })),
  };
}
