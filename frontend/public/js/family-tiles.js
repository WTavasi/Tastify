const EACH = 1500; // how long each dish stays
const FADE = 450;

/** Shows more of a family's dishes in its tile: while pointed at, or briefly when it reaches the middle of a phone. */
export function familyTile(tile) {
  const waiting = [...(tile.querySelector('template')?.content.children ?? [])];
  const frame = tile.querySelector('.way-photo');
  const caption = tile.querySelector('.pictured');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!waiting.length) return;

  let turn = 0;
  let timer;
  const stop = () => {
    turn += 1;
    clearTimeout(timer);
  };

  async function show(mine) {
    const old = frame.querySelector('img:last-of-type');
    const next = document.importNode(waiting[0], true);
    next.loading = 'eager';
    try {
      await next.decode();
    } catch {
      return; // keep the photo that is there
    }
    if (mine !== turn) return;
    waiting.shift();
    waiting.push(old.cloneNode());
    frame.append(next);
    tile.dataset.region = next.dataset.home;
    caption.textContent = next.dataset.caption;
    if (!calm.matches) next.animate({ opacity: [0, 1] }, { duration: FADE, easing: 'ease-out' });
    setTimeout(() => old.remove(), FADE);
  }

  function start(most, wait) {
    stop();
    if (calm.matches) return;
    const mine = turn;
    let left = most;
    const next = async () => {
      await show(mine);
      left -= 1;
      if (mine === turn && left > 0) timer = setTimeout(next, EACH);
    };
    timer = setTimeout(next, wait);
  }

  tile.addEventListener('pointerenter', ({ pointerType }) => {
    if (pointerType === 'mouse') start(waiting.length, 350);
  });
  tile.addEventListener('pointerleave', stop);

  // Phones have nothing to point with. Two changes take less than five seconds, then it rests.
  if (matchMedia('(hover: none)').matches)
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start(2, 700) : stop()), {
      rootMargin: '-45% 0px -45% 0px',
    }).observe(tile);
}
