"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import type { CategoryDoc, CommandDoc, ScenarioDoc } from "@/types/schema";
import { useProgressStore } from "@/store/useProgressStore";
import { GitHubSyncCard } from "@/components/progress/GitHubSyncCard";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface ProgressDashboardClientProps {
  categories: CategoryDoc[];
  commands: CommandDoc[];
  scenarios: ScenarioDoc[];
}

type ProfileTab = "favorites" | "learned";

function getUserRank(xp: number): string {
  if (xp >= 3000) return "مهندس ارشد SRE";
  if (xp >= 1500) return "متخصص خط فرمان";
  if (xp >= 500) return "کاربر پیشرفته";
  if (xp >= 100) return "در حال یادگیری";
  return "شروع‌کننده";
}

export function ProgressDashboardClient({
  categories,
  commands,
  scenarios,
}: ProgressDashboardClientProps) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>("favorites");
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

  useEffect(() => {
    if (!statusMessage || statusMessage.type === "error") return;
    const t = window.setTimeout(() => setStatusMessage(null), 4000);
    return () => window.clearTimeout(t);
  }, [statusMessage]);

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

  const totalFavorites = bookmarkedDocs.length + bookmarkedCategoryDocs.length;
  const missionPercent =
    scenarios.length > 0
      ? Math.round((safeCompletedScenarios.length / scenarios.length) * 100)
      : 0;
  const learnedPercent =
    commands.length > 0
      ? Math.round((learnedDocs.length / commands.length) * 100)
      : 0;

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
    setStatusMessage({ type: "ok", text: "فایل پشتیبان دانلود شد." });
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
          text: "پیشرفت شما با موفقیت از فایل بازیابی شد.",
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
      !window.confirm(
        "آیا مطمئن هستید که می‌خواهید تمام پیشرفت و علاقه‌مندی‌ها را پاک کنید؟"
      )
    ) {
      return;
    }
    resetProgress();
    setStatusMessage({ type: "ok", text: "تمام اطلاعات پیشرفت بازنشانی شد." });
  }

  return (
    <div className="space-y-10">
      {/* Editorial Header matching Homepage / Learn */}
      <header className="flex flex-col gap-3 border-b border-hairline pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div dir="ltr" className="font-mono text-[11px] font-medium text-fg-muted">
            PROFILE // LINUXCMD
          </div>
          <h1 className="text-2xl font-black tracking-tight text-fg sm:text-3xl">
            پروفایل من
          </h1>
        </div>

        <div className="flex items-center gap-2.5 text-xs text-fg-secondary">
          <span className="text-fg-muted">سطح فعلی:</span>
          <span className="rounded-[2px] border border-hairline bg-surface px-2.5 py-1 font-semibold text-fg">
            {getUserRank(safeXp)}
          </span>
        </div>
      </header>

      {/* Unified Architectural Frame: GitHub Account/Sync + 4-Column Flush Stats Strip */}
      <div className="border border-hairline bg-surface">
        {/* Top Row: GitHub Connect or Connected Profile */}
        <GitHubSyncCard />

        {/* Bottom Row: Seamless 4-Column Architectural Stats Grid */}
        <div className="grid grid-cols-2 border-t border-hairline lg:grid-cols-4">
          <div className="border-e border-b border-hairline p-5 lg:border-b-0">
            <div className="flex items-center justify-between text-[11px] text-fg-muted">
              <span>امتیاز کل</span>
              <span dir="ltr" className="font-mono">
                XP
              </span>
            </div>
            <div className="mt-3 text-2xl font-black tabular-nums text-fg sm:text-3xl">
              {toFarsiDigits(safeXp)}
            </div>
          </div>

          <div className="border-b border-hairline p-5 lg:border-e lg:border-b-0">
            <div className="flex items-center justify-between text-[11px] text-fg-muted">
              <span>ماموریت‌ها</span>
              <span className="tabular-nums">{toFarsiDigits(missionPercent)}٪</span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-black text-fg sm:text-3xl">
                {toFarsiDigits(safeCompletedScenarios.length)}
              </span>
              <span className="text-xs text-fg-muted">
                / {toFarsiDigits(scenarios.length)}
              </span>
            </div>
            <div className="mt-3 h-px w-full bg-hairline">
              <div
                style={{ width: `${missionPercent}%` }}
                className="h-full bg-fg transition-[width] duration-300"
              />
            </div>
          </div>

          <div className="border-e border-hairline p-5">
            <div className="flex items-center justify-between text-[11px] text-fg-muted">
              <span>دستورات یادگرفته</span>
              <span className="tabular-nums">{toFarsiDigits(learnedPercent)}٪</span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-black text-fg sm:text-3xl">
                {toFarsiDigits(learnedDocs.length)}
              </span>
              <span className="text-xs text-fg-muted">
                / {toFarsiDigits(commands.length)}
              </span>
            </div>
            <div className="mt-3 h-px w-full bg-hairline">
              <div
                style={{ width: `${learnedPercent}%` }}
                className="h-full bg-fg transition-[width] duration-300"
              />
            </div>
          </div>

          <div className="p-5">
            <div className="flex items-center justify-between text-[11px] text-fg-muted">
              <span>علاقه‌مندی‌ها</span>
              <span dir="ltr" className="font-mono">
                SAVED
              </span>
            </div>
            <div className="mt-3 text-2xl font-black tabular-nums text-fg sm:text-3xl">
              {toFarsiDigits(totalFavorites)}
            </div>
          </div>
        </div>
      </div>

      {/* Collections Section with Clean 2-Tab Bar */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-3">
          <div
            role="tablist"
            aria-label="بخش‌های پروفایل"
            className="flex items-center gap-5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "favorites"}
              onClick={() => setActiveTab("favorites")}
              className={cn(
                "focus-ring-geist cursor-pointer text-xs transition-colors duration-150 sm:text-sm",
                activeTab === "favorites"
                  ? "font-bold text-fg underline decoration-fg decoration-2 underline-offset-[14px]"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              علاقه‌مندی‌ها ({toFarsiDigits(totalFavorites)})
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "learned"}
              onClick={() => setActiveTab("learned")}
              className={cn(
                "focus-ring-geist cursor-pointer text-xs transition-colors duration-150 sm:text-sm",
                activeTab === "learned"
                  ? "font-bold text-fg underline decoration-fg decoration-2 underline-offset-[14px]"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              دستورات یادگرفته‌شده ({toFarsiDigits(learnedDocs.length)})
            </button>
          </div>

          <Link
            href={activeTab === "favorites" ? "/basics" : "/commands"}
            className="inline-flex items-center gap-1.5 text-xs text-fg-secondary transition-colors hover:text-fg"
          >
            <span>
              {activeTab === "favorites" ? "مرور موضوعات" : "مرور دستورات"}
            </span>
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        <div key={activeTab} className="animate-panel-switch">
        {activeTab === "favorites" ? (
          totalFavorites === 0 ? (
            <div className="border border-hairline bg-surface px-6 py-12 text-center">
              <p className="text-sm font-medium text-fg">
                هنوز دستور یا بخشی در علاقه‌مندی‌ها ثبت نشده است.
              </p>
              <p className="mt-1.5 text-xs text-fg-muted">
                در صفحه هر موضوع یا دستور، دکمه افزودن به علاقه‌مندی را بزنید تا
                اینجا ذخیره و با گیتهاب همگام شود.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <Link
                  href="/basics"
                  className="focus-ring-geist inline-flex h-8 items-center rounded-[2px] bg-fg px-4 text-xs font-semibold text-canvas hover:opacity-90"
                >
                  مرور موضوعات
                </Link>
                <Link
                  href="/commands"
                  className="focus-ring-geist inline-flex h-8 items-center rounded-[2px] border border-hairline bg-canvas-alt px-4 text-xs font-medium text-fg hover:border-fg"
                >
                  بانک دستورات
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Favorite Topics */}
              {bookmarkedCategoryDocs.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-fg-muted">
                    <span>بخش‌های موضوعی</span>
                    <span className="tabular-nums">
                      {toFarsiDigits(bookmarkedCategoryDocs.length)} مورد
                    </span>
                  </div>
                  <div className="grid grid-cols-1 border-t border-s border-hairline bg-surface sm:grid-cols-2 lg:grid-cols-3">
                    {bookmarkedCategoryDocs.map((cat) => (
                      <div
                        key={cat.slug}
                        className="group flex items-start justify-between gap-3 border-e border-b border-hairline p-4 transition-colors duration-150 hover:bg-canvas-alt"
                      >
                        <Link
                          href={`/basics/${cat.slug}`}
                          className="min-w-0 flex-1 space-y-1 text-start"
                        >
                          <div className="text-sm font-bold text-fg">
                            {cat.titleFa}
                          </div>
                          <p className="line-clamp-2 text-xs leading-[1.7] text-fg-secondary">
                            {cat.summaryFa}
                          </p>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleBookmarkedCategory(cat.slug)}
                          aria-label={`حذف ${cat.titleFa}`}
                          className="focus-ring-geist shrink-0 cursor-pointer p-1 text-fg-muted transition-colors hover:text-fg"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Favorite Commands */}
              {bookmarkedDocs.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-fg-muted">
                    <span>دستورات ذخیره‌شده</span>
                    <span className="tabular-nums">
                      {toFarsiDigits(bookmarkedDocs.length)} مورد
                    </span>
                  </div>
                  <div className="divide-y divide-hairline border border-hairline bg-surface">
                    {bookmarkedDocs.map((cmd) => (
                      <div
                        key={cmd.name}
                        className="flex items-center justify-between gap-4 px-4 py-3 transition-colors duration-150 hover:bg-canvas-alt"
                      >
                        <Link
                          href={`/commands/${cmd.name}`}
                          className="flex min-w-0 flex-1 items-center justify-between gap-4"
                        >
                          <span className="min-w-0 flex-1 truncate text-start text-sm font-medium text-fg">
                            {cmd.tldrFa}
                          </span>
                          <code
                            dir="ltr"
                            className="shrink-0 rounded-[2px] border border-hairline bg-canvas-alt px-2.5 py-0.5 font-mono text-xs font-semibold text-fg"
                          >
                            $ {cmd.name}
                          </code>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(cmd.name)}
                          aria-label={`حذف ${cmd.name}`}
                          className="focus-ring-geist shrink-0 cursor-pointer p-1 text-fg-muted transition-colors hover:text-fg"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        ) : learnedDocs.length === 0 ? (
          <div className="border border-hairline bg-surface px-6 py-12 text-center">
            <p className="text-sm font-medium text-fg">
              هنوز دستوری به‌عنوان یادگرفته‌شده ثبت نشده است.
            </p>
            <p className="mt-1.5 text-xs text-fg-muted">
              با مطالعه صفحه هر دستور و زدن دکمه «یاد گرفتم»، اینجا لیست می‌شود.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 border-t border-s border-hairline bg-surface sm:grid-cols-3 md:grid-cols-4">
            {learnedDocs.map((cmd) => (
              <Link
                key={cmd.name}
                href={`/commands/${cmd.name}`}
                dir="ltr"
                className="focus-ring-geist flex items-center justify-between border-e border-b border-hairline px-4 py-3 font-mono text-xs font-semibold text-fg transition-colors duration-150 hover:bg-fg hover:text-canvas"
              >
                <span>$ {cmd.name}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </Link>
            ))}
          </div>
        )}
        </div>
      </section>

      {/* Quiet Local Backup & Reset Utility Strip */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleExport}
            className="focus-ring-geist inline-flex cursor-pointer items-center gap-1.5 text-fg-secondary transition-colors hover:text-fg"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>خروجی JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="focus-ring-geist inline-flex cursor-pointer items-center gap-1.5 text-fg-secondary transition-colors hover:text-fg"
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
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="focus-ring-geist inline-flex cursor-pointer items-center gap-1.5 text-fg-muted transition-colors hover:text-rose-400"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>پاک‌سازی داده‌های مرورگر</span>
        </button>

        {statusMessage && (
          <p
            className={cn(
              "w-full text-xs",
              statusMessage.type === "error"
                ? "text-rose-500"
                : "text-fg-secondary"
            )}
          >
            {statusMessage.text}
          </p>
        )}
      </footer>
    </div>
  );
}
