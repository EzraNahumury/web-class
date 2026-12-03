import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal, dependency-free admin session using a signed (HMAC-SHA256) cookie.
 *
 * The admin proves identity once with ADMIN_PASSWORD. On success we issue a
 * stateless token "<expiry>.<signature>" stored in an httpOnly cookie. No
 * database and no secrets ever reach the browser. The service-role Supabase
 * key stays server-side and is only used after this check passes.
 */

export const ADMIN_COOKIE = "fb_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "ADMIN_SESSION_SECRET is missing or too short (need >= 16 chars)."
    );
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/** Verify a plaintext password attempt against ADMIN_PASSWORD (constant-time). */
export function verifyPassword(attempt: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    throw new Error("ADMIN_PASSWORD is not configured.");
  }
  if (typeof attempt !== "string" || attempt.length === 0) return false;
  return safeEqual(attempt, expected);
}

/** Create a fresh signed session token. */
export function createSessionToken(): { token: string; maxAge: number } {
  const exp = Date.now() + SESSION_TTL_SECONDS * 1000;
  const payload = String(exp);
  const token = `${payload}.${sign(payload)}`;
  return { token, maxAge: SESSION_TTL_SECONDS };
}

/** Validate a session token: signature must match and must not be expired. */
export function verifySessionToken(token: unknown): boolean {
  if (typeof token !== "string") return false;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;

  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);

  let expected: string;
  try {
    expected = sign(payload);
  } catch {
    return false;
  }
  if (!safeEqual(signature, expected)) return false;

  const exp = Number(payload);
  return Number.isFinite(exp) && exp > Date.now();
}
