// A fixed, deterministic particle pool: a full-page dust field plus slowly dispersing nebula.
export function getNebulaParticleCount(width: number, day = false) {
  return width <= 600 ? (day ? 4400 : 3500) : (day ? 15000 : 12000);
}

export function createNebulaParticle(index: number) {
  const random = (seed: number) => {
    const n = Math.sin((index + 1) * 127.1 + seed * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  return {
    age: random(1),
    angle: random(2) * Math.PI * 2,
    speed: .78 + random(3) * .44,
    depth: random(4),
    spread: .78 + random(5) * .22,
    wobble: random(6) * Math.PI * 2,
    field: index % 5 < 3,
    u: random(7),
    v: random(8),
    ink: index % 3,
  };
}

export function getNebulaPose(width: number, height: number, phase: number) {
  return {
    width, height,
    x: width * (.5 + .025 * Math.sin(phase * 1.4)),
    y: height * (.5 + .025 * Math.cos(phase * 1.1)),
    rx: width * .47,
    ry: height * .47,
    compact: width <= 600,
  };
}

export function getNebulaPoint(
  particle: ReturnType<typeof createNebulaParticle>,
  pose: ReturnType<typeof getNebulaPose>,
  phase: number,
) {
  const size = (pose.compact ? .30 : .34) + particle.depth * .29;
  if (particle.field) {
    // Keep the field distributed across the complete section with slow, bounded drift.
    const u = .003 + .994 * particle.u;
    const v = .003 + .994 * particle.v;
    const du = .025 * Math.sin(phase * 2 + particle.wobble) * Math.sin(Math.PI * u);
    const dv = .025 * Math.cos(phase * 1.7 + particle.angle) * Math.sin(Math.PI * v);
    return {
      x: 1 + (pose.width - 2) * (u + du),
      y: 1 + (pose.height - 2) * (v + dv),
      age: 0, radius: 0, opacity: .15 + .31 * particle.depth, size, color: particle.ink,
    };
  }
  const age = (particle.age + phase * particle.speed) % 1;
  const radius = (.08 + .92 * Math.pow(age, 1.25)) * particle.spread;
  const angle = particle.angle + age * .72 + .16 * Math.sin(particle.wobble + age * 4);
  const ripple = .90 + .10 * Math.cos(angle * 3 + particle.wobble);
  const fade = Math.min(1, age / .075, (1 - age) / .21);
  const opacity = fade * (.14 + .40 * particle.depth) * (1 - age * .32);
  const color = age < .30 + particle.depth * .12 ? 0 : age < .65 + particle.depth * .12 ? 1 : 2;
  return {
    x: pose.x + Math.cos(angle) * pose.rx * radius * ripple,
    y: pose.y + Math.sin(angle) * pose.ry * radius * ripple,
    age, radius, opacity, size, color,
  };
}
