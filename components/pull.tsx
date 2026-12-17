"use client";

import { ComponentProps } from "react";

import { easeVars } from "@/lib/helpers/ease-vars";

interface PullProps extends ComponentProps<"div"> {
  /** Maximum movement in pixels */
  distance: number;
}

const pullTo = (element: HTMLElement, x: number, y: number) => {
  easeVars(element, { "--pull-x": x, "--pull-y": y }, { speed: 10 });
  easeVars(element, { "--drift-x": x, "--drift-y": y }, { speed: 5 });
};

const release = (e: React.PointerEvent<HTMLDivElement>) => pullTo(e.currentTarget, 0, 0);

/**
 * Pulls its child towards the mouse while hovered. Only sets `--pull-x` and `--pull-y`, plus `--drift-x` and
 * `--drift-y` that arrive a little later; the child applies them with `translate`. They are already eased, so the child
 * must not add a transition to them. The wrapper itself must not move, or the pull would feed back into its own
 * measurements.
 */
const Pull = ({ distance, ...props }: PullProps) => {
  const pull = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const toward = (position: number) => Math.max(-1, Math.min(1, position * 2 - 1)) * distance;
    pullTo(e.currentTarget, toward((e.clientX - rect.left) / rect.width), toward((e.clientY - rect.top) / rect.height));
  };

  return <div {...props} onPointerMove={pull} onPointerLeave={release} />;
};

export default Pull;
