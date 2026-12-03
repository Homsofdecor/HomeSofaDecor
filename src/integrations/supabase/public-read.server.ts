import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

let _publicClient: ReturnType<typeof createClient<Database>> | undefined;
let _warnedAnonFallback = false;

/**
 * Returns `supabaseAdmin` when `SUPABASE_SERVICE_ROLE_KEY` is configured,
 * falling back to the publishable (anon) key for local environments where
 * only public credentials are present in `.env`.
 */
export async function getPublicReadSupabase() {
  if (process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    const { supabaseAdmin } = await import("./client.server");
    return supabaseAdmin;
  }

  const url = process.env["SUPABASE_URL"] || process.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] || process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

  if (!url || !key) {
    throw new Error(
      "Missing Supabase environment variables: SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.",
    );
  }

  if (!_warnedAnonFallback) {
    _warnedAnonFallback = true;
    console.warn(
      "[Supabase] SUPABASE_SERVICE_ROLE_KEY is not set; using SUPABASE_PUBLISHABLE_KEY for public read-only loaders.",
    );
  }

  if (!_publicClient) {
    _publicClient = createClient<Database>(url, key, {
      auth: {
        storage: undefined,
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return _publicClient;
}
