import { DIETS } from './diets.js';

export class InvalidFilter extends Error {}

export const SORTS = ['relevance', 'quickest', 'name'];
const LONGEST_SEARCH = 80;

/** A setting given once. Forms send empty text for "any", which counts as not given. */
function single(query, name) {
  const value = query[name];
  if (value !== undefined && typeof value !== 'string')
    throw new InvalidFilter(`Please give ${name} only once.`);
  return value?.trim() || undefined;
}

function number(query, name, max) {
  const text = single(query, name);
  if (text === undefined) return undefined;
  const value = Number(text);
  if (!/^\d+$/.test(text) || value < 1 || value > max)
    throw new InvalidFilter(`${name} must be a whole number from 1 to ${max}.`);
  return value;
}

function choice(query, name, options) {
  const value = single(query, name);
  if (value !== undefined && !options.includes(value))
    throw new InvalidFilter(`We don't know that ${name}.`);
  return value;
}

export function readSearch(query) {
  const q = single(query, 'q') ?? '';
  if (q.length > LONGEST_SEARCH)
    throw new InvalidFilter(`Please keep the search under ${LONGEST_SEARCH} characters.`);
  return q;
}

/** Turns a query string into filters the catalogue can trust. */
export function readFilters(query, catalogue) {
  const slugs = (items) => items.map(({ slug }) => slug);
  const diets = [query.diet ?? []].flat().filter((diet) => diet !== '');
  if (diets.some((diet) => !DIETS.includes(diet)))
    throw new InvalidFilter("We don't know that diet.");
  return {
    q: readSearch(query),
    region: choice(query, 'region', slugs(catalogue.regions)),
    country: choice(query, 'country', slugs(catalogue.countries)),
    family: choice(query, 'family', slugs(catalogue.families)),
    diets,
    maxMinutes: number(query, 'maxMinutes', 10_000),
    sort: choice(query, 'sort', SORTS) ?? 'relevance',
    page: number(query, 'page', 10_000) ?? 1,
    pageSize: number(query, 'pageSize', 50) ?? 20,
  };
}
