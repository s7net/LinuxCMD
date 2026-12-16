import type { CommandDoc } from "@/types/schema";
import { lexCommand } from "@/lib/parser/tokenize";
import { cloneVfs, getNode, resolvePath, writeFileContent } from "@/lib/vfs/vfs-core";
import {
  BUILTIN_COMMAND_HANDLERS,
  SUPPORTED_COMMAND_NAMES,
} from "@/lib/vfs/commands";
import {
  formatPrompt,
  type ShellState,
  type TerminalEntry,
} from "@/lib/vfs/shell-state";

export interface ExecutionOutcome {
  nextState: ShellState;
  lastCommand: string;
  lastStdout: string;
  lastStderr: string;
  exitCode: number;
}

function unquote(token: string): string {
  if (
    (token.startsWith('"') && token.endsWith('"')) ||
    (token.startsWith("'") && token.endsWith("'"))
  ) {
    return token.slice(1, -1);
  }
  return token;
}

interface ParsedSimpleCommand {
  name: string;
  args: string[];
  redirectOut?: { target: string; append: boolean };
}

function parsePipelineSegment(tokens: string[]): ParsedSimpleCommand | null {
  const cleaned: string[] = [];
  let redirectOut: { target: string; append: boolean } | undefined;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i] ?? "";
    if (tok === ">" || tok === ">>") {
      const target = tokens[i + 1];
      if (target) {
        redirectOut = { target: unquote(target), append: tok === ">>" };
        i += 1;
      }
      continue;
    }
    cleaned.push(unquote(tok));
  }

  // Allow optional "sudo" prefix in simulator gracefully
  if (cleaned[0] === "sudo" && cleaned.length > 1) {
    cleaned.shift();
  }

  const name = cleaned[0];
  if (!name) return null;

  return {
    name,
    args: cleaned.slice(1),
    redirectOut,
  };
}

let entrySeq = 0;
function nextEntryId(prefix: string): string {
  entrySeq += 1;
  return `${prefix}-${Date.now()}-${entrySeq}`;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i]![0] = i;
  for (let j = 0; j <= n; j++) dp[0]![j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i]![j] = Math.min(dp[i]![j]!, dp[i - 2]![j - 2]! + 1);
      }
    }
  }
  return dp[m]![n]!;
}

function suggestClosestCommand(input: string): string | null {
  const clean = input.toLowerCase();
  if (clean.length < 2) return null;
  let best: string | null = null;
  let bestDist = Infinity;
  for (const cmd of SUPPORTED_COMMAND_NAMES) {
    const d = levenshtein(clean, cmd);
    if (d < bestDist && d <= (cmd.length <= 3 ? 1 : 2)) {
      bestDist = d;
      best = cmd;
    }
  }
  return best;
}

function expandShellVariables(input: string, state: ShellState): string {
  return input
    .replace(/\$USER\b/g, state.user)
    .replace(/\$HOME\b/g, state.homeDir)
    .replace(/\$PWD\b/g, state.cwd)
    .replace(/\$HOSTNAME\b/g, state.hostname);
}

/**
 * Executes a full shell command line (supporting &&, ;, |, >, >>, !!, and $VARS)
 * against a cloned copy of ShellState and returns the updated state + stdout/stderr.
 */
