import assert from 'node:assert/strict';
import test from 'node:test';
import { getAboutParticleLayout, getAboutTubePose, getAboutTubeRow } from '../src/components/sections/aboutParticleGeometry.ts';

test('two roaming tubes remain inside the section at responsive sizes', () => {
  for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
    for (const height of [420, 950, 1700]) {
      const layout = getAboutParticleLayout(width, height);
      assert.ok(layout.rows <= 132 && layout.samples <= 12);
      for (const tube of [0, 1] as const) {
        for (const phase of [0, .65, 2, 6, 12, 30]) {
          const pose = getAboutTubePose(width, height, layout, tube, phase);
          for (const strand of [0, 1] as const) {
            for (let row = 0; row <= layout.rows; row += 3) {
              const p = getAboutTubeRow(layout, pose, row / layout.rows, tube, strand, phase);
              assert.ok(p.x - layout.radius >= 0 && p.x + layout.radius <= width);
              assert.ok(p.y - layout.radius >= 0 && p.y + layout.radius <= height);
              assert.ok(p.depth >= 0 && p.depth <= 1);
            }
          }
        }
      }
    }
  }
});

test('both tubes roam horizontally and vertically and change orientation', () => {
  const width = 1440, height = 950;
  const layout = getAboutParticleLayout(width, height);
  for (const tube of [0, 1] as const) {
    const poses = Array.from({ length: 121 }, (_, i) => getAboutTubePose(width, height, layout, tube, i * .25));
    const xs = poses.map((p) => p.x);
    const ys = poses.map((p) => p.y);
    assert.ok(Math.max(...xs) - Math.min(...xs) > width * .45);
    assert.ok(Math.max(...ys) - Math.min(...ys) > height * .25);
    assert.notEqual(poses[0].axisX, poses[20].axisX);
    const pose = poses[0];
    const gaps = Array.from({ length: 101 }, (_, i) => {
      const p = getAboutTubeRow(layout, pose, i / 100, tube, 0, 0);
      const q = getAboutTubeRow(layout, pose, i / 100, tube, 1, 0);
      return (p.x - q.x) * pose.normalX + (p.y - q.y) * pose.normalY;
    });
    assert.ok(gaps.some((gap) => gap < 0) && gaps.some((gap) => gap > 0));
  }
});
