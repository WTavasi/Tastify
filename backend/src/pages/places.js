import { html } from './html.js';
import { countDishes, layout, plates, previewOf, summary } from './parts.js';

const quiet = (text) => html`<span class="tally">${text}</span>`;
const countryLinks = (countries) => html`
  <ul class="places">${countries.map((country) => html`<li><a href="/countries/${country.slug}">${country.name}</a> ${quiet(countDishes(country.dishCount))}</li>`)}</ul>`;

export function regions({ regions: all, getRegion }) {
  const open = all.filter((region) => region.dishCount);
  const waiting = all.filter((region) => !region.dishCount).map((region) => region.name);
  return layout({
    title: 'Regions',
    path: '/regions',
    description: 'Choose a part of the world, then a country, and see what people eat there.',
    main: html`
      <div class="intro"><h1>Where to?</h1><p class="lead">Choose a part of the world, then a country, and see what people eat there.</p></div>
      <div class="bands">${open.map(
        (region) => html`
        <section class="band" data-region="${region.slug}"><h2><a href="/regions/${region.slug}">${region.name}</a></h2>${countryLinks(getRegion(region.slug).countries.filter((country) => country.dishCount))}</section>`,
      )}</div>
      ${waiting.length > 0 && html`<section class="block"><p class="wide">Still to come: ${waiting.join(', ')}.</p></section>`}`,
  });
}

export const region = ({ slug, name, dishCount, countries, dishes }) =>
  layout({
    title: name,
    path: dishCount > 0 && `/regions/${slug}`,
    picture: previewOf(dishes[0]),
    description: `Dishes from ${name} and the countries they are associated with.`,
    main: html`
    <header class="band band-top" data-region="${slug}"><div><p><a href="/regions">Regions</a></p><h1>${name}</h1></div>
      ${dishCount > 0 && html`<nav aria-label="Countries in ${name}">${countryLinks(countries.filter((country) => country.dishCount))}</nav>`}</header>
    <section class="block block-close" aria-label="Dishes">
      ${
        dishCount > 0
          ? html`<p class="count">${countDishes(dishCount)}</p>${plates(dishes, summary)}`
          : html`<p class="count">No dishes from ${name} yet.</p><p><a href="/regions">See the regions we cover</a></p>`
      }
    </section>`,
  });

export function country({ slug, name, region: home, dishes }) {
  const others = home.countries.filter((other) => other.slug !== slug && other.dishCount);
  return layout({
    title: name,
    path: dishes.length > 0 && `/countries/${slug}`,
    picture: previewOf(dishes[0]),
    description: `Dishes associated with ${name}, and the different ways people make them.`,
    main: html`
      <header class="band band-top" data-region="${home.slug}"><div><p><a href="/regions">Regions</a> / <a href="/regions/${home.slug}">${home.name}</a></p><h1>${name}</h1></div></header>
      <section class="block block-close" aria-label="Dishes"><p class="count">${countDishes(dishes.length)}</p>${plates(dishes, summary)}</section>
      ${others.length > 0 && html`<section class="block"><h2>More from ${home.name}</h2>${countryLinks(others)}</section>`}`,
  });
}
