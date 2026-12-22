import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { openCatalogue } from '../server/catalogue.js';
import { createApp } from '../server/app.js';

let server, base;
before(async () => {
  server = createApp(openCatalogue('build/catalogue.db')).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const get = (path, options) => fetch(base + path, options);
const json = async (path) => {
  const response = await get(path);
  return { status: response.status, body: await response.json() };
};
const names = async (query) => (await json(`/api/v1/dishes${query}`)).body.data.map((dish) => dish.name);

test('lists dishes with pagination', async () => {
  const { status, body } = await json('/api/v1/dishes');
  assert.equal(status, 200);
  assert.deepEqual(body.data.map((d) => d.slug), ['biryani', 'jollof-rice', 'paella', 'pilau']);
  assert.deepEqual(body.pagination, { page: 1, pageSize: 20, totalItems: 4, totalPages: 1 });
});

test('splits a list into pages', async () => {
  const { body } = await json('/api/v1/dishes?pageSize=3&page=2');
  assert.deepEqual(body.data.map((d) => d.slug), ['pilau']);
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
  ['?maxMinutes=60', ['Jollof rice', 'Pilau']],
  // The pescatarian paella takes 65 minutes, so no single recipe matches both.
  ['?diet=pescatarian&maxMinutes=60', []],
];
for (const [query, expected] of searches) test(`finds dishes for ${query}`, async () => assert.deepEqual(await names(query), expected));

for (const query of ['?page=0', '?page=x', '?pageSize=51', '?maxMinutes=-5', '?region=atlantis', '?country=x', '?family=x', '?diet=keto', '?q=a&q=b', `?q=${'a'.repeat(81)}`]) {
  test(`rejects ${query.slice(0, 20)}`, async () => {
    const { status, body } = await json(`/api/v1/dishes${query}`);
    assert.equal(status, 400);
    assert.equal(body.error.code, 'INVALID_FILTER');
  });
}

test('returns one full dish', async () => {
  const { body: { data } } = await json('/api/v1/dishes/jollof-rice');
  assert.deepEqual(data.origins.map((o) => o.name), ['Nigeria', 'Ghana', 'Senegal']);
  assert.equal(data.origins[0].region.slug, 'africa');
  assert.equal(data.variations.length, 2);
  assert.equal(data.recipes[0].variation, 'nigerian');
  assert.deepEqual(data.recipes[0].ingredients[0], { amount: '800 g', item: 'long-grain rice, rinsed' });
  assert.equal(data.related[0].slug, 'paella');
});

test('returns a family with its dishes', async () => {
  const { body } = await json('/api/v1/families/rice');
  assert.equal(body.data.name, 'Rice dishes');
  assert.equal(body.data.dishes.length, 4);
});

test('gives errors in one shape', async () => {
  const missing = await json('/api/v1/dishes/nope');
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, { error: { code: 'DISH_NOT_FOUND', message: "We couldn't find that dish." } });
  assert.equal((await json('/api/v1/families/nope')).body.error.code, 'FAMILY_NOT_FOUND');
  assert.equal((await json('/api/v1/nope')).body.error.code, 'NOT_FOUND');
});

test('hides the details of unexpected faults', async (t) => {
  t.mock.method(console, 'error', () => {});
  const faulty = createApp({ ...openCatalogue('build/catalogue.db'), getDish() { throw new Error('secret path'); } }).listen(0);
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
  ['/dishes?q=kenya', 200, /1 dish for “kenya”/],
  ['/dishes?q=zzz', 200, /No dish matches “zzz”/],
  ['/dishes?q=a&q=b', 400, /search/i],
  ['/dishes/pilau', 200, /Swahili Kenyan pilau/],
  ['/families/rice', 200, /Four places, one pot of rice/],
  ['/credits', 200, /Douglas Lopez/],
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

test('escapes what visitors type', async () => {
  const body = await (await get(`/dishes?q=${encodeURIComponent('"><script>alert(1)</script>')}`)).text();
  assert.doesNotMatch(body, /<script>alert/);
});

test('sends security headers and hides the server', async () => {
  const { headers } = await get('/');
  assert.match(headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.equal(headers.get('x-powered-by'), null);
});

test('every link inside the site works', async () => {
  const seen = new Set(['/']);
  for (const path of seen) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    if (!response.headers.get('content-type').includes('html')) continue;
    for (const [, link] of (await response.text()).matchAll(/(?:href|src)="(\/[^"#]*)/g)) seen.add(link);
  }
  assert.ok(seen.size > 10);
});
