"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Clock } from "lucide-react";
import type { ScenarioDoc } from "@/types/schema";
import { renderBidiText } from "@/components/ui/Latin";
import { TerminalQuiz } from "@/components/learn/TerminalQuiz";
import { useProgressStore } from "@/store/useProgressStore";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface LearnListClientProps {
  scenarios: ScenarioDoc[];
}

export function LearnListClient({ scenarios }: LearnListClientProps) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"missions" | "quiz">("missions");
  const completedSteps = useProgressStore((s) => s.completedSteps);
  const completedScenarios = useProgressStore((s) => s.completedScenarios);

  useEffect(() => {
    setMounted(true);
  }, []);

  const doneCount = mounted
    ? scenarios.filter((s) => completedScenarios.includes(s.id)).length
    : 0;
  const totalCount = scenarios.length;
  const percent =
    totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Top Bar: Mode Switcher + Compact Progress Summary */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="انتخاب روش تمرین"
          className="inline-flex w-fit border border-hairline bg-canvas-alt p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "missions"}
            onClick={() => setActiveTab("missions")}
            className={cn(
              "focus-ring-geist h-8 cursor-pointer rounded-[2px] px-4 text-xs transition-colors duration-150",
              activeTab === "missions"
                ? "bg-fg font-semibold text-canvas"
                : "text-fg-secondary hover:text-fg"
            )}
          >
            ماموریت‌های عملی ({toFarsiDigits(totalCount)})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "quiz"}
            onClick={() => setActiveTab("quiz")}
            className={cn(
              "focus-ring-geist h-8 cursor-pointer rounded-[2px] px-4 text-xs transition-colors duration-150",
              activeTab === "quiz"
                ? "bg-fg font-semibold text-canvas"
                : "text-fg-secondary hover:text-fg"
            )}
          >
            کوییز سریع ترمینال
          </button>
        </div>

        {activeTab === "missions" && (
          <div className="flex items-center gap-3 text-xs text-fg-secondary tabular-nums">
            <span>
              پیشرفت: {toFarsiDigits(doneCount)} از {toFarsiDigits(totalCount)}
            </span>
            <div className="h-1.5 w-28 overflow-hidden rounded-full bg-raised">
              <div
                style={{ width: `${percent}%` }}
                className="h-full rounded-full bg-fg transition-[width] duration-300"
              />
            </div>
            <span className="font-semibold text-fg">
              {toFarsiDigits(percent)}٪
            </span>
          </div>
        )}
      </div>

      {activeTab === "quiz" ? (
        <div className="animate-page-enter mx-auto max-w-3xl">
          <TerminalQuiz />
        </div>
      ) : (
        <div className="animate-page-enter grid grid-cols-1 border-t border-s border-hairline bg-surface md:grid-cols-2">
          {scenarios.map((scenario, idx) => {
            const doneSteps = mounted
              ? (completedSteps[scenario.id]?.length ?? 0)
              : 0;
            const totalSteps = scenario.steps.length;
            const isCompleted =
              mounted && completedScenarios.includes(scenario.id);
            const num = String(idx + 1).padStart(2, "0");

            return (
              <Link
                key={scenario.id}
                href={`/learn/${scenario.id}`}
                className="group focus-ring-geist flex flex-col justify-between gap-6 border-e border-b border-hairline bg-surface p-6 transition-colors duration-150 ease-out hover:bg-fg sm:p-7"
              >
                {/* Top Meta Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      dir="ltr"
                      className="font-mono text-2xl font-black leading-none tabular-nums text-fg-muted transition-colors duration-150 group-hover:text-canvas/60"
                    >
                      {num}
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
                      {toFarsiDigits(doneSteps)}/{toFarsiDigits(totalSteps)} مرحله
                    </span>
                  </span>
                </div>

                {/* Middle: Title & Description */}
                <div className="space-y-2 text-start">
                  <h2 className="text-base font-bold leading-[1.5] text-fg transition-colors duration-150 group-hover:text-canvas sm:text-lg">
                    {renderBidiText(scenario.titleFa)}
                  </h2>
                  <p className="text-xs leading-[1.9] text-fg-secondary transition-colors duration-150 group-hover:text-canvas/75 sm:text-[13px]">
                    {renderBidiText(scenario.descriptionFa)}
                  </p>
                </div>

                {/* Bottom: Taught Commands + Action */}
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
