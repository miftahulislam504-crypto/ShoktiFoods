import "server-only";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { clientIp, rateBuckets, type RateAction } from "./policy";

/**
 * Counts one attempt and says whether it may go on (true) or must be refused
 * (false). `id` is the second thing to limit by: the phone number at checkout,
 * the e-mail address for sign-in and password reset.
 *
 * If the database cannot be reached the attempt is allowed: a real customer
 * must never be blocked by a fault in the limiter. The fault is logged.
 */
export async function checkRateLimit(action: RateAction, id: string | null = null): Promise<boolean> {
  try {
    const buckets = await rateBuckets(action, { ip: clientIp(await headers()), id });
    if (buckets.length === 0) return true;
    const db = createAdminClient();
    const results = await Promise.all(
      buckets.map(async (b) => {
        const { data, error } = await db.rpc("rate_limit_hit", {
          p_bucket: b.bucket,
          p_limit: b.limit,
          p_window_seconds: b.windowSeconds,
        });
        if (error) throw new Error(error.message);
        return data !== false;
      }),
    );
    return results.every(Boolean);
  } catch (error) {
    console.error("rate limit check failed (attempt allowed)", error instanceof Error ? error.message : error);
    return true;
  }
}
