import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openCatalogue } from '../src/catalogue.js';
import { createSearch, IDEAS } from '../src/search/index.js';

const search = createSearch(openCatalogue('build/catalogue.db'));
const names = (q, filters = {}) => search.find({ q, ...filters }).data.map((dish) => dish.name);
const group = (q, name) => search.suggest(q).groups.find((each) => each.name === name)?.items ?? [];
const labels = (q, name) => group(q, name).map((item) => item.label);

const finds = [
  ['a dish', 'pilau', ['Pilau']],
  ['another name for a dish', 'riz au gras', ['Jollof rice']],
  ['a word without its accent', 'jen', ['Jollof rice']],
  ['the start of a word', 'biry', ['Biryani']],
  ['a country', 'kenya', ['Pilau']],
  ['a region', 'africa', ['Jollof rice', 'Pilau']],
  ['a variation', 'kolkata', ['Biryani']],
  ['a recipe author', 'bong eats', ['Biryani']],
  ['a word in a story', 'weddings', ['Pilau']],
  ['one ingredient', 'potato', ['Biryani', 'Pilau']],
  ['an ingredient by another name', 'shrimp', ['Paella']],
  ['several ingredients', 'rice, beef, onions', ['Pilau']],
  ['ingredients without commas', 'beef onions', ['Pilau']],
  ['an ingredient and a place', 'kenya, beef', ['Pilau']],
  ['a time limit', '45-minute meals', ['Pilau']],
  ['a time limit in hours', 'under 1 hour', ['Jollof rice', 'Pilau']],
  ['a quick dish', 'quick dinner', ['Pilau']],
  ['a dietary need', 'gluten free', ['Paella']],
  ['a mixture', 'pescatarian rice in 90 minutes', ['Paella']],
];
for (const [what, q, expected] of finds)
  test(`finds ${what}: ${q}`, () => assert.deepEqual(names(q).sort(), expected));

test('stock made from chicken is not chicken', () =>
  assert.ok(!names('chicken').includes('Jollof rice')));

test('all the ingredients have to be in the same recipe', () => {
  // Ghanaian jollof has jasmine rice and Nigerian jollof has thyme.
  assert.deepEqual(names('jasmine rice, thyme'), []);
});

test('puts the best match first', () => assert.equal(names('biryani')[0], 'Biryani'));

test('lists the closest dishes and what they lack', () => {
  const { closest } = search.find({ q: 'rice, beef, onions' });
  const jollof = closest.find((dish) => dish.name === 'Jollof rice');
  assert.deepEqual(jollof.has, ['Rice', 'Onions']);
  assert.deepEqual(jollof.lacks, ['Beef']);
  assert.ok(!closest.some((dish) => dish.name === 'Pilau'));
});

test('an ingredient nobody uses is named as missing', () => {
  const { data, closest } = search.find({ q: 'rice, tofu' });
  assert.equal(data.length, 0);
  assert.deepEqual(closest[0].lacks, ['tofu']);
});

test('says how it understood a search', () => {
  assert.deepEqual(search.find({ q: 'rice, beef, gluten free, 30 minutes' }).understood, [
    'with rice and beef',
    'gluten-free',
    '30 minutes or less',
  ]);
});

test('uses the stricter of a typed and a chosen time', () => {
  assert.deepEqual(names('under 2 hours', { maxMinutes: 45 }), ['Pilau']);
});

for (const [typed, meant] of [
  ['jollff', 'jollof'],
  ['biriyany', 'biriyani'],
  ['kenia', 'kenya'],
  ['pilau with cardamon', 'pilau with cardamom'],
]) {
  test(`suggests ${meant} for ${typed}`, () =>
    assert.equal(search.find({ q: typed }).correction, meant));
}
test('does not invent a correction', () =>
  assert.equal(search.find({ q: 'zzzzzz' }).correction, null));

test('groups suggestions', () => {
  const [pilau] = group('pil', 'Dishes');
  assert.equal(pilau.url, '/dishes/pilau');
  assert.equal(pilau.time, 'From 40 minutes');
  assert.match(pilau.image, /pilau-160\.webp$/);
  assert.deepEqual(labels('card', 'Ingredients'), ['Cardamom']);
  assert.deepEqual(labels('ken', 'Places'), ['Kenya']);
  assert.equal(group('ken', 'Places')[0].url, '/countries/kenya');
  assert.ok(labels('gluten', 'More').includes('Gluten-free'));
  assert.ok(labels('ri', 'More').includes('Rice dishes'));
});
test('completes the last ingredient in a list', () => {
  assert.equal(
    group('rice, bee', 'Ingredients')[0].url,
    `/dishes?${new URLSearchParams({ q: 'rice, beef' })}`,
  );
});
test('offers a correction when there is nothing to suggest', () =>
  assert.equal(search.suggest('jollff').correction, 'jollof'));
test('never suggests water', () =>
  assert.deepEqual(
    labels('wat', 'Ingredients').filter((label) => label === 'Water'),
    [],
  ));
test('every search idea finds something', () => {
  for (const idea of IDEAS) assert.ok(names(idea).length, idea);
});
