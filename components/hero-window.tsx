"use client";

import { useEffect, useRef, useState } from "react";
import { LockIcon } from "lucide-react";

const W = 500;
const H = 390;

const CANVAS_BG = "#090c0c";
const CANVAS_FADE = "rgba(9, 12, 12, 0.15)";
const CANVAS_TEXT = "#a0dde6";

// How far the window leans towards the mouse, in pixels
const PULL = 10;

const HeroWindow = () => {
  const [hovered, setHovered] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pull = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !rootRef.current || !windowRef.current) return;
      // Measured from the wrapper, which never moves, so the pull can't feed back into itself
      const rect = rootRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.bottom < 0) return;
      const toward = (distance: number, range: number) => Math.max(-1, Math.min(1, distance / range)) * PULL;
      const x = toward(e.clientX - (rect.left + rect.width / 2), window.innerWidth / 2);
      const y = toward(e.clientY - (rect.top + rect.height / 2), window.innerHeight / 2);
      windowRef.current.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    };
    const release = () => {
      if (windowRef.current) windowRef.current.style.translate = "0px 0px";
    };

    window.addEventListener("pointermove", pull, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      window.removeEventListener("pointermove", pull);
      document.documentElement.removeEventListener("pointerleave", release);
    };
  }, []);

  return (
    <div
      ref={rootRef}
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
        ref={windowRef}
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
          transition:
            "transform 0.45s cubic-bezier(0.34,1.56,0.64,1), translate 0.6s cubic-bezier(0.22,1,0.36,1), box-shadow 0.4s ease",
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
          <SplitView />
        </div>
      </div>
    </div>
  );
};

// The seam runs corner to corner as a loose S. All sizes are in viewBox units, roughly pixels.
const SEAM_CURVE = 16; // how far the S swings either side of the diagonal
const SEAM_LEAN = 12; // how far it bends towards the mouse
const SEAM_REACH = 0.3; // how much of its length bends along, 0 to 1
const SEAM_BLUR = 9; // how softly the two sides melt together

const DIAGONAL = Math.hypot(W, H);