export function executeCommandLine(
  rawInput: string,
  state: ShellState,
  commandsDocs: CommandDoc[] = []
): ExecutionOutcome {
  let trimmed = rawInput.trim();
  const prompt = formatPrompt(state);

  // Support `!!` to repeat the last command in history
  if (trimmed === "!!" && state.history.length > 0) {
    trimmed = state.history[state.history.length - 1] ?? trimmed;
  }

  // Expand basic shell aliases (`ll` -> `ls -la`, `la` -> `ls -a`)
  if (trimmed === "ll" || trimmed.startsWith("ll ")) {
    trimmed = `ls -la${trimmed.slice(2)}`;
  } else if (trimmed === "la" || trimmed.startsWith("la ")) {
    trimmed = `ls -a${trimmed.slice(2)}`;
  }

  const expandedLine = expandShellVariables(trimmed, state);

  const nextVfs = cloneVfs(state.vfs);
  let nextCwd = state.cwd;
  let nextPrevCwd = state.prevCwd;
  const nextHistory =
    trimmed.length > 0 && state.history[state.history.length - 1] !== trimmed
      ? [...state.history, trimmed]
      : state.history;

  const newEntries: TerminalEntry[] = [
    ...state.entries,
    {
      id: nextEntryId("cmd"),
      type: "command",
      prompt,
      text: trimmed,
    },
  ];

  if (trimmed.length === 0) {
    return {
      nextState: {
        ...state,
        vfs: nextVfs,
        entries: newEntries,
      },
      lastCommand: "",
      lastStdout: "",
      lastStderr: "",
      exitCode: 0,
    };
  }

  const allTokens = lexCommand(expandedLine);

  // Split by && and ;
  const statements: { tokens: string[]; runOnlyIfPrevOk: boolean }[] = [];
  let currentStmt: string[] = [];
  let runOnlyIfPrevOk = false;

  for (const tok of allTokens) {
    if (tok === "&&" || tok === ";") {
      if (currentStmt.length > 0) {
        statements.push({ tokens: currentStmt, runOnlyIfPrevOk });
        currentStmt = [];
      }
      runOnlyIfPrevOk = tok === "&&";
    } else {
      currentStmt.push(tok);
    }
  }
  if (currentStmt.length > 0) {
    statements.push({ tokens: currentStmt, runOnlyIfPrevOk });
  }

  let finalStdout = "";
  let finalStderr = "";
  let finalExitCode = 0;
  let shouldClear = false;

  for (const stmt of statements) {
    if (stmt.runOnlyIfPrevOk && finalExitCode !== 0) {
      break;
    }

    // Split statement into pipeline segments separated by "|"
    const pipeSegments: string[][] = [];
    let currentPipe: string[] = [];
    for (const tok of stmt.tokens) {
      if (tok === "|") {
        if (currentPipe.length > 0) {
          pipeSegments.push(currentPipe);
          currentPipe = [];
        }
      } else {
        currentPipe.push(tok);
      }
    }
    if (currentPipe.length > 0) {
      pipeSegments.push(currentPipe);
    }

    let pipeStdin = "";
    let segmentFailed = false;

    for (let sIdx = 0; sIdx < pipeSegments.length; sIdx++) {
      const segTokens = pipeSegments[sIdx] ?? [];
      const parsed = parsePipelineSegment(segTokens);
      if (!parsed) continue;

      const handler = BUILTIN_COMMAND_HANDLERS[parsed.name];
      if (!handler) {
        const stderr = `bash: ${parsed.name}: command not found`;
        const suggestion = suggestClosestCommand(parsed.name);
        const hintFa = suggestion
          ? `دستور «${parsed.name}» پیدا نشد. منظورتان دستور ${suggestion} بود؟`
          : `دستور «${parsed.name}» در این شبیه‌ساز پیدا نشد. برای دیدن لیست ۴۰ دستور پشتیبانی‌شده بنویسید: help`;
        newEntries.push({ id: nextEntryId("err"), type: "error", text: stderr });
        newEntries.push({ id: nextEntryId("hint"), type: "hint", text: hintFa });
        finalStderr = stderr;
        finalExitCode = 127;
        segmentFailed = true;
        break;
      }

      const result = handler(parsed.args, {
        vfs: nextVfs,
        cwd: nextCwd,
        prevCwd: nextPrevCwd,
        homeDir: state.homeDir,
        user: state.user,
        hostname: state.hostname,
        history: state.history,
        stdin: pipeStdin,
        commandsDocs,
      });

      if (result.clearScreen) {
        shouldClear = true;
      }
      if (result.nextCwd) {
        nextCwd = result.nextCwd;
      }
      if (result.nextPrevCwd) {
        nextPrevCwd = result.nextPrevCwd;
      }

      if (result.exitCode !== 0) {
        if (result.stderr) {
          newEntries.push({
            id: nextEntryId("err"),
            type: "error",
            text: result.stderr,
          });
        }
        if (result.hintFa) {
          newEntries.push({
            id: nextEntryId("hint"),
            type: "hint",
            text: result.hintFa,
          });
        }
        finalStderr = result.stderr;
        finalExitCode = result.exitCode;
        segmentFailed = true;
        break;
      }

      // Handle > or >> redirection
      if (parsed.redirectOut) {
        const absTarget = resolvePath(nextCwd, parsed.redirectOut.target, state.homeDir);
        const contentToWrite =
          result.stdout.length > 0 && !result.stdout.endsWith("\n")
            ? `${result.stdout}\n`
            : result.stdout;
        const writeRes = writeFileContent(
          nextVfs,
          absTarget,
          contentToWrite,
          parsed.redirectOut.append
        );
        if (!writeRes.ok) {
          const errMsg = writeRes.error ?? "redirection error";
          newEntries.push({ id: nextEntryId("err"), type: "error", text: errMsg });
          if (writeRes.hintFa) {
            newEntries.push({
              id: nextEntryId("hint"),
              type: "hint",
              text: writeRes.hintFa,
            });
          }
          finalStderr = errMsg;
          finalExitCode = 1;
          segmentFailed = true;
          break;
        }
        pipeStdin = "";
      } else {
        pipeStdin =
          result.stdout.length > 0
            ? result.stdout.endsWith("\n")
              ? result.stdout
              : `${result.stdout}\n`
            : "";
      }

      finalExitCode = 0;
    }

    if (!segmentFailed && pipeStdin.length > 0) {
      const displayOut = pipeStdin.endsWith("\n") ? pipeStdin.slice(0, -1) : pipeStdin;
      finalStdout = finalStdout ? `${finalStdout}\n${displayOut}` : displayOut;
      newEntries.push({
        id: nextEntryId("out"),
        type: "output",
        text: displayOut,
      });
    }
  }

  return {
    nextState: {
      ...state,
      vfs: nextVfs,
      cwd: nextCwd,
      prevCwd: nextPrevCwd,
      history: nextHistory,
      entries: shouldClear ? [] : newEntries,
    },
    lastCommand: trimmed,
    lastStdout: finalStdout,
    lastStderr: finalStderr,
    exitCode: finalExitCode,
  };
}

