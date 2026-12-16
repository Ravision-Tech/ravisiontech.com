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
// Drawn in this order: the pupil moves, and the eyelids cover its edges
const LAYERS = ["back-of-eye", "eye", "eyelid"].map((name) => `/branding/logo-icon-split/${name}.svg`);

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image(ART_W, ART_H);
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

/** The logo's eye drawn with typed characters. It follows the pointer and blinks. */
const AsciiEye = ({ className }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const light = resolvedTheme === "light";

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    // The artwork is drawn here at one pixel per character, then each pixel becomes a character
    const art = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx || !art) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let layers: HTMLImageElement[] = [];
    let cellW = 0;
    let frame = 0;
    let lastDraw = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.scale(dpr, dpr);
      ctx.font = `700 ${FONT_SIZE}px ${getComputedStyle(canvas).fontFamily}`;
      ctx.textBaseline = "top";
      cellW = ctx.measureText("0").width;
      art.canvas.width = Math.max(1, Math.floor(canvas.clientWidth / cellW));
      art.canvas.height = Math.max(1, Math.floor(canvas.clientHeight / FONT_SIZE));
    };

    const draw = (time: number) => {
      const { width: cols, height: rows } = art.canvas;
      const blink = (time % BLINK_EVERY) / BLINK_MS;
      const openness = still || blink > 1 ? 1 : Math.max(0.06, Math.abs(1 - blink * 2));
      const toArt = ART_W / canvas.clientWidth;

      art.setTransform(1, 0, 0, 1, 0, 0);
      art.clearRect(0, 0, cols, rows);
      art.setTransform(cols / ART_W, 0, 0, (rows / ART_H) * openness, 0, (rows / 2) * (1 - openness));
      art.drawImage(layers[0], 0, 0, ART_W, ART_H);
      art.drawImage(layers[1], current.x * toArt, current.y * toArt, ART_W, ART_H);
      art.drawImage(layers[2], 0, 0, ART_W, ART_H);
      const { data } = art.getImageData(0, 0, cols, rows);

      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 4;
          if (data[i + 3] < 110) continue;
          const g = data[i + 1];
          const b = data[i + 2];
          // The eyelid artwork has red shapes underneath that show at its edges. No real color in the logo has more red than blue.
          const r = Math.min(data[i], b);
          const brightness = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
          const ripple = still ? 0 : Math.sin(col * 0.22 + row * 0.35 - time / 700) * 0.1;
          const ink = (light ? (1 - brightness) ** 0.6 : brightness) * 0.82 + 0.1 + ripple;
          const char = CHARS[Math.max(0, Math.min(CHARS.length - 1, Math.round(ink * (CHARS.length - 1))))];
          // Dark blues vanish on the dark page and whites on the light one, so both are pulled towards the middle
          const lift = light ? (brightness > 0.8 ? -110 : brightness > 0.4 ? -40 : 0) : brightness < 0.4 ? 70 : 0;
          ctx.fillStyle = `rgb(${r + lift} ${g + lift} ${b + lift})`;
          ctx.fillText(char, col * cellW, row * FONT_SIZE);
        }
      }
    };

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      if (time - lastDraw < FRAME_MS) return;
      lastDraw = time;
      current.x += (target.x - current.x) * SMOOTHING;
      current.y += (target.y - current.y) * SMOOTHING;
      draw(time);
    };

    const look = (e: PointerEvent) => {
      Object.assign(target, lookToward(canvas.getBoundingClientRect(), e.clientX, e.clientY));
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
      window.addEventListener("pointerdown", look, { passive: true });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", look);
    };
  }, [light]);

  return <canvas ref={canvasRef} aria-hidden className={cn("font-mono-brand block aspect-[343/254]", className)} />;
};

export default AsciiEye;
