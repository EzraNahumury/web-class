import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/auth";

/** GET /api/admin/session — report whether the current session is valid. */
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  return NextResponse.json(
    { authenticated: verifySessionToken(token) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
