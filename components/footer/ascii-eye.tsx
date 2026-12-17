"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

import { lookToward } from "@/lib/helpers/look-toward";
import { cn } from "@/lib/utils";

// From least to most ink
const CHARS = " .,:~=+ox*%$#@";
const FONT_SIZE = 8;
const FRAME_MS = 1000 / 24;
const SMOOTHING = 0.14;
const BLINK_EVERY = 5000;
const BLINK_MS = 320;

const ART_W = 343;
const ART_H = 254;
// Drawn in this order: the pupil moves, and the eyelids cover its edges. Characters are taller than they are wide, so
// the artwork gets stretched to fit them. Some versions of Firefox only do that if the SVG allows it.
const LAYERS = ["back-of-eye", "eye", "eyelid"].map(
  (name) => `/branding/logo-icon-split/${name}.svg#svgView(preserveAspectRatio(none))`
);

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image(ART_W, ART_H);
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/**
 * The logo's eye drawn with typed characters. It follows the pointer and blinks.
 *
 * The moving eye is a canvas. Invisible text with the same characters sits on top so it can be selected like any other
 * text. Changing that text would clear the selection, so the eye holds still while the mouse is pressed or part of it
 * is selected.
 */
const AsciiEye = ({ className }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLPreElement>(null);
  const { resolvedTheme } = useTheme();
  const light = resolvedTheme === "light";

  useEffect(() => {
    const canvas = canvasRef.current;
    const text = textRef.current;
    const ctx = canvas?.getContext("2d");
    // The artwork is drawn here at one pixel per character, then each pixel becomes a character
    const art = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!canvas || !text || !ctx || !art) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let layers: HTMLImageElement[] = [];
    let cellW = 0;
    let baseline = 0;
    let frame = 0;
    let lastDraw = 0;
    // The moment the selectable text was last written
    let snapshot = { time: 0, x: 0, y: 0 };
    let pressed = false;
    let selected = false;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.scale(dpr, dpr);
      ctx.font = `700 ${FONT_SIZE}px ${getComputedStyle(canvas).fontFamily}`;
      const { width, fontBoundingBoxAscent, fontBoundingBoxDescent } = ctx.measureText("0");
      cellW = width;
      // Where the browser puts the baseline of the text on top, so both line up
      baseline = (FONT_SIZE + fontBoundingBoxAscent - fontBoundingBoxDescent) / 2;
      art.canvas.width = Math.max(1, Math.floor(canvas.clientWidth / cellW));
      art.canvas.height = Math.max(1, Math.floor(canvas.clientHeight / FONT_SIZE));
      takeSnapshot();
    };

    const draw = ({ time, x, y }: typeof snapshot, canBlink = true) => {
      const { width: cols, height: rows } = art.canvas;
      const blink = (time % BLINK_EVERY) / BLINK_MS;
      const openness = still || !canBlink || blink > 1 ? 1 : Math.max(0.06, Math.abs(1 - blink * 2));
      const toArt = ART_W / canvas.clientWidth;

      art.setTransform(1, 0, 0, 1, 0, 0);
      art.clearRect(0, 0, cols, rows);
      art.setTransform(cols / ART_W, 0, 0, (rows / ART_H) * openness, 0, (rows / 2) * (1 - openness));
      art.drawImage(layers[0], 0, 0, ART_W, ART_H);
      art.drawImage(layers[1], x * toArt, y * toArt, ART_W, ART_H);
      art.drawImage(layers[2], 0, 0, ART_W, ART_H);
      const { data } = art.getImageData(0, 0, cols, rows);

      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      const lines: string[] = [];
      for (let row = 0; row < rows; row++) {
        let line = "";
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 4;
          if (data[i + 3] < 110) {
            line += " ";
            continue;
          }
          const [r, g, b] = data.subarray(i, i + 3);
          const brightness = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
          const ripple = still ? 0 : Math.sin(col * 0.22 + row * 0.35 - time / 700) * 0.1;
          const ink = (light ? (1 - brightness) ** 0.6 : brightness) * 0.82 + 0.1 + ripple;
          const char = CHARS[Math.max(0, Math.min(CHARS.length - 1, Math.round(ink * (CHARS.length - 1))))];
          // Dark blues vanish on the dark page and whites on the light one, so both are pulled towards the middle
          const lift = light ? (brightness > 0.8 ? -110 : brightness > 0.4 ? -40 : 0) : brightness < 0.4 ? 70 : 0;
          ctx.fillStyle = `rgb(${r + lift} ${g + lift} ${b + lift})`;
          ctx.fillText(char, col * cellW, row * FONT_SIZE + baseline);
          line += char;
        }
        lines.push(line.trimEnd());
      }
      return lines;
    };

    const takeSnapshot = () => {
      snapshot = { time: performance.now(), ...current };
      text.replaceChildren(
        ...draw(snapshot, false).flatMap((line, i) => {
          const start = line.search(/\S|$/);
          // Line breaks and indents stay in the text so a copied eye keeps its shape, but they don't show as highlighted
          const gap = document.createElement("span");
          gap.className = "selection:bg-transparent!";
          gap.textContent = (i > 0 ? "\n" : "") + line.slice(0, start);
          return [gap, line.slice(start)];
        })
      );
    };

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      const elapsed = time - lastDraw;
      if (pressed || selected || elapsed < FRAME_MS) return;
      lastDraw = time - (elapsed % FRAME_MS);
      current.x += (target.x - current.x) * SMOOTHING;
      current.y += (target.y - current.y) * SMOOTHING;
      draw({ time, ...current });
    };

    const look = (e: PointerEvent) => {
      Object.assign(target, lookToward(canvas.getBoundingClientRect(), e.clientX, e.clientY));
    };

    const press = (e: PointerEvent) => {
      look(e);
      if (!pressed && !selected) takeSnapshot();
      // Touch only selects after a long press, and until then the eye should look at the tap
      pressed = e.pointerType === "mouse" && e.button === 0;
    };
    const release = () => {
      pressed = false;
    };
    const updateSelected = () => {
      const selection = document.getSelection();
      const wasHeld = pressed || selected;
      selected = !!selection && !selection.isCollapsed && selection.getRangeAt(0).intersectsNode(text);
      if (selected && !wasHeld) draw(snapshot, false);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(loop);
    });
    const size = new ResizeObserver(resize);
    let cancelled = false;

    void Promise.all([Promise.all(LAYERS.map(loadImage)), document.fonts.ready]).then(([images]) => {
      if (cancelled) return;
      layers = images;
      size.observe(canvas);
      visibility.observe(canvas);
      window.addEventListener("pointermove", look, { passive: true });
      window.addEventListener("pointerdown", press, { passive: true });
      window.addEventListener("pointerup", release);
      window.addEventListener("pointercancel", release);
      document.addEventListener("selectionchange", updateSelected);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      document.removeEventListener("selectionchange", updateSelected);
    };
  }, [light]);

  return (
    <div aria-hidden className={cn("font-mono-brand relative aspect-[343/254]", className)}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <pre
        ref={textRef}
        className="font-mono-brand absolute inset-0 cursor-text overflow-hidden leading-none font-bold text-transparent [font-variant-ligatures:none]"
        style={{ fontSize: FONT_SIZE }}
      />
    </div>
  );
};

export default AsciiEye;
