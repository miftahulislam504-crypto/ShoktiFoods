import type { Locale } from "@/i18n/locales";
import { pickLocalized } from "@/lib/localized";
import { toMediaImage, type MediaImage } from "@/lib/media";

/** One row of the product_listing view (published products only, no stock quantities). */
export interface ProductListingRow {
  product_id: string;
  slug: string;
  category_slug: string;
  name_bn: string;
  name_en: string;
  summary_bn: string | null;
  summary_en: string | null;
  price_minor: number;
  compare_at_minor: number | null;
  variant_label_bn: string;
  variant_label_en: string;
  variant_count: number;
  in_stock: boolean;
  image_bucket: string | null;
  image_path: string | null;
  image_width: number | null;
  image_height: number | null;
  image_alt_bn: string | null;
  image_alt_en: string | null;
}

export interface ProductCard {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  priceMinor: number;
  /** Previous price. Present only when it is higher than the current price. */
  compareAtMinor: number | null;
  /** Size or weight of the cheapest variant; shown on the card only for single-variant products. */
  variantLabel: string | null;
  variantCount: number;
  inStock: boolean;
  image: MediaImage | null;
}

export function toProductCard(row: ProductListingRow, locale: Locale, supabaseUrl: string): ProductCard {
  const record = row as unknown as Record<string, unknown>;
  const image =
    row.image_bucket && row.image_path
      ? toMediaImage(
          {
            bucket: row.image_bucket,
            path: row.image_path,
            width: row.image_width,
            height: row.image_height,
            alt_bn: row.image_alt_bn ?? "",
            alt_en: row.image_alt_en ?? "",
          },
          supabaseUrl,
          locale,
        )
      : null;
  const compare = row.compare_at_minor;
  return {
    id: row.product_id,
    slug: row.slug,
    name: pickLocalized(record, "name", locale) ?? row.slug,
    summary: pickLocalized(record, "summary", locale),
    priceMinor: row.price_minor,
    compareAtMinor: compare !== null && compare > row.price_minor ? compare : null,
    variantLabel: pickLocalized(record, "variant_label", locale),
    variantCount: row.variant_count,
    inStock: row.in_stock,
    image: image && image.alt === "" ? { ...image, alt: pickLocalized(record, "name", locale) ?? "" } : image,
  };
}
