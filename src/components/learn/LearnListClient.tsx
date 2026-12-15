"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import type { ScenarioDoc } from "@/types/schema";
import { InlineCode } from "@/components/ui/InlineCode";
import { renderBidiText } from "@/components/ui/Latin";
import { TerminalQuiz } from "@/components/learn/TerminalQuiz";
import { useProgressStore } from "@/store/useProgressStore";
import { cn, toPersianDigits } from "@/lib/utils";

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
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Mode Switcher: Guided Missions vs Quick Terminal Quiz */}
      <div
        role="tablist"
        aria-label="انتخاب روش تمرین"
        className="inline-flex border border-hairline bg-canvas-alt p-1"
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
          ماموریت‌های عملی ({toPersianDigits(totalCount)})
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

      {activeTab === "quiz" ? (
        <div className="animate-page-enter">
          <TerminalQuiz />
        </div>
      ) : (
        <div className="animate-page-enter space-y-8">
          {/* Compact Progress Line */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-fg-secondary tabular-nums">
          <span>
            پیشرفت شما: {toPersianDigits(doneCount)} از {toPersianDigits(totalCount)}{" "}
            ماموریت
          </span>
          <span>{toPersianDigits(percent)}٪</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-raised">
          <div
            style={{ width: `${percent}%` }}
            className="h-full rounded-full bg-fg transition-[width] duration-300"
          />
        </div>
      </div>

      {/* Clear Step-by-Step Vertical Roadmap */}
      <div className="divide-y divide-hairline overflow-hidden rounded-[10px] border border-hairline bg-canvas">
        {scenarios.map((scenario, idx) => {
          const doneSteps = mounted ? (completedSteps[scenario.id]?.length ?? 0) : 0;
          const totalSteps = scenario.steps.length;
          const isCompleted = mounted && completedScenarios.includes(scenario.id);

          return (
            <Link
              key={scenario.id}
              href={`/learn/${scenario.id}`}
              className="flex flex-col justify-between gap-4 p-5 transition-colors duration-150 hover:bg-canvas-alt sm:flex-row sm:items-center sm:p-6"
            >
              <div className="flex items-start gap-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-canvas-alt text-xs font-semibold tabular-nums text-fg">
                  {isCompleted ? (
                    <CheckCircle2
                      className="h-4 w-4 text-geist-green"
                      strokeWidth={2}
                    />
                  ) : (
                    toPersianDigits(idx + 1)
                  )}
                </span>

                <div className="space-y-2">
                  <h2 className="text-base font-semibold text-fg">
                    {renderBidiText(scenario.titleFa)}
                  </h2>
                  <p className="max-w-xl text-sm leading-[1.8] text-fg-secondary">
                    {renderBidiText(scenario.descriptionFa)}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {scenario.taughtCommands.map((cmd) => (
                      <InlineCode key={cmd} className="text-xs">
                        {cmd}
                      </InlineCode>
                    ))}
                    <span className="inline-flex items-center gap-1 text-xs text-fg-muted tabular-nums">
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                      {toPersianDigits(scenario.estimatedMinutes)} دقیقه
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                <span className="text-xs text-fg-muted tabular-nums">
                  {toPersianDigits(doneSteps)} / {toPersianDigits(totalSteps)} مرحله
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-fg">
                  <span>{doneSteps > 0 ? "ادامه" : "شروع"}</span>
                  <ArrowLeft className="h-3.5 w-3.5 text-fg-muted" strokeWidth={1.5} />
                </span>
              </div>
            </Link>
          );
        })}
          </div>
        </div>
      )}
    </div>
  );
}
