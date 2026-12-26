import test from 'node:test';
import assert from 'node:assert/strict';

import { createStreakTracker } from '../js/answer-effects.js';
import { pickRestSpot } from '../js/cats-effect.js';
import { nextMode, normalizeMode } from '../js/effects-settings.js';

test('effects: streak milestones ignore repeats, reset on wrong; mode cycle is safe', () => {
  const track = createStreakTracker();
  assert.deepEqual(['a', 'a', 'b', 'c', 'd', 'e'].map((id) => track(id, true)), [0, 0, 0, 3, 0, 5]);
  assert.equal(track('f', false), 0);
  assert.deepEqual(['a', 'b', 'c'].map((id) => track(id, true)), [0, 0, 3]);
  assert.equal(normalizeMode('junk'), 'snow');
  assert.deepEqual(['snow', 'petal', 'off'].map(nextMode), ['petal', 'off', 'snow']);
});

test('cats: rest inside the screen, beside the quiz card on wide screens, apart from each other', () => {
  for (let i = 0; i < 300; i += 1) {
    const phone = pickRestSpot({ width: 320, catWidth: 66, besideCard: true });
    assert.ok(phone >= 8 && phone + 66 <= 320);
    const wide = pickRestSpot({ width: 1440, catWidth: 92, besideCard: true });
    assert.ok(wide >= 8 && wide + 92 <= 1440);
    assert.ok(wide + 92 <= 290 || wide >= 1150, `covers quiz card at ${wide}`);
  }
  const rolls = [0.5, 0.9];
  assert.ok(pickRestSpot({ width: 800, catWidth: 92, taken: [354], random: () => rolls.shift() ?? 0 }) - 354 >= 92);
});
