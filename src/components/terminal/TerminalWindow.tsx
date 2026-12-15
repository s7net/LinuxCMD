"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Lightbulb, RotateCcw } from "lucide-react";
import type { CommandDoc } from "@/types/schema";
import {
  autocompleteInput,
  executeCommandLine,
  getGhostSuggestion,
  type ExecutionOutcome,
} from "@/lib/vfs/executor";
import { formatPrompt, type ShellState } from "@/lib/vfs/shell-state";
import { renderBidiText } from "@/components/ui/Latin";
import { cn } from "@/lib/utils";

export interface TerminalWindowProps {
  shellState: ShellState;
  onStateChange: (nextState: ShellState) => void;
  onCommandExecuted?: (outcome: ExecutionOutcome) => void;
  onReset?: () => void;
  commandsDocs?: CommandDoc[];
  title?: string;
  embedded?: boolean;
  className?: string;
}

const MOBILE_KEYS = [
  { label: "Tab", action: "tab" },
  { label: "|", insert: " | " },
  { label: ">", insert: " > " },
  { label: "-", insert: "-" },
  { label: "/", insert: "/" },
  { label: "..", insert: ".." },
  { label: "↑", action: "up" },
  { label: "Clear", action: "clear" },
] as const;

function containsPersian(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function renderColorizedOutput(text: string) {
  return text.split("\n").map((line, i) => {
    const isDir = /^d[rwx-]{9}/.test(line);
    const isExec = /^-[rwx-]{2}x/.test(line);
    const hasError = /\bERROR\b/.test(line);
    const hasWarn = /\bWARN(ING)?\b/i.test(line);

    let cls = "text-zinc-300";
    if (hasError) cls = "text-rose-400";
    else if (hasWarn) cls = "text-amber-300";
    else if (isDir) cls = "text-sky-300";
    else if (isExec) cls = "text-emerald-300";

    return (
      <div key={i} className={cls}>
        {line || "\u00A0"}
      </div>
    );
  });
}

function renderPromptBadge(promptText: string) {
  const match = promptText.match(/^([^:]+):(.+)\$$/);
  if (!match) {
    return (
      <span className="shrink-0 font-semibold text-emerald-400">
        {promptText}
      </span>
    );
  }
  const [, userHost, cwd] = match;
  return (
    <span className="inline-flex shrink-0 items-baseline gap-0.5 font-medium">
      <span className="text-emerald-400">{userHost}</span>
      <span className="text-zinc-500">:</span>
      <span className="text-sky-400">{cwd}</span>
      <span className="ms-1 text-zinc-400">❯</span>
    </span>
  );
}

export function TerminalWindow({
  shellState,
  onStateChange,
  onCommandExecuted,
  onReset,
  commandsDocs = [],
  title = "bash",
  embedded = false,
  className,
}: TerminalWindowProps) {
  const [input, setInput] = useState("");
  const [historyCursor, setHistoryCursor] = useState<number | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const outputEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [shellState.entries.length, suggestions.length]);

  const prompt = formatPrompt(shellState);
  const ghostSuffix = getGhostSuggestion(input, shellState);

  function runCommand(cmdText: string) {
    setSuggestions([]);
    setHistoryCursor(null);
    const outcome = executeCommandLine(cmdText, shellState, commandsDocs);
    onStateChange(outcome.nextState);
    onCommandExecuted?.(outcome);
    setInput("");
  }

  function handleTabComplete() {
    const { completed, suggestions: nextSuggestions } = autocompleteInput(
      input,
      shellState
    );
    setInput(completed);
    setSuggestions(nextSuggestions.length > 1 ? nextSuggestions : []);
  }

  function handleHistoryUp() {
    if (shellState.history.length === 0) return;
    const nextIdx =
      historyCursor === null
        ? shellState.history.length - 1
        : Math.max(0, historyCursor - 1);
    setHistoryCursor(nextIdx);
    setInput(shellState.history[nextIdx] ?? "");
  }

  function handleHistoryDown() {
    if (historyCursor === null) return;
    if (historyCursor >= shellState.history.length - 1) {
      setHistoryCursor(null);
      setInput("");
      return;
    }
    const nextIdx = historyCursor + 1;
    setHistoryCursor(nextIdx);
    setInput(shellState.history[nextIdx] ?? "");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      runCommand(input);
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      handleTabComplete();
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      handleHistoryUp();
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      handleHistoryDown();
      return;
    }

    if (e.key === "ArrowRight" && ghostSuffix) {
      const el = inputRef.current;
      if (el && el.selectionStart === input.length) {
        e.preventDefault();
        setInput((prev) => prev + ghostSuffix);
        return;
      }
    }

    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      if (input.trim().length > 0) {
        onStateChange({
          ...shellState,
          entries: [
            ...shellState.entries,
            {
              id: `cancel-${Date.now()}`,
              type: "command",
              prompt,
              text: `${input}^C`,
            },
          ],
        });
      }
      setInput("");
      setSuggestions([]);
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      runCommand("clear");
    }
  }

  function handleMobileKey(keyItem: (typeof MOBILE_KEYS)[number]) {
    inputRef.current?.focus();
    if ("action" in keyItem) {
      if (keyItem.action === "tab") handleTabComplete();
      else if (keyItem.action === "up") handleHistoryUp();
      else if (keyItem.action === "clear") runCommand("clear");
      return;
    }
    setInput((prev) => prev + keyItem.insert);
  }

  return (
    <div
      className={cn(
        "flex flex-col bg-[#09090b] text-zinc-100",
        !embedded && "overflow-hidden rounded-[10px] border border-zinc-800",
        className
      )}
    >
      {/* Pro Terminal Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-zinc-800 bg-[#111114] px-4">
        <div dir="ltr" className="flex items-center gap-2 font-mono text-xs text-zinc-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
          <span>{title}</span>
        </div>

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            title="بازنشانی ترمینال"
            className="focus-ring-geist inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[5px] border border-zinc-800 bg-zinc-900 px-2 text-xs text-zinc-300 transition-colors duration-150 hover:bg-zinc-800 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
            <span>ریست</span>
          </button>
        )}
      </div>

      {/* Scrollable Terminal Body */}
      <div
        dir="ltr"
        onClick={() => inputRef.current?.focus()}
        className="h-80 flex-1 cursor-text overflow-y-auto p-4 font-mono text-[13px] leading-6 text-zinc-100 sm:h-[380px]"
      >
        <div className="space-y-1.5">
          {shellState.entries.map((entry) => {
            if (entry.type === "command") {
              return (
                <div key={entry.id} className="flex flex-wrap items-baseline gap-2">
                  {renderPromptBadge(entry.prompt ?? prompt)}
                  <span className="break-all text-zinc-100">{entry.text}</span>
                </div>
              );
            }

            if (entry.type === "error") {
              return (
                <pre
                  key={entry.id}
                  className="whitespace-pre-wrap break-words font-mono text-rose-400"
                >
                  {entry.text}
                </pre>
              );
            }

            if (entry.type === "hint") {
              return (
                <div
                  key={entry.id}
                  dir="rtl"
                  className="flex items-start gap-2 rounded-[6px] border border-zinc-800 bg-zinc-900/80 px-3 py-2 font-sans text-xs leading-[1.7] text-zinc-300"
                >
                  <Lightbulb
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                    strokeWidth={1.5}
                  />
                  <div>
                    <span className="font-medium text-white">راهنما: </span>
                    {renderBidiText(entry.text)}
                  </div>
                </div>
              );
            }

            // Render Persian prose outputs cleanly in Vazirmatn RTL (never disconnected in mono!)
            if (containsPersian(entry.text)) {
              return (
                <p
                  key={entry.id}
                  dir="rtl"
                  className="whitespace-pre-wrap font-sans text-xs leading-[1.8] text-zinc-300"
                >
                  {entry.text}
                </p>
              );
            }

            return (
              <div
                key={entry.id}
                className="whitespace-pre-wrap break-words font-mono text-xs leading-5"
              >
                {renderColorizedOutput(entry.text)}
              </div>
            );
          })}

          {suggestions.length > 1 && (
            <div className="flex flex-wrap gap-3 py-1 text-sky-400">
              {suggestions.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          )}

          {/* Active Input Line with Fish/Zsh-Style Inline Ghost Suggestion */}
          <div className="flex items-center gap-2 pt-1">
            {renderPromptBadge(prompt)}
            <div className="relative min-w-0 flex-1">
              {ghostSuffix && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre font-mono text-[13px] leading-6"
                >
                  <span className="invisible">{input}</span>
                  <span className="text-zinc-600">{ghostSuffix}</span>
                </div>
              )}
              <input
                ref={inputRef}
                type="text"
                dir="ltr"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setSuggestions([]);
                }}
                onKeyDown={handleKeyDown}
                autoCapitalize="none"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label="خط فرمان ترمینال لینوکس"
                placeholder="help (تکمیل خودکار با Tab یا →)"
                className="relative z-10 w-full bg-transparent font-mono text-[13px] leading-6 text-white caret-emerald-400 placeholder:font-sans placeholder:text-xs placeholder:text-zinc-600 focus:outline-none"
              />
            </div>
          </div>
          <div ref={outputEndRef} />
        </div>
      </div>

      {/* Touch Helper Toolbar — Mobile Only */}
      <div
        dir="ltr"
        className="flex items-center gap-1.5 overflow-x-auto border-t border-zinc-800 bg-[#111114] px-3 py-2 md:hidden"
      >
        {MOBILE_KEYS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => handleMobileKey(item)}
            className="shrink-0 cursor-pointer rounded-[5px] border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-xs text-zinc-300 active:bg-zinc-800"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
