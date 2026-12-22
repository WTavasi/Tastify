import { element, isPlainClick } from './dom.js';

/** Swaps a video link for the player when pressed, so YouTube is never contacted before that. */
export function clickToPlay(root) {
  root.addEventListener('click', (event) => {
    const link = event.target.closest('[data-video]');
    if (!link || !isPlainClick(event)) return;
    event.preventDefault();
    const player = element('iframe', {
      src: `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1`,
      title: `Video: ${link.dataset.title}`,
      allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture',
      referrerPolicy: 'strict-origin-when-cross-origin',
    });
    link.replaceWith(player);
    player.focus();
  });
}
