import { LockIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface BrowserBarProps {
  address: string;
  addressClassName?: string;
  children?: React.ReactNode;
}

const BrowserBar = ({ address, addressClassName, children }: BrowserBarProps) => {
  return (
    <div className="flex h-9 items-center gap-2 rounded-t-[10px] border-b border-border-subtle px-3.5">
      <div className="flex shrink-0 gap-1.5">
        <div className="h-2.5 w-2.5 rounded-full bg-[var(--dot-red)]" />
        <div className="h-2.5 w-2.5 rounded-full bg-[var(--dot-yellow)]" />
        <div className="h-2.5 w-2.5 rounded-full bg-[var(--dot-green)]" />
      </div>
      <div
        className={cn(
          "mx-2 flex h-5 min-w-0 flex-1 items-center gap-1.5 rounded border border-border-muted bg-surface-elevated px-2.5 text-muted-foreground",
          addressClassName
        )}
      >
        <LockIcon className="h-2 w-2 shrink-0 opacity-80" />
        <span className="truncate font-mono text-[9px] select-none">{address}</span>
        {children}
      </div>
    </div>
  );
};

export default BrowserBar;
