import { html } from './html.js';

const FACTS = [['cooked', 'Cooked'], ['tastes', 'Tastes of'], ['rice', 'Rice'], ['servedWith', 'Served with']];
const places = (dish) => dish.origins.map((origin) => origin.name).join(', ');
const regionOf = (dish) => dish.origins[0]?.region.slug;

const photo = (dish, { sizes, eager = false }) => dish.photo
  ? html`<img class="plate" src="/images/dishes/${dish.photo.file}-800.webp" srcset="/images/dishes/${dish.photo.file}-480.webp 480w, /images/dishes/${dish.photo.file}-800.webp 800w" sizes="${sizes}" width="800" height="800" alt="${dish.photo.alt}" ${eager ? html`fetchpriority="high"` : html`loading="lazy"`}>`
  : html`<span class="plate plate-empty" aria-hidden="true">${dish.name}</span>`;

const searchBox = (q = '') => html`
  <search class="seek"><form action="/dishes" data-search>
    <label for="q">Find a dish or country</label>
    <div class="seek-row"><input id="q" name="q" type="search" value="${q}" maxlength="80" autocomplete="off" placeholder="Try rice or Kenya"><button>Search</button></div>
    <ul class="hits" hidden></ul><p class="unseen" role="status"></p>
  </form></search>`;

const facts = (list) => html`<dl class="facts">${list.map(([label, value]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>`;
const dishFacts = (dish, keys = FACTS.map(([key]) => key)) =>
  facts(FACTS.filter(([key]) => keys.includes(key) && dish.facts[key]).map(([key, label]) => [label, dish.facts[key]]));

const plates = (dishes, detail, heading = 'h2') => html`
  <ul class="plates">${dishes.map((dish) => html`
    <li><a class="plate-link" href="/dishes/${dish.slug}">${photo(dish, { sizes: '(max-width: 760px) 45vw, 22vw' })}
      ${heading === 'h3' ? html`<h3>${dish.name}</h3>` : html`<h2>${dish.name}</h2>`}</a>
      <p>${places(dish)}</p>${detail(dish)}</li>`)}
  </ul>`;

const layout = ({ title, description, main }) => String(html`<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title ? `${title} | Tastify` : 'Tastify: explore the world’s food'}</title>
<meta name="description" content="${description}">
<link rel="icon" href="/images/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/main.css">
<script type="module" src="/js/main.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="/">Tastify</a><nav aria-label="Main"><a href="/dishes">All dishes</a><a href="/families/rice">Rice dishes</a></nav></header>
<main id="main">${main}</main>
<footer class="foot"><p>© 2026 Tastify</p><a href="/credits" data-credits>Photo credits</a></footer>
</body>
</html>`);

export function home(catalogue) {
  const dishes = catalogue.listDishes({ pageSize: 50 }).data;
  const stalls = catalogue.regions
    .map((region) => ({ region, dish: dishes.find((dish) => regionOf(dish) === region.slug) }))
    .filter(({ dish }) => dish);
  const rice = catalogue.getFamily('rice');
  return layout({
    description: 'Find a dish, learn where it comes from and compare the different ways people make it.',
    main: html`
      <div class="hello"><h1>What’s the world eating?</h1>${searchBox()}</div>
      <section class="stalls" aria-label="A dish from each region">${stalls.map(({ region, dish }) => html`
        <article class="stall" data-region="${region.slug}"><h2>${region.name}</h2>
          <a class="serve" href="/dishes/${dish.slug}"><span><b>${dish.name}</b>${places(dish)}</span>${photo(dish, { sizes: '(max-width: 760px) 48vw, 30vw', eager: true })}</a>
        </article>`)}
      </section>
      <section class="block"><h2 class="big">${rice.headline}</h2>
        ${plates(rice.dishes, (dish) => dishFacts(dish, ['cooked', 'tastes']), 'h3')}
        <p class="more"><a class="button" href="/families/rice">Compare all four</a></p>
      </section>`,
  });
}

export function dishes({ q, data, pagination }) {
  const { page, totalItems, totalPages } = pagination;
  const count = `${totalItems} ${totalItems === 1 ? 'dish' : 'dishes'}`;
  const link = (to, label) => html`<a class="button" href="/dishes?${new URLSearchParams({ ...(q && { q }), page: to })}">${label}</a>`;
  return layout({
    title: q ? `Search: ${q}` : 'All dishes',
    description: 'Every dish on Tastify, with its origins and the ways people make it.',
    main: html`
      <div class="hello"><h1>All dishes</h1>${searchBox(q)}</div>
      <section class="block block-close" aria-label="Results">
        <p class="count">${totalItems ? `${count}${q ? ` for “${q}”` : ''}` : `No dish matches “${q}” yet. Try a country such as Spain, or a family such as rice.`}</p>
        ${plates(data, (dish) => html`<p class="quiet">${dish.summary}</p>`)}
        ${totalPages > 1 && html`<nav class="more" aria-label="Pages">${page > 1 && link(page - 1, 'Previous')} ${page < totalPages && link(page + 1, 'Next')}</nav>`}
      </section>`,
  });
}

