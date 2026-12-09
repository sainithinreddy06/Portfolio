// A rotating filled 3D sphere exchanges particles with the surrounding page.
export function getNebulaParticleCount(width: number, day = false) {
  return width <= 600 ? (day ? 4400 : 3500) : (day ? 15000 : 12000);
}

export function createNebulaParticle(index: number) {
  const random = (seed: number) => {
    const n = Math.sin((index + 1) * 127.1 + seed * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const angle = random(2) * Math.PI * 2;
  const z = random(3) * 2 - 1;
  const plane = Math.sqrt(1 - z * z);
  const band = index % 20;
  return {
    age: random(1),
    angle,
    speed: .78 + random(4) * .44,
    depth: random(5),
    wobble: random(6) * Math.PI * 2,
    field: band < 2,
    surface: band >= 2 && band < 9,
    escaping: band >= 14 && band < 17,
    joining: band >= 17,
    u: random(7),
    v: random(8),
    unitX: plane * Math.cos(angle),
    unitY: plane * Math.sin(angle),
    unitZ: z,
    ink: index % 3,
  };
}

export function getNebulaPose(width: number, height: number, phase: number) {
  const yaw = phase * 1.65;
  const pitch = .24 + .15 * Math.sin(phase * .45);
  return {
    width, height,
    x: width * (.5 + .008 * Math.sin(phase * 1.4)),
    y: height * (.5 + .008 * Math.cos(phase * 1.1)),
    sphereRadius: Math.min(width, height) * .41,
    cosYaw: Math.cos(yaw), sinYaw: Math.sin(yaw),
    cosPitch: Math.cos(pitch), sinPitch: Math.sin(pitch),
    compact: width <= 600,
  };
}

export function getNebulaPoint(
  particle: ReturnType<typeof createNebulaParticle>,
  pose: ReturnType<typeof getNebulaPose>,
  phase: number,
) {
  const baseSize = (pose.compact ? .30 : .34) + particle.depth * .21;
  if (particle.field) {
    const u = .003 + .994 * particle.u;
    const v = .003 + .994 * particle.v;
    const du = .025 * Math.sin(phase * 2 + particle.wobble) * Math.sin(Math.PI * u);
    const dv = .025 * Math.cos(phase * 1.7 + particle.angle) * Math.sin(Math.PI * v);
    return {
      x: 1 + (pose.width - 2) * (u + du),
      y: 1 + (pose.height - 2) * (v + dv),
      radius: 0, z: 0, opacity: .075 + .23 * particle.depth, size: baseSize, color: particle.ink,
    };
  }

  const age = (particle.age + phase * particle.speed) % 1;
  const flowing = particle.escaping || particle.joining;
  const radius = flowing ? .88 + .10 * particle.u
    : particle.surface ? .91 + .08 * particle.u : .94 * Math.cbrt(particle.u);
  const x = particle.unitX * pose.cosYaw + particle.unitZ * pose.sinYaw;
  const rotatedZ = -particle.unitX * pose.sinYaw + particle.unitZ * pose.cosYaw;
  const y = particle.unitY * pose.cosPitch - rotatedZ * pose.sinPitch;
  const z = particle.unitY * pose.sinPitch + rotatedZ * pose.cosPitch;
  const scale = radius * (1 + .075 * z * radius);
  const front = (z + 1) / 2;
  const shimmer = .91 + .09 * Math.sin(phase * .9 + particle.wobble);
  const startX = x * pose.sphereRadius * scale;
  const startY = y * pose.sphereRadius * scale;
  if (flowing) {
    // Travel between the projected sphere and a point near the edge of the section.
    const length = Math.hypot(startX, startY);
    const dx = length > .001 ? startX / length : Math.cos(particle.angle);
    const dy = length > .001 ? startY / length : Math.sin(particle.angle);
    const edge = Math.min(
      dx > 0 ? (pose.width - pose.x - 2) / dx : dx < 0 ? (2 - pose.x) / dx : Infinity,
      dy > 0 ? (pose.height - pose.y - 2) / dy : dy < 0 ? (2 - pose.y) / dy : Infinity,
    );
    const reach = length + (edge - length) * (.65 + .32 * particle.v);
    const travel = particle.joining ? 1 - age : age;
    const distance = length + (reach - length) * travel;
    const fade = Math.min(1, age / .08, (1 - age) / .12);
    return {
      x: pose.x + dx * distance, y: pose.y + dy * distance,
      radius: distance / pose.sphereRadius, z,
      opacity: fade * (.28 + .44 * particle.depth) * (1 - .38 * travel),
      size: baseSize + .07 * front,
      color: particle.ink,
    };
  }
  return {
    x: pose.x + startX,
    y: pose.y + startY,
    radius, z,
    opacity: shimmer * (.18 + .27 * particle.depth + .30 * front),
    size: baseSize + .10 * front,
    color: particle.ink,
  };
}
