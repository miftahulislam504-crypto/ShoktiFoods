import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { promisify } from "node:util";
import { productLd } from "@/lib/seo/product-ld";
import { robotsRules } from "@/lib/seo/robots-rules";
import { checkIndexable, checkProductData, checkRobots, checkSitemap, checkUnique, parseHtml } from "../scripts/qa/smoke-lib.mjs";

const SITE = "https://shoktifoods.com";
const failures = (rows: { ok: boolean; name: string }[]) => rows.filter((r) => !r.ok).map((r) => r.name);

interface PageOptions { site: string; locale: string; path: string; title?: string; noindex?: boolean; ld?: unknown[]; h1?: number; canonical?: string }
function html(o: PageOptions) {
  const url = (l: string) => `${o.site}/${l}${o.path === "/" ? "" : o.path}`;
  const title = o.title ?? `Page ${o.locale}${o.path}`;
  const ld = (o.ld ?? []).map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, "\\u003c")}</script>`).join("");
  return `<!DOCTYPE html><html lang="${o.locale}"><head><title>${title}</title>
    <meta name="description" content="A description of ${title} that is long enough to count."/>
    ${o.noindex ? '<meta name="robots" content="noindex, follow"/>' : ""}
    <link rel="canonical" href="${o.canonical ?? url(o.locale)}"/>
    <link rel="alternate" hrefLang="bn" href="${url("bn")}"/><link rel="alternate" hrefLang="en" href="${url("en")}"/>
    <link rel="alternate" hrefLang="x-default" href="${url("bn")}"/>
    <meta property="og:url" content="${o.canonical ?? url(o.locale)}"/>${ld}</head>
    <body>${'<h1>Heading</h1>'.repeat(o.h1 ?? 1)}</body></html>`;
}
const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home" }, { "@type": "ListItem", position: 2, name: "Shop" }] };
const product = productLd({ name: "Honey", description: "Real honey", url: `${SITE}/bn/products/honey`, images: [`${SITE}/img/a.webp`], brand: "ShoktiFoods", variants: [{ sku: "H-1", label: "500 g", priceMinor: 50000, inStock: true }] });

test("a correct page passes every check, including structured data", () => {
  const page = html({ site: SITE, locale: "bn", path: "/products/honey", ld: [product, crumbs] });
  assert.deepEqual(failures(checkIndexable({ siteUrl: SITE, locale: "bn", path: "/products/honey", status: 200, html: page, needTypes: ["Product", "BreadcrumbList"] })), []);
  assert.deepEqual(failures(checkProductData(page)), []);
});

test("wrong canonical, two h1, noindex and missing hreflang are caught", () => {
  const bad = (o: Partial<PageOptions>) => failures(checkIndexable({ siteUrl: SITE, locale: "bn", path: "/shop", status: 200, html: html({ site: SITE, locale: "bn", path: "/shop", ...o }) }));
  assert.ok(bad({ canonical: `${SITE}/en/shop` }).some((n) => n.startsWith("canonical")));
  assert.ok(bad({ h1: 2 }).some((n) => n.startsWith("exactly one h1")));
  assert.ok(bad({ noindex: true }).includes("not marked noindex"));
  const noAlt = html({ site: SITE, locale: "bn", path: "/shop" }).replace(/<link rel="alternate"[^>]*>/g, "");
  assert.ok(failures(checkIndexable({ siteUrl: SITE, locale: "bn", path: "/shop", status: 200, html: noAlt })).includes("hreflang lists both languages and x-default"));
});

test("a live site that still points at localhost is caught", () => {
  const page = html({ site: "http://localhost:3000", locale: "bn", path: "/shop" });
  assert.ok(failures(checkIndexable({ siteUrl: SITE, locale: "bn", path: "/shop", status: 200, html: page })).includes("no localhost address in canonical, hreflang or Open Graph"));
});

test("product data without a price, or with an invented rating, fails", () => {
  const noPrice = { ...product, offers: { ...(product.offers as object), price: "free" } };
  assert.ok(failures(checkProductData(html({ site: SITE, locale: "bn", path: "/p", ld: [noPrice, crumbs] }))).includes("every Offer has price, BDT and availability"));
  const rated = { ...product, aggregateRating: { ratingValue: 5 } };
  assert.ok(failures(checkProductData(html({ site: SITE, locale: "bn", path: "/p", ld: [rated, crumbs] }))).some((n) => n.startsWith("no rating")));
});

test("broken JSON-LD and duplicate titles are caught", () => {
  const broken = html({ site: SITE, locale: "bn", path: "/shop" }).replace("</head>", '<script type="application/ld+json">{oops</script></head>');
  assert.equal(parseHtml(broken).jsonLd.some((b) => !b.ok), true);
  const same = [{ name: "a", html: html({ site: SITE, locale: "bn", path: "/a", title: "Same" }) }, { name: "b", html: html({ site: SITE, locale: "bn", path: "/b", title: "Same" }) }];
  assert.ok(failures(checkUnique(same)).some((n) => n.startsWith("page titles are unique")));
});

test("robots.txt and sitemap rules accept what this project generates", () => {
  const { rules, sitemap } = robotsRules(SITE);
  const text = ["User-Agent: *", `Allow: ${rules[0].allow}`, ...rules[0].disallow.map((d) => `Disallow: ${d}`), `Sitemap: ${sitemap}`].join("\n");
  assert.deepEqual(failures(checkRobots(text, SITE)), []);
  assert.ok(failures(checkRobots("User-Agent: *\nDisallow: /", SITE)).length > 0);
  const xml = `<urlset><url><loc>${SITE}/bn</loc><xhtml:link rel="alternate" hreflang="bn" href="${SITE}/bn"/></url><url><loc>${SITE}/en</loc></url></urlset>`;
  assert.deepEqual(failures(checkSitemap(xml, SITE)), []);
  assert.ok(failures(checkSitemap(xml.replace("</urlset>", `<url><loc>${SITE}/bn/cart</loc></url></urlset>`), SITE)).includes("no private page is listed"));
});

function serve(handler: (req: IncomingMessage, res: ServerResponse, site: string) => void) {
  const server = createServer((req, res) => handler(req, res, `http://127.0.0.1:${(server.address() as AddressInfo).port}`));
  return new Promise<{ site: string; close: () => void }>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve({ site: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close: () => server.close() })));
}

