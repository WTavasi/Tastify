import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Where everything on the page sits, to prove that opening something moved nothing. */
const layout = async (page) => {
  // Plates turn as the page scrolls. Give them a moment to catch up.
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  return page.evaluate(() =>
    [
      ...document.querySelectorAll(
        'header, .seek, .seek input, .top nav a, main, main *:not(iframe, .video *, .hits, .hits *, .stalls *, #filters, #filters *), footer, footer *',
      ),
    ]
      .map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return [x + scrollX, y + scrollY, width, height].map(Math.round).join();
      })
      .join(' '),
  );
};

for (const path of [
  '/',
  '/dishes',
  '/dishes?q=zzz',
  '/dishes/jollof-rice',
  '/dishes/pilau',
  '/families',
  '/families/rice',
  '/regions',
  '/regions/africa',
  '/regions/oceania',
  '/dishes/kokoda',
  '/dishes/bibimbap',
  '/families/citrus-cured-fish',
  '/dishes/ugali',
  '/dishes/chapati',
  '/dishes/momo',
  '/dishes/arroz-con-leche',
  '/families/maize-and-cassava',
  '/families/skewers',
  '/dishes/ramen',
  '/dishes/lamington',
  '/families/stews',
  '/countries/japan',
  '/dishes/tagine',
  '/families/savoury-bakes',
  '/countries/mexico',
  '/countries/kenya',
  '/dishes?q=rice,beef,onions',
  '/favourites',
  '/credits',
  '/about',
  '/privacy',
  '/terms',
  '/copyright',
  '/nope',
]) {
  test(`${path} is accessible, fits the screen and shows its images`, async ({ page }) => {
    const errors = [];
    // Words fading in and out would be measured at a random moment.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    page.on('pageerror', (error) => errors.push(error.message));
    page.on(
      'console',
      (message) => /Content Security Policy/.test(message.text()) && errors.push(message.text()),
    );
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.html)])).toEqual([]);
    // The body's width leaves out any space kept for a scrollbar; the window's width may not.
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - document.body.offsetWidth),
    ).toBe(0);
    for (const image of await page.locator('img:not([aria-hidden] *)').all()) {
      // Photos in stalls that are off the screen wait until they are close.
      await image.evaluate((node) => (node.loading = 'eager'));
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((node) => node.naturalWidth)).toBeGreaterThan(0);
      const { width, height, natural, cropped } = await image.evaluate((node) => ({
        width: node.offsetWidth,
        height: node.offsetHeight,
        natural: node.naturalWidth / node.naturalHeight,
        cropped: getComputedStyle(node).objectFit === 'cover',
      }));
      // Never stretched: either its own shape, or cropped to fit.
      expect(height).toBeGreaterThan(0);
      if (!cropped) expect(Math.abs(width / height / natural - 1)).toBeLessThan(0.01);
    }
    expect(errors).toEqual([]);
  });
}

const bar = (page) => page.getByRole('combobox', { name: /Search dishes/ });
/** Checks an open panel. The stalls behind it are half covered, and are checked with it closed above. */
const accessible = async (page) => {
  const { violations } = await new AxeBuilder({ page })
    .exclude('.stalls')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.html)])).toEqual([]);
};

test('suggestions are grouped, sit over the page and can be used by keyboard', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const before = await layout(page);
  await bar(page).fill('ri');
  await expect(
    page.getByRole('group', { name: 'Ingredients' }).getByRole('option').first(),
  ).toContainText('Rice');
  await expect(page.getByRole('group', { name: 'More' })).toContainText('Rice dishes');
  await expect(bar(page)).toHaveAttribute('aria-expanded', 'true');
  expect(await layout(page)).toBe(before);
  await accessible(page);

  await page.keyboard.press('ArrowDown');
  const first = page.getByRole('option').first();
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(bar(page)).toHaveAttribute('aria-activedescendant', await first.getAttribute('id'));
  await expect(bar(page)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('option').last()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).toBeHidden();
  await expect(bar(page)).toHaveAttribute('aria-expanded', 'false');

  await bar(page).fill('pila');
  await expect(first).toContainText('Pilau');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/dishes\/pilau$/);
});

