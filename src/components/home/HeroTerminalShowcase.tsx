"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowUpLeft, Terminal } from "lucide-react";
import type { CommandDoc } from "@/types/schema";
import { createInitialShellState, formatPrompt, type ShellState } from "@/lib/vfs/shell-state";
import { executeCommandLine } from "@/lib/vfs/executor";

export interface HeroTerminalShowcaseProps {
  commands: CommandDoc[];
}

const HERO_DEMO_COMMANDS = [
  "ls -la",
  "tree",
  `grep "ERROR" logs/app.log`,
  "uname -a",
] as const;

function containsPersian(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export function HeroTerminalShowcase({ commands }: HeroTerminalShowcaseProps) {
  const [shellState, setShellState] = useState<ShellState>(() => {
    const initial = createInitialShellState({
      welcomeMessage:
        "به ترمینال زنده LinuCMD خوش آمدید — دستور دلخواهتان را تایپ کنید (مثلاً: ls -la یا help)",
    });
    return executeCommandLine("ls -la", initial, commands).nextState;
  });

  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const prompt = formatPrompt(shellState);

  function runCmd(cmd: string) {
    const outcome = executeCommandLine(cmd, shellState, commands);
    setShellState(outcome.nextState);
    setInput("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (input.trim().length === 0) return;
      runCmd(input);
    }
  }

  return (
    <div className="mx-auto w-full">
      {/* Outer Translucent Monochrome Bezel (Inspired by elevated hero window) */}
      <div className="rounded-t-2xl border border-b-0 border-hairline-strong/80 bg-fg/[0.04] p-2 pb-0 shadow-[0_-20px_80px_-20px_rgba(255,255,255,0.12)] backdrop-blur-md">
        <div className="overflow-hidden rounded-t-xl border border-b-0 border-hairline bg-canvas text-fg">
          {/* Terminal Top Bar */}
          <div
            dir="ltr"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-canvas-alt px-4 py-2.5"
          >
            <div className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-fg-muted" strokeWidth={1.75} />
              <span className="font-mono text-xs font-medium text-fg-secondary">
                student@linucmd: ~
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {HERO_DEMO_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCmd(cmd)}
                  className="focus-ring-geist cursor-pointer rounded-[2px] border border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] text-fg-secondary transition-colors duration-150 hover:border-hairline-strong hover:bg-raised hover:text-fg"
                >
                  {cmd}
                </button>
              ))}

              <Link
                href="/playground"
                dir="rtl"
                className="focus-ring-geist ms-1 inline-flex items-center gap-1 rounded-[2px] bg-fg px-2.5 py-0.5 text-[11px] font-semibold text-canvas transition-opacity duration-150 hover:opacity-90"
              >
                <span>آزمایشگاه کامل</span>
                <ArrowUpLeft className="h-3 w-3" strokeWidth={2} />
              </Link>
            </div>
          </div>

          {/* Live Interactive CLI Screen */}
          <div
            dir="ltr"
            onClick={() => inputRef.current?.focus()}
            className="h-64 cursor-text overflow-y-auto px-5 py-4 text-start font-mono text-[13px] leading-6 text-fg sm:h-72"
          >
            <div className="space-y-1.5">
              {shellState.entries.map((entry) => {
                if (entry.type === "command") {
                  return (
                    <div
                      key={entry.id}
                      className="flex flex-wrap items-baseline gap-2"
                    >
                      <span className="shrink-0 font-semibold text-fg">
                        {entry.prompt}
                      </span>
                      <span className="break-all text-fg-secondary">
                        {entry.text}
                      </span>
                    </div>
                  );
                }

                if (entry.type === "error") {
                  return (
                    <pre
                      key={entry.id}
                      className="whitespace-pre-wrap break-words font-mono text-xs text-rose-400"
                    >
                      {entry.text}
                    </pre>
                  );
                }

                if (entry.type === "hint" || containsPersian(entry.text)) {
                  return (
                    <p
                      key={entry.id}
                      dir="rtl"
                      className="whitespace-pre-wrap font-sans text-xs leading-[1.8] text-fg-muted"
                    >
                      {entry.text}
                    </p>
                  );
                }

                return (
                  <pre
                    key={entry.id}
                    className="whitespace-pre-wrap break-words font-mono text-xs leading-5 text-fg-secondary"
                  >
                    {entry.text}
                  </pre>
                );
              })}

              {/* Interactive Input Prompt */}
              <div className="flex items-center gap-2 pt-1">
                <span className="shrink-0 font-semibold text-fg">{prompt}</span>
                <input
                  ref={inputRef}
                  type="text"
                  dir="ltr"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoCapitalize="none"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-label="خط فرمان تعاملی صفحه اصلی"
                  placeholder="تایپ کنید: tree یا help"
                  className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-fg placeholder:font-sans placeholder:text-xs placeholder:text-fg-muted/60 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
