import { DIETS } from '../diets.js';
import { searchText, wordsIn } from './text.js';

const FILLER = new Set(
  'a an and any dinner dinners dish dishes food for from i in lunch meal meals me of or ready recipe recipes something supper that the to with'.split(
    ' ',
  ),
);
const TIME = /\b(\d{1,3})\s*-?\s*(minutes?|mins?|hours?|hrs?)\b/g;
const TIME_LEAD = /\b(under|within|less than|up to|maximum|max)\s+(?=\d)/g;
export const QUICK_MINUTES = 45;

/**
 * Reads what someone typed: "rice, beef, 45-minute meals" asks for two ingredients and a time limit.
 * A dish's own name is looked up as it is, so "rice and peas" finds the dish and not two ingredients.
 * Anything it does not recognise is left as words to look up.
 */
export function readQuery(q, { findIngredients, isIndexed, isDishName }) {
  const times = [];
  const diets = new Set();
  let text = searchText(q)
    .replace(TIME_LEAD, '')
    .replace(TIME, (match, amount, unit) => {
      times.push(unit.startsWith('h') ? amount * 60 : Number(amount));
      return ' ';
    })
    .replace(/\b(quick|fast)( (and|&) easy)?\b/g, () => {
      times.push(QUICK_MINUTES);
      return ' ';
    });
  for (const diet of DIETS) {
    text = text.replace(new RegExp(`\\b${diet.replace('-', '[\\s-]?')}\\b`, 'g'), () => {
      diets.add(diet);
      return ' ';
    });
  }

  const ingredients = new Set();
  const missing = [];
  const words = [];
  const isList = text.includes(',');
  for (const part of text.split(',')) {
    if (!isList && isDishName(part)) {
      words.push(...wordsIn(part));
      continue;
    }
    const { found, rest } = findIngredients(part);
    found.forEach((slug) => ingredients.add(slug));
    const left = rest.filter((word) => !FILLER.has(word));
    // In a list, "tofu" is an ingredient we lack. In "chicken breast", the cut is extra detail.
    if (!isList || (left.length && isIndexed(left))) words.push(...left);
    else if (left.length && !found.length) missing.push(left.join(' '));
  }
  return {
    ingredients: [...ingredients],
    missing,
    words,
    diets: [...diets],
    maxMinutes: times.length ? Math.max(1, Math.min(...times)) : undefined,
    isEmpty: wordsIn(q).length === 0,
  };
}
