"use client";

import { useEffect, useRef } from "react";

/*
 * An "autofocus" strip: the row glides to the next service, a teal reticle hunts and then snaps
 * onto it, and the word sharpens. Everything away from the centre drifts down, blurs and fades,
 * as if seen through a lens.
 */

const ITEMS = ["Web Development", "Web Design", "E-Commerce", "SEO & Performance", "Maintenance", "Branding"];

const SEGMENTS = 4;
const HOLD_MS = 1700;
const MOVE_MS = 750;
const SNAP_MS = 220;
const RETICLE_PAD_X = 14;
const RETICLE_H = 34;
const CORNER = 8;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// 1 = reticle wide open (hunting), 0 = locked; dips below 0 for a quick snap at the end
const reticleOpen = (p: number) => (p < 0.25 ? p / 0.25 : p < 0.8 ? 1 : (1 - p) / 0.2);

const Ticker = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    const reticle = reticleRef.current;
    const els = itemRefs.current.filter((el): el is HTMLSpanElement => el !== null);
    if (!container || !track || !reticle || els.length === 0) return;

    const len = ITEMS.length;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let centers: number[] = [];
    let widths: number[] = [];
    let segmentWidth = 0;
    let half = 0;

    let index = len;
    let offset = 0;
    let phase: "hold" | "move" = "hold";
    let t0 = performance.now();
    let from = 0;
    let to = 0;
    let fromW = 0;
    let toW = 0;
    let frame = 0;
    let running = false;

    const measure = () => {
      centers = els.map((el) => el.offsetLeft + el.offsetWidth / 2);
      widths = els.map((el) => el.offsetWidth);
      segmentWidth = els[len].offsetLeft - els[0].offsetLeft;
      half = container.clientWidth / 2;
    };

    const targetFor = (i: number) => half - centers[i];

    const setReticle = (width: number, open: number) => {
      reticle.style.setProperty("--rx", `${width / 2 + RETICLE_PAD_X + open * 12}px`);
      reticle.style.setProperty("--ry", `${RETICLE_H / 2 + open * 5}px`);
      reticle.style.opacity = String(Math.min(1, 1 - Math.max(0, open) * 0.6));
    };

    const apply = (lockedIndex: number | null) => {
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
      for (let k = 0; k < els.length; k++) {
        const x = centers[k] + offset - half;
        const distance = Math.min(1, Math.abs(x) / half);
        const focus = Math.max(0, 1 - Math.abs(x) / 160);
        const el = els[k];
        el.style.opacity = (0.12 + 0.88 * Math.pow(1 - distance, 1.8)).toFixed(3);
        el.style.filter = distance > 0.05 ? `blur(${(distance * 2.5).toFixed(2)}px)` : "none";
        el.style.transform = `translate3d(0, ${(distance * distance * 12).toFixed(2)}px, 0) scale(${(1 + focus * 0.08).toFixed(3)})`;
        el.dataset.locked = k === lockedIndex ? "true" : "false";
      }
    };

    const settle = () => {
      measure();
      if (phase === "move") {
        to = targetFor(index);
        return;
      }
      offset = targetFor(index);
      setReticle(widths[index], 0);
      apply(index);
    };

    const tick = (now: number) => {
      if (phase === "hold") {
        const held = now - t0;
        if (held < SNAP_MS) {
          // the reticle overshoots inward, then settles: the "lock" click
          setReticle(widths[index], -0.35 * (1 - held / SNAP_MS));
        }
        if (held >= HOLD_MS) {
          phase = "move";
          t0 = now;
          from = offset;
          fromW = widths[index];
          index += 1;
          to = targetFor(index);
          toW = widths[index];
        }
      } else {
        const p = Math.min(1, (now - t0) / MOVE_MS);
        const eased = easeInOut(p);
        offset = from + (to - from) * eased;
        setReticle(fromW + (toW - fromW) * eased, reticleOpen(p));
        apply(null);

        if (p >= 1) {
          phase = "hold";
          t0 = now;
          // Copies are identical, so jump back one segment to loop forever
          if (index >= 2 * len) {
            index -= len;
            offset += segmentWidth;
          }
          apply(index);
        }
      }
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      phase = "hold";
      t0 = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
      if (phase === "move") {
        phase = "hold";
        if (index >= 2 * ITEMS.length) index -= ITEMS.length;
        settle();
      }
    };

    settle();
    track.style.opacity = "1";

    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    visibility.observe(container);

    const resize = new ResizeObserver(settle);
    resize.observe(container);
    document.fonts?.ready.then(settle);

    return () => {
      stop();
      visibility.disconnect();
      resize.disconnect();
    };
  }, []);

  const corner = "absolute top-1/2 left-1/2 border-primary";
  return (
    // The whole band (background, hairlines and words) dissolves into the page at both edges
    <div className="relative z-[1] border-y border-border bg-card [mask-image:linear-gradient(90deg,transparent,black_25%,black_75%,transparent)]">
      <ul className="sr-only">
        {ITEMS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div ref={containerRef} aria-hidden className="relative h-16 overflow-hidden select-none">
        <div
          ref={trackRef}
          className="absolute inset-y-0 left-0 flex items-center gap-16 whitespace-nowrap opacity-0 transition-opacity duration-500 will-change-transform"
        >
          {Array.from({ length: SEGMENTS }).flatMap((_, s) =>
            ITEMS.map((item, k) => (
              <span
                key={`${s}-${item}`}
                ref={(el) => {
                  itemRefs.current[s * ITEMS.length + k] = el;
                }}
                className="font-mono-brand text-[0.8rem] text-muted-foreground transition-colors duration-300 data-[locked=true]:text-foreground"
              >
                {item}
              </span>
            ))
          )}
        </div>

        <div
          ref={reticleRef}
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{ "--rx": "60px", "--ry": `${RETICLE_H / 2}px` } as React.CSSProperties}
        >
          <span
            className={`${corner} border-t border-l`}
            style={{
              width: CORNER,
              height: CORNER,
              transform: "translate(calc(-1 * var(--rx)), calc(-1 * var(--ry)))",
            }}
          />
          <span
            className={`${corner} border-t border-r`}
            style={{
              width: CORNER,
              height: CORNER,
              transform: `translate(calc(var(--rx) - ${CORNER}px), calc(-1 * var(--ry)))`,
            }}
          />
          <span
            className={`${corner} border-b border-l`}
            style={{
              width: CORNER,
              height: CORNER,
              transform: `translate(calc(-1 * var(--rx)), calc(var(--ry) - ${CORNER}px))`,
            }}
          />
          <span
            className={`${corner} border-r border-b`}
            style={{
              width: CORNER,
              height: CORNER,
              transform: `translate(calc(var(--rx) - ${CORNER}px), calc(var(--ry) - ${CORNER}px))`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Ticker;
