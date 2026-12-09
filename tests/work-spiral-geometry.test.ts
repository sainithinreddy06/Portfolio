import assert from 'node:assert/strict';
import test from 'node:test';
import { clampSpiral, getSpiralPose, getSpiralSlots, SPIRAL_STEP, SLOTS_PER_PROJECT, scrollSpiralPosition, applySpiralSelection, getSpiralFaceShade, getSpiralLabelOpacity } from '../src/components/sections/workSpiralGeometry.ts';
test('projects are 135 degrees apart and the full helix stays vertically centered', () => {
  assert.equal(SPIRAL_STEP, 135); assert.equal(SLOTS_PER_PROJECT, 3);
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(getSpiralPose(i*3, i, 5), {angle: 0, y: i*3 - 6});
    assert.equal(getSpiralPose(i*3+3, i, 5).angle, 135);
    assert.equal(getSpiralPose(i*3+1, i, 5).angle, 45);
  }
  assert.equal(getSpiralSlots(5).length, 29);
  assert.equal(getSpiralPose(-8, 0, 5).y, -14);
  assert.equal(getSpiralPose(20, 4, 5).y, 14);
});
test('native scroll drives a bounded reversible position', () => {
  assert.equal(scrollSpiralPosition(-100, 5, 500), 0);
  assert.equal(scrollSpiralPosition(45, 5, 500), .5);
  assert.equal(scrollSpiralPosition(180, 5, 500), 2);
  assert.equal(scrollSpiralPosition(360, 5, 500), 4);
  assert.equal(scrollSpiralPosition(5000, 5, 500), 4);
  assert.equal(clampSpiral(3, 0), 0);
  assert.deepEqual(getSpiralSlots(0), []);
  for (let i=0; i<30; i++) {
    const slots = getSpiralSlots(30);
    assert.ok(slots.includes(i*3) && slots.length === 104);
  }
});
test('manual rotation does not require a page jump and preserves the scroll endpoints', () => {
  const anchor = { natural: 2, selected: 3 };
  assert.equal(applySpiralSelection(0, 5, anchor), 0);
  assert.equal(applySpiralSelection(1, 5, anchor), 1.5);
  assert.equal(applySpiralSelection(2, 5, anchor), 3);
  assert.equal(applySpiralSelection(3, 5, anchor), 3.5);
  assert.equal(applySpiralSelection(4, 5, anchor), 4);
  assert.equal(applySpiralSelection(0, 5, { natural: 0, selected: 2 }), 2);
  assert.equal(applySpiralSelection(4, 5, { natural: 4, selected: 2 }), 2);
  assert.equal(applySpiralSelection(0, 1, null), 0);
});

test('lighting follows rotational depth and repeats each turn', () => {
  assert.equal(getSpiralFaceShade(0), .05);
  assert.equal(getSpiralFaceShade(180), .45);
  assert.equal(getSpiralFaceShade(360), .05);
  assert.ok(getSpiralFaceShade(90) > getSpiralFaceShade(0));
  assert.ok(getSpiralFaceShade(-45) === getSpiralFaceShade(45));
});

test('project captions appear below front-facing covers and disappear behind them', () => {
  assert.equal(getSpiralLabelOpacity(0), 1);
  assert.equal(getSpiralLabelOpacity(45), 1);
  assert.equal(getSpiralLabelOpacity(90), 0);
  assert.equal(getSpiralLabelOpacity(180), 0);
  assert.equal(getSpiralLabelOpacity(360), 1);
  assert.ok(getSpiralLabelOpacity(60) > 0 && getSpiralLabelOpacity(60) < 1);
});
