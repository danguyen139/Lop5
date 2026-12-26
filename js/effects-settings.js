/**
 * Effects preference (`lop5:v1:effects`), stored apart from Mastery progress so
 * Reset and Backup never touch it.
 */

export const EFFECTS_KEY = 'lop5:v1:effects';

export const EFFECT_MODES = [
  { id: 'snow', label: 'Tuyết rơi và mèo', icon: 'snowflake' },
  { id: 'petal', label: 'Hoa đào rơi và mèo', icon: 'flower' },
  { id: 'off', label: 'Tắt', icon: 'ban' },
];

const DEFAULT_MODE = 'snow';
const listeners = new Set();
let current = null;

export function normalizeMode(value) {
  return EFFECT_MODES.some((m) => m.id === value) ? value : DEFAULT_MODE;
}

export function nextMode(value) {
  const idx = EFFECT_MODES.findIndex((m) => m.id === normalizeMode(value));
  return EFFECT_MODES[(idx + 1) % EFFECT_MODES.length].id;
}

export function getEffectMode() {
  if (current === null) {
    try {
      current = normalizeMode(globalThis.localStorage?.getItem(EFFECTS_KEY));
    } catch {
      current = DEFAULT_MODE;
    }
  }
  return current;
}

export function setEffectMode(value) {
  current = normalizeMode(value);
  try {
    globalThis.localStorage?.setItem(EFFECTS_KEY, current);
  } catch {
    // Storage may be blocked; the choice still applies for this visit.
  }
  for (const fn of listeners) fn(current);
}

export function onEffectModeChange(fn) {
  listeners.add(fn);
}

export function prefersReducedMotion() {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function canAnimate() {
  return getEffectMode() !== 'off' && !prefersReducedMotion();
}
