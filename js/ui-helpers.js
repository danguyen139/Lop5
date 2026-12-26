/**
 * Shared DOM helpers and unified inline SVG icon library (zero emoji icons).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

const ICON_PATHS = {
  globe: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z', 'M2 12h20', 'M12 2a15 15 0 0 1 0 20', 'M12 2a15 15 0 0 0 0 20'],
  flask: ['M10 2v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3.5L14 8V2', 'M8.5 2h7', 'M7 15h10'],
  book: ['M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22.5v-17Z', 'M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22.5v-17Z'],
  calculator: ['M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z', 'M8 6h8v4H8z', 'M8 14h2', 'M14 14h2', 'M8 18h2', 'M14 18h2'],
  message: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z'],
  map: ['M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3Z', 'M9 3v15', 'M15 6v15'],
  check: ['M5 13l4 4L19 7'],
  x: ['M6 6l12 12', 'M18 6L6 18'],
  back: ['M15 18l-6-6 6-6'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'],
  eyeOff: ['M3 3l18 18', 'M10.6 10.6a2 2 0 0 0 2.8 2.8', 'M9.9 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.3', 'M6.6 6.6C4 8.3 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1'],
  expand: ['M6 9l6 6 6-6'],
  collapse: ['M18 15l-6-6-6 6'],
  backup: ['M12 3v12', 'M7 10l5 5 5-5', 'M4 19h16'],
  reset: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
  target: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'],
  pen: ['M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  shuffle: ['M16 3h5v5', 'M4 20L21 3', 'M21 16v5h-5', 'M15 15l6 6', 'M4 4l5 5'],
  copy: ['M9 9h10v10H9z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
  upload: ['M12 21V9', 'M7 14l5-5 5 5', 'M4 5h16'],
  info: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z', 'M12 16v-4', 'M12 8h.01'],
  next: ['M9 6l6 6-6 6'],
  star: ['M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1-5.4-3-5.4 3 1.1-6.1-4.5-4.3 6.1-.8Z'],
  snowflake: ['M12 2v20', 'M3.3 7l17.4 10', 'M20.7 7L3.3 17', 'M9 3.5l3 3 3-3', 'M9 20.5l3-3 3 3'],
  flower: ['M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', 'M9.8 10.5a4 4 0 1 1 4.4 0', 'M14.4 11a4 4 0 1 1-1.1 3.2', 'M13.6 14a4 4 0 1 1-3.4.1', 'M10.7 14.2A4 4 0 1 1 9.6 11'],
  ban: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z', 'M5 5l14 14'],
};

export function createIcon(name, className = 'app-icon') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', className);

  for (const d of ICON_PATHS[name] || ICON_PATHS.book) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    svg.append(p);
  }
  return svg;
}

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'textContent') node.textContent = v;
    else if (k === 'value') node.value = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const child of children) {
    if (child !== undefined && child !== null && child !== false) node.append(child);
  }
  return node;
}

export function makeButton(label, { iconName, className = 'btn', onClick, ariaPressed, disabled, type = 'button', value } = {}) {
  const btn = el('button', {
    type,
    className,
    disabled,
    value,
    'aria-pressed': ariaPressed !== undefined ? String(ariaPressed) : undefined,
    onClick,
  });
  if (iconName) btn.append(createIcon(iconName));
  if (label) btn.append(el('span', { textContent: label }));
  return btn;
}

export function makeSelect(id, label, value, options, onChange) {
  const sel = el('select', { id, className: 'select-input', onChange: (e) => onChange(e.target.value) });
  for (const [val, txt] of options) {
    sel.append(el('option', { value: val, textContent: txt, selected: val === value }));
  }
  return el('div', { className: 'field-group' }, el('label', { className: 'field-label', for: id, textContent: label }), sel);
}

export function makeFeedbackBox(variant, iconName, title, body) {
  return el('div', { className: `feedback-box feedback-box--${variant}`, 'aria-live': 'polite' },
    el('div', { className: 'feedback-box__title' }, createIcon(iconName), el('span', { textContent: title })),
    body ? el('p', { className: 'feedback-box__body', textContent: body }) : null
  );
}
