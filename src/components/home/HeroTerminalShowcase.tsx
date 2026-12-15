"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowUpLeft, RotateCcw, Terminal } from "lucide-react";
import type { CommandDoc } from "@/types/schema";
import {
  createInitialShellState,
  formatPrompt,
  type ShellState,
} from "@/lib/vfs/shell-state";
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

const INTRO_SCRIPT = ["ls -la", `grep "ERROR" logs/app.log`] as const;
const TYPE_SPEED_MS = 45;

function containsPersian(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function renderColoredPrompt(promptText: string) {
  const match = promptText.match(/^([^:]+):(.+)\$$/);
  if (!match) {
    return <span className="font-semibold text-emerald-400">{promptText}</span>;
  }
  const [, userHost, cwd] = match;
  return (
    <span className="inline-flex shrink-0 items-baseline gap-1 font-medium">
      <span className="text-emerald-400">{userHost}</span>
      <span className="text-zinc-600">:</span>
      <span className="text-sky-400">{cwd}</span>
      <span className="ms-0.5 text-zinc-400">❯</span>
    </span>
  );
}

function renderColoredCommand(cmd: string) {
  const parts = cmd.split(/(\s+)/);
  let seenWord = false;
  return parts.map((part, i) => {
    if (/^\s+$/.test(part)) return part;
    if (!seenWord) {
      seenWord = true;
      return (
        <span key={i} className="font-semibold text-zinc-100">
          {part}
        </span>
      );
    }
    if (part.startsWith("-")) {
      return (
        <span key={i} className="text-amber-300">
          {part}
        </span>
      );
    }
    if (part === "|" || part === ">" || part === ">>" || part === "&&") {
      return (
        <span key={i} className="font-semibold text-violet-400">
          {part}
        </span>
      );
    }
    if (part.startsWith('"') || part.startsWith("'")) {
      return (
        <span key={i} className="text-emerald-300">
          {part}
        </span>
      );
    }
    return (
      <span key={i} className="text-zinc-300">
        {part}
      </span>
    );
  });
}

function renderColorizedOutput(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const isDir = /^d[rwx-]{9}/.test(line);
    const isExec = /^-[rwx-]{2}x/.test(line);
    const hasError = /\bERROR\b/.test(line);
    const hasWarn = /\bWARN(ING)?\b/i.test(line);

    let colorClass = "text-zinc-300";
    if (hasError) colorClass = "text-rose-400";
    else if (hasWarn) colorClass = "text-amber-300";
    else if (isDir) colorClass = "text-sky-300";
    else if (isExec) colorClass = "text-emerald-300";

    return (
      <div key={i} className={colorClass}>
        {line || "\u00A0"}
      </div>
    );
  });
}

