import "server-only";
import { cache } from "react";
import { getDeliveryInfo } from "@/features/content/settings";
import type { Locale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { pickLocalized } from "@/lib/localized";
import { toMediaImage, type MediaImage, type MediaRow } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";
import { readCartEntries } from "./cart-store";
import { cartCount } from "./cookie";
import { computeTotals, type Totals } from "./pricing";

export interface CartLine {
  variantId: string;
  productSlug: string;
  name: string;
  label: string;
  unitPriceMinor: number;
  quantity: number;
  lineTotalMinor: number;
  image: MediaImage | null;
  inStock: boolean;
}

export interface CartView {
  lines: CartLine[];
  /** Items in the cookie that can no longer be bought (unpublished, archived or deleted). */
  removedCount: number;
  count: number;
  totals: Totals;
  deliveryConfigured: boolean;
  /** True when checkout must wait: an out-of-stock line, or delivery is not set up. */
  blocked: boolean;
}

type Rec = Record<string, unknown>;
interface Row extends Rec {
  id: string;
  sku: string;
  price_minor: number;
  product: (Rec & {
    slug: string;
    category: { slug: string } | null;
    images: { sort_order: number; media: MediaRow | null }[];
  }) | null;
}

const SELECT =
  "id, sku, label_bn, label_en, price_minor, " +
  "product:products(slug, name_bn, name_en, category:categories(slug), " +
  "images:product_images(sort_order, media:media_assets(bucket, path, width, height, alt_bn, alt_en)))";

/**
 * The cart as the customer sees it: names, prices and stock come from the
 * database (RLS hides anything unpublished); the cookie supplies only quantities.
 * Cached per request: the header, the page and the order action read the same cart.
 */
async function loadCart(locale: Locale): Promise<CartView> {
  const entries = await readCartEntries();
  const delivery = await getDeliveryInfo();
  const rule = delivery ?? { chargeMinor: 0, freeThresholdMinor: null };
  const empty = (removedCount: number): CartView => ({
    lines: [], removedCount, count: 0, totals: computeTotals(0, rule), deliveryConfigured: delivery !== null, blocked: true,
  });
  if (entries.length === 0) return empty(0);

  const ids = entries.map((e) => e.variantId);
  const supabase = await createClient();
  const [{ data: rows, error }, { data: stock }] = await Promise.all([
    supabase.from("product_variants").select(SELECT).in("id", ids),
    supabase.from("variant_availability").select("variant_id, in_stock").in("variant_id", ids),
  ]);
  if (error) throw new Error(`Could not load cart: ${error.message}`);

  const inStock = new Map((stock ?? []).map((s: { variant_id: string; in_stock: boolean }) => [s.variant_id, s.in_stock]));
  const byId = new Map(((rows ?? []) as unknown as Row[]).map((r) => [r.id, r]));
  const url = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;

  const lines: CartLine[] = [];
  for (const entry of entries) {
    const row = byId.get(entry.variantId);
    if (!row?.product?.category) continue;
    const first = [...row.product.images].sort((a, b) => a.sort_order - b.sort_order).find((i) => i.media)?.media;
    lines.push({
      variantId: row.id,
      productSlug: row.product.slug,
      name: pickLocalized(row.product, "name", locale) ?? row.product.slug,
      label: pickLocalized(row, "label", locale) ?? row.sku,
      unitPriceMinor: row.price_minor,
      quantity: entry.quantity,
      lineTotalMinor: row.price_minor * entry.quantity,
      image: first ? toMediaImage(first, url, locale) : null,
      inStock: inStock.get(row.id) ?? false,
    });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotalMinor, 0);
  return {
    lines,
    removedCount: entries.length - lines.length,
    count: cartCount(lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity }))),
    totals: computeTotals(subtotal, rule),
    deliveryConfigured: delivery !== null,
    blocked: lines.length === 0 || lines.some((l) => !l.inStock) || delivery === null,
  };
}

export const getCart = cache(loadCart);
