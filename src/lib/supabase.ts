import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { makeKeepaliveFetch } from "@/lib/writeCheck";

/**
 * The archive's backend is Lovable Cloud (Supabase). Turning Cloud on in the
 * Lovable project writes these two variables into `.env`; until then they're
 * empty, and every caller gets `null` and shows a "not connected yet" state
 * instead of crashing.
 */

/** Storage bucket for session photos. Public read, officer-only write. */
export const PHOTO_BUCKET = "archive-photos";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (client) return client;
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
  if (!url || !key) return null;
  client = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true },
    // Autosaves fired as the page closes still reach the server.
    global: { fetch: makeKeepaliveFetch((input, init) => fetch(input, init)) },
  });
  return client;
}

/** Test-only: forget the memoised client so env changes take effect. */
export function resetSupabaseForTests() {
  client = null;
}
