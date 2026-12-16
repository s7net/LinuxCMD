export const GIST_FILENAME = "linuxcmd-progress.json";
const GIST_DESCRIPTION = "LinuxCMD — ذخیره پیشرفت یادگیری لینوکس";
const SYNC_STORAGE_KEY = "linuxcmd-github-sync-v1";

export interface GitHubSyncConfig {
  token: string;
  username: string;
  name: string | null;
  avatarUrl: string | null;
  profileUrl: string | null;
  bio: string | null;
  gistId: string | null;
  gistUrl: string | null;
  lastSyncedAt: string | null;
}

export interface GitHubProfile {
  username: string;
  name: string | null;
  avatarUrl: string | null;
  profileUrl: string | null;
  bio: string | null;
}

interface GitHubUserResponse {
  login?: string;
  name?: string | null;
  avatar_url?: string | null;
  html_url?: string | null;
  bio?: string | null;
}

interface GitHubGistItem {
  id: string;
  html_url?: string;
  files?: Record<string, { filename?: string; content?: string }>;
}

export function loadSyncConfig(): GitHubSyncConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SYNC_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const obj = parsed as Partial<GitHubSyncConfig>;
    if (typeof obj.token !== "string" || !obj.token) return null;
    return {
      token: obj.token,
      username: typeof obj.username === "string" ? obj.username : "github",
      name: typeof obj.name === "string" ? obj.name : null,
      avatarUrl: typeof obj.avatarUrl === "string" ? obj.avatarUrl : null,
      profileUrl: typeof obj.profileUrl === "string" ? obj.profileUrl : null,
      bio: typeof obj.bio === "string" ? obj.bio : null,
      gistId: typeof obj.gistId === "string" ? obj.gistId : null,
      gistUrl: typeof obj.gistUrl === "string" ? obj.gistUrl : null,
      lastSyncedAt:
        typeof obj.lastSyncedAt === "string" ? obj.lastSyncedAt : null,
    };
  } catch {
    return null;
  }
}

export const SYNC_UPDATED_EVENT = "linuxcmd:sync-updated";

export function saveSyncConfig(config: GitHubSyncConfig | null): void {
  if (typeof window === "undefined") return;
  if (!config) {
    window.localStorage.removeItem(SYNC_STORAGE_KEY);
  } else {
    window.localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(config));
  }
  window.dispatchEvent(new CustomEvent(SYNC_UPDATED_EVENT));
}

function ghHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };
}

export async function fetchGitHubProfile(
  token: string
): Promise<GitHubProfile> {
  const res = await fetch("https://api.github.com/user", {
    headers: ghHeaders(token),
  });
  if (!res.ok) {
    throw new Error("توکن گیتهاب معتبر نیست یا منقضی شده است.");
  }
  const data = (await res.json()) as GitHubUserResponse;
  const username = data.login ?? "github";
  return {
    username,
    name: typeof data.name === "string" && data.name.trim() ? data.name : null,
    avatarUrl:
      typeof data.avatar_url === "string" ? data.avatar_url : null,
    profileUrl:
      typeof data.html_url === "string"
        ? data.html_url
        : `https://github.com/${username}`,
    bio: typeof data.bio === "string" && data.bio.trim() ? data.bio : null,
  };
}

export async function findLinuxCmdGist(
  token: string
): Promise<{ id: string; htmlUrl: string } | null> {
  const res = await fetch("https://api.github.com/gists?per_page=100", {
    headers: ghHeaders(token),
  });
  if (res.status === 401) {
    throw new Error(
      "نشست گیتهاب شما منقضی یا لغو شده است (401). لطفاً روی «خروج از حساب» بزنید و دوباره به گیتهاب متصل شوید."
    );
  }
  if (!res.ok) {
    throw new Error("خطا در خواندن لیست Gistهای گیتهاب.");
  }
  const gists = (await res.json()) as GitHubGistItem[];
  const found = gists.find((g) => Boolean(g.files && g.files[GIST_FILENAME]));
  if (!found) return null;
  return {
    id: found.id,
    htmlUrl: found.html_url ?? `https://gist.github.com/${found.id}`,
  };
}

