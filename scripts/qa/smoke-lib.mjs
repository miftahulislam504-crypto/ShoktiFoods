// Checks for the smoke test (scripts/qa/smoke.mjs). Pure functions: they take text and
// return [{ ok, name }] rows, so the rules themselves are unit tested without a server.

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");

function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z:-]+)=(?:"([^"]*)"|'([^']*)')/g)) out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? "");
  return out;
}

export function parseHtml(html) {
  const tags = (name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => attrs(m[0]));
  const links = tags("link");
  const metas = tags("meta");
  const meta = (key) => metas.find((m) => m.name === key || m.property === key)?.content ?? null;
  const jsonLd = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => {
    try { return { ok: true, data: JSON.parse(m[1]) }; } catch { return { ok: false, data: null }; }
  });
  return {
    lang: /<html[^>]*\blang="([^"]*)"/i.exec(html)?.[1] ?? null,
    title: decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim() ?? ""),
    description: meta("description"),
    robots: meta("robots"),
    ogUrl: meta("og:url"),
    canonical: links.find((l) => l.rel === "canonical")?.href ?? null,
    alternates: Object.fromEntries(links.filter((l) => l.rel === "alternate" && l.hreflang).map((l) => [l.hreflang, l.href])),
    h1Count: (html.match(/<h1[\s>]/gi) ?? []).length,
    jsonLd,
  };
}

const row = (ok, name) => ({ ok: Boolean(ok), name });
const types = (blocks) => blocks.flatMap((b) => (b.ok ? [b.data].flat().map((d) => d?.["@type"]) : []));
const isLocal = (url) => /\/\/(localhost|127\.0\.0\.1)/.test(url);

/** The address a page must declare as canonical. path "/" is the home page. */
export const expectedUrl = (siteUrl, locale, path) => `${siteUrl.replace(/\/+$/, "")}/${locale}${path === "/" ? "" : path}`;

/** Rules for a page that search engines may index. */
export function checkIndexable({ siteUrl, locale, path, status, html, needTypes = [] }) {
  const p = parseHtml(html);
  const want = expectedUrl(siteUrl, locale, path);
  const other = locale === "bn" ? "en" : "bn";
  const live = !isLocal(siteUrl);
  const urls = [p.canonical, p.ogUrl, ...Object.values(p.alternates), /https?:\/\/(localhost|127\.0\.0\.1)/.test(html) ? "//localhost" : ""].filter(Boolean);
  return [
    row(status === 200, "answers 200"),
    row(p.lang === locale, `html lang is ${locale}`),
    row(p.title.length >= 3 && p.title.length <= 90, `title present and not too long (${p.title.length})`),
    row(p.description && p.description.length >= 20 && p.description.length <= 320, "meta description present, 20 to 320 characters"),
    row(p.canonical === want, `canonical is ${want}`),
    row(p.ogUrl === want, "og:url matches the canonical"),
    row(p.alternates[locale] === want && p.alternates[other] === expectedUrl(siteUrl, other, path) && p.alternates["x-default"]?.startsWith(siteUrl.replace(/\/+$/, "")), "hreflang lists both languages and x-default"),
    row(p.h1Count === 1, `exactly one h1 (${p.h1Count})`),
    row(!/noindex/i.test(p.robots ?? ""), "not marked noindex"),
    row(p.jsonLd.every((b) => b.ok), "every JSON-LD block is valid JSON"),
    row(needTypes.every((t) => types(p.jsonLd).includes(t)), `structured data has ${needTypes.join(", ") || "nothing required"}`),
    row(!live || !urls.some(isLocal), "no localhost address in canonical, hreflang or Open Graph"),
  ];
}

/** Rules for a page that must stay out of search results. */
export function checkPrivate({ html, status }) {
  const p = parseHtml(html);
  return [row(status === 200, "answers 200"), row(/noindex/i.test(p.robots ?? ""), "marked noindex")];
}

/** Product structured data: what Google needs for a product result. */
export function checkProductData(html) {
  const blocks = parseHtml(html).jsonLd.filter((b) => b.ok).map((b) => b.data);
  const product = blocks.find((d) => d["@type"] === "Product");
  const offers = product ? [product.offers].flat().filter(Boolean) : [];
  return [
    row(product?.name, "Product has a name"),
    row(Array.isArray(product?.image) && product.image.every((u) => /^https?:\/\//.test(u)), "Product images are absolute URLs"),
    row(offers.length > 0 && offers.every((o) => /^\d+\.\d{2}$/.test(o.price) && o.priceCurrency === "BDT" && /^https:\/\/schema\.org\/(InStock|OutOfStock)$/.test(o.availability)), "every Offer has price, BDT and availability"),
    row(!product || (!("aggregateRating" in product) && !("review" in product)), "no rating or review data (none is real yet)"),
    row(blocks.some((d) => d["@type"] === "BreadcrumbList" && d.itemListElement?.every((c, i) => c.position === i + 1)), "BreadcrumbList positions run 1, 2, 3"),
  ];
}

export function checkRobots(text, siteUrl) {
  const lines = text.split("\n").map((l) => l.trim());
  const base = siteUrl.replace(/\/+$/, "");
  return [
    row(lines.includes("Allow: /"), "public pages are allowed"),
    row(!lines.includes("Disallow: /"), "the whole site is not blocked"),
    ...["/admin", "/en/cart", "/bn/cart", "/en/checkout", "/bn/checkout", "/en/account", "/bn/account"].map((p) => row(lines.includes(`Disallow: ${p}`), `${p} is disallowed`)),
    row(lines.includes(`Sitemap: ${base}/sitemap.xml`), "sitemap address is listed"),
  ];
}

export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
}

export function checkSitemap(xml, siteUrl) {
  const urls = sitemapUrls(xml);
  const base = siteUrl.replace(/\/+$/, "");
  return [
    row(urls.length > 0, `lists pages (${urls.length})`),
    row(urls.every((u) => u.startsWith(`${base}/`)), "every address is on the site's own domain"),
    row(new Set(urls).size === urls.length, "no address is listed twice"),
    row(urls.includes(`${base}/bn`) && urls.includes(`${base}/en`), "both home pages are listed"),
    row(!urls.some((u) => /\/(cart|checkout|account|auth|admin)(\/|$)/.test(u)), "no private page is listed"),
    row(/hreflang="(bn|en)"/.test(xml), "language alternates are included"),
  ];
}

export function checkHeaders(headers, siteUrl) {
  const h = (name) => headers.get(name);
  return [
    row(h("content-security-policy") || h("content-security-policy-report-only"), "Content-Security-Policy is sent"),
    row(h("x-content-type-options") === "nosniff", "X-Content-Type-Options: nosniff"),
    row(h("x-frame-options") === "DENY", "X-Frame-Options: DENY"),
    row(h("referrer-policy"), "Referrer-Policy is sent"),
    row(siteUrl.startsWith("https://") ? h("strict-transport-security") : true, "HSTS on an https site"),
  ];
}

/** Titles and descriptions must differ between indexable pages. pages: [{ name, html }] */
export function checkUnique(pages) {
  const parsed = pages.map((x) => ({ name: x.name, ...parseHtml(x.html) }));
  const dup = (key) => parsed.filter((a, i) => a[key] && parsed.findIndex((b) => b[key] === a[key]) !== i).map((a) => a.name);
  return [
    row(dup("title").length === 0, `page titles are unique ${dup("title").join(", ")}`),
    row(dup("description").length === 0, `meta descriptions are unique ${dup("description").join(", ")}`),
  ];
}
