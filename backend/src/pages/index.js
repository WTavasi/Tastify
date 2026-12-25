import { html } from './html.js';
import { IDEAS } from '../search/index.js';
import { duration } from '../wording.js';
import {
  dishFacts,
  facts,
  favouriteButton,
  layout,
  photo,
  places,
  plates,
  regionOf,
  searchBar,
  stallPhoto,
  summary,
} from './parts.js';

export { dishes } from './dishes.js';
export { copyright, privacy, terms } from './legal.js';
export { country, region, regions } from './places.js';

/** Chosen by eye, for photos that suit a wide window. Other regions show their first photo from above. */
const IN_THE_WINDOW = ['injera', 'ceviche', 'biryani', 'adobo', 'moussaka', 'dolma', 'lamington'];

export function home(catalogue) {
  const dishes = catalogue.allCards();
  const stalls = catalogue.regions
    .map((region) => {
      const from = dishes.filter((dish) => regionOf(dish) === region.slug);
      return {
        region,
        dish:
          from.find(({ slug }) => IN_THE_WINDOW.includes(slug)) ??
          from.find(({ photo }) => photo && photo.fromAbove !== false) ??
          from[0],
      };
    })
    .filter(({ dish }) => dish);
  const rice = catalogue.getFamily('rice');
  return layout({
    ownSearch: true,
    description:
      'Find a dish, learn where it comes from and compare the different ways people make it.',
    main: html`
      <div class="hello"><h1>What’s the world eating?</h1>
        ${searchBar()}
        <div class="ideas"><span id="ideas">Try</span><ul aria-labelledby="ideas">${IDEAS.map((idea) => html`<li><a href="/dishes?${new URLSearchParams({ q: idea })}">${idea}</a></li>`)}<li><a class="surprise" href="/surprise">Surprise me</a></li></ul></div>
      </div>
      <section class="stalls" aria-label="A dish from each region" data-stalls>${stalls.map(
        ({ region, dish }, index) => html`
        <article class="stall" data-region="${region.slug}"><h2><a href="/regions/${region.slug}">${region.name}</a></h2>
          <a class="serve" href="/dishes/${dish.slug}"><span class="words"><b>${dish.name}</b><span class="from">${places(dish)}</span><span class="about">${dish.summary}</span></span><span class="window">${stallPhoto(dish, ['first', 'early'][index] ?? 'later')}</span></a>
        </article>`,
      )}
      </section>
      <div class="steer"></div>
      <section class="block"><h2 class="big">${rice.headline}</h2>
        ${plates(rice.dishes.slice(0, 4), (dish) => dishFacts(dish, ['cooked', 'tastes']), 'h3')}
        <p class="more"><a class="button" href="/families/rice">Compare all ${rice.dishes.length}</a></p>
      </section>`,
  });
}