export function HeroTerminalShowcase({ commands }: HeroTerminalShowcaseProps) {
  const [shellState, setShellState] = useState<ShellState>(() =>
    createInitialShellState({
      welcomeMessage:
        "LinuCMD Interactive Shell — دستور دلخواهتان را تایپ کنید (مثلاً: tree، ls -la یا help)",
    })
  );

  const [input, setInput] = useState("");
  const [inView, setInView] = useState(false);
  const [introActive, setIntroActive] = useState(true);
  const [introStep, setIntroStep] = useState(0);
  const [typedChars, setTypedChars] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Start typewriter animation when terminal enters viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Letter-by-letter typewriter intro (auto-executes real VFS commands)
  useEffect(() => {
    if (!inView || !introActive) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setShellState((prev) => {
        let next = prev;
        for (const cmd of INTRO_SCRIPT) {
          next = executeCommandLine(cmd, next, commands).nextState;
        }
        return next;
      });
      setIntroActive(false);
      return;
    }

    if (introStep >= INTRO_SCRIPT.length) {
      setIntroActive(false);
      return;
    }

    const currentCmd = INTRO_SCRIPT[introStep]!;
    const isTyping = typedChars < currentCmd.length;

    const timer = window.setTimeout(
      () => {
        if (isTyping) {
          setTypedChars((c) => c + 1);
        } else {
          setShellState(
            (prev) => executeCommandLine(currentCmd, prev, commands).nextState
          );
          setIntroStep((s) => s + 1);
          setTypedChars(0);
        }
      },
      isTyping ? TYPE_SPEED_MS : 360
    );

    return () => window.clearTimeout(timer);
  }, [commands, inView, introActive, introStep, typedChars]);

  // Auto-scroll terminal body
  useEffect(() => {
    const el = bodyRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [shellState.entries.length, typedChars]);

  const prompt = formatPrompt(shellState);
  const activeTypingText =
    introActive && introStep < INTRO_SCRIPT.length
      ? INTRO_SCRIPT[introStep]!.slice(0, typedChars)
      : null;

  function runCmd(cmd: string) {
    setIntroActive(false);
    const outcome = executeCommandLine(cmd, shellState, commands);
    setShellState(outcome.nextState);
    setInput("");
  }

  function handleReset() {
    setShellState(
      createInitialShellState({
        welcomeMessage: "ترمینال بازنشانی شد. دستور جدیدی امتحان کنید!",
      })
    );
    setInput("");
    setIntroStep(0);
    setTypedChars(0);
    setIntroActive(true);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (input.trim().length === 0) return;
      runCmd(input);
    }
  }

  return (
    <div ref={containerRef} className="mx-auto w-full">
      {/* Outer Translucent Architectural Bezel */}
      <div className="rounded-t-2xl border border-b-0 border-zinc-700/60 bg-zinc-900/50 p-2 pb-0 shadow-[0_-24px_90px_-20px_rgba(255,255,255,0.14)] backdrop-blur-md">
        <div className="overflow-hidden rounded-t-xl border border-b-0 border-zinc-800 bg-[#09090b] text-zinc-100">
          {/* Pro Terminal Top Bar */}
          <div
            dir="ltr"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/90 bg-[#111114] px-4 py-2.5"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-[3px] border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 font-mono text-[11px] text-zinc-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                <Terminal className="h-3 w-3 text-zinc-400" strokeWidth={1.75} />
                <span>student@linucmd</span>
                <span className="text-zinc-500">·</span>
                <span className="text-sky-400">bash</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {HERO_DEMO_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCmd(cmd)}
                  className="focus-ring-geist cursor-pointer rounded-[3px] border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition-colors duration-150 hover:border-zinc-600 hover:bg-zinc-800 hover:text-white"
                >
                  $ {cmd}
                </button>
              ))}

              <button
                type="button"
                onClick={handleReset}
                title="پخش مجدد و بازنشانی"
                aria-label="بازنشانی ترمینال"
                className="focus-ring-geist inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[3px] border border-zinc-800 bg-zinc-900/80 text-zinc-400 transition-colors duration-150 hover:border-zinc-600 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
              </button>

              <Link
                href="/playground"
                dir="rtl"
                className="focus-ring-geist ms-1 inline-flex items-center gap-1 rounded-[3px] bg-white px-2.5 py-1 text-[11px] font-bold text-zinc-950 transition-opacity duration-150 hover:opacity-90"
              >
                <span>آزمایشگاه کامل</span>
                <ArrowUpLeft className="h-3 w-3" strokeWidth={2} />
              </Link>
            </div>
          </div>

          {/* Live Interactive CLI Screen */}
          <div
            ref={bodyRef}
            role="log"
            aria-live="polite"
            dir="ltr"
            onClick={() => {
              setIntroActive(false);
              inputRef.current?.focus();
            }}
            className="h-72 cursor-text overflow-y-auto bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.025),transparent_60%)] px-5 py-4 text-start font-mono text-[13px] leading-6 text-zinc-100 sm:h-80"
          >
            <div className="space-y-1.5">
              {shellState.entries.map((entry) => {
                if (entry.type === "command") {
                  return (
                    <div
                      key={entry.id}
                      className="flex flex-wrap items-baseline gap-2"
                    >
                      {renderColoredPrompt(entry.prompt ?? prompt)}
                      <span className="break-all">
                        {renderColoredCommand(entry.text)}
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
                      className="whitespace-pre-wrap font-sans text-xs leading-[1.8] text-zinc-400"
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

              {/* Typewriter Auto-Typing Line OR Live Interactive Prompt */}
              {activeTypingText !== null ? (
                <div className="flex flex-wrap items-baseline gap-2 pt-1">
                  {renderColoredPrompt(prompt)}
                  <span className="break-all">
                    {renderColoredCommand(activeTypingText)}
                    <span
                      aria-hidden="true"
                      className="animate-pulse-soft ms-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-emerald-400"
                    />
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 pt-1">
                  {renderColoredPrompt(prompt)}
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
                    className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-white caret-emerald-400 placeholder:font-sans placeholder:text-xs placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Authentic tmux-style Bottom Status Bar */}
          <div
            dir="ltr"
            className="flex items-center justify-between border-t border-zinc-800/90 bg-[#111114] px-4 py-1.5 font-mono text-[11px] text-zinc-500"
          >
            <div className="flex items-center gap-3">
              <span className="rounded-[2px] bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-200">
                [0] 0:bash*
              </span>
              <span className="hidden sm:inline">VFS · 30 commands ready</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline">UTF-8</span>
              <span className="text-zinc-400">
                cwd: {shellState.cwd.replace("/home/student", "~")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
