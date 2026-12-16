"use client";

import { useEffect, useRef, useState } from "react";
import { LockIcon } from "lucide-react";

const W = 500;
const H = 390;

const CANVAS_BG = "#090c0c";
const CANVAS_FADE = "rgba(9, 12, 12, 0.15)";
const CANVAS_TEXT = "#a0dde6";

const HeroWindow = () => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      aria-hidden
      className="relative w-full"
      style={{
        animation: "windowFadeIn 0.7s 0.42s ease both",
      }}
    >
      <style>{`@keyframes windowFadeIn { from { opacity: 0; } to { opacity: 1; } }`}</style>
      <div
        className="pointer-events-none absolute -inset-6"
        style={{
          background: "radial-gradient(ellipse at center, var(--brand-glow-sm) 0%, transparent 65%)",
          opacity: hovered ? 1 : 0.6,
          transition: "opacity 0.4s ease",
        }}
      />

      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width: "100%",
          borderRadius: 10,
          border: "1px solid var(--border-strong)",
          background: "var(--surface-window)",
          boxShadow: hovered
            ? "0 48px 96px var(--window-shadow-hover), 0 0 0 1px var(--border-bolder), 0 0 50px var(--brand-glow)"
            : "0 32px 72px var(--window-shadow), 0 0 0 1px var(--border-subtle)",
          transform: hovered ? "rotate(2deg) scale(1.02)" : "rotate(3deg)",
          transition: "transform 0.45s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.4s ease",
          cursor: "default",
        }}
      >
        <div
          className="flex items-center gap-2 px-3.5"
          style={{ height: 36, borderBottom: "1px solid var(--border-subtle)", borderRadius: "10px 10px 0 0" }}
        >
          <div className="flex shrink-0 gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--dot-red)" }} />
            <div className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--dot-yellow)" }} />
            <div className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--dot-green)" }} />
          </div>
          <div
            className="mx-2 flex flex-1 items-center gap-1.5 px-2.5"
            style={{
              height: 20,
              background: "var(--surface-elevated)",
              borderRadius: 4,
              border: "1px solid var(--border-muted)",
            }}
          >
            <LockIcon className="h-2 w-2 text-faint opacity-80" />
            <span className="truncate text-faint select-none" style={{ fontSize: 9, fontFamily: "monospace" }}>
              your-business.com
            </span>
          </div>
        </div>

        <div
          className="relative overflow-hidden"
          style={{ paddingBottom: `${(H / W) * 100}%`, borderRadius: "0 0 9px 9px" }}
        >
          <div className="absolute inset-0" style={{ clipPath: `polygon(100% 0%, 100% 100%, 0% 100%)` }}>
            <BinaryCanvas />
          </div>

          <div className="absolute inset-0" style={{ clipPath: `polygon(0% 0%, 100% 0%, 0% 100%)` }}>
            <WebMockup />
          </div>

          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
          >
            <line x1={W} y1={0} x2={0} y2={H} stroke="var(--brand-glow-lg)" strokeWidth="1" />
            <line x1={W} y1={0} x2={0} y2={H} stroke="var(--brand-glow-md)" strokeWidth="4" />
          </svg>
        </div>
      </div>
    </div>
  );
};

const BinaryCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number | undefined>(undefined);
  const dropsRef = useRef<number[]>([]);
  const tickRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fontSize = 11;
    const cols = Math.floor(canvas.width / fontSize);
    dropsRef.current = Array.from({ length: cols }, () => Math.floor(Math.random() * -(canvas.height / fontSize)));

    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, W, H);

    const draw = () => {
      tickRef.current++;
      if (tickRef.current % 6 !== 0) {
        frameRef.current = requestAnimationFrame(draw);
        return;
      }

      ctx.fillStyle = CANVAS_FADE;
      ctx.fillRect(0, 0, W, H);
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < dropsRef.current.length; i++) {
        const y = dropsRef.current[i] * fontSize;
        if (y > 0 && y < H) {
          ctx.fillStyle = CANVAS_TEXT;
          ctx.fillText(Math.random() > 0.5 ? "1" : "0", i * fontSize, y);
          ctx.fillStyle = `rgba(111,192,202,${Math.random() * 0.45 + 0.15})`;
          ctx.fillText(Math.random() > 0.5 ? "1" : "0", i * fontSize, y - fontSize);
        }
        dropsRef.current[i]++;
        if (dropsRef.current[i] * fontSize > H && Math.random() > 0.97) {
          dropsRef.current[i] = Math.floor(Math.random() * -20);
        }
      }

      frameRef.current = requestAnimationFrame(draw);
    };

    frameRef.current = requestAnimationFrame(draw);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} width={W} height={H} className="absolute inset-0 h-full w-full" />;
};

