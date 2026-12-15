"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { cn, toFarsiDigits } from "@/lib/utils";

const SAMPLE_TEXT = `2026-12-15 08:12:04 INFO  Server listening on 127.0.0.1:8080
2026-12-15 08:14:22 ERROR Database timeout (retry=3)
2026-12-15 08:15:10 WARN  Memory usage 88% on node-01
2026-12-15 08:16:45 ERROR Auth failed for user admin@example.com
2026-12-15 08:19:01 INFO  Health check passed in 14ms`;

const REGEX_PRESETS = [
  { label: "خطاها و هشدارها", pattern: "(ERROR|WARN)" },
  { label: "آدرس‌های IP", pattern: "\\d{1,3}(\\.\\d{1,3}){3}" },
  { label: "ایمیل‌ها", pattern: "[\\w.-]+@[\\w.-]+\\.[a-z]{2,}" },
  { label: "ساعت رویداد", pattern: "\\d{2}:\\d{2}:\\d{2}" },
] as const;

export function RegexGrepTester() {
  const [pattern, setPattern] = useState("(ERROR|WARN)");
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [invertMatch, setInvertMatch] = useState(false);
  const [text, setText] = useState(SAMPLE_TEXT);

  const result = useMemo(() => {
    const lines = text.split("\n");
    if (!pattern) {
      return { error: null, matchedLines: lines, totalMatches: lines.length };
    }
    try {
      const regex = new RegExp(pattern, ignoreCase ? "i" : "");
      const matched = lines.filter((line) => {
        const hit = regex.test(line);
        return invertMatch ? !hit : hit;
      });
      return { error: null, matchedLines: matched, totalMatches: matched.length };
    } catch {
      return {
        error: "الگوی Regex معتبر نیست (مثلاً پرانتز یا براکت باز مانده است).",
        matchedLines: [] as string[],
        totalMatches: 0,
      };
    }
  }, [ignoreCase, invertMatch, pattern, text]);

  const grepFlags = `-E${ignoreCase ? "i" : ""}${invertMatch ? "v" : ""}`;
  const grepCommand = `grep ${grepFlags} '${pattern || "PATTERN"}' app.log`;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Pattern Input + Flags */}
      <div className="space-y-3">
        <div
          dir="ltr"
          className="flex flex-wrap items-center gap-2 rounded-md border border-hairline bg-surface px-3.5 py-2.5 focus-within:border-fg"
        >
          <span className="select-none font-mono text-sm text-fg-muted">/</span>
          <input
            type="text"
            dir="ltr"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            aria-label="الگوی Regex"
            placeholder="(ERROR|WARN)"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent font-mono text-sm font-semibold text-fg focus:outline-none"
          />
          <span className="select-none font-mono text-sm text-fg-muted">
            /{ignoreCase ? "i" : ""}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {REGEX_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPattern(p.pattern)}
                className={cn(
                  "focus-ring-geist h-7 cursor-pointer rounded-[2px] px-2.5 text-xs transition-colors duration-150",
                  pattern === p.pattern
                    ? "bg-fg font-semibold text-canvas"
                    : "text-fg-secondary hover:bg-raised hover:text-fg"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIgnoreCase((v) => !v)}
              className={cn(
                "focus-ring-geist h-7 cursor-pointer rounded-[2px] border px-2.5 font-mono text-xs transition-colors duration-150",
                ignoreCase
                  ? "border-fg bg-fg font-semibold text-canvas"
                  : "border-hairline text-fg-secondary hover:text-fg"
              )}
            >
              -i
            </button>
            <button
              type="button"
              onClick={() => setInvertMatch((v) => !v)}
              className={cn(
                "focus-ring-geist h-7 cursor-pointer rounded-[2px] border px-2.5 font-mono text-xs transition-colors duration-150",
                invertMatch
                  ? "border-fg bg-fg font-semibold text-canvas"
                  : "border-hairline text-fg-secondary hover:text-fg"
              )}
            >
              -v
            </button>
          </div>
        </div>
      </div>

      {/* Input Text + Live Filtered Output */}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className="block text-xs font-medium text-fg-muted">
            متن ورودی (قابل ویرایش)
          </span>
          <textarea
            dir="ltr"
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            className="focus-ring-geist w-full rounded-md border border-hairline bg-surface p-3 font-mono text-xs leading-6 text-fg"
          />
        </label>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-fg-muted">
            <span>خطوط منطبق</span>
            <span className="tabular-nums font-medium text-fg">
              {toFarsiDigits(result.totalMatches)} خط
            </span>
          </div>
          <div
            dir="ltr"
            className="h-[190px] overflow-y-auto rounded-md border border-hairline bg-canvas-alt p-3 font-mono text-xs leading-6 text-fg"
          >
            {result.error ? (
              <p dir="rtl" className="font-sans text-xs text-rose-400">
                {result.error}
              </p>
            ) : result.matchedLines.length === 0 ? (
              <p dir="rtl" className="font-sans text-xs text-fg-muted">
                هیچ خطی با این الگو منطبق نشد.
              </p>
            ) : (
              result.matchedLines.map((line, i) => (
                <div key={i} className="whitespace-pre-wrap break-all">
                  {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Ready-to-Copy grep Command */}
      <div
        dir="ltr"
        className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-hairline bg-canvas-alt px-4 py-3"
      >
        <code className="min-w-0 overflow-x-auto whitespace-nowrap font-mono text-sm font-semibold text-fg">
          <span className="me-1.5 select-none text-fg-muted">$</span>
          {grepCommand}
        </code>
        <div dir="rtl">
          <CopyButton text={grepCommand} />
        </div>
      </div>
    </div>
  );
}
