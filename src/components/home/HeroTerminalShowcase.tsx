"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  FileCode2,
  FileText,
  Folder,
  RotateCcw,
} from "lucide-react";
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

const QUICK_SNIPPETS = [
  "ls -la",
  "tree",
  `grep "ERROR" logs/app.log`,
  "uname -a",
] as const;

const SIDEBAR_FILES = [
  { name: "README.md", cmd: "cat README.md", kind: "file" as const },
  { name: "logs/app.log", cmd: "cat logs/app.log", kind: "file" as const },
  { name: "scripts/deploy.sh", cmd: "cat scripts/deploy.sh", kind: "exec" as const },
  { name: "src/", cmd: "ls -la src", kind: "dir" as const },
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
        <span key={i} className="font-semibold text-white">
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
        "LinuxCMD Interactive Shell — هر دستوری می‌خواهید تایپ کنید (مثلاً: tree، ls -la یا help)",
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
      {/* Crisp Luminous Glass Bezel */}
      <div className="rounded-t-2xl border border-b-0 border-zinc-700/70 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-2 pb-0 shadow-[0_-28px_100px_-24px_rgba(255,255,255,0.16)] backdrop-blur-md">
        <div className="overflow-hidden rounded-t-xl border border-b-0 border-zinc-800 bg-[#08080a] text-zinc-100">
          {/* Ultra-Clean Minimal Window Titlebar */}
          <div
            dir="ltr"
            className="flex items-center justify-between border-b border-zinc-800/90 bg-[#0f0f12] px-4 py-2.5"
          >
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>student@linuxcmd</span>
              <span className="text-zinc-600">—</span>
              <span className="text-zinc-300">
                {shellState.cwd.replace("/home/student", "~")}
              </span>
            </div>

            <Link
              href="/playground"
              dir="rtl"
              className="focus-ring-geist inline-flex items-center gap-1 rounded-[3px] bg-white px-2.5 py-1 text-[11px] font-bold text-zinc-950 transition-opacity duration-150 hover:opacity-90"
            >
              <span>آزمایشگاه کامل</span>
              <ArrowUpLeft className="h-3 w-3" strokeWidth={2} />
            </Link>
          </div>

          {/* 2-Pane Modern Workspace: Mini File Explorer + Live Terminal */}
          <div dir="ltr" className="grid lg:grid-cols-[200px_1fr]">
            {/* Left Mini File Explorer (Desktop) */}
            <aside className="hidden flex-col justify-between border-e border-zinc-800/90 bg-[#0c0c0f] p-3 lg:flex">
              <div className="space-y-2">
                <div className="px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Explorer · ~
                </div>
                <div className="space-y-0.5">
                  {SIDEBAR_FILES.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => runCmd(item.cmd)}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-[4px] px-2 py-1.5 text-start font-mono text-xs text-zinc-400 transition-colors duration-150 hover:bg-zinc-800/70 hover:text-zinc-100"
                    >
                      {item.kind === "dir" ? (
                        <Folder
                          className="h-3.5 w-3.5 shrink-0 text-sky-400"
                          strokeWidth={1.6}
                        />
                      ) : item.kind === "exec" ? (
                        <FileCode2
                          className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                          strokeWidth={1.6}
                        />
                      ) : (
                        <FileText
                          className="h-3.5 w-3.5 shrink-0 text-zinc-500"
                          strokeWidth={1.6}
                        />
                      )}
                      <span className="truncate">{item.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-zinc-800/80 pt-2.5 font-mono text-[10px] text-zinc-500">
                Click any file to inspect
              </div>
            </aside>

            {/* Main Live OLED Terminal Body */}
            <div
              ref={bodyRef}
              role="log"
              aria-live="polite"
              onClick={() => {
                setIntroActive(false);
                inputRef.current?.focus();
              }}
              className="h-72 cursor-text overflow-y-auto px-5 py-4 text-start font-mono text-[13px] leading-6 text-zinc-100 sm:h-80"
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
          </div>

          {/* Sleek Bottom Command & Status Bar */}
          <div
            dir="ltr"
            className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/90 bg-[#0f0f12] px-4 py-2 font-mono text-[11px] text-zinc-500"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="me-1 rounded-[2px] bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-200">
                bash
              </span>
              {QUICK_SNIPPETS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runCmd(cmd)}
                  className="cursor-pointer rounded-[2px] px-2 py-0.5 text-[11px] text-zinc-400 transition-colors duration-150 hover:bg-zinc-800 hover:text-zinc-100"
                >
                  {cmd}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleReset}
              title="پخش مجدد"
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-zinc-400 transition-colors duration-150 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
              <span>replay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