test('the search bar is one joined piece with one highlight', async ({ page }) => {
  for (const path of ['/', '/regions/africa']) {
    await page.goto(path);
    await expect(page.locator('.seek')).toHaveCount(1);
    await bar(page).focus();
    const look = await page.locator('.seek form').evaluate((form) => {
      const outer = form.getBoundingClientRect();
      const [input, button] = ['input', 'button'].map((name) =>
        form.querySelector(`:scope > ${name}`).getBoundingClientRect(),
      );
      return {
        gap: Math.round(button.left - input.right),
        inside:
          input.left > outer.left &&
          button.right < outer.right &&
          button.top > outer.top &&
          button.bottom < outer.bottom,
        highlight: getComputedStyle(form).outlineWidth,
        inner: getComputedStyle(form.querySelector('input')).outlineStyle,
      };
    });
    expect(look).toEqual({ gap: 4, inside: true, highlight: '3px', inner: 'none' });
  }
});

test('every control is big enough to press', async ({ page, isMobile }) => {
  for (const path of [
    '/',
    '/dishes',
    '/dishes/pilau',
    '/regions',
    '/regions/africa',
    '/families',
    '/favourites',
  ]) {
    await page.goto(path);
    if (isMobile && path === '/dishes') await page.getByRole('button', { name: 'Filters' }).click();
    // Links inside a sentence are left out, as they follow the size of the text.
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('a:not(.skip), button, select, .tick, [type=search]')]
        .filter((node) => node.checkVisibility() && (node.matches('.button') || !node.closest('p')))
        .map((node) => [node.textContent.trim() || node.name, node.getBoundingClientRect()])
        .filter(([, { width, height }]) => width < 44 || height < 44)
        .map(([name, { width, height }]) => `${name} ${width} x ${height}`),
    );
    expect.soft(small, path).toEqual([]);
  }
});

test('ideas under the homepage search can be opened', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('list', { name: 'Try' })
    .getByRole('link', { name: 'rice, beef, onions' })
    .click();
  await expect(page.locator('.also')).toContainText('No beef');
});

test('Enter searches for exactly what was typed', async ({ page }) => {
  await page.goto('/');
  await bar(page).fill('rice, beef, onions');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Results for “rice, beef, onions”',
  );
  await expect(bar(page)).toHaveValue('rice, beef, onions');
  await expect(page.locator('.also')).toContainText('No beef');
});

test('waits for a pause before asking for suggestions', async ({ page }) => {
  const asked = [];
  page.on(
    'request',
    (request) =>
      request.url().includes('/suggestions') &&
      asked.push(new URL(request.url()).searchParams.get('q')),
  );
  await page.clock.install();
  await page.goto('/');
  await page.clock.pauseAt(Date.now() + 60_000);
  await bar(page).pressSequentially('kenya');
  expect(asked.filter(Boolean), 'asks nothing while typing').toEqual([]);
  await page.clock.runFor(1000);
  await expect(page.getByRole('group', { name: 'Places' })).toContainText('Kenya');
  expect(asked.filter(Boolean)).toEqual(['kenya']);
});

