"use client";

import { useRef } from "react";

import { cn } from "@/lib/utils";
import Button, { type ButtonProps } from "./button";

type LensButtonProps = ButtonProps & {
  /** Function name shown inside the lens. Leave it out to turn the lens off, e.g. while loading. */
  code?: string;
};

/*
 * Hovering opens a lens that follows the cursor and shows the code behind the button.
 * Pressing it, or focusing it with the keyboard, opens the lens all the way.
 */
const LensButton = ({ code, className, children, ...props }: LensButtonProps) => {
  const lensRef = useRef<HTMLSpanElement>(null);

  const moveLens = (e: React.PointerEvent<HTMLElement>) => {
    const lens = lensRef.current;
    if (!lens) return;
    const rect = lens.getBoundingClientRect();
    lens.style.setProperty("--x", `${e.clientX - rect.left}px`);
    lens.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  // Place the closed lens under the cursor first, so it opens there instead of sliding in from its last spot
  const enterLens = (e: React.PointerEvent<HTMLElement>) => {
    const lens = lensRef.current;
    if (!lens) return;
    lens.style.transition = "none";
    lens.style.clipPath = "circle(0px at var(--x) var(--y))";
    moveLens(e);
    void lens.offsetWidth;
    lens.style.transition = "";
    lens.style.clipPath = "";
  };

  return (
    <Button
      {...props}
      onPointerEnter={enterLens}
      onPointerMove={moveLens}
      className={cn("group relative overflow-hidden hover:bg-primary", className)}
    >
      {children}
      {code && (
        <span
          ref={lensRef}
          aria-hidden
          className="font-mono-brand pointer-events-none absolute inset-0 flex items-center justify-center rounded-[inherit] bg-[#090c0c] font-medium whitespace-pre text-[#f5f5f5] ring-1 ring-brand transition-[clip-path] duration-300 ease-out [--r:0px] [clip-path:circle(var(--r)_at_var(--x,50%)_var(--y,50%))] ring-inset group-hover:[--r:40px] group-focus-visible:[--r:150%] group-active:[--r:150%] motion-reduce:transition-none"
        >
          <span className="text-brand">{code}</span>();
        </span>
      )}
    </Button>
  );
};

export default LensButton;
