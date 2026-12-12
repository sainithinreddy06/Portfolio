export const SPIRAL_STEP = 135;
export const SLOTS_PER_PROJECT = 6;
export const SLOT_STEP = SPIRAL_STEP / SLOTS_PER_PROJECT;
export function getSpiralPanelCount(count: number) {
  return Math.max(0, count);
}

export function clampSpiral(position: number, count: number) {
  return Math.max(0, Math.min(Math.max(0, count - 1), position));
}

// Each panel is tangent to the same cylinder and advances along its vertical axis.
export function getSpiralPose(slot: number, position: number, count: number) {
  const center = Math.max(0, count - 1) * SLOTS_PER_PROJECT / 2;
  return { angle: slot * SLOT_STEP - position * SPIRAL_STEP, y: slot - center };
}

export function getSpiralSlots(count: number) {
  return Array.from({ length: getSpiralPanelCount(count) }, (_, i) => i * SLOTS_PER_PROJECT);
}

// Invert the perspective projection of a front-facing poster at the viewport's center.
export function scrollSpiralPosition(screenY: number, count: number, pitch: number, radius: number, perspective: number, tilt: number) {
  if (count <= 1 || pitch <= 0 || perspective <= 0) return 0;
  const sin = Math.sin(tilt * Math.PI / 180);
  const cos = Math.cos(tilt * Math.PI / 180);
  const divisor = perspective * cos + screenY * sin;
  const worldY = (screenY * (perspective - radius * cos) + perspective * radius * sin) / Math.max(1, divisor);
  const firstY = getSpiralPose(0, 0, count).y * pitch;
  return clampSpiral((worldY - firstY) / (pitch * SLOTS_PER_PROJECT), count);
}

// Dwell briefly at each front-facing poster and rotate smoothly between projects.
export function settleSpiralPosition(position: number, count: number) {
  const value = clampSpiral(position, count);
  const index = Math.floor(value);
  const fraction = value - index;
  const t = Math.max(0, Math.min(1, (fraction - .18) / .64));
  return index + t * t * (3 - 2 * t);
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

// Only the current project grows, easing in within 45 degrees of the front.
export function getSpiralFeatureProgress(index: number, position: number) {
  const t = Math.max(0, 1 - Math.abs(index - position) * 3);
  return t * t * (3 - 2 * t);
}

// One rotation and its axial translation share the same position.
export function getSpiralRollOffset(position: number, count: number) {
  return -getSpiralPose(clampSpiral(position, count) * SLOTS_PER_PROJECT, 0, count).y;
}

// A quick flick carries the helix forward, but never past the available projects.
export function getSpiralReleasePosition(position: number, velocity: number, count: number) {
  const glide = Math.max(-.7, Math.min(.7, velocity * 150));
  return Math.round(clampSpiral(position + glide, count));
}

// Turn each actual poster partly toward the visitor without changing its helical path.
export function getSpiralPosterYaw(angle: number) {
  const wrapped = ((angle + 180) % 360 + 360) % 360 - 180;
  return -wrapped * .72;
}
