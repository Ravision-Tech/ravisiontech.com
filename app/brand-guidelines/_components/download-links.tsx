import { statSync } from "node:fs";
import { join } from "node:path";
import { DownloadIcon } from "lucide-react";

import type { BrandAsset } from "@/lib/branding";

const formatSize = (file: string) => {
  const kilobytes = statSync(join(process.cwd(), "public", file)).size / 1024;
  return kilobytes < 1000 ? `${Math.round(kilobytes)} KB` : `${(kilobytes / 1024).toFixed(1)} MB`;
};

const DownloadLinks = ({ asset, label }: { asset: BrandAsset; label: string }) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border py-3">
      <span className="text-[0.88rem] text-muted-foreground">{label}</span>
      <span className="font-mono-brand flex gap-5 text-[0.8rem]">
        {(["svg", "png"] as const).map((format) => (
          <a
            key={format}
            href={asset[format]}
            download
            aria-label={`Download ${asset.alt} as ${format.toUpperCase()}`}
            className="group flex items-center gap-1.5 py-1 text-foreground transition-colors duration-300 hover:text-primary"
          >
            <DownloadIcon className="h-3.5 w-3.5 text-dim transition-[color,rotate,scale] duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:text-primary" />
            {format.toUpperCase()}
            <span className="text-dim">{formatSize(asset[format])}</span>
          </a>
        ))}
      </span>
    </div>
  );
};

export default DownloadLinks;
