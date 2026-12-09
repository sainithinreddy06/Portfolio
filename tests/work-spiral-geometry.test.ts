import assert from 'node:assert/strict';
import test from 'node:test';
import { clampSpiral, getSpiralPose, SPIRAL_STEP } from '../src/components/sections/workSpiralGeometry.ts';
test('spiral uses 135 degree steps and aligns the current panel at the front', () => {
  assert.equal(SPIRAL_STEP, 135);
  for (let i = 0; i < 5; i++) {
    const front = getSpiralPose(i, i);
    assert.equal(front.x, 0);
    assert.equal(front.y, 0);
    assert.equal(front.scale, 1);
    const next = getSpiralPose(i + 1, i);
    assert.ok(Math.abs(next.x - Math.sin(135 * Math.PI / 180) * 35) < 1e-8);
    assert.equal(next.y, 18);
    assert.ok(next.depth < front.depth);
  }
});
test('drag positions are bounded and reverse symmetrically', () => {
  assert.equal(clampSpiral(-2, 5), 0);
  assert.equal(clampSpiral(9, 5), 4);
  assert.equal(clampSpiral(2.25, 5), 2.25);
  assert.equal(clampSpiral(3, 0), 0);
  const a = getSpiralPose(1, 0), b = getSpiralPose(0, 1);
  assert.equal(a.x, -b.x);
  assert.equal(a.y, -b.y);
  assert.equal(a.depth, b.depth);
  assert.equal(getSpiralPose(3, 0).opacity, 0);
});
