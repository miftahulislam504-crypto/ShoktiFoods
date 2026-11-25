import assert from "node:assert/strict";
import { test } from "node:test";
import { listingSeo } from "@/features/catalog/listing-seo";
import { parseListingParams } from "@/features/catalog/listing-params";
import { localeUrl, isValidSlug } from "@/lib/seo/urls";

test("absolute URLs carry the language prefix", () => {
  assert.equal(localeUrl("https://shoktifoods.com/", "bn", "/"), "https://shoktifoods.com/bn");
  assert.equal(localeUrl("https://shoktifoods.com", "en", "/products/honey"), "https://shoktifoods.com/en/products/honey");
});

test("only database-style slugs are accepted", () => {
  for (const ok of ["honey", "nuts-dry-foods", "a1-b2"]) assert.ok(isValidSlug(ok), ok);
  for (const bad of ["", "Honey", "a--b", "-a", "a-", "a b", "../x", "মধু", "a".repeat(121), 5, null]) assert.ok(!isValidSlug(bad), String(bad));
});

const site = "https://shoktifoods.com";

test("a clean list page is indexable and canonical to itself with hreflang pairs", () => {
  const seo = listingSeo(site, "en", "/shop", parseListingParams({}));
  assert.equal(seo.robots, undefined);
  const alt = seo.alternates as { canonical: string; languages: Record<string, string> };
  assert.equal(alt.canonical, `${site}/en/shop`);
  assert.equal(alt.languages.bn, `${site}/bn/shop`);
  assert.equal(alt.languages["x-default"], `${site}/en/shop`);
});

test("page 2 stays indexable and canonical to its own URL", () => {
  const alt = listingSeo(site, "bn", "/shop", parseListingParams({ page: "2" })).alternates as { canonical: string };
  assert.equal(alt.canonical, `${site}/bn/shop?page=2`);
});

test("sorted, filtered and searched lists are noindex and canonical to the clean URL", () => {
  for (const raw of [{ sort: "newest" }, { q: "honey" }, { min: "100", page: "3" }, { stock: "1" }]) {
    const seo = listingSeo(site, "en", "/categories/honey", parseListingParams(raw));
    assert.deepEqual(seo.robots, { index: false, follow: true }, JSON.stringify(raw));
    assert.equal((seo.alternates as { canonical: string }).canonical, `${site}/en/categories/honey`);
  }
});
