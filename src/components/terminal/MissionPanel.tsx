"use client";

import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Target,
  Trophy,
} from "lucide-react";
import type { ScenarioDoc } from "@/types/schema";
import { DifficultyTag } from "@/components/ui/DifficultyTag";
import { InlineCode } from "@/components/ui/InlineCode";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toPersianDigits } from "@/lib/utils";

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
        "flex flex-col gap-5 rounded-[16px] border border-hairline bg-surface p-5",
        className
      )}
    >
      {/* Header */}
      <div className="space-y-3 border-b border-hairline pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <DifficultyTag level={scenario.difficulty} />
            <bdi
              dir="ltr"
              className="font-mono text-xs tabular-nums text-fg-muted"
            >
              +{scenario.xpReward} XP
            </bdi>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border border-hairline bg-raised px-2.5 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            <RotateCcw className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
            <span>شروع مجدد</span>
          </button>
        </div>

        <h1 className="text-lg font-medium text-fg sm:text-xl">
          {renderBidiText(scenario.titleFa)}
        </h1>

        <div className="flex flex-wrap items-center gap-1.5">
          {scenario.taughtCommands.map((cmd) => (
            <InlineCode key={cmd} className="text-xs">
              {cmd}
            </InlineCode>
          ))}
        </div>
      </div>

      {/* Step Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {scenario.steps.map((s, idx) => {
          const isDone = completedStepNumbers.includes(s.stepNumber);
          const isCurrent = idx === currentStepIndex;
          return (
            <button
              key={s.stepNumber}
              type="button"
              onClick={() => handleStepSwitch(idx)}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 text-xs font-medium transition-colors duration-150",
                isCurrent
                  ? "border-accent/50 bg-raised text-fg"
                  : isDone
                    ? "border-hairline bg-surface text-accent"
                    : "border-hairline bg-surface text-fg-muted hover:text-fg-secondary"
              )}
            >
              {isDone && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />}
              <span>مرحله {toPersianDigits(s.stepNumber)}</span>
            </button>
          );
        })}
      </div>

      {/* Current Step Lesson */}
      <div className="space-y-3">
        <h2 className="text-base font-medium text-fg">
          {renderBidiText(step.titleFa)}
        </h2>
        <p className="text-sm leading-[1.8] text-fg-secondary">
          {renderBidiText(step.lessonFa)}
        </p>

        {/* Task Target Box */}
        <div className="rounded-[12px] border border-hairline border-s-2 border-s-accent bg-raised/60 p-4">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium text-fg">
            <Target className="h-4 w-4 text-accent" strokeWidth={1.5} />
            <span>ماموریت این مرحله</span>
          </div>
          <p className="text-sm leading-[1.8] text-fg">
            {renderBidiText(step.taskFa)}
          </p>
        </div>
      </div>

      {/* Progressive Hints */}
      <div className="space-y-2">
        {revealedHintsCount < step.hintsFa.length && !isCurrentStepDone && (
          <button
            type="button"
            onClick={() => setRevealedHintsCount((c) => c + 1)}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] border border-hairline bg-raised px-3 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            <Lightbulb className="h-4 w-4 text-fg-muted" strokeWidth={1.5} />
            <span>
              {revealedHintsCount === 0
                ? "نمایش راهنمایی"
                : "راهنمایی بعدی"}
            </span>
          </button>
        )}

        {revealedHintsCount > 0 && (
          <div className="space-y-2">
            {step.hintsFa.slice(0, revealedHintsCount).map((hint, idx) => (
              <div
                key={idx}
                className="rounded-[10px] border border-hairline bg-raised/50 p-3 text-xs leading-[1.7] text-fg-secondary"
              >
                <span className="font-medium text-fg">
                  راهنمایی {toPersianDigits(idx + 1)}:{" "}
                </span>
                {renderBidiText(hint)}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Success Banner */}
      {isCurrentStepDone && (
        <div className="space-y-3 rounded-[12px] border border-accent/35 bg-accent/10 p-4">
          <div className="flex items-start gap-2.5">
            {allStepsCompleted && isLastStep ? (
              <Trophy
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                strokeWidth={1.5}
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                strokeWidth={1.5}
              />
            )}
            <div className="space-y-1">
              <p className="text-sm font-medium text-fg">
                {allStepsCompleted && isLastStep
                  ? "ماموریت تکمیل شد"
                  : "مرحله با موفقیت حل شد"}
              </p>
              <p className="text-xs leading-[1.8] text-fg-secondary">
                {renderBidiText(step.successMessageFa)}
              </p>
            </div>
          </div>

          {!isLastStep && (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] bg-fg px-4 text-xs font-medium text-canvas transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98]"
            >
              <span>مرحله بعد</span>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
