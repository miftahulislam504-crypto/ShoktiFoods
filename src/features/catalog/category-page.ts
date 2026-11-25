import "server-only";
import { cache } from "react";
import type { Locale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { pickLocalized } from "@/lib/localized";
import { toMediaImage, type MediaImage, type MediaRow } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

export interface CategoryPage {
  slug: string;
  name: string;
  /** Short introduction for the top of the list. Null when there is no text in this language. */
  description: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  image: MediaImage | null;
}

interface Row {
  slug: string;
  image: MediaRow | null;
}

/** One published category by its slug, or null (draft and unknown slugs both give null, so the page returns 404). */
async function loadCategoryPage(slug: string, locale: Locale): Promise<CategoryPage | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select(
      "slug, name_bn, name_en, description_bn, description_en, seo_title_bn, seo_title_en, " +
        "seo_description_bn, seo_description_en, image:media_assets(bucket, path, width, height, alt_bn, alt_en)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw new Error(`Could not load category: ${error.message}`);
  if (!data) return null;

  const row = data as unknown as Row & Record<string, unknown>;
  return {
    slug: row.slug,
    name: pickLocalized(row, "name", locale) ?? row.slug,
    description: pickLocalized(row, "description", locale),
    seoTitle: pickLocalized(row, "seo_title", locale),
    seoDescription: pickLocalized(row, "seo_description", locale),
    image: row.image ? toMediaImage(row.image, getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, locale) : null,
  };
}

export const getCategoryPage = cache(loadCategoryPage);
