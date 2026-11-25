export interface Row { ok: boolean; name: string }
export interface Parsed {
  lang: string | null; title: string; description: string | null; robots: string | null; ogUrl: string | null;
  canonical: string | null; alternates: Record<string, string>; h1Count: number; jsonLd: { ok: boolean; data: unknown }[];
}
export function parseHtml(html: string): Parsed;
export function expectedUrl(siteUrl: string, locale: string, path: string): string;
export function checkIndexable(input: { siteUrl: string; locale: string; path: string; status: number; html: string; needTypes?: string[] }): Row[];
export function checkPrivate(input: { html: string; status: number }): Row[];
export function checkProductData(html: string): Row[];
export function checkRobots(text: string, siteUrl: string): Row[];
export function sitemapUrls(xml: string): string[];
export function checkSitemap(xml: string, siteUrl: string): Row[];
export function checkHeaders(headers: { get(name: string): string | null }, siteUrl: string): Row[];
export function checkUnique(pages: { name: string; html: string }[]): Row[];
