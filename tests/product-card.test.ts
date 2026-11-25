import assert from "node:assert/strict";
import { test } from "node:test";
import { toProductCard, type ProductListingRow } from "@/features/catalog/product-card";

const row: ProductListingRow = {
  product_id: "p1", slug: "sundarban-honey", category_slug: "honey",
  name_bn: "সুন্দরবনের মধু", name_en: "Sundarban Honey", summary_bn: null, summary_en: "Wild honey",
  price_minor: 45000, compare_at_minor: 50000, variant_label_bn: "৫০০ গ্রাম", variant_label_en: "500 g",
  variant_count: 1, in_stock: true,
  image_bucket: "media", image_path: "products/a b.jpg", image_width: 800, image_height: 800,
  image_alt_bn: "", image_alt_en: "",
};

test("card shows only the current language and never falls back to the other one", () => {
  const bn = toProductCard(row, "bn", "https://db.test");
  assert.equal(bn.name, "সুন্দরবনের মধু");
  assert.equal(bn.summary, null);
  assert.equal(toProductCard(row, "en", "https://db.test").summary, "Wild honey");
});

test("image URL comes from Storage and alt text falls back to the product name", () => {
  const card = toProductCard(row, "en", "https://db.test/");
  assert.equal(card.image?.src, "https://db.test/storage/v1/object/public/media/products/a%20b.jpg");
  assert.equal(card.image?.alt, "Sundarban Honey");
  assert.equal(toProductCard({ ...row, image_bucket: null, image_path: null }, "en", "https://db.test").image, null);
});

test("a previous price that is not higher than the price is dropped", () => {
  assert.equal(toProductCard(row, "en", "https://db.test").compareAtMinor, 50000);
  assert.equal(toProductCard({ ...row, compare_at_minor: 45000 }, "en", "https://db.test").compareAtMinor, null);
  assert.equal(toProductCard({ ...row, compare_at_minor: null }, "en", "https://db.test").compareAtMinor, null);
});
