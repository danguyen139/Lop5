/**
 * Pre-rendered particle sprites and canvas sizing shared by ambient and confetti effects.
 */

const SPRITE_SIZE = 64;
const cache = new Map();

const PAINTERS = {
  snow(ctx, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 6; arm += 1) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -27);
      ctx.moveTo(-8, -23);
      ctx.lineTo(0, -15);
      ctx.lineTo(8, -23);
      ctx.stroke();
    }
  },
  petal(ctx, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.bezierCurveTo(-28, 6, -20, -26, -5, -25);
    ctx.lineTo(0, -18);
    ctx.lineTo(5, -25);
    ctx.bezierCurveTo(20, -26, 28, 6, 0, 26);
    ctx.fill();
  },
  star(ctx, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? 29 : 13;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    ctx.fill();
  },
  paper(ctx, color) {
    ctx.fillStyle = color;
    ctx.fillRect(-16, -26, 32, 52);
  },
};

export function getSprite(shape, color) {
  const key = `${shape}|${color}`;
  if (!cache.has(key)) {
    const sprite = document.createElement('canvas');
    sprite.width = SPRITE_SIZE;
    sprite.height = SPRITE_SIZE;
    const ctx = sprite.getContext('2d');
    ctx.translate(SPRITE_SIZE / 2, SPRITE_SIZE / 2);
    PAINTERS[shape](ctx, color);
    cache.set(key, sprite);
  }
  return cache.get(key);
}

export function createEffectCanvas(className) {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  return canvas;
}

/** Matches the backing store to the viewport; returns the size in CSS pixels. */
export function fitCanvas(canvas) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height };
}

export function drawParticle(ctx, p) {
  ctx.save();
  ctx.globalAlpha = p.alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.drawImage(p.sprite, -p.size / 2, -p.size / 2, p.size, p.size);
  ctx.restore();
}
