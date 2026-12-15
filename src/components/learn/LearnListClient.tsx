"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Clock,
  LayoutGrid,
  Map as MapIcon,
  Search,
  X,
} from "lucide-react";
import type { Difficulty, ScenarioDoc } from "@/types/schema";
import { renderBidiText } from "@/components/ui/Latin";
import { LearnRoadmap } from "@/components/learn/LearnRoadmap";
import { TerminalQuiz } from "@/components/learn/TerminalQuiz";
import { useProgressStore } from "@/store/useProgressStore";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface LearnListClientProps {
  scenarios: ScenarioDoc[];
}

type DifficultyFilter = "all" | Difficulty;

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: "مبتدی",
  intermediate: "متوسط",
  advanced: "پیشرفته",
};

const FILTER_OPTIONS: { id: DifficultyFilter; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "beginner", label: "مبتدی" },
  { id: "intermediate", label: "متوسط" },
  { id: "advanced", label: "پیشرفته" },
];

export function LearnListClient({ scenarios }: LearnListClientProps) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"roadmap" | "grid" | "quiz">(
    "roadmap"
  );
  const [difficultyFilter, setDifficultyFilter] =
    useState<DifficultyFilter>("all");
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
  const percent =
    totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const indexedScenarios = useMemo(
    () => scenarios.map((scenario, idx) => ({ scenario, order: idx + 1 })),
    [scenarios]
  );

  const filteredScenarios = useMemo(() => {
    const q = query.trim().toLowerCase();
    return indexedScenarios.filter(({ scenario }) => {
      if (
        difficultyFilter !== "all" &&
        scenario.difficulty !== difficultyFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        scenario.titleFa.toLowerCase().includes(q) ||
        scenario.descriptionFa.toLowerCase().includes(q) ||
        scenario.taughtCommands.some((cmd) => cmd.toLowerCase().includes(q))
      );
    });
  }, [indexedScenarios, difficultyFilter, query]);

  return (
    <div className="space-y-6">
      {/* Compact Header + Progress on one row */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-black leading-[1.3] text-fg sm:text-3xl">
            شروع یادگیری تعاملی
          </h1>
          <p className="text-xs text-fg-secondary sm:text-sm">
            {toFarsiDigits(totalCount)} ماموریت عملی از ساده تا پیشرفته در
            ترمینال مرورگر
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs text-fg-secondary tabular-nums">
          <span>
            {toFarsiDigits(doneCount)} / {toFarsiDigits(totalCount)}
          </span>
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-raised">
            <div
              style={{ width: `${percent}%` }}
              className="h-full rounded-full bg-fg transition-[width] duration-300"
            />
          </div>
          <span className="font-semibold text-fg">
            {toFarsiDigits(percent)}٪
          </span>
        </div>
      </header>

      {/* ONE unified control bar: View Tabs + Difficulty + Search */}
      <div className="flex flex-col gap-3 border-y border-hairline py-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="انتخاب روش تمرین"
          className="inline-flex w-fit items-center gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "roadmap"}
            onClick={() => setActiveTab("roadmap")}
            className={cn(
              "focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] px-3 text-xs transition-colors duration-150",
              activeTab === "roadmap"
                ? "bg-fg font-semibold text-canvas"
                : "text-fg-secondary hover:bg-surface hover:text-fg"
            )}
          >
            <MapIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>نقشه راه</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "grid"}
            onClick={() => setActiveTab("grid")}
            className={cn(
              "focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] px-3 text-xs transition-colors duration-150",
              activeTab === "grid"
                ? "bg-fg font-semibold text-canvas"
                : "text-fg-secondary hover:bg-surface hover:text-fg"
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>جدولی</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "quiz"}
            onClick={() => setActiveTab("quiz")}
            className={cn(
              "focus-ring-geist h-8 cursor-pointer rounded-[2px] px-3 text-xs transition-colors duration-150",
              activeTab === "quiz"
                ? "bg-fg font-semibold text-canvas"
                : "text-fg-secondary hover:bg-surface hover:text-fg"
            )}
          >
            کوییز
          </button>
        </div>

        {activeTab !== "quiz" && (
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="فیلتر سطح"
              className="inline-flex items-center gap-1"
            >
              {FILTER_OPTIONS.map((opt) => {
                const active = difficultyFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDifficultyFilter(opt.id)}
                    className={cn(
                      "focus-ring-geist h-8 cursor-pointer rounded-[2px] px-2.5 text-xs transition-colors duration-150",
                      active
                        ? "bg-surface font-semibold text-fg ring-1 ring-line-strong"
                        : "text-fg-muted hover:text-fg"
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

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
                aria-label="جستجوی ماموریت یا دستور"
                className="focus-ring-geist h-8 w-full rounded-[2px] border border-hairline bg-surface ps-8 pe-7 text-xs text-fg placeholder:text-fg-muted"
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
          </div>
        )}
      </div>

      {activeTab === "quiz" ? (
        <div className="animate-page-enter mx-auto max-w-3xl">
          <TerminalQuiz />
        </div>
      ) : filteredScenarios.length === 0 ? (
        <div className="border border-hairline bg-surface px-6 py-12 text-center">
          <p className="text-sm font-semibold text-fg">
            ماموریتی با این فیلتر پیدا نشد.
          </p>
          <button
            type="button"
            onClick={() => {
              setDifficultyFilter("all");
              setQuery("");
            }}
            className="focus-ring-geist mt-4 inline-flex h-8 cursor-pointer items-center rounded-[2px] border border-hairline bg-canvas-alt px-4 text-xs font-semibold text-fg hover:bg-fg hover:text-canvas"
          >
            نمایش همه ماموریت‌ها
          </button>
        </div>
      ) : activeTab === "roadmap" ? (
        <div className="animate-page-enter">
          <LearnRoadmap
            scenarios={filteredScenarios.map((x) => x.scenario)}
            completedScenarios={completedScenarios}
            completedSteps={completedSteps}
            lastVisitedScenarioId={lastVisitedScenarioId}
            mounted={mounted}
          />
        </div>
      ) : (
        <div className="animate-page-enter grid grid-cols-1 border-t border-s border-hairline bg-surface md:grid-cols-2">
          {filteredScenarios.map(({ scenario, order }) => {
            const doneSteps = mounted
              ? (completedSteps[scenario.id]?.length ?? 0)
              : 0;
            const totalSteps = scenario.steps.length;
            const isCompleted =
              mounted && completedScenarios.includes(scenario.id);
            const num = String(order).padStart(2, "0");

            return (
              <Link
                key={scenario.id}
                href={`/learn/${scenario.id}`}
                className="group focus-ring-geist flex flex-col justify-between gap-6 border-e border-b border-hairline bg-surface p-6 transition-colors duration-150 ease-out hover:bg-fg sm:p-7"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      dir="ltr"
                      className="font-mono text-2xl font-black leading-none tabular-nums text-fg-muted transition-colors duration-150 group-hover:text-canvas/60"
                    >
                      {num}
                    </span>
                    <span className="rounded-[2px] border border-hairline bg-canvas-alt px-2 py-0.5 text-[11px] font-medium text-fg-secondary transition-colors duration-150 group-hover:border-canvas/25 group-hover:bg-canvas/10 group-hover:text-canvas/85">
                      {DIFFICULTY_LABELS[scenario.difficulty]}
                    </span>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 rounded-[2px] bg-fg px-2 py-0.5 text-[11px] font-semibold text-canvas transition-colors duration-150 group-hover:bg-canvas group-hover:text-fg">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                        <span>تکمیل‌شده</span>
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs tabular-nums text-fg-muted transition-colors duration-150 group-hover:text-canvas/70">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{toFarsiDigits(scenario.estimatedMinutes)} دقیقه</span>
                    <span>·</span>
                    <span>
                      {toFarsiDigits(doneSteps)}/{toFarsiDigits(totalSteps)}{" "}
                      مرحله
                    </span>
                  </span>
                </div>

                <div className="space-y-2 text-start">
                  <h2 className="text-base font-bold leading-[1.5] text-fg transition-colors duration-150 group-hover:text-canvas sm:text-lg">
                    {renderBidiText(scenario.titleFa)}
                  </h2>
                  <p className="text-xs leading-[1.9] text-fg-secondary transition-colors duration-150 group-hover:text-canvas/75 sm:text-[13px]">
                    {renderBidiText(scenario.descriptionFa)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 transition-colors duration-150 group-hover:border-canvas/15">
                  <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                    {scenario.taughtCommands.map((cmd) => (
                      <code
                        key={cmd}
                        className="rounded-[2px] border border-hairline bg-canvas-alt px-2 py-0.5 font-mono text-[11px] font-medium text-fg-secondary transition-colors duration-150 group-hover:border-canvas/25 group-hover:bg-canvas/10 group-hover:text-canvas"
                      >
                        {cmd}
                      </code>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-fg transition-colors duration-150 group-hover:text-canvas">
                    <span>
                      {isCompleted
                        ? "مرور مجدد"
                        : doneSteps > 0
                          ? "ادامه ماموریت"
                          : "شروع ماموریت"}
                    </span>
                    <ArrowLeft
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-1"
                      strokeWidth={2}
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
