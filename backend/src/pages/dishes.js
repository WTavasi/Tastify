import { html } from './html.js';
import { TIMES } from '../search/index.js';
import { duration, listOf } from '../wording.js';
import { countDishes, layout, plates, summary } from './parts.js';

const SORT_NAMES = [
  ['relevance', 'Best match'],
  ['quickest', 'Quickest'],
  ['name', 'A to Z'],
];
const sentence = (text) => text[0].toUpperCase() + text.slice(1);

/** An address for these filters, leaving out anything at its usual setting. */
function address({ q, region, country, family, diets, maxMinutes, sort }, change = {}) {
  const all = { q, region, country, family, diet: diets, maxMinutes, sort, ...change };
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(all)) {
    for (const each of [value ?? []].flat())
      if (each !== '' && !(name === 'sort' && each === 'relevance')) query.append(name, each);
  }
  return `/dishes${query.size ? `?${query}` : ''}`;
}

const option = (value, label, chosen) =>
  html`<option value="${value}" ${chosen && html`selected`}>${label}</option>`;
const tick = (type, name, value, label, chosen) =>
  html`<label class="tick"><input type="${type}" name="${name}" value="${value}" ${chosen && html`checked`}> ${label}</label>`;

function filterForm(filters, catalogue) {
  const { q, region, country, family, diets, maxMinutes, sort } = filters;
  const times = [...new Set([...TIMES, ...(maxMinutes ? [maxMinutes] : [])])].sort((a, b) => a - b);
  const shown = [...new Set([...catalogue.diets, ...diets])];
  return html`
    <form class="filters" id="filters" popover action="/dishes" aria-label="Filters" data-filters>
      <div class="panel-top"><h2>Filters</h2><button class="button close" type="button" popovertarget="filters" popovertargetaction="hide">Close</button></div>
      ${q && html`<input type="hidden" name="q" value="${q}">`}
      ${country && html`<input type="hidden" name="country" value="${country}">`}
      ${family && html`<input type="hidden" name="family" value="${family}">`}
      <fieldset><legend>Cooking time</legend>${tick('radio', 'maxMinutes', '', 'Any', !maxMinutes)}${times.map((time) => tick('radio', 'maxMinutes', time, `${duration(time)} or less`, time === maxMinutes))}</fieldset>
      <fieldset><legend>Dietary guide</legend>${shown.map((diet) => tick('checkbox', 'diet', diet, sentence(diet), diets.includes(diet)))}</fieldset>
      <label class="pick">Region <select name="region">${option('', 'Anywhere', !region)}${catalogue.regions.filter((each) => each.dishCount || each.slug === region).map((each) => option(each.slug, each.name, each.slug === region))}</select></label>
      <label class="pick">Sort by <select name="sort">${SORT_NAMES.map(([value, label]) => option(value, label, value === sort))}</select></label>
      <button class="button apply">Show results</button>
    </form>`;
}

const lower = (names) => listOf(names.map((name) => name.toLowerCase()));
const closeness = (dish) =>
  html`<p class="quiet">Has ${lower(dish.has)}. <b>No ${lower(dish.lacks)}</b>.</p>`;

export function dishes({ filters, results, catalogue }) {
  const { q, page } = filters;
  const {
    data,
    closest,
    understood,
    correction,
    pagination: { totalItems, totalPages },
  } = results;
  const nameOf = (list, slug) => list.find((item) => item.slug === slug)?.name;
  const active = [
    nameOf(catalogue.regions, filters.region),
    nameOf(catalogue.countries, filters.country),
    nameOf(catalogue.families, filters.family),
    ...filters.diets,
    filters.maxMinutes && `${duration(filters.maxMinutes)} or less`,
  ].filter(Boolean);
  // Searches are endless, so only the full list is offered to search engines.
  const isPlain = address(filters) === '/dishes' && page === 1;
  const heading = q ? `Results for “${q}”` : 'All dishes';
  const pageLink = (to, label) =>
    html`<a class="button" href="${address(filters, { page: to })}">${label}</a>`;

  return layout({
    q,
    title: q ? `Search: ${q}` : 'All dishes',
    path: isPlain && '/dishes',
    description: 'Find a dish by name, ingredient, place, dietary need or cooking time.',
    main: html`
      <div class="finder">
        <h1 class="big">${heading}</h1>
        <button class="button open-filters" type="button" popovertarget="filters">Filters</button>
        ${filterForm(filters, catalogue)}
        <section aria-label="Results" data-results="${totalItems}">
          <p class="count" role="status">${totalItems ? countDishes(totalItems) : 'No dish matches everything you asked for.'}</p>
          ${understood.length > 0 && q && html`<p class="understood">Looking for dishes ${understood.join(', ')}.</p>`}
          ${active.length > 0 && html`<p class="understood">Filtered by ${active.join(', ')}. <a href="${address({ q, diets: [] })}">Clear filters</a></p>`}
          ${correction && html`<p class="understood">Did you mean <a href="${address(filters, { q: correction })}">${correction}</a>?</p>`}
          ${data.length > 0 && plates(data)}
          ${totalPages > 1 && html`<nav class="more" aria-label="Pages">${page > 1 && pageLink(page - 1, 'Previous')} ${page < totalPages && pageLink(page + 1, 'Next')}</nav>`}
          ${closest.length > 0 && html`<div class="also"><h2>Close matches</h2>${plates(closest, closeness, 'h3')}</div>`}
          ${totalItems === 0 && closest.length === 0 && html`<div class="also"><h2>You could try</h2>${plates(catalogue.listDishes({ pageSize: 3 }).data, summary, 'h3')}</div>`}
        </section>
      </div>`,
  });
}