// `at` is where along the seam it bends (0 top right, 1 bottom left), `lean` is how far towards the code
const seamLine = (at = 0.5, lean = 0) => {
  const points: string[] = [];
  // Runs a little past both corners so the soft edge never shows its ends
  for (let i = -4; i <= 36; i++) {
    const t = i / 32;
    const offset = SEAM_CURVE * Math.sin(t * Math.PI * 2) + lean * Math.exp(-(((t - at) / SEAM_REACH) ** 2));
    const x = W * (1 - t) + (offset * H) / DIAGONAL;
    const y = H * t + (offset * W) / DIAGONAL;
    points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return `M${points.join("L")}`;
};
const sitePath = (at?: number, lean?: number) => `${seamLine(at, lean)}L${-W / 8} ${-H / 8}Z`;

const SplitView = () => {
  const siteRef = useRef<SVGPathElement>(null);
  const seamRef = useRef<SVGPathElement>(null);
  const frameRef = useRef(0);
  const bendRef = useRef({ at: 0.5, lean: 0, speed: 0, time: 0 });
  const targetRef = useRef({ at: 0.5, lean: 0 });

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const animate = (now: number) => {
    const bend = bendRef.current;
    const target = targetRef.current;
    const dt = Math.min((now - bend.time) / 1000, 1 / 30);
    bend.time = now;

    // A loosely damped spring, so the seam gives a little and settles like something soft
    bend.speed += ((target.lean - bend.lean) * 70 - bend.speed * 10) * dt;
    bend.lean += bend.speed * dt;
    bend.at += (target.at - bend.at) * (1 - Math.exp(-dt * 8));

    const settled =
      Math.abs(target.lean - bend.lean) < 0.05 && Math.abs(bend.speed) < 0.1 && Math.abs(target.at - bend.at) < 0.002;
    if (settled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      Object.assign(bend, target, { speed: 0 });
      frameRef.current = 0;
    } else {
      frameRef.current = requestAnimationFrame(animate);
    }

    siteRef.current?.setAttribute("d", sitePath(bend.at, bend.lean));
    seamRef.current?.setAttribute("d", seamLine(bend.at, bend.lean));
  };

  const wake = () => {
    if (frameRef.current) return;
    bendRef.current.time = performance.now();
    frameRef.current = requestAnimationFrame(animate);
  };

  // offsetX/Y are measured before the window's tilt, so the bend follows the window's own axes
  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const x = e.nativeEvent.offsetX / e.currentTarget.offsetWidth;
    const y = e.nativeEvent.offsetY / e.currentTarget.offsetHeight;
    targetRef.current.at = (1 - x + y) / 2;
    targetRef.current.lean = (x + y - 1) * SEAM_LEAN;
    wake();
  };

  const handleLeave = () => {
    targetRef.current.lean = 0;
    wake();
  };

  return (
    <>
      <BinaryCanvas />
      <WebMockup siteRef={siteRef} />

      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="hero-window-glow" filterUnits="userSpaceOnUse" x={-W} y={-H} width={W * 3} height={H * 3}>
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <path
          ref={seamRef}
          d={seamLine()}
          fill="none"
          stroke="var(--brand)"
          strokeWidth="5"
          opacity="0.45"
          filter="url(#hero-window-glow)"
        />
      </svg>

      <div className="absolute inset-0" onPointerMove={handleMove} onPointerLeave={handleLeave} />
    </>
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
    const cols = Math.floor(W / fontSize);
    const rows = Math.ceil(H / fontSize);
    dropsRef.current = Array.from({ length: cols }, () => Math.floor(Math.random() * -rows));

    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, W, H);

    const paint = () => {
      ctx.fillStyle = CANVAS_FADE;
      ctx.fillRect(0, 0, W, H);
      ctx.font = `${fontSize}px monospace`;

      dropsRef.current.forEach((drop, i) => {
        const y = drop * fontSize;
        if (y <= 0 || y >= H) return;
        ctx.fillStyle = CANVAS_TEXT;
        ctx.fillText(Math.random() > 0.5 ? "1" : "0", i * fontSize, y);
        ctx.fillStyle = `rgba(111,192,202,${Math.random() * 0.45 + 0.15})`;
        ctx.fillText(Math.random() > 0.5 ? "1" : "0", i * fontSize, y - fontSize);
      });
    };

    const fall = () => {
      dropsRef.current = dropsRef.current.map((drop) =>
        drop * fontSize >= H && Math.random() > 0.97 ? Math.floor(Math.random() * -20) : drop + 1
      );
    };

    // Run the rain ahead so it's already falling on the first frame. Trails fade out within one
    // window height, so only the last stretch needs painting.
    for (let step = rows * 6; step > 0; step--) {
      if (step <= rows) paint();
      fall();
    }

    const draw = () => {
      tickRef.current++;
      if (tickRef.current % 6 === 0) {
        paint();
        fall();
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

const CARDS = [
  { x: 22, sky: "#23525e", hill: "var(--brand)", sun: "var(--brand-light)", title: 40 },
  { x: 138, sky: "#28335d", hill: "#23525e", sun: "var(--brand)", title: 52 },
  { x: 254, sky: "var(--brand)", hill: "#28335d", sun: "#f5f5f5", title: 34 },
  { x: 370, sky: "#23525e", hill: "var(--brand-light)", sun: "var(--brand)", title: 46 },
];

const WebMockup = ({ siteRef }: { siteRef: React.Ref<SVGPathElement> }) => {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <filter id="hero-window-melt" filterUnits="userSpaceOnUse" x={-W} y={-H} width={W * 3} height={H * 3}>
          <feGaussianBlur stdDeviation={SEAM_BLUR} />
        </filter>
        <mask id="hero-window-split" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <path ref={siteRef} d={sitePath()} fill="#fff" filter="url(#hero-window-melt)" />
        </mask>
        <clipPath id="hero-window-picture">
          <rect x="210" y="52" width="268" height="172" rx="8" />
        </clipPath>
        <clipPath id="hero-window-card">
          <rect width="108" height="66" rx="6" />
        </clipPath>
      </defs>

      <g mask="url(#hero-window-split)">
        <rect width={W} height={H} fill="var(--surface-page)" />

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
          <rect x="210" y="52" width="268" height="172" fill="#28335d" />
          <circle cx="300" cy="102" r="20" fill="var(--brand-light)" />
          <path d="M210 172C236 142 266 146 310 184S420 206 478 150V224H210z" fill="var(--brand)" />
        </g>

        {/* Cards */}
        {CARDS.map(({ x, sky, hill, sun, title }) => (
          <g key={x} transform={`translate(${x} 240)`}>
            <g clipPath="url(#hero-window-card)">
              <rect width="108" height="66" fill={sky} />
              <circle cx="78" cy="18" r="8" fill={sun} />
              <path d="M0 50C22 22 40 24 60 42S92 52 108 40V66H0z" fill={hill} />
            </g>
            <rect y="76" width={title} height="6" rx="2" fill="var(--foreground)" />
            <rect y="88" width={title + 26} height="4" rx="1.5" fill="var(--text-muted)" opacity="0.7" />
          </g>
        ))}

        {/* Footer */}
        <path d={`M0 352.5H${W}`} stroke="var(--border-subtle)" />
        <g fill="var(--text-muted)" opacity="0.7">
          <rect x="22" y="369" width="64" height="4" rx="1.5" />
          <rect x="394" y="369" width="24" height="4" rx="1.5" />
          <rect x="426" y="369" width="20" height="4" rx="1.5" />
          <rect x="454" y="369" width="24" height="4" rx="1.5" />
        </g>
      </g>
    </svg>
  );
};

export default HeroWindow;
