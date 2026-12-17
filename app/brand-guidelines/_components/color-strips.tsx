"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";

import { Branding } from "@/lib/branding";
import { cn } from "@/lib/utils";

/** The palette as slanted strips, like the facets of the logomark. Clicking one copies its hex code. */
const ColorStrips = () => {
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(timeout);
  }, [copied]);

  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
    } catch {
      setCopied(null);
    }
  };

  return (
    <>
      <div className="flex h-[400px] overflow-hidden rounded-2xl border border-border-strong max-md:h-auto max-md:flex-col">
        {Branding.BrandColors.map(({ name, hex, textClass }) => {
          const Icon = copied === hex ? CheckIcon : CopyIcon;
          return (
            <button
              key={hex}
              type="button"
              onClick={() => copy(hex)}
              aria-label={`Copy ${name}, ${hex}`}
              style={{ backgroundColor: hex }}
              className={cn(
                "group relative flex min-w-0 flex-1 cursor-pointer items-end outline-none first:flex-[1.5] max-md:h-24 max-md:flex-none",
                "transition-[flex-grow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:flex-[1.4] focus-visible:flex-[1.4] motion-reduce:transition-none max-lg:first:hover:flex-[1.8] lg:hover:flex-[1.9] lg:focus-visible:flex-[1.9]",
                // The outer strips reach past the frame, so their slanted edges are cut off
                "md:-skew-x-[8deg] md:first:-ml-10 md:last:-mr-10",
                textClass
              )}
            >
              <span className="flex w-full items-end justify-between gap-2 p-6 text-left md:skew-x-[8deg] group-first:md:pl-24 group-last:md:pr-9">
                <span>
                  <span className="block text-[1.05rem] font-bold tracking-[-0.01em] whitespace-nowrap">{name}</span>
                  <span className="font-mono-brand mt-1 block text-[0.8rem] opacity-80">
                    {copied === hex ? "Copied" : hex}
                  </span>
                </span>
                <Icon className="h-4 w-4 shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-70" />
              </span>
            </button>
          );
        })}
      </div>
      <span role="status" className="sr-only">
        {copied && `${copied} copied`}
      </span>
    </>
  );
};

export default ColorStrips;
