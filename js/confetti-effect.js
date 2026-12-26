/**
 * Short confetti burst drawn above the page. The canvas exists only while pieces are flying.
 */

import { getEffectMode } from './effects-settings.js';
import { createEffectCanvas, drawParticle, fitCanvas, getSprite } from './particle-sprites.js';

const PAPER_COLORS = ['#2563EB', '#F59E0B', '#15803D', '#7C3AED', '#EC4899', '#0284C7'];
const GRAVITY = 900;
const LIFE_SECONDS = 1.5;
const FADE_SECONDS = 0.45;

let canvas = null;
let bounds = { width: 0, height: 0 };
let pieces = [];
let lastTime = 0;

function pickSprite(index) {
  if (index % 3 === 0) return getSprite('star', '#F59E0B');
  if (index % 5 === 0) {
    return getEffectMode() === 'petal' ? getSprite('petal', '#F472B6') : getSprite('snow', '#60A5FA');
  }
  return getSprite('paper', PAPER_COLORS[index % PAPER_COLORS.length]);
}

function tick(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, bounds.width, bounds.height);
  pieces = pieces.filter((p) => p.life > 0);
  for (const p of pieces) {
    p.life -= dt;
    p.vx *= 1 - 1.4 * dt;
    p.vy += GRAVITY * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
    p.alpha = Math.max(0, Math.min(1, p.life / FADE_SECONDS));
    drawParticle(ctx, p);
  }
  if (pieces.length > 0) {
    requestAnimationFrame(tick);
  } else {
    canvas.remove();
    canvas = null;
  }
}

export function burstConfetti({ x, y, count }) {
  const idle = canvas === null;
  if (idle) canvas = createEffectCanvas('fx-canvas fx-confetti');
  // Refit on every burst: the device may have rotated while earlier pieces were still flying.
  bounds = fitCanvas(canvas);
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
    const speed = 260 + Math.random() * 420;
    pieces.push({
      sprite: pickSprite(i),
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 11 + Math.random() * 9,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 12,
      life: LIFE_SECONDS * (0.7 + Math.random() * 0.3),
      alpha: 1,
    });
  }
  if (idle) {
    lastTime = performance.now();
    requestAnimationFrame(tick);
  }
}
