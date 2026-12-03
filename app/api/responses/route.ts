import { NextResponse } from "next/server";
import { validateResponse } from "@/lib/validation";
import { publicClient, RESPONSES_TABLE } from "@/lib/supabase/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";

/**
 * POST /api/responses — accept one anonymous farewell reflection.
 *
 * Pipeline: rate limit -> honeypot -> validate/sanitize -> RLS-guarded INSERT.
 * The success response is only sent after the database confirms the write.
 */
export async function POST(request: Request) {
  // 1. Basic spam protection: cap submissions per IP.
  const ip = clientIp(request.headers);
  const limit = rateLimit(`responses:${ip}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Coba lagi sebentar lagi." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  // 2. Parse body.
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format data tidak valid." },
      { status: 400 }
    );
  }

  // 3. Honeypot: real users never fill the hidden "website" field.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    // Pretend success so bots don't learn the trap exists.
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  // 4. Server-side validation (source of truth).
  const result = validateResponse(body);
  if (!result.ok || !result.data) {
    return NextResponse.json(
      { error: "Beberapa jawaban belum lengkap.", fields: result.errors },
      { status: 422 }
    );
  }

  // 5. Insert through the anon client — RLS permits INSERT only.
  let supabase;
  try {
    supabase = publicClient();
  } catch {
    return NextResponse.json(
      { error: "Server belum dikonfigurasi dengan benar." },
      { status: 500 }
    );
  }

  // No .select() here: under RLS the anon role has INSERT but not SELECT, so
  // asking the row back would fail. Default `return=minimal` needs no read.
  const { error } = await supabase.from(RESPONSES_TABLE).insert(result.data);

  if (error) {
    return NextResponse.json(
      { error: "Gagal menyimpan jawaban. Silakan coba lagi." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
