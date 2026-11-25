import { locales } from "@/i18n/locales";

/**
 * Areas that are private or have no search value. Cart, checkout, account and
 * sign-in also carry a noindex tag. The search page is NOT blocked here: it
 * has noindex, and a crawler can only obey noindex on a page it may fetch.
 */
const PRIVATE_SEGMENTS = ["cart", "checkout", "account", "auth"];

export function privatePaths(): string[] {
  return ["/admin", "/auth/", ...locales.flatMap((l) => PRIVATE_SEGMENTS.map((s) => `/${l}/${s}`))];
}

export function robotsRules(siteUrl: string) {
  const base = siteUrl.replace(/\/+$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: privatePaths() }],
    sitemap: `${base}/sitemap.xml`,
  };
}
