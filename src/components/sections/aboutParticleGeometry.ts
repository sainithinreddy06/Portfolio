// Edge-confined geometry for two independent braided, dotted tubes.
export function getAboutParticleLayout(width: number, height: number) {
  const compact = width <= 600;
  return {
    lane: Math.min(width / 2, 238, Math.max(compact ? 18 : 36, (width - 1152) / 2 + 32)),
    rows: Math.min(180, Math.max(12, Math.ceil(height / (compact ? 9 : 6)))),
    samples: compact ? 4 : 8,
    compact,
  };
}

export function getAboutTubeRow(
  width: number, height: number, lane: number,
  progress: number, side: 0 | 1, strand: 0 | 1, phase: number,
) {
  const direction = side === 0 ? 1 : -1;
  const turns = Math.max(1.35, Math.min(2.5, height / 430));
  const twist = progress * Math.PI * 2 * turns + direction * phase + side * 1.3 + strand * Math.PI;
  const drift = Math.sin(progress * Math.PI * 2 + phase * .42 + side * 1.4);
  const localX = lane * (.49 + .065 * drift + .28 * Math.cos(twist));
  return {
    x: side === 0 ? localX : width - localX,
    y: progress * height,
    depth: (Math.sin(twist) + 1) / 2,
    twist,
  };
}
