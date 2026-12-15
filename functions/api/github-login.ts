interface Env {
  GITHUB_CLIENT_ID?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const origin = new URL(request.url).origin;
  const clientId = env.GITHUB_CLIENT_ID?.trim();

  if (!clientId) {
    return Response.redirect(
      `${origin}/progress?github_error=not_configured`,
      302
    );
  }

  const stateBytes = new Uint8Array(16);
  crypto.getRandomValues(stateBytes);
  const state = Array.from(stateBytes, (b) => b.toString(16).padStart(2, "0")).join(
    ""
  );

  const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
  authorizeUrl.searchParams.set("client_id", clientId);
  authorizeUrl.searchParams.set("redirect_uri", `${origin}/progress`);
  authorizeUrl.searchParams.set("scope", "gist");
  authorizeUrl.searchParams.set("state", state);

  const headers = new Headers({
    Location: authorizeUrl.toString(),
    "Set-Cookie": `linuxcmd_oauth_state=${state}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=600`,
  });

  return new Response(null, { status: 302, headers });
}
