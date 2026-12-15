"use client";

import { useState } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { cn } from "@/lib/utils";

interface PermTriple {
  read: boolean;
  write: boolean;
  exec: boolean;
}

interface PermState {
  owner: PermTriple;
  group: PermTriple;
  others: PermTriple;
}

const PRESETS: { code: string; labelFa: string; state: PermState }[] = [
  {
    code: "600",
    labelFa: "کلید خصوصی",
    state: {
      owner: { read: true, write: true, exec: false },
      group: { read: false, write: false, exec: false },
      others: { read: false, write: false, exec: false },
    },
  },
  {
    code: "644",
    labelFa: "فایل معمولی",
    state: {
      owner: { read: true, write: true, exec: false },
      group: { read: true, write: false, exec: false },
      others: { read: true, write: false, exec: false },
    },
  },
  {
    code: "755",
    labelFa: "اسکریپت و پوشه",
    state: {
      owner: { read: true, write: true, exec: true },
      group: { read: true, write: false, exec: true },
      others: { read: true, write: false, exec: true },
    },
  },
  {
    code: "700",
    labelFa: "پوشه خصوصی",
    state: {
      owner: { read: true, write: true, exec: true },
      group: { read: false, write: false, exec: false },
      others: { read: false, write: false, exec: false },
    },
  },
];

function tripleToDigit(t: PermTriple): number {
  return (t.read ? 4 : 0) + (t.write ? 2 : 0) + (t.exec ? 1 : 0);
}

function tripleToSymbolic(t: PermTriple): string {
  return `${t.read ? "r" : "-"}${t.write ? "w" : "-"}${t.exec ? "x" : "-"}`;
}

function describeTriple(t: PermTriple): string {
  if (t.read && t.write && t.exec) return "دسترسی کامل";
  const parts: string[] = [];
  if (t.read) parts.push("خواندن");
  if (t.write) parts.push("نوشتن");
  if (t.exec) parts.push("اجرا");
  return parts.length > 0 ? parts.join(" و ") : "بدون دسترسی";
}

const ROWS: { key: keyof PermState; titleFa: string; code: string }[] = [
  { key: "owner", titleFa: "مالک", code: "u" },
  { key: "group", titleFa: "گروه", code: "g" },
  { key: "others", titleFa: "سایرین", code: "o" },
];

const BITS: { key: keyof PermTriple; labelFa: string; symbol: string }[] = [
  { key: "read", labelFa: "خواندن", symbol: "r" },
  { key: "write", labelFa: "نوشتن", symbol: "w" },
  { key: "exec", labelFa: "اجرا", symbol: "x" },
];

export function ChmodCalculator() {
  const [perms, setPerms] = useState<PermState>(PRESETS[2]!.state);
  const [targetName, setTargetName] = useState("deploy.sh");

  const octal = `${tripleToDigit(perms.owner)}${tripleToDigit(perms.group)}${tripleToDigit(perms.others)}`;
  const symbolic = `-${tripleToSymbolic(perms.owner)}${tripleToSymbolic(perms.group)}${tripleToSymbolic(perms.others)}`;
  const safeTarget = targetName.trim() || "file.sh";
  const command = `chmod ${octal} ${safeTarget}`;

  function toggleBit(group: keyof PermState, bit: keyof PermTriple) {
    setPerms((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [bit]: !prev[group][bit],
      },
    }));
  }

  return (
    <div className="space-y-10">
      {/* Hero Readout */}
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        <div dir="ltr" className="flex items-baseline justify-center gap-4">
          <span className="font-mono text-6xl font-bold tracking-tight tabular-nums text-fg sm:text-7xl">
            {octal}
          </span>
          <span className="font-mono text-lg text-fg-muted sm:text-xl">
            {symbolic}
          </span>
        </div>
        <p className="text-sm text-fg-secondary">
          مالک: <span className="font-medium text-fg">{describeTriple(perms.owner)}</span>
          <span className="mx-2 text-fg-muted">·</span>
          گروه: <span className="font-medium text-fg">{describeTriple(perms.group)}</span>
          <span className="mx-2 text-fg-muted">·</span>
          سایرین: <span className="font-medium text-fg">{describeTriple(perms.others)}</span>
        </p>
      </div>

      {/* Minimal 3-Row Tactile Toggle Matrix */}
      <div className="mx-auto max-w-2xl divide-y divide-hairline border-y border-hairline">
        {ROWS.map((row) => {
          const digit = tripleToDigit(perms[row.key]);
          return (
            <div
              key={row.key}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div className="flex w-24 items-baseline gap-2">
                <span className="text-sm font-semibold text-fg">
                  {row.titleFa}
                </span>
                <span dir="ltr" className="font-mono text-xs text-fg-muted">
                  ({row.code})
                </span>
              </div>

              <div className="flex flex-1 items-center justify-center gap-2">
                {BITS.map((bit) => {
                  const checked = perms[row.key][bit.key];
                  return (
                    <button
                      key={bit.key}
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      onClick={() => toggleBit(row.key, bit.key)}
                      className={cn(
                        "focus-ring-geist inline-flex h-9 min-w-[84px] cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border px-3 text-xs transition-all duration-150",
                        checked
                          ? "border-fg bg-fg font-semibold text-canvas"
                          : "border-hairline bg-transparent text-fg-secondary hover:border-hairline-strong hover:text-fg"
                      )}
                    >
                      <span>{bit.labelFa}</span>
                      <span dir="ltr" className="font-mono text-[11px] opacity-70">
                        {bit.symbol}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span
                dir="ltr"
                className="w-8 text-end font-mono text-lg font-bold tabular-nums text-fg"
              >
                {digit}
              </span>
            </div>
          );
        })}
      </div>

      {/* Output Command Bar + Quick Presets */}
      <div className="mx-auto max-w-2xl space-y-4">
        <div
          dir="ltr"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-hairline bg-canvas-alt px-4 py-3"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="select-none font-mono text-sm text-fg-muted">$</span>
            <span className="font-mono text-sm font-semibold text-fg">
              chmod {octal}
            </span>
            <input
              type="text"
              dir="ltr"
              value={targetName}
              onChange={(e) => setTargetName(e.target.value)}
              aria-label="نام فایل هدف"
              placeholder="deploy.sh"
              className="min-w-0 flex-1 border-b border-dashed border-hairline-strong bg-transparent font-mono text-sm text-fg-secondary focus:border-fg focus:text-fg focus:outline-none"
            />
          </div>
          <div dir="rtl">
            <CopyButton text={command} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-fg-muted">الگوهای رایج:</span>
          {PRESETS.map((preset) => {
            const active = octal === preset.code;
            return (
              <button
                key={preset.code}
                type="button"
                onClick={() => setPerms(preset.state)}
                className={cn(
                  "focus-ring-geist inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[2px] px-2.5 text-xs transition-colors duration-150",
                  active
                    ? "bg-fg font-semibold text-canvas"
                    : "text-fg-secondary hover:bg-raised hover:text-fg"
                )}
              >
                <span>{preset.labelFa}</span>
                <span dir="ltr" className="font-mono text-[11px] opacity-75">
                  {preset.code}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
