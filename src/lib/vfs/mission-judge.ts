import type { MissionCheck, ScenarioStep } from "@/types/schema";
import type { ExecutionOutcome } from "@/lib/vfs/executor";
import { getNode } from "@/lib/vfs/vfs-core";

export interface StepEvaluation {
  passed: boolean;
  checkResults: boolean[];
}

function evaluateSingleCheck(
  check: MissionCheck,
  outcome: ExecutionOutcome
): boolean {
  const { nextState, lastCommand, lastStdout } = outcome;

  switch (check.type) {
    case "cwd_equals":
      return nextState.cwd === check.target;

    case "path_exists":
      return getNode(nextState.vfs, check.target) !== null;

    case "path_not_exists":
      return getNode(nextState.vfs, check.target) === null;

    case "file_contains": {
      const node = getNode(nextState.vfs, check.target);
      if (!node || node.type !== "file") return false;
      const expected = check.expectedValue ?? "";
      return (node.content ?? "").includes(expected);
    }

    case "permission_equals": {
      const node = getNode(nextState.vfs, check.target);
      if (!node) return false;
      return node.permissions === check.expectedValue;
    }

    case "command_matches": {
      try {
        const regex = new RegExp(check.target);
        return regex.test(lastCommand);
      } catch {
        return lastCommand.includes(check.target);
      }
    }

    case "stdout_contains":
      return lastStdout.includes(check.target);
  }
}

export function evaluateMissionStep(
  step: ScenarioStep,
  outcome: ExecutionOutcome
): StepEvaluation {
  const checkResults = step.checks.map((check) =>
    evaluateSingleCheck(check, outcome)
  );
  return {
    passed: checkResults.every(Boolean),
    checkResults,
  };
}
