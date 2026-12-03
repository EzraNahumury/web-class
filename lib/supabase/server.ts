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

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

function requireUrl(): string {
  if (!url) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is not configured.");
  }
  return url;
}

export function publicClient(): SupabaseClient {
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!anonKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_ANON_KEY is not configured.");
  }
  return createClient(requireUrl(), anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function adminClient(): SupabaseClient {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured.");
  }
  return createClient(requireUrl(), serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const RESPONSES_TABLE = "farewell_responses";
