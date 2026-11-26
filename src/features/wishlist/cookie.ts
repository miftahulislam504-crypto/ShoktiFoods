// The wishlist is a cookie, like the cart: no sign-in needed and nothing new in
// the database. It holds only product ids (newest first); names, prices and
// photos always come from the database when the wishlist page is drawn.
import { isUuid } from "@/features/cart/cookie";

export const WISHLIST_COOKIE = "sf_wishlist";
export const WISHLIST_MAX = 50;
/** One year, in seconds. */
export const WISHLIST_MAX_AGE = 60 * 60 * 24 * 365;

/** Reads "uuid,uuid". Malformed ids, repeats and anything beyond WISHLIST_MAX are dropped. */
export function parseWishlist(raw: string | undefined | null): string[] {
  if (!raw || raw.length > 2000) return [];
  const seen = new Set<string>();
  for (const part of raw.split(",")) {
    if (!isUuid(part)) continue;
    seen.add(part.toLowerCase());
    if (seen.size >= WISHLIST_MAX) break;
  }
  return [...seen];
}

export const serializeWishlist = (ids: string[]): string => ids.join(",");

/** Adds a product at the front, or removes it if it is already saved. The oldest entry makes room when the list is full. */
export function toggleWishlist(ids: string[], productId: string): { ids: string[]; saved: boolean } {
  const id = productId.toLowerCase();
  if (ids.includes(id)) return { ids: ids.filter((x) => x !== id), saved: false };
  return { ids: [id, ...ids].slice(0, WISHLIST_MAX), saved: true };
}
