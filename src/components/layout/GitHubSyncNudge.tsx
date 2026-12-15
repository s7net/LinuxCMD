"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadSyncConfig, SYNC_UPDATED_EVENT } from "@/lib/github-gist-sync";
import { cn } from "@/lib/utils";

const DISMISS_KEY = "linuxcmd-hide-sync-nudge";
const DISMISS_EVENT = "linuxcmd:sync-nudge-dismissed";

export interface GitHubSyncNudgeProps {
  messageFa?: string;
  compact?: boolean;
  className?: string;
}

export function GitHubSyncNudge({
  messageFa = "برای ذخیره و همگام‌سازی پیشرفت و علاقه‌مندی‌ها بین دستگاه‌ها، با گیتهاب متصل شوید.",
  compact = false,
  className,
}: GitHubSyncNudgeProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const evaluate = () => {
      const dismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
      const connected = Boolean(loadSyncConfig()?.token);
      setVisible(!dismissed && !connected);
    };

    evaluate();
    window.addEventListener(SYNC_UPDATED_EVENT, evaluate);
    window.addEventListener(DISMISS_EVENT, evaluate);
    window.addEventListener("storage", evaluate);
    return () => {
      window.removeEventListener(SYNC_UPDATED_EVENT, evaluate);
      window.removeEventListener(DISMISS_EVENT, evaluate);
      window.removeEventListener("storage", evaluate);
    };
  }, []);

  if (!visible) return null;

  function handleDismiss() {
    window.localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
    window.dispatchEvent(new CustomEvent(DISMISS_EVENT));
  }

  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border border-hairline bg-surface",
        compact ? "px-3.5 py-2.5" : "px-4 py-3",
        className
      )}
    >
      <div className="flex items-center gap-2.5 text-start text-xs text-fg-secondary">
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-fg"
        >
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-2.1c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
        <span className="leading-relaxed">{messageFa}</span>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <Link
          href="/profile"
          className="focus-ring-geist inline-flex h-7 items-center rounded-[2px] bg-fg px-3 text-[11px] font-semibold text-canvas transition-opacity duration-150 hover:opacity-90"
        >
          اتصال با گیتهاب
        </Link>
        <button
          type="button"
          onClick={handleDismiss}
          className="focus-ring-geist cursor-pointer text-[11px] text-fg-muted transition-colors hover:text-fg"
        >
          دیگر نشان نده
        </button>
      </div>
    </div>
  );
}
