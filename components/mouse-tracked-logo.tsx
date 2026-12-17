"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

import { lookToward } from "@/lib/helpers/look-toward";
import { cn } from "@/lib/utils";

const SPEED = 7.5;

interface MouseTrackedLogoProps {
  className?: string;
}

const MouseTrackedLogo = ({ className }: MouseTrackedLogoProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const eyeRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;
    let last = 0;

    const step = (now: number) => {
      const progress = 1 - Math.exp((-SPEED * Math.min(Math.max(now - last, 0), 50)) / 1000);
      last = now;
      const dx = target.x - current.x;
      const dy = target.y - current.y;
      current.x += dx * progress;
      current.y += dy * progress;
      if (eyeRef.current) eyeRef.current.style.transform = `translate(${current.x}px, ${current.y}px)`;
      frame = Math.hypot(dx, dy) > 0.01 ? requestAnimationFrame(step) : 0;
    };

    const look = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container?.offsetWidth) return;
      Object.assign(target, lookToward(container.getBoundingClientRect(), e.clientX, e.clientY));
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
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
