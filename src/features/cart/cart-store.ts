import "server-only";
import { cookies } from "next/headers";
import { CART_COOKIE, CART_MAX_AGE, parseCart, serializeCart, type CartEntry } from "./cookie";

/** Options for cookies the browser must not read: no script access, same-site only. */
export const privateCookie = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge,
});

export async function readCartEntries(): Promise<CartEntry[]> {
  return parseCart((await cookies()).get(CART_COOKIE)?.value);
}

/** Saves the cart; an empty cart removes the cookie. Only Server Actions and Route Handlers may call this. */
export async function writeCartEntries(entries: CartEntry[]): Promise<void> {
  const store = await cookies();
  if (entries.length === 0) store.delete(CART_COOKIE);
  else store.set(CART_COOKIE, serializeCart(entries), privateCookie(CART_MAX_AGE));
}
