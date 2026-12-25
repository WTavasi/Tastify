import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { openCatalogue } from '../src/catalogue.js';
import { createSearch, IDEAS } from '../src/search/index.js';

// These run on the real catalogue, and hold however many dishes it has.
const catalogue = openCatalogue('build/catalogue.db');
const search = createSearch(catalogue);
const names = (q) => search.find({ q, pageSize: 100 }).data.map((dish) => dish.name);

let server, base;
before(async () => {
  server = createApp(catalogue).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());
const get = (path) => fetch(base + path);

test('every region has a dish and a stall', async () => {
  const home = await (await get('/')).text();
  for (const { slug, dishCount } of catalogue.regions) {
    assert.ok(dishCount > 0, slug);
    assert.match(home, new RegExp(`class="stall" data-region="${slug}"`));
  }
});

test('a stall prefers a dish photographed from above', async () => {
  const home = await (await get('/')).text();
  const shown = home.replace(/<template>.*?<\/template>/gs, '');
  const chosen = [...shown.matchAll(/class="serve" href="\/dishes\/([^"]+)"/g)].map(
    ([, slug]) => slug,
  );
  assert.equal(chosen.length, catalogue.regions.length);
  for (const slug of chosen) assert.notEqual(catalogue.getDish(slug).photo.fromAbove, false, slug);
  assert.doesNotMatch(home, /Photo to come/);
  // The first dish, and three more for each stall to change to.
  assert.equal(home.split('class="serve"').length - 1, catalogue.regions.length * 4);
});

test('every search idea finds something', () => {
  for (const idea of IDEAS) assert.ok(names(idea).length, idea);
});

test('every dish can be found by its name and its other names', () => {
  for (const { slug } of catalogue.allCards()) {
    const { name, otherNames } = catalogue.getDish(slug);
    for (const each of [name, ...otherNames]) assert.ok(names(each).includes(name), each);
  }
});

test('a dish name wins over the ingredients inside it, even half typed', () => {
  assert.equal(names('rice and peas')[0], 'Rice and peas');
  assert.equal(names('rice and pe')[0], 'Rice and peas');
  assert.ok(names('rice, peas').includes('Paella'), 'a list still means ingredients');
});

test('a vegan recipe also suits vegetarians, pescatarians and people avoiding dairy', () => {
  assert.ok(names('vegan').includes('Mujaddara'));
  for (const diet of ['vegetarian', 'pescatarian', 'dairy free'])
    for (const name of names('vegan')) assert.ok(names(diet).includes(name), `${name}, ${diet}`);
  assert.ok(!names('vegetarian').includes('Ceviche'));
  assert.ok(!names('vegan').includes('Pavlova'));
});

test('ingredients with similar names are kept apart', () => {
  assert.ok(names('fish sauce').includes('Pho'));
  assert.ok(!names('fish sauce').includes('Ceviche'), 'fish is not fish sauce');
  assert.ok(!names('fish').includes('Pho'), 'fish sauce is not fish');
  assert.ok(!names('beef, rice').includes('Pho'), 'rice noodles are not rice');
});

test('every link inside the site works', async () => {
  const seen = new Set(['/']);
  for (const path of seen) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    if (!response.headers.get('content-type').includes('html')) continue;
    for (const [, link] of (await response.text()).matchAll(/(?:href|src)="(\/[^"#]*)/g))
      seen.add(link);
  }
  assert.ok(seen.size > 10);
});
