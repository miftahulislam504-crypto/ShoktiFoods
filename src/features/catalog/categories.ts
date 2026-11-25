import "server-only";
import { cache } from "react";
import type { Locale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { pickLocalized } from "@/lib/localized";
import type { LabelBox } from "@/lib/category-label";
import { toMediaImage, type MediaImage, type MediaRow } from "@/lib/media";
import { cachedPublic } from "@/lib/cache";
import { createPublicClient } from "@/lib/supabase/public";

export interface CategoryCard {
  slug: string;
  name: string;
  image: MediaImage | null;
  labelBox: LabelBox | null;
}

export interface CategoryRow {
  slug: string;
  name_bn: string;
  name_en: string;
  image: MediaRow | null;
  label_left_pct: number | null;
  label_top_pct: number | null;
  label_height_pct: number | null;
}

export function toLabelBox(row: CategoryRow): LabelBox | null {
  const { label_left_pct: left, label_top_pct: top, label_height_pct: height } = row;
  return left === null || top === null || height === null ? null : { left, top, height };
}

/** Published categories, in admin-defined order, with images from Storage. RLS hides drafts. */
async function readCategories(locale: Locale): Promise<CategoryCard[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("categories")
    .select(
      "slug, name_bn, name_en, label_left_pct, label_top_pct, label_height_pct, " +
        "image:media_assets(bucket, path, width, height, alt_bn, alt_en)",
    )
    .eq("status", "published")
    .order("sort_order");
  if (error) throw new Error(`Could not load categories: ${error.message}`);

  const supabaseUrl = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  return ((data ?? []) as unknown as CategoryRow[]).map((row) => ({
    slug: row.slug,
    name: pickLocalized(row as unknown as Record<string, unknown>, "name", locale) ?? row.slug,
    image: row.image ? toMediaImage(row.image, supabaseUrl, locale) : null,
    labelBox: toLabelBox(row),
  }));
}

/** Shared between visitors for a few minutes (see lib/cache.ts); the admin panel refreshes it on every change. */
const loadCategories = (locale: Locale) => cachedPublic(["categories", locale], () => readCategories(locale));

/** Cached per request: the footer, the filter panel and the page all list categories. */
export const listPublishedCategories = cache(loadCategories);
