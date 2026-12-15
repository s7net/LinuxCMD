"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, CheckCircle2, Search, X } from "lucide-react";
import type { CategoryDoc, CommandDoc } from "@/types/schema";
import { renderBidiText } from "@/components/ui/Latin";
import { useProgressStore } from "@/store/useProgressStore";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface CommandsExplorerProps {
  commands: CommandDoc[];
  categories: CategoryDoc[];
}

type CommandGroupId =
  | "files"
  | "text"
  | "users"
  | "system"
  | "network"
  | "archive"
  | "shell";

interface CommandGroupDef {
  id: CommandGroupId;
  titleFa: string;
  shortFa: string;
  slugs: string[];
}

const COMMAND_GROUPS: CommandGroupDef[] = [
  {
    id: "files",
    titleFa: "فایل‌ها، پوشه‌ها و ناوبری",
    shortFa: "فایل و ناوبری",
    slugs: ["files-and-folders", "search-and-find", "backup-and-imaging"],
  },
  {
    id: "text",
    titleFa: "متن، جستجو و ویرایشگرها",
    shortFa: "متن و ویرایش",
    slugs: [
      "text-processing",
      "json",
      "regular-expressions",
      "vim-text-editor",
      "nano-text-editor",
      "emacs-text-editor",
      "micro-text-editor",
      "pico-text-editor",
    ],
  },
  {
    id: "users",
    titleFa: "کاربران و مجوزها",
    shortFa: "کاربران و مجوز",
    slugs: ["users-and-groups"],
  },
  {
    id: "system",
    titleFa: "سیستم، پردازش‌ها و سرویس‌ها",
    shortFa: "سیستم و سرویس",
    slugs: ["system-control", "system-information", "tmux", "system-recovery"],
  },
  {
    id: "network",
    titleFa: "شبکه و انتقال فایل",
    shortFa: "شبکه",
    slugs: ["network", "ssh", "hacking-tools"],
  },
  {
    id: "archive",
    titleFa: "فشرده‌سازی و آرشیو",
    shortFa: "آرشیو",
    slugs: ["compression-and-archiving"],
  },
  {
    id: "shell",
    titleFa: "شل، پکیج و ابزارهای توسعه",
    shortFa: "شل و ابزار",
    slugs: ["shell-scripting", "git", "package-manager", "one-liners"],
  },
];

function resolveGroupId(cmd: CommandDoc): CommandGroupId {
  // Prefer the command's primary categorySlug first so each command lands in its most natural group
  for (const slug of cmd.categorySlugs) {
    const match = COMMAND_GROUPS.find((g) => g.slugs.includes(slug));
    if (match) return match.id;
  }
  return "shell";
}