function shop(breakCanonical: boolean) {
  return (req: IncomingMessage, res: ServerResponse, site: string) => {
    const path = req.url ?? "/";
    const send = (status: number, body: string, type = "text/html") => { res.writeHead(status, { "content-type": type, "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "no-referrer", "content-security-policy": "default-src 'self'", location: status === 307 ? "/bn" : "" }); res.end(body); };
    if (path === "/") return send(307, "");
    if (path === "/robots.txt") return send(200, ["User-Agent: *", "Allow: /", ...robotsRules(site).rules[0].disallow.map((d) => `Disallow: ${d}`), `Sitemap: ${site}/sitemap.xml`].join("\n"), "text/plain");
    if (path === "/sitemap.xml") return send(200, `<urlset>${["bn", "en"].map((l) => `<url><loc>${site}/${l}</loc><xhtml:link rel="alternate" hreflang="bn" href="${site}/bn"/></url>`).join("")}<url><loc>${site}/bn/products/honey</loc></url></urlset>`, "application/xml");
    if (/^\/(bn|en)\/(cart|checkout|search|auth\/sign-in|auth\/sign-up)/.test(path)) return send(200, html({ site, locale: path.slice(1, 3), path: "/x", noindex: true }));
    if (path.startsWith("/bn/account")) return send(307, "");
    const m = /^\/(bn|en)(\/.*)?$/.exec(path.split("?")[0]);
    const known = ["", "/shop", "/categories", "/contact", "/products/honey"];
    if (!m || !known.includes(m[2] ?? "")) return send(404, "not found");
    const p = m[2] || "/";
    const ld = p === "/" ? [{ "@type": "Organization" }, { "@type": "WebSite" }] : p === "/products/honey" ? [productLd({ name: "Honey", description: null, url: `${site}/bn${p}`, images: [`${site}/a.webp`], brand: "S", variants: [{ sku: "H", label: "1", priceMinor: 100, inStock: true }] }), crumbs] : [crumbs];
    send(200, html({ site, locale: m[1], path: p, title: `Page ${m[1]} ${p}`, ld, canonical: breakCanonical && p === "/shop" ? `${site}/bn` : undefined }));
  };
}

test("the smoke command passes on a correct site and fails on a broken one", async () => {
  for (const [broken, code] of [[false, 0], [true, 1]] as const) {
    const s = await serve(shop(broken));
    // Not spawnSync: that would freeze this process, and the mock site lives in it.
    const run = await promisify(execFile)(process.execPath, ["scripts/qa/smoke.mjs", s.site], { timeout: 60_000 }).then(
      (r) => ({ code: 0, out: r.stdout }),
      (e: { code?: number; stdout?: string; stderr?: string }) => ({ code: e.code ?? -1, out: `${e.stdout ?? ""}${e.stderr ?? ""}` }),
    );
    s.close();
    assert.equal(run.code, code, run.out);
    if (broken) assert.match(run.out, /FAIL {2}canonical is/);
  }
});
