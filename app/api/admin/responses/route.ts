import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/auth";
import { adminClient, RESPONSES_TABLE } from "@/lib/supabase/server";

/**
 * GET /api/admin/responses — return every stored response.
 *
 * Guarded by the signed admin session cookie. Only after that check passes do
 * we touch the service-role client, so the full dataset is never reachable
 * through any public/anon path.
 */
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;

  if (!verifySessionToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let supabase;
  try {
    supabase = adminClient();
  } catch {
    return NextResponse.json(
      { error: "Server belum dikonfigurasi dengan benar." },
      { status: 500 }
    );
  }

  // select("*") so a newly added column (e.g. deep_question_prompt) is returned
  // without this query failing if the migration has not run yet.
  const { data, error } = await supabase
    .from(RESPONSES_TABLE)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Gagal memuat data." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    { responses: data ?? [], total: data?.length ?? 0 },
    { headers: { "Cache-Control": "no-store" } }
  );
}
