export const SPIRAL_STEP = 135;
export const SLOT_STEP = 45;
export const SLOTS_PER_PROJECT = 3;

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

// Finish the rotation while the gallery is still passing through the viewport.
export function scrollSpiralPosition(offset: number, count: number, galleryHeight: number) {
  const travel = Math.max(1, galleryHeight * .72);
  return clampSpiral(offset / travel * Math.max(0, count - 1), count);
}

export function applySpiralSelection(natural: number, count: number, anchor: { natural: number; selected: number } | null) {
  const last = Math.max(0, count - 1);
  if (!anchor) return clampSpiral(natural, count);
  // Rebase the scroll curve at a manual selection without moving the page.
  const start = clampSpiral(anchor.natural, count);
  const selected = clampSpiral(anchor.selected, count);
  const current = clampSpiral(natural, count);
  if (current === start) return selected;
  if (current < start) return selected * current / start;
  return selected + (last - selected) * (current - start) / (last - start);
}
