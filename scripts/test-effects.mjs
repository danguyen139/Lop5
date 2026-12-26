import test from 'node:test';
import assert from 'node:assert/strict';

import { createStreakTracker } from '../js/answer-effects.js';
import { nextMode, normalizeMode } from '../js/effects-settings.js';

test('effects: streak milestones ignore repeats, reset on wrong; mode cycle is safe', () => {
  const track = createStreakTracker();
  assert.deepEqual(['a', 'a', 'b', 'c', 'd', 'e'].map((id) => track(id, true)), [0, 0, 0, 3, 0, 5]);
  assert.equal(track('f', false), 0);
  assert.deepEqual(['a', 'b', 'c'].map((id) => track(id, true)), [0, 0, 3]);
  assert.equal(normalizeMode('junk'), 'snow');
  assert.deepEqual(['snow', 'petal', 'off'].map(nextMode), ['petal', 'off', 'snow']);
});
