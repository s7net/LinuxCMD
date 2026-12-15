"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  CloudDownload,
  ExternalLink,
  KeyRound,
  Link2,
  LogOut,
  RefreshCw,
} from "lucide-react";
import { useProgressStore } from "@/store/useProgressStore";
import {
  decodeSyncPayload,
  encodeSyncPayload,
  fetchGitHubProfile,
  loadSyncConfig,
  pullProgressFromGist,
  pushProgressToGist,
  saveSyncConfig,
  type GitHubSyncConfig,
} from "@/lib/github-gist-sync";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-2.1c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function GitHubSyncCard() {
  const [config, setConfig] = useState<GitHubSyncConfig | null>(null);
  const [busy, setBusy] = useState(false);
  const [showManualToken, setShowManualToken] = useState(false);
  const [manualToken, setManualToken] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const handledCallbackRef = useRef(false);

  const exportProgress = useProgressStore((s) => s.exportProgress);
  const importProgress = useProgressStore((s) => s.importProgress);

  useEffect(() => {
    const existingCfg = loadSyncConfig();
    setConfig(existingCfg);

    // Backfill avatar/name if user connected before profile fields were added
    if (existingCfg && !existingCfg.avatarUrl) {
      void fetchGitHubProfile(existingCfg.token)
        .then((profile) => {
          const updated: GitHubSyncConfig = {
            ...existingCfg,
            username: profile.username,
            name: profile.name,
            avatarUrl: profile.avatarUrl,
            profileUrl: profile.profileUrl,
            bio: profile.bio,
          };
          saveSyncConfig(updated);
          setConfig(updated);
        })
        .catch(() => {
          /* ignore silent backfill errors */
        });
    }

    if (handledCallbackRef.current) return;
    handledCallbackRef.current = true;

    const url = new URL(window.location.href);

    // 1) Quick transfer link (#sync=...)
    if (url.hash.startsWith("#sync=")) {
      const encoded = url.hash.slice("#sync=".length);
      const decoded = decodeSyncPayload(encoded);
      window.history.replaceState({}, "", `${url.pathname}${url.search}`);
      if (decoded) {
        const res = importProgress(decoded);
        if (res.ok) {
          setFeedback({
            type: "ok",
            text: "پیشرفت شما با موفقیت از لینک انتقال بازیابی شد.",
          });
        } else {
          setFeedback({ type: "error", text: res.error });
        }
      } else {
        setFeedback({ type: "error", text: "لینک انتقال معتبر نیست." });
      }
      return;
    }

    // 2) OAuth error param
    const ghError = url.searchParams.get("github_error");
    if (ghError) {
      url.searchParams.delete("github_error");
      window.history.replaceState({}, "", url.pathname);
      setFeedback({
        type: "error",
        text:
          ghError === "not_configured"
            ? "اتصال یک‌کلیکه گیتهاب فقط روی نسخه آنلاین فعال است؛ می‌توانید از اتصال دستی با توکن استفاده کنید."
            : "احراز هویت گیتهاب لغو شد یا با خطا مواجه شد.",
      });
      return;
    }

    // 3) OAuth callback (?code=...)
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state") ?? "";
    if (!code) return;

    url.searchParams.delete("code");
    url.searchParams.delete("state");
    window.history.replaceState({}, "", url.pathname);

    void (async () => {
      setBusy(true);
      setFeedback({ type: "ok", text: "در حال تکمیل اتصال به گیتهاب..." });
      try {
        const res = await fetch("/api/github-exchange", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, state }),
        });
        const data = (await res.json()) as {
          access_token?: string;
          error?: string;
        };
        if (!res.ok || !data.access_token) {
          throw new Error(data.error ?? "دریافت توکن از گیتهاب ناموفق بود.");
        }
        await finalizeConnection(data.access_token);
      } catch (err) {
        setFeedback({
          type: "error",
          text:
            err instanceof Error ? err.message : "خطا در اتصال به گیتهاب.",
        });
      } finally {
        setBusy(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function finalizeConnection(token: string) {
    const profile = await fetchGitHubProfile(token);
    const localState = useProgressStore.getState();
    const hasLocalProgress =
      localState.xp > 0 ||
      localState.completedScenarios.length > 0 ||
      localState.bookmarkedCommands.length > 0;

    const existing = await pullProgressFromGist(token);

    if (existing && !hasLocalProgress) {
      importProgress(existing.content);
      const nextCfg: GitHubSyncConfig = {
        token,
        ...profile,
        gistId: existing.gistId,
        gistUrl: existing.gistUrl,
        lastSyncedAt: new Date().toISOString(),
      };
      saveSyncConfig(nextCfg);
      setConfig(nextCfg);
      setFeedback({
        type: "ok",
        text: `حساب @${profile.username} متصل شد و پیشرفت ذخیره‌شده شما از GitHub Gist بازیابی شد.`,
      });
      return;
    }

    if (!existing && hasLocalProgress) {
      const pushed = await pushProgressToGist(token, exportProgress());
      const nextCfg: GitHubSyncConfig = {
        token,
        ...profile,
        gistId: pushed.gistId,
        gistUrl: pushed.gistUrl,
        lastSyncedAt: pushed.syncedAt,
      };
      saveSyncConfig(nextCfg);
      setConfig(nextCfg);
      setFeedback({
        type: "ok",
        text: `حساب @${profile.username} متصل شد و پیشرفت فعلی شما در یک Secret Gist ذخیره شد.`,
      });
      return;
    }

    const nextCfg: GitHubSyncConfig = {
      token,
      ...profile,
      gistId: existing?.gistId ?? null,
      gistUrl: existing?.gistUrl ?? null,
      lastSyncedAt: null,
    };
    saveSyncConfig(nextCfg);
    setConfig(nextCfg);
    setFeedback({
      type: "ok",
      text: `حساب @${profile.username} با موفقیت متصل شد.`,
    });
  }

  async function handleManualConnect(e: React.FormEvent) {
    e.preventDefault();
    const token = manualToken.trim();
    if (!token) return;
    setBusy(true);
    setFeedback(null);
    try {
      await finalizeConnection(token);
      setManualToken("");
      setShowManualToken(false);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "توکن معتبر نیست.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handlePush() {
    if (!config) return;
    setBusy(true);
    setFeedback(null);
    try {
      const pushed = await pushProgressToGist(
        config.token,
        exportProgress(),
        config.gistId
      );
      const nextCfg: GitHubSyncConfig = {
        ...config,
        gistId: pushed.gistId,
        gistUrl: pushed.gistUrl,
        lastSyncedAt: pushed.syncedAt,
      };
      saveSyncConfig(nextCfg);
      setConfig(nextCfg);
      setFeedback({
        type: "ok",
        text: "پیشرفت فعلی شما با موفقیت در GitHub Gist مخفی ذخیره شد.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "خطا در ارسال به گیتهاب.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handlePull() {
    if (!config) return;
    setBusy(true);
    setFeedback(null);
    try {
      const pulled = await pullProgressFromGist(config.token, config.gistId);
      if (!pulled) {
        setFeedback({
          type: "error",
          text: "هیچ فایل ذخیره‌شده‌ای (linuxcmd-progress.json) در Gist شما پیدا نشد.",
        });
        return;
      }
      const res = importProgress(pulled.content);
      if (!res.ok) {
        setFeedback({ type: "error", text: res.error });
        return;
      }
      const nextCfg: GitHubSyncConfig = {
        ...config,
        gistId: pulled.gistId,
        gistUrl: pulled.gistUrl,
        lastSyncedAt: new Date().toISOString(),
      };
      saveSyncConfig(nextCfg);
      setConfig(nextCfg);
      setFeedback({
        type: "ok",
        text: "پیشرفت شما با موفقیت از GitHub Gist روی این دستگاه بازیابی شد.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "خطا در دریافت از گیتهاب.",
      });
    } finally {
      setBusy(false);
    }
  }

  function handleDisconnect() {
    saveSyncConfig(null);
    setConfig(null);
    setFeedback({
      type: "ok",
      text: "اتصال گیتهاب قطع شد (داده‌های فعلی مرورگر دست‌نخورده باقی ماندند).",
    });
  }

  async function handleCopyTransferLink() {
    const encoded = encodeSyncPayload(exportProgress());
    const shareUrl = `${window.location.origin}/progress#sync=${encoded}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setFeedback({
        type: "ok",
        text: "لینک انتقال سریع کپی شد — این لینک را روی دستگاه دیگر باز کنید تا پیشرفتتان منتقل شود.",
      });
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setFeedback({
        type: "error",
        text: "کپی خودکار در این مرورگر ممکن نشد.",
      });
    }
  }

  function formatSyncTime(iso: string | null): string | null {
    if (!iso) return null;
    try {
      return new Intl.DateTimeFormat("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
        month: "short",
        day: "numeric",
      }).format(new Date(iso));
    } catch {
      return null;
    }
  }

  const formattedLastSync = formatSyncTime(config?.lastSyncedAt ?? null);

  // DISCONNECTED STATE: Clean centered box with "اتصال به گیتهاب" right in the middle
  if (!config) {
    return (
      <section
        id="github-sync"
        className="scroll-mt-24 rounded-xl border border-hairline bg-surface px-6 py-8 text-center"
      >
        <div className="mx-auto flex max-w-md flex-col items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-canvas-alt text-fg">
            <GitHubIcon className="h-5 w-5" />
          </div>

          <div className="space-y-1">
            <h2 className="text-base font-bold text-fg">
              همگام‌سازی پیشرفت با گیتهاب
            </h2>
            <p className="text-xs leading-[1.85] text-fg-secondary">
              با اتصال حساب گیتهاب، پیشرفت شما در یک Secret Gist خصوصی ذخیره
              می‌شود تا روی همه دستگاه‌هایتان همگام باشد.
            </p>
          </div>

          <a
            href="/api/github-login"
            className="focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[4px] bg-fg px-5 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
          >
            <GitHubIcon className="h-4 w-4" />
            <span>{busy ? "در حال اتصال..." : "اتصال به گیتهاب"}</span>
          </a>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-1 text-xs text-fg-muted">
            <button
              type="button"
              onClick={handleCopyTransferLink}
              className="focus-ring-geist inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-fg"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
              ) : (
                <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>
                {copiedLink ? "لینک کپی شد" : "کپی لینک انتقال سریع"}
              </span>
            </button>

            <span aria-hidden="true" className="text-hairline-strong">
              ·
            </span>

            <button
              type="button"
              onClick={() => setShowManualToken((v) => !v)}
              className="focus-ring-geist inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-fg"
            >
              <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>اتصال دستی با توکن</span>
            </button>
          </div>

          {showManualToken && (
            <form
              onSubmit={handleManualConnect}
              className="mt-2 flex w-full flex-col gap-2 border-t border-hairline pt-4 sm:flex-row sm:items-center"
            >
              <input
                type="password"
                dir="ltr"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                aria-label="توکن گیتهاب با دسترسی gist"
                className="focus-ring-geist h-9 min-w-0 flex-1 rounded-[4px] border border-hairline bg-canvas-alt px-3 font-mono text-xs text-fg placeholder:text-fg-muted"
              />
              <button
                type="submit"
                disabled={busy || !manualToken.trim()}
                className="focus-ring-geist inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-[4px] bg-fg px-4 text-xs font-semibold text-canvas disabled:opacity-50"
              >
                اتصال
              </button>
              <a
                href="https://github.com/settings/tokens/new?scopes=gist&description=LinuxCMD+Sync"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 text-xs text-fg-secondary underline underline-offset-4 hover:text-fg"
              >
                <span>ساخت توکن</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </form>
          )}

          {feedback && (
            <p
              className={
                feedback.type === "error"
                  ? "text-xs text-rose-500"
                  : "text-xs text-fg-secondary"
              }
            >
              {feedback.text}
            </p>
          )}
        </div>
      </section>
    );
  }

  // CONNECTED STATE: Full GitHub Profile Details + Live Sync Status & Actions
  return (
    <section
      id="github-sync"
      className="scroll-mt-24 space-y-5 rounded-xl border border-hairline bg-surface p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* GitHub User Profile Info */}
        <div className="flex items-center gap-4">
          {config.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={config.avatarUrl}
              alt={config.name ?? config.username}
              width={52}
              height={52}
              className="h-13 w-13 shrink-0 rounded-full border border-hairline object-cover"
            />
          ) : (
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full border border-hairline bg-canvas-alt text-fg">
              <GitHubIcon className="h-6 w-6" />
            </div>
          )}

          <div className="min-w-0 space-y-0.5 text-start">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-base font-bold text-fg">
                {config.name ?? config.username}
              </h2>
              <a
                href={
                  config.profileUrl ?? `https://github.com/${config.username}`
                }
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="inline-flex items-center gap-1 font-mono text-xs text-fg-muted transition-colors hover:text-fg"
              >
                <span>@{config.username}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            {config.bio && (
              <p className="line-clamp-1 text-xs text-fg-secondary">
                {config.bio}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-fg-muted">
              <span
                aria-hidden="true"
                className={
                  busy
                    ? "h-2 w-2 animate-pulse rounded-full bg-amber-400"
                    : config.lastSyncedAt
                      ? "h-2 w-2 rounded-full bg-emerald-500"
                      : "h-2 w-2 rounded-full bg-amber-400"
                }
              />
              <span className="font-medium text-fg">
                {busy
                  ? "در حال همگام‌سازی..."
                  : config.lastSyncedAt
                    ? "متصل و سینک‌شده"
                    : "متصل (آماده سینک)"}
              </span>
              {formattedLastSync && (
                <>
                  <span>·</span>
                  <span className="tabular-nums">
                    آخرین سینک: {formattedLastSync}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Sync Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handlePush}
            className="focus-ring-geist inline-flex h-9 cursor-pointer items-center gap-2 rounded-[4px] bg-fg px-4 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90 disabled:opacity-50"
          >
            <RefreshCw
              className={busy ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"}
              strokeWidth={2}
            />
            <span>{busy ? "در حال سینک..." : "همگام‌سازی (Sync)"}</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={handlePull}
            className="focus-ring-geist inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[4px] border border-hairline bg-canvas-alt px-3 text-xs font-medium text-fg transition-colors duration-150 hover:bg-raised disabled:opacity-50"
          >
            <CloudDownload className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>دریافت</span>
          </button>

          {config.gistUrl && (
            <a
              href={config.gistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring-geist inline-flex h-9 items-center gap-1 rounded-[4px] border border-hairline bg-canvas-alt px-3 text-xs text-fg-secondary transition-colors hover:text-fg"
            >
              <span>Gist</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          <button
            type="button"
            onClick={handleDisconnect}
            title="قطع اتصال گیتهاب"
            className="focus-ring-geist inline-flex h-9 cursor-pointer items-center gap-1 px-2 text-xs text-fg-muted transition-colors hover:text-fg"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {feedback && (
        <p
          className={
            feedback.type === "error"
              ? "border-t border-hairline pt-3 text-xs text-rose-500"
              : "border-t border-hairline pt-3 text-xs text-fg-secondary"
          }
        >
          {feedback.text}
        </p>
      )}
    </section>
  );
}
