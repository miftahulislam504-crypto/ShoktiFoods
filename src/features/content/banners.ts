import "server-only";
import type { Locale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { pickLocalized } from "@/lib/localized";
import { toMediaImage, type MediaImage, type MediaRow } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

export type BannerPlacement = "home_hero" | "home_campaign" | "home_popup";

export interface Banner {
  image: MediaImage;
  /** Same-site path (starts with "/") or an https URL, as stored. */
  linkUrl: string | null;
}

interface Row {
  title_bn: string | null;
  title_en: string | null;
  link_url: string | null;
  media: MediaRow | null;
}

/** The home slider shows at most this many banners. */
const MAX_BANNERS = 8;

/**
 * Active banners for a placement, in the order set in the admin panel. The database
 * policy already hides drafts and banners outside their start and end dates, so an
 * empty list means the section is simply not drawn.
 */
export async function getBanners(placement: BannerPlacement, locale: Locale, limit = MAX_BANNERS): Promise<Banner[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("banners")
    .select("title_bn, title_en, link_url, media:media_assets(bucket, path, width, height, alt_bn, alt_en)")
    .eq("placement", placement)
    .eq("status", "published")
    .order("sort_order")
    .limit(limit);

  const supabaseUrl = getPublicEnv().NEXT_PUBLIC_SUPABASE_URL;
  return ((data ?? []) as unknown as Row[]).flatMap((row) => {
    if (!row.media) return [];
    const image = toMediaImage(row.media, supabaseUrl, locale);
    const title = pickLocalized(row as unknown as Record<string, unknown>, "title", locale);
    return [{ image: { ...image, alt: image.alt || title || "" }, linkUrl: row.link_url }];
  });
}

/** The first active banner for a placement, or null (the single campaign banner). */
export async function getBanner(placement: BannerPlacement, locale: Locale): Promise<Banner | null> {
  return (await getBanners(placement, locale, 1))[0] ?? null;
}
