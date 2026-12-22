import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { checkContent, loadContent } from './content.js';
import { ingredientFinder } from '../src/search/ingredients.js';

const OUTPUT = 'build/catalogue.db';
const content = loadContent('backend/content');

const problems = checkContent(content);
if (problems.length) {
  console.error(`The catalogue was not built. Please fix:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

mkdirSync(dirname(OUTPUT), { recursive: true });
rmSync(OUTPUT, { force: true });
const db = new DatabaseSync(OUTPUT);
db.exec(readFileSync(new URL('schema.sql', import.meta.url), 'utf8'));

const insert = (table, row) => {
  const columns = Object.keys(row);
  const values = Object.values(row).map((value) => value ?? null);
  return db
    .prepare(`INSERT INTO ${table} (${columns}) VALUES (${columns.map(() => '?')})`)
    .run(...values).lastInsertRowid;
};
const nameOf = (list, slug) => list.find((item) => item.slug === slug).name;

db.exec('BEGIN; PRAGMA defer_foreign_keys = ON');
content.regions.forEach((region, position) => insert('region', { ...region, position }));
content.countries.forEach((country) => insert('country', country));
content.families.forEach((family) => insert('family', family));
content.ingredients.forEach(({ slug, name, also = [], isA, basic }) =>
  insert('known_ingredient', {
    slug,
    name,
    also: JSON.stringify(also),
    is_a: isA,
    basic: basic ? 1 : 0,
  }),
);
const findIngredients = ingredientFinder(content.ingredients);

for (const dish of content.dishes) {
  const { slug, origins, families, variations, recipes } = dish;
  const countries = origins.map((origin) =>
    content.countries.find((country) => country.slug === origin),
  );
  insert('dish', {
    slug,
    name: dish.name,
    summary: dish.summary,
    other_names: JSON.stringify(dish.otherNames),
    facts: JSON.stringify(dish.facts),
    story: JSON.stringify(dish.story),
    photo: dish.photo && JSON.stringify(dish.photo),
  });
  origins.forEach((country, position) => insert('dish_country', { dish: slug, country, position }));
  families.forEach((family) => insert('dish_family', { dish: slug, family }));
  dish.related.forEach((related) =>
    insert('related_dish', { dish: slug, related: related.slug, why: related.why }),
  );
  dish.sources.forEach((source) => insert('story_source', { dish: slug, ...source }));
  variations.forEach((variation) => insert('variation', { dish: slug, ...variation }));

  const used = new Set();
  for (const { diets, ingredients, timeNote, ...recipe } of recipes) {
    const id = insert('recipe', { dish: slug, ...recipe, time_note: timeNote });
    diets.forEach((diet) => insert('recipe_diet', { recipe: id, diet }));
    ingredients.forEach(([amount, item], position) =>
      insert('ingredient', { recipe: id, position, amount, item }),
    );

    // Basmati rice is also rice, so a recipe that uses one uses both.
    const found = findIngredients(ingredients.map(([, item]) => item).join(' , ')).found;
    const all = new Set(
      found.flatMap((each) =>
        [each, content.ingredients.find((known) => known.slug === each).isA].filter(Boolean),
      ),
    );
    all.forEach((ingredient) => {
      insert('recipe_ingredient', { recipe: id, ingredient });
      used.add(nameOf(content.ingredients, ingredient));
    });
  }

  insert('dish_index', {
    dish: slug,
    name: dish.name,
    other_names: dish.otherNames.join(', '),
    places: [
      ...countries.flatMap((country) => [country.name, nameOf(content.regions, country.region)]),
      ...variations.map((variation) => variation.place),
    ].join(', '),
    families: families.map((family) => nameOf(content.families, family)).join(', '),
    recipes: [
      ...variations.map((variation) => variation.name),
      ...recipes.flatMap((recipe) => [recipe.title, recipe.author]),
    ].join(', '),
    ingredients: [...used].join(', '),
    story: [
      dish.summary,
      ...dish.story,
      ...Object.values(dish.facts),
      ...variations.map((variation) => `${variation.tastes}. ${variation.difference}`),
    ].join(' '),
  });
}
db.exec('COMMIT; VACUUM');
db.close();
console.log(`Built ${OUTPUT} with ${content.dishes.length} dishes.`);
