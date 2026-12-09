export const SPIRAL_STEP = 135;
export const SLOT_STEP = 45;
export const SLOTS_PER_PROJECT = 3;
export const SPIRAL_SCROLL_STEP = 260;

export function clampSpiral(position: number, count: number) {
  return Math.max(0, Math.min(Math.max(0, count - 1), position));
}

// Each panel is tangent to the same cylinder and advances along its vertical axis.
export function getSpiralPose(slot: number, position: number, count: number) {
  const center = clampSpiral(position, count) * SLOTS_PER_PROJECT;
  return { angle: slot * SLOT_STEP - position * SPIRAL_STEP, y: slot - center };
}

export function getSpiralSlots(position: number, count: number) {
  if (count <= 0) return [];
  const center = clampSpiral(position, count) * SLOTS_PER_PROJECT;
  const first = Math.max(-12, Math.floor(center - 12));
  const last = Math.min((count - 1) * SLOTS_PER_PROJECT + 12, Math.ceil(center + 12));
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

export function scrollSpiralPosition(offset: number, count: number) {
  return clampSpiral(offset / SPIRAL_SCROLL_STEP, count);
}