test('an empty search bar offers ideas and recent searches', async ({ page }) => {
  await page.goto('/dishes?q=potato');
  await page.goto('/');
  await page.keyboard.press('/');
  await expect(bar(page)).toBeFocused();
  await expect(bar(page)).toHaveValue('');
  await expect(page.getByRole('group', { name: 'Recent searches' })).toContainText('potato');
  await expect(
    page.getByRole('group', { name: 'Try searching for' }).getByRole('option'),
  ).toHaveCount(4);
  await accessible(page);
  await page.getByRole('button', { name: 'Clear recent searches' }).click();
  await expect(page.getByRole('group', { name: 'Recent searches' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.locator('h1').click();
  await page.keyboard.press('Control+k');
  await expect(bar(page)).toBeFocused();
});

test('a typing mistake gets a suggestion', async ({ page }) => {
  await page.goto('/');
  await bar(page).fill('jollff');
  await page.getByRole('group', { name: 'Did you mean' }).getByRole('option').click();
  await expect(page.locator('[data-results]')).toContainText('Jollof rice');
});

test('filters update the results, the address and the back button', async ({ page, isMobile }) => {
  await page.goto('/dishes?q=rice');
  await page.evaluate(() => document.fonts.ready);
  const count = page.locator('.count');
  await expect(count).toHaveText(/^\d+ dishes$/);
  const all = await count.textContent();
  const some = page.locator('.count', { hasNotText: all });
  if (isMobile) {
    const before = await layout(page);
    await page.getByRole('button', { name: 'Filters' }).click();
    await expect(page.locator('#filters')).toBeVisible();
    expect(await layout(page)).toBe(before);
    await accessible(page);
  }
  await page.getByLabel('45 minutes or less').check();
  await expect(some).toHaveText(/^\d+ dish(es)?$/);
  const fewer = await some.textContent();
  expect(parseInt(fewer)).toBeLessThan(parseInt(all));
  await expect(page).toHaveURL(/\/dishes\?q=rice&maxMinutes=45$/);
  if (isMobile) {
    await page.getByRole('button', { name: 'Show results' }).click();
    await expect(page.locator('#filters')).toBeHidden();
  }
  await page.reload();
  await expect(count).toHaveText(fewer);
  await page.goBack();
  await expect(count).toHaveText(all);
  await expect(page.locator('[name=maxMinutes][value=""]')).toBeChecked();
  await page.goForward();
  await expect(count).toHaveText(fewer);
  await page.getByRole('link', { name: 'Clear filters' }).click();
  await expect(page).toHaveURL(/\/dishes\?q=rice$/);
});

test('from a region to a country to a dish', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Regions' })
    .click();
  await page.getByRole('link', { name: 'Africa', exact: true }).click();
  await page.getByRole('link', { name: 'Kenya', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kenya');
  await page.getByRole('main').getByRole('link', { name: /Pilau/ }).click();
  await expect(page).toHaveURL(/\/dishes\/pilau$/);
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
  await expect(page.locator('iframe')).toHaveAttribute(
    'src',
    /youtube-nocookie\.com\/embed\/pm4TgsV7PfQ/,
  );
  await expect.poll(() => youtube.length).toBe(1);
  expect(await layout(page)).toBe(before);
});

test('the same fact lines up across dishes', async ({ page }) => {
  await page.goto('/families/rice');
  const tops = await page
    .locator('.plates li')
    .evaluateAll((dishes) =>
      dishes
        .slice(0, 2)
        .map((dish) =>
          [...dish.querySelectorAll('dt')].map((fact) =>
            Math.round(fact.getBoundingClientRect().top),
          ),
        ),
    );
  expect(tops[0]).toHaveLength(4);
  expect(tops[0]).toEqual(tops[1]);
});

test.describe('the homepage stalls', () => {
  /** Phones have no room for seven dots, so there the arrows are used. */
  const choose = async (page, region, name) => {
    const dot = page.getByRole('button', { name, exact: true });
    if (await dot.isVisible()) await dot.click();
    else
      for (let turn = 0; turn < 7 && !(await isOpen(page, region)); turn++) {
        await page.getByRole('button', { name: 'Next region' }).click();
        await page.waitForTimeout(800);
      }
    await expect.poll(() => isOpen(page, region)).toBe(true);
  };
  // The row joins up with copies of itself, so the open stall may be a copy.
  const isOpen = (page, region) =>
    page
      .locator(`.stall[data-region=${region}]`)
      .evaluateAll((all) =>
        all.some((stall) => Number(stall.style.getPropertyValue('--grown')) > 0.99),
      );
  const places = (page) =>
    page.locator('.stall').evaluateAll((all) => all.map((stall) => stall.style.transform).join());
  const watch = async (page) => {
    await page.goto('/');
    await page
      .locator('.stalls')
      .evaluate((node) => scrollTo(0, node.getBoundingClientRect().top + scrollY - 60));
    await page.mouse.move(5, 5);
  };
  const point = async (page) => {
    const { x, y, width, height } = await page.locator('.stalls').boundingBox();
    return [x + width / 2, y + height * 0.7];
  };

  test('move by themselves, slow to a stop when pointed at, then carry on', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'phones have no pointer');
    await watch(page);
    const start = await places(page);
    await expect.poll(() => places(page), { timeout: 5000 }).not.toBe(start);
    await page.waitForTimeout(1500); // up to full speed
    await page.mouse.move(...(await point(page)));
    const atOnce = await places(page);
    await page.waitForTimeout(300);
    expect(await places(page), 'slows rather than stopping dead').not.toBe(atOnce);
    await page.waitForTimeout(2500);
    const stopped = await places(page);
    await page.waitForTimeout(500);
    expect(await places(page)).toBe(stopped);
    await page.mouse.move(5, 5);
    await expect.poll(() => places(page)).not.toBe(stopped);
  });

  test('can be paused, chosen and stepped through', async ({ page }) => {
    await watch(page);
    await page.getByRole('button', { name: 'Pause' }).click();
    await choose(page, 'europe', 'Europe');
    await expect(page.locator('.dot[aria-current]')).toHaveAttribute('aria-label', 'Europe');
    const told = page.locator('.stall[data-region=europe] .about');
    await expect
      .poll(() => told.evaluateAll((all) => all.map((node) => getComputedStyle(node).opacity)))
      .toContain('1');
    await page.getByRole('button', { name: 'Previous region' }).click();
    await expect.poll(() => isOpen(page, 'east-and-southeast-asia')).toBe(true);
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => isOpen(page, 'europe')).toBe(true);
    const stopped = await places(page);
    await page.waitForTimeout(4000);
    expect(await places(page), 'stays paused').toBe(stopped);
  });

  test('open when reached by keyboard', async ({ page }) => {
    await page.goto('/');
    const top = () =>
      page
        .locator('.stall h2 a')
        .first()
        .evaluate((node) => node.getBoundingClientRect().top + scrollY);
    const before = await top();
    for (const region of ['africa', 'americas', 'south-asia', 'oceania']) {
      await page.locator(`.stall[data-region=${region}] h2 a`).first().focus();
      await page.keyboard.press('Tab');
      await expect(page.locator(`.stall[data-region=${region}] .serve`).first()).toBeFocused();
      await expect.poll(() => isOpen(page, region)).toBe(true);
    }
    expect(await top(), 'names stay level').toBe(before);
  });

  test('can be dragged without opening a dish, and pressed to open one', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watch(page);
    await choose(page, 'east-and-southeast-asia', 'East and Southeast Asia');
    const [x, y] = await point(page);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 120, y, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => isOpen(page, 'europe')).toBe(true);
    await expect(page).toHaveURL('/');
    const dish = await page.evaluate(
      ([left, top]) => {
        const link = document.elementFromPoint(left, top).closest('.stall[data-region=europe] a');
        return link.getAttribute('href');
      },
      [x, y],
    );
    expect(dish).toMatch(/^\/dishes\/[a-z-]+$/);
    await page.mouse.click(x, y);
    await expect(page).toHaveURL(dish);
  });

  test('have their photos ready before they slide into view', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    // Nobody has moved the stalls yet, but the ones still out of sight are ready too.
    await expect
      .poll(() =>
        page
          .locator('.window img')
          .evaluateAll((all) => all.filter((node) => !node.naturalWidth).map((node) => node.alt)),
      )
      .toEqual([]);
  });

  /** Every dish now in the row, and the ones on the screen, by region. */
  const served = (page) =>
    page.locator('.stall').evaluateAll((all) =>
      all.map((stall) => {
        const { left, right } = stall.getBoundingClientRect();
        const dish = stall.querySelector('.serve').getAttribute('href');
        return { dish, isSeen: right > 0 && left < innerWidth };
      }),
    );

  test('change dishes out of sight as they move by themselves', async ({ page }) => {
    await page.clock.install();
    await watch(page);
    const first = await served(page);
    // A lap takes about a minute. Look often enough to catch a dish changing on the screen.
    let before = first;
    for (let look = 0; look < 40; look++) {
      await page.clock.runFor(1500);
      const now = await served(page);
      now.forEach(({ dish, isSeen }, index) => {
        if (isSeen && before[index].isSeen) expect(dish).toBe(before[index].dish);
      });
      before = now;
    }
    const changed = before.filter(({ dish }, index) => dish !== first[index].dish);
    expect(changed.length).toBeGreaterThan(3);
    await expect(page.locator('.stall .serve')).toHaveCount(first.length);
  });

  test('keep their dishes when someone moves them by hand', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watch(page);
    const dishes = async () => (await served(page)).map(({ dish }) => dish);
    const before = await dishes();
    for (let turn = 0; turn < 9; turn++)
      await page.getByRole('button', { name: 'Next region' }).click();
    await page.waitForTimeout(500);
    expect(await dishes()).toEqual(before);
  });

  test('stay still for people who ask for less movement', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watch(page);
    await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
    const start = await places(page);
    await page.waitForTimeout(3000);
    expect(await places(page)).toBe(start);
  });

  test('start exactly where the page first drew them', async ({ page }) => {
    const boxes = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('.stall:not([aria-hidden]), .steer, .steer ~ *')].map(
          (node) => {
            const { x, y, height } = node.getBoundingClientRect();
            return [x, y, height].map(Math.round);
          },
        ),
      );
    // Hold the script back to see the page as it first appears.
    let send;
    const ready = new Promise((resolve) => (send = resolve));
    await page.route('**/js/moving-stalls.js', async (route) => {
      await ready;
      await route.continue();
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'commit' });
    await page.locator('.foot').waitFor();
    await expect(page.locator('.stalls')).toHaveCSS('display', 'flex');
    await page.evaluate(() => document.fonts.ready);
    const before = await boxes();
    send();
    await page.getByRole('button', { name: 'Play' }).waitFor();
    // A stall waiting off the screen may move to the other side of it.
    const width = page.viewportSize().width;
    const stalls = await page.locator('.stall:not([aria-hidden])').count();
    const after = await boxes();
    before.forEach((box, index) => {
      if (box[0] < width * 0.8 || index >= stalls) expect(after[index]).toEqual(box);
    });
  });
});

