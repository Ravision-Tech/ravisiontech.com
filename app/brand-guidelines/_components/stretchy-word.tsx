"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const MAX_STRETCH = 0.3;

const HANDLES = [
  { x: -1, y: -1, className: "top-0 left-0 cursor-nwse-resize" },
  { x: 1, y: -1, className: "top-0 left-full cursor-nesw-resize" },
  { x: 1, y: 0, className: "top-1/2 left-full cursor-ew-resize" },
  { x: 1, y: 1, className: "top-full left-full cursor-nwse-resize" },
  { x: -1, y: 1, className: "top-full left-0 cursor-nesw-resize" },
  { x: -1, y: 0, className: "top-1/2 left-0 cursor-ew-resize" },
];

/** Gives way less and less the further it's pulled, like rubber */
const resist = (pull: number) => 1 + Math.sign(pull) * MAX_STRETCH * (1 - Math.exp(-Math.abs(pull) * 3));

/** A word in a design tool's selection box. It can be stretched by the handles, but always snaps back. */
const StretchyWord = ({ children }: { children: string }) => {
  const [pulling, setPulling] = useState(false);
  const boxRef = useRef<HTMLSpanElement>(null);
  const start = useRef({ x: 0, y: 0 });

  const stretch = (x: number, y: number) => {
    boxRef.current?.style.setProperty("--sx", x.toFixed(3));
    boxRef.current?.style.setProperty("--sy", y.toFixed(3));
  };

  // One small stretch after the page loads, to show that the handles work
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timeouts = [setTimeout(() => stretch(1.07, 1), 1100), setTimeout(() => stretch(1, 1), 1400)];
    return () => timeouts.forEach(clearTimeout);
  }, []);

  const grab = (e: React.PointerEvent, handle: (typeof HANDLES)[number]) => {
    // The side opposite the handle stays in place
    boxRef.current?.style.setProperty("--anchor-x", handle.x > 0 ? "0" : "1");
    boxRef.current?.style.setProperty("--anchor-y", handle.y > 0 ? "0" : "1");
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setPulling(true);
  };

  const pull = (e: React.PointerEvent, handle: (typeof HANDLES)[number]) => {
    const box = boxRef.current;
    if (!pulling || !box) return;
    stretch(
      resist(((e.clientX - start.current.x) * handle.x) / box.offsetWidth),
      resist(((e.clientY - start.current.y) * handle.y) / box.offsetHeight)
    );
  };

  const release = () => {
    setPulling(false);
    stretch(1, 1);
  };

  const transition = pulling
    ? "transition-none"
    : "duration-700 ease-[linear(0,0.9_14%,1.28_25%,0.88_42%,1.06_58%,0.98_75%,1)] motion-reduce:transition-none";

  return (
    <span ref={boxRef} className="relative inline-block px-[0.12em] pb-[0.06em]">
      <span
        className={cn(
          "inline-block origin-[calc(var(--anchor-x,0)*100%)_calc(var(--anchor-y,0)*100%)] [scale:var(--sx,1)_var(--sy,1)] text-highlight",
          !pulling && "transition-[scale]",
          transition
        )}
      >
        {children}
      </span>
      <span
        aria-hidden
        className={cn(
          "absolute [inset:calc((1-var(--sy,1))*var(--anchor-y,0)*100%)_calc((1-var(--sx,1))*(1-var(--anchor-x,0))*100%)_calc((1-var(--sy,1))*(1-var(--anchor-y,0))*100%)_calc((1-var(--sx,1))*var(--anchor-x,0)*100%)] border-2 border-primary/60",
          !pulling && "transition-[inset]",
          transition
        )}
      >
        {HANDLES.map((handle) => (
          <span
            key={handle.className}
            onMouseDown={(e) => e.preventDefault()}
            onPointerDown={(e) => grab(e, handle)}
            onPointerMove={(e) => pull(e, handle)}
            onPointerUp={release}
            onPointerCancel={release}
            className={cn(
              "absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 touch-none border-2 border-primary bg-background select-none before:absolute before:-inset-3 max-md:h-2.5 max-md:w-2.5",
              handle.className
            )}
          />
        ))}
        <span className="font-mono-brand absolute top-full left-1/2 mt-4 -translate-x-1/2 rounded bg-primary px-2 py-1 text-[0.75rem] leading-none font-medium tracking-normal whitespace-nowrap text-primary-foreground select-none">
          {pulling ? "please don't" : "100%"}
        </span>
      </span>
    </span>
  );
};

export default StretchyWord;
