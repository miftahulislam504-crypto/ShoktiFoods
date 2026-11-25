import assert from "node:assert/strict";
import { test } from "node:test";
import { privatePaths, robotsRules } from "@/lib/seo/robots-rules";
import { sitemapEntries } from "@/lib/seo/sitemap-entries";

const SITE = "https://shoktifoods.com/";

test("every page gets one entry per language, each listing both versions and x-default", () => {
  const entries = sitemapEntries(SITE, [{ path: "/products/honey", locales: ["en", "bn"], lastModified: "2026-11-20T10:00:00Z" }]);
  assert.deepEqual(entries.map((e) => e.url), ["https://shoktifoods.com/en/products/honey", "https://shoktifoods.com/bn/products/honey"]);
  for (const entry of entries) {
    assert.deepEqual(entry.alternates.languages, {
      en: "https://shoktifoods.com/en/products/honey",
      bn: "https://shoktifoods.com/bn/products/honey",
      "x-default": "https://shoktifoods.com/en/products/honey",
    });
    assert.equal(entry.lastModified, "2026-11-20T10:00:00.000Z");
  }
});

test("the home page has no trailing slash after the language", () => {
  const urls = sitemapEntries(SITE, [{ path: "/", locales: ["en", "bn"] }]).map((e) => e.url);
  assert.deepEqual(urls, ["https://shoktifoods.com/en", "https://shoktifoods.com/bn"]);
});

test("a language a page does not exist in is left out of entries and alternates", () => {
  const entries = sitemapEntries(SITE, [{ path: "/pages/about", locales: ["bn"] }]);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].url, "https://shoktifoods.com/bn/pages/about");
  assert.deepEqual(entries[0].alternates.languages, { bn: "https://shoktifoods.com/bn/pages/about" });
});

test("a page with no language at all is skipped", () => {
  assert.deepEqual(sitemapEntries(SITE, [{ path: "/pages/empty", locales: [] }]), []);
});

test("a missing or invalid date is dropped instead of breaking the sitemap", () => {
  for (const lastModified of [null, undefined, "not a date"]) {
    const [entry] = sitemapEntries(SITE, [{ path: "/shop", locales: ["en"], lastModified }]);
    assert.equal("lastModified" in entry, false);
  }
});

test("robots.txt blocks admin, sign-in, cart, checkout and account in both languages", () => {
  const blocked = privatePaths();
  for (const path of ["/admin", "/auth/", "/en/cart", "/bn/cart", "/en/checkout", "/bn/checkout", "/en/account", "/bn/account", "/en/auth", "/bn/auth"]) {
    assert.ok(blocked.includes(path), path);
  }
});

test("robots.txt keeps public pages and search crawlable (search carries noindex) and points to the sitemap", () => {
  const { rules, sitemap } = robotsRules(SITE);
  assert.equal(rules[0].allow, "/");
  assert.ok(!rules[0].disallow.some((p) => p.includes("search") || p.includes("shop") || p.includes("products") || p.includes("categories")));
  assert.equal(sitemap, "https://shoktifoods.com/sitemap.xml");
});
