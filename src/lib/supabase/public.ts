import { createClient } from "@supabase/supabase-js";
import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Supabase client for public reads that do not depend on who is looking:
 * the sitemap and content that is cached between visitors. It never reads or
 * writes cookies, so it can run inside a cache. It acts as the anonymous role,
 * so RLS shows only published items.
 */
export function createPublicClient() {
  const env = getPublicEnv();
  return createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
