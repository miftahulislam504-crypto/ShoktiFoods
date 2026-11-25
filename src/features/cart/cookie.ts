// The cart lives in an httpOnly cookie so server components can render it and no
// client store is needed. The cookie holds only variant ids and quantities:
// prices, names and stock always come from the database.
export const CART_COOKIE = "sf_cart";
export const MAX_LINES = 30;
export const MAX_QUANTITY = 20;
/** 30 days, in seconds. */
export const CART_MAX_AGE = 60 * 60 * 24 * 30;

export interface CartEntry {
  variantId: string;
  quantity: number;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity)));

/** Reads "uuid:qty,uuid:qty". Anything malformed is dropped; the same variant is merged. */
export function parseCart(raw: string | undefined | null): CartEntry[] {
  if (!raw || raw.length > 2000) return [];
  const merged = new Map<string, number>();
  for (const part of raw.split(",")) {
    const [id, qty] = part.split(":");
    const quantity = Number(qty);
    if (!isUuid(id) || !Number.isInteger(quantity) || quantity < 1) continue;
    const key = id.toLowerCase();
    merged.set(key, clamp((merged.get(key) ?? 0) + quantity));
  }
  return [...merged].slice(0, MAX_LINES).map(([variantId, quantity]) => ({ variantId, quantity }));
}

export function serializeCart(entries: CartEntry[]): string {
  return entries.map((e) => `${e.variantId}:${e.quantity}`).join(",");
}

/** Adds quantity to a variant (keeps one line per variant, at most MAX_QUANTITY each). */
export function addEntry(entries: CartEntry[], variantId: string, quantity: number): CartEntry[] {
  const id = variantId.toLowerCase();
  const existing = entries.find((e) => e.variantId === id);
  if (existing) return entries.map((e) => (e === existing ? { ...e, quantity: clamp(e.quantity + quantity) } : e));
  if (entries.length >= MAX_LINES) return entries;
  return [...entries, { variantId: id, quantity: clamp(quantity) }];
}

/** Sets a line's quantity; zero or less removes it. */
export function setEntryQuantity(entries: CartEntry[], variantId: string, quantity: number): CartEntry[] {
  const id = variantId.toLowerCase();
  if (quantity < 1) return entries.filter((e) => e.variantId !== id);
  return entries.map((e) => (e.variantId === id ? { ...e, quantity: clamp(quantity) } : e));
}

export const removeEntry = (entries: CartEntry[], variantId: string) => setEntryQuantity(entries, variantId, 0);

/** Number of items (sum of quantities), for the header badge. */
export const cartCount = (entries: CartEntry[]): number => entries.reduce((sum, e) => sum + e.quantity, 0);
