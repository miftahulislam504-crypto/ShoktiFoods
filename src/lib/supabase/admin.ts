import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getPublicEnv, getSecretKey } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Service-role client. It BYPASSES row level security, so use it only in
 * trusted server code (for example creating an order after server-side price
 * checks) and never pass its results through unchecked.
 */
export function createAdminClient() {
  return createClient<Database>(getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, getSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
