"use client";

import Image from "next/image";

import type { BrandAsset } from "@/lib/branding";
import { easeVars } from "@/lib/helpers/ease-vars";

interface LogoPreviewProps {
  white: BrandAsset;
  black: BrandAsset;
}

// `--light` is where the light half starts, in cqw so it scales with the preview
const CENTER = 50;

const lightTo = (element: HTMLElement, position: number) =>
  easeVars(element, { "--light": position }, { speed: 14, unit: "cqw" });

const moveLight = (e: React.PointerEvent<HTMLDivElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  lightTo(e.currentTarget, ((e.clientX - rect.left) / rect.width) * 100);
};

const resetLight = (e: React.PointerEvent<HTMLDivElement>) => lightTo(e.currentTarget, CENTER);

const Logo = ({ asset }: { asset: BrandAsset }) => (
  <Image
    src={asset.svg}
    alt={asset.alt}
    width={0}
    height={0}
    unoptimized
    draggable={false}
    className="h-auto w-[68%] select-none"
  />
);

/** Shows a logo half in the dark and half in the light. The edge between them follows the pointer. */
const LogoPreview = ({ white, black }: LogoPreviewProps) => {
  return (
    <div
      onPointerDown={moveLight}
      onPointerMove={moveLight}
      onPointerLeave={resetLight}
      className="@container relative aspect-[2/1] touch-pan-y overflow-hidden rounded-2xl border border-border-strong"
      style={{ "--light": `${CENTER}cqw` } as React.CSSProperties}
    >
      <div className="absolute inset-0 flex items-center justify-center bg-[#131313]">
        <Logo asset={white} />
      </div>
      {/* A slanted window slides across while its content moves the opposite way to stay in place. Safari redraws the
          logo on every frame if this is done with clip-path. */}
      <div className="absolute inset-y-0 left-0 w-[110cqw] [translate:var(--light)] [transform:skewX(-11.31deg)] overflow-hidden will-change-transform">
        <div className="absolute inset-y-0 left-0 flex w-[100cqw] [translate:calc(var(--light)*-1)] [transform:skewX(11.31deg)] items-center justify-center bg-white will-change-transform">
          <Logo asset={black} />
        </div>
      </div>
    </div>
  );
};

export default LogoPreview;
