import "server-only";
import { cookies } from "next/headers";
import { privateCookie } from "@/features/cart/cart-store";
import { parseWishlist, serializeWishlist, WISHLIST_COOKIE, WISHLIST_MAX_AGE } from "./cookie";

export async function readWishlist(): Promise<string[]> {
  return parseWishlist((await cookies()).get(WISHLIST_COOKIE)?.value);
}

/** Saves the list; an empty list removes the cookie. Only Server Actions and Route Handlers may call this. */
export async function writeWishlist(ids: string[]): Promise<void> {
  const store = await cookies();
  if (ids.length === 0) store.delete(WISHLIST_COOKIE);
  else store.set(WISHLIST_COOKIE, serializeWishlist(ids), privateCookie(WISHLIST_MAX_AGE));
}
