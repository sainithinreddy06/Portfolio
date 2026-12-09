export const SPIRAL_STEP = 135;
export const SLOT_STEP = 45;
export const SLOTS_PER_PROJECT = 3;

export function clampSpiral(position: number, count: number) {
  return Math.max(0, Math.min(Math.max(0, count - 1), position));
}

// Each panel is tangent to the same cylinder and advances along its vertical axis.
export function getSpiralPose(slot: number, position: number, count: number) {
  const center = count <= 5 ? (count - 1) * SLOTS_PER_PROJECT / 2 : position * SLOTS_PER_PROJECT;
  return { angle: slot * SLOT_STEP - position * SPIRAL_STEP, y: slot - center };
}

export function getSpiralSlots(position: number, count: number) {
  if (count <= 0) return [];
  const center = count <= 5 ? (count - 1) * SLOTS_PER_PROJECT / 2 : position * SLOTS_PER_PROJECT;
  const first = Math.max(-3, Math.floor(center - 10));
  const last = Math.min((count - 1) * SLOTS_PER_PROJECT + 3, Math.ceil(center + 10));
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}
