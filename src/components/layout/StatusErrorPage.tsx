"use client";

import Link from "next/link";
import { ArrowRight, Home, RotateCcw, Terminal } from "lucide-react";
import type { HttpStatusSpec } from "@/lib/http-statuses";
import { SUPPORTED_STATUS_CODES } from "@/lib/http-statuses";
import { cn } from "@/lib/utils";

export interface StatusErrorPageProps {
  spec: HttpStatusSpec;
  onRetry?: () => void;
  showStatusSwitcher?: boolean;
}

export function StatusErrorPage({
  spec,
  onRetry,
  showStatusSwitcher = false,
}: StatusErrorPageProps) {
  return (
    <div className="relative flex min-h-[76vh] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center sm:px-6">
      {/* Main Content */}
      <div className="animate-page-enter relative z-10 mx-auto flex w-full max-w-xl flex-col items-center gap-6">
        {/* Technical Status Eyebrow */}
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 rounded-[2px] border border-hairline bg-surface px-3 py-1 font-mono text-[11px] font-semibold text-fg-secondary"
        >
          <span className="text-fg">HTTP {spec.code}</span>
          <span className="text-fg-muted">·</span>
          <span className="text-fg-muted">{spec.errno}</span>
          <span className="text-fg-muted">·</span>
          <span className="text-fg-muted">{spec.enTitle}</span>
        </div>

        {/* Title & Explanation */}
        <div className="space-y-2.5">
          <h1 className="text-2xl font-black tracking-tight text-fg sm:text-4xl">
            {spec.titleFa}
          </h1>
          <p className="mx-auto max-w-md text-sm leading-[1.9] text-fg-secondary">
            {spec.descriptionFa}
          </p>
        </div>

        {/* Crisp Linux Terminal Equivalent Box */}
        <div
          dir="ltr"
          className="w-full max-w-lg border border-hairline bg-surface text-start font-mono text-xs"
        >
          <div className="flex items-center justify-between border-b border-hairline bg-canvas-alt px-3.5 py-2 text-[10px] text-fg-muted">
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="h-3 w-3" strokeWidth={1.75} />
              <span>student@linuxcmd:~</span>
            </span>
            <span>exit {spec.code}</span>
          </div>
          <div className="space-y-1.5 px-4 py-3.5 leading-relaxed">
            <div className="flex items-start gap-2 text-fg">
              <span className="select-none text-fg-muted">$</span>
              <span className="break-all">{spec.terminalCmd}</span>
            </div>
            <div className="ps-4 text-fg-muted">{spec.terminalOut}</div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="focus-ring-geist inline-flex h-10 cursor-pointer items-center gap-2 rounded-[2px] bg-fg px-5 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
              <span>تلاش مجدد</span>
            </button>
          )}

          <Link
            href="/"
            className={cn(
              "focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[2px] px-5 text-xs font-bold transition-colors duration-150",
              onRetry
                ? "border border-hairline bg-surface text-fg hover:border-fg"
                : "bg-fg text-canvas hover:opacity-90"
            )}
          >
            <Home className="h-3.5 w-3.5" strokeWidth={2} />
            <span>بازگشت به صفحه اصلی</span>
          </Link>

          <Link
            href="/commands"
            className="focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[2px] border border-hairline bg-surface px-4 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:border-line-strong hover:text-fg"
          >
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>بانک دستورات</span>
          </Link>
        </div>

        {/* Optional Status Switcher on /status/[code] pages */}
        {showStatusSwitcher && (
          <nav
            aria-label="سایر کدهای وضعیت HTTP"
            dir="ltr"
            className="flex flex-wrap items-center justify-center gap-1.5 pt-4"
          >
            {SUPPORTED_STATUS_CODES.map((code) => {
              const active = code === spec.code;
              return (
                <Link
                  key={code}
                  href={`/status/${code}`}
                  className={cn(
                    "focus-ring-geist rounded-[2px] border px-2.5 py-1 font-mono text-[11px] transition-colors duration-150",
                    active
                      ? "border-fg bg-fg font-bold text-canvas"
                      : "border-hairline bg-surface text-fg-muted hover:border-line-strong hover:text-fg"
                  )}
                >
                  {code}
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      {/* Giant Laravel-style Cropped Bottom Status Code Watermark */}
      <div
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex select-none justify-center overflow-hidden"
      >
        <span
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 70%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 70%, transparent 100%)",
          }}
          className="translate-y-[20%] whitespace-nowrap font-mono text-[clamp(8rem,26vw,22rem)] font-black leading-[0.88] tracking-[-0.06em] text-fg/[0.06]"
        >
          {spec.code}
        </span>
      </div>
    </div>
  );
}
