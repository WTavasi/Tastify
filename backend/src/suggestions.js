import { listOf } from './wording.js';

/** How many dishes a page suggests, counting the ones picked by hand. */
export const SUGGESTIONS = 4;

/** Ingredients found in more than a fifth of dishes, such as onions, say little about taste. */
const COMMON = 1 / 5;

/**
 * Works out what else someone may like, best match first, each with the reason it was chosen.
 * Dishes from unrelated places and families need three ingredients in common, or the match means little.
 * Every dish needs its slug, families, origins and the ingredients its recipes use.
 */
export function suggest(dish, others) {
  const all = [dish, ...others];
  const uses = new Map();
  for (const { ingredients } of all)
    for (const { slug } of ingredients) uses.set(slug, (uses.get(slug) ?? 0) + 1);
  const shared = (mine, theirs) =>
    mine.filter(({ slug }) => theirs.some((item) => item.slug === slug));

  return others
    .map((other) => {
      const [family] = shared(dish.families, other.families);
      const [country] = shared(dish.origins, other.origins);
      const [region] = shared(
        dish.origins.map((origin) => origin.region),
        other.origins.map((origin) => origin.region),
      );
      const flavours = shared(dish.ingredients, other.ingredients)
        .filter(({ slug }) => uses.get(slug) / all.length <= COMMON)
        .sort((a, b) => uses.get(a.slug) - uses.get(b.slug));
      const place = country ?? region;
      const enough = flavours.length >= (family || place ? 2 : 3);
      const from = place && `also from ${place.name.replace(/^The /, 'the ')}`;
      const group = family && `Also in the ${family.name.toLowerCase()} family`;
      const taste =
        enough &&
        `Recipes for both use ${listOf(flavours.slice(0, 3).map(({ name }) => name.toLowerCase()))}.`;

      const link =
        group && from ? `${group}, and ${from}.` : (group || from) && `${group || from}.`;
      const why = [link && link[0].toUpperCase() + link.slice(1), taste].filter(Boolean).join(' ');
      const score =
        (family ? 4 : 0) +
        (country ? 3 : region ? 1 : 0) +
        (enough ? flavours.reduce((sum, { slug }) => sum + 2 / uses.get(slug), 0) : 0);
      return { slug: other.slug, why, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))
    .map(({ slug, why }) => ({ slug, why }));
}
