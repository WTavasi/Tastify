import { element, isPlainClick } from './dom.js';

/** Opens the credits page's list in a panel over the current page. */
export function creditsPanel(link) {
  let panel;

  const build = async () => {
    const response = await fetch(link.href);
    if (!response.ok) throw new Error('Credits are unavailable');
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    const title = element('h2', { id: 'credits-title', textContent: 'Photo credits' });
    const close = element('button', { className: 'button', type: 'button', textContent: 'Close' });
    const dialog = element(
      'dialog',
      {},
      element('div', { className: 'panel-top' }, title, close),
      page.querySelector('.credits'),
    );
    dialog.setAttribute('aria-labelledby', title.id);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    document.body.append(dialog);
    return dialog;
  };

  link.addEventListener('click', async (event) => {
    if (!isPlainClick(event) || location.pathname === link.pathname) return;
    event.preventDefault();
    try {
      panel ??= await build();
      if (!panel.open) panel.showModal();
    } catch {
      location.assign(link.href);
    }
  });
}
