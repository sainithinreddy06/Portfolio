import assert from 'node:assert/strict';
import test from 'node:test';
import { createNebulaParticle, getNebulaParticleCount, getNebulaPose, getNebulaPoint } from '../src/components/sections/aboutParticleGeometry.ts';

test('nebula remains finite and confined to About on mobile and desktop', () => {
  for (const width of [320, 390, 768, 1440, 1920]) {
    for (const height of [420, 950, 1700]) {
      const count = getNebulaParticleCount(width);
      assert.ok(count <= 6400 && count > 0);
      for (const phase of [0, .5, 2, 100, 100000]) {
        const pose = getNebulaPose(width, height, phase);
        for (let i = 0; i < count; i += 11) {
          const p = getNebulaPoint(createNebulaParticle(i), pose, phase);
          assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
          assert.ok(p.x - p.size >= 0 && p.x + p.size <= width);
          assert.ok(p.y - p.size >= 0 && p.y + p.size <= height);
          assert.ok(p.opacity >= 0 && p.opacity <= 1);
          assert.ok(p.size <= .65 && p.color >= 0 && p.color <= 2);
        }
      }
    }
  }
});

test('specks drift outward and recycle at zero opacity', () => {
  const particle = { ...createNebulaParticle(5), age: 0, speed: 1 };
  const pose = getNebulaPose(1440, 950, 0);
  assert.ok(getNebulaPoint(particle, pose, .6).radius > getNebulaPoint(particle, pose, .2).radius);
  assert.ok(getNebulaPoint(particle, pose, .999999).opacity < .00001);
  assert.equal(getNebulaPoint(particle, pose, 1).opacity, 0);
  assert.ok(getNebulaPoint(particle, pose, 1.000001).opacity < .00002);
  assert.deepEqual(createNebulaParticle(5), createNebulaParticle(5));
});
