/**
 * Falling snow / peach petals. In front of the home screen, behind the cards while studying
 * so moving shapes never cross text the child is reading.
 */

import { canAnimate, getEffectMode, onEffectModeChange } from './effects-settings.js';
import { createEffectCanvas, drawParticle, fitCanvas, getSprite } from './particle-sprites.js';

const COLORS = {
  snow: ['#7DB4F5', '#93C5FD', '#A5B4FC'],
  petal: ['#F9A8D4', '#FDA4AF', '#FBCFE8'],
};
const AREA_PER_PARTICLE = 20000;
const MIN_COUNT = 20;
const MAX_COUNT = 60;

let canvas = null;
let bounds = { width: 0, height: 0 };
let particles = [];
let frameId = 0;
let lastTime = 0;
let scene = 'home';

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function createParticle(mode, startAbove = false) {
  const depth = Math.random();
  const colors = COLORS[mode];
  return {
    sprite: getSprite(mode, colors[Math.floor(Math.random() * colors.length)]),
    x: Math.random() * bounds.width,
    y: startAbove ? -24 : Math.random() * bounds.height,
    size: 9 + depth * 13,
    alpha: 0.4 + depth * 0.45,
    fall: 22 + depth * 34,
    sway: randomBetween(8, 22),
    phase: Math.random() * Math.PI * 2,
    angle: Math.random() * Math.PI * 2,
    spin: randomBetween(-0.7, 0.7),
  };
}

function populate() {
  bounds = fitCanvas(canvas);
  const wanted = Math.round((bounds.width * bounds.height) / AREA_PER_PARTICLE);
  const count = Math.min(MAX_COUNT, Math.max(MIN_COUNT, wanted));
  particles = Array.from({ length: count }, () => createParticle(getEffectMode()));
}

function tick(now) {
  // Clamp the step so returning from a background tab does not make particles jump.
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, bounds.width, bounds.height);
  particles.forEach((p, i) => {
    p.phase += dt;
    p.y += p.fall * dt;
    p.x += Math.sin(p.phase) * p.sway * dt;
    p.angle += p.spin * dt;
    if (p.y > bounds.height + 24) particles[i] = createParticle(getEffectMode(), true);
    drawParticle(ctx, particles[i]);
  });
  frameId = requestAnimationFrame(tick);
}

function restart() {
  cancelAnimationFrame(frameId);
  canvas?.remove();
  canvas = null;
  if (!canAnimate()) return;
  canvas = createEffectCanvas(`fx-canvas fx-ambient fx-ambient--${scene}`);
  populate();
  lastTime = performance.now();
  frameId = requestAnimationFrame(tick);
}

export function setAmbientScene(nextScene) {
  scene = nextScene;
  if (canvas) canvas.className = `fx-canvas fx-ambient fx-ambient--${scene}`;
}

export function initAmbientEffect() {
  onEffectModeChange(restart);
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', restart);
  window.addEventListener('resize', () => {
    if (!canvas) return;
    // Mobile address bars resize the height while scrolling: only re-seed on width changes.
    if (document.documentElement.clientWidth === bounds.width) bounds = fitCanvas(canvas);
    else populate();
  });
  restart();
}
