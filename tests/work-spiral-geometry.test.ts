import assert from 'node:assert/strict';
import test from 'node:test';
import { clampSpiral, getSpiralPose, getSpiralSlots, SPIRAL_STEP, SLOTS_PER_PROJECT, getSpiralPanelCount, SLOT_STEP, scrollSpiralPosition, settleSpiralPosition, applySpiralSelection, getSpiralFaceShade, getSpiralLabelOpacity, getSpiralFeatureProgress, getSpiralRollOffset, getSpiralReleasePosition, getSpiralPosterYaw } from '../src/components/sections/workSpiralGeometry.ts';
test('projects are 135 degrees apart and the full helix stays vertically centered', () => {
  assert.equal(SPIRAL_STEP, 135); assert.equal(SLOTS_PER_PROJECT, 6);
  assert.equal(SLOT_STEP, 22.5);
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(getSpiralPose(i*6, i, 5), {angle: 0, y: i*6 - 12});
    assert.equal(getSpiralPose(i*6+6, i, 5).angle, 135);
    assert.equal(getSpiralPose(i*6+1, i, 5).angle, 22.5);
  }
  assert.deepEqual(getSpiralSlots(5), [0,6,12,18,24]);
  assert.equal(getSpiralPose(0, 0, 5).y, -12);
  assert.equal(getSpiralPose(24, 4, 5).y, 12);
  assert.equal(getSpiralSlots(5).filter(slot => slot >= 0 && slot <= 24 && slot % SLOTS_PER_PROJECT === 0).length, 5);
});
test('native scroll drives a bounded reversible position', () => {
  for (const tilt of [-12, -7, 0]) {
    const pitch = 27, radius = 292, perspective = 1100;
    const sin = Math.sin(tilt * Math.PI / 180), cos = Math.cos(tilt * Math.PI / 180);
    for (let i = 0; i <= 4; i++) {
      const y = getSpiralPose(i * 6, i, 5).y * pitch;
      const screenY = (y * cos - radius * sin) * perspective / (perspective - y * sin - radius * cos);
      assert.ok(Math.abs(scrollSpiralPosition(screenY, 5, pitch, radius, perspective, tilt) - i) < 1e-9);
    }
  }
  assert.equal(settleSpiralPosition(1.1, 5), 1);
  assert.equal(settleSpiralPosition(1.9, 5), 2);
  assert.ok(Math.abs(settleSpiralPosition(1.5, 5) - 1.5) < 1e-9);
  assert.equal(clampSpiral(3, 0), 0);
  assert.deepEqual(getSpiralSlots(0), []);
  for (let i=0; i<30; i++) {
    const slots = getSpiralSlots(30);
    assert.ok(slots.includes(i*6) && slots.length === 30);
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

test('one unique slot per real project, with no dummy panels', () => {
  for (let count = 1; count <= 30; count++) {
    const slots = getSpiralSlots(count);
    assert.equal(slots.length, getSpiralPanelCount(count));
    assert.equal(slots.length, count);
    assert.equal(new Set(slots).size, count);
    assert.equal(slots.filter(slot => slot >= 0 && slot <= (count - 1) * 6 && slot % 6 === 0).length, count);
    assert.equal(getSpiralPose(slots[0], 0, count).y + getSpiralPose(slots[slots.length - 1], 0, count).y, 0);
  }
});


test('only the current front-facing project enlarges smoothly', () => {
  assert.equal(getSpiralFeatureProgress(2, 2), 1);
  assert.equal(getSpiralFeatureProgress(2, 2.5), 0);
  assert.equal(getSpiralFeatureProgress(2, 2 + 1/3) < 1e-12, true);
  assert.ok(Math.abs(getSpiralFeatureProgress(2, 2 + 1/6) - .5) < 1e-12);
  for (let step = 0; step <= 400; step++) {
    const position = step / 100;
    const widths = Array.from({ length: 5 }, (_, index) => 125 + 125 * getSpiralFeatureProgress(index, position));
    const heights = Array.from({ length: 5 }, (_, index) => 85 + 85 * getSpiralFeatureProgress(index, position));
    assert.ok(widths.every(width => width >= 125 && width <= 250));
    assert.ok(heights.every(height => height >= 85 && height <= 170));
    assert.ok(widths.filter(width => width > 125).length <= 1);
    if (Number.isInteger(position)) {
      assert.equal(widths[position], 250);
      assert.equal(heights[position], 170);
    }
  }
});

test('corkscrew rotation keeps the selected poster on the viewing axis', () => {
  for (let count=1;count<=30;count++) {
    for (let i=0;i<count;i++) {
      const pose=getSpiralPose(i*SLOTS_PER_PROJECT,i,count);
      assert.equal(pose.angle,0);
      assert.equal(pose.y+getSpiralRollOffset(i,count),0);
    }
    for (let position=0;position<count-1;position+=.125) {
      assert.ok(Math.abs(getSpiralRollOffset(position+.125,count)-getSpiralRollOffset(position,count)+.125*SLOTS_PER_PROJECT)<1e-9);
    }
  }
});
test('drag release glides in the travel direction and stays in bounds',()=>{
  assert.equal(getSpiralReleasePosition(1.4,.006,5),2);
  assert.equal(getSpiralReleasePosition(1.6,-.006,5),1);
  assert.equal(getSpiralReleasePosition(3.9,1,5),4);
  assert.equal(getSpiralReleasePosition(.1,-1,5),0);
  assert.equal(getSpiralReleasePosition(2.2,0,5),2);
});

test('posters turn toward the visitor without changing their spiral spacing', () => {
  for(let angle=-720;angle<=720;angle++) {
    const wrapped=((angle+180)%360+360)%360-180;
    assert.ok(Math.abs(wrapped+getSpiralPosterYaw(angle))<=50.4+1e-9);
    assert.ok(Math.abs(getSpiralPosterYaw(angle)-getSpiralPosterYaw(angle+360))<1e-9);
  }
});
