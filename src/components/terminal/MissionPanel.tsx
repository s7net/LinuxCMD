"use client";

import Link from "next/link";
import { ROADMAP_STAGES } from "../learn/chapters";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Lightbulb,
  RotateCcw,
  Trophy,
} from "lucide-react";
import type { ScenarioDoc } from "@/types/schema";
import { renderBidiText } from "@/components/ui/Latin";
import { GitHubSyncNudge } from "@/components/layout/GitHubSyncNudge";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface MissionPanelProps {
  scenario: ScenarioDoc;
  currentStepIndex: number;
  completedStepNumbers: number[];
  stepJustPassed: boolean;
  onSelectStep: (index: number) => void;
  onNextStep: () => void;
  onResetScenario: () => void;
  className?: string;
}

export function MissionPanel({
  scenario,
  currentStepIndex,
  completedStepNumbers,
  stepJustPassed,
  onSelectStep,
  onNextStep,
  onResetScenario,
  className,
}: MissionPanelProps) {
  const [revealedHintsCount, setRevealedHintsCount] = useState(0);

  const step = scenario.steps[currentStepIndex] ?? scenario.steps[0];
  if (!step) return null;

  const isCurrentStepDone =
    stepJustPassed || completedStepNumbers.includes(step.stepNumber);
  const isLastStep = currentStepIndex === scenario.steps.length - 1;
  const allStepsCompleted = scenario.steps.every((s) =>
    completedStepNumbers.includes(s.stepNumber)
  );

  const order = ROADMAP_STAGES.flatMap(stage => stage.scenarioIds);
  const position = order.indexOf(scenario.id);
  const next = position >= 0 ? order[position + 1] : undefined;

  function handleStepSwitch(idx: number) {
    setRevealedHintsCount(0);
    onSelectStep(idx);
  }

  function handleNext() {
    setRevealedHintsCount(0);
    onNextStep();
  }

  function handleReset() {
    setRevealedHintsCount(0);
    onResetScenario();
  }

  return (
    <div
      className={cn(
        "flex flex-col min-w-0 justify-between bg-surface p-4 sm:p-6",
        className
      )}
    >
      <div className="space-y-6">
        {/* Clean Top Step Bar + Single Reset Action */}
        <div className="flex items-center justify-between gap-3 border-b border-hairline pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {scenario.steps.map((s, idx) => {
              const isDone = completedStepNumbers.includes(s.stepNumber);
              const isCurrent = idx === currentStepIndex;
              return (
                <button
                  key={s.stepNumber}
                  type="button"
                  onClick={() => handleStepSwitch(idx)}
                  aria-label={`مرحله ${toFarsiDigits(s.stepNumber)}`}
                  className={cn(
                    "focus-ring-geist inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl border px-2 text-xs font-semibold tabular-nums transition-colors duration-150",
                    isCurrent
                      ? "border-emerald-400 bg-emerald-400 text-zinc-950"
                      : isDone
                        ? "border-hairline-strong bg-raised text-fg"
                        : "border-hairline bg-canvas-alt text-fg-muted hover:text-fg"
                  )}
                >
                  {isDone && !isCurrent ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  ) : (
                    toFarsiDigits(s.stepNumber)
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleReset}
            title="شروع مجدد ماموریت"
            className="focus-ring-geist inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-xl px-2 text-xs text-fg-muted transition-colors duration-150 hover:bg-raised hover:text-fg"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>شروع مجدد</span>
          </button>
        </div>

        {/* Calm Lesson Content (No Boxes-in-Boxes) */}
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-fg-muted tabular-nums">
              مرحله {toFarsiDigits(step.stepNumber)} از{" "}
              {toFarsiDigits(scenario.steps.length)}
            </span>
            <h1 className="text-lg font-bold leading-[1.45] text-fg">
              {renderBidiText(step.titleFa)}
            </h1>
          </div>

          <p className="text-sm leading-[1.9] text-fg-secondary">
            {renderBidiText(step.lessonFa)}
          </p>

          {/* Clean Hairline Task Callout (Zero nested card) */}
          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
            <div className="text-[11px] font-semibold text-fg-muted">
              در ترمینال تمرین کن
            </div>
            <p className="mt-1 text-sm font-medium leading-[1.85] text-fg">
              {renderBidiText(step.taskFa)}
            </p>
          </div>
        </div>

        {/* Progressive Hints */}
        {!isCurrentStepDone && (
          <div className="space-y-2.5 pt-1">
            {revealedHintsCount > 0 && (
              <div className="space-y-2">
                {step.hintsFa.slice(0, revealedHintsCount).map((hint, idx) => (
                  <p
                    key={idx}
                    className="rounded-md bg-canvas-alt px-3.5 py-2.5 text-xs leading-[1.85] text-fg-secondary"
                  >
                    <span className="font-semibold text-fg">
                      راهنمایی {toFarsiDigits(idx + 1)}:{" "}
                    </span>
                    {renderBidiText(hint)}
                  </p>
                ))}
              </div>
            )}

            {revealedHintsCount < step.hintsFa.length && (
              <button
                type="button"
                onClick={() => setRevealedHintsCount((c) => c + 1)}
                className="focus-ring-geist inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-fg-muted transition-colors duration-150 hover:text-fg"
              >
                <Lightbulb className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>
                  {revealedHintsCount === 0
                    ? "نیاز به راهنمایی دارید؟"
                    : "نمایش راهنمایی بعدی"}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Clean Success Banner at Bottom */}
      {isCurrentStepDone && (
        <div role="status" className="mt-6 space-y-3 border-t border-hairline pt-5">
          <div className="flex items-start gap-2.5">
            {allStepsCompleted && isLastStep ? (
              <Trophy
                className="mt-0.5 h-4 w-4 shrink-0 text-fg"
                strokeWidth={1.8}
              />
            ) : (
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-fg"
                strokeWidth={2.2}
              />
            )}
            <div className="space-y-1">
              <p className="text-sm font-bold text-fg">
                {allStepsCompleted && isLastStep
                  ? "ماموریت با موفقیت تکمیل شد!"
                  : "درست انجام شد!"}
              </p>
              <p className="text-xs leading-[1.85] text-fg-secondary">
                {renderBidiText(step.successMessageFa)}
              </p>
            </div>
          </div>

          {allStepsCompleted && (
            <Link href={next ? "/learn/" + next : "/learn"}
              className="focus-ring-geist flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 text-sm font-bold text-zinc-950 hover:bg-emerald-300">
              {next ? "رفتن به درس بعدی" : "بازگشت به درس‌ها"} <ArrowLeft size={16} />
            </Link>
          )}

          {allStepsCompleted && isLastStep && (
            <GitHubSyncNudge
              compact
              messageFa="برای ذخیره این امتیاز و همگام‌سازی بین دستگاه‌ها، به گیتهاب متصل شوید."
            />
          )}

          {!isLastStep && (
            <button
              type="button"
              onClick={handleNext}
              className="focus-ring-geist inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-fg px-4 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
            >
              <span>رفتن به مرحله بعد</span>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