test('a family tile shows more of its dishes while pointed at', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones have no pointer');
  await page.goto('/');
  const tile = page.locator('.way').first();
  await tile.scrollIntoViewIfNeeded();
  const caption = tile.locator('.pictured');
  await expect(caption).toHaveText('Pictured: Momo, South Asia');
  const size = await tile.boundingBox();
  await tile.hover();
  await expect(caption).not.toHaveText(/Momo/);
  await expect(tile.locator('img')).toHaveCount(1);
  const alt = await tile.locator('img').getAttribute('data-caption');
  await page.mouse.move(2, 2);
  await expect(caption).toHaveText(alt);
  const after = await tile.boundingBox();
  expect([after.width, after.height]).toEqual([size.width, size.height]);
});

test('no caption changes the height of its tile', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 375, 412, 800, 1000, 1360]) {
    await page.setViewportSize({ width, height: 800 });
    const moved = await page.locator('.way').evaluateAll((tiles) =>
      tiles.flatMap((tile) => {
        const caption = tile.querySelector('.pictured');
        const own = caption.textContent;
        const height = tile.offsetHeight;
        return [...tile.querySelector('template').content.children]
          .map(({ dataset }) => {
            caption.textContent = dataset.caption;
            const change = tile.offsetHeight - height;
            caption.textContent = own;
            return [dataset.caption, change];
          })
          .filter(([, change]) => change);
      }),
    );
    expect(moved, `at ${width}`).toEqual([]);
  }
});

