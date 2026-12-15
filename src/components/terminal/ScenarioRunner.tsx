"use client";

import { useEffect, useState } from "react";
import type { CommandDoc, ScenarioDoc } from "@/types/schema";
import { createInitialShellState, type ShellState } from "@/lib/vfs/shell-state";
import type { ExecutionOutcome } from "@/lib/vfs/executor";
import { evaluateMissionStep } from "@/lib/vfs/mission-judge";
import { TerminalWindow } from "@/components/terminal/TerminalWindow";
import { FileTreePreview } from "@/components/terminal/FileTreePreview";
import { MissionPanel } from "@/components/terminal/MissionPanel";
import { useProgressStore } from "@/store/useProgressStore";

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
      welcomeMessage: `ماموریت فعال: ${scenario.titleFa} — برای کمک بنویسید: help`,
    })
  );

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepJustPassed, setStepJustPassed] = useState(false);
  const [mounted, setMounted] = useState(false);

  const completedStepsMap = useProgressStore((s) => s.completedSteps);
  const markStepCompleted = useProgressStore((s) => s.markStepCompleted);
  const markScenarioCompleted = useProgressStore((s) => s.markScenarioCompleted);

  useEffect(() => {
    setMounted(true);
  }, []);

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
        welcomeMessage: `ماموریت بازنشانی شد: ${scenario.titleFa}`,
      })
    );
    setCurrentStepIndex(0);
    setStepJustPassed(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Right Column (in RTL): Mission Lesson Panel */}
      <div className="lg:col-span-5">
        <MissionPanel
          scenario={scenario}
          currentStepIndex={currentStepIndex}
          completedStepNumbers={completedStepNumbers}
          stepJustPassed={stepJustPassed}
          onSelectStep={handleSelectStep}
          onNextStep={handleNextStep}
          onResetScenario={handleResetScenario}
        />
      </div>

      {/* Left Column (in RTL): Interactive Terminal + Live VFS Tree */}
      <div className="space-y-4 lg:col-span-7">
        <TerminalWindow
          shellState={shellState}
          onStateChange={setShellState}
          onCommandExecuted={handleCommandExecuted}
          onReset={handleResetScenario}
          commandsDocs={commandsDocs}
          title={`student@linucmd — ${scenario.id}`}
        />
        <FileTreePreview
          vfs={shellState.vfs}
          cwd={shellState.cwd}
          rootDisplayPath="/home/student"
        />
      </div>
    </div>
  );
}
