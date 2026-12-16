"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Eraser,
  RotateCcw,
  ScanSearch,
  Terminal,
} from "lucide-react";
import type { CommandDoc } from "@/types/schema";
import { CommandAnatomy } from "@/components/anatomy/CommandAnatomy";
import { TerminalWindow } from "@/components/terminal/TerminalWindow";
import { FileTreePreview } from "@/components/terminal/FileTreePreview";
import { createInitialShellState, type ShellState } from "@/lib/vfs/shell-state";
import { executeCommandLine, type ExecutionOutcome } from "@/lib/vfs/executor";
import {
  isCommandRunnableInVfs,
  SUPPORTED_COMMAND_NAMES,
} from "@/lib/vfs/commands";
import { PLAYGROUND_PRESETS, type PlaygroundPreset } from "@/lib/vfs/presets";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface PlaygroundClientProps {
  commands: CommandDoc[];
}

export function PlaygroundClient({ commands }: PlaygroundClientProps) {
  const searchParams = useSearchParams();
  const queryCmd = searchParams.get("cmd")?.trim() ?? "";

  const [activePresetId, setActivePresetId] = useState<string>(
    PLAYGROUND_PRESETS[0]?.id ?? "web-project"
  );
  const [showCommandsRef, setShowCommandsRef] = useState(false);

  const activePreset: PlaygroundPreset =
    PLAYGROUND_PRESETS.find((p) => p.id === activePresetId) ??
    PLAYGROUND_PRESETS[0]!;

  const [shellState, setShellState] = useState<ShellState>(() =>
    createInitialShellState({
      initialVfs: activePreset.vfs,
      welcomeMessage: activePreset.welcomeFa,
    })
  );

  const [inspectedCmd, setInspectedCmd] = useState<string>(
    queryCmd || "ls -la"
  );

  const lastAppliedQueryRef = useRef<string>("");

  useEffect(() => {
    if (!queryCmd || lastAppliedQueryRef.current === queryCmd) return;
    lastAppliedQueryRef.current = queryCmd;
    setInspectedCmd(queryCmd);
    if (isCommandRunnableInVfs(queryCmd)) {
      setShellState((prev) => {
        const outcome = executeCommandLine(queryCmd, prev, commands);
        return outcome.nextState;
      });
    }
  }, [commands, queryCmd]);

  function runCmd(cmd: string) {
    const outcome = executeCommandLine(cmd, shellState, commands);
    setShellState(outcome.nextState);
    setInspectedCmd(cmd);
  }

  function handleTerminalExecuted(outcome: ExecutionOutcome) {
    if (outcome.lastCommand.trim().length > 0) {
      setInspectedCmd(outcome.lastCommand);
    }
  }

  function handleSelectPreset(preset: PlaygroundPreset) {
    setActivePresetId(preset.id);
    setShellState(
      createInitialShellState({
        initialVfs: preset.vfs,
        welcomeMessage: preset.welcomeFa,
      })
    );
    setInspectedCmd(preset.quickCommands[0] ?? "ls -la");
  }

  function handleSelectTreePath(absPath: string, type: "file" | "dir") {
    const relative = absPath.startsWith(`${shellState.cwd}/`)
      ? absPath.slice(shellState.cwd.length + 1)
      : absPath === shellState.homeDir
        ? "~"
        : absPath;

    if (type === "dir") {
      runCmd(`cd ${relative}`);
    } else {
      runCmd(`cat ${relative}`);
    }
  }

  function handleClear() {
    runCmd("clear");
  }

  function handleReset() {
    setShellState(
      createInitialShellState({
        initialVfs: activePreset.vfs,
        welcomeMessage: "فایل‌سیستم محیط فعلی به حالت اولیه بازنشانی شد.",
      })
    );
    setInspectedCmd(activePreset.quickCommands[0] ?? "ls -la");
  }

  return (
    <div className="space-y-6">
      {/* Environment Presets & Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="انتخاب محیط تمرینی"
          className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-canvas-alt p-1"
        >
          {PLAYGROUND_PRESETS.map((preset) => {
            const isActive = preset.id === activePreset.id;
            return (
              <button
                key={preset.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectPreset(preset)}
                className={cn(
                  "focus-ring-geist cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150",
                  isActive
                    ? "bg-surface text-fg shadow-xs"
                    : "text-fg-secondary hover:text-fg"
                )}
              >
                {preset.titleFa}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCommandsRef((prev) => !prev)}
            aria-expanded={showCommandsRef}
            className="focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg"
          >
            <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>
              دستورات پشتیبانی‌شده ({toFarsiDigits(SUPPORTED_COMMAND_NAMES.length)})
            </span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-150",
                showCommandsRef && "rotate-180"
              )}
              strokeWidth={1.75}
            />
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 text-xs text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg"
          >
            <Eraser className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>پاک کردن</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 text-xs text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>شروع مجدد</span>
          </button>
        </div>
      </div>

      {/* Collapsible Supported Commands Reference Strip */}
      {showCommandsRef && (
        <div className="rounded-xl border border-hairline bg-surface p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-fg">
              کلیک روی هر دستور راهنمای فارسی آن را در ترمینال نشان می‌دهد:
            </span>
            <span dir="ltr" className="font-mono text-[11px] text-fg-muted">
              | &nbsp; &gt; &nbsp; &gt;&gt; &nbsp; &amp;&amp; &nbsp; ; &nbsp; Tab
            </span>
          </div>
          <div dir="ltr" className="flex flex-wrap gap-1.5">
            {SUPPORTED_COMMAND_NAMES.map((cmdName) => (
              <button
                key={cmdName}
                type="button"
                onClick={() =>
                  runCmd(
                    cmdName === "clear" || cmdName === "help"
                      ? cmdName
                      : `man ${cmdName}`
                  )
                }
                className="focus-ring-geist cursor-pointer rounded-md border border-hairline bg-canvas-alt px-2 py-1 font-mono text-xs text-fg-secondary transition-colors duration-150 hover:border-hairline-strong hover:bg-raised hover:text-fg"
              >
                {cmdName}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Unified Equal-Height Workspace Window */}
      <div className="grid overflow-hidden rounded-xl border border-hairline bg-canvas lg:h-[460px] lg:grid-cols-[250px_1fr]">
        <FileTreePreview
          vfs={shellState.vfs}
          cwd={shellState.cwd}
          rootDisplayPath="/home/student"
          embedded
          onSelectPath={handleSelectTreePath}
          className="border-b border-hairline lg:border-b-0 lg:border-e"
        />

        <TerminalWindow
          shellState={shellState}
          onStateChange={setShellState}
          onCommandExecuted={handleTerminalExecuted}
          commandsDocs={commands}
          title={`student@linuxcmd — ${activePreset.titleFa}`}
          embedded
          className="min-w-0"
        />
      </div>

      {/* Tailored Quick Commands for Active Environment */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="me-1 text-xs font-medium text-fg-muted">
          پیشنهاد این محیط:
        </span>
        {activePreset.quickCommands.map((cmd) => (
          <button
            key={cmd}
            type="button"
            dir="ltr"
            onClick={() => runCmd(cmd)}
            className="focus-ring-geist h-7 cursor-pointer rounded-md border border-hairline bg-surface px-2.5 font-mono text-xs text-fg-secondary transition-colors duration-150 hover:border-hairline-strong hover:bg-raised hover:text-fg"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Free-Form Live Command Anatomy Inspector */}
      <section className="space-y-3 border-t border-hairline pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-fg">
              <ScanSearch className="h-4 w-4 text-fg-muted" strokeWidth={1.75} />
              <span>کالبدشکاف آزاد دستورات</span>
            </h2>
            <p className="text-xs text-fg-muted">
              هر دستور لینوکسی (حتی خارج از شبیه‌ساز مثل{" "}
              <code dir="ltr" className="font-mono text-fg-secondary">
                tar -xzvf
              </code>{" "}
              یا{" "}
              <code dir="ltr" className="font-mono text-fg-secondary">
                sudo ss -tulnp
              </code>
              ) را اینجا بنویسید تا بخش‌به‌بخش توضیح داده شود
            </p>
          </div>
        </div>

        <div
          dir="ltr"
          className="flex items-center gap-2 rounded-lg border border-hairline bg-surface px-3 py-2 focus-within:border-brand-border"
        >
          <span
            aria-hidden="true"
            className="select-none font-mono text-xs text-fg-muted"
          >
            $
          </span>
          <input
            type="text"
            dir="ltr"
            value={inspectedCmd}
            onChange={(e) => setInspectedCmd(e.target.value)}
            placeholder="sudo ss -tulnp"
            aria-label="وارد کردن دستور برای کالبدشکافی"
            spellCheck={false}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent font-mono text-sm text-fg placeholder:text-fg-muted/60 focus:outline-none"
          />
        </div>

        <CommandAnatomy command={inspectedCmd} commands={commands} />
      </section>
    </div>
  );
}
