import { ASSET_VERSION } from '../asset-version.js';
import { SITE } from '../site-address.js';
import { html } from './html.js';

const FACTS = [
  ['cooked', 'Cooked'],
  ['tastes', 'Tastes of'],
  ['rice', 'Rice'],
  ['servedWith', 'Served with'],
];

export const countDishes = (total) => `${total} ${total === 1 ? 'dish' : 'dishes'}`;
export const places = (dish) => dish.origins.map((origin) => origin.name).join(', ');
export const regionOf = (dish) => dish.origins[0]?.region.slug;

const loading = { first: html`fetchpriority="high"`, early: '', later: html`loading="lazy"` };

/**
 * Photos inside a link are left out of its name, or screen readers would hear the whole description
 * before every dish. The dish page describes the photo.
 */
const inLink = html`aria-hidden="true"`;

/** `when` is `first` for a page's main photo, `early` for others in view at the start, or `later`. */
export const photo = (dish, { sizes, when = 'later', isInLink = false }) =>
  dish.photo
    ? html`<img class="plate" src="/images/dishes/${dish.photo.file}-800.webp" srcset="/images/dishes/${dish.photo.file}-480.webp 480w, /images/dishes/${dish.photo.file}-800.webp 800w" sizes="${sizes}" width="800" height="800" alt="${dish.photo.alt}" ${loading[when]} ${isInLink && inLink}>`
    : html`<span class="plate plate-empty" aria-hidden="true">${dish.name}</span>`;

/** The wide photo in a homepage stall. Phones always get the 800 one, which is sharp enough and quick. */
export const stallPhoto = (dish, when) =>
  dish.photo
    ? html`<picture><source media="(max-width: 760px)" srcset="/images/dishes/${dish.photo.file}-wide-800.webp"><img src="/images/dishes/${dish.photo.file}-wide-640.webp" srcset="/images/dishes/${dish.photo.file}-wide-640.webp 640w, /images/dishes/${dish.photo.file}-wide-1200.webp 1200w" sizes="50vw" width="1200" height="800" alt="${dish.photo.alt}" ${loading[when]} ${inLink}></picture>`
    : html`<span class="no-photo" aria-hidden="true">Photo to come</span>`;

export const facts = (list) =>
  html`<dl class="facts">${list.map(([label, value]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}</dl>`;
export const dishFacts = (dish, keys = FACTS.map(([key]) => key)) =>
  facts(
    FACTS.filter(([key]) => keys.includes(key) && dish.facts[key]).map(([key, label]) => [
      label,
      dish.facts[key],
    ]),
  );
export const summary = (dish) => html`<p class="quiet">${dish.summary}</p>`;

/** Shown once favourites.js is ready, with its space kept from the start. */
export const favouriteButton = (dish) =>
  html`<button class="button favourite" type="button" data-favourite="${dish.slug}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4.2 12.6a5 5 0 0 1 7.1-7l.7.7.7-.7a5 5 0 0 1 7.1 7z"/></svg>Favourite<span class="unseen"> ${dish.name}</span></button>`;

/** Dishes as a row of plates. `detail` adds something under each one. Rows under an h2 start the page. */
export const plates = (dishes, detail = summary, heading = 'h2') => html`
  <ul class="plates">${dishes.map(
    (dish, index) => html`
    <li><a class="plate-link" href="/dishes/${dish.slug}">${photo(dish, { sizes: '(max-width: 760px) 40vw, 22vw', when: heading === 'h2' && index < 4 ? 'early' : 'later', isInLink: true })}
      ${heading === 'h3' ? html`<h3>${dish.name}</h3>` : html`<h2>${dish.name}</h2>`}</a>
      <p>${places(dish)}</p>${detail(dish)}</li>`,
  )}
  </ul>`;

export const searchBar = (q = '') => html`
  <search class="seek"><form action="/dishes" data-search>
    <label class="unseen" for="q">Search dishes, ingredients and places</label>
    <svg class="glass" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
    <input id="q" name="q" type="search" value="${q}" maxlength="80" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="Dish, ingredient, place">
    <kbd aria-hidden="true">/</kbd><button>Search</button>
    <p class="unseen" role="status"></p>
  </form></search>`;

const CARD = {
  file: '/images/card.jpg',
  width: 1200,
  height: 630,
  alt: 'What’s the world eating? Colourful stalls of food from Africa, the Americas and South Asia',
};
/** The wide photo of a dish, for when someone shares a link to it. */
export const previewOf = (dish) =>
  dish?.photo && {
    file: `/images/dishes/${dish.photo.file}-wide-1200.webp`,
    width: 1200,
    height: 800,
    alt: dish.photo.alt,
  };

/** What chat and social apps show for a link. Pages without an address of their own are kept out of search. */
const preview = ({ title, description, path, picture }) =>
  path
    ? html`<link rel="canonical" href="${SITE}${path}">
<meta property="og:site_name" content="Tastify">
<meta property="og:type" content="website">
<meta property="og:title" content="${title ?? 'Explore the world’s food'}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}${picture.file}">
<meta property="og:image:width" content="${picture.width}">
<meta property="og:image:height" content="${picture.height}">
<meta property="og:image:alt" content="${picture.alt}">
<meta name="twitter:card" content="summary_large_image">`
    : html`<meta name="robots" content="noindex">`;

/** Every page has one search bar. It sits in the header unless `ownSearch` says the page places it itself. */
export const layout = ({ title, description, main, path, picture, q = '', ownSearch = false }) =>
  String(html`<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title ? `${title} | Tastify` : 'Tastify: explore the world’s food'}</title>
<meta name="description" content="${description}">
${preview({ title, description, path, picture: picture || CARD })}
<link rel="icon" href="/images/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/main.css?v=${ASSET_VERSION}">
<script type="module" src="/js/main.js?v=${ASSET_VERSION}"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="/">Tastify</a>${!ownSearch && searchBar(q)}<nav aria-label="Main"><a href="/regions">Regions</a><a href="/families">Families</a><a href="/favourites">Favourites</a></nav></header>
<main id="main" tabindex="-1">${main}</main>
<footer class="foot"><p>© 2026 Tastify</p><a href="/dishes">All dishes</a><a href="/credits" data-credits>Photo credits</a><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/copyright">Copyright</a></footer>
</body>
</html>`);

/** A page of plain text, as pairs of a heading and what goes under it. */
export const textPage = ({ title, path, description, lead, sections, updated }) =>
  layout({
    title,
    path,
    description,
    main: html`
    <div class="intro"><h1>${title}</h1><p class="lead">${lead}</p></div>
    <div class="block block-close reading">${sections.map(([heading, text]) => html`<section><h2>${heading}</h2>${text}</section>`)}
      ${updated && html`<p class="quiet">Last updated ${updated}</p>`}</div>`,
  });
