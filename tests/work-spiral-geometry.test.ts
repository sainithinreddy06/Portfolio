import assert from 'node:assert/strict';
import test from 'node:test';
import { clampSpiral, getSpiralPose, getSpiralSlots, SPIRAL_STEP, SLOTS_PER_PROJECT, scrollSpiralPosition } from '../src/components/sections/workSpiralGeometry.ts';
test('projects are 135 degrees apart and the current poster is centered', () => {
  assert.equal(SPIRAL_STEP, 135); assert.equal(SLOTS_PER_PROJECT, 3);
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(getSpiralPose(i*3, i, 5), {angle: 0, y: 0});
    assert.equal(getSpiralPose(i*3+3, i, 5).angle, 135);
    assert.equal(getSpiralPose(i*3+1, i, 5).angle, 45);
  }
  assert.equal(getSpiralSlots(2, 5).length, 25);
});
test('native scroll drives a bounded reversible position', () => {
  assert.equal(scrollSpiralPosition(-100, 5), 0);
  assert.equal(scrollSpiralPosition(130, 5), .5);
  assert.equal(scrollSpiralPosition(520, 5), 2);
  assert.equal(scrollSpiralPosition(5000, 5), 4);
  assert.equal(clampSpiral(3, 0), 0);
  assert.deepEqual(getSpiralSlots(0, 0), []);
  for (let i=0; i<30; i++) {
    const slots = getSpiralSlots(i, 30);
    assert.ok(slots.includes(i*3) && slots.length <= 26);
  }
});