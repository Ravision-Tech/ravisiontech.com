import Image from "next/image";

import { Branding } from "@/lib/branding";
import { cn } from "@/lib/utils";

const GAPS = [
  "top-0 left-1/2 h-1/3 border-l",
  "bottom-0 left-1/2 h-1/3 border-l",
  "top-1/2 left-0 w-[29.85%] border-t",
  "top-1/2 right-0 w-[29.85%] border-t",
];

/** The logomark with its clear space drawn to scale: one logomark height, x, on every side */
const ClearSpace = () => {
  const { svg, alt } = Branding.BrandAssets.logomarks.logomark;
  return (
    <div className="flex items-center justify-center rounded-2xl border border-border-strong bg-card p-10 max-md:p-6">
      {/* The logomark is 343 by 254, so with its height added on every side the area is 851 by 762 */}
      <div className="relative aspect-[851/762] w-full max-w-[420px] border border-dashed border-border-bolder">
        <div className="absolute top-1/3 left-[29.85%] h-1/3 w-[40.3%] outline outline-highlight outline-dashed">
          <Image src={svg} alt={alt} fill unoptimized draggable={false} className="select-none" />
        </div>
        {GAPS.map((gap) => (
          <span
            key={gap}
            aria-hidden
            className={cn("absolute flex items-center justify-center border-primary/50", gap)}
          >
            <span className="font-mono-brand absolute bg-card px-1.5 text-[0.85rem] leading-none text-highlight">
              x
            </span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default ClearSpace;
