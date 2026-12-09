// Project a slowly rotating 3D point cloud, with a dense shell and a filled spherical volume.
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
    field: band < 4,
    surface: band >= 4 && band < 12,
    escaping: band === 19,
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
  const radius = particle.escaping
    ? .76 + age * .36
    : particle.surface
      ? .91 + .08 * particle.u
      : .94 * Math.cbrt(particle.u);
  const x = particle.unitX * pose.cosYaw + particle.unitZ * pose.sinYaw;
  const rotatedZ = -particle.unitX * pose.sinYaw + particle.unitZ * pose.cosYaw;
  const y = particle.unitY * pose.cosPitch - rotatedZ * pose.sinPitch;
  const z = particle.unitY * pose.sinPitch + rotatedZ * pose.cosPitch;
  const scale = radius * (1 + .075 * z * radius);
  const front = (z + 1) / 2;
  const shimmer = .91 + .09 * Math.sin(phase * .9 + particle.wobble);
  const fade = particle.escaping ? Math.min(1, age / .10, (1 - age) / .24) : 1;
  return {
    x: pose.x + x * pose.sphereRadius * scale,
    y: pose.y + y * pose.sphereRadius * scale,
    radius, z,
    opacity: fade * shimmer * (.18 + .27 * particle.depth + .30 * front),
    size: baseSize + .10 * front,
    color: particle.ink,
  };
}
