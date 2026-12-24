import assert from 'node:assert/strict';
import { readFileSync, realpathSync } from 'node:fs';
import { after, test } from 'node:test';
import { createApp } from '../src/app.js';
import { PUBLIC } from '../src/asset-version.js';
import { openCatalogue } from '../src/catalogue.js';

const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8'));
const server = createApp(openCatalogue('build/catalogue.db')).listen(0);
after(() => server.close());

test('Vercel finds the public files', () => {
  assert.equal(realpathSync('public'), realpathSync(PUBLIC));
});

test('Vercel sends public files with the same headers as the app', async () => {
  for (const path of [
    '/css/main.css',
    '/js/main.js',
    '/fonts/bricolage-grotesque.woff2',
    '/images/icon.svg',
  ]) {
    const rules = headers.filter(({ source }) => new RegExp(`^${source}$`).test(path));
    const sent = Object.fromEntries(
      rules.flatMap((rule) => rule.headers.map(({ key, value }) => [key, value])),
    );
    const response = await fetch(`http://localhost:${server.address().port}${path}`);
    assert.equal(response.status, 200);
    for (const name of ['Cache-Control', 'X-Content-Type-Options'])
      assert.equal(sent[name], response.headers.get(name), `${name} on ${path}`);
  }
});
