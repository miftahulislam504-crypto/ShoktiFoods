import "server-only";
import { toProductCard, type ProductCard, type ProductListingRow } from "@/features/catalog/product-card";
import type { Locale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/**
 * The saved products that are still published, in the order they were saved
 * (newest first). Ids whose product was unpublished or deleted are left out.
 */
export async function listWishlistProducts(ids: string[], locale: Locale): Promise<ProductCard[]> {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("product_listing").select("*").in("product_id", ids);
  if (error) throw new Error(`Could not load the wishlist: ${error.message}`);

  const supabaseUrl = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  const byId = new Map(((data ?? []) as ProductListingRow[]).map((row) => [row.product_id.toLowerCase(), toProductCard(row, locale, supabaseUrl)]));
  return ids.flatMap((id) => byId.get(id) ?? []);
}
