import type { VfsNode } from "@/types/schema";
import { cloneVfs, getDefaultPlaygroundVfs } from "@/lib/vfs/vfs-core";

export interface TerminalEntry {
  id: string;
  type: "command" | "output" | "error" | "hint";
  text: string;
  prompt?: string;
}

export interface ShellState {
  vfs: VfsNode;
  cwd: string;
  prevCwd: string;
  user: string;
  hostname: string;
  homeDir: string;
  history: string[];
  entries: TerminalEntry[];
}

export function formatPrompt(state: Pick<ShellState, "user" | "hostname" | "cwd" | "homeDir">): string {
  const displayPath =
    state.cwd === state.homeDir
      ? "~"
      : state.cwd.startsWith(`${state.homeDir}/`)
        ? `~${state.cwd.slice(state.homeDir.length)}`
        : state.cwd;
  return `${state.user}@${state.hostname}:${displayPath}$`;
}

export function createInitialShellState(options?: {
  initialVfs?: VfsNode;
  initialCwd?: string;
  welcomeMessage?: string;
}): ShellState {
  const homeDir = "/home/student";
  const cwd = options?.initialCwd ?? homeDir;
  const vfs = cloneVfs(options?.initialVfs ?? getDefaultPlaygroundVfs());
  const welcome =
    options?.welcomeMessage ??
    "LinuxCMD Interactive Shell v1.0 — برای دیدن لیست دستورات بنویسید: help";

  return {
    vfs,
    cwd,
    prevCwd: cwd,
    user: "student",
    hostname: "linuxcmd",
    homeDir,
    history: [],
    entries: welcome
      ? [
          {
            id: "welcome-0",
            type: "output",
            text: welcome,
          },
        ]
      : [],
  };
}
