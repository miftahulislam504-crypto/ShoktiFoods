import { defaultLocale, type Locale } from "@/i18n/locales";
import { localeUrl } from "./urls";

/** One page that exists in one or more languages. `path` has no language prefix ("/shop", "/products/honey"). */
export interface SitemapItem {
  path: string;
  locales: readonly Locale[];
  lastModified?: string | null;
}

export interface SitemapEntry {
  url: string;
  lastModified?: string;
  alternates: { languages: Record<string, string> };
}

/**
 * One entry per page per language, each listing its own language versions as
 * hreflang alternates. A language a page does not exist in is left out of
 * both the entries and the alternates, so the sitemap never lists a URL that
 * answers 404.
 */
export function sitemapEntries(siteUrl: string, items: readonly SitemapItem[]): SitemapEntry[] {
  return items.flatMap((item) => {
    if (item.locales.length === 0) return [];
    const languages: Record<string, string> = {};
    for (const locale of item.locales) languages[locale] = localeUrl(siteUrl, locale, item.path);
    if (item.locales.includes(defaultLocale)) languages["x-default"] = languages[defaultLocale];
    const lastModified = item.lastModified && !Number.isNaN(Date.parse(item.lastModified)) ? new Date(item.lastModified).toISOString() : undefined;
    return item.locales.map((locale) => ({
      url: languages[locale],
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages },
    }));
  });
}
