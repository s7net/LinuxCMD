"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, CheckCircle2, Search } from "lucide-react";
import type { CategoryDoc, CommandDoc } from "@/types/schema";
import { renderBidiText } from "@/components/ui/Latin";
import { useProgressStore } from "@/store/useProgressStore";
import { cn, toPersianDigits } from "@/lib/utils";

export interface CommandsExplorerProps {
  commands: CommandDoc[];
  categories: CategoryDoc[];
}

export function CommandsExplorer({
  commands,
}: CommandsExplorerProps) {
  const [query, setQuery] = useState("");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [mounted, setMounted] = useState(false);

  const bookmarkedCommands = useProgressStore((s) => s.bookmarkedCommands);
  const learnedCommands = useProgressStore((s) => s.learnedCommands);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return commands.filter((cmd) => {
      if (onlyBookmarked && (!mounted || !bookmarkedCommands.includes(cmd.name))) {
        return false;
      }
      if (q.length === 0) return true;
      return (
        cmd.name.toLowerCase().includes(q) ||
        cmd.tldrFa.toLowerCase().includes(q) ||
        cmd.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [bookmarkedCommands, commands, mounted, onlyBookmarked, query]);

  return (
    <div className="space-y-6">
      {/* Simple Search + Bookmark Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-fg-muted"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی نام یا کاربرد دستور"
            className="focus-ring-geist h-9 w-full rounded-[6px] border border-hairline bg-canvas-alt ps-9 pe-3 text-sm text-fg placeholder:text-fg-muted"
          />
        </div>

        <button
          type="button"
          onClick={() => setOnlyBookmarked((prev) => !prev)}
          className={cn(
            "focus-ring-geist inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-[6px] border px-3 text-xs font-medium transition-colors duration-150",
            onlyBookmarked
              ? "border-hairline-strong bg-raised text-fg"
              : "border-hairline bg-surface text-fg-secondary hover:bg-canvas-alt hover:text-fg"
          )}
        >
          <Bookmark className="h-3.5 w-3.5 text-fg-muted" strokeWidth={1.5} />
          <span className="tabular-nums">
            نشان‌شده‌ها ({mounted ? toPersianDigits(bookmarkedCommands.length) : "۰"})
          </span>
        </button>
      </div>

      {/* Clean Scannable Directory List */}
      {filtered.length === 0 ? (
        <div className="rounded-[10px] border border-hairline p-10 text-center text-sm text-fg-muted">
          دستوری با این جستجو پیدا نشد
        </div>
      ) : (
        <div className="divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface">
          {filtered.map((cmd) => {
            const isLearned = mounted && learnedCommands.includes(cmd.name);
            return (
              <Link
                key={cmd.name}
                href={`/commands/${cmd.name}`}
                className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors duration-150 hover:bg-canvas-alt"
              >
                <span className="min-w-0 flex-1 truncate text-start text-sm font-medium text-fg">
                  {renderBidiText(cmd.tldrFa)}
                </span>

                <div className="flex shrink-0 items-center gap-3">
                  {isLearned && (
                    <CheckCircle2
                      className="h-4 w-4 text-geist-green"
                      strokeWidth={1.75}
                    />
                  )}
                  <code
                    dir="ltr"
                    style={{ unicodeBidi: "isolate" }}
                    className="rounded-md border border-hairline bg-canvas-alt px-2.5 py-1 font-mono text-xs font-semibold text-fg"
                  >
                    <span
                      aria-hidden="true"
                      className="me-1.5 select-none font-normal text-fg-muted"
                    >
                      $
                    </span>
                    {cmd.name}
                  </code>
                  <ArrowLeft
                    className="h-4 w-4 text-fg-muted transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-fg"
                    strokeWidth={1.5}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
