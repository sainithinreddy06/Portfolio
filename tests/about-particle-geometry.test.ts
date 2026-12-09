import assert from 'node:assert/strict';
import test from 'node:test';
import { createNebulaParticle, getNebulaParticleCount, getNebulaPose, getNebulaPoint } from '../src/components/sections/aboutParticleGeometry.ts';

test('nebula remains finite and confined to About on mobile and desktop', () => {
  for (const width of [320, 390, 768, 1440, 1920]) {
    for (const height of [420, 950, 1700]) {
      const count = getNebulaParticleCount(width);
      assert.ok(count <= 12000 && count > 0);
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
  const particle = { ...createNebulaParticle(5), field: false, surface: false, age: 0, speed: 1 };
  const pose = getNebulaPose(1440, 950, 0);
  assert.ok(getNebulaPoint(particle, pose, .6).radius > getNebulaPoint(particle, pose, .2).radius);
  assert.ok(getNebulaPoint(particle, pose, .999999).opacity < .00001);
  assert.equal(getNebulaPoint(particle, pose, 1).opacity, 0);
  assert.ok(getNebulaPoint(particle, pose, 1.000001).opacity < .00002);
  assert.deepEqual(createNebulaParticle(5), createNebulaParticle(5));
});

test('dust field covers every region of the page', () => {
  const width = 1440, height = 950;
  const pose = getNebulaPose(width, height, 12);
  const bins = new Array<number>(16).fill(0);
  for (let i = 0; i < getNebulaParticleCount(width); i++) {
    const particle = createNebulaParticle(i);
    if (!particle.field) continue;
    const point = getNebulaPoint(particle, pose, 12);
    bins[Math.floor(point.y / height * 4) * 4 + Math.floor(point.x / width * 4)]++;
  }
  assert.ok(bins.every((count) => count > 120));
});

test('Day mode has a denser particle budget without changing Night mode', () => {
  assert.equal(getNebulaParticleCount(1440, true), 15000);
  assert.equal(getNebulaParticleCount(390, true), 4400);
  assert.equal(getNebulaParticleCount(1440), 12000);
  assert.equal(getNebulaParticleCount(390), 3500);
  for (const width of [320, 600, 601, 1440, 2560]) {
    for (const height of [420, 950, 1700]) {
      for (const phase of [0, .65, 12, 100000]) {
        const pose = getNebulaPose(width, height, phase);
        for (let i = 0; i < getNebulaParticleCount(width, true); i += 11) {
          const p = getNebulaPoint(createNebulaParticle(i), pose, phase);
          const size = p.size * 1.2;
          assert.ok(p.x - size >= 0 && p.x + size <= width);
          assert.ok(p.y - size >= 0 && p.y + size <= height);
        }
      }
    }
  }
});

test('the corona has a circular limb, a sparse spherical centre and full-page dust', () => {
  const pose = getNebulaPose(1440, 950, .65);
  const bins = [0, 0, 0];
  let ringPoints = 0;
  for (let i = 0; i < getNebulaParticleCount(1440, true); i++) {
    const p = createNebulaParticle(i);
    const point = getNebulaPoint(p, pose, .65);
    const distance = Math.hypot(point.x - pose.x, point.y - pose.y) / pose.sphereRadius;
    if (p.field) bins[0]++;
    else if (p.surface) { bins[1]++; assert.ok(distance <= .94 + 1e-9); }
    else {
      bins[2]++;
      assert.ok(distance >= .93 - 1e-9 && distance <= 1.38 + 1e-9);
      if (distance < 1.10) ringPoints++;
    }
  }
  assert.deepEqual(bins, [4500, 1500, 9000]);
  assert.ok(ringPoints > 4500);
});
