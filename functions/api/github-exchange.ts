interface Env {
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface ExchangeBody {
  code?: unknown;
  state?: unknown;
}

interface GitHubTokenResponse {
  access_token?: string;
  scope?: string;
  error?: string;
  error_description?: string;
}

const CODE_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;
const STATE_PATTERN = /^[a-f0-9]{32}$/;

function readCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return null;
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
  clearStateCookie = false
): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  if (clearStateCookie) {
    headers.set(
      "Set-Cookie",
      "linuxcmd_oauth_state=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0"
    );
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const origin = new URL(request.url).origin;

  // Enforce same-origin request checks
  const reqOrigin = request.headers.get("Origin");
  const secFetchSite = request.headers.get("Sec-Fetch-Site");
  if (reqOrigin && reqOrigin !== origin) {
    return jsonResponse({ error: "درخواست از مبدا غیرمجاز رد شد." }, 403);
  }
  if (secFetchSite && secFetchSite !== "same-origin") {
    return jsonResponse({ error: "درخواست بین‌سایتی مجاز نیست." }, 403);
  }

  const clientId = env.GITHUB_CLIENT_ID?.trim();
  const clientSecret = env.GITHUB_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    return jsonResponse(
      { error: "تنظیمات GitHub OAuth روی سرور انجام نشده است." },
      500
    );
  }

  let parsed: ExchangeBody;
  try {
    parsed = (await request.json()) as ExchangeBody;
  } catch {
    return jsonResponse({ error: "درخواست نامعتبر است." }, 400);
  }

  const code = typeof parsed.code === "string" ? parsed.code.trim() : "";
  const state = typeof parsed.state === "string" ? parsed.state.trim() : "";

  if (!CODE_PATTERN.test(code)) {
    return jsonResponse({ error: "کد تایید گیتهاب نامعتبر است." }, 400);
  }

  // Strictly require and constant-time verify OAuth CSRF state cookie
  const cookieState = readCookie(
    request.headers.get("Cookie"),
    "linuxcmd_oauth_state"
  );
  if (
    !cookieState ||
    !STATE_PATTERN.test(state) ||
    !STATE_PATTERN.test(cookieState) ||
    !timingSafeEqualStr(cookieState, state)
  ) {
    return jsonResponse(
      { error: "تطابق امنیتی (state) نامعتبر است؛ لطفاً دوباره وارد شوید." },
      403,
      true
    );
  }

  const ghRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "LinuxCMD-Sync",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: `${origin}/profile`,
    }),
  });

  if (!ghRes.ok) {
    return jsonResponse(
      { error: "خطا در ارتباط با سرور احراز هویت گیتهاب." },
      502,
      true
    );
  }

  const data = (await ghRes.json()) as GitHubTokenResponse;
  if (!data.access_token) {
    return jsonResponse(
      {
        error:
          data.error_description ??
          data.error ??
          "توکن از گیتهاب دریافت نشد.",
      },
      400,
      true
    );
  }

  return jsonResponse(
    {
      access_token: data.access_token,
      scope: data.scope ?? "",
    },
    200,
    true
  );
}
