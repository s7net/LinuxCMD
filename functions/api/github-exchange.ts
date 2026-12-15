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

function readCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return null;
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;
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
  if (!code) {
    return jsonResponse({ error: "کد تایید گیتهاب دریافت نشد." }, 400);
  }

  const cookieState = readCookie(
    request.headers.get("Cookie"),
    "linuxcmd_oauth_state"
  );
  if (cookieState && state && cookieState !== state) {
    return jsonResponse(
      { error: "تطابق امنیتی (state) نامعتبر است؛ لطفاً دوباره تلاش کنید." },
      403
    );
  }

  const origin = new URL(request.url).origin;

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
      redirect_uri: `${origin}/progress`,
    }),
  });

  if (!ghRes.ok) {
    return jsonResponse(
      { error: "خطا در ارتباط با سرور احراز هویت گیتهاب." },
      502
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
      400
    );
  }

  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Set-Cookie":
      "linuxcmd_oauth_state=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0",
  });

  return new Response(
    JSON.stringify({
      access_token: data.access_token,
      scope: data.scope ?? "",
    }),
    { status: 200, headers }
  );
}
