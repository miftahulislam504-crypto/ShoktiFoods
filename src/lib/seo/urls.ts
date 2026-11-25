import type { Locale } from "@/i18n/locales";

/** Absolute URL of a page in one language. `path` has no language prefix ("/shop", or "/" for the home page). */
export function localeUrl(siteUrl: string, locale: Locale, path: string): string {
  const base = siteUrl.replace(/\/+$/, "");
  return `${base}/${locale}${path === "/" ? "" : path}`;
}

/** Slugs are lowercase Latin words joined by hyphens (database rule); anything else cannot exist. */
export function isValidSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 120 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);
}
