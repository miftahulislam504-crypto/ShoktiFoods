"use server";

import { createClient } from "@/lib/supabase/server";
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