/*
 * The site half of the window: a calm skeleton page. Text is shown as word-sized blocks with a
 * ragged edge, and the pictures are small landscapes in the brand blues instead of grey boxes.
 */

// [x, y, width] of every word, so lines break and space out like real copy
const HEADLINE_WORDS = [
  [22, 66, 46],
  [75, 66, 74],
  [22, 88, 88],
  [117, 88, 62],
  [22, 110, 104],
];
const BODY_WORDS = [
  [22, 142, 30],
  [56, 142, 46],
  [106, 142, 22],
  [132, 142, 42],
  [22, 151, 44],
  [70, 151, 18],
  [92, 151, 52],
  [148, 151, 32],
  [22, 160, 26],
  [52, 160, 58],
];

const WebMockup = () => {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox={`0 0 ${W} ${H}`}
      style={{ background: "var(--surface-page)" }}
    >
      <defs>
        <clipPath id="hero-window-picture">
          <rect x="210" y="52" width="268" height="190" rx="8" />
        </clipPath>
        <clipPath id="hero-window-card">
          <rect x="22" y="240" width="96" height="66" rx="6" />
        </clipPath>
      </defs>

      {/* Navigation */}
      <circle cx="29" cy="20" r="7" fill="var(--brand)" />
      <rect x="42" y="17" width="46" height="6" rx="2" fill="var(--foreground)" />
      <g fill="var(--text-muted)">
        <rect x="270" y="18" width="24" height="4" rx="1.5" />
        <rect x="306" y="18" width="30" height="4" rx="1.5" />
        <rect x="348" y="18" width="22" height="4" rx="1.5" />
      </g>
      <rect x="404" y="11" width="48" height="18" rx="5" fill="none" stroke="var(--border-bolder)" />
      <rect x="416" y="18" width="24" height="4" rx="1.5" fill="var(--foreground)" />
      <path d={`M0 38.5H${W}`} stroke="var(--border-subtle)" />

      {/* Copy */}
      <g fill="var(--foreground)">
        {HEADLINE_WORDS.map(([x, y, width]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={width} height="14" rx="3" />
        ))}
      </g>
      <g fill="var(--text-muted)" opacity="0.7">
        {BODY_WORDS.map(([x, y, width]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={width} height="4" rx="1.5" />
        ))}
      </g>
      <rect x="22" y="180" width="72" height="22" rx="6" fill="var(--brand)" />
      <rect x="38" y="189" width="40" height="4" rx="1.5" fill="#0a0a0a" />

      {/* Hero picture: a sun over one hill */}
      <g clipPath="url(#hero-window-picture)">
        <rect x="210" y="52" width="268" height="190" fill="#28335d" />
        <circle cx="300" cy="102" r="20" fill="var(--brand-light)" />
        <path d="M210 172C236 142 266 146 310 184V242H210z" fill="var(--brand)" />
      </g>

      {/* Cards running off the page */}
      <g clipPath="url(#hero-window-card)">
        <rect x="22" y="240" width="96" height="66" fill="#23525e" />
        <circle cx="92" cy="258" r="8" fill="var(--brand-light)" />
        <path d="M22 290C44 262 60 264 78 282S104 292 118 280V306H22z" fill="var(--brand)" />
      </g>
      <rect x="128" y="240" width="96" height="66" rx="6" fill="#28335d" />
      <rect x="22" y="316" width="40" height="6" rx="2" fill="var(--foreground)" />
      <rect x="22" y="328" width="52" height="4" rx="1.5" fill="var(--text-muted)" opacity="0.7" />
    </svg>
  );
};

export default HeroWindow;
