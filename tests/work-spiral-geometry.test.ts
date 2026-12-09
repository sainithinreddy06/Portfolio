import assert from 'node:assert/strict';
import test from 'node:test';
import { clampSpiral, getSpiralPose, getSpiralSlots, SPIRAL_STEP, SLOTS_PER_PROJECT, SPIRAL_PANEL_COUNT, getSpiralPanelCount, SLOT_STEP, scrollSpiralPosition, applySpiralSelection, getSpiralFaceShade, getSpiralLabelOpacity } from '../src/components/sections/workSpiralGeometry.ts';
test('projects are 135 degrees apart and the full helix stays vertically centered', () => {
  assert.equal(SPIRAL_STEP, 135); assert.equal(SLOTS_PER_PROJECT, 6);
  assert.equal(SLOT_STEP, 22.5); assert.equal(SPIRAL_PANEL_COUNT, 80);
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(getSpiralPose(i*6, i, 5), {angle: 0, y: i*6 - 12.5});
    assert.equal(getSpiralPose(i*6+6, i, 5).angle, 135);
    assert.equal(getSpiralPose(i*6+1, i, 5).angle, 22.5);
  }
  assert.equal(getSpiralSlots(5).length, 80);
  assert.equal(getSpiralPose(-27, 0, 5).y, -39.5);
  assert.equal(getSpiralPose(52, 4, 5).y, 39.5);
  assert.equal(getSpiralSlots(5).filter(slot => slot >= 0 && slot <= 24 && slot % SLOTS_PER_PROJECT === 0).length, 5);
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
    assert.ok(slots.includes(i*6) && slots.length === 175);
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

test('80 total panels with all projects preserved and balanced decorative ends', () => {
  for (let count = 1; count <= 30; count++) {
    const slots = getSpiralSlots(count);
    assert.equal(slots.length, getSpiralPanelCount(count));
    if (count <= 14) assert.equal(slots.length, 80);
    assert.equal(slots.filter(slot => slot >= 0 && slot <= (count - 1) * 6 && slot % 6 === 0).length, count);
    assert.equal(getSpiralPose(slots[0], 0, count).y, -getSpiralPose(slots[slots.length - 1], 0, count).y);
  }
});