test('every control can be reached by keyboard, with a short name and a visible ring', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the same controls as on a desktop');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const controls = page.locator(
    ':is(a[href], button, input:not([type=radio]), input[type=radio]:checked):visible:not([tabindex="-1"])',
  );
  const total = await controls.count();
  let reached = 0;
  for (; reached < total + 5; reached++) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate(() => {
      const node = document.activeElement;
      if (node === document.body) return null;
      const rings = [node, node.closest('label'), node.closest('form')].filter(Boolean);
      const hasRing =
        rings.some((each) => getComputedStyle(each).outlineStyle !== 'none') ||
        getComputedStyle(node, '::after').outlineStyle !== 'none';
      return { hasRing, html: node.outerHTML.slice(0, 120) };
    });
    if (!at) break;
    expect(at.hasRing, at.html).toBe(true);
  }
  expect(reached).toBe(total);
  await expect(page.locator('.rolling .plate-link').first()).toHaveAccessibleName('Bibimbap');
});

test('a new count is announced when a filter changes', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the filters are in a drawer');
  await page.goto('/dishes');
  await page.locator('.count').evaluate((node) => (node.dataset.same = 'yes'));
  await page.getByLabel('Vegan').check();
  const count = page.locator('.count[data-same=yes][role=status]');
  await expect(count).not.toHaveText('60 dishes');
  await expect(count).toHaveText(/^\d+ dish/);
  const total = await page.locator('[data-results] .plates').first().locator('li').count();
  await expect(count).toHaveText(new RegExp(`^${total} `));
});

test('the chosen comparison shows in high contrast mode', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/');
  const outline = (name) =>
    page
      .locator('.choices label')
      .filter({ hasText: name })
      .evaluate((node) => getComputedStyle(node).outlineStyle);
  expect(await outline('Jollof rice')).toBe('solid');
  expect(await outline('Ramen')).toBe('none');
});

test('choosing a dish to compare moves nothing', async ({ page }) => {
  await page.goto('/');
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  await expect(page.getByRole('heading', { name: 'Nigerian jollof' })).toBeVisible();
  await page.getByText('Ramen', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Miso ramen' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nigerian jollof' })).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { name: 'Lamb with dried fruit' })).toBeVisible();
  expect(await height()).toBe(before);
});

