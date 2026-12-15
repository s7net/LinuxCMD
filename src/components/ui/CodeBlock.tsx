"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  command: string;
  showPrompt?: boolean;
  className?: string;
}

/**
 * High-contrast dark code block (works crisply in both light and dark themes)
 * with explicit LTR direction, non-selectable `$` prompt, internal horizontal scroll,
 * and an embedded Copy button with smooth confirmation feedback.
 */
export function CodeBlock({
  command,
  showPrompt = true,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = command;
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
    <div
      dir="ltr"
      style={{ unicodeBidi: "isolate" }}
      className={cn(
        "group relative flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-left text-zinc-100",
        className
      )}
    >
      <div className="min-w-0 flex-1 overflow-x-auto py-0.5">
        <code className="whitespace-nowrap font-mono text-[13.5px] leading-6 text-zinc-100">
          {showPrompt && (
            <span
              aria-hidden="true"
              className="me-2 select-none text-zinc-500"
            >
              $
            </span>
          )}
          {command}
        </code>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        dir="rtl"
        aria-label={copied ? "دستور کپی شد" : "کپی دستور"}
        className={cn(
          "focus-ring-geist inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-all duration-150",
          copied
            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
            : "border-zinc-700/80 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800 hover:text-white"
        )}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>کپی شد</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span className="hidden sm:inline">کپی</span>
          </>
        )}
      </button>
    </div>
  );
}
