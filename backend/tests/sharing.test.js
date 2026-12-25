import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import { PUBLIC } from '../src/asset-version.js';
import { openCatalogue } from '../src/catalogue.js';
import { SITE } from '../src/site-address.js';

const catalogue = openCatalogue('build/catalogue.db');
const server = createApp(catalogue).listen(0);
let base;
before(async () => {
  if (!server.listening) await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const text = async (path) => (await fetch(base + path)).text();
const property = (page, name) =>
  page.match(new RegExp(`<meta property="og:${name}" content="([^"]*)"`))?.[1];

test('every page in the sitemap opens at its own address, with a picture that exists', async () => {
  const response = await fetch(`${base}/sitemap.xml`);
  assert.match(response.headers.get('content-type'), /xml/);
  const addresses = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, address]) => address,
  );
  assert.equal(new Set(addresses).size, addresses.length);
  for (const { slug } of catalogue.allCards())
    assert.ok(addresses.includes(`${SITE}/dishes/${slug}`), slug);
  for (const address of addresses) {
    const answer = await fetch(base + address.slice(SITE.length));
    assert.equal(answer.status, 200, address);
    const page = await answer.text();
    assert.ok(page.includes(`<link rel="canonical" href="${address}">`), address);
    assert.ok(existsSync(join(PUBLIC, property(page, 'image').slice(SITE.length))), address);
  }
});

test('a shared dish shows its own name, words and photo', async () => {
  const page = await text('/dishes/paella');
  assert.equal(property(page, 'title'), 'Paella');
  assert.equal(property(page, 'image'), `${SITE}/images/dishes/paella-wide-1200.webp`);
  assert.equal(property(page, 'description'), catalogue.getDish('paella').summary);
});

test('searches, favourites and missing pages stay out of search engines', async () => {
  for (const path of ['/dishes?q=rice', '/dishes?page=2', '/favourites', '/nope']) {
    const page = await text(path);
    assert.match(page, /<meta name="robots" content="noindex">/, path);
    assert.doesNotMatch(page, /canonical|og:/, path);
  }
});

test('robots.txt leads to the sitemap', async () => {
  assert.match(await text('/robots.txt'), new RegExp(`Sitemap: ${SITE}/sitemap.xml`));
});