export async function pushProgressToGist(
  token: string,
  progressJson: string,
  existingGistId?: string | null
): Promise<{ gistId: string; gistUrl: string; syncedAt: string }> {
  let targetId = existingGistId ?? null;
  if (!targetId) {
    const found = await findLinuxCmdGist(token);
    targetId = found?.id ?? null;
  }

  const endpoint = targetId
    ? `https://api.github.com/gists/${targetId}`
    : "https://api.github.com/gists";

  let res = await fetch(endpoint, {
    method: targetId ? "PATCH" : "POST",
    headers: ghHeaders(token),
    body: JSON.stringify({
      description: GIST_DESCRIPTION,
      ...(targetId ? {} : { public: false }),
      files: {
        [GIST_FILENAME]: {
          content: progressJson,
        },
      },
    }),
  });

  // If the previously saved Gist was deleted on GitHub (404), recreate a new Secret Gist automatically
  if (targetId && res.status === 404) {
    res = await fetch("https://api.github.com/gists", {
      method: "POST",
      headers: ghHeaders(token),
      body: JSON.stringify({
        description: GIST_DESCRIPTION,
        public: false,
        files: {
          [GIST_FILENAME]: {
            content: progressJson,
          },
        },
      }),
    });
  }

  if (res.status === 401) {
    throw new Error(
      "نشست گیتهاب شما منقضی یا لغو شده است (401). لطفاً روی «خروج از حساب» بزنید و دوباره به گیتهاب متصل شوید."
    );
  }

  if (!res.ok) {
    throw new Error("ذخیره در GitHub Gist ناموفق بود. دسترسی gist را بررسی کنید.");
  }

  const data = (await res.json()) as GitHubGistItem;
  return {
    gistId: data.id,
    gistUrl: data.html_url ?? `https://gist.github.com/${data.id}`,
    syncedAt: new Date().toISOString(),
  };
}

export async function pullProgressFromGist(
  token: string,
  existingGistId?: string | null
): Promise<{ content: string; gistId: string; gistUrl: string } | null> {
  let targetId = existingGistId ?? null;
  if (!targetId) {
    const found = await findLinuxCmdGist(token);
    if (!found) return null;
    targetId = found.id;
  }

  const res = await fetch(`https://api.github.com/gists/${targetId}`, {
    headers: ghHeaders(token),
  });
  if (res.status === 401) {
    throw new Error(
      "نشست گیتهاب شما منقضی یا لغو شده است (401). لطفاً روی «خروج از حساب» بزنید و دوباره به گیتهاب متصل شوید."
    );
  }
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error("خطا در دریافت فایل از GitHub Gist.");
  }

  const data = (await res.json()) as GitHubGistItem;
  const content = data.files?.[GIST_FILENAME]?.content;
  if (!content) return null;

  return {
    content,
    gistId: data.id,
    gistUrl: data.html_url ?? `https://gist.github.com/${data.id}`,
  };
}

/** Encode progress JSON into a URL-safe base64 string for instant device transfer links */
export function encodeSyncPayload(json: string): string {
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeSyncPayload(encoded: string): string | null {
  try {
    const padded = encoded
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(encoded.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

let autoSyncTimer: number | null = null;

/**
 * Debounced background sync to the user's Secret Gist whenever they are connected
 * and modify favorites, learned commands, or mission progress.
 */
export function scheduleBackgroundGistSync(getProgressJson: () => string): void {
  if (typeof window === "undefined") return;
  const current = loadSyncConfig();
  if (!current?.token) return;

  if (autoSyncTimer !== null) {
    window.clearTimeout(autoSyncTimer);
  }

  autoSyncTimer = window.setTimeout(() => {
    autoSyncTimer = null;
    const latestCfg = loadSyncConfig();
    if (!latestCfg?.token) return;

    void pushProgressToGist(
      latestCfg.token,
      getProgressJson(),
      latestCfg.gistId
    )
      .then((pushed) => {
        const fresh = loadSyncConfig();
        if (!fresh) return;
        saveSyncConfig({
          ...fresh,
          gistId: pushed.gistId,
          gistUrl: pushed.gistUrl,
          lastSyncedAt: pushed.syncedAt,
        });
      })
      .catch(() => {
        /* stay silent on transient offline/network errors */
      });
  }, 1800);
}
