import { searchBar } from './search-bar.js';
import { rememberSearch } from './recent-searches.js';
import { liveFilters } from './live-filters.js';
import { creditsPanel } from './credits-panel.js';
import { clickToPlay } from './click-to-play.js';
import { movingStalls } from './moving-stalls.js';

// Every page already works without these. They make it quicker, not possible.
document.querySelectorAll('[data-search]').forEach(searchBar);
document.querySelectorAll('[data-filters]').forEach((form) => liveFilters(form.parentElement));
document.querySelectorAll('[data-credits]').forEach(creditsPanel);
clickToPlay(document);
document.querySelectorAll('[data-stalls]').forEach(movingStalls);

// Only searches that found something are worth offering again.
const results = document.querySelector('[data-results]');
if (Number(results?.dataset.results) > 0)
  rememberSearch(new URLSearchParams(location.search).get('q'));
