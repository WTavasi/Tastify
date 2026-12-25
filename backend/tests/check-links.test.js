import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { checkLink, outsideLinks, report } from '../scripts/check-links.js';

const ANSWERS = { '/': 200, '/recipe': 200, '/gone': 404, '/removed': 410, '/refused': 403 };
let base;
const server = createServer((request, response) => {
  if (request.url === '/closed') response.writeHead(302, { Location: '/' });
  else response.writeHead(ANSWERS[request.url] ?? 500);
  response.end();
});
before(async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

for (const [path, expected] of [
  ['/recipe', 'works'],
  ['/', 'works'],
  ['/gone', 'broken'],
  ['/removed', 'broken'],
  ['/closed', 'broken'],
  ['/refused', 'unsure'],
  ['/fault', 'unsure'],
])
  test(`a link to ${path} counts as ${expected}`, async () => {
    assert.equal((await checkLink(base + path)).result, expected);
  });

test('a deleted video counts as broken', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('Bad Request', { status: 400 }));
  const { result } = await checkLink('https://www.youtube.com/watch?v=abcdefghijk');
  assert.equal(result, 'broken');
});

test('collects each address once, videos included', () => {
  const dish = (slug) => ({
    slug,
    sources: [{ url: 'https://a.example/story' }],
    recipes: [{ url: `https://a.example/${slug}`, video: 'abcdefghijk' }],
    photo: { source: 'https://a.example/photo', licenceUrl: 'https://a.example/licence' },
  });
  const links = outsideLinks([dish('one'), dish('two')]);
  assert.equal(links.length, 6);
  assert.deepEqual(links.find(({ url }) => url.includes('watch?v=abcdefghijk')).dishes, [
    'one',
    'two',
  ]);
});

test('names the dishes that use a broken link', () => {
  const text = report([
    { url: 'https://a.example/x', result: 'broken', reason: '404', dishes: ['pilau'] },
    { url: 'https://a.example/y', result: 'works', dishes: ['paella'] },
  ]);
  assert.match(text, /Checked 2 links\. 1 broken, 0 could/);
  assert.match(text, /a\.example\/x \(404\), used by pilau/);
  assert.doesNotMatch(text, /paella/);
});
