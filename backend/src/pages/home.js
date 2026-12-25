import { IDEAS } from '../search/index.js';
import { html } from './html.js';
import {
  countDishes,
  dishFacts,
  facts,
  layout,
  photo,
  places,
  plates,
  regionOf,
  searchBar,
  stallPhoto,
} from './parts.js';

/** Chosen by eye, for photos that suit a wide window. A region shows its first, then moves on to the others. */
const IN_THE_WINDOW = [
  ...['injera', 'jollof-rice', 'shakshuka', 'tagine'],
  ...['ceviche', 'tacos-al-pastor', 'lomo-saltado', 'gallo-pinto'],
  ...['biryani', 'momo', 'masala-dosa', 'samosa'],
  ...['adobo', 'laksa', 'mango-sticky-rice', 'bibimbap'],
  ...['moussaka', 'paella', 'pizza-margherita', 'pastel-de-nata'],
  ...['dolma', 'khachapuri', 'kabsa', 'plov'],
  ...['lamington', 'pavlova', 'meat-pie', 'anzac-biscuits'],
];

/** Families to show, each with the dish in its photo. No two come from the same region, so colours differ. */
const MORE_WAYS = [
  ['stuffed-doughs', 'momo'],
  ['flatbreads', 'lahmacun'],
  ['noodle-soups', 'pho'],
  ['skewers', 'mshikaki'],
  ['stews', 'feijoada'],
  ['cakes-and-bakes', 'pastel-de-nata'],
];

/** Dishes with two clearly different versions. The first is shown until someone chooses another. */
const COMPARED = ['jollof-rice', 'ramen', 'tagine', 'laksa', 'paella'];

const served = (dish, when) =>
  html`<a class="serve" href="/dishes/${dish.slug}"><span class="words"><b>${dish.name}</b><span class="from">${places(dish)}</span><span class="about">${dish.summary}</span></span><span class="window">${stallPhoto(dish, when)}</span></a>`;

const stalls = ({ regions }, dishes) => {
  const open = regions
    .map((region) => {
      const from = dishes.filter((dish) => regionOf(dish) === region.slug);
      const chosen = IN_THE_WINDOW.map((slug) => from.find((dish) => dish.slug === slug));
      const fallback = from.find(({ photo }) => photo && photo.fromAbove !== false) ?? from[0];
      const [dish = fallback, ...others] = chosen.filter((each) => each?.photo);
      return { region, dish, others };
    })
    .filter(({ dish }) => dish);
  return html`
      <section class="stalls" aria-label="A dish from each region" data-stalls>${open.map(
        ({ region, dish, others }, index) => html`
        <article class="stall" data-region="${region.slug}"><h2><a href="/regions/${region.slug}">${region.name}</a></h2>
          ${served(dish, ['first', 'early'][index] ?? 'later')}
          <template>${others.map((other) => served(other, 'later'))}</template>
        </article>`,
      )}
      </section>
      <div class="steer"></div>`;
};

const welcome = ({ totals }) => html`
      <section class="block welcome"><h2 class="big">Every dish has a story</h2>
        <div><p class="lead">Tastify is a place to explore the world’s food. Find a dish, learn where it comes from, see how different cooks make it, then follow a link to the full recipe.</p>
          <p class="quiet">So far there are ${totals.dishes} dishes from ${totals.countries} countries, with ${totals.recipes} recipes to cook.</p></div>
      </section>`;

const oneFamily = (family) => html`
      <section class="block rolling"><h2 class="big">${family.headline}</h2>
        ${plates(family.dishes.slice(0, 4), (dish) => dishFacts(dish, ['cooked', 'tastes']), 'h3')}
        <p class="more"><a class="button" href="/families/${family.slug}">Compare all ${family.dishes.length}</a></p>
      </section>`;

const caption = (dish) => `Pictured: ${dish.name}, ${dish.origins[0].region.name}`;
const wayPhoto = (dish) =>
  html`<img src="/images/dishes/${dish.photo.file}-wide-640.webp" srcset="/images/dishes/${dish.photo.file}-wide-640.webp 640w, /images/dishes/${dish.photo.file}-wide-1200.webp 1200w" sizes="(max-width: 760px) 40vw, 31vw" width="1200" height="800" alt="${dish.photo.alt}" aria-hidden="true" loading="lazy" data-home="${regionOf(dish)}" data-caption="${caption(dish)}">`;

