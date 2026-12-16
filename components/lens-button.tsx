"use client";

import { useRef } from "react";
import { ArrowRightIcon } from "lucide-react";

import Button from "./button";

/*
 * Hovering opens a lens that follows the cursor and shows the code behind the button.
 * Pressing it, or focusing it with the keyboard, opens the lens all the way.
 */
const LensButton = () => {
  const codeRef = useRef<HTMLSpanElement>(null);

  const moveLens = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const code = codeRef.current;
    if (!code) return;
    const rect = code.getBoundingClientRect();
    code.style.setProperty("--x", `${e.clientX - rect.left}px`);
    code.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  // Place the closed lens under the cursor first, so it opens there instead of sliding in from its last spot
  const enterLens = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const code = codeRef.current;
    if (!code) return;
    code.style.transition = "none";
    code.style.clipPath = "circle(0px at var(--x) var(--y))";
    moveLens(e);
    void code.offsetWidth;
    code.style.transition = "";
    code.style.clipPath = "";
  };

  return (
    <Button
      href="#contact"
      onPointerEnter={enterLens}
      onPointerMove={moveLens}
      className="group relative overflow-hidden hover:bg-primary"
    >
      Get in Touch
      <ArrowRightIcon className="h-4 w-4" />
      <span
        ref={codeRef}
        aria-hidden
        className="font-mono-brand pointer-events-none absolute inset-0 flex items-center justify-center rounded-[inherit] bg-[#090c0c] font-medium whitespace-pre text-[#f5f5f5] ring-1 ring-brand transition-[clip-path] duration-300 ease-out [--r:0px] [clip-path:circle(var(--r)_at_var(--x,50%)_var(--y,50%))] ring-inset group-hover:[--r:40px] group-focus-visible:[--r:260px] group-active:[--r:260px] motion-reduce:transition-none"
      >
        <span className="text-brand">getInTouch</span>();
      </span>
    </Button>
  );
};

export default LensButton;
