"use server";

import { isLocale } from "@/i18n/locales";
import { createClient } from "@/lib/supabase/server";
import { getCart } from "./load";
import { readCartEntries, writeCartEntries } from "./cart-store";
import { addEntry, cartCount, isUuid, MAX_QUANTITY, removeEntry, setEntryQuantity } from "./cookie";

export type AddToCartResult = { ok: true; count: number } | { ok: false; error: "invalid" | "unavailable" };

/** Add to cart from the product page. Only variants that are published, active and in stock can be added. */
export async function addToCartAction(variantId: string, quantity: number): Promise<AddToCartResult> {
  if (!isUuid(variantId) || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return { ok: false, error: "invalid" };
  }
  const supabase = await createClient();
  const { data } = await supabase.from("variant_availability").select("in_stock").eq("variant_id", variantId).maybeSingle();
  if (!data?.in_stock) return { ok: false, error: "unavailable" };

  const entries = addEntry(await readCartEntries(), variantId, quantity);
  await writeCartEntries(entries);
  return { ok: true, count: cartCount(entries) };
}

/**
 * Cart page buttons: the form sends the variant id and an intent
 * (increase, decrease or remove). Works without client JavaScript.
 */
export async function updateCartLineAction(formData: FormData): Promise<void> {
  const variantId = formData.get("variantId");
  const intent = formData.get("intent");
  if (!isUuid(variantId)) return;

  const entries = await readCartEntries();
  const current = entries.find((e) => e.variantId === variantId.toLowerCase());
  if (!current) return;

  if (intent === "remove") await writeCartEntries(removeEntry(entries, variantId));
  else if (intent === "increase") await writeCartEntries(setEntryQuantity(entries, variantId, current.quantity + 1));
  else if (intent === "decrease") await writeCartEntries(setEntryQuantity(entries, variantId, current.quantity - 1));
}

/**
 * Quick add from a product card: one piece. A product with one size adds that size; a product with several sizes
 * adds the cheapest one that is in stock (the same size the card's price comes from). The customer can change
 * the size or quantity in the cart.
 */
export async function quickAddAction(productId: string): Promise<AddToCartResult> {
  if (!isUuid(productId)) return { ok: false, error: "invalid" };
  const supabase = await createClient();
  const { data } = await supabase.from("variant_availability").select("variant_id, in_stock").eq("product_id", productId);
  const inStock = (data ?? []).filter((v) => v.in_stock).map((v) => v.variant_id);
  if (inStock.length === 0) return { ok: false, error: "unavailable" };
  if (inStock.length === 1) return addToCartAction(inStock[0], 1);

  const { data: cheapest } = await supabase
    .from("product_variants")
    .select("id")
    .in("id", inStock)
    .order("price_minor", { ascending: true })
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();
  return addToCartAction(cheapest?.id ?? inStock[0], 1);
}

export interface DrawerLine {
  variantId: string;
  productSlug: string;
  name: string;
  label: string;
  unitPriceMinor: number;
  quantity: number;
  image: { src: string; alt: string } | null;
  inStock: boolean;
}

/** What the slide-in cart needs: lines and the numbers for the free-delivery bar and the subtotal. */
export interface DrawerCart {
  lines: DrawerLine[];
  count: number;
  subtotalMinor: number;
  freeDelivery: boolean;
  remainingForFreeMinor: number | null;
  /** True when checkout must wait (out-of-stock line or delivery not set up): the drawer then links to the cart page. */
  blocked: boolean;
}

export async function getCartDrawerAction(locale: string): Promise<DrawerCart> {
  const cart = await getCart(isLocale(locale) ? locale : "en");
  return {
    lines: cart.lines.map((l) => ({
      variantId: l.variantId,
      productSlug: l.productSlug,
      name: l.name,
      label: l.label,
      unitPriceMinor: l.unitPriceMinor,
      quantity: l.quantity,
      image: l.image ? { src: l.image.src, alt: l.image.alt } : null,
      inStock: l.inStock,
    })),
    count: cart.count,
    subtotalMinor: cart.totals.subtotalMinor,
    freeDelivery: cart.totals.freeDelivery,
    remainingForFreeMinor: cart.totals.remainingForFreeMinor,
    blocked: cart.blocked,
  };
}
