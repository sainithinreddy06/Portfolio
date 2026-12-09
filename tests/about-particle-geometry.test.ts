import assert from 'node:assert/strict';
import test from 'node:test';
import { getAboutParticleLayout, getAboutTubeRow } from '../src/components/sections/aboutParticleGeometry.ts';

test('both braided particle tubes stay in the edge lanes at responsive sizes', () => {
  for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
    for (const height of [420, 950, 1700]) {
      const { lane, rows, samples } = getAboutParticleLayout(width, height);
      assert.ok(rows <= 180 && samples <= 8);
      for (const side of [0, 1] as const) {
        for (const strand of [0, 1] as const) {
          for (const phase of [0, .65, 2, 6]) {
            for (let row = 0; row <= rows; row += 3) {
              const p = getAboutTubeRow(width, height, lane, row / rows, side, strand, phase);
              const local = side === 0 ? p.x : width - p.x;
              const ring = Math.min(18, lane * .095);
              assert.ok(local - ring >= 0 && local + ring <= lane);
              assert.ok(p.y >= 0 && p.y <= height);
              assert.ok(p.depth >= 0 && p.depth <= 1);
            }
          }
        }
      }
    }
  }
});

test('each tube changes twist continuously and strands cross', () => {
  const { lane } = getAboutParticleLayout(1440, 950);
  const a = getAboutTubeRow(1440, 950, lane, .25, 0, 0, 0);
  const b = getAboutTubeRow(1440, 950, lane, .25, 0, 0, 1);
  assert.notEqual(a.x, b.x);
  const gaps = Array.from({ length: 101 }, (_, i) => {
    const p = getAboutTubeRow(1440, 950, lane, i / 100, 0, 0, .65);
    const q = getAboutTubeRow(1440, 950, lane, i / 100, 0, 1, .65);
    return p.x - q.x;
  });
  assert.ok(gaps.some((gap) => gap < 0) && gaps.some((gap) => gap > 0));
});
