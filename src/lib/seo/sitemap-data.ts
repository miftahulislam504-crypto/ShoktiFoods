import "server-only";
import { locales, type Locale } from "@/i18n/locales";
import { createPublicClient } from "@/lib/supabase/public";
import type { SitemapItem } from "./sitemap-entries";

interface Row {
  slug: string;
  updated_at: string | null;
  body_bn?: string | null;
  body_en?: string | null;
}

/** Pages every visitor can open, in both languages. */
const STATIC_PATHS = ["/", "/shop", "/categories", "/contact"];

async function published(table: "products" | "categories" | "pages", columns: string): Promise<Row[]> {
  const { data, error } = await createPublicClient().from(table).select(columns).eq("status", "published").limit(1000);
  if (error) throw new Error(`sitemap: could not read ${table}: ${error.message}`);
  return (data ?? []) as unknown as Row[];
}

/** A content page exists in a language only when its body has text there (see getContentPage). */
function pageLocales(row: Row): Locale[] {
  return locales.filter((l) => Boolean((l === "bn" ? row.body_bn : row.body_en)?.trim()));
}

/**
 * Everything the sitemap lists. A failed read throws: an error answer is retried by
 * crawlers, while a silently shortened sitemap would hide products. Up to 1000
 * of each kind; past that, split into a sitemap index.
 */
export async function loadSitemapItems(): Promise<SitemapItem[]> {
  const [products, categories, pages] = await Promise.all([
    published("products", "slug, updated_at"),
    published("categories", "slug, updated_at"),
    published("pages", "slug, updated_at, body_bn, body_en"),
  ]);
  return [
    ...STATIC_PATHS.map((path) => ({ path, locales })),
    ...categories.map((r) => ({ path: `/categories/${r.slug}`, locales, lastModified: r.updated_at })),
    ...products.map((r) => ({ path: `/products/${r.slug}`, locales, lastModified: r.updated_at })),
    ...pages.map((r) => ({ path: `/pages/${r.slug}`, locales: pageLocales(r), lastModified: r.updated_at })),
  ];
}
