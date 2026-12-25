import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createApp } from '../src/app.js';
import { fourDishes } from './four-dishes.js';

const catalogue = fourDishes();
const servers = [];
after(() => servers.forEach((server) => server.close()));

async function start(options) {
  const server = createApp(catalogue, options).listen(0);
  servers.push(server);
  await new Promise((resolve) => server.once('listening', resolve));
  return (path, from) =>
    fetch(`http://localhost:${server.address().port}${path}`, {
      headers: from ? { 'X-Forwarded-For': from } : {},
    });
}

test('refuses more requests than the limit, and says when to try again', async () => {
  const get = await start({ requestsPerMinute: 2 });
  assert.equal((await get('/api/v1/families')).status, 200);
  assert.equal((await get('/dishes')).status, 200);

  const refused = await get('/api/v1/families');
  assert.equal(refused.status, 429);
  assert.equal((await refused.json()).error.code, 'TOO_MANY_REQUESTS');
  assert.equal(refused.headers.get('cache-control'), 'no-store');
  const wait = Number(refused.headers.get('retry-after'));
  assert.ok(wait > 0 && wait <= 60);

  const page = await get('/dishes?q=rice');
  assert.equal(page.status, 429);
  assert.match(await page.text(), /Just a moment/);
  assert.equal((await get('/')).status, 200);
});

test('starts again after a minute', async (t) => {
  const get = await start({ requestsPerMinute: 1 });
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  assert.equal((await get('/dishes')).status, 200);
  assert.equal((await get('/dishes')).status, 429);
  t.mock.timers.tick(60_000);
  assert.equal((await get('/dishes')).status, 200);
});

test('counts each visitor separately behind a proxy', async () => {
  const get = await start({ requestsPerMinute: 1, behindProxy: true });
  assert.equal((await get('/dishes', '203.0.113.1')).status, 200);
  assert.equal((await get('/dishes', '203.0.113.1')).status, 429);
  assert.equal((await get('/dishes', '203.0.113.2')).status, 200);
});

test('ignores a made-up address when there is no proxy', async () => {
  const get = await start({ requestsPerMinute: 1 });
  assert.equal((await get('/dishes', '203.0.113.1')).status, 200);
  assert.equal((await get('/dishes', '203.0.113.2')).status, 429);
});
