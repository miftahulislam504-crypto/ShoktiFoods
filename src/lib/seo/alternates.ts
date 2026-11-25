import { defaultLocale, locales, type Locale } from "@/i18n/locales";

/**
 * Canonical and hreflang URLs for one page. Each language is canonical to
 * itself (English pages never point at the Bengali page).
 * `path` is the path without the language prefix, for example "/categories/honey".
 */
export function localeAlternates(siteUrl: string, locale: Locale, path: string) {
  const base = siteUrl.replace(/\/+$/, "");
  const tail = path === "/" || path === "" ? "" : path;
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = `${base}/${l}${tail}`;
  languages["x-default"] = `${base}/${defaultLocale}${tail}`;
  return { canonical: `${base}/${locale}${tail}`, languages };
}
