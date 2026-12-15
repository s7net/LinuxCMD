"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Play } from "lucide-react";
import type { CommandDoc, CommandToken } from "@/types/schema";
import { explainCommand } from "@/lib/parser/explain";
import { isCommandRunnableInVfs } from "@/lib/vfs/commands";
import { TokenBadge } from "@/components/anatomy/TokenBadge";
import { TokenDetailCard } from "@/components/anatomy/TokenDetailCard";
import { cn } from "@/lib/utils";

export interface CommandAnatomyProps {
  tokens?: CommandToken[];
  command?: string;
  commands?: CommandDoc[];
  onTryInTerminal?: (cmd: string) => void;
  defaultExpanded?: boolean;
  className?: string;
}

export function CommandAnatomy({
  tokens: providedTokens,
  command,
  commands,
  onTryInTerminal,
  defaultExpanded = false,
  className,
}: CommandAnatomyProps) {
  const resolvedTokens = useMemo<CommandToken[]>(() => {
    if (providedTokens && providedTokens.length > 0) {
      return providedTokens;
    }
    if (command && command.trim().length > 0) {
      return explainCommand(command, commands);
    }
    return [];
  }, [providedTokens, command, commands]);

  const rawCommandText = useMemo(() => {
    if (command && command.trim().length > 0) {
      return command.trim();
    }
    return resolvedTokens.map((t) => t.part).join(" ");
  }, [command, resolvedTokens]);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [expandedAll, setExpandedAll] = useState<boolean>(defaultExpanded);
  const [copied, setCopied] = useState<boolean>(false);

  if (resolvedTokens.length === 0) {
    return null;
  }

  const safeActiveIndex =
    activeIndex >= 0 && activeIndex < resolvedTokens.length ? activeIndex : 0;
  const activeToken = resolvedTokens[safeActiveIndex];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(rawCommandText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = rawCommandText;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-hairline bg-surface",
        className
      )}
    >
      {/* Inline Syntax-Highlighted Interactive Command Strip */}
      <div
        dir="ltr"
        style={{ unicodeBidi: "isolate" }}
        className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-canvas-alt/70 px-3.5 py-2.5"
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1 overflow-x-auto">
          <span
            aria-hidden="true"
            className="me-1 select-none font-mono text-xs text-fg-muted"
          >
            $
          </span>
          {resolvedTokens.map((token, idx) => (
            <TokenBadge
              key={`${token.part}-${idx}`}
              token={token}
              index={idx}
              isActive={!expandedAll && safeActiveIndex === idx}
              onActivate={(i) => setActiveIndex(i)}
              onSelect={(i) => {
                setActiveIndex(i);
                if (expandedAll) {
                  setExpandedAll(false);
                }
              }}
            />
          ))}
        </div>

        <div dir="rtl" className="flex shrink-0 items-center gap-1">
          {onTryInTerminal && isCommandRunnableInVfs(rawCommandText) && (
            <button
              type="button"
              onClick={() => onTryInTerminal(rawCommandText)}
              className="focus-ring-geist inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg"
            >
              <Play className="h-3 w-3 shrink-0 fill-current" />
              <span>تست در ترمینال</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "دستور کپی شد" : "کپی دستور"}
            title={copied ? "کپی شد" : "کپی"}
            className={cn(
              "focus-ring-geist inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-fg-muted transition-colors duration-150 hover:bg-raised hover:text-fg",
              copied && "text-brand"
            )}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Calm Persian Explanation */}
      <div className="space-y-3.5 px-4 py-3.5">
        {expandedAll ? (
          <div className="space-y-3">
            {resolvedTokens.map((token, idx) => (
              <TokenDetailCard
                key={`${token.part}-detail-${idx}`}
                token={token}
                index={idx}
                compact
              />
            ))}
          </div>
        ) : (
          activeToken && <TokenDetailCard token={activeToken} />
        )}

        {resolvedTokens.length > 1 && (
          <div className="flex items-center justify-between border-t border-hairline/70 pt-2.5">
            <span className="text-xs text-fg-muted">
              روی هر بخش دستور کلیک یا هاور کنید
            </span>
            <button
              type="button"
              onClick={() => setExpandedAll((prev) => !prev)}
              className="focus-ring-geist inline-flex cursor-pointer items-center gap-1 rounded px-1 py-0.5 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:text-fg"
            >
              <span>{expandedAll ? "نمای ساده" : "نمایش همه بخش‌ها"}</span>
              {expandedAll ? (
                <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
