"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

// How far the eye can move, as a share of the logo's width
const EYE_REACH = 5 / 34;
// Keeps the pupil from disappearing under the eyelids
const VERTICAL_REACH = 0.6;
const SMOOTHING = 0.06;

interface MouseTrackedLogoProps {
  /** Sets the size in pixels and how it blinks, such as `h-40 w-40 animate-blink-idle` */
  className?: string;
}

const MouseTrackedLogo = ({ className }: MouseTrackedLogoProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const eyeRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;

    const step = () => {
      const dx = target.x - current.x;
      const dy = target.y - current.y;
      current.x += dx * SMOOTHING;
      current.y += dy * SMOOTHING;
      if (eyeRef.current) eyeRef.current.style.transform = `translate(${current.x}px, ${current.y}px)`;
      frame = Math.hypot(dx, dy) > 0.01 ? requestAnimationFrame(step) : 0;
    };

    const look = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container?.offsetWidth) return;
      const rect = container.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const scale = Math.min(1, (container.offsetWidth * EYE_REACH) / (Math.hypot(dx, dy) || 1));
      target.x = dx * scale;
      target.y = dy * scale * VERTICAL_REACH;
      if (!frame) frame = requestAnimationFrame(step);
    };

    window.addEventListener("pointermove", look, { passive: true });
    window.addEventListener("pointerdown", look, { passive: true });
    return () => {
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", look);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={containerRef} aria-hidden className={cn("relative h-[34px] w-[34px] shrink-0 select-none", className)}>
      <Image src="/branding/logo-icon-split/back-of-eye.svg" fill unoptimized priority alt="" draggable={false} />
      <Image
        ref={eyeRef}
        src="/branding/logo-icon-split/eye.svg"
        fill
        unoptimized
        priority
        alt=""
        className="will-change-transform"
        draggable={false}
      />
      <Image src="/branding/logo-icon-split/eyelid.svg" fill unoptimized priority alt="" draggable={false} />
    </div>
  );
};

export default MouseTrackedLogo;
