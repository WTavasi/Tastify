/** Updates the results as filters change, keeping the address in step so it can be shared or gone back to. */
export function liveFilters(finder) {
  const results = () => finder.querySelector('[data-results]');
  let request;
  finder.dataset.live = '';

  async function load(url, { form = false } = {}) {
    request?.abort();
    request = new AbortController();
    const { signal } = request;
    results().ariaBusy = 'true';
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error('Results are unavailable');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (signal.aborted) return;
      const section = results();
      const next = page.querySelector('[data-results]');
      // Screen readers only announce a count that changes in place, so its element stays.
      const count = section.querySelector('.count');
      count.textContent = next.querySelector('.count').textContent;
      next.querySelector('.count').remove();
      while (count.nextSibling) count.nextSibling.remove();
      section.append(...next.childNodes);
      section.ariaBusy = 'false';
      if (form)
        finder.querySelector('[data-filters]').replaceWith(page.querySelector('[data-filters]'));
      document.title = page.title;
    } catch (error) {
      if (error.name !== 'AbortError') location.assign(url);
    }
  }

  const addressOf = (form) => {
    const chosen = [...new FormData(form)].filter(
      ([name, value]) => value && !(name === 'sort' && value === 'relevance'),
    );
    const query = new URLSearchParams(chosen);
    return `${form.getAttribute('action')}${query.size ? `?${query}` : ''}`;
  };

  finder.addEventListener('change', (event) => {
    const url = addressOf(event.target.form);
    history.pushState(null, '', url);
    load(url);
  });
  finder.addEventListener('submit', (event) => {
    event.preventDefault();
    if (event.target.matches(':popover-open')) event.target.hidePopover();
  });
  window.addEventListener('popstate', () => load(location.href, { form: true }));
}
