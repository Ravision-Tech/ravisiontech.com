"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";

import { Branding } from "@/lib/branding";

const CopyEmail = () => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(Branding.Email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${Branding.Email}`;
    }
  };

  return (
    <div className="font-mono-brand flex items-center gap-2 text-[0.85rem] text-muted-foreground">
      <span className="text-dim">or email</span>
      <a
        href={`mailto:${Branding.Email}`}
        className="text-foreground underline decoration-border-bolder underline-offset-4 transition-colors duration-200 hover:decoration-primary"
      >
        {Branding.Email}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Email address copied" : "Copy email address"}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-dim transition-colors duration-200 hover:bg-surface-elevated hover:text-highlight"
      >
        {copied ? <CheckIcon className="h-4 w-4 text-highlight" /> : <CopyIcon className="h-4 w-4" />}
      </button>
    </div>
  );
};

export default CopyEmail;
