/**
 * Cats that stroll along the bottom edge, sit, nap and play. The layer never intercepts
 * input; tapping a cat only counts when no control sits underneath it.
 */

import { createCatPose, createHeart } from './cat-sprites.js';
import { canAnimate, onEffectModeChange } from './effects-settings.js';
import { el } from './ui-helpers.js';

const COATS = ['orange', 'gray', 'cream'];
const REST_POSES = ['sleep', 'play', 'sit', 'sleep', 'play'];
const WALK_SPEED = 42;
const QUIZ_CARD_WIDTH = 860;
const EDGE = 8;
const CONTROLS = 'button, a, input, select, textarea, label, dialog';

let layer = null;
let cats = [];
let studying = false;
let layerWidth = 0;

/**
 * Picks a resting x. While studying on wide screens cats settle beside the quiz card,
 * not over its buttons; elsewhere they spread out along the whole edge.
 */
export function pickRestSpot({ width, catWidth, taken = [], besideCard = false, random = Math.random }) {
  const max = Math.max(EDGE, width - catWidth - EDGE);
  const gutter = (width - QUIZ_CARD_WIDTH) / 2 - catWidth - EDGE;
  let best = EDGE;
  let bestGap = -1;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    let x = EDGE + random() * (max - EDGE);
    if (besideCard && gutter > EDGE) {
      const offset = random() * (gutter - EDGE);
      x = random() < 0.5 ? EDGE + offset : max - offset;
    }
    const gap = Math.min(...taken.map((t) => Math.abs(t - x)), Infinity);
    if (gap >= catWidth) return x;
    if (gap > bestGap) { best = x; bestGap = gap; }
  }
  return best;
}

function setPose(cat, pose) {
  cat.pose = pose;
  cat.body.replaceChildren(createCatPose(pose));
}

function chooseSpot(cat) {
  return pickRestSpot({
    width: layerWidth,
    catWidth: cat.node.offsetWidth,
    taken: cats.filter((c) => c !== cat).map((c) => c.x),
    besideCard: studying,
  });
}

function rest(cat, pose = REST_POSES[Math.floor(Math.random() * REST_POSES.length)]) {
  setPose(cat, pose);
  // Longer rests while studying keep the edge of the screen calm.
  const seconds = (studying ? 12 : 5) + Math.random() * (studying ? 12 : 6);
  clearTimeout(cat.timer);
  cat.timer = setTimeout(() => walk(cat), seconds * 1000);
}

function walk(cat) {
  const from = cat.x;
  const to = chooseSpot(cat);
  cat.x = to;
  cat.body.classList.toggle('is-facing-left', to < from);
  setPose(cat, 'walk');
  cat.node.style.transform = `translateX(${to}px)`;
  cat.motion = cat.node.animate(
    [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
    { duration: Math.max(400, (Math.abs(to - from) / WALK_SPEED) * 1000), easing: 'linear' }
  );
  cat.motion.onfinish = () => rest(cat);
}

function pet(cat) {
  const heart = createHeart();
  cat.node.append(heart);
  heart.animate([
    { opacity: 0, transform: 'translateY(8px) scale(0.5)' },
    { opacity: 1, transform: 'translateY(-10px) scale(1)', offset: 0.35 },
    { opacity: 0, transform: 'translateY(-34px) scale(1)' },
  ], { duration: 1100, easing: 'ease-out' }).onfinish = () => heart.remove();
  cat.hop.animate(
    [{ transform: 'none' }, { transform: 'translateY(-16px)' }, { transform: 'none' }],
    { duration: 380, easing: 'ease-out' }
  );
  if (cat.pose === 'sleep') rest(cat, 'sit');
}

function handleTap(event) {
  if (!layer || event.target.closest?.(CONTROLS)) return;
  const hit = cats.find((cat) => {
    const r = cat.node.getBoundingClientRect();
    return event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
  });
  if (hit) pet(hit);
}

function restart() {
  for (const cat of cats) {
    clearTimeout(cat.timer);
    if (cat.motion) cat.motion.onfinish = null;
  }
  cats = [];
  layer?.remove();
  layer = null;
  const active = canAnimate();
  document.body.classList.toggle('has-cats', active);
  if (!active) return;

  layer = el('div', { className: 'cat-layer', 'aria-hidden': 'true' });
  document.body.append(layer);
  layerWidth = layer.clientWidth;
  COATS.slice(0, layerWidth < 640 ? 2 : 3).forEach((coat, i) => {
    const body = el('div', { className: 'cat__body' });
    const hop = el('div', {}, body);
    const node = el('div', { className: `cat cat--${coat}` }, hop);
    const cat = { node, hop, body, x: 0, pose: '', timer: 0, motion: null };
    layer.append(node);
    cat.x = chooseSpot(cat);
    cats.push(cat);
    node.style.transform = `translateX(${cat.x}px)`;
    if (i === 0) walk(cat);
    else rest(cat, i === 1 ? 'play' : 'sleep');
  });
}

export function setCatsStudying(value) {
  if (studying === value) return;
  studying = value;
  if (!studying) return;
  // Everyone heads for a new spot from where they are now, so nobody settles on the quiz card.
  for (const cat of cats) {
    clearTimeout(cat.timer);
    cat.x = cat.node.getBoundingClientRect().left;
    if (cat.motion) {
      cat.motion.onfinish = null;
      cat.motion.cancel();
    }
  }
  cats.forEach(walk);
}

export function initCatsEffect() {
  onEffectModeChange(restart);
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', restart);
  window.addEventListener('resize', () => {
    if (layer && layer.clientWidth !== layerWidth) restart();
  });
  document.addEventListener('click', handleTap);
  restart();
}
