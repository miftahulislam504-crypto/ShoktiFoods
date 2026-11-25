import assert from "node:assert/strict";
import { test } from "node:test";
import {
  hasRefinements, listingQuery, parseListingParams, sanitizeSearchTerm, totalPages,
} from "@/features/catalog/listing-params";

test("empty query gives the defaults", () => {
  assert.deepEqual(parseListingParams({}), {
    sort: "featured", q: "", minTaka: null, maxTaka: null, inStock: false, page: 1,
  });
});

test("unknown sort and bad page numbers fall back instead of failing", () => {
  const p = parseListingParams({ sort: "drop table", page: "-3" });
  assert.equal(p.sort, "featured");
  assert.equal(p.page, 1);
  assert.equal(parseListingParams({ page: "abc" }).page, 1);
  assert.equal(parseListingParams({ page: "2.5" }).page, 1);
  assert.equal(parseListingParams({ page: "999999" }).page, 500);
});

test("price fields accept Bengali digits and swap when reversed", () => {
  const p = parseListingParams({ min: "৫০০", max: "100" });
  assert.equal(p.minTaka, 100);
  assert.equal(p.maxTaka, 500);
  assert.equal(parseListingParams({ min: "-5", max: "1e3" }).minTaka, null);
  assert.equal(parseListingParams({ max: "12345678" }).maxTaka, null);
});

test("array values from the URL use the first entry", () => {
  assert.equal(parseListingParams({ sort: ["price_asc", "newest"] }).sort, "price_asc");
});

test("search terms cannot carry filter syntax", () => {
  assert.equal(sanitizeSearchTerm("honey),name_en.eq.(x"), "honey name en.eq. x");
  assert.equal(sanitizeSearchTerm("  50% _off_  "), "50 off");
  assert.equal(sanitizeSearchTerm("a".repeat(200)).length, 60);
  assert.equal(sanitizeSearchTerm("মধু"), "মধু");
});

test("refinements are detected; the page number alone is not one", () => {
  assert.equal(hasRefinements(parseListingParams({ page: "3" })), false);
  for (const raw of [{ sort: "newest" }, { q: "ghee" }, { min: "1" }, { max: "9" }, { stock: "1" }]) {
    assert.equal(hasRefinements(parseListingParams(raw)), true, JSON.stringify(raw));
  }
});

test("listingQuery leaves defaults out and applies overrides", () => {
  const p = parseListingParams({ sort: "price_desc", q: "honey", stock: "1", page: "2" });
  assert.deepEqual(listingQuery(p), { q: "honey", sort: "price_desc", stock: "1", page: "2" });
  assert.deepEqual(listingQuery(p, { page: 1, inStock: false }), { q: "honey", sort: "price_desc" });
  assert.deepEqual(listingQuery(parseListingParams({})), {});
});

test("totalPages is at least one", () => {
  assert.equal(totalPages(0), 1);
  assert.equal(totalPages(12), 1);
  assert.equal(totalPages(13), 2);
});
