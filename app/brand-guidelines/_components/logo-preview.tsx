"use client";

import Image from "next/image";

import type { BrandAsset } from "@/lib/branding";

interface LogoPreviewProps {
  white: BrandAsset;
  black: BrandAsset;
}

const moveLight = (e: React.PointerEvent<HTMLDivElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--light", `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
};

const resetLight = (e: React.PointerEvent<HTMLDivElement>) => {
  e.currentTarget.style.removeProperty("--light");
};

/** Shows a logo half in the dark and half in the light. The edge between them follows the pointer. */
const LogoPreview = ({ white, black }: LogoPreviewProps) => {
  return (
    <div
      onPointerDown={moveLight}
      onPointerMove={moveLight}
      onPointerLeave={resetLight}
      className="relative aspect-[2/1] touch-pan-y overflow-hidden rounded-2xl border border-border-strong"
    >
      {[
        { asset: white, className: "bg-[#131313]" },
        {
          asset: black,
          className:
            "bg-white transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:polygon(calc(var(--light,50%)+5%)_0,100%_0,100%_100%,calc(var(--light,50%)-5%)_100%)] motion-reduce:transition-none",
        },
      ].map(({ asset, className }) => (
        <div key={asset.svg} className={`absolute inset-0 flex items-center justify-center ${className}`}>
          <Image
            src={asset.svg}
            alt={asset.alt}
            width={0}
            height={0}
            unoptimized
            draggable={false}
            className="h-auto w-[68%] select-none"
          />
        </div>
      ))}
    </div>
  );
};

export default LogoPreview;
