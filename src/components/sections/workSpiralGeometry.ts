export const SPIRAL_STEP = 135;
export function clampSpiral(position: number, count: number) {
  return Math.max(0, Math.min(Math.max(0, count - 1), position));
}
export function getSpiralPose(index: number, position: number) {
  const offset = index - position;
  const angle = offset * SPIRAL_STEP * Math.PI / 180;
  const depth = (Math.cos(angle) + 1) / 2;
  return {
    x: Math.sin(angle) * 35,
    y: offset * 18,
    rotation: Math.sin(angle) * 54,
    scale: .61 + .39 * depth,
    opacity: Math.max(0, 1 - Math.abs(offset) / 2.75) * (.45 + .55 * depth),
    depth,
  };
}
