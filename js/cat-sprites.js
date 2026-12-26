/**
 * Inline SVG cat poses (walk, sit, sleep, play). Coat colours come from CSS variables,
 * limb motion from `css/cats.css`. Every pose faces right and stands on y = 88.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const COAT = 'var(--cat-coat)';
const SHADE = 'var(--cat-shade)';
const BELLY = 'var(--cat-belly)';
const PINK = '#F9A8B8';
const INK = '#1E293B';

function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}

function shape(d, fill, extra = {}) {
  return svg('path', { d, fill, ...extra });
}

function line(d, stroke, width, className = '') {
  return svg('path', {
    d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: className,
  });
}

function oval(cx, cy, rx, ry, fill, className = '') {
  return svg('ellipse', { cx, cy, rx, ry, fill, class: className });
}

/** Head drawn around (0, 0), about 44 units wide. */
function head(x, y, { asleep = false, tilt = 0 } = {}) {
  const eyes = asleep
    ? [line('M-12 2q4 4 8 0M5 2q4 4 8 0', INK, 2)]
    : [
        svg('g', { class: 'cat-eyes' }, oval(-8, 1, 3.2, 4.2, INK), oval(9, 1, 3.2, 4.2, INK),
          oval(-7, -0.6, 1.1, 1.3, '#FFFFFF'), oval(10, -0.6, 1.1, 1.3, '#FFFFFF')),
      ];
  return svg('g', { transform: `translate(${x} ${y}) rotate(${tilt})` },
    shape('M-20 -6L-19 -28L-4 -18Z', COAT), shape('M20 -6L19 -28L4 -18Z', COAT),
    shape('M-16.5 -12L-16 -22L-8.5 -17Z', PINK), shape('M16.5 -12L16 -22L8.5 -17Z', PINK),
    oval(0, 0, 22, 19, COAT),
    line('M-5 -17v6M0 -18v8M5 -17v6', SHADE, 2.6),
    oval(0.5, 9, 10, 7, BELLY),
    oval(-14, 8, 3.6, 2.4, PINK), oval(15, 8, 3.6, 2.4, PINK),
    ...eyes,
    shape('M-2 5.5h5l-2.5 3Z', '#E11D62'),
    line('M0.5 8.5q-3 4 -6 1M0.5 8.5q3 4 6 1', INK, 1.4),
    line('M-17 4l-10 -2M-17 8l-10 2M18 4l10 -2M18 8l10 2', SHADE, 1.1)
  );
}

function leg(x, fill, className) {
  return svg('rect', { x, y: 62, width: 11, height: 26, rx: 5.5, fill, class: `cat-leg ${className}` });
}

const POSES = {
  walk: () => [
    line('M22 52Q4 46 10 22', COAT, 8, 'cat-tail'),
    leg(33, SHADE, 'cat-leg--b'), leg(70, SHADE, 'cat-leg--a'),
    svg('rect', { x: 17, y: 40, width: 68, height: 34, rx: 17, fill: COAT }),
    line('M36 42v9M46 41v11M56 42v9', SHADE, 4),
    leg(22, COAT, 'cat-leg--a'), leg(60, COAT, 'cat-leg--b'),
    head(88, 38),
  ],
  sit: () => [
    line('M80 80Q106 84 100 58', COAT, 8, 'cat-tail cat-tail--sit'),
    shape('M34 88Q30 48 60 48Q90 48 86 88Z', COAT),
    oval(60, 72, 13, 14, BELLY),
    line('M38 68h7M37 76h8M82 68h-7M83 76h-8', SHADE, 3.5),
    oval(51, 84, 8, 5, BELLY), oval(69, 84, 8, 5, BELLY),
    head(60, 34),
  ],
  sleep: () => [
    svg('g', { class: 'cat-breathe' },
      shape('M10 88Q8 50 48 50Q90 50 90 88Z', COAT),
      line('M32 54v10M44 52v12M56 53v11', SHADE, 4)),
    line('M14 82Q36 92 60 84', SHADE, 8),
    head(86, 68, { asleep: true, tilt: 6 }),
    svg('g', { class: 'cat-zzz' }, line('M100 34h8l-8 9h8', '#64748B', 2.4), line('M112 18h6l-6 7h6', '#94A3B8', 2)),
  ],
  play: () => [
    line('M96 80Q116 82 112 62', COAT, 8, 'cat-tail cat-tail--sit'),
    svg('rect', { x: 30, y: 56, width: 72, height: 32, rx: 16, fill: COAT }),
    oval(66, 66, 24, 9, BELLY),
    line('M84 62L92 44', COAT, 10, 'cat-paw cat-paw--b'), line('M74 62L78 42', SHADE, 10, 'cat-paw cat-paw--a'),
    line('M48 62L46 42', COAT, 10, 'cat-paw cat-paw--b'), line('M56 62L60 42', SHADE, 10, 'cat-paw cat-paw--a'),
    head(28, 68, { tilt: -14 }),
    svg('g', { class: 'cat-yarn' }, oval(60, 20, 12, 12, '#EC4899'),
      line('M50 16q10 -6 19 2M49 22q11 -6 22 1M53 28q7 -5 15 -1', '#FBCFE8', 1.8)),
  ],
};

export function createCatPose(pose) {
  return svg('svg', { viewBox: '0 0 120 90', class: `cat-art cat-art--${pose}`, 'aria-hidden': 'true' }, ...POSES[pose]());
}

export function createHeart() {
  return svg('svg', { viewBox: '0 0 24 24', class: 'cat-heart', 'aria-hidden': 'true' },
    shape('M12 21S3 15 3 8.5A4.7 4.7 0 0 1 12 6A4.7 4.7 0 0 1 21 8.5C21 15 12 21 12 21Z', '#F43F5E'));
}
