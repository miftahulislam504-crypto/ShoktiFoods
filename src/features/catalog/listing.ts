import "server-only";
import type { Locale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { PAGE_SIZE, type ListingParams, type SortKey } from "./listing-params";
import { toProductCard, type ProductCard, type ProductListingRow } from "./product-card";

export interface ListOptions {
  locale: Locale;
  categorySlug?: string;
  featuredOnly?: boolean;
  excludeProductId?: string;
  /** Filters, sort and page from the URL. Omit for a fixed list (home page, related products). */
  params?: ListingParams;
  /** Fixed list size when no params are given. */
  limit?: number;
}

export interface ListResult {
  items: ProductCard[];
  total: number;
}

const ORDER: Record<SortKey, { column: string; ascending: boolean }[]> = {
  featured: [
    { column: "is_featured", ascending: false },
    { column: "sort_order", ascending: true },
    { column: "created_at", ascending: false },
  ],
  newest: [{ column: "created_at", ascending: false }],
  price_asc: [{ column: "price_minor", ascending: true }, { column: "sort_order", ascending: true }],
  price_desc: [{ column: "price_minor", ascending: false }, { column: "sort_order", ascending: true }],
};

/**
 * Published products for list pages, read from the product_listing view (no
 * stock quantities, only a yes/no). Prices are integer poisha; the URL's taka
 * values are converted here. Search text was cleaned by sanitizeSearchTerm.
 */
export async function listProducts(options: ListOptions): Promise<ListResult> {
  const { locale, params } = options;
  const supabase = await createClient();
  let query = supabase.from("product_listing").select("*", { count: "exact" });

  if (options.categorySlug) query = query.eq("category_slug", options.categorySlug);
  if (options.featuredOnly) query = query.eq("is_featured", true);
  if (options.excludeProductId) query = query.neq("product_id", options.excludeProductId);

  if (params) {
    if (params.q) {
      const term = `*${params.q}*`;
      query = query.or(
        `name_bn.ilike.${term},name_en.ilike.${term},summary_bn.ilike.${term},summary_en.ilike.${term},search_keywords.ilike.${term}`,
      );
    }
    if (params.minTaka !== null) query = query.gte("price_minor", params.minTaka * 100);
    if (params.maxTaka !== null) query = query.lte("price_minor", params.maxTaka * 100);
    if (params.inStock) query = query.eq("in_stock", true);
  }

  for (const { column, ascending } of ORDER[params?.sort ?? "featured"]) {
    query = query.order(column, { ascending });
  }

  const from = params ? (params.page - 1) * PAGE_SIZE : 0;
  const size = params ? PAGE_SIZE : (options.limit ?? PAGE_SIZE);
  const { data, count, error } = await query.range(from, from + size - 1);
  if (error) throw new Error(`Could not load products: ${error.message}`);

  const supabaseUrl = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  return {
    items: ((data ?? []) as ProductListingRow[]).map((row) => toProductCard(row, locale, supabaseUrl)),
    total: count ?? 0,
  };
}