const recipe = (item, dish) => {
  const variation = dish.variations.find(({ slug }) => slug === item.variation);
  return html`
    <article class="recipe">
      <h3>${item.title}</h3>
      <p>From <a href="${item.url}" rel="noopener">${item.author}</a>${variation && html`, for ${variation.name}`}</p>
      ${facts([
        ['Total time', item.minutes ? duration(item.minutes) : item.timeNote],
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

export const dish = (item) =>
  layout({
    title: item.name,
    description: item.summary,
    main: html`
    <article>
      <header class="dish-top" data-region="${regionOf(item)}">
        <div><h1>${item.name}</h1><p class="origins">${item.origins.map((origin, index) => html`${index > 0 && ', '}<a href="/countries/${origin.slug}">${origin.name}</a>`)}</p><p class="lead">${item.summary}</p>
          ${item.otherNames.length > 0 && html`<p>Also called ${item.otherNames.join(', ')}</p>`}
          ${favouriteButton(item)}</div>
        ${photo(item, { sizes: '(max-width: 760px) 80vw, 34vw', when: 'first' })}
      </header>
      <section class="block story"><div><h2>The story</h2>${item.story.map((paragraph) => html`<p>${paragraph}</p>`)}
        <p class="quiet">Sources: ${item.sources.map((source, index) => html`${index > 0 && '; '}<a href="${source.url}" rel="noopener">${source.title}</a>`)}</p></div>
        <div><h2>At a glance</h2>${dishFacts(item)}</div>
      </section>
      ${
        item.variations.length > 0 &&
        html`<section class="block"><h2 class="big">Ways people make it</h2>
        <div class="columns">${item.variations.map(
          (variation) => html`<article><h3>${variation.name}</h3>
          ${facts([
            ['Where', variation.place],
            ['Cooked', variation.cooked],
            ['Tastes of', variation.tastes],
            ['What sets it apart', variation.difference],
          ])}</article>`,
        )}</div></section>`
      }
      <section class="block"><h2 class="big">Recipes to cook</h2>
        <div class="columns recipes">${item.recipes.map((each) => recipe(each, item))}</div>
        <p class="quiet">Methods are summarised in our words and amounts are converted to metric, so they may be rounded. Dietary labels are only a guide. Always check the full recipe, especially for allergies.</p>
      </section>
      <section class="block"><h2 class="big">You may like</h2>
        <ul class="next">${item.related.map((related) => html`<li>${photo(related, { sizes: '8rem' })}<div><h3><a href="/dishes/${related.slug}">${related.name}</a></h3><p>${related.why}</p></div></li>`)}</ul>
        <p class="more">${item.families.map((family) => html`<a class="button" href="/families/${family.slug}">Compare ${family.name.toLowerCase()}</a> `)}<a class="button" href="/surprise?after=${item.slug}">Surprise me</a></p>
      </section>
    </article>`,
  });

/** Holds every dish, hidden. The browser shows the saved ones, so the server never learns which. */
export const favourites = (catalogue) =>
  layout({
    title: 'Favourites',
    description: 'The dishes you have saved in this browser.',
    main: html`
    <div class="intro"><h1>Favourites</h1><p class="lead">Dishes you save are kept in this browser only. Clearing its data removes them.</p>
      <noscript><p class="lead">Favourites need JavaScript, which is switched off. You can still <a href="/dishes">see every dish</a>.</p></noscript></div>
    <section class="block block-close" aria-label="Your favourites" data-favourites>
      <div data-none hidden><p class="lead">Nothing saved yet. Press Favourite on a dish page to keep it here.</p>
        <p class="more"><a class="button" href="/dishes">See every dish</a></p></div>
      ${plates(catalogue.allCards(), (dish) => html`${summary(dish)}${favouriteButton(dish)}`)}
    </section>`,
  });

export const families = (all) =>
  layout({
    title: 'Families',
    description: 'Groups of dishes built on the same idea, compared side by side.',
    main: html`
    <div class="intro"><h1>Food families</h1><p class="lead">Dishes built on the same idea, compared side by side.</p></div>
    <section class="block block-close" aria-label="Families"><ul class="next">${all.map((item) => html`<li><div><h2><a href="/families/${item.slug}">${item.name}</a></h2><p>${item.intro}</p></div></li>`)}</ul></section>`,
  });

export const family = (item) =>
  layout({
    title: item.name,
    description: item.intro,
    main: html`
    <div class="intro"><h1>${item.headline}</h1><p class="lead">${item.intro}</p></div>
    <section class="block block-close" aria-label="${item.name} compared">${plates(item.dishes, (dish) => dishFacts(dish))}</section>`,
  });

export const credits = (list) =>
  layout({
    title: 'Photo credits',
    description: 'The photographers whose work appears on Tastify.',
    main: html`
    <div class="intro"><h1>Photo credits</h1><p class="lead">Thank you to the photographers whose work appears here.</p>
      <ul class="credits">${list.map(({ name, photo: image }) => html`<li>${name}: <a href="${image.source}" rel="noopener">${image.author}</a> (<a href="${image.licenceUrl}" rel="noopener">${image.licence}</a>${image.changes && `, ${image.changes.toLowerCase()}`})</li>`)}</ul>
    </div>`,
  });

const message = (title, text) =>
  layout({
    title,
    description: text,
    main: html`<div class="intro"><h1>${title}</h1><p class="lead">${text} You can also <a href="/dishes">see every dish</a> or <a href="/regions">choose a region</a>.</p></div>`,
  });
export const notFound = () =>
  message(
    'We couldn’t find that page',
    'It may have moved, or the address may have a typing mistake. Try the search bar above.',
  );
export const badSearch = (reason) => message('That search didn’t work', reason);
export const tooManyRequests = () =>
  message('Just a moment', 'That was a lot of requests at once. Please try again in a minute.');
export const fault = () =>
  message('Something went wrong', 'The problem is on our side. Please try again in a moment.');
