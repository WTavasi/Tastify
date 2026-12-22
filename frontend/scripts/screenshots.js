import { mkdirSync } from 'node:fs';
import { chromium, devices } from '@playwright/test';
import { createApp } from '../../backend/src/app.js';
import { openCatalogue } from '../../backend/src/catalogue.js';

// Retakes every picture used in the README and docs, so they always match the site.
const FOLDER = 'docs/images';
const DESKTOP = { viewport: { width: 1360, height: 850 } };
const { viewport, userAgent, isMobile, hasTouch } = devices['Pixel 7'];
const PHONE = { viewport, userAgent, isMobile, hasTouch, deviceScaleFactor: 1.5 };

const type = (text) => async (page) => {
  await page.getByRole('combobox').fill(text);
  await page.getByRole('option').first().waitFor();
};

const saveTwo = async (page) => {
  await page.evaluate(() => localStorage.setItem('favourites', '["paella","jollof-rice"]'));
  await page.reload();
};

const SHOTS = [
  ['home', '/', DESKTOP],
  ['suggestions', '/', DESKTOP, type('ri')],
  ['results', '/dishes?q=rice,+beef,+onions', DESKTOP],
  ['region', '/regions/africa', DESKTOP],
  ['dish', '/dishes/jollof-rice', DESKTOP],
  ['family', '/families/rice', DESKTOP],
  ['favourites', '/favourites', DESKTOP, saveTwo],
  ['phone-home', '/', PHONE],
  ['phone-suggestions', '/', PHONE, type('ri')],
  ['phone-dish', '/dishes/jollof-rice', PHONE],
  [
    'phone-filters',
    '/dishes',
    PHONE,
    (page) => page.getByRole('button', { name: 'Filters' }).click(),
  ],
];

mkdirSync(FOLDER, { recursive: true });
const server = createApp(openCatalogue('build/catalogue.db')).listen(0);
const browser = await chromium.launch({ channel: 'chrome' });
const baseURL = `http://localhost:${server.address().port}`;

await Promise.all(
  SHOTS.map(async ([name, path, device, act]) => {
    const page = await browser.newPage({ ...device, baseURL });
    await page.goto(path, { waitUntil: 'networkidle' });
    await act?.(page);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `${FOLDER}/${name}.jpg`, type: 'jpeg', quality: 82 });
  }),
);

await browser.close();
server.close();
console.log(`Took ${SHOTS.length} screenshots in ${FOLDER}.`);
