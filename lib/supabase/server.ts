import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase clients.
 *
 * Nothing here is ever imported by a Client Component — all database access
 * runs inside Route Handlers. Two clients with different privilege:
 *
 *  - publicClient:  anon key. Row Level Security limits it to INSERT only.
 *                   Used for accepting public form submissions.
 *  - adminClient:   service-role key. Bypasses RLS for reads. Only used in
 *                   admin routes AFTER the session cookie has been verified.
 *
 * The service-role key must never be exposed to the browser. It is read from
 * SUPABASE_SERVICE_ROLE_KEY (no NEXT_PUBLIC_ prefix) so the bundler cannot
 * leak it into client code.
 */

/**
 * Read the first non-empty value among several env var names. This keeps the
 * app working with both our own `.env.local` names and the ones injected by
 * Vercel's native Supabase integration, which may omit the NEXT_PUBLIC_ prefix
 * or use the newer publishable/secret key names.
 */
function firstEnv(...names: string[]): string | undefined {
  for (const n of names) {
    const v = process.env[n];
    if (v && v.trim() !== "") return v;
  }
  return undefined;
}

function requireUrl(): string {
  const url = firstEnv("NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL");
  if (!url) {
    throw new Error(
      "Supabase URL is not configured (NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL)."
    );
  }
  return url;
}

export function publicClient(): SupabaseClient {
  const anonKey = firstEnv(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_ANON_KEY",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_PUBLISHABLE_KEY"
  );
  if (!anonKey) {
    throw new Error("Supabase anon/publishable key is not configured.");
  }
  return createClient(requireUrl(), anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function adminClient(): SupabaseClient {
  const serviceKey = firstEnv(
    "SUPABASE_SERVICE_ROLE_KEY",
    "SUPABASE_SECRET_KEY"
  );
  if (!serviceKey) {
    throw new Error("Supabase service-role/secret key is not configured.");
  }
  return createClient(requireUrl(), serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const RESPONSES_TABLE = "farewell_responses";
