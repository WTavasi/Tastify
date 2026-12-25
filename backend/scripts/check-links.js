import { appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../database/content.js';

const AT_ONCE = 12;
const WAIT = 15_000;

/** Every outside address in the dish files, with the dishes that use it. */
export function outsideLinks(dishes) {
  const links = new Map();
  const add = (url, slug) => {
    if (url) links.set(url, (links.get(url) ?? new Set()).add(slug));
  };
  for (const { slug, sources, recipes, photo } of dishes) {
    for (const { url } of [...sources, ...recipes]) add(url, slug);
    for (const { video } of recipes)
      if (video) add(`https://www.youtube.com/watch?v=${video}`, slug);
    add(photo?.source, slug);
    add(photo?.licenceUrl, slug);
  }
  return [...links].map(([url, slugs]) => ({ url, dishes: [...slugs] }));
}

/** YouTube shows a page even for a deleted video. Its embed details do say when one is gone. */
const isVideo = (url) => url.startsWith('https://www.youtube.com/watch');
const addressToTry = (url) =>
  isVideo(url) ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}` : url;

// For videos, 400 means deleted and 401 means it may not be played on other sites.
const goneStatuses = (url) => (isVideo(url) ? [400, 401, 404] : [404, 410]);

const isHomepage = (url) => new URL(url).pathname === '/';

/** 'works', 'broken', or 'unsure' when a site refuses automatic visits or is having trouble. */
export async function checkLink(url) {
  try {
    const response = await fetch(addressToTry(url), {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; link check)' },
      signal: AbortSignal.timeout(WAIT),
    });
    await response.body?.cancel();
    if (goneStatuses(url).includes(response.status))
      return { result: 'broken', reason: String(response.status) };
    if (!response.ok) return { result: 'unsure', reason: String(response.status) };
    if (isHomepage(response.url) && !isHomepage(url))
      return { result: 'broken', reason: 'now leads to the homepage' };
    return { result: 'works' };
  } catch (error) {
    const code = error.cause?.code ?? error.name;
    return { result: code === 'ENOTFOUND' ? 'broken' : 'unsure', reason: code };
  }
}

async function checkTwice(link) {
  const first = await checkLink(link.url);
  return { ...link, ...(first.result === 'works' ? first : await checkLink(link.url)) };
}

async function checkAll(links) {
  const waiting = [...links];
  const checked = [];
  const worker = async () => {
    while (waiting.length) checked.push(await checkTwice(waiting.shift()));
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return checked;
}

export function report(checked) {
  const list = (result) =>
    checked
      .filter((link) => link.result === result)
      .map(({ url, reason, dishes }) => `- ${url} (${reason}), used by ${dishes.join(', ')}`);
  const broken = list('broken');
  const unsure = list('unsure');
  return [
    `Checked ${checked.length} links. ${broken.length} broken, ${unsure.length} could not be checked.`,
    ...(broken.length ? ['', '## Broken', '', ...broken] : []),
    ...(unsure.length ? ['', '## Could not be checked', '', ...unsure] : []),
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const checked = await checkAll(outsideLinks(loadContent('backend/content').dishes));
  const text = report(checked);
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
  if (checked.some(({ result }) => result === 'broken')) process.exitCode = 1;
}
