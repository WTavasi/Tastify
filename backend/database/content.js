import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIETS } from '../src/diets.js';
import { ingredientFinder } from '../src/search/ingredients.js';

/** Squares for plates and suggestions, and a wide crop for the homepage stalls. */
const PHOTO_SIZES = ['160', '480', '800', 'wide-640', 'wide-800', 'wide-1200'];
const DIFFICULTIES = ['Easy', 'Medium', 'Involved'];
const PHOTO_FOLDER = 'frontend/public/images/dishes';
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function loadContent(folder) {
  const read = (file) => JSON.parse(readFileSync(join(folder, file), 'utf8'));
  return {
    regions: read('regions.json'),
    countries: read('countries.json'),
    families: read('families.json'),
    ingredients: read('ingredients.json'),
    dishes: readdirSync(join(folder, 'dishes'))
      .filter((file) => file.endsWith('.json'))
      .sort()
      .map((file) => read(join('dishes', file))),
  };
}

const isHttps = (value) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

/** Returns a list of problems. An empty list means the content can be published. */
export function checkContent({ regions, countries, families, ingredients, dishes }) {
  const problems = [];
  const findIngredients = ingredientFinder(ingredients);
  const slugs = (items) => new Set(items.map((item) => item.slug));
  const known = {
    region: slugs(regions),
    country: slugs(countries),
    family: slugs(families),
    dish: slugs(dishes),
  };

  for (const country of countries) {
    if (!known.region.has(country.region))
      problems.push(`${country.slug}: unknown region "${country.region}"`);
  }

  const seen = new Set();
  for (const dish of dishes) {
    const problem = (message) => problems.push(`${dish.slug}: ${message}`);
    const need = (thing, fields, label = '') => {
      for (const field of fields) if (!thing?.[field]) problem(`${label}needs ${field}`);
    };
    const link = (url, label) => {
      if (!isHttps(url)) problem(`${label} must be an https link`);
    };

    if (!SLUG.test(dish.slug))
      problem('address may only use lower-case letters, numbers and hyphens');
    if (seen.has(dish.slug)) problem('address is used twice');
    seen.add(dish.slug);

    need(dish, ['name', 'summary']);
    need(
      dish.facts,
      ['cooked', 'tastes', 'rice', 'servedWith'].filter(
        (f) => f !== 'rice' || dish.families.includes('rice'),
      ),
      'facts ',
    );
    if (!dish.story?.length) problem('needs a story');
    if (!dish.sources?.length) problem('needs at least one story source');
    dish.sources?.forEach((source) => link(source.url, `source "${source.title}"`));

    for (const slug of dish.origins)
      if (!known.country.has(slug)) problem(`unknown country "${slug}"`);
    for (const slug of dish.families)
      if (!known.family.has(slug)) problem(`unknown family "${slug}"`);
    for (const { slug, why } of dish.related) {
      if (!known.dish.has(slug)) problem(`unknown related dish "${slug}"`);
      if (!why) problem(`related dish "${slug}" needs a reason`);
    }

    if (dish.photo) {
      need(dish.photo, ['file', 'alt', 'author', 'licence', 'licenceUrl', 'source'], 'photo ');
      link(dish.photo.source, 'photo source');
      link(dish.photo.licenceUrl, 'photo licence');
      for (const size of PHOTO_SIZES) {
        const file = `${dish.photo.file}-${size}.webp`;
        if (!existsSync(join(PHOTO_FOLDER, file))) problem(`photo file ${file} not found`);
      }
    }

    const variations = slugs(dish.variations);
    for (const variation of dish.variations) {
      need(variation, ['slug', 'name', 'place', 'cooked', 'tastes', 'difference'], 'variation ');
    }

    if (dish.recipes.length < 2) problem('needs at least two recipes');
    for (const recipe of dish.recipes) {
      const label = `recipe "${recipe.title}"`;
      need(recipe, ['title', 'author', 'serves', 'summary'], `${label} `);
      link(recipe.url, label);
      if (recipe.video && !/^[\w-]{11}$/.test(recipe.video))
        problem(`${label} video must be a YouTube id`);
      if (!Number.isInteger(recipe.minutes) && !recipe.timeNote)
        problem(`${label} needs minutes or a timeNote`);
      if (!DIFFICULTIES.includes(recipe.difficulty))
        problem(`${label} has unknown difficulty "${recipe.difficulty}"`);
      if (recipe.variation && !variations.has(recipe.variation))
        problem(`${label} has unknown variation "${recipe.variation}"`);
      for (const diet of recipe.diets)
        if (!DIETS.includes(diet)) problem(`${label} has unknown dietary label "${diet}"`);
      if (!recipe.ingredients?.length) problem(`${label} needs ingredients`);
      for (const [amount, item] of recipe.ingredients ?? []) {
        if (!amount || !item) problem(`${label} has an incomplete ingredient`);
        else if (!findIngredients(item).found.length)
          problem(`${label} has unknown ingredient "${item}"`);
      }
    }
  }
  return problems;
}
