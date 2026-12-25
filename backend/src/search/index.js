import { ingredientFinder } from './ingredients.js';
import { readQuery } from './read-query.js';
import { searchText, wordsIn } from './text.js';
import { speller } from './spelling.js';
import { duration, listOf } from '../wording.js';

/** Shown before anyone types. We chose these; they are not based on what visitors search for. */
export const IDEAS = ['rice, beef, onions', 'Kenya', '45-minute meals', 'Pescatarian'];
export const TIMES = [45, 60, 120];
const PER_GROUP = 4;

const capital = (text) => text[0].toUpperCase() + text.slice(1);
const count = (total) => `${total} ${total === 1 ? 'dish' : 'dishes'}`;
const searchUrl = (filters) => `/dishes?${new URLSearchParams(filters)}`;

export function createSearch(catalogue) {
  const findIngredients = ingredientFinder(catalogue.ingredients);
  const nearest = speller([
    ...catalogue.names(),
    ...catalogue.ingredients.flatMap(({ name, also }) => [name, ...also]),
    ...catalogue.diets,
  ]);
  const ingredientName = (slug) => catalogue.ingredients.find((item) => item.slug === slug).name;
  const dishNames = catalogue.dishNames().map((name) => wordsIn(name).join(' '));
  /** True for a whole name, or for enough of a long one to know which dish is being typed. */
  const isDishName = (text) => {
    const words = wordsIn(text);
    const typed = words.join(' ');
    const partial = words.length > 2 && words.at(-1).length > 1;
    return dishNames.some((name) => name === typed || (partial && name.startsWith(typed)));
  };
  const read = (q) => readQuery(q, { findIngredients, isDishName, isIndexed: catalogue.isIndexed });

  /** Combines what was typed with what was chosen, keeping the stricter time limit. */
  const combine = (query, { diets = [], maxMinutes, ...filters }) => ({
    ...filters,
    words: query.words,
    ingredients: query.ingredients,
    diets: [...new Set([...query.diets, ...diets])],
    maxMinutes: Math.min(query.maxMinutes ?? Infinity, maxMinutes ?? Infinity),
  });
  const list = (filters) =>
    catalogue.listDishes({
      ...filters,
      maxMinutes: Number.isFinite(filters.maxMinutes) ? filters.maxMinutes : undefined,
    });

  /** The search with likely typing mistakes put right, or null when we have nothing better to offer. */
  function correct(q) {
    const { words, missing } = read(q);
    const swaps = new Map();
    for (const word of [...words, ...missing.flatMap(wordsIn)]) {
      if (catalogue.isIndexed([word])) continue;
      const better = nearest(word);
      if (better) swaps.set(word, better);
    }
    if (!swaps.size) return null;
    return q.trim().replace(/[\p{L}\p{N}\p{M}]+/gu, (word) => swaps.get(searchText(word)) ?? word);
  }

  function closest(query, filters) {
    const wanted = query.ingredients.length + query.missing.length;
    if (wanted < 2 || !query.ingredients.length) return [];
    return catalogue
      .dishesUsingSome({
        ...filters,
        maxMinutes: Number.isFinite(filters.maxMinutes) ? filters.maxMinutes : undefined,
      })
      .filter(({ uses }) => uses.length < wanted && uses.length >= wanted / 2)
      .map(({ uses, ...dish }) => ({
        ...dish,
        has: query.ingredients.filter((slug) => uses.includes(slug)).map(ingredientName),
        lacks: [
          ...query.ingredients.filter((slug) => !uses.includes(slug)).map(ingredientName),
          ...query.missing,
        ],
      }));
  }

  function find({ q = '', page = 1, pageSize = 20, ...chosen }) {
    const query = read(q);
    const filters = combine(query, chosen);
    const impossible = query.missing.length > 0 || (q.trim() !== '' && query.isEmpty);
    const results = impossible
      ? { data: [], pagination: { page, pageSize, totalItems: 0, totalPages: 0 } }
      : list({ ...filters, page, pageSize });
    return {
      ...results,
      closest: page === 1 ? closest(query, filters) : [],
      understood: [
        ...(query.ingredients.length
          ? [`with ${listOf(query.ingredients.map((slug) => ingredientName(slug).toLowerCase()))}`]
          : []),
        ...query.diets,
        ...(query.maxMinutes ? [`${duration(query.maxMinutes)} or less`] : []),
      ],
      correction: results.pagination.totalItems ? null : correct(q),
    };
  }

  const dishItem = (dish) => ({
    label: dish.name,
    detail: dish.origins.map((origin) => origin.name).join(', '),
    time: dish.quickestMinutes ? `From ${duration(dish.quickestMinutes)}` : null,
    image: dish.photo ? `/images/dishes/${dish.photo.file}-160.webp` : null,
    url: `/dishes/${dish.slug}`,
  });

  function suggest(q) {
    if (!wordsIn(q).length) {
      return {
        groups: [
          {
            name: 'Try searching for',
            items: IDEAS.map((idea) => ({ label: idea, url: searchUrl({ q: idea }) })),
          },
        ],
        correction: null,
      };
    }
    const typed = searchText(q);
    const lastComma = q.lastIndexOf(',');
    const before = q.slice(0, lastComma + 1).trim();
    const current = wordsIn(q.slice(lastComma + 1)).join(' ');
    /** True when any word in the text starts with what is being typed. */
    const starts = (text) =>
      current !== '' && ` ${wordsIn(text).join(' ')}`.includes(` ${current}`);
    const pick = (items, toItem, rank = () => 0) =>
      items
        .sort((a, b) => rank(a) - rank(b))
        .slice(0, PER_GROUP)
        .map(toItem);

    const query = read(q);
    const dishesFor = (options) =>
      query.missing.length
        ? []
        : list({ ...combine(query, {}), ...options, pageSize: PER_GROUP }).data;
    const named = dishesFor({ stories: false });
    const dishes = named.length ? named : dishesFor();
    const ingredients = catalogue.ingredients.filter(
      (item) => !item.basic && item.dishCount && [item.name, ...item.also].some(starts),
    );
    const already = new Set(findIngredients(before).found);
    const places = before
      ? []
      : [
          ...catalogue.regions
            .filter((item) => item.dishCount && starts(item.name))
            .map((item) => ({ ...item, url: `/regions/${item.slug}` })),
          ...catalogue.countries
            .filter((item) => item.dishCount && starts(item.name))
            .map((item) => ({ ...item, url: `/countries/${item.slug}` })),
        ];
    const more = before
      ? []
      : [
          ...catalogue.families
            .filter((item) => starts(item.name))
            .map((item) => ({
              label: item.name,
              detail: 'Compare the family',
              url: `/families/${item.slug}`,
            })),
          ...catalogue.diets
            .filter((diet) => starts(diet))
            .map((diet) => ({
              label: capital(diet),
              detail: 'Dietary guide',
              url: searchUrl({ diet }),
            })),
          ...TIMES.filter(
            (time) =>
              (/^\d/.test(typed) || /^(qu|fast|min)/.test(typed)) &&
              time >= (query.maxMinutes ?? 0),
          ).map((time) => ({
            label: `${duration(time)} or less`,
            detail: 'Cooking time',
            url: searchUrl({ maxMinutes: time }),
          })),
        ];

    const groups = [
      { name: 'Dishes', items: dishes.map(dishItem) },
      {
        name: 'Ingredients',
        items: pick(
          ingredients.filter((item) => !already.has(item.slug)),
          (item) => ({
            label: capital(item.name),
            detail: count(item.dishCount),
            url: searchUrl({
              q: before ? `${before} ${item.name.toLowerCase()}` : item.name.toLowerCase(),
            }),
          }),
          (item) => (searchText(item.name).startsWith(current) ? 0 : 1),
        ),
      },
      {
        name: 'Places',
        items: pick(places, (item) => ({
          label: item.name,
          detail: count(item.dishCount),
          url: item.url,
        })),
      },
      { name: 'More', items: more.slice(0, PER_GROUP) },
    ].filter(({ items }) => items.length);
    return { groups, correction: groups.length ? null : correct(q) };
  }

  return { find, suggest };
}
