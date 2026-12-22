import { readList, writeList } from './stored-list.js';

const KEY = 'favourites';

/** Adds or removes a dish, newest first. Gives false when the browser would not keep it. */
function toggle(slug) {
  const saved = readList(KEY);
  const others = saved.filter((each) => each !== slug);
  return writeList(KEY, others.length < saved.length ? others : [slug, ...saved]);
}

/** Shows which dishes are favourites on every button, and lets each one change it. */
export function favouriteButtons(buttons) {
  const show = () => {
    const saved = readList(KEY);
    for (const button of buttons) button.ariaPressed = saved.includes(button.dataset.favourite);
  };
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (toggle(button.dataset.favourite)) return show();
      button.disabled = true;
      button.textContent = 'Your browser can’t save this';
    });
    button.dataset.ready = '';
  }
  show();
  // Another tab may change them, and so may another page before someone comes back to this one.
  addEventListener('storage', show);
  addEventListener('pageshow', show);
}

/**
 * The page arrives with every dish hidden, and this shows the saved ones. The server is never told
 * which they are. A dish removed here stays until the page is opened again, so it can be put back.
 */
export function favouritesPage(area) {
  const list = area.querySelector('ul');
  const dishes = new Map(
    [...list.children].map((item) => [
      item.querySelector('[data-favourite]').dataset.favourite,
      item,
    ]),
  );
  const show = () => {
    const saved = readList(KEY)
      .map((slug) => dishes.get(slug))
      .filter(Boolean);
    list.replaceChildren(...saved);
    list.hidden = saved.length === 0;
    area.querySelector('[data-none]').hidden = saved.length > 0;
  };
  show();
  area.dataset.ready = '';
  addEventListener('pageshow', ({ persisted }) => persisted && show());
}
