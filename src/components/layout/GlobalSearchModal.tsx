"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import {
  FolderTree,
  GraduationCap,
  Lightbulb,
  Search,
  Terminal,
  X,
} from "lucide-react";
import {
  createSearchIndex,
  type SearchItem,
  type SearchItemKind,
} from "@/lib/search-index";
import { cn } from "@/lib/utils";

export interface GlobalSearchModalProps {
  items: SearchItem[];
}

const KIND_LABELS: Record<SearchItemKind, string> = {
  command: "دستور",
  category: "دسته‌بندی",
  scenario: "ماموریت",
  tip: "نکته",
};

function KindIcon({ kind }: { kind: SearchItemKind }) {
  const cls = "h-4 w-4 text-fg-muted";
  switch (kind) {
    case "command":
      return <Terminal className={cls} strokeWidth={1.5} />;
    case "category":
      return <FolderTree className={cls} strokeWidth={1.5} />;
    case "scenario":
      return <GraduationCap className={cls} strokeWidth={1.5} />;
    case "tip":
      return <Lightbulb className={cls} strokeWidth={1.5} />;
  }
}

export function GlobalSearchModal({ items }: GlobalSearchModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const fuse = useMemo(() => createSearchIndex(items), [items]);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed.length === 0) {
      return items.slice(0, 8);
    }
    return fuse
      .search(trimmed)
      .slice(0, 10)
      .map((res) => res.item);
  }, [fuse, items, query]);

  useEffect(() => {
    function handleGlobalKeyDown(e: globalThis.KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }

    function handleCustomOpen() {
      setOpen(true);
    }

    window.addEventListener("keydown", handleGlobalKeyDown);
    window.addEventListener("linucmd:open-search", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
      window.removeEventListener("linucmd:open-search", handleCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  function navigateTo(item: SearchItem) {
    setOpen(false);
    router.push(item.href);
  }

  function handleInputKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[selectedIndex] ?? results[0];
      if (target) navigateTo(target);
    }
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="جستجوی دستورات لینوکس"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-[16px] border border-hairline bg-surface shadow-[0_16px_48px_rgba(0,0,0,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input Bar */}
        <div className="flex items-center gap-3 border-b border-hairline px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-fg-muted" strokeWidth={1.5} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="جستجوی دستور، دسته‌بندی یا نکته"
            className="min-w-0 flex-1 bg-transparent text-sm text-fg placeholder:text-fg-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="بستن جستجو"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-fg-muted transition-colors duration-150 hover:bg-raised hover:text-fg"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-fg-muted">
              نتیجه‌ای برای «<bdi>{query}</bdi>» پیدا نشد
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => navigateTo(item)}
                      className={cn(
                        "flex w-full cursor-pointer items-start justify-between gap-3 rounded-[8px] px-3 py-2.5 text-start transition-colors duration-150",
                        isSelected
                          ? "bg-raised text-fg"
                          : "text-fg-secondary hover:bg-raised/60"
                      )}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-2.5">
                        <span className="mt-1 shrink-0">
                          <KindIcon kind={item.kind} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-fg">
                            {item.kind === "command" ? item.subtitle : item.title}
                          </div>
                          {item.kind !== "command" && (
                            <p className="mt-0.5 truncate text-xs text-fg-muted">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {(item.kind === "command" || item.code) && (
                          <code
                            dir="ltr"
                            style={{ unicodeBidi: "isolate" }}
                            className="max-w-[140px] truncate rounded-md border border-hairline bg-canvas-alt px-2 py-0.5 font-mono text-xs font-medium text-fg"
                          >
                            {item.kind === "command" ? `$ ${item.title}` : item.code}
                          </code>
                        )}
                        <span className="shrink-0 text-xs text-fg-muted">
                          {KIND_LABELS[item.kind]}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Hints */}
        <div className="flex items-center justify-between border-t border-hairline bg-deep px-4 py-2.5 text-xs text-fg-muted">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <kbd dir="ltr" className="keycap">↑↓</kbd>
              <span>جابه‌جایی</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd dir="ltr" className="keycap">Enter</kbd>
              <span>انتخاب</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd dir="ltr" className="keycap">Esc</kbd>
              <span>بستن</span>
            </span>
          </div>
          <span className="hidden sm:inline">جستجوی فارسی و انگلیسی</span>
        </div>
      </div>
    </div>
  );
}
