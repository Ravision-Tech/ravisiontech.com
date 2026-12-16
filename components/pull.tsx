"use client";

import { ComponentProps } from "react";

interface PullProps extends ComponentProps<"div"> {
  /** Maximum movement in pixels */
  distance: number;
}

const release = (e: React.PointerEvent<HTMLDivElement>) => {
  e.currentTarget.style.setProperty("--pull-x", "0px");
  e.currentTarget.style.setProperty("--pull-y", "0px");
};

/**
 * Pulls its child towards the mouse while hovered. Only sets `--pull-x` and `--pull-y`; the child applies them
 * with `translate`. The wrapper itself must not move, or the pull would feed back into its own measurements.
 */
const Pull = ({ distance, ...props }: PullProps) => {
  const pull = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const toward = (position: number) => `${(Math.max(-1, Math.min(1, position * 2 - 1)) * distance).toFixed(1)}px`;
    e.currentTarget.style.setProperty("--pull-x", toward((e.clientX - rect.left) / rect.width));
    e.currentTarget.style.setProperty("--pull-y", toward((e.clientY - rect.top) / rect.height));
  };

  return <div {...props} onPointerMove={pull} onPointerLeave={release} />;
};

export default Pull;
