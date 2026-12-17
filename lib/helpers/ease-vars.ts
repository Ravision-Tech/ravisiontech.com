interface Motion {
  current: number;
  target: number;
  speed: number;
  unit: string;
}

const running = new WeakMap<HTMLElement, Map<string, Motion>>();

/**
 * Eases an element's CSS variables towards new values. Meant for values that follow the mouse: a CSS transition starts
 * over on every mouse event, so in Safari it barely moves until the mouse stops.
 *
 * Each variable continues from its current value in the same unit. A higher speed catches up sooner.
 */
export const easeVars = (
  element: HTMLElement,
  targets: Record<string, number>,
  { speed, unit = "px" }: { speed: number; unit?: string }
) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return jumpVars(element, targets, unit);

  const motions = running.get(element) ?? new Map<string, Motion>();
  for (const [name, target] of Object.entries(targets)) {
    const current = motions.get(name)?.current ?? (parseFloat(element.style.getPropertyValue(name)) || 0);
    motions.set(name, { current, target, speed, unit });
  }
  if (running.has(element)) return;
  running.set(element, motions);

  let last = performance.now();
  const step = (now: number) => {
    // Capped so nothing skips ahead after a pause, such as switching tabs
    const elapsed = Math.min(Math.max(now - last, 0), 50) / 1000;
    last = now;
    for (const [name, motion] of motions) {
      const left = (motion.target - motion.current) * Math.exp(-motion.speed * elapsed);
      const settled = Math.abs(left) < 0.02;
      motion.current = settled ? motion.target : motion.target - left;
      element.style.setProperty(name, `${motion.current.toFixed(2)}${motion.unit}`);
      if (settled) motions.delete(name);
    }
    if (motions.size > 0) requestAnimationFrame(step);
    else running.delete(element);
  };
  requestAnimationFrame(step);
};

/** Sets an element's CSS variables at once, so `easeVars` continues from there */
export const jumpVars = (element: HTMLElement, values: Record<string, number>, unit = "px") => {
  for (const [name, value] of Object.entries(values)) {
    running.get(element)?.delete(name);
    element.style.setProperty(name, `${value.toFixed(2)}${unit}`);
  }
};