const minutes = (total) => {
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return [hours && `${hours} ${hours === 1 ? 'hour' : 'hours'}`, rest && `${rest} minutes`].filter(Boolean).join(' ');
};

const recipe = (item, dish) => {
  const variation = dish.variations.find(({ slug }) => slug === item.variation);
  return html`
    <article class="recipe">
      <h3>${item.title}</h3>
      <p>From <a href="${item.url}" rel="noopener">${item.author}</a>${variation && html`, a ${variation.name} recipe`}</p>
      ${facts([
        ['Total time', item.minutes ? minutes(item.minutes) : item.timeNote],
        ['Serves', item.serves],
        ['Difficulty', item.difficulty],
        ...(item.diets.length ? [['Dietary guide', item.diets.join(', ')]] : []),
      ])}
      <p>${item.summary}</p>
      <h4>Ingredients</h4>
      <ul class="ingredients">${item.ingredients.map(({ amount, item: name }) => html`<li><b>${amount}</b> ${name}</li>`)}</ul>
      <div class="recipe-end">
        <a class="button" href="${item.url}" rel="noopener">Full recipe at ${item.author}</a>
        ${item.video && html`<div class="video"><a href="https://www.youtube.com/watch?v=${item.video}" rel="noopener" data-video="${item.video}" data-title="${item.title}"><span class="play" aria-hidden="true"></span><b>Watch ${item.title}</b><span>Playing connects to YouTube</span></a></div>`}
      </div>
    </article>`;
};

export const dish = (item) => layout({
  title: item.name,
  description: item.summary,
  main: html`
    <article>
      <header class="dish-top" data-region="${regionOf(item)}">
        <div><h1>${item.name}</h1><p class="origins">${places(item)}</p><p class="lead">${item.summary}</p>
          ${item.otherNames.length > 0 && html`<p>Also called ${item.otherNames.join(', ')}</p>`}</div>
        ${photo(item, { sizes: '(max-width: 760px) 80vw, 34vw', eager: true })}
      </header>
      <section class="block story"><div><h2>The story</h2>${item.story.map((paragraph) => html`<p>${paragraph}</p>`)}
        <p class="quiet">Sources: ${item.sources.map((source, index) => html`${index > 0 && '; '}<a href="${source.url}" rel="noopener">${source.title}</a>`)}</p></div>
        <div><h2>At a glance</h2>${dishFacts(item)}</div>
      </section>
      ${item.variations.length > 0 && html`<section class="block"><h2 class="big">Ways people make it</h2>
        <div class="columns">${item.variations.map((variation) => html`<article><h3>${variation.name}</h3>
          ${facts([['Where', variation.place], ['Cooked', variation.cooked], ['Tastes of', variation.tastes], ['What sets it apart', variation.difference]])}</article>`)}</div></section>`}
      <section class="block"><h2 class="big">Recipes to cook</h2>
        <div class="columns recipes">${item.recipes.map((each) => recipe(each, item))}</div>
        <p class="quiet">Methods are summarised in our words and amounts are converted to metric, so they may be rounded. Dietary labels are only a guide. Always check the full recipe, especially for allergies.</p>
      </section>
      <section class="block"><h2 class="big">Where to next</h2>
        <ul class="next">${item.related.map((related) => html`<li>${photo(related, { sizes: '8rem' })}<div><h3><a href="/dishes/${related.slug}">${related.name}</a></h3><p>${related.why}</p></div></li>`)}
          ${item.families.map((family) => html`<li><div><h3><a href="/families/${family.slug}">${family.name}</a></h3><p>Compare ${item.name.toLowerCase()} with others built on the same idea.</p></div></li>`)}</ul>
      </section>
    </article>`,
});

export const family = (item) => layout({
  title: item.name,
  description: item.intro,
  main: html`
    <div class="intro"><h1>${item.headline}</h1><p class="lead">${item.intro}</p></div>
    <section class="block block-close" aria-label="${item.name} compared">${plates(item.dishes, (dish) => dishFacts(dish))}</section>`,
});

export const credits = (list) => layout({
  title: 'Photo credits',
  description: 'The photographers whose work appears on Tastify.',
  main: html`
    <div class="intro"><h1>Photo credits</h1><p class="lead">Thank you to the photographers whose work appears here.</p>
      <ul class="credits">${list.map(({ name, photo: image }) => html`<li>${name}: <a href="${image.source}" rel="noopener">${image.author}</a> (<a href="${image.licenceUrl}" rel="noopener">${image.licence}</a>${image.changes && `, ${image.changes.toLowerCase()}`})</li>`)}</ul>
    </div>`,
});

const message = (title, text) => layout({
  title,
  description: text,
  main: html`<div class="hello"><div><h1>${title}</h1><p class="lead">${text} You can also <a href="/dishes">see every dish</a>.</p></div>${searchBox()}</div>`,
});
export const notFound = () => message('We couldn’t find that page', 'It may have moved, or the address may have a typing mistake. Try searching instead.');
export const badSearch = (reason) => message('That search didn’t work', reason);
export const fault = () => message('Something went wrong', 'The problem is on our side. Please try again in a moment.');
