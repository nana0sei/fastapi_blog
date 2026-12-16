import { BACKEND_URL, getSession, jwtExpiry } from "@/lib/session";
import type { Token } from "@/lib/entities/auth";

/**
 * Exchanges email + password for a FastAPI JWT, seals it into the session
 * cookie, and responds with the signed-in user (`UserPrivate`).
 */
export async function POST(request: Request) {
  const { email, password } = (await request.json().catch(() => ({}))) as {
    email?: unknown;
    password?: unknown;
  };
  if (typeof email !== "string" || typeof password !== "string") {
    return Response.json(
      { detail: "Email and password are required." },
      { status: 400 },
    );
  }

  let tokenResponse: Response;
  try {
    // OAuth2PasswordRequestForm: form-encoded, and the email goes in `username`
    tokenResponse = await fetch(`${BACKEND_URL}/api/users/token`, {
      method: "POST",
      body: new URLSearchParams({ username: email, password }),
    });
  } catch {
    return backendUnreachable();
  }

  if (!tokenResponse.ok) {
    return new Response(tokenResponse.body, {
      status: tokenResponse.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { access_token } = (await tokenResponse.json()) as Token;
  const expiresAt = jwtExpiry(access_token);
  if (!expiresAt) {
    return Response.json(
      { detail: "The API returned a token without an expiry." },
      { status: 502 },
    );
  }

  const meResponse = await fetch(`${BACKEND_URL}/api/users/me`, {
    headers: { Authorization: `Bearer ${access_token}` },
  }).catch(() => null);
  if (!meResponse) return backendUnreachable();
  if (!meResponse.ok) {
    return new Response(meResponse.body, {
      status: meResponse.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  const ttl = Math.floor((expiresAt - Date.now()) / 1000);
  const session = await getSession(ttl);
  session.accessToken = access_token;
  session.expiresAt = expiresAt;
  await session.save();

  return Response.json(await meResponse.json());
}

function backendUnreachable() {
  return Response.json(
    { detail: "Can't reach the API." },
    { status: 503, headers: { "X-Backend-Unreachable": "1" } },
  );
}
