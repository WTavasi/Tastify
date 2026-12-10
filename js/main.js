/**
 * Tastify: application entry point.
 *
 * Loaded on every page as an ES module (`<script type="module">`), so it is
 * deferred automatically and runs once the DOM has been parsed.
 *
 * Feature code lives in sibling folders and is imported from here:
 *   js/api/         data fetching (recipe/video APIs, local JSON in /data)
 *   js/components/  reusable UI pieces that build or update DOM nodes
 *   js/utils/       small pure helpers (formatting, debouncing, storage, ...)
 */

/** Keep every footer's copyright year current. */
function updateCopyrightYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = year;
  });
}

function init() {
  updateCopyrightYear();
}

init();
