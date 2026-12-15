"use client";

import { useId, useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import type { CategorySectionItem, CommandDoc } from "@/types/schema";
import { CommandAnatomy } from "@/components/anatomy/CommandAnatomy";
import { renderBidiText } from "@/components/ui/Latin";
import { cn } from "@/lib/utils";

export interface CommandRowProps {
  item: CategorySectionItem;
  isOpen: boolean;
  onToggle: () => void;
  commands: CommandDoc[];
  onTryInTerminal: (cmd: string) => void;
}

export function CommandRow({
  item,
  isOpen,
  onToggle,
  commands,
  onTryInTerminal,
}: CommandRowProps) {
  const panelId = useId();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(item.command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = item.command;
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
    <div className={cn("transition-colors duration-150", isOpen && "bg-canvas-alt/40")}>
      <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        {/* Start (Right in RTL): Persian title — click to expand */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="focus-ring-geist flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md py-0.5 text-start text-sm font-medium text-fg transition-colors duration-150"
        >
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-4 w-4 shrink-0 text-fg-muted transition-transform duration-200",
              isOpen && "rotate-180 text-fg"
            )}
            strokeWidth={1.75}
          />
          <span className="leading-[1.6]">{renderBidiText(item.titleFa)}</span>
        </button>

        {/* End (Left in RTL): Clean LTR command + quiet copy icon */}
        <div
          dir="ltr"
          style={{ unicodeBidi: "isolate" }}
          className="flex max-w-full shrink-0 items-center justify-end gap-1.5 sm:max-w-[52%]"
        >
          <code className="max-w-full overflow-x-auto whitespace-nowrap rounded-md border border-hairline bg-canvas-alt px-2.5 py-1 font-mono text-xs leading-5 text-fg">
            <span aria-hidden="true" className="me-1.5 select-none text-fg-muted">
              $
            </span>
            {item.command}
          </code>

          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "دستور کپی شد" : "کپی دستور"}
            title={copied ? "کپی شد" : "کپی"}
            className={cn(
              "focus-ring-geist inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-hairline bg-surface text-fg-muted transition-colors duration-150 hover:border-hairline-strong hover:text-fg",
              copied && "border-brand-border text-brand"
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

      {/* Smooth Accordion */}
      <div
        id={panelId}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-3 border-t border-hairline bg-canvas-alt/60 px-4 py-4">
            <p className="max-w-[65ch] text-sm leading-[1.85] text-fg-secondary">
              {renderBidiText(item.explanationFa)}
            </p>
            {isOpen && (
              <CommandAnatomy
                tokens={item.tokens}
                command={item.command}
                commands={commands}
                onTryInTerminal={onTryInTerminal}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