/**
 * Provides Tab autocomplete for command names and file/directory names in the current path.
 */
export function autocompleteInput(
  input: string,
  state: ShellState
): { completed: string; suggestions: string[] } {
  const endsWithSpace = /\s$/.test(input);
  const parts = input.trim().length === 0 ? [] : input.trim().split(/\s+/);

  // First word -> complete command names
  if (parts.length <= 1 && !endsWithSpace) {
    const prefix = parts[0] ?? "";
    const matches = SUPPORTED_COMMAND_NAMES.filter((cmd) => cmd.startsWith(prefix));
    if (matches.length === 1 && matches[0]) {
      return { completed: `${matches[0]} `, suggestions: matches };
    }
    return { completed: input, suggestions: matches };
  }

  // Subsequent word -> complete paths relative to cwd
  const currentFragment = endsWithSpace ? "" : (parts[parts.length - 1] ?? "");
  const lastSlash = currentFragment.lastIndexOf("/");
  const dirPart = lastSlash >= 0 ? currentFragment.slice(0, lastSlash + 1) : "";
  const basePart = lastSlash >= 0 ? currentFragment.slice(lastSlash + 1) : currentFragment;

  const lookupDirAbs = resolvePath(state.cwd, dirPart || ".", state.homeDir);
  const dirNode = getNode(state.vfs, lookupDirAbs);
  if (!dirNode || dirNode.type !== "dir" || !dirNode.children) {
    return { completed: input, suggestions: [] };
  }

  const candidates = Object.keys(dirNode.children)
    .filter((name) => {
      if (!basePart.startsWith(".") && name.startsWith(".")) return false;
      return name.startsWith(basePart);
    })
    .sort();

  if (candidates.length === 1 && candidates[0]) {
    const matchedName = candidates[0];
    const child = dirNode.children[matchedName];
    const suffix = child?.type === "dir" ? "/" : " ";
    const replacement = `${dirPart}${matchedName}${suffix}`;
    const prefixText = endsWithSpace
      ? input
      : input.slice(0, input.length - currentFragment.length);
    return { completed: `${prefixText}${replacement}`, suggestions: candidates };
  }

  return { completed: input, suggestions: candidates };
}

/**
 * Returns an inline Fish/Zsh-style ghost autosuggestion suffix for the current input
 * (checks history first, then built-in commands, then files in the current directory).
 */
export function getGhostSuggestion(input: string, state: ShellState): string {
  if (!input || input.trim().length === 0) return "";

  // 1. Recent history match (most recent first)
  for (let i = state.history.length - 1; i >= 0; i--) {
    const past = state.history[i] ?? "";
    if (past.startsWith(input) && past.length > input.length) {
      return past.slice(input.length);
    }
  }

  // 2. Single command name match
  if (!input.includes(" ")) {
    const cmdMatch = SUPPORTED_COMMAND_NAMES.find(
      (cmd) => cmd.startsWith(input) && cmd.length > input.length
    );
    if (cmdMatch) {
      return cmdMatch.slice(input.length);
    }
    return "";
  }

  // 3. File/folder path match in cwd
  const { completed } = autocompleteInput(input, state);
  if (completed.startsWith(input) && completed.length > input.length) {
    return completed.slice(input.length).trimEnd();
  }

  return "";
}
