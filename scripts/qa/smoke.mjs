// Smoke test for a running site (local, preview or live):
//   node scripts/qa/smoke.mjs https://shoktifoods.com
//   node scripts/qa/smoke.mjs http://localhost:3000 --products 3
// Fetches the main pages the way a search engine would and checks titles, canonical and
// hreflang addresses, structured data, noindex, robots.txt, sitemap.xml and security
// headers. Needs Node 20 or newer, nothing to install. Exit code 1 when a check fails.
import {
  checkHeaders, checkIndexable, checkPrivate, checkProductData, checkRobots, checkSitemap, checkUnique, sitemapUrls,
} from "./smoke-lib.mjs";

const args = process.argv.slice(2);
const siteUrl = (args.find((a) => /^https?:\/\//.test(a)) ?? "").replace(/\/+$/, "");
const productCount = Number(args[args.indexOf("--products") + 1]) || 2;
if (!siteUrl) {
  console.error("Usage: node scripts/qa/smoke.mjs <site address> [--products N]");
  process.exit(2);
}

let failed = 0;
const show = (title, rows) => {
  console.log(`\n${title}`);
  for (const r of rows) {
    console.log(`  ${r.ok ? "PASS" : "FAIL"}  ${r.name}`);
    if (!r.ok) failed += 1;
  }
};
const get = async (path, options = {}) => {
  const res = await fetch(`${siteUrl}${path}`, { redirect: "manual", headers: { "user-agent": "shoktifoods-smoke/1.0" }, ...options });
  return { status: res.status, headers: res.headers, text: res.status === 200 ? await res.text() : "" };
};

const root = await get("/");
show("Root address", [
  { ok: root.status >= 300 && root.status < 400 && /\/bn\/?$/.test(root.headers.get("location") ?? ""), name: "/ redirects to /bn (Bengali is the default)" },
]);

const robots = await get("/robots.txt");
show("robots.txt", robots.status === 200 ? checkRobots(robots.text, siteUrl) : [{ ok: false, name: `robots.txt answers 200 (got ${robots.status})` }]);
const sitemap = await get("/sitemap.xml");
show("sitemap.xml", sitemap.status === 200 ? checkSitemap(sitemap.text, siteUrl) : [{ ok: false, name: `sitemap.xml answers 200 (got ${sitemap.status})` }]);

const found = sitemapUrls(sitemap.text).map((u) => u.slice(siteUrl.length));
const pick = (kind, n) => found.filter((p) => p.startsWith(`/bn/${kind}/`)).slice(0, n);
const pages = [
  { path: "/", types: ["Organization", "WebSite"] },
  { path: "/shop", types: ["BreadcrumbList"] },
  { path: "/categories", types: [] },
  { path: "/contact", types: [] },
  ...pick("categories", 1).map((p) => ({ path: p.slice(3), types: ["BreadcrumbList"] })),
  ...pick("products", productCount).map((p) => ({ path: p.slice(3), types: ["Product", "BreadcrumbList"], product: true })),
];

const crawled = [];
for (const locale of ["bn", "en"]) {
  for (const page of pages) {
    const res = await get(`/${locale}${page.path === "/" ? "" : page.path}`);
    const label = `/${locale}${page.path === "/" ? "" : page.path}`;
    const rows = checkIndexable({ siteUrl, locale, path: page.path, status: res.status, html: res.text, needTypes: page.types });
    if (page.product && locale === "bn") rows.push(...checkProductData(res.text));
    show(label, rows);
    if (res.status === 200) crawled.push({ name: label, html: res.text });
  }
}
show("Titles and descriptions", checkUnique(crawled));

for (const path of ["/bn/cart", "/bn/checkout", "/bn/search?q=honey", "/bn/auth/sign-in", "/bn/auth/sign-up"]) {
  const res = await get(path);
  show(`${path} (private)`, checkPrivate({ status: res.status, html: res.text }));
}
const account = await get("/bn/account/orders");
show("/bn/account/orders", [{ ok: account.status >= 300 && account.status < 400, name: "a visitor is sent to sign in" }]);

for (const path of ["/bn/products/no-such-product-zzz", "/bn/categories/no-such-category-zzz", "/bn/products/Bad_Slug", "/en/pages/no-such-page-zzz"]) {
  const res = await get(path);
  show(path, [{ ok: res.status === 404, name: `answers 404 (got ${res.status})` }]);
}

const home = await get("/bn");
show("Security headers", checkHeaders(home.headers, siteUrl));

console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
