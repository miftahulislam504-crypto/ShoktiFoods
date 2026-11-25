import "server-only";
import { cache } from "react";
import { z } from "zod";
import type { Locale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { toMediaImage, type MediaImage, type MediaRow } from "@/lib/media";
import { cachedPublic } from "@/lib/cache";
import { createPublicClient } from "@/lib/supabase/public";

const brandSetting = z.object({ logo_media_id: z.string().uuid() });

/**
 * The logo comes from the database: site_settings "brand" points at a
 * media_assets row, whose file lives in Supabase Storage. Replace it from the
 * admin panel; no code change or deploy is needed.
 */
async function readBrandLogo(locale: Locale): Promise<MediaImage | null> {
  const supabase = createPublicClient();
  const { data: setting } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "brand")
    .maybeSingle();

  const parsed = brandSetting.safeParse(setting?.value);
  if (!parsed.success) return null;

  const { data: media } = await supabase
    .from("media_assets")
    .select("bucket, path, width, height, alt_bn, alt_en")
    .eq("id", parsed.data.logo_media_id)
    .maybeSingle();

  return media
    ? toMediaImage(media as MediaRow, getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, locale)
    : null;
}

/** Shared between visitors for a few minutes; a failed read shows no logo and is not remembered. */
const loadBrandLogo = (locale: Locale) => cachedPublic(["logo", locale], () => readBrandLogo(locale), { value: null });

/** Cached per request: the layout and the page both ask for the logo. */
export const getBrandLogo = cache(loadBrandLogo);
