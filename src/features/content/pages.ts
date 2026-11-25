import "server-only";
import { cache } from "react";
import type { Locale } from "@/i18n/locales";
import { pickLocalized } from "@/lib/localized";
import { cachedPublic } from "@/lib/cache";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";

export interface PageLink {
  slug: string;
  title: string;
}

export interface ContentPage extends PageLink {
  body: string;
  seoDescription: string | null;
}

/** Slugs shown in the footer, in this order. Pages not published yet are skipped. */
const FOOTER_ORDER = ["delivery", "return-refund", "privacy", "terms"];

/** Published pages (policies, about). RLS hides drafts, so unreviewed policy drafts never appear. */
async function readPublishedPages(locale: Locale): Promise<PageLink[]> {
  const { data, error } = await createPublicClient().from("pages").select("slug, title_bn, title_en").eq("status", "published");
  if (error) throw new Error(`Could not load pages: ${error.message}`);
  const rows = (data ?? []) as (Record<string, unknown> & { slug: string })[];
  const links: PageLink[] = rows.map((row) => ({
    slug: row.slug,
    title: pickLocalized(row, "title", locale) ?? row.slug,
  }));
  const rank = (slug: string) => (FOOTER_ORDER.includes(slug) ? FOOTER_ORDER.indexOf(slug) : FOOTER_ORDER.length);
  return links.sort((a, b) => rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug));
}

/** Shared between visitors for a few minutes. A failed read gives an empty list and is not remembered. */
const loadPublishedPages = (locale: Locale) => cachedPublic(["pages", locale], () => readPublishedPages(locale), { value: [] });

export const listPublishedPages = cache(loadPublishedPages);

/** A published page in the current language, or null. A page with no body in this language is treated as missing. */
export async function getContentPage(slug: string, locale: Locale): Promise<ContentPage | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("pages")
    .select("slug, title_bn, title_en, body_bn, body_en, seo_description_bn, seo_description_en")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return null;
  const row = data as Record<string, unknown> & { slug: string };
  const body = pickLocalized(row, "body", locale);
  if (!body) return null;
  return {
    slug: row.slug,
    title: pickLocalized(row, "title", locale) ?? row.slug,
    body,
    seoDescription: pickLocalized(row, "seo_description", locale),
  };
}
