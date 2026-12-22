export class InvalidFilter extends Error {}

const number = (query, name, fallback, max) => {
  if (query[name] === undefined) return fallback;
  const value = Number(query[name]);
  if (!/^\d+$/.test(query[name]) || value < 1 || value > max) throw new InvalidFilter(`${name} must be a whole number from 1 to ${max}.`);
  return value;
};

/** Turns a query string into filters the catalogue can trust. */
export function readFilters(query, catalogue) {
  for (const [name, value] of Object.entries(query)) {
    if (typeof value !== 'string') throw new InvalidFilter(`Please give ${name} only once.`);
  }
  const choice = (name, options) => {
    if (!query[name]) return undefined;
    if (!options.some(({ slug }) => slug === query[name])) throw new InvalidFilter(`We don't know that ${name}.`);
    return query[name];
  };
  const q = query.q?.trim() ?? '';
  if (q.length > 80) throw new InvalidFilter('Please keep the search under 80 characters.');
  return {
    q,
    region: choice('region', catalogue.regions),
    country: choice('country', catalogue.countries),
    family: choice('family', catalogue.families),
    diet: choice('diet', catalogue.diets),
    maxMinutes: number(query, 'maxMinutes', undefined, 10_000),
    page: number(query, 'page', 1, 10_000),
    pageSize: number(query, 'pageSize', 20, 50),
  };
}
