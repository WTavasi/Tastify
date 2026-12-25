import { element } from './dom.js';

const PACE = 0.13; // stalls a second, so each is in the middle for about eight seconds
const REST = 3500; // how long to wait after someone moves the stalls themselves
const SLOWING = 420; // larger numbers stop and start more gently
const STARTING = 700;

const ICONS = {
  back: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  pause: 'M9 6v12M15 6v12',
  play: 'M8 5.5v13l10-6.5z',
};
const icon = (name) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', ICONS[name]);
  svg.append(path);
  return svg;
};
const button = (label, className, ...content) =>
  element('button', { type: 'button', className, ariaLabel: label }, ...content);

const limit = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => value * value * (3 - 2 * value);
/** Brings a value into the range either side of zero, for a row that joins up with itself. */
const wrap = (value, size) => ((((value + size / 2) % size) + size) % size) - size / 2;

/** Moves the homepage stalls slowly past, opening each one as it reaches the middle. */
export function movingStalls(stalls) {
  const real = [...stalls.children];
  if (real.length < 3) return;
  const controls = stalls.nextElementSibling;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // Extra copies let the row join up. They can be pressed, but are not announced or tabbed to.
  const all = [...real];
  while (all.length < 6) {
    for (const stall of real) {
      const copy = stall.cloneNode(true);
      copy.ariaHidden = 'true';
      copy.querySelectorAll('a').forEach((link) => {
        link.tabIndex = -1;
      });
      stalls.append(copy);
      all.push(copy);
    }
  }
  stalls.querySelectorAll('a, img').forEach((node) => {
    node.draggable = false;
  });
  stalls.dataset.moving = '';

  let width, open, shut;
  let drawn;
  function measure() {
    const style = getComputedStyle(real[0]);
    width = stalls.clientWidth;
    open = parseFloat(style.getPropertyValue('--open'));
    shut = parseFloat(style.getPropertyValue('--shut'));
    drawn = undefined;
  }
  measure();

  /** Which stall is in the middle. 1.5 is halfway between the second and the third. */
  let position = open > width / 2 ? 0 : 1;
  let speed = 0;
  let glide = null;
  let held = null;
  let isPaused = calm.matches;
  let isPointedAt = false;
  let isSeen = true;
  let restUntil = performance.now() + 1200;
  const rest = (time = REST) => {
    restUntil = performance.now() + time;
  };

  /** Puts another of the region's dishes in a stall that nobody can see. */
  async function changeDish(stall) {
    const others = stall.querySelector('template')?.content;
    if (!others?.children.length) return;
    const pick = others.children[Math.floor(Math.random() * others.children.length)];
    const next = document.importNode(pick, true);
    next.draggable = false;
    const image = next.querySelector('img');
    Object.assign(image, { draggable: false, loading: 'eager' });
    try {
      await image.decode();
    } catch {
      return; // keep the dish that is there
    }
    const { left, right } = stall.getBoundingClientRect();
    if ((right > 0 && left < width) || stall.contains(document.activeElement)) return;
    const old = stall.querySelector('.serve');
    old.replaceWith(next);
    pick.replaceWith(old);
  }

  const lastAway = new Map();
  /** A stall passes from one end of the row to the other as far from view as it can get. Dishes only
      change there, and only while the stalls move by themselves, so stepping back shows what was there. */
  function changeUnseen(row) {
    for (const { stall, away } of row) {
      const hasPassed = Math.abs(away - (lastAway.get(stall) ?? away)) > all.length / 2;
      lastAway.set(stall, away);
      if (hasPassed && !glide && !held && speed) changeDish(stall);
    }
  }

  function draw() {
    const row = all
      .map((stall, index) => ({ stall, away: wrap(index - position, all.length) }))
      .sort((a, b) => a.away - b.away);
    changeUnseen(row);
    let edge = 0;
    for (const each of row) {
      each.grown = Math.abs(each.away) < 1 ? Math.cos((each.away * Math.PI) / 2) ** 2 : 0;
      each.width = shut + (open - shut) * each.grown;
      each.left = edge;
      edge += each.width;
    }
    // Keep the point between the two nearest stalls in the middle of the screen.
    const first = row.findLastIndex(({ away }) => away <= 0);
    const middle = ({ left, width: wide }) => left + wide / 2;
    const { away } = row[first];
    const shift = width / 2 - middle(row[first]) * (1 + away) + middle(row[first + 1]) * away;
    const hidesNames = open > width / 2;
    for (const { stall, away: distance, grown, width: wide, left } of row) {
      const gap = Math.abs(distance);
      stall.style.width = `${wide + 1}px`; // the extra pixel hides hairlines between stalls
      stall.style.transform = `translateX(${left + shift}px)`;
      stall.style.setProperty('--grown', grown.toFixed(4));
      // One stall's words have gone before the next one's appear.
      stall.style.setProperty('--told', smooth(limit((0.5 - gap) / 0.17)).toFixed(3));
      stall.style.setProperty('--named', hidesNames ? limit(1.6 - gap * 2.4).toFixed(3) : 1);
    }
    const current = ((Math.round(position) % real.length) + real.length) % real.length;
    dots.forEach((dot, index) => {
      dot.ariaCurrent = index === current ? 'true' : null;
    });
  }

  function go(to, time = 650) {
    speed = 0;
    glide = { from: position, to, time: calm.matches ? 0 : time, start: performance.now() };
  }
  const goTo = (index, size) => go(position + wrap(index - position, size));
  function step(by) {
    rest();
    go(Math.round(glide?.to ?? position) + by);
  }

  const dots = real.map((stall, index) => {
    const dot = button(stall.querySelector('h2').textContent.trim(), 'dot');
    dot.addEventListener('click', () => {
      rest();
      goTo(index, real.length);
    });
    return dot;
  });
  const back = button('Previous region', 'step', icon('back'));
  const next = button('Next region', 'step', icon('next'));
  const hold = button(null, 'hold');
  const showHold = () =>
    hold.replaceChildren(icon(isPaused ? 'play' : 'pause'), isPaused ? 'Play' : 'Pause');
  back.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  hold.addEventListener('click', () => {
    isPaused = !isPaused;
    rest(0);
    showHold();
  });
  showHold();
  controls.setAttribute('role', 'group');
  controls.ariaLabel = 'Move the stalls';
  controls.append(back, ...dots, next, hold);

  for (const area of [stalls, controls]) {
    area.addEventListener('keydown', (event) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!by || event.metaKey || event.altKey || event.ctrlKey) return;
      event.preventDefault();
      step(by);
    });
  }
  stalls.addEventListener('focusin', ({ target }) => {
    if (target.matches(':focus-visible')) goTo(all.indexOf(target.closest('.stall')), all.length);
  });
  stalls.addEventListener('pointerenter', ({ pointerType }) => {
    isPointedAt = pointerType === 'mouse';
  });
  stalls.addEventListener('pointerleave', () => {
    isPointedAt = false;
  });

  // Dragging and swiping. Swiping up or down still scrolls the page.
  const reach = () => (open + shut) / 2;
  let wasDragged = false;
  stalls.addEventListener('pointerdown', (event) => {
    if (event.button) return;
    wasDragged = false;
    glide = null;
    const { pointerId: id, clientX: x, timeStamp: time } = event;
    held = { id, start: x, from: position, x, time, speed: 0, isMoving: false };
  });
  stalls.addEventListener('pointermove', (event) => {
    if (event.pointerId !== held?.id) return;
    const moved = event.clientX - held.start;
    if (!held.isMoving) {
      if (Math.abs(moved) < 6) return;
      held.isMoving = true;
      stalls.classList.add('held');
      stalls.setPointerCapture(held.id);
    }
    const pace = (event.clientX - held.x) / Math.max(1, event.timeStamp - held.time);
    held.speed = held.speed * 0.6 + pace * 0.4;
    held.x = event.clientX;
    held.time = event.timeStamp;
    position = held.from - moved / reach();
  });
  function release(event) {
    if (event.pointerId !== held?.id) return;
    const { from, isMoving, time, speed: pace } = held;
    held = null;
    wasDragged = isMoving;
    stalls.classList.remove('held');
    rest(isMoving ? REST : 1200);
    if (!isMoving) return;
    // A fifth of a stall, or a quick flick, moves on by one. Longer drags go as far as they are pulled.
    const moved = position - from;
    const isFlick = event.timeStamp - time < 80 && Math.abs(pace) > 0.3;
    const steps = Math.max(Math.floor(Math.abs(moved) + 0.8), isFlick ? 1 : 0);
    go(Math.round(from) + Math.sign(moved) * steps, 500);
  }
  stalls.addEventListener('pointerup', release);
  stalls.addEventListener('pointercancel', release);
  stalls.addEventListener(
    'click',
    (event) => {
      if (!wasDragged) return;
      wasDragged = false;
      event.preventDefault();
    },
    true,
  );

  let settle;
  stalls.addEventListener(
    'wheel',
    (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      glide = null;
      rest();
      position += event.deltaX / reach();
      clearTimeout(settle);
      settle = setTimeout(() => go(Math.round(position), 400), 140);
    },
    { passive: false },
  );

  const isWaiting = (now) =>
    isPaused ||
    isPointedAt ||
    held ||
    now < restUntil ||
    stalls.contains(document.activeElement) ||
    document.querySelector('[role=combobox][aria-expanded=true]');

  let before = performance.now();
  let frame;
  function move(now) {
    const time = Math.min(64, now - before);
    before = now;
    if (glide) {
      const done = glide.time ? limit((now - glide.start) / glide.time) : 1;
      position = glide.from + (glide.to - glide.from) * smooth(done);
      if (done === 1) glide = null;
    } else if (!held) {
      // Stalls travel from left to right, slowing to a stop and gathering pace again.
      const waiting = isWaiting(now);
      const wanted = waiting ? 0 : -PACE;
      speed += (wanted - speed) * (1 - Math.exp(-time / (waiting ? SLOWING : STARTING)));
      if (waiting && Math.abs(speed) < 0.001) speed = 0;
      position += (speed * time) / 1000;
    }
    if (position !== drawn) draw();
    drawn = position;
    frame = isSeen ? requestAnimationFrame(move) : undefined;
  }

  // Once the page has what it needs, fetch the rest, so no stall slides into view without its photo.
  const fetchPhotos = () => {
    for (const image of stalls.querySelectorAll('img')) image.loading = 'eager';
  };
  if (document.readyState === 'complete') fetchPhotos();
  else addEventListener('load', fetchPhotos, { once: true });

  new ResizeObserver(measure).observe(stalls);
  // Nothing runs while the stalls are out of sight.
  new IntersectionObserver(([entry]) => {
    isSeen = entry.isIntersecting;
    if (isSeen && !frame) frame = requestAnimationFrame(move);
  }).observe(stalls);
  calm.addEventListener('change', () => {
    isPaused = calm.matches;
    showHold();
  });
  draw();
  frame = requestAnimationFrame(move);
}
