"use client";

import { useEffect, useState } from "react";
import { FolderTree } from "lucide-react";
import type { CommandDoc, ScenarioDoc } from "@/types/schema";
import { createInitialShellState, type ShellState } from "@/lib/vfs/shell-state";
import type { ExecutionOutcome } from "@/lib/vfs/executor";
import { evaluateMissionStep } from "@/lib/vfs/mission-judge";
import { TerminalWindow } from "@/components/terminal/TerminalWindow";
import { FileTreePreview } from "@/components/terminal/FileTreePreview";
import { MissionPanel } from "@/components/terminal/MissionPanel";
import { useProgressStore } from "@/store/useProgressStore";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface ScenarioRunnerProps {
  scenario: ScenarioDoc;
  commandsDocs?: CommandDoc[];
}

export function ScenarioRunner({
  scenario,
  commandsDocs = [],
}: ScenarioRunnerProps) {
  const [shellState, setShellState] = useState<ShellState>(() =>
    createInitialShellState({
      initialVfs: scenario.initialVfs,
      initialCwd: scenario.initialCwd,
      welcomeMessage: `آماده اجرا — دستور مرحله اول را تایپ کنید (برای راهنما: help)`,
    })
  );

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepJustPassed, setStepJustPassed] = useState(false);
  const [showFiles, setShowFiles] = useState(false);
  const [mounted, setMounted] = useState(false);

  const completedStepsMap = useProgressStore((s) => s.completedSteps);
  const markStepCompleted = useProgressStore((s) => s.markStepCompleted);
  const markScenarioCompleted = useProgressStore((s) => s.markScenarioCompleted);
  const setLastVisitedScenario = useProgressStore(
    (s) => s.setLastVisitedScenario
  );

  useEffect(() => {
    setMounted(true);
    setLastVisitedScenario(scenario.id);
    const savedSteps = useProgressStore.getState().completedSteps[scenario.id] ?? [];
    if (savedSteps.length > 0 && savedSteps.length < scenario.steps.length) {
      const nextIdx = scenario.steps.findIndex(
        (s) => !savedSteps.includes(s.stepNumber)
      );
      if (nextIdx >= 0) {
        setCurrentStepIndex(nextIdx);
      }
    }
  }, [scenario.id, scenario.steps, setLastVisitedScenario]);

  const completedStepNumbers = mounted
    ? (completedStepsMap[scenario.id] ?? [])
    : [];

  const currentStep = scenario.steps[currentStepIndex];

  function handleCommandExecuted(outcome: ExecutionOutcome) {
    if (!currentStep) return;
    const evaluation = evaluateMissionStep(currentStep, outcome);
    if (evaluation.passed) {
      setStepJustPassed(true);
      markStepCompleted(scenario.id, currentStep.stepNumber, 20);

      const updatedCompleted = new Set([
        ...completedStepNumbers,
        currentStep.stepNumber,
      ]);
      const allDone = scenario.steps.every((s) =>
        updatedCompleted.has(s.stepNumber)
      );
      if (allDone) {
        markScenarioCompleted(scenario.id, scenario.xpReward);
      }
    }
  }

  function handleSelectStep(idx: number) {
    setCurrentStepIndex(idx);
    setStepJustPassed(false);
  }

  function handleNextStep() {
    if (currentStepIndex < scenario.steps.length - 1) {
      setCurrentStepIndex((i) => i + 1);
      setStepJustPassed(false);
    }
  }

  function handleResetScenario() {
    setShellState(
      createInitialShellState({
        initialVfs: scenario.initialVfs,
        initialCwd: scenario.initialCwd,
        welcomeMessage: "محیط ماموریت به حالت اولیه بازنشانی شد.",
      })
    );
    setCurrentStepIndex(0);
    setStepJustPassed(false);
  }

  return (
    <div className="space-y-3">
      {/* Quiet Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 space-y-2">
          <p className="font-bold leading-7">{renderBidiText(scenario.titleFa)}</p>
          <p className="text-xs text-fg-secondary">{toFarsiDigits(completedStepNumbers.length)} از {toFarsiDigits(scenario.steps.length)} تمرین انجام شده · {toFarsiDigits(scenario.estimatedMinutes)} دقیقه</p>
        </div>

        <button
          type="button"
          onClick={() => setShowFiles((prev) => !prev)}
          aria-expanded={showFiles}
          className={cn(
            "focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border px-3 text-xs font-medium transition-colors duration-150",
            showFiles
              ? "border-fg bg-fg text-canvas"
              : "border-hairline bg-surface text-fg-secondary hover:border-hairline-strong hover:text-fg"
          )}
        >
          <FolderTree className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>{showFiles ? "بستن درخت فایل‌ها" : "نمایش درخت فایل‌ها"}</span>
        </button>
      </div>

      <div className="flex gap-1.5 py-2" aria-hidden>
        {scenario.steps.map((step,i) => <span key={step.stepNumber} className={cn("h-1.5 flex-1 rounded-full", completedStepNumbers.includes(step.stepNumber) ? "bg-emerald-500" : i === currentStepIndex ? "bg-emerald-500/45" : "bg-hairline")}/>)}
      </div>
      <div className="grid overflow-hidden rounded-xl border border-hairline bg-surface lg:min-h-[520px] lg:grid-cols-[380px_1fr]">
        {/* Right Column (RTL Start): Focused Mission Instructions */}
        <MissionPanel
          scenario={scenario}
          currentStepIndex={currentStepIndex}
          completedStepNumbers={completedStepNumbers}
          stepJustPassed={stepJustPassed}
          onSelectStep={handleSelectStep}
          onNextStep={handleNextStep}
          onResetScenario={handleResetScenario}
          className="border-b border-hairline lg:border-b-0 lg:border-e"
        />

        {/* Left Column (RTL End): Spacious Terminal (+ Optional Collapsible File Tree) */}
        <div
          className={cn(
            "grid min-w-0",
            showFiles && "md:grid-cols-[1fr_210px]"
          )}
        >
          <TerminalWindow
            shellState={shellState}
            onStateChange={setShellState}
            onCommandExecuted={handleCommandExecuted}
            commandsDocs={commandsDocs}
            title="student@linuxcmd — bash"
            embedded
            className="min-w-0"
          />

          {showFiles && (
            <FileTreePreview
              vfs={shellState.vfs}
              cwd={shellState.cwd}
              rootDisplayPath="/home/student"
              embedded
              className="border-t border-hairline md:border-t-0 md:border-s"
            />
          )}
        </div>
      </div>
    </div>
  );
}
