import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  createSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";

/**
 * POST /api/admin/login — exchange the admin password for a signed session
 * cookie. Throttled per IP to slow brute-force attempts.
 */
export async function POST(request: Request) {
  const ip = clientIp(request.headers);
  const limit = rateLimit(`admin-login:${ip}`, 8, 5 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan login. Coba lagi nanti." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format tidak valid." }, { status: 400 });
  }

  let valid: boolean;
  try {
    valid = verifyPassword(body.password);
  } catch {
    return NextResponse.json(
      { error: "Autentikasi admin belum dikonfigurasi di server." },
      { status: 500 }
    );
  }

  if (!valid) {
    return NextResponse.json(
      { error: "Password salah." },
      { status: 401 }
    );
  }

  const { token, maxAge } = createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  return response;
}