test.describe('favourites', () => {
  const heart = (page, dish) => page.getByRole('button', { name: `Favourite ${dish}` });
  const names = (page) => page.locator('[data-favourites] h2');
  const save = async (page, slug, dish) => {
    await page.goto(`/dishes/${slug}`);
    await heart(page, dish).click();
    await expect(heart(page, dish)).toHaveAttribute('aria-pressed', 'true');
  };

  test('are saved in this browser, newest first, without telling the server', async ({ page }) => {
    await page.goto('/favourites');
    await expect(page.getByText('Nothing saved yet')).toBeVisible();
    await expect(names(page).first()).toBeHidden();
    await page.goto('/dishes/pilau');
    const before = await layout(page);
    await heart(page, 'Pilau').click();
    expect(await layout(page), 'nothing moves').toBe(before);
    await save(page, 'paella', 'Paella');
    const asked = [];
    page.on('request', (request) => asked.push(request.url()));
    await page.getByRole('link', { name: 'Favourites', exact: true }).click();
    await expect(names(page)).toHaveText(['Paella', 'Pilau']);
    await expect(page.getByText('Nothing saved yet')).toBeHidden();
    expect(asked.filter((url) => /api|[?&](?!v=)/.test(url))).toEqual([]);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);
  });

  test('stay in place when removed, so they can be put back', async ({ page }) => {
    await save(page, 'pilau', 'Pilau');
    await page.goto('/favourites');
    await heart(page, 'Pilau').click();
    await expect(heart(page, 'Pilau')).toHaveAttribute('aria-pressed', 'false');
    await expect(names(page)).toHaveText(['Pilau']);
    await page.reload();
    await expect(page.getByText('Nothing saved yet')).toBeVisible();
    await page.goto('/dishes/pilau');
    await expect(heart(page, 'Pilau')).toHaveAttribute('aria-pressed', 'false');
  });

  test('agree between two tabs', async ({ page, context }) => {
    await page.goto('/dishes/pilau');
    const other = await context.newPage();
    await save(other, 'pilau', 'Pilau');
    await expect(heart(page, 'Pilau')).toHaveAttribute('aria-pressed', 'true');
  });

  test('survive damaged storage, and say when saving fails', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('favourites', '{"broken'));
    await page.goto('/favourites');
    await expect(page.getByText('Nothing saved yet')).toBeVisible();
    await page.evaluate(() => localStorage.setItem('favourites', '["gone-dish","pilau",7]'));
    await page.reload();
    await expect(names(page)).toHaveText(['Pilau']);
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new Error('full');
      };
    });
    await page.goto('/dishes/paella');
    await heart(page, 'Paella').click();
    await expect(page.getByRole('button', { name: /can’t save/ })).toBeDisabled();
  });
});

test('"Surprise me" opens a dish, then a different one', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Surprise me' }).click();
  await expect(page).toHaveURL(/\/dishes\/[a-z-]+$/);
  const first = page.url();
  await page.getByRole('link', { name: 'Surprise me' }).click();
  await expect(page).toHaveURL(
    (url) => /^\/dishes\/[a-z-]+$/.test(url.pathname) && url.href !== first,
  );
});

test('pages fit narrow phones', async ({ page }) => {
  for (const path of ['/', '/dishes/jollof-rice', '/favourites']) {
    await page.goto(path);
    for (const width of [320, 360, 375]) {
      await page.setViewportSize({ width, height: 640 });
      const spare = await page.evaluate(
        () => document.documentElement.scrollWidth - document.body.offsetWidth,
      );
      expect(spare, `${path} at ${width}`).toBe(0);
    }
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('search, credits and videos still work', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/Search dishes/).fill('spain');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(page).toHaveURL(/\/dishes\?q=spain/);
    await page.getByRole('link', { name: /Paella/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paella');
    await page.getByRole('link', { name: 'Photo credits' }).click();
    await expect(page).toHaveURL(/\/credits/);
    await page.goto('/favourites');
    await expect(page.locator('noscript p')).toBeVisible();
    await expect(page.locator('[data-favourites] h2').first()).toBeHidden();
    await page.goto('/dishes/pilau');
    await expect(page.locator('[data-video]').first()).toHaveAttribute(
      'href',
      /youtube\.com\/watch/,
    );
  });
});
