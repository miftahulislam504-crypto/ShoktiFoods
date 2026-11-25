import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/lib/env";
import { loadSitemapItems } from "@/lib/seo/sitemap-data";
import { sitemapEntries } from "@/lib/seo/sitemap-entries";

// Read at request time: a build has no database to ask, and a sitemap built then would never list new products.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries(getPublicEnv().NEXT_PUBLIC_SITE_URL, await loadSitemapItems());
}
