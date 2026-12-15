"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Keyboard } from "lucide-react";
import type { CommandDoc, TipDoc } from "@/types/schema";
import { CommandAnatomy } from "@/components/anatomy/CommandAnatomy";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface TipsExplorerProps {
  tips: TipDoc[];
  commands: CommandDoc[];
}

export function TipsExplorer({ tips, commands }: TipsExplorerProps) {
  const router = useRouter();
  const [selectedCat, setSelectedCat] = useState<string>("all");

  const categories = useMemo(() => {
    return Array.from(new Set(tips.map((t) => t.categoryFa)));
  }, [tips]);

  const filtered = useMemo(() => {
    if (selectedCat === "all") return tips;
    return tips.filter((t) => t.categoryFa === selectedCat);
  }, [selectedCat, tips]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat("all")}
          className={cn(
            "h-9 cursor-pointer rounded-[8px] border px-3.5 text-xs font-medium transition-colors duration-150",
            selectedCat === "all"
              ? "border-hairline bg-raised text-fg"
              : "border-transparent text-fg-secondary hover:bg-raised/60 hover:text-fg"
          )}
        >
          همه نکات ({toFarsiDigits(tips.length)})
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={cn(
              "h-9 cursor-pointer rounded-[8px] border px-3.5 text-xs font-medium transition-colors duration-150",
              selectedCat === cat
                ? "border-hairline bg-raised text-fg"
                : "border-transparent text-fg-secondary hover:bg-raised/60 hover:text-fg"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tips Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((tip) => (
          <article
            key={tip.id}
            id={tip.id}
            className="flex flex-col justify-between gap-4 rounded-[12px] border border-hairline bg-surface p-5"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-fg-muted">{tip.categoryFa}</span>
                {tip.keyboardShortcut && (
                  <span className="inline-flex items-center gap-1.5">
                    <Keyboard
                      className="h-4 w-4 text-fg-muted"
                      strokeWidth={1.5}
                    />
                    <kbd dir="ltr" className="keycap text-fg">
                      {tip.keyboardShortcut}
                    </kbd>
                  </span>
                )}
              </div>

              <h2 className="text-base font-semibold leading-[1.5] text-fg">
                {renderBidiText(tip.titleFa)}
              </h2>

              <p className="text-sm leading-[1.85] text-fg-secondary">
                {renderBidiText(tip.descriptionFa)}
              </p>
            </div>

            {tip.codeSnippet && (
              <CommandAnatomy
                tokens={tip.tokens}
                command={tip.codeSnippet}
                commands={commands}
                onTryInTerminal={(cmd) =>
                  router.push(`/playground?cmd=${encodeURIComponent(cmd)}`)
                }
              />
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
