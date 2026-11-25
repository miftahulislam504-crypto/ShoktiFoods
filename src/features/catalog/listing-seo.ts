import type { Metadata } from "next";
import type { Locale } from "@/i18n/locales";
import { localeAlternates } from "@/lib/seo/alternates";
import { hasRefinements, type ListingParams } from "./listing-params";

/**
 * Indexing rules for list pages. Sorted, filtered and searched URLs are noindex
 * and point their canonical at the clean URL, so they never compete with it.
 * A plain page number (?page=2) stays indexable and canonical to itself.
 */
export function listingSeo(siteUrl: string, locale: Locale, basePath: string, params: ListingParams): Metadata {
  if (hasRefinements(params)) {
    const { canonical } = localeAlternates(siteUrl, locale, basePath);
    return { alternates: { canonical }, robots: { index: false, follow: true } };
  }
  const path = params.page > 1 ? `${basePath}?page=${params.page}` : basePath;
  return { alternates: localeAlternates(siteUrl, locale, path) };
}
