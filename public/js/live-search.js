import { element } from './dom.js';

const PAUSE = 150;
const LIMIT = 6;

/** Shows matches while someone types. Pressing Enter still opens the full results page. */
export function liveSearch(form) {
  const input = form.querySelector('input');
  const list = form.querySelector('.hits');
  const status = form.querySelector('[role=status]');
  let timer;
  let request;

  const close = () => {
    clearTimeout(timer);
    request?.abort();
    list.hidden = true;
    status.textContent = '';
  };

  const show = ({ data, pagination }) => {
    const total = pagination.totalItems;
    const items = data.map((dish) => element('li', {},
      element('a', { href: `/dishes/${dish.slug}` },
        element('b', { textContent: dish.name }),
        element('span', { textContent: dish.origins.map((origin) => origin.name).join(', ') }))));
    list.replaceChildren(...(total ? items : [element('li', {}, element('p', { textContent: 'No dish matches that yet. Try a country, or a family like rice.' }))]));
    list.hidden = false;
    status.textContent = total ? `${total} ${total === 1 ? 'dish' : 'dishes'} found` : 'No dishes found';
  };

  const search = async () => {
    request = new AbortController();
    const { signal } = request;
    try {
      const response = await fetch(`/api/v1/dishes?${new URLSearchParams({ q: input.value.trim(), pageSize: LIMIT })}`, { signal });
      if (!response.ok) return close();
      const results = await response.json();
      if (!signal.aborted) show(results);
    } catch (error) {
      if (error.name !== 'AbortError') close();
    }
  };

  input.addEventListener('input', () => {
    clearTimeout(timer);
    request?.abort();
    if (input.value.trim()) timer = setTimeout(search, PAUSE);
    else close();
  });
  form.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || list.hidden) return;
    event.preventDefault();
    input.focus();
    close();
  });
  form.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !form.contains(event.relatedTarget)) close();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!form.contains(event.target)) close();
  });
}
