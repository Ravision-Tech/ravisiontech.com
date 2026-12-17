"use client";

import { useRef } from "react";

import { easeVars, jumpVars } from "@/lib/helpers/ease-vars";
import { cn } from "@/lib/utils";
import Button, { type ButtonProps } from "./button";

type LensButtonProps = ButtonProps & {
  /** Function name shown inside the lens. Omit to disable the lens. */
  code?: string;
};

const getPosition = (lens: HTMLElement, e: React.PointerEvent<HTMLElement>) => {
  const rect = lens.getBoundingClientRect();
  return { "--x": e.clientX - rect.left, "--y": e.clientY - rect.top };
};

const LensButton = ({ code, className, children, ...props }: LensButtonProps) => {
  const lensRef = useRef<HTMLSpanElement>(null);

  // Opens at the cursor instead of sliding in from its last position
  const enterLens = (e: React.PointerEvent<HTMLElement>) => {
    const lens = lensRef.current;
    if (lens) jumpVars(lens, getPosition(lens, e));
  };

  const moveLens = (e: React.PointerEvent<HTMLElement>) => {
    const lens = lensRef.current;
    if (lens) easeVars(lens, getPosition(lens, e), { speed: 20 });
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
          className="font-mono-brand pointer-events-none absolute inset-0 flex items-center justify-center rounded-[inherit] bg-[#090c0c] font-medium whitespace-pre text-[#f5f5f5] ring-1 ring-brand transition-[--lens-r] duration-300 ease-out [clip-path:circle(calc(var(--lens-r))_at_var(--x,50%)_var(--y,50%))] ring-inset group-hover:[--lens-r:40px] group-focus-visible:[--lens-r:150%] group-active:[--lens-r:150%] motion-reduce:transition-none"
        >
          <span className="text-brand">{code}</span>();
        </span>
      )}
    </Button>
  );
};

export default LensButton;
