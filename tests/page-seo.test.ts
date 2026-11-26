import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const STORE = "src/app/[locale]/(store)";
// Pages that must never appear in search results.
const PRIVATE = ["account/page.tsx", "account/orders/page.tsx", "account/orders/[orderNo]/page.tsx", "cart/page.tsx", "checkout/page.tsx", "checkout/confirmation/[orderNo]/page.tsx", "search/page.tsx", "wishlist/page.tsx", "track-order/page.tsx"];

function pages(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? pages(path) : name === "page.tsx" ? [path] : [];
  });
}

const all = pages(STORE).map((path) => ({ rel: path.slice(STORE.length + 1), text: readFileSync(path, "utf8") }));

test("private storefront pages carry noindex", () => {
  for (const rel of PRIVATE) {
    const page = all.find((p) => p.rel === rel);
    assert.ok(page, `${rel} exists`);
    assert.match(page.text, /robots: \{ index: false/, rel);
  }
});

test("every other storefront page builds canonical and hreflang through pageMetadata", () => {
  const publicPages = all.filter((p) => !PRIVATE.includes(p.rel));
  assert.ok(publicPages.length >= 7);
  for (const page of publicPages) assert.match(page.text, /pageMetadata\(/, page.rel);
});

test("pages with a slug in the URL reject malformed slugs and answer 404 for unknown ones", () => {
  for (const page of all.filter((p) => p.rel.includes("[slug]"))) {
    assert.match(page.text, /!isValidSlug\(slug\)\) notFound\(\)/, page.rel);
    assert.match(page.text, /notFound\(\);/, page.rel);
  }
});

test("the language layout sets the document language and every page lives under a locale", () => {
  assert.match(readFileSync("src/app/[locale]/layout.tsx", "utf8"), /<html lang=\{locale\}/);
  assert.ok(all.every((p) => !p.rel.startsWith("[")));
});

test("auth pages and the admin panel are kept out of search by their layout", () => {
  assert.match(readFileSync("src/app/[locale]/auth/layout.tsx", "utf8"), /robots: \{ index: false, follow: false \}/);
  assert.match(readFileSync("src/app/admin/layout.tsx", "utf8"), /robots: \{ index: false, follow: false \}/);
});

test("filtered and sorted listings are not indexed as separate pages", () => {
  const seo = readFileSync("src/features/catalog/listing-seo.ts", "utf8");
  assert.match(seo, /robots: \{ index: false, follow: true \}/);
});
