import assert from 'node:assert/strict';
import test from 'node:test';
import { clampSpiral, getSpiralPose, getSpiralSlots, SPIRAL_STEP, SLOTS_PER_PROJECT } from '../src/components/sections/workSpiralGeometry.ts';

test('equal-sized helix panels use 45 degree slots and 135 degree project spacing', () => {
  assert.equal(SPIRAL_STEP, 135);
  assert.equal(SLOTS_PER_PROJECT, 3);
  for (let i = 0; i < 5; i++) {
    assert.equal(getSpiralPose(i * 3, i, 5).angle, 0);
    assert.equal(getSpiralPose(i * 3 + 3, i, 5).angle, 135);
    assert.equal(getSpiralPose(i * 3 + 1, i, 5).angle, 45);
  }
  const first = getSpiralPose(0, 0, 5), last = getSpiralPose(12, 0, 5);
  assert.equal(first.y, -6);
  assert.equal(last.y, 6);
  assert.equal(last.angle - first.angle, 540);
  assert.deepEqual(getSpiralSlots(2, 5), Array.from({ length: 19 }, (_, i) => i - 3));
});
test('drag is bounded and larger galleries keep the active project in view', () => {
  assert.equal(clampSpiral(-2, 5), 0);
  assert.equal(clampSpiral(9, 5), 4);
  assert.equal(clampSpiral(2.25, 5), 2.25);
  assert.equal(clampSpiral(3, 0), 0);
  assert.deepEqual(getSpiralSlots(0, 0), []);
  for (let i = 0; i < 30; i++) {
    const slots = getSpiralSlots(i, 30);
    assert.ok(slots.includes(i * 3));
    assert.ok(slots.length <= 22);
    assert.equal(getSpiralPose(i * 3, i, 30).y, 0);
  }
});
