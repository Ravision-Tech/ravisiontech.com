"use client";

import { ComponentProps } from "react";

interface PullProps extends ComponentProps<"div"> {
  /** The furthest the child moves towards the mouse, in pixels */
  distance: number;
}

const release = (e: React.PointerEvent<HTMLDivElement>) => {
  e.currentTarget.style.setProperty("--pull-x", "0px");
  e.currentTarget.style.setProperty("--pull-y", "0px");
};

/**
 * Pulls its child slightly towards the mouse while hovered. This wrapper stays put and only sets
 * `--pull-x` and `--pull-y`, so the movement can't feed back into itself. The child applies them with
 * `translate` and brings its own transition.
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
