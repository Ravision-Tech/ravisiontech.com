// How far the eye can move, as a share of its width
const REACH = 5 / 34;
// Keeps the pupil from disappearing under the eyelids
const VERTICAL_REACH = 0.6;

/** How far, in pixels, an eye filling `rect` should move to look at a point */
export const lookToward = (rect: DOMRect, x: number, y: number) => {
  const dx = x - (rect.left + rect.width / 2);
  const dy = y - (rect.top + rect.height / 2);
  const scale = Math.min(1, (rect.width * REACH) / (Math.hypot(dx, dy) || 1));
  return { x: dx * scale, y: dy * scale * VERTICAL_REACH };
};
