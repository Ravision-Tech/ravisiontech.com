import Image from "next/image";
import { CheckIcon, XIcon } from "lucide-react";

import { Branding } from "@/lib/branding";
import { cn } from "@/lib/utils";

const { logomarks, wordmarks, combinationmarks } = Branding.BrandAssets;

// Each logo is only wrong until its tile is hovered or focused, then it goes back to normal
const MISUSES = [
  {
    rule: "Don't stretch or squish it.",
    src: combinationmarks.white.svg,
    logo: "group-[:not(:hover,:focus)]:[scale:1.35_0.7]",
  },
  {
    rule: "Don't rotate it, skew it, or add effects.",
    src: wordmarks.white.svg,
    logo: "group-[:not(:hover,:focus)]:-rotate-12 group-[:not(:hover,:focus)]:skew-x-[18deg]",
  },
  {
    rule: "Don't recolor the mark or change its parts.",
    src: logomarks.logomark.svg,
    logo: "w-[34%] group-[:not(:hover,:focus)]:[filter:hue-rotate(150deg)_saturate(2.2)]",
  },
  {
    rule: "Don't put black on dark, or white on light.",
    src: wordmarks.long.black.svg,
    tile: "bg-white group-[:not(:hover,:focus)]:bg-[#131313]",
  },
  {
    rule: "Don't use a blurry copy. There's an SVG.",
    src: combinationmarks.long.white.svg,
    logo: "w-[70%] group-[:not(:hover,:focus)]:[filter:blur(2.5px)]",
  },
  {
    rule: "Don't crowd it. Leave the mark's height clear.",
    src: wordmarks.white.svg,
    logo: "w-[38%]",
    crowded: true,
  },
];

const MisuseTiles = () => {
  return (
    <ul className="grid grid-cols-3 gap-x-6 gap-y-10 max-lg:grid-cols-2 max-sm:grid-cols-1">
      {MISUSES.map(({ rule, src, logo, tile, crowded }) => (
        <li key={rule} tabIndex={0} className="group outline-none">
          <div
            className={cn(
              "relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl border border-border-strong bg-[#131313] transition-colors duration-500 group-focus-visible:border-highlight",
              tile
            )}
          >
            <Image
              src={src}
              alt=""
              width={0}
              height={0}
              unoptimized
              draggable={false}
              className={cn(
                "h-auto w-[56%] transition-[scale,rotate,transform,filter] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] select-none motion-reduce:transition-none",
                logo
              )}
            />
            {crowded &&
              [
                "top-[13%] group-[:not(:hover,:focus)]:translate-y-[130%]",
                "bottom-[13%] group-[:not(:hover,:focus)]:-translate-y-[130%]",
              ].map((position) => (
                <span
                  key={position}
                  aria-hidden
                  className={cn(
                    "absolute inset-x-[16%] flex h-[14%] flex-col justify-between transition-[translate] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
                    position
                  )}
                >
                  <span className="h-1.5 rounded-full bg-[#3a3a3a]" />
                  <span className="h-1.5 w-3/4 rounded-full bg-[#3a3a3a]" />
                </span>
              ))}
          </div>
          <p className="mt-4 flex items-start gap-2.5 text-[0.92rem] leading-[1.6] text-muted-foreground">
            <span aria-hidden className="relative mt-1 h-4 w-4 shrink-0">
              <XIcon className="absolute inset-0 h-4 w-4 text-[var(--dot-red)] transition-[scale] duration-300 group-hover:scale-0 group-focus:scale-0" />
              <CheckIcon className="absolute inset-0 h-4 w-4 scale-0 text-highlight transition-[scale] duration-300 group-hover:scale-100 group-focus:scale-100" />
            </span>
            {rule}
          </p>
        </li>
      ))}
    </ul>
  );
};

export default MisuseTiles;
