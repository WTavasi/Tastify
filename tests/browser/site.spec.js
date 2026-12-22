import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Where everything on the page sits, to prove that opening something moved nothing. */
const layout = (page) => page.evaluate(() =>
  [...document.querySelectorAll('header, main, main *:not(.hits, .hits *, .unseen, iframe, .video *), footer, footer *')].map((node) => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return [x + scrollX, y + scrollY, width, height].map(Math.round).join();
  }).join(' '));

for (const path of ['/', '/dishes', '/dishes?q=zzz', '/dishes/jollof-rice', '/dishes/pilau', '/families/rice', '/credits', '/nope']) {
  test(`${path} is accessible, fits the screen and shows its images`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => /Content Security Policy/.test(message.text()) && errors.push(message.text()));
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.html)])).toEqual([]);
    // The body's width leaves out any space kept for a scrollbar; the window's width may not.
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.body.offsetWidth)).toBe(0);
    for (const image of await page.locator('img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((node) => node.naturalWidth)).toBeGreaterThan(0);
      const box = await image.evaluate((node) => [node.offsetWidth, node.offsetHeight]);
      expect(Math.abs(box[0] - box[1])).toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
  });
}

test('search shows matches over the page and opens a dish', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const before = await layout(page);
  await page.getByLabel('Find a dish or country').fill('kenya');
  await expect(page.locator('.hits a')).toHaveCount(1);
  expect(await layout(page)).toBe(before);
  await page.keyboard.press('Escape');
  await expect(page.locator('.hits')).toBeHidden();
  await page.getByLabel('Find a dish or country').fill('kenya ');
  await page.locator('.hits a').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pilau');
});

test('search explains when nothing matches', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Find a dish or country').fill('zzz');
  await expect(page.locator('.hits')).toContainText('No dish matches');
});

test('photo credits open and close without moving the page', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const link = page.getByRole('link', { name: 'Photo credits' });
  await link.scrollIntoViewIfNeeded();
  const before = [await layout(page), await page.evaluate(() => scrollY)];
  await link.click();
  await expect(page.getByRole('dialog', { name: 'Photo credits' })).toContainText('Douglas Lopez');
  expect([await layout(page), await page.evaluate(() => scrollY)]).toEqual(before);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(link).toBeFocused();
});

test('a video contacts YouTube only when played, in the same space', async ({ page }) => {
  const youtube = [];
  await page.route(/youtube|ytimg/, (route) => {
    youtube.push(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: 'player' });
  });
  await page.goto('/dishes/pilau');
  await page.evaluate(() => document.fonts.ready);
  const before = await layout(page);
  expect(youtube).toEqual([]);
  await page.getByRole('link', { name: /Watch Swahili/ }).click();
  await expect(page.locator('iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/pm4TgsV7PfQ/);
  await expect.poll(() => youtube.length).toBe(1);
  expect(await layout(page)).toBe(before);
});

test('the same fact lines up across dishes', async ({ page }) => {
  await page.goto('/families/rice');
  const tops = await page.locator('.plates li').evaluateAll((dishes) => dishes.slice(0, 2).map((dish) =>
    [...dish.querySelectorAll('dt')].map((fact) => Math.round(fact.getBoundingClientRect().top))));
  expect(tops[0]).toHaveLength(4);
  expect(tops[0]).toEqual(tops[1]);
});

test('a plate rises when reached by keyboard', async ({ page }) => {
  await page.goto('/');
  const stall = page.locator('.serve').first();
  const top = () => stall.locator('img').evaluate((node) => node.getBoundingClientRect().top + scrollY);
  const height = await stall.locator('img').evaluate((node) => node.offsetHeight);
  const before = await top();
  await page.getByRole('button', { name: 'Search' }).focus();
  await page.keyboard.press('Tab');
  await expect(stall).toBeFocused();
  await expect.poll(async () => Math.round(before - await top())).toBe(Math.round(height * 0.06));
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('search, credits and videos still work', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Find a dish or country').fill('spain');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page).toHaveURL(/\/dishes\?q=spain/);
    await page.getByRole('link', { name: /Paella/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paella');
    await page.getByRole('link', { name: 'Photo credits' }).click();
    await expect(page).toHaveURL(/\/credits/);
    await page.goto('/dishes/pilau');
    await expect(page.locator('[data-video]').first()).toHaveAttribute('href', /youtube\.com\/watch/);
  });
});
