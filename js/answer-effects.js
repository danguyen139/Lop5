/**
 * Motion feedback after grading: celebrate correct answers, gently acknowledge wrong ones,
 * and announce streaks. Views call this after re-rendering; it never records progress.
 */

import { burstConfetti } from './confetti-effect.js';
import { canAnimate, getEffectMode } from './effects-settings.js';
import { createIcon, el } from './ui-helpers.js';

const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const CORRECT_TARGET = '.option-btn.is-correct, .self-grade-row .btn--success, .feedback-box--correct';
const WRONG_TARGET = '.option-btn.is-wrong, .fill-input';
const TOAST_MS = 2200;

/** Counts distinct questions answered correctly in a row; returns the streak at a milestone, else 0. */
export function createStreakTracker() {
  const seen = new Set();
  return (questionId, isCorrect) => {
    if (!isCorrect) {
      seen.clear();
      return 0;
    }
    if (seen.has(questionId)) return 0;
    seen.add(questionId);
    return seen.size === 3 || seen.size % 5 === 0 ? seen.size : 0;
  };
}

const trackStreak = createStreakTracker();
let toastSlot = null;
let toastTimer = 0;

export function initAnswerEffects() {
  toastSlot = el('div', { className: 'fx-toast-slot', role: 'status' });
  document.body.append(toastSlot);
}

function showStreakToast(streak) {
  if (!toastSlot) return;
  const toast = el('div', { className: 'fx-toast' },
    createIcon('star'),
    el('span', { textContent: `Tuyệt vời! ${streak} câu đúng liên tiếp!` })
  );
  toastSlot.replaceChildren(toast);
  if (canAnimate()) {
    toast.animate([
      { opacity: 0, transform: 'translateY(-16px) scale(0.9)' },
      { opacity: 1, transform: 'translateY(0) scale(1.05)', offset: 0.7 },
      { opacity: 1, transform: 'none' },
    ], { duration: 360, easing: EASE_OUT });
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastSlot.replaceChildren(), TOAST_MS);
}

function celebrate(root, streak) {
  const target = root.querySelector(CORRECT_TARGET);
  if (!target) return;
  target.animate([
    { transform: 'scale(1)' },
    { transform: 'scale(1.03)', offset: 0.4 },
    { transform: 'scale(1)' },
  ], { duration: 320, easing: EASE_OUT });
  const rect = target.getBoundingClientRect();
  burstConfetti({
    x: rect.left + rect.width / 2,
    y: Math.min(Math.max(rect.top + rect.height / 2, 120), window.innerHeight - 40),
    count: streak ? 90 : 36,
  });
}

function acknowledgeWrong(root) {
  root.querySelector(WRONG_TARGET)?.animate(
    [0, -6, 6, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })),
    { duration: 360, easing: 'ease-in-out' }
  );
  root.querySelector('.option-btn.is-correct')?.animate([
    { transform: 'scale(1)' },
    { transform: 'scale(1.02)' },
    { transform: 'scale(1)' },
  ], { duration: 420, delay: 360, easing: 'ease-in-out' });
}

/** `status`: `correct` | `wrong` | `nudge` (missing diacritics or empty: not graded). */
export function playAnswerEffect(root, questionId, status) {
  const streak = status === 'nudge' ? 0 : trackStreak(questionId, status === 'correct');
  if (getEffectMode() === 'off') return;
  if (streak) showStreakToast(streak);
  if (!canAnimate()) return;
  root.querySelector('.feedback-box')?.animate([
    { opacity: 0, transform: 'translateY(10px)' },
    { opacity: 1, transform: 'none' },
  ], { duration: 260, easing: EASE_OUT });
  if (status === 'correct') celebrate(root, streak);
  else if (status === 'wrong') acknowledgeWrong(root);
}

/** Slides the new question in from the side it was navigated from (`1` next, `-1` previous). */
export function playQuestionEnter(root, direction) {
  if (!canAnimate()) return;
  root.querySelector('.quiz-card')?.animate([
    { opacity: 0, transform: `translateX(${direction * 28}px)` },
    { opacity: 1, transform: 'none' },
  ], { duration: 240, easing: EASE_OUT });
}
