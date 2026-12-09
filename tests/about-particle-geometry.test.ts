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

test('particles flow in both directions and recycle invisibly', () => {
  const pose = getNebulaPose(1440, 950, 0);
  for (const index of [14, 17]) {
    const particle = { ...createNebulaParticle(index), age: 0, speed: 1 };
    const near = getNebulaPoint(particle, pose, .1);
    const far = getNebulaPoint(particle, pose, .9);
    assert.ok(particle.joining ? near.radius > far.radius : near.radius < far.radius);
    assert.ok(getNebulaPoint(particle, pose, .999999).opacity < .00001);
    assert.equal(getNebulaPoint(particle, pose, 1).opacity, 0);
    assert.ok(getNebulaPoint(particle, pose, 1.000001).opacity < .00002);
    assert.deepEqual(createNebulaParticle(index), createNebulaParticle(index));
  }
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
  assert.ok(bins.every((count) => count > 45));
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

test('the globe fills its interior and rotates in three dimensions', () => {
  const pose = getNebulaPose(1440, 950, .65);
  const layers = [0, 0, 0, 0, 0];
  let interior = 0;
  let front = 0;
  let back = 0;
  for (let i = 0; i < getNebulaParticleCount(1440, true); i++) {
    const particle = createNebulaParticle(i);
    const point = getNebulaPoint(particle, pose, .65);
    if (particle.field) { layers[0]++; continue; }
    if (particle.surface) layers[1]++;
    else if (particle.escaping) layers[3]++;
    else if (particle.joining) layers[4]++;
    else layers[2]++;
    const distance = Math.hypot(point.x - pose.x, point.y - pose.y) / pose.sphereRadius;
    if (!particle.escaping && !particle.joining) {
      assert.ok(distance <= 1.08);
      if (distance < .60) interior++;
      if (point.z > .25) front++;
      if (point.z < -.25) back++;
    }
  }
  assert.deepEqual(layers, [1500, 5250, 3750, 2250, 2250]);
  assert.ok(interior > 2500 && front > 2500 && back > 2500);
  const particle = createNebulaParticle(5);
  const before = getNebulaPoint(particle, pose, .65);
  const after = getNebulaPoint(particle, getNebulaPose(1440, 950, 2), 2);
  assert.notEqual(before.z, after.z);
});

test('the smaller sphere concentrates the same particle budget', () => {
  const pose = getNebulaPose(1440, 950, 0);
  assert.equal(pose.sphereRadius, 285);
  const sphereParticles = Array.from({ length: getNebulaParticleCount(1440, true) }, (_, index) => createNebulaParticle(index))
    .filter((p) => !p.field && !p.escaping && !p.joining);
  assert.equal(sphereParticles.length, 9000);
  const density = sphereParticles.length / (Math.PI * pose.sphereRadius ** 2);
  const previousDensity = sphereParticles.length / (Math.PI * (950 * .41) ** 2);
  assert.ok(density > previousDensity * 1.8);
});
