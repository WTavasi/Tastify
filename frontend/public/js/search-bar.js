import { element } from './dom.js';
import { forgetSearches, recentSearches } from './recent-searches.js';

const PAUSE = 200;
const RECENT = 'Recent searches';
const searchUrl = (q) => `/dishes?${new URLSearchParams({ q })}`;

/** Turns the plain search form into a combobox with grouped suggestions. */
export function searchBar(form) {
  const input = form.querySelector('input');
  const status = form.querySelector('[role=status]');
  const list = element('div', { id: 'suggestions', role: 'listbox', ariaLabel: 'Suggestions' });
  const forget = element('button', {
    type: 'button',
    className: 'forget',
    textContent: 'Clear recent searches',
  });
  const panel = element('div', { className: 'hits', hidden: true }, list, forget);
  form.append(panel);

  for (const [name, value] of Object.entries({
    role: 'combobox',
    'aria-autocomplete': 'list',
    'aria-expanded': 'false',
    'aria-controls': list.id,
    'aria-keyshortcuts': '/ Meta+K Control+K',
  }))
    input.setAttribute(name, value);

  let timer;
  let request;
  let active = -1;
  const options = () => [...list.querySelectorAll('[role=option]')];

  function highlight(index) {
    const all = options();
    active = index;
    all.forEach((option, position) =>
      option.setAttribute('aria-selected', String(position === index)),
    );
    if (all[index]) {
      input.setAttribute('aria-activedescendant', all[index].id);
      all[index].scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  }

  function cancel() {
    clearTimeout(timer);
    request?.abort();
  }

  function close() {
    cancel();
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    status.textContent = '';
    highlight(-1);
  }

  function toOption({ label, detail, time, image, url }) {
    const option = element('a', { href: url, role: 'option', tabIndex: -1, ariaSelected: 'false' });
    if (image) option.append(element('img', { src: image, alt: '', width: 48, height: 48 }));
    const text = element(
      'span',
      { className: 'hit-text' },
      element('span', { className: 'hit-name', textContent: label }),
    );
    const extra = [detail, time].filter(Boolean).join(' · ');
    if (extra) text.append(' ', element('span', { className: 'hit-detail', textContent: extra }));
    option.append(text);
    return option;
  }

  function show({ groups, correction }) {
    const all = correction
      ? [
          { name: 'Did you mean', items: [{ label: correction, url: searchUrl(correction) }] },
          ...groups,
        ]
      : groups;
    list.replaceChildren(
      ...all.map(({ name, items }, index) => {
        const heading = element('div', {
          id: `suggestions-${index}`,
          className: 'hit-group',
          textContent: name,
        });
        const group = element('div', { role: 'group' }, heading, ...items.map(toOption));
        group.setAttribute('aria-labelledby', heading.id);
        return group;
      }),
    );
    const total = options().length;
    options().forEach((option, index) => {
      option.id = `suggestion-${index}`;
    });
    forget.hidden = all[0]?.name !== RECENT;
    if (!total) {
      list.replaceChildren(
        element('div', {
          className: 'hit-none',
          role: 'option',
          ariaDisabled: 'true',
          id: 'suggestion-none',
          textContent: 'Nothing matches yet. Try a dish, an ingredient or a country.',
        }),
      );
    }
    panel.hidden = false;
    panel.scrollTop = 0;
    input.setAttribute('aria-expanded', 'true');
    status.textContent = total
      ? `${total} ${total === 1 ? 'suggestion' : 'suggestions'}`
      : 'Nothing matches yet';
    highlight(-1);
  }

  async function suggest() {
    cancel();
    request = new AbortController();
    const { signal } = request;
    const q = input.value.trim();
    try {
      const response = await fetch(`/api/v1/suggestions?${new URLSearchParams({ q })}`, { signal });
      if (!response.ok) return close();
      const { data } = await response.json();
      if (signal.aborted) return;
      const recent = q ? [] : recentSearches();
      if (recent.length)
        data.groups.unshift({
          name: RECENT,
          items: recent.map((each) => ({ label: each, url: searchUrl(each) })),
        });
      show(data);
    } catch (error) {
      if (error.name !== 'AbortError') close();
    }
  }

  const KEYS = {
    ArrowDown: () => {
      if (panel.hidden) suggest();
      else highlight(active + 1 < options().length ? active + 1 : -1);
    },
    ArrowUp: () => {
      if (!panel.hidden) highlight(active === -1 ? options().length - 1 : active - 1);
    },
    Escape: () => {
      if (panel.hidden) return false;
      input.focus();
      close();
    },
    Enter: () => {
      const choice = options()[active];
      if (!choice || document.activeElement !== input) return false;
      choice.click();
    },
  };

  input.addEventListener('focus', () => {
    if (!input.value.trim()) suggest();
  });
  input.addEventListener('click', () => {
    if (panel.hidden) suggest();
  });
  input.addEventListener('input', () => {
    cancel();
    highlight(-1);
    timer = setTimeout(suggest, PAUSE);
  });
  form.addEventListener('keydown', (event) => {
    if (event.isComposing || !KEYS[event.key]) return;
    if (KEYS[event.key]() !== false) event.preventDefault();
  });
  // Keep the cursor in the search bar while a suggestion is being pressed.
  list.addEventListener('pointerdown', (event) => event.preventDefault());
  list.addEventListener('mousedown', (event) => event.preventDefault());
  forget.addEventListener('click', () => {
    forgetSearches();
    input.focus();
    suggest();
  });
  form.addEventListener('submit', (event) => {
    if (!input.value.trim()) event.preventDefault();
    else close();
  });
  form.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !form.contains(event.relatedTarget)) close();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!form.contains(event.target)) close();
  });
  document.addEventListener('keydown', (event) => {
    const isTyping = event.target.closest(
      'input:not([type=radio], [type=checkbox]), textarea, select, [contenteditable]',
    );
    const isSlash =
      event.key === '/' && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey;
    const isCommand =
      event.key.toLowerCase() === 'k' &&
      (event.metaKey || event.ctrlKey) &&
      !event.shiftKey &&
      !event.altKey;
    if (!isSlash && !isCommand) return;
    event.preventDefault();
    input.focus();
    input.select();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) close();
  });
}
