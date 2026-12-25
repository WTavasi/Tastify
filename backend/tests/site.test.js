import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { fourDishes } from './four-dishes.js';
import { createApp } from '../src/app.js';

let server, base;
before(async () => {
  server = createApp(fourDishes()).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const get = (path, options) => fetch(base + path, options);
const json = async (path) => {
  const response = await get(path);
  return { status: response.status, body: await response.json() };
};
const names = async (query) =>
  (await json(`/api/v1/dishes${query}`)).body.data.map((dish) => dish.name);

test('lists dishes with pagination', async () => {
  const { status, body } = await json('/api/v1/dishes');
  assert.equal(status, 200);
  assert.deepEqual(
    body.data.map((d) => d.slug),
    ['biryani', 'jollof-rice', 'paella', 'pilau'],
  );
  assert.deepEqual(body.pagination, { page: 1, pageSize: 20, totalItems: 4, totalPages: 1 });
});

test('splits a list into pages', async () => {
  const { body } = await json('/api/v1/dishes?pageSize=3&page=2');
  assert.deepEqual(
    body.data.map((d) => d.slug),
    ['pilau'],
  );
  assert.deepEqual(body.pagination, { page: 2, pageSize: 3, totalItems: 4, totalPages: 2 });
});

const searches = [
  ['?q=kenya', ['Pilau']],
  ['?q=JOLLOF', ['Jollof rice']],
  ['?q=ghanaian', ['Jollof rice']],
  ['?q=rice%20spain', ['Paella']],
  ['?q=%25', []],
  ["?q='%20OR%201=1", []],
  ['?q=', ['Biryani', 'Jollof rice', 'Paella', 'Pilau']],
  ['?region=africa', ['Jollof rice', 'Pilau']],
  ['?region=oceania', []],
  ['?country=india', ['Biryani']],
  ['?family=rice&region=europe', ['Paella']],
  ['?diet=pescatarian', ['Paella']],
  ['?maxMinutes=45', ['Pilau']],
  ['?maxMinutes=&region=', ['Biryani', 'Jollof rice', 'Paella', 'Pilau']],
  ['?diet=pescatarian&diet=dairy-free', ['Paella']],
  ['?diet=pescatarian&diet=gluten-free', []],
  ['?sort=quickest', ['Pilau', 'Jollof rice', 'Paella', 'Biryani']],
  ['?maxMinutes=60', ['Jollof rice', 'Pilau']],
  // The pescatarian paella takes 65 minutes, so no single recipe matches both.
  ['?diet=pescatarian&maxMinutes=60', []],
];
for (const [query, expected] of searches)
  test(`finds dishes for ${query}`, async () => assert.deepEqual(await names(query), expected));

for (const query of [
  '?page=0',
  '?page=x',
  '?pageSize=51',
  '?maxMinutes=-5',
  '?region=atlantis',
  '?country=x',
  '?family=x',
  '?diet=keto',
  '?sort=rating',
  '?q=a&q=b',
  `?q=${'a'.repeat(81)}`,
]) {
  test(`rejects ${query.slice(0, 20)}`, async () => {
    const { status, body } = await json(`/api/v1/dishes${query}`);
    assert.equal(status, 400);
    assert.equal(body.error.code, 'INVALID_FILTER');
  });
}

test('returns one full dish', async () => {
  const {
    body: { data },
  } = await json('/api/v1/dishes/jollof-rice');
  assert.deepEqual(
    data.origins.map((o) => o.name),
    ['Nigeria', 'Ghana', 'Senegal'],
  );
  assert.equal(data.origins[0].region.slug, 'africa');
  assert.equal(data.variations.length, 2);
  assert.equal(data.recipes[0].variation, 'nigerian');
  assert.deepEqual(data.recipes[0].ingredients[0], {
    amount: '800 g',
    item: 'long-grain rice, rinsed',
  });
  assert.equal(data.related[0].slug, 'paella');
  assert.ok(data.related.every(({ why }) => why));
});

test('returns a family with its dishes', async () => {
  const { body } = await json('/api/v1/families/rice');
  assert.equal(body.data.name, 'Rice dishes');
  assert.equal(body.data.dishes.length, 4);
});

test('returns regions and countries', async () => {
  const regions = (await json('/api/v1/regions')).body.data;
  assert.equal(regions.length, 7);
  assert.equal(regions[0].dishCount, 2);
  const africa = (await json('/api/v1/regions/africa')).body.data;
  const names = africa.countries.map((c) => c.name);
  assert.deepEqual(names, names.toSorted());
  assert.ok(['Egypt', 'Kenya', 'Senegal'].every((name) => names.includes(name)));
  assert.ok(!names.includes('Spain'));
  const kenya = (await json('/api/v1/countries/kenya')).body.data;
  assert.equal(kenya.region.name, 'Africa');
  assert.deepEqual(
    kenya.dishes.map((d) => d.name),
    ['Pilau'],
  );
  assert.equal((await json('/api/v1/regions/nope')).body.error.code, 'REGION_NOT_FOUND');
  assert.equal((await json('/api/v1/countries/nope')).body.error.code, 'COUNTRY_NOT_FOUND');
});

test('suggests through the API', async () => {
  assert.equal((await json('/api/v1/suggestions?q=pil')).body.data.groups[0].name, 'Dishes');
  assert.equal((await json(`/api/v1/suggestions?q=${'a'.repeat(81)}`)).status, 400);
});

test('gives errors in one shape', async () => {
  const missing = await json('/api/v1/dishes/nope');
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, {
    error: { code: 'DISH_NOT_FOUND', message: "We couldn't find that dish." },
  });
  assert.equal((await json('/api/v1/families/nope')).body.error.code, 'FAMILY_NOT_FOUND');
  assert.equal((await json('/api/v1/nope')).body.error.code, 'NOT_FOUND');
});

test('hides the details of unexpected faults', async (t) => {
  t.mock.method(console, 'error', () => {});
  const faulty = createApp({
    ...fourDishes(),
    getDish() {
      throw new Error('secret path');
    },
  }).listen(0);
  await new Promise((resolve) => faulty.once('listening', resolve));
  for (const path of ['/api/v1/dishes/pilau', '/dishes/pilau']) {
    const response = await fetch(`http://localhost:${faulty.address().port}${path}`);
    assert.equal(response.status, 500);
    assert.doesNotMatch(await response.text(), /secret/);
  }
  faulty.close();
});

const pages = [
  ['/', 200, /What’s the world eating\?/],
  ['/dishes', 200, /4 dishes/],
  ['/dishes?q=kenya', 200, /Results for “kenya”.*1 dish</s],
  ['/dishes?q=zzz', 200, /No dish matches everything.*You could try/s],
  ['/dishes?q=a&q=b', 400, /search/i],
  ['/dishes/pilau', 200, /Swahili Kenyan pilau/],
  ['/dishes?q=jollff', 200, /Did you mean .*jollof/s],
  ['/dishes?q=rice,+beef,+onions', 200, /Close matches.*No beef/s],
  ['/regions', 200, /Still to come.*Oceania/s],
  ['/regions/africa', 200, /Nigeria.*Pilau/s],
  ['/regions/oceania', 200, /No dishes from Oceania yet/],
  ['/regions/nope', 404, /couldn’t find/],
  ['/countries/kenya', 200, /Pilau.*More from Africa/s],
  ['/countries/nope', 404, /couldn’t find/],
  ['/families', 200, /Rice dishes/],
  ['/families/rice', 200, /One grain, many pots/],
  ['/favourites', 200, /this browser only.*Favourites need JavaScript/s],
  ['/surprise', 200, /Recipes to cook/],
  ['/credits', 200, /Douglas Lopez/],
  ['/about', 200, /personal project/],
  ['/privacy', 200, /sets no cookies/],
  ['/terms', 200, /Always check the full recipe/],
  ['/copyright', 200, /photo credits/],
  ['/dishes/nope', 404, /couldn’t find/],
  ['/families/nope', 404, /couldn’t find/],
  ['/nope', 404, /couldn’t find/],
];
for (const [path, status, content] of pages) {
  test(`page ${path} gives ${status}`, async () => {
    const response = await get(path);
    assert.equal(response.status, status);
    assert.match(response.headers.get('content-type'), /html/);
    assert.match(await response.text(), content);
  });
}

test('a surprise is never the dish just seen, and is never remembered', async () => {
  const seen = new Set();
  for (let turn = 0; turn < 40; turn++) {
    const response = await get('/surprise?after=pilau', { redirect: 'manual' });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    seen.add(response.headers.get('location'));
  }
  assert.ok(!seen.has('/dishes/pilau'));
  assert.ok(seen.size > 1, 'it varies');
  for (const query of ['after=nope', 'after=a&after=b', 'after='])
    assert.equal((await get(`/surprise?${query}`)).status, 200, query);
});

test('escapes what visitors type', async () => {
  const body = await (
    await get(`/dishes?q=${encodeURIComponent('"><script>alert(1)</script>')}`)
  ).text();
  assert.doesNotMatch(body, /<script>alert/);
});

test('sends security headers and hides the server', async () => {
  const { headers } = await get('/');
  assert.match(headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.equal(headers.get('x-powered-by'), null);
});

test('a new page never uses an old stylesheet or script', async () => {
  const body = await (await get('/')).text();
  const files = [...body.matchAll(/(?:href|src)="(\/(?:css|js)\/[^"]+)"/g)].map(([, link]) => link);
  assert.equal(files.length, 2);
  for (const file of files) {
    assert.match(file, /\?v=[0-9a-f]{8}$/);
    assert.equal((await get(file)).headers.get('cache-control'), 'no-cache');
  }
  // Scripts import each other without a version, so the browser has to check those too.
  assert.equal((await get('/js/search-bar.js')).headers.get('cache-control'), 'no-cache');
});

test('keeps the promise of no cookies', async () => {
  for (const path of ['/', '/dishes/pilau', '/surprise', '/privacy', '/api/v1/dishes'])
    assert.equal((await get(path, { redirect: 'manual' })).headers.get('set-cookie'), null, path);
});

test('the homepage counts what is really in the catalogue', async () => {
  const page = await (await get('/')).text();
  assert.match(page, /there are 4 dishes from \d+ countries/);
  assert.match(page, /Same dish, different cooks.*Nigerian jollof.*Ghanaian jollof/s);
});
