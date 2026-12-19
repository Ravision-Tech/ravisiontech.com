"use client";

import { useEffect, useRef, useState } from "react";

import BrowserBar from "@/components/browser-bar";
import Pull from "@/components/pull";

const W = 500;
const H = 390;

const CANVAS_BG = "#090c0c";
const CANVAS_FADE = "rgba(9, 12, 12, 0.15)";
const CANVAS_TEXT = "#a0dde6";
const RAIN_STEP_MS = 50;

const HeroWindow = () => {
  const [hovered, setHovered] = useState(false);

  return (
    <Pull
      distance={10}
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
        // Stops the pull values here. Passing them on makes Safari redraw everything inside on every frame.
        className="*:[--drift-x:initial] *:[--drift-y:initial] *:[--pull-x:initial] *:[--pull-y:initial]"
        style={{
          width: "100%",
          borderRadius: 10,
          border: "1px solid var(--border-strong)",
          background: "var(--surface-window)",
          boxShadow: hovered
            ? "0 48px 96px var(--window-shadow-hover), 0 0 0 1px var(--border-bolder), 0 0 50px var(--brand-glow)"
            : "0 32px 72px var(--window-shadow), 0 0 0 1px var(--border-subtle)",
          translate: "var(--pull-x, 0px) var(--pull-y, 0px)",
          transform: hovered ? "rotate(2deg) scale(1.02)" : "rotate(3deg)",
          transition: "transform 0.45s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.4s ease",
          cursor: "default",
        }}
      >
        <BrowserBar address="your-business.com" />

        <div
          className="relative overflow-hidden"
          style={{ paddingBottom: `${(H / W) * 100}%`, borderRadius: "0 0 9px 9px" }}
        >
          <SplitView />
        </div>
      </div>
    </Pull>
  );
};

// The seam is an S-curve from corner to corner. Sizes are in viewBox units.
const SEAM_CURVE = 34;
const SEAM_LEAN = 12;
const SEAM_REACH = 0.3; // fraction of the seam that bends
const SEAM_SOFTNESS = 40;
const SEAM_STEPS = 24;

// The website's shape drawn over and over, each time a little smaller and brighter, so its edge fades out. A blur filter
// looks the same but makes Safari drop frames.
const SEAM_FADE = Array.from({ length: SEAM_STEPS + 1 }, (_, i) => {
  const t = i / SEAM_STEPS;
  return { strokeWidth: (1 - t) * SEAM_SOFTNESS * 2, shade: Math.round(t * t * (3 - 2 * t) * 255) };
}).slice(1);

const DIAGONAL = Math.hypot(W, H);

// `at`: where the seam bends, 0 (top right) to 1 (bottom left). `lean`: how far, positive towards the code.
const sitePath = (at = 0.5, lean = 0) => {
  const points: string[] = [];
  // Extends past both corners so the ends don't show
  for (let i = -4; i <= 36; i++) {
    const t = i / 32;
    const bend = SEAM_CURVE * Math.sin(t * Math.PI * 2) + lean * Math.exp(-(((t - at) / SEAM_REACH) ** 2));
    // The fade only grows outwards, so this centers it on the seam
    const offset = bend - SEAM_SOFTNESS / 2;
    const x = W * (1 - t) + (offset * H) / DIAGONAL;
    const y = H * t + (offset * W) / DIAGONAL;
    points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return `M${points.join("L")}L${-W / 8} ${-H / 8}Z`;
};

const SplitView = () => {
  const siteRef = useRef<SVGPathElement>(null);
  const frameRef = useRef(0);
  const bendRef = useRef({ at: 0.5, lean: 0, speed: 0, time: 0 });
  const targetRef = useRef({ at: 0.5, lean: 0 });

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const animate = (now: number) => {
    const bend = bendRef.current;
    const target = targetRef.current;
    const dt = Math.min((now - bend.time) / 1000, 1 / 30);
    bend.time = now;

    // Damped spring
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
  };

  const wake = () => {
    if (frameRef.current) return;
    bendRef.current.time = performance.now();
    frameRef.current = requestAnimationFrame(animate);
  };

  // offsetX/Y ignore the window's tilt, unlike clientX/Y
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

      <div className="absolute inset-0" onPointerMove={handleMove} onPointerLeave={handleLeave} />
    </>
  );
};

const BinaryCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const dropsRef = useRef<number[]>([]);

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

    // Fast-forward so the rain is already falling on the first frame. Earlier trails would have faded by
    // now, so only the last stretch is painted.
    const fastForward = () => {
      for (let step = rows * 6; step > 0; step--) {
        if (step <= rows) paint();
        fall();
      }
    };

    let lastStep = 0;
    const draw = (now: number) => {
      const elapsed = now - lastStep;
      if (elapsed >= RAIN_STEP_MS) {
        lastStep = now - (elapsed % RAIN_STEP_MS);
        paint();
        fall();
      }
      frameRef.current = requestAnimationFrame(draw);
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let started = false;
    // Never visible on small screens, where the window is hidden
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frameRef.current);
      if (!entry.isIntersecting) return;
      if (!started) fastForward();
      started = true;
      if (!still) frameRef.current = requestAnimationFrame(draw);
    });
    visibility.observe(canvas);

    return () => {
      visibility.disconnect();
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} width={W} height={H} className="absolute inset-0 h-full w-full" />;
};

// [x, y, width] of each word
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
        <path id="hero-window-site" ref={siteRef} d={sitePath()} />
        <mask id="hero-window-split" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          {SEAM_FADE.map(({ strokeWidth, shade }) => (
            <use
              key={shade}
              href="#hero-window-site"
              fill={`rgb(${shade} ${shade} ${shade})`}
              stroke={`rgb(${shade} ${shade} ${shade})`}
              strokeWidth={strokeWidth}
            />
          ))}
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

        {/* Hero picture */}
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
