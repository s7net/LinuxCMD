"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import type { CategoryDoc, Difficulty } from "@/types/schema";
import { getCategoryIcon } from "@/lib/icon-map";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface BasicsExplorerProps {
  categories: CategoryDoc[];
}

type DifficultyFilter = "all" | Difficulty;

const DIFFICULTY_TABS: { value: DifficultyFilter; labelFa: string }[] = [
  { value: "all", labelFa: "همه" },
  { value: "beginner", labelFa: "مبتدی" },
  { value: "intermediate", labelFa: "متوسط" },
  { value: "advanced", labelFa: "پیشرفته" },
];

export function BasicsExplorer({ categories }: BasicsExplorerProps) {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((cat) => {
      if (difficulty !== "all" && cat.difficulty !== difficulty) {
        return false;
      }
      if (q.length === 0) return true;
      return (
        cat.titleFa.toLowerCase().includes(q) ||
        cat.titleEn.toLowerCase().includes(q) ||
        cat.summaryFa.toLowerCase().includes(q)
      );
    });
  }, [categories, difficulty, query]);

  return (
    <div className="space-y-6">
      {/* Search + Sharp Difficulty Filter Strip */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-fg-muted"
            strokeWidth={1.6}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در ۳۰ موضوع..."
            className="focus-ring-geist h-9 w-full rounded-[2px] border border-hairline bg-surface ps-9 pe-3 text-sm text-fg placeholder:text-fg-muted"
          />
        </div>

        <div
          role="tablist"
          aria-label="فیلتر سطح دشواری"
          className="inline-flex w-fit items-center gap-1 border border-hairline bg-canvas-alt p-1"
        >
          {DIFFICULTY_TABS.map((tab) => {
            const active = difficulty === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDifficulty(tab.value)}
                className={cn(
                  "focus-ring-geist h-7 cursor-pointer rounded-[2px] px-3 text-xs transition-colors duration-150",
                  active
                    ? "bg-fg font-semibold text-canvas"
                    : "font-medium text-fg-secondary hover:text-fg"
                )}
              >
                {tab.labelFa}
              </button>
            );
          })}
        </div>
      </div>

      {/* Seamless Architectural Hairline Grid with Inverted Hover Spotlight */}
      {filtered.length === 0 ? (
        <div className="border border-hairline bg-surface p-12 text-center text-sm text-fg-muted">
          موضوعی با این فیلتر یا جستجو پیدا نشد
        </div>
      ) : (
        <div className="grid grid-cols-1 border-t border-s border-hairline bg-surface sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cat) => {
            const Icon = getCategoryIcon(cat.icon, cat.slug);
            const totalItems = cat.sections.reduce(
              (sum, sec) => sum + sec.items.length,
              0
            );
            const num = String(cat.order).padStart(2, "0");

            return (
              <Link
                key={cat.slug}
                href={`/basics/${cat.slug}`}
                className="group focus-ring-geist flex flex-col justify-between gap-5 border-e border-b border-hairline bg-surface p-6 transition-colors duration-150 ease-out hover:bg-fg"
              >
                {/* Top Row: Index Number + English Label */}
                <div className="flex items-center justify-between gap-3">
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] font-semibold tabular-nums text-fg-muted transition-colors duration-150 group-hover:text-canvas/60"
                  >
                    {num}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] text-fg-muted transition-colors duration-150 group-hover:text-canvas/70"
                  >
                    {cat.titleEn}
                  </span>
                </div>

                {/* Middle: Solid Filled Icon on RIGHT (RTL Start) + Persian Title & Summary */}
                <div className="flex items-start gap-3.5 text-start">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-fg text-canvas transition-all duration-150 group-hover:scale-105 group-hover:bg-canvas group-hover:text-fg">
                    <Icon
                      className="h-[18px] w-[18px]"
                      strokeWidth={2}
                      fill="currentColor"
                      fillOpacity={0.22}
                    />
                  </span>

                  <div className="min-w-0 flex-1 space-y-1">
                    <h2 className="text-[15px] font-bold leading-[1.45] text-fg transition-colors duration-150 group-hover:text-canvas">
                      {renderBidiText(cat.titleFa)}
                    </h2>
                    <p className="line-clamp-1 text-xs leading-[1.8] text-fg-secondary transition-colors duration-150 group-hover:text-canvas/75">
                      {renderBidiText(cat.summaryFa)}
                    </p>
                  </div>
                </div>

                {/* Footer Row: Command Count + Sliding Arrow */}
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="tabular-nums text-fg-muted transition-colors duration-150 group-hover:text-canvas/70">
                    {toFarsiDigits(totalItems)} دستور
                  </span>
                  <ArrowLeft
                    className="h-3.5 w-3.5 text-fg-muted transition-all duration-150 group-hover:-translate-x-1 group-hover:text-canvas"
                    strokeWidth={1.75}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
