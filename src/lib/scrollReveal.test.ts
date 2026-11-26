import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRevealStyle,
  isWithinRevealViewport,
  shouldResetRevealBelowViewport,
} from './scrollReveal';

test('getRevealStyle hides left-incoming text off-axis before reveal and settles to identity on reveal', () => {
  const hidden = getRevealStyle({
    revealed: false,
    direction: 'left',
    distancePx: 72,
    delayMs: 120,
  });
  assert.equal(hidden.opacity, 0);
  assert.match(hidden.transform, /translate3d\(-72px/);
  assert.equal(hidden.transitionDelay, '0ms');

  const shown = getRevealStyle({
    revealed: true,
    direction: 'left',
    distancePx: 72,
    delayMs: 120,
  });
  assert.equal(shown.opacity, 1);
  assert.equal(shown.transform, 'translate3d(0, 0, 0) scale(1)');
  assert.equal(shown.transitionDelay, '120ms');
});

test('getRevealStyle offsets right-incoming images positively on X axis', () => {
  const hidden = getRevealStyle({
    revealed: false,
    direction: 'right',
    distancePx: 80,
  });
  assert.equal(hidden.opacity, 0);
  assert.match(hidden.transform, /translate3d\(80px/);
});

test('getRevealStyle respects reducedMotion by immediately showing content without transforms', () => {
  const style = getRevealStyle({
    revealed: false,
    direction: 'left',
    reducedMotion: true,
  });
  assert.equal(style.opacity, 1);
  assert.equal(style.transform, 'none');
});

test('shouldResetRevealBelowViewport resets only when element is strictly below viewport', () => {
  assert.equal(shouldResetRevealBelowViewport(960, 900, 32), true);
  assert.equal(shouldResetRevealBelowViewport(880, 900, 32), false);
  assert.equal(shouldResetRevealBelowViewport(-200, 900, 32), false);
});

test('isWithinRevealViewport detects when an element enters the trigger band', () => {
  assert.equal(isWithinRevealViewport(780, 1100, 900, 0.92), true);
  assert.equal(isWithinRevealViewport(860, 1100, 900, 0.92), false);
  assert.equal(isWithinRevealViewport(-400, -10, 900, 0.92), false);
});
