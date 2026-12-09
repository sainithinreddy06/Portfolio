export const SPIRAL_STEP = 135;
export const SLOTS_PER_PROJECT = 6;
export const SLOT_STEP = SPIRAL_STEP / SLOTS_PER_PROJECT;
export const SPIRAL_PANEL_COUNT = 80;

export function getSpiralPanelCount(count: number) {
  // Preserve real project panels if the repository collection eventually outgrows 80 slots.
  return count <= 0 ? 0 : Math.max(SPIRAL_PANEL_COUNT, (count - 1) * SLOTS_PER_PROJECT + 1);
}

export function clampSpiral(position: number, count: number) {
  return Math.max(0, Math.min(Math.max(0, count - 1), position));
}

// Each panel is tangent to the same cylinder and advances along its vertical axis.
export function getSpiralPose(slot: number, position: number, count: number) {
  const center = Math.max(0, count - 1) * SLOTS_PER_PROJECT / 2 + (getSpiralPanelCount(count) % 2 === 0 ? .5 : 0);
  return { angle: slot * SLOT_STEP - position * SPIRAL_STEP, y: slot - center };
}

export function getSpiralSlots(count: number) {
  if (count <= 0) return [];
  const length = getSpiralPanelCount(count);
  const start = -Math.floor((length - ((count - 1) * SLOTS_PER_PROJECT + 1)) / 2);
  return Array.from({ length }, (_, i) => start + i);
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

// A fixed light source brightens faces as they rotate toward the camera.
export function getSpiralFaceShade(angle: number) {
  const facing = (Math.cos(angle * Math.PI / 180) + 1) / 2;
  return .05 + .40 * (1 - facing);
}

// Captions fade in with the front-facing poster, not the back of the panel.
export function getSpiralLabelOpacity(angle: number) {
  const facing = Math.cos(angle * Math.PI / 180);
  return Math.max(0, Math.min(1, (facing - .25) / .45));
}
