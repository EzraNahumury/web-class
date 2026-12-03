import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/auth";
import { adminClient, RESPONSES_TABLE } from "@/lib/supabase/server";

/**
 * DELETE /api/admin/responses/[id] — permanently remove one response.
 *
 * Guarded by the signed admin session cookie. Uses the service-role client
 * (RLS grants the public role no DELETE), so only an authenticated keeper can
 * reach it.
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!verifySessionToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!id) {
    return NextResponse.json({ error: "Missing id." }, { status: 400 });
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

  const { error } = await supabase
    .from(RESPONSES_TABLE)
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: "Gagal menghapus data." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
