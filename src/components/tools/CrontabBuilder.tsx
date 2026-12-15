"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { cn, toFarsiDigits } from "@/lib/utils";

const CRON_PRESETS = [
  { expr: "*/5 * * * *", labelFa: "هر ۵ دقیقه" },
  { expr: "0 * * * *", labelFa: "ابتدای هر ساعت" },
  { expr: "0 3 * * *", labelFa: "هر شب ساعت ۳" },
  { expr: "0 9 * * 1", labelFa: "دوشنبه‌ها ساعت ۹" },
  { expr: "0 0 1 * *", labelFa: "اول هر ماه" },
] as const;

const WEEKDAYS_FA: Record<string, string> = {
  "0": "یکشنبه",
  "7": "یکشنبه",
  "1": "دوشنبه",
  "2": "سه‌شنبه",
  "3": "چهارشنبه",
  "4": "پنج‌شنبه",
  "5": "جمعه",
  "6": "شنبه",
};

function explainCronFa(expr: string): { ok: boolean; text: string } {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) {
    return {
      ok: false,
      text: "عبارت کرون باید دقیقاً ۵ بخش داشته باشد",
    };
  }

  const [min, hour, dom, month, dow] = parts as [
    string,
    string,
    string,
    string,
    string,
  ];

  const pieces: string[] = [];

  if (min === "*" && hour === "*") {
    pieces.push("هر دقیقه");
  } else if (min.startsWith("*/") && hour === "*") {
    pieces.push(`هر ${toFarsiDigits(min.slice(2))} دقیقه یک‌بار`);
  } else if (hour.startsWith("*/")) {
    pieces.push(
      `هر ${toFarsiDigits(hour.slice(2))} ساعت در دقیقه ${toFarsiDigits(min)}`
    );
  } else if (hour === "*") {
    pieces.push(`هر ساعت در دقیقه ${toFarsiDigits(min)}`);
  } else {
    const hh = hour.padStart(2, "0");
    const mm = min.padStart(2, "0");
    pieces.push(`ساعت ${toFarsiDigits(hh)}:${toFarsiDigits(mm)}`);
  }

  if (dom !== "*") {
    pieces.push(`روز ${toFarsiDigits(dom)} ماه`);
  }

  if (month !== "*") {
    pieces.push(`ماه ${toFarsiDigits(month)}`);
  }

  if (dow !== "*") {
    const dayName = WEEKDAYS_FA[dow];
    pieces.push(dayName ? `هر ${dayName}` : `روز هفته ${toFarsiDigits(dow)}`);
  } else if (dom === "*" && month === "*" && hour !== "*") {
    pieces.push("هر روز");
  }

  return {
    ok: true,
    text: `«${pieces.join("، ")}»`,
  };
}

const FIELDS = [
  { name: "دقیقه", range: "0–59" },
  { name: "ساعت", range: "0–23" },
  { name: "روز ماه", range: "1–31" },
  { name: "ماه", range: "1–12" },
  { name: "روز هفته", range: "0–6" },
] as const;

export function CrontabBuilder() {
  const [expression, setExpression] = useState("0 3 * * *");
  const [command, setCommand] = useState("/home/student/backup.sh");
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const parts = useMemo(() => {
    const split = expression.trim().split(/\s+/);
    return [
      split[0] ?? "*",
      split[1] ?? "*",
      split[2] ?? "*",
      split[3] ?? "*",
      split[4] ?? "*",
    ];
  }, [expression]);

  const explanation = useMemo(() => explainCronFa(expression), [expression]);
  const fullLine = `${expression.trim()} ${command.trim() || "/path/to/script.sh"}`;

  function updateField(index: number, value: string) {
    const next = [...parts];
    next[index] = value.trim() || "*";
    setExpression(next.join(" "));
  }

  return (
    <div className="space-y-10">
      {/* Crontab.guru-Style Hero Sentence */}
      <div className="py-4 text-center">
        <p
          className={cn(
            "text-2xl font-bold leading-[1.6] sm:text-3xl",
            explanation.ok ? "text-fg" : "text-rose-500"
          )}
        >
          {explanation.text}
        </p>
      </div>

      {/* Giant Centered 5-Part Interactive Expression */}
      <div
        dir="ltr"
        className="mx-auto grid max-w-2xl grid-cols-5 gap-3 sm:gap-4"
      >
        {FIELDS.map((field, idx) => {
          const isFocused = focusedIndex === idx;
          return (
            <label
              key={field.name}
              className="flex cursor-text flex-col items-center gap-2"
            >
              <input
                type="text"
                value={parts[idx]}
                onFocus={() => setFocusedIndex(idx)}
                onBlur={() => setFocusedIndex(null)}
                onChange={(e) => updateField(idx, e.target.value)}
                aria-label={field.name}
                className={cn(
                  "w-full border-b-2 bg-transparent pb-2 text-center font-mono text-3xl font-bold text-fg transition-colors duration-150 focus:outline-none sm:text-4xl",
                  isFocused ? "border-fg" : "border-hairline hover:border-hairline-strong"
                )}
              />
              <span
                dir="rtl"
                className={cn(
                  "text-xs font-medium transition-colors duration-150",
                  isFocused ? "text-fg" : "text-fg-secondary"
                )}
              >
                {field.name}
              </span>
              <span className="font-mono text-[10px] text-fg-muted">
                {field.range}
              </span>
            </label>
          );
        })}
      </div>

      {/* Output Line + Quick Presets */}
      <div className="mx-auto max-w-2xl space-y-4">
        <div
          dir="ltr"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-hairline bg-canvas-alt px-4 py-3"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="shrink-0 font-mono text-sm font-semibold text-fg">
              {expression.trim()}
            </span>
            <input
              type="text"
              dir="ltr"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              aria-label="مسیر اسکریپت یا دستور"
              placeholder="/home/student/backup.sh"
              className="min-w-0 flex-1 border-b border-dashed border-hairline-strong bg-transparent font-mono text-sm text-fg-secondary focus:border-fg focus:text-fg focus:outline-none"
            />
          </div>
          <div dir="rtl">
            <CopyButton text={fullLine} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-fg-muted">الگوهای رایج:</span>
          {CRON_PRESETS.map((preset) => {
            const active = expression.trim() === preset.expr;
            return (
              <button
                key={preset.expr}
                type="button"
                onClick={() => setExpression(preset.expr)}
                className={cn(
                  "focus-ring-geist h-7 cursor-pointer rounded-[2px] px-2.5 text-xs transition-colors duration-150",
                  active
                    ? "bg-fg font-semibold text-canvas"
                    : "text-fg-secondary hover:bg-raised hover:text-fg"
                )}
              >
                {preset.labelFa}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
