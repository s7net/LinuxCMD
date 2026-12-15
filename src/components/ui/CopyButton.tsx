"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  compact?: boolean;
}

export function CopyButton({
  text,
  label = "کپی",
  copiedLabel = "کپی شد",
  className,
  compact = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? copiedLabel : label}
      className={cn(
        "focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-hairline bg-surface px-2.5 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:border-hairline-strong hover:bg-raised hover:text-fg",
        copied && "text-geist-green",
        className
      )}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          {!compact && <span>{copiedLabel}</span>}
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
          {!compact && <span>{label}</span>}
        </>
      )}
    </button>
  );
}
