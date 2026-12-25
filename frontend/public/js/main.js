import { searchBar } from './search-bar.js';
import { rememberSearch } from './recent-searches.js';
import { liveFilters } from './live-filters.js';
import { creditsPanel } from './credits-panel.js';
import { clickToPlay } from './click-to-play.js';
import { familyTile } from './family-tiles.js';
import { movingStalls } from './moving-stalls.js';
import { favouriteButtons, favouritesPage } from './favourites.js';

// Pages already work without these. They make things quicker, not possible.
// Only favourites need them, as they are kept in the browser.
document.querySelectorAll('[data-search]').forEach(searchBar);
document.querySelectorAll('[data-filters]').forEach((form) => liveFilters(form.parentElement));
document.querySelectorAll('[data-credits]').forEach(creditsPanel);
clickToPlay(document);
document.querySelectorAll('[data-stalls]').forEach(movingStalls);
document.querySelectorAll('.way').forEach(familyTile);
favouriteButtons(document.querySelectorAll('[data-favourite]'));
document.querySelectorAll('[data-favourites]').forEach(favouritesPage);

// Only searches that found something are worth offering again.
const results = document.querySelector('[data-results]');
if (Number(results?.dataset.results) > 0)
  rememberSearch(new URLSearchParams(location.search).get('q'));