const moreWays = (catalogue) => {
  const ways = MORE_WAYS.map(([slug, pictured]) => {
    const family = catalogue.getFamily(slug);
    const others = family.dishes.filter((dish) => dish.photo && dish.slug !== pictured);
    return { family, dish: family.dishes.find((dish) => dish.slug === pictured), others };
  }).filter(({ dish }) => dish?.photo);
  return (
    ways.length > 0 &&
    html`
      <section class="block"><h2 class="big">More ways to eat</h2>
        <div class="ways">${ways.map(
          ({ family, dish, others }) => html`
          <a class="way" href="/families/${family.slug}" data-region="${regionOf(dish)}"><div class="way-words"><h3>${family.headline}</h3><p>${family.name}, ${countDishes(family.dishes.length)}</p><p class="quiet pictured">${caption(dish)}</p></div>
            <div class="way-photo">${wayPhoto(dish)}</div><template>${others.map(wayPhoto)}</template></a>`,
        )}</div>
        <p class="more"><a class="button" href="/families">See all ${catalogue.families.length} families</a></p>
      </section>`
  );
};

/** Every comparison is on the page, one on top of another, so choosing needs no script and moves nothing. */
const compared = (dishes) => html`
      <section class="block compare"><h2 class="big">Same dish, different cooks</h2>
        <fieldset class="choices"><legend class="unseen">Dish to compare</legend>${dishes.map(
          (dish, index) =>
            html`<label><input class="unseen" type="radio" name="compared" value="${dish.slug}" ${index === 0 && 'checked'}>${dish.name}</label>`,
        )}</fieldset>
        <div class="shown">${dishes.map(
          (dish) => html`
          <div class="versus">${photo(dish, { sizes: '(max-width: 760px) 16rem, 29vw' })}${dish.variations
            .slice(0, 2)
            .map(
              (variation) => html`
            <article><h3>${variation.name}</h3>${facts([
              ['Cooked', variation.cooked],
              ['Tastes of', variation.tastes],
              ['What sets it apart', variation.difference],
            ])}</article>`,
            )}
            <p class="more"><a class="button" href="/dishes/${dish.slug}">Get to know ${dish.name.toLowerCase()}</a></p></div>`,
        )}</div>
      </section>`;

const promises = html`
      <section class="block"><h2 class="big">What you can count on</h2>
        <div class="promises">
          <article><h3>Stories with sources</h3><p>Every dish page says where its story comes from. When people disagree about an origin, we say so and don’t pick a winner.</p></article>
          <article><h3>Credit where it’s due</h3><p>Recipes belong to the cooks who wrote them, so we send you to their sites. Every photographer is named too.</p></article>
          <article><h3>Nobody watching</h3><p>There are no adverts, accounts or tracking. Your favourites stay in your own browser.</p></article>
        </div>
        <p class="more"><a class="button" href="/about">About Tastify</a></p>
      </section>`;

export const home = (catalogue) =>
  layout({
    path: '/',
    ownSearch: true,
    description:
      'Find a dish, learn where it comes from and compare the different ways people make it.',
    main: html`
      <div class="hello"><h1>What’s the world eating?</h1>
        ${searchBar()}
        <div class="ideas"><span id="ideas">Try</span><ul aria-labelledby="ideas">${IDEAS.map((idea) => html`<li><a href="/dishes?${new URLSearchParams({ q: idea })}">${idea}</a></li>`)}<li><a class="surprise" href="/surprise">Surprise me</a></li></ul></div>
      </div>
      ${stalls(catalogue, catalogue.allCards())}
      ${welcome(catalogue)}
      ${oneFamily(catalogue.getFamily('rice'))}
      ${moreWays(catalogue)}
      ${compared(COMPARED.map(catalogue.getDish).filter(Boolean))}
      ${promises}`,
  });
