"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Download,
  FolderHeart,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import type { CategoryDoc, CommandDoc, ScenarioDoc } from "@/types/schema";
import { useProgressStore } from "@/store/useProgressStore";
import { GitHubSyncCard } from "@/components/progress/GitHubSyncCard";
import { toFarsiDigits } from "@/lib/utils";

export interface ProgressDashboardClientProps {
  categories: CategoryDoc[];
  commands: CommandDoc[];
  scenarios: ScenarioDoc[];
}

export function ProgressDashboardClient({
  categories,
  commands,
  scenarios,
}: ProgressDashboardClientProps) {
  const [mounted, setMounted] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const xp = useProgressStore((s) => s.xp);
  const bookmarkedNames = useProgressStore((s) => s.bookmarkedCommands);
  const bookmarkedCategorySlugs = useProgressStore(
    (s) => s.bookmarkedCategories
  );
  const learnedNames = useProgressStore((s) => s.learnedCommands);
  const completedScenarios = useProgressStore((s) => s.completedScenarios);
  const toggleBookmark = useProgressStore((s) => s.toggleBookmark);
  const toggleBookmarkedCategory = useProgressStore(
    (s) => s.toggleBookmarkedCategory
  );
  const exportProgress = useProgressStore((s) => s.exportProgress);
  const importProgress = useProgressStore((s) => s.importProgress);
  const resetProgress = useProgressStore((s) => s.resetProgress);

  useEffect(() => {
    setMounted(true);
  }, []);

  const safeXp = mounted ? xp : 0;
  const safeBookmarks = mounted ? bookmarkedNames : [];
  const safeBookmarkedCategories = mounted
    ? (bookmarkedCategorySlugs ?? [])
    : [];
  const safeLearned = mounted ? learnedNames : [];
  const safeCompletedScenarios = mounted ? completedScenarios : [];

  const bookmarkedCategoryDocs = safeBookmarkedCategories
    .map((slug) => categories.find((cat) => cat.slug === slug))
    .filter((cat): cat is CategoryDoc => Boolean(cat));

  const bookmarkedDocs = safeBookmarks
    .map((name) => commands.find((c) => c.name === name))
    .filter((c): c is CommandDoc => Boolean(c));

  const learnedDocs = safeLearned
    .map((name) => commands.find((c) => c.name === name))
    .filter((c): c is CommandDoc => Boolean(c));

  function handleExport() {
    const json = exportProgress();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "linuxcmd-progress.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatusMessage({ type: "ok", text: "فایل پشتیبان با موفقیت دانلود شد." });
  }

  function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      const res = importProgress(content);
      if (res.ok) {
        setStatusMessage({
          type: "ok",
          text: "پیشرفت شما با موفقیت از فایل پشتیبان بازیابی شد.",
        });
      } else {
        setStatusMessage({ type: "error", text: res.error });
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  function handleReset() {
    if (
      typeof window !== "undefined" &&
      !window.confirm("آیا مطمئن هستید که می‌خواهید تمام پیشرفت و نشان‌شده‌ها را پاک کنید؟")
    ) {
      return;
    }
    resetProgress();
    setStatusMessage({ type: "ok", text: "تمام اطلاعات پیشرفت بازنشانی شد." });
  }

  return (
    <div className="space-y-8">
      {/* GitHub Profile & Sync Card (above XP stats) */}
      <GitHubSyncCard />

      {/* Compact Stats Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">امتیاز کل (XP)</div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-fg">
            {toFarsiDigits(safeXp)}
          </div>
        </div>

        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">علاقه‌مندی‌ها</div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-fg">
            {toFarsiDigits(bookmarkedDocs.length + bookmarkedCategoryDocs.length)}
          </div>
        </div>

        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">دستورات یادگرفته‌شده</div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-fg">
            {toFarsiDigits(learnedDocs.length)}{" "}
            <span className="text-sm font-normal text-fg-muted">
              / {toFarsiDigits(commands.length)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-hairline bg-surface p-5">
          <div className="text-xs text-fg-muted">ماموریت‌های تکمیل‌شده</div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-fg">
            {toFarsiDigits(safeCompletedScenarios.length)}{" "}
            <span className="text-sm font-normal text-fg-muted">
              / {toFarsiDigits(scenarios.length)}
            </span>
          </div>
        </div>
      </div>

      {/* Favorite Sections / Basics Categories */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-fg">
            <FolderHeart className="h-4 w-4 text-fg-muted" strokeWidth={1.75} />
            <span>بخش‌های علاقه‌مندی</span>
          </h2>
          <Link
            href="/basics"
            className="inline-flex items-center gap-1 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            <span>مرور همه موضوعات</span>
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        {bookmarkedCategoryDocs.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface p-6 text-center text-xs text-fg-secondary">
            هنوز بخشی را به علاقه‌مندی‌ها اضافه نکرده‌اید. در صفحه هر موضوع می‌توانید روی «افزودن به علاقه‌مندی» بزنید.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarkedCategoryDocs.map((cat) => (
              <div
                key={cat.slug}
                className="flex items-start justify-between gap-3 rounded-xl border border-hairline bg-surface p-4"
              >
                <Link
                  href={`/basics/${cat.slug}`}
                  className="min-w-0 flex-1 space-y-1 text-start"
                >
                  <div className="text-sm font-bold text-fg transition-colors hover:text-brand">
                    {cat.titleFa}
                  </div>
                  <p className="line-clamp-2 text-xs leading-[1.7] text-fg-secondary">
                    {cat.summaryFa}
                  </p>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleBookmarkedCategory(cat.slug)}
                  aria-label={`حذف ${cat.titleFa} از علاقه‌مندی‌ها`}
                  className="focus-ring-geist shrink-0 cursor-pointer rounded-md p-1.5 text-fg-muted transition-colors hover:bg-raised hover:text-fg"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bookmarked Commands */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-fg">
            <Bookmark className="h-4 w-4 text-fg-muted" strokeWidth={1.75} />
            <span>دستورات نشان‌شده</span>
          </h2>
          <Link
            href="/commands"
            className="inline-flex items-center gap-1 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            <span>مرور همه دستورات</span>
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>

        {bookmarkedDocs.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface p-8 text-center">
            <p className="text-sm text-fg-secondary">
              هنوز دستوری را نشان نکرده‌اید. در صفحه هر دستور می‌توانید با دکمه «نشان کردن» آن را اینجا ذخیره کنید.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface">
            {bookmarkedDocs.map((cmd) => (
              <div
                key={cmd.name}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors duration-150 hover:bg-canvas-alt"
              >
                <Link
                  href={`/commands/${cmd.name}`}
                  className="min-w-0 flex-1 truncate text-start text-sm font-medium text-fg"
                >
                  {cmd.tldrFa}
                </Link>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href={`/commands/${cmd.name}`}
                    dir="ltr"
                    style={{ unicodeBidi: "isolate" }}
                    className="rounded-md border border-hairline bg-canvas-alt px-2.5 py-1 font-mono text-xs font-semibold text-fg"
                  >
                    $ {cmd.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(cmd.name)}
                    aria-label={`حذف ${cmd.name} از نشان‌شده‌ها`}
                    title="حذف از نشان‌شده‌ها"
                    className="focus-ring-geist inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-fg-muted transition-colors duration-150 hover:bg-raised hover:text-fg"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Learned Commands */}
      <section className="space-y-4">
        <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-fg">
          <CheckCircle2 className="h-4 w-4 text-fg-muted" strokeWidth={1.75} />
          <span>دستورات یادگرفته‌شده</span>
        </h2>

        {learnedDocs.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface p-8 text-center">
            <p className="text-sm text-fg-secondary">
              هنوز دستوری را به‌عنوان یادگرفته‌شده ثبت نکرده‌اید.
            </p>
          </div>
        ) : (
          <div dir="ltr" className="flex flex-wrap gap-2">
            {learnedDocs.map((cmd) => (
              <Link
                key={cmd.name}
                href={`/commands/${cmd.name}`}
                className="focus-ring-geist inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 font-mono text-xs font-medium text-fg transition-colors duration-150 hover:bg-raised"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                {cmd.name}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Backup & Restore */}
      <section className="space-y-4 rounded-xl border border-hairline bg-surface p-6">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-fg">
            پشتیبان‌گیری و انتقال پیشرفت
          </h2>
          <p className="max-w-[65ch] text-xs leading-[1.8] text-fg-secondary">
            تمام پیشرفت و نشان‌شده‌های شما فقط در مرورگر خودتان ذخیره می‌شود. می‌توانید هر زمان خروجی JSON بگیرید و روی سیستم یا مرورگر دیگری بازیابی کنید.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="focus-ring-geist inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-hairline bg-canvas-alt px-3.5 text-xs font-medium text-fg transition-colors duration-150 hover:bg-raised"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>دانلود فایل پشتیبان (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="focus-ring-geist inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-hairline bg-canvas-alt px-3.5 text-xs font-medium text-fg transition-colors duration-150 hover:bg-raised"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>بازیابی از فایل</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleReset}
            className="focus-ring-geist ms-auto inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-hairline bg-surface px-3.5 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>پاک‌سازی همه داده‌ها</span>
          </button>
        </div>

        {statusMessage && (
          <p
            className={
              statusMessage.type === "error"
                ? "text-xs text-rose-500"
                : "text-xs text-fg-secondary"
            }
          >
            {statusMessage.text}
          </p>
        )}
      </section>
    </div>
  );
}
