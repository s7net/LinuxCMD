"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Github, Menu, RefreshCw, Search, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Latin } from "@/components/ui/Latin";
import { TuxLogo } from "@/components/ui/TuxLogo";
import {
  loadSyncConfig,
  SYNC_UPDATED_EVENT,
  type GitHubSyncConfig,
} from "@/lib/github-gist-sync";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "خانه", exact: true },
  { href: "/learn", label: "آموزش", exact: false },
  { href: "/basics", label: "موضوعات", exact: false },
  { href: "/commands", label: "دستورات", exact: false },
  { href: "/playground", label: "آزمایشگاه", exact: false },
  { href: "/tools", label: "ابزارها", exact: false },
  { href: "/tips", label: "نکات", exact: false },
] as const;

export function Header() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shortcutLabel, setShortcutLabel] = useState<"⌘K" | "Ctrl+K">("Ctrl+K");
  const [syncConfig, setSyncConfig] = useState<GitHubSyncConfig | null>(null);

  useEffect(() => {
    const isMac =
      typeof navigator !== "undefined" &&
      /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
    setShortcutLabel(isMac ? "⌘K" : "Ctrl+K");

    const refreshSync = () => setSyncConfig(loadSyncConfig());
    refreshSync();
    window.addEventListener(SYNC_UPDATED_EVENT, refreshSync);
    window.addEventListener("storage", refreshSync);
    return () => {
      window.removeEventListener(SYNC_UPDATED_EVENT, refreshSync);
      window.removeEventListener("storage", refreshSync);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  function handleSearchClick() {
    window.dispatchEvent(new CustomEvent("linucmd:open-search"));
  }

  function isRouteActive(href: string, exact: boolean): boolean {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const isLearnActive =
    pathname === "/learn" || pathname.startsWith("/learn/");

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-hairline bg-canvas/90 backdrop-blur-md">
        <div className="flex h-full w-full items-stretch justify-between">
          {/* Start (Right in RTL): Brand Cell + Technical Nav Strip */}
          <div className="flex min-w-0 items-stretch">
            <Link
              href="/"
              className="focus-ring-geist flex items-center gap-2 border-e border-hairline px-4 text-fg transition-colors duration-150 hover:bg-raised sm:px-5"
            >
              <TuxLogo className="h-5 w-5 text-fg" />
              <Latin mono className="text-sm font-bold text-fg">
                LinuxCMD
              </Latin>
            </Link>

            <nav
              aria-label="منوی اصلی"
              className="hidden items-center gap-1.5 px-4 md:flex"
            >
              {NAV_LINKS.map((link) => {
                const isActive = isRouteActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "focus-ring-geist inline-flex h-7 items-center rounded-[2px] px-2.5 text-[13px] transition-colors duration-150",
                      isActive
                        ? "bg-fg font-semibold text-canvas"
                        : "font-medium text-fg-secondary hover:bg-raised hover:text-fg"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* End (Left in RTL): Hairline-Divided Utility Cells + Full-Height CTA */}
          <div className="flex items-stretch">
            <button
              type="button"
              onClick={handleSearchClick}
              aria-label="جستجوی دستورات"
              className="focus-ring-geist flex cursor-pointer items-center gap-2 border-s border-hairline px-3.5 text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg sm:px-4"
            >
              <Search
                className="h-4 w-4 shrink-0 text-fg-muted"
                strokeWidth={1.75}
              />
              <span className="hidden text-xs font-medium lg:inline">جستجو</span>
              <kbd dir="ltr" className="keycap hidden sm:inline-block">
                {shortcutLabel}
              </kbd>
            </button>

            <Link
              href="/progress#github-sync"
              aria-label={
                syncConfig
                  ? `متصل به گیتهاب (@${syncConfig.username}) — همگام‌سازی`
                  : "اتصال به گیتهاب و همگام‌سازی پیشرفت"
              }
              title={
                syncConfig
                  ? `متصل به @${syncConfig.username}${syncConfig.lastSyncedAt ? " · همگام‌سازی‌شده" : ""}`
                  : "همگام‌سازی با گیتهاب"
              }
              className={cn(
                "focus-ring-geist flex items-center gap-2 border-s border-hairline px-3 text-xs text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg",
                pathname === "/progress" && "bg-raised text-fg"
              )}
            >
              <span className="relative flex items-center">
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                {syncConfig && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -top-0.5 -end-1 h-2 w-2 rounded-full ring-2 ring-canvas",
                      syncConfig.lastSyncedAt
                        ? "bg-emerald-500"
                        : "bg-amber-400"
                    )}
                  />
                )}
              </span>
              <span className="hidden lg:inline">
                {syncConfig
                  ? syncConfig.lastSyncedAt
                    ? "سینک‌شده"
                    : "متصل"
                  : "سینک"}
              </span>
            </Link>

            <Link
              href="/progress"
              aria-label="پیشرفت و نشان‌شده‌ها"
              title="پیشرفت و نشان‌شده‌ها"
              className={cn(
                "focus-ring-geist flex w-12 items-center justify-center border-s border-hairline text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg",
                pathname === "/progress" && "bg-raised text-fg"
              )}
            >
              <Bookmark className="h-4 w-4" strokeWidth={1.75} />
            </Link>

            <a
              href="https://github.com/s7net/LinuxCMD"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ریپوزیتوری گیتهاب LinuxCMD"
              title="GitHub"
              className="focus-ring-geist flex w-12 items-center justify-center border-s border-hairline text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg"
            >
              <Github className="h-4 w-4" strokeWidth={1.75} />
            </a>

            <div className="border-s border-hairline">
              <ThemeToggle />
            </div>

            <Link
              href="/learn"
              aria-current={isLearnActive ? "page" : undefined}
              className="focus-ring-geist hidden items-center border-s border-hairline bg-fg px-5 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90 sm:flex"
            >
              شروع یادگیری
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="باز کردن منوی ناوبری"
              aria-expanded={drawerOpen}
              className="focus-ring-geist flex w-12 cursor-pointer items-center justify-center border-s border-hairline text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg md:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Sheet (Android-friendly one-handed reach) */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="منوی موبایل"
          className="fixed inset-0 z-50 md:hidden"
        >
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
          />
          <aside className="animate-sheet-up fixed inset-x-0 bottom-0 flex max-h-[82vh] flex-col rounded-t-2xl border-t border-hairline bg-surface px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl">
            {/* Drag Handle Pill */}
            <div className="mb-3 flex justify-center">
              <span
                aria-hidden="true"
                className="h-1 w-10 rounded-full bg-hairline-strong"
              />
            </div>

            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center gap-2"
              >
                <TuxLogo className="h-5 w-5 text-fg" />
                <Latin mono className="text-sm font-bold text-fg">
                  LinuxCMD
                </Latin>
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="بستن منو"
                className="focus-ring-geist inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-hairline text-fg-secondary hover:text-fg"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <nav
              aria-label="لینک‌های موبایل"
              className="mt-4 grid grid-cols-2 gap-2 overflow-y-auto"
            >
              {NAV_LINKS.map((link) => {
                const isActive = isRouteActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center justify-center rounded-[4px] border px-3 text-sm transition-colors duration-150",
                      isActive
                        ? "border-fg bg-fg font-semibold text-canvas"
                        : "border-hairline bg-canvas-alt text-fg-secondary hover:text-fg"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/learn"
              onClick={() => setDrawerOpen(false)}
              className="mt-3 flex h-11 items-center justify-center rounded-[4px] bg-fg px-4 text-sm font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
            >
              شروع یادگیری
            </Link>
          </aside>
        </div>
      )}
    </>
  );
}
