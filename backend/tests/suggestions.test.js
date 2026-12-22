import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openCatalogue } from '../src/catalogue.js';
import { suggest } from '../src/suggestions.js';

const africa = { slug: 'africa', name: 'Africa' };
const americas = { slug: 'americas', name: 'The Americas' };
const kenya = { slug: 'kenya', name: 'Kenya', region: africa };
const ghana = { slug: 'ghana', name: 'Ghana', region: africa };
const peru = { slug: 'peru', name: 'Peru', region: americas };
const rice = { slug: 'rice', name: 'Rice dishes' };
const things = (...names) => names.map((name) => ({ slug: name.toLowerCase(), name }));
const dish = (slug, { families = [], origins = [], ingredients = [] } = {}) => ({
  slug,
  families,
  origins,
  ingredients,
});
/** Unrelated dishes, so that a shared ingredient is not one that everything uses. */
const others = Array.from({ length: 12 }, (_, index) => dish(`other-${index}`));

test('puts a shared family before a shared country, and a country before a region', () => {
  const pilau = dish('pilau', { families: [rice], origins: [kenya] });
  const found = suggest(pilau, [
    dish('region', { origins: [ghana] }),
    dish('country', { origins: [kenya] }),
    dish('family', { families: [rice], origins: [peru] }),
  ]);
  assert.deepEqual(found, [
    { slug: 'family', why: 'Also in the rice dishes family.' },
    { slug: 'country', why: 'Also from Kenya.' },
    { slug: 'region', why: 'Also from Africa.' },
  ]);
});

test('joins a shared family and place into one sentence', () => {
  const [found] = suggest(dish('a', { families: [rice], origins: [peru] }), [
    dish('b', { families: [rice], origins: [{ ...peru, slug: 'chile', name: 'Chile' }] }),
  ]);
  assert.equal(found.why, 'Also in the rice dishes family, and also from the Americas.');
});

test('needs three shared ingredients when nothing else links two dishes', () => {
  const mine = dish('a', { ingredients: things('Lemon', 'Mint', 'Saffron') });
  const two = dish('two', { ingredients: things('Lemon', 'Mint') });
  const three = dish('three', { ingredients: things('Lemon', 'Mint', 'Saffron') });
  const found = suggest(mine, [two, three, ...others]);
  assert.deepEqual(found, [
    { slug: 'three', why: 'Recipes for both use saffron, lemon and mint.' },
  ]);
});

test('ignores ingredients that most dishes use', () => {
  const all = things('Onions', 'Garlic', 'Tomatoes');
  assert.deepEqual(suggest(dish('a', { ingredients: all }), [dish('b', { ingredients: all })]), []);
});

test('suggests something for every dish, hand-picked dishes first and none twice', () => {
  const catalogue = openCatalogue('build/catalogue.db');
  for (const { slug } of catalogue.allCards()) {
    const related = catalogue.getDish(slug).related;
    const slugs = related.map((item) => item.slug);
    assert.ok(related.length >= 2, `${slug} has too few suggestions`);
    assert.ok(!slugs.includes(slug), `${slug} suggests itself`);
    assert.equal(new Set(slugs).size, slugs.length, `${slug} repeats a suggestion`);
    assert.ok(
      related.every(({ why }) => why),
      `${slug} has a suggestion without a reason`,
    );
  }
  const paella = catalogue.getDish('paella').related.map((item) => item.slug);
  assert.deepEqual(paella.slice(0, 3), ['jollof-rice', 'pilau', 'biryani']);
});
