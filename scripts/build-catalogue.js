import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { checkContent, loadContent } from './content.js';
import { searchText } from '../server/search-text.js';

const OUTPUT = 'build/catalogue.db';
const content = loadContent('content');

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
  return db.prepare(`INSERT INTO ${table} (${columns}) VALUES (${columns.map(() => '?')})`).run(...values).lastInsertRowid;
};
const nameOf = (list, slug) => list.find((item) => item.slug === slug).name;

db.exec('BEGIN; PRAGMA defer_foreign_keys = ON');
content.regions.forEach((region, position) => insert('region', { ...region, position }));
content.countries.forEach((country) => insert('country', country));
content.families.forEach((family) => insert('family', family));

for (const dish of content.dishes) {
  const { slug, origins, families, variations, recipes } = dish;
  const countries = origins.map((origin) => content.countries.find((country) => country.slug === origin));
  const searchable = [
    dish.name, ...dish.otherNames,
    ...countries.flatMap((country) => [country.name, nameOf(content.regions, country.region)]),
    ...families.map((family) => nameOf(content.families, family)),
    ...variations.map((variation) => variation.name),
  ];
  insert('dish', {
    slug, name: dish.name, summary: dish.summary,
    other_names: JSON.stringify(dish.otherNames), facts: JSON.stringify(dish.facts), story: JSON.stringify(dish.story),
    photo: dish.photo && JSON.stringify(dish.photo), search_text: searchText(searchable.join(' ')),
  });
  origins.forEach((country, position) => insert('dish_country', { dish: slug, country, position }));
  families.forEach((family) => insert('dish_family', { dish: slug, family }));
  dish.related.forEach((related) => insert('related_dish', { dish: slug, related: related.slug, why: related.why }));
  dish.sources.forEach((source) => insert('story_source', { dish: slug, ...source }));
  variations.forEach((variation) => insert('variation', { dish: slug, ...variation }));

  for (const { diets, ingredients, timeNote, ...recipe } of recipes) {
    const id = insert('recipe', { dish: slug, ...recipe, time_note: timeNote });
    diets.forEach((diet) => insert('recipe_diet', { recipe: id, diet }));
    ingredients.forEach(([amount, item], position) => insert('ingredient', { recipe: id, position, amount, item }));
  }
}
db.exec('COMMIT; VACUUM');
db.close();
console.log(`Built ${OUTPUT} with ${content.dishes.length} dishes.`);
