import "server-only";

import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";

/** What the encrypted session cookie holds. Never sent to the browser in readable form. */
export interface SessionData {
  /** FastAPI JWT from `POST /api/users/token` */
  accessToken?: string;
  /** Token expiry in ms since epoch, read from the JWT's `exp` claim */
  expiresAt?: number;
}

/** FastAPI's base URL, as seen from the Next.js server */
export const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const password = process.env.SESSION_PASSWORD;
if (!password || password.length < 32) {
  throw new Error(
    "SESSION_PASSWORD must be set to at least 32 characters (see .env.example).",
  );
}

function sessionOptions(ttl?: number): SessionOptions {
  return {
    password: password!,
    cookieName: "fastapi_blog_session",
    // Used only when saving; on login it's set to the token's remaining lifetime
    ttl,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  };
}

/** Reads the session from the request cookies (and lets route handlers save or destroy it) */
export async function getSession(ttl?: number) {
  return getIronSession<SessionData>(await cookies(), sessionOptions(ttl));
}

/** The stored token if it hasn't expired, otherwise `undefined` */
export function validToken(session: SessionData) {
  if (!session.accessToken || !session.expiresAt) return undefined;
  return session.expiresAt > Date.now() ? session.accessToken : undefined;
}

/**
 * Reads the `exp` claim (seconds) from a JWT without verifying it. FastAPI
 * verifies the token on every request; this only sizes the cookie lifetime.
 */
export function jwtExpiry(token: string) {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    ) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 : undefined;
  } catch {
    return undefined;
  }
}
