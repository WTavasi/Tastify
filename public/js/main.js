import { liveSearch } from './live-search.js';
import { creditsPanel } from './credits-panel.js';
import { clickToPlay } from './click-to-play.js';

// Every page already works without these. They make it quicker, not possible.
document.querySelectorAll('[data-search]').forEach(liveSearch);
document.querySelectorAll('[data-credits]').forEach(creditsPanel);
clickToPlay(document);
