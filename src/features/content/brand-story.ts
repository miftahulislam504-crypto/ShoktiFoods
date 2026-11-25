import "server-only";
import { z } from "zod";
import type { Locale } from "@/i18n/locales";
import { getPublicEnv } from "@/lib/env";
import { pickLocalized } from "@/lib/localized";
import { toMediaImage, type MediaImage } from "@/lib/media";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  title_bn: z.string().optional(),
  title_en: z.string().optional(),
  body_bn: z.string().optional(),
  body_en: z.string().optional(),
  media_id: z.string().uuid().optional(),
});

export interface BrandStory {
  title: string;
  body: string;
  image: MediaImage | null;
}

/**
 * The home page "brand story" block. The owner writes it in the admin panel
 * (site_settings "brand_story"); until a title and text exist in the current
 * language the block is not drawn, so no unverified claim is ever published.
 */
export async function getBrandStory(locale: Locale): Promise<BrandStory | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("value").eq("key", "brand_story").maybeSingle();
  const parsed = schema.safeParse(data?.value);
  if (!parsed.success) return null;
  const title = pickLocalized(parsed.data, "title", locale);
  const body = pickLocalized(parsed.data, "body", locale);
  if (!title || !body) return null;

  let image: MediaImage | null = null;
  if (parsed.data.media_id) {
    const { data: media } = await supabase
      .from("media_assets")
      .select("bucket, path, width, height, alt_bn, alt_en")
      .eq("id", parsed.data.media_id)
      .maybeSingle();
    if (media) image = toMediaImage(media, getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, locale);
  }
  return { title, body, image };
}
