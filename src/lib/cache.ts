import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { isSharedCacheEnabled } from "./cache-mode";

/** Every cached public read below carries this tag, so one call refreshes them all. */
export const PUBLIC_CONTENT_TAG = "public-content";
/** Upper bound for staleness when a change is made outside the admin panel (for example in the SQL editor). */
export const PUBLIC_CONTENT_SECONDS = 300;

/**
 * Caches a public read (same for every visitor) between requests. Only data
 * that is display-only belongs here: navigation categories, footer pages,
 * announcement, contact details, logo. Prices, stock and delivery charges are
 * never cached; the order itself is always checked against the database.
 *
 * With SHARED_CONTENT_CACHE=off (the Cloudflare launch setup) nothing is cached and every call reads the database.
 *
 * A failed read is not cached. With `fallback` the caller gets that value
 * instead of an error; without it the error is thrown.
 */
export async function cachedPublic<T>(keyParts: string[], load: () => Promise<T>, fallback?: { value: T }): Promise<T> {
  try {
    if (!isSharedCacheEnabled(process.env)) return await load();
    return await unstable_cache(load, ["public", ...keyParts], {
      tags: [PUBLIC_CONTENT_TAG],
      revalidate: PUBLIC_CONTENT_SECONDS,
    })();
  } catch (error) {
    if (!fallback) throw error;
    console.error("public read failed", keyParts.join(":"), error instanceof Error ? error.message : error);
    return fallback.value;
  }
}

/** Call after an admin change to anything the store shows in its header, footer or pages. */
export function refreshPublicContent(): void {
  if (!isSharedCacheEnabled(process.env)) return; // nothing is cached, so nothing to refresh
  revalidateTag(PUBLIC_CONTENT_TAG);
  revalidatePath("/", "layout");
}
