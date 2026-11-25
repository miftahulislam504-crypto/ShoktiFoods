import assert from "node:assert/strict";
import { test } from "node:test";
import { breadcrumbLd, organizationLd, serializeJsonLd, websiteLd } from "@/lib/seo/json-ld";
import { productLd } from "@/lib/seo/product-ld";

const base = { name: "Honey", description: "Raw", url: "https://x.test/en/products/honey", images: ["https://x.test/a"], brand: "ShoktiFoods" };

test("serialised JSON-LD cannot close the script tag", () => {
  const text = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
  assert.ok(!text.includes("</script>"));
  assert.ok(!text.includes("<"));
  assert.equal(JSON.parse(text).name, "</script><script>alert(1)</script>");
});

test("breadcrumbs are numbered from 1", () => {
  const ld = breadcrumbLd([{ name: "Home", url: "https://x.test/en" }, { name: "Honey", url: "https://x.test/en/categories/honey" }]);
  assert.deepEqual(ld.itemListElement.map((i) => i.position), [1, 2]);
});

test("single-variant product gives one Offer with BDT price and availability", () => {
  const ld = productLd({ ...base, variants: [{ sku: "H-500", label: "500 g", priceMinor: 45000, inStock: true }] });
  assert.equal("sku" in ld ? ld.sku : undefined, "H-500");
  const offer = ld.offers as { price: string; priceCurrency: string; availability: string };
  assert.equal(offer.price, "450.00");
  assert.equal(offer.priceCurrency, "BDT");
  assert.equal(offer.availability, "https://schema.org/InStock");
});

test("multi-variant product lists every Offer and marks out-of-stock ones", () => {
  const ld = productLd({ ...base, variants: [
    { sku: "H-250", label: "250 g", priceMinor: 25000, inStock: true },
    { sku: "H-500", label: "500 g", priceMinor: 45050, inStock: false },
  ] });
  const offers = ld.offers as { price: string; availability: string }[];
  assert.equal(offers.length, 2);
  assert.equal(offers[1].price, "450.50");
  assert.equal(offers[1].availability, "https://schema.org/OutOfStock");
  assert.ok(!("sku" in ld));
});

test("product data never invents ratings or review counts", () => {
  const text = JSON.stringify(productLd({ ...base, variants: [{ sku: "a", label: "a", priceMinor: 100, inStock: true }] }));
  for (const word of ["aggregateRating", "review", "priceValidUntil"]) assert.ok(!text.includes(word), word);
});

test("optional fields are omitted when missing", () => {
  const org = organizationLd({ name: "S", url: "https://x.test", logoUrl: null, telephone: null, address: null, sameAs: [] });
  assert.deepEqual(Object.keys(org).sort(), ["@context", "@type", "name", "url"]);
  const site = websiteLd({ name: "S", url: "https://x.test", searchUrlTemplate: "https://x.test/en/search?q={search_term_string}", language: "en" });
  assert.equal(site["@type"], "WebSite");
});
