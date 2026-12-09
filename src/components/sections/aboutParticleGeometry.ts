// A fixed particle pool forms a spherical eclipse, a dispersing corona and surrounding dust.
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
    field: index % 10 < 3,
    surface: index % 10 === 3,
    u: random(7),
    v: random(8),
    ink: index % 3,
  };
}

export function getNebulaPose(width: number, height: number, phase: number) {
  return {
    width, height,
    x: width * (.5 + .012 * Math.sin(phase * 1.4)),
    y: height * (.5 + .012 * Math.cos(phase * 1.1)),
    sphereRadius: Math.min(width, height) * .32,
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
      age: 0, radius: 0, opacity: .08 + .22 * particle.depth, size, color: particle.ink,
    };
  }
  if (particle.surface) {
    // Project a sparse spherical shell into the quiet, unfilled eclipse centre.
    const z = particle.v * 2 - 1;
    const radius = .94 * Math.sqrt(1 - z * z);
    const angle = particle.angle + phase * .34;
    return {
      x: pose.x + Math.cos(angle) * pose.sphereRadius * radius,
      y: pose.y + Math.sin(angle) * pose.sphereRadius * radius,
      age: 0, radius, opacity: .045 + .10 * (1 - Math.abs(z)), size, color: particle.ink,
    };
  }
  const age = (particle.age + phase * particle.speed) % 1;
  // Start at the circular limb; the outward corona fades before recycling.
  const angle = particle.angle + phase * .32 + age * .22;
  const stream = .58 + .42 * Math.pow((1 + Math.sin(angle * 9 + phase * .5)) / 2, 2);
  const radius = .93 + particle.u * .10 + Math.pow(age, 1.7) * .35 * stream;
  const fade = Math.min(1, age / .055, (1 - age) / .24);
  const opacity = fade * (.30 + .60 * particle.depth) * (1 - age * .62);
  const color = age < .25 ? 2 : particle.ink;
  return {
    x: pose.x + Math.cos(angle) * pose.sphereRadius * radius,
    y: pose.y + Math.sin(angle) * pose.sphereRadius * radius,
    age, radius, opacity, size, color,
  };
}
