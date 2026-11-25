import type { Metadata } from "next";
import type { Locale } from "@/i18n/locales";
import type { MediaImage } from "@/lib/media";
import { localeAlternates } from "./alternates";

const OG_LOCALE: Record<Locale, string> = { bn: "bn_BD", en: "en_US" };

interface Input {
  siteUrl: string;
  locale: Locale;
  /** Path without the language prefix, for example "/products/honey". */
  path: string;
  title: string;
  description?: string | null;
  image?: MediaImage | null;
}

/** Title, description, canonical, hreflang, Open Graph and Twitter card for one page in one language. */
export function pageMetadata({ siteUrl, locale, path, title, description, image }: Input): Metadata {
  const alternates = localeAlternates(siteUrl, locale, path);
  const images = image
    ? [{ url: image.src, ...(image.width && image.height ? { width: image.width, height: image.height } : {}), alt: image.alt || title }]
    : undefined;
  return {
    title,
    description: description ?? undefined,
    alternates,
    openGraph: { type: "website", url: alternates.canonical, title, description: description ?? undefined, locale: OG_LOCALE[locale], images },
    twitter: { card: image ? "summary_large_image" : "summary", title, description: description ?? undefined, images: images?.map((i) => i.url) },
  };
}
