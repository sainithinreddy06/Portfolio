// A bounded, deterministic particle pool: each speck fades out and recycles invisibly.
export function getNebulaParticleCount(width: number) {
  return width <= 600 ? 2200 : 6400;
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
  };
}

export function getNebulaPose(width: number, height: number, phase: number) {
  return {
    x: width * (.5 + .035 * Math.sin(phase * 1.4)),
    y: height * (.46 + .05 * Math.cos(phase * 1.1)),
    rx: width * .46,
    ry: height * .40,
    compact: width <= 600,
  };
}

export function getNebulaPoint(
  particle: ReturnType<typeof createNebulaParticle>,
  pose: ReturnType<typeof getNebulaPose>,
  phase: number,
) {
  const age = (particle.age + phase * particle.speed) % 1;
  const radius = (.045 + .955 * Math.pow(age, 1.55)) * particle.spread;
  const angle = particle.angle + age * .72 + .16 * Math.sin(particle.wobble + age * 4);
  const ripple = .90 + .10 * Math.cos(angle * 3 + particle.wobble);
  const fade = Math.min(1, age / .075, (1 - age) / .21);
  const opacity = fade * (.17 + .48 * particle.depth) * (1 - age * .48);
  const size = (pose.compact ? .30 : .34) + particle.depth * .29;
  const color = age < .30 + particle.depth * .12 ? 0 : age < .65 + particle.depth * .12 ? 1 : 2;
  return {
    x: pose.x + Math.cos(angle) * pose.rx * radius * ripple,
    y: pose.y + Math.sin(angle) * pose.ry * radius * ripple,
    age, radius, opacity, size, color,
  };
}
