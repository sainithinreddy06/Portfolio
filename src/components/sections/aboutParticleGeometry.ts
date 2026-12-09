// Two independently drifting, rotating braids. Their centers are not tied to either edge.
export function getAboutParticleLayout(width: number, height: number) {
  const compact = width <= 600;
  const length = Math.min(width * (compact ? .84 : .73), height * .76, compact ? 430 : 880);
  const amplitude = Math.min(length * .115, 98);
  const radius = Math.min(length * .048, 38);
  return {
    length,
    amplitude,
    radius,
    rows: Math.min(compact ? 78 : 132, Math.max(12, Math.ceil(length / (compact ? 5 : 5.5)))),
    samples: compact ? 7 : 12,
    compact,
  };
}

export function getAboutTubePose(
  width: number, height: number, layout: ReturnType<typeof getAboutParticleLayout>,
  tube: 0 | 1, phase: number,
) {
  const direction = tube === 0 ? 1 : -1;
  const angle = direction * (Math.PI / 4 + .42 * Math.sin(phase * .37 + tube * 1.7));
  const axisX = Math.cos(angle);
  const axisY = Math.sin(angle);
  const normalX = -axisY;
  const normalY = axisX;
  const spread = layout.amplitude * 1.28 + layout.radius + 2;
  const marginX = Math.min(width / 2, Math.abs(axisX) * layout.length / 2 + Math.abs(normalX) * spread + layout.radius);
  const marginY = Math.min(height / 2, Math.abs(axisY) * layout.length / 2 + Math.abs(normalY) * spread + layout.radius);
  const travel = phase * (tube === 0 ? .86 : .74) + tube * Math.PI;
  return {
    x: width / 2 + (width / 2 - marginX) * Math.sin(travel),
    y: height / 2 + (height / 2 - marginY) * Math.cos(phase * (tube === 0 ? .59 : .67) + tube * 2.1),
    axisX, axisY, normalX, normalY,
  };
}

export function getAboutTubeRow(
  layout: ReturnType<typeof getAboutParticleLayout>,
  pose: ReturnType<typeof getAboutTubePose>,
  progress: number, tube: 0 | 1, strand: 0 | 1, phase: number,
) {
  const direction = tube === 0 ? 1 : -1;
  const turns = Math.max(1.35, Math.min(2.5, layout.length / 300));
  const twist = progress * Math.PI * 2 * turns + direction * phase + tube * 1.3 + strand * Math.PI;
  const along = (progress - .5) * layout.length;
  const bend = .28 * Math.sin(progress * Math.PI * 2 + phase * .42 + tube * 1.4);
  const across = layout.amplitude * (Math.cos(twist) + bend);
  return {
    x: pose.x + pose.axisX * along + pose.normalX * across,
    y: pose.y + pose.axisY * along + pose.normalY * across,
    depth: (Math.sin(twist) + 1) / 2,
    twist,
  };
}
