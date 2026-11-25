import "server-only";
import { cache } from "react";
import type { Locale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { pickLocalized } from "@/lib/localized";
import { toMediaImage, type MediaImage, type MediaRow } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  priceMinor: number;
  compareAtMinor: number | null;
  inStock: boolean;
}

export interface ProductDetail {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  description: string | null;
  origin: string | null;
  ingredients: string | null;
  storage: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  category: { slug: string; name: string };
  images: MediaImage[];
  variants: ProductVariant[];
  attributes: { label: string; value: string }[];
}

type Rec = Record<string, unknown>;
interface VariantRow extends Rec { id: string; sku: string; price_minor: number; compare_at_minor: number | null; sort_order: number }
interface Row extends Rec {
  id: string;
  slug: string;
  category: Rec & { slug: string } | null;
  images: { sort_order: number; media: MediaRow | null }[];
  variants: VariantRow[];
  attributes: (Rec & { sort_order: number })[];
}

const SELECT =
  "*, category:categories(slug, name_bn, name_en), " +
  "images:product_images(sort_order, media:media_assets(bucket, path, width, height, alt_bn, alt_en)), " +
  "variants:product_variants(id, sku, label_bn, label_en, price_minor, compare_at_minor, sort_order), " +
  "attributes:product_attributes(label_bn, label_en, value_bn, value_en, sort_order)";

const bySort = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;

/**
 * One published product with gallery, active variants and specification rows.
 * Row level security hides drafts, archived products and inactive variants.
 * Returns null (so the page answers 404) for a missing or unpublished product,
 * and for a product whose category is not published.
 */
async function loadProductDetail(slug: string, locale: Locale): Promise<ProductDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select(SELECT).eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) throw new Error(`Could not load product: ${error.message}`);
  const row = data as unknown as Row | null;
  if (!row?.category || row.variants.length === 0) return null;

  const { data: stock, error: stockError } = await supabase
    .from("variant_availability")
    .select("variant_id, in_stock")
    .eq("product_id", row.id);
  if (stockError) throw new Error(`Could not load stock: ${stockError.message}`);
  const inStock = new Map<string, boolean>();
  for (const s of (stock ?? []) as { variant_id: string; in_stock: boolean }[]) inStock.set(s.variant_id, s.in_stock);

  const url = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  return {
    id: row.id,
    slug: row.slug,
    name: pickLocalized(row, "name", locale) ?? row.slug,
    summary: pickLocalized(row, "summary", locale),
    description: pickLocalized(row, "description", locale),
    origin: pickLocalized(row, "origin", locale),
    ingredients: pickLocalized(row, "ingredients", locale),
    storage: pickLocalized(row, "storage", locale),
    seoTitle: pickLocalized(row, "seo_title", locale),
    seoDescription: pickLocalized(row, "seo_description", locale),
    category: { slug: row.category.slug, name: pickLocalized(row.category, "name", locale) ?? row.category.slug },
    images: [...row.images].sort(bySort).flatMap((i) => (i.media ? [toMediaImage(i.media, url, locale)] : [])),
    variants: [...row.variants].sort(bySort).map((v) => ({
      id: v.id,
      sku: v.sku,
      label: pickLocalized(v, "label", locale) ?? v.sku,
      priceMinor: v.price_minor,
      compareAtMinor: v.compare_at_minor !== null && v.compare_at_minor > v.price_minor ? v.compare_at_minor : null,
      inStock: inStock.get(v.id) ?? false,
    })),
    attributes: [...row.attributes].sort(bySort).flatMap((a) => {
      const label = pickLocalized(a, "label", locale);
      const value = pickLocalized(a, "value", locale);
      return label && value ? [{ label, value }] : [];
    }),
  };
}

/** Cached per request: generateMetadata and the page read the same product. */
export const getProductDetail = cache(loadProductDetail);
