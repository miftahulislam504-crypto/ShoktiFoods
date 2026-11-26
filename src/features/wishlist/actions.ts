"use server";

import { isUuid } from "@/features/cart/cookie";
import { createClient } from "@/lib/supabase/server";
import { toggleWishlist } from "./cookie";
import { readWishlist, writeWishlist } from "./store";

export type ToggleWishlistResult = { ok: true; saved: boolean; ids: string[] } | { ok: false };

/**
 * Heart button: saves the product, or removes it if it is already saved. Only
 * published products can be added (the product_listing view shows nothing else).
 * Removing needs no check, so a product that was unpublished can still be removed.
 */
export async function toggleWishlistAction(productId: string): Promise<ToggleWishlistResult> {
  if (!isUuid(productId)) return { ok: false };
  const current = await readWishlist();
  if (!current.includes(productId.toLowerCase())) {
    const supabase = await createClient();
    const { data } = await supabase.from("product_listing").select("product_id").eq("product_id", productId).maybeSingle();
    if (!data) return { ok: false };
  }
  const { ids, saved } = toggleWishlist(current, productId);
  await writeWishlist(ids);
  return { ok: true, saved, ids };
}
