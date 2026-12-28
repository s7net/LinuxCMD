"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { ScenarioDoc } from "@/types/schema";
import { LearnRoadmap } from "@/components/learn/LearnRoadmap";
import { TerminalQuiz } from "@/components/learn/TerminalQuiz";
import { GitHubSyncNudge } from "@/components/layout/GitHubSyncNudge";
import { useProgressStore } from "@/store/useProgressStore";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface LearnListClientProps {
  scenarios: ScenarioDoc[];
}

export function LearnListClient({ scenarios }: LearnListClientProps) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"roadmap" | "quiz">("roadmap");
  const [query, setQuery] = useState("");
  const completedSteps = useProgressStore((s) => s.completedSteps);
  const completedScenarios = useProgressStore((s) => s.completedScenarios);
  const lastVisitedScenarioId = useProgressStore(
    (s) => s.lastVisitedScenarioId
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const doneCount = mounted
    ? scenarios.filter((s) => completedScenarios.includes(s.id)).length
    : 0;
  const totalCount = scenarios.length;

  const filteredScenarios = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scenarios;
    return scenarios.filter(
      (s) =>
        s.titleFa.toLowerCase().includes(q) ||
        s.descriptionFa.toLowerCase().includes(q) ||
        s.taughtCommands.some((cmd) => cmd.toLowerCase().includes(q))
    );
  }, [scenarios, query]);

  return (
    <div className="space-y-8">
      {/* Minimal Header + Tabs on a single calm baseline */}
      <div className="flex flex-col gap-5 border-b border-hairline pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl font-black tracking-tight text-fg sm:text-[28px]">
              مسیر یادگیری
            </h1>
            <span className="text-xs font-medium text-fg-muted tabular-nums">
              {toFarsiDigits(doneCount)} از {toFarsiDigits(totalCount)}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-hairline">
            <div className="h-full bg-emerald-500" style={{width: (100 * doneCount / Math.max(totalCount, 1)) + "%"}} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Minimal 2-Tab Switcher */}
          <div
            role="tablist"
            aria-label="انتخاب بخش آموزش"
            className="inline-flex items-center gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "roadmap"}
              onClick={() => setActiveTab("roadmap")}
              className={cn(
                "focus-ring-geist h-10 cursor-pointer rounded-xl px-3 text-xs transition-colors duration-150",
                activeTab === "roadmap"
                  ? "bg-fg font-semibold text-canvas"
                  : "text-fg-secondary hover:text-fg"
              )}
            >
              درس‌ها
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "quiz"}
              onClick={() => setActiveTab("quiz")}
              className={cn(
                "focus-ring-geist h-10 cursor-pointer rounded-xl px-3 text-xs transition-colors duration-150",
                activeTab === "quiz"
                  ? "bg-fg font-semibold text-canvas"
                  : "text-fg-secondary hover:text-fg"
              )}
            >
              آزمون ترمینال
            </button>
          </div>

          {/* Quiet Inline Search (only on Roadmap) */}
          {activeTab === "roadmap" && (
            <div className="relative w-full sm:w-52">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-fg-muted"
                strokeWidth={1.75}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی دستور..."
                aria-label="جستجوی مرحله یا دستور"
                className="focus-ring-geist h-10 w-full rounded-xl border border-hairline bg-transparent ps-8 pe-7 text-xs text-fg placeholder:text-fg-muted focus:border-fg"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="پاک کردن جستجو"
                  className="focus-ring-geist absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 text-fg-muted hover:text-fg"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>



      <div hidden={activeTab !== "quiz"}>
        <div key="tab-quiz" className="animate-panel-switch mx-auto max-w-3xl">
          <TerminalQuiz />
        </div>
      </div>
      <div hidden={activeTab !== "roadmap"}>
      {filteredScenarios.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-fg-secondary">
            مرحله‌ای با عبارت «{query}» پیدا نشد.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="focus-ring-geist mt-3 cursor-pointer text-xs font-semibold text-fg underline underline-offset-4"
          >
            نمایش کل درس‌ها
          </button>
        </div>
      ) : (
        <div key="tab-roadmap" className="animate-panel-switch">
          <LearnRoadmap
            scenarios={filteredScenarios}
            completedScenarios={completedScenarios}
            completedSteps={completedSteps}
            lastVisitedScenarioId={lastVisitedScenarioId}
            mounted={mounted}
            searching={Boolean(query.trim())}
          />
          <div className="mt-8"><GitHubSyncNudge compact /></div>
        </div>
      )}
      </div>
    </div>
  );
}