export function CommandsExplorer({ commands }: CommandsExplorerProps) {
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState<"all" | CommandGroupId>("all");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [mounted, setMounted] = useState(false);

  const bookmarkedCommands = useProgressStore((s) => s.bookmarkedCommands);
  const learnedCommands = useProgressStore((s) => s.learnedCommands);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Assign stable sequential numbering (01..N) across grouped order
  const groupedAll = useMemo(() => {
    const buckets = new Map<CommandGroupId, CommandDoc[]>();
    for (const g of COMMAND_GROUPS) buckets.set(g.id, []);

    for (const cmd of commands) {
      const gid = resolveGroupId(cmd);
      buckets.get(gid)?.push(cmd);
    }

    let counter = 0;
    return COMMAND_GROUPS.map((group) => {
      const items = (buckets.get(group.id) ?? []).map((cmd) => {
        counter += 1;
        return { cmd, num: counter };
      });
      return { group, items };
    }).filter((entry) => entry.items.length > 0);
  }, [commands]);

  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groupedAll
      .filter((entry) => activeGroup === "all" || entry.group.id === activeGroup)
      .map(({ group, items }) => ({
        group,
        items: items.filter(({ cmd }) => {
          if (
            onlyBookmarked &&
            (!mounted || !bookmarkedCommands.includes(cmd.name))
          ) {
            return false;
          }
          if (!q) return true;
          return (
            cmd.name.toLowerCase().includes(q) ||
            cmd.tldrFa.toLowerCase().includes(q) ||
            cmd.keywords.some((kw) => kw.toLowerCase().includes(q))
          );
        }),
      }))
      .filter((entry) => entry.items.length > 0);
  }, [groupedAll, activeGroup, query, onlyBookmarked, mounted, bookmarkedCommands]);

  return (
    <div className="space-y-6">
      {/* Search + Bookmarks */}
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
            placeholder="جستجوی نام یا کاربرد دستور..."
            aria-label="جستجوی دستور"
            className="focus-ring-geist h-9 w-full rounded-[4px] border border-hairline bg-canvas-alt ps-9 pe-8 text-sm text-fg placeholder:text-fg-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="پاک کردن جستجو"
              className="focus-ring-geist absolute top-1/2 end-2.5 -translate-y-1/2 cursor-pointer text-fg-muted hover:text-fg"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOnlyBookmarked((prev) => !prev)}
          className={cn(
            "focus-ring-geist inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-[4px] border px-3 text-xs font-medium transition-colors duration-150",
            onlyBookmarked
              ? "border-fg bg-fg text-canvas"
              : "border-hairline bg-surface text-fg-secondary hover:bg-canvas-alt hover:text-fg"
          )}
        >
          <Bookmark className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span className="tabular-nums">
            علاقه‌مندی‌ها ({mounted ? toFarsiDigits(bookmarkedCommands.length) : "۰"})
          </span>
        </button>
      </div>

      {/* Clean Category Filter Strip */}
      <div
        role="tablist"
        aria-label="دسته‌بندی دستورات"
        className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-hairline pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeGroup === "all"}
          onClick={() => setActiveGroup("all")}
          className={cn(
            "focus-ring-geist cursor-pointer text-xs transition-colors duration-150",
            activeGroup === "all"
              ? "font-bold text-fg underline decoration-fg decoration-2 underline-offset-8"
              : "text-fg-muted hover:text-fg"
          )}
        >
          همه ({toFarsiDigits(commands.length)})
        </button>
        {groupedAll.map(({ group, items }) => {
          const active = activeGroup === group.id;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveGroup(group.id)}
              className={cn(
                "focus-ring-geist cursor-pointer text-xs transition-colors duration-150 tabular-nums",
                active
                  ? "font-bold text-fg underline decoration-fg decoration-2 underline-offset-8"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              {group.shortFa} ({toFarsiDigits(items.length)})
            </button>
          );
        })}
      </div>

      {/* Categorized & Numbered Directory */}
      {visibleGroups.length === 0 ? (
        <div className="border border-hairline p-10 text-center text-sm text-fg-muted">
          دستوری با این فیلتر پیدا نشد.
        </div>
      ) : (
        <div className="space-y-8">
          {visibleGroups.map(({ group, items }, gIdx) => (
            <section key={group.id} className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-bold text-fg-muted tabular-nums"
                  >
                    {String(gIdx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="text-sm font-bold text-fg sm:text-base">
                    {group.titleFa}
                  </h2>
                </div>
                <span className="text-xs text-fg-muted tabular-nums">
                  {toFarsiDigits(items.length)} دستور
                </span>
              </div>

              <div className="divide-y divide-hairline overflow-hidden rounded-[6px] border border-hairline bg-surface">
                {items.map(({ cmd, num }) => {
                  const isLearned =
                    mounted && learnedCommands.includes(cmd.name);
                  const numLabel = String(num).padStart(2, "0");

                  return (
                    <Link
                      key={cmd.name}
                      href={`/commands/${cmd.name}`}
                      className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors duration-150 hover:bg-canvas-alt sm:px-5"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span
                          dir="ltr"
                          className="w-6 shrink-0 font-mono text-xs font-medium text-fg-muted tabular-nums"
                        >
                          {numLabel}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-start text-sm font-medium text-fg">
                          {renderBidiText(cmd.tldrFa)}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        {isLearned && (
                          <CheckCircle2
                            className="h-4 w-4 text-emerald-500"
                            strokeWidth={1.75}
                          />
                        )}
                        <code
                          dir="ltr"
                          style={{ unicodeBidi: "isolate" }}
                          className="rounded-[4px] border border-hairline bg-canvas-alt px-2.5 py-1 font-mono text-xs font-semibold text-fg"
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
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
