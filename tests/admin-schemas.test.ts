import assert from "node:assert/strict";
import { test } from "node:test";
import { fieldErrorsFrom } from "@/features/auth/state";
import { attributeSchema, newProductSchema, productSchema, stockSchema, variantSchema } from "@/features/catalog/admin/schemas";
import { categorySchema, newCategorySchema } from "@/features/catalog/admin/category-schema";
import { announcementSchema, bannerSchema, contactSchema, deliverySchema, newPageSchema, pageSchema, walletsSchema } from "@/features/content/admin/schemas";

const ID = "3f2b8c1e-6d4a-4b7e-9c10-1a2b3c4d5e6f";
const productInput = () => ({
  slug: "pure-honey", category_id: ID, sort_order: "1", name_bn: "খাঁটি মধু", name_en: "Pure honey",
  summary_bn: "", summary_en: "", description_bn: "", description_en: "", origin_bn: "", origin_en: "",
  ingredients_bn: "", ingredients_en: "", storage_bn: "", storage_en: "", seo_title_bn: "", seo_title_en: "", seo_description_bn: "", seo_description_en: "",
  search_keywords: "",
});
const errorsOf = (r: { success: boolean; error?: unknown }) => (r.success ? {} : fieldErrorsFrom(r.error as Parameters<typeof fieldErrorsFrom>[0]));

test("a product needs a clean slug, a category and names in both languages", () => {
  assert.ok(productSchema.safeParse(productInput()).success);
  assert.equal(errorsOf(productSchema.safeParse({ ...productInput(), slug: "Pure Honey" })).slug, "slugInvalid");
  assert.equal(errorsOf(productSchema.safeParse({ ...productInput(), category_id: "" })).category_id, "categoryRequired");
  assert.equal(errorsOf(productSchema.safeParse({ ...productInput(), name_bn: " " })).name_bn, "nameRequired");
  assert.equal(errorsOf(productSchema.safeParse({ ...productInput(), seo_title_en: "x".repeat(71) })).seo_title_en, "seoTitleLong");
  assert.equal(errorsOf(productSchema.safeParse({ ...productInput(), sort_order: "1.5" })).sort_order, "orderInvalid");
});

test("search keywords are optional and capped at 400 characters", () => {
  assert.ok(productSchema.safeParse({ ...productInput(), search_keywords: "modhu, madhu, honey" }).success);
  assert.equal(productSchema.safeParse({ ...productInput(), search_keywords: "a".repeat(401) }).success, false);
});

test("the new-product form needs only slug, category and names", () => {
  assert.ok(newProductSchema.safeParse({ slug: "ghee", category_id: ID, name_bn: "ঘি", name_en: "Ghee" }).success);
  assert.ok(!newProductSchema.safeParse({ slug: "ghee", category_id: ID, name_bn: "", name_en: "Ghee" }).success);
});

const variantInput = () => ({ sku: "HON-500", label_bn: "৫০০ গ্রাম", label_en: "500 g", weight_grams: "500", price: "1200", compare_at: "", sort_order: "0" });

test("a variant needs a valid SKU, labels and a price", () => {
  assert.ok(variantSchema.safeParse(variantInput()).success);
  assert.ok(variantSchema.safeParse({ ...variantInput(), weight_grams: "" }).success);
  assert.equal(errorsOf(variantSchema.safeParse({ ...variantInput(), sku: "a" })).sku, "skuInvalid");
  assert.equal(errorsOf(variantSchema.safeParse({ ...variantInput(), sku: "has space" })).sku, "skuInvalid");
  assert.equal(errorsOf(variantSchema.safeParse({ ...variantInput(), weight_grams: "5.5" })).weight_grams, "weightInvalid");
  assert.equal(errorsOf(variantSchema.safeParse({ ...variantInput(), price: "" })).price, "priceInvalid");
});

test("specification rows need all four texts", () => {
  assert.ok(attributeSchema.safeParse({ label_bn: "ওজন", label_en: "Weight", value_bn: "৫০০ গ্রাম", value_en: "500 g" }).success);
  assert.ok(!attributeSchema.safeParse({ label_bn: "ওজন", label_en: "Weight", value_bn: "", value_en: "500 g" }).success);
});

test("stock changes need a non-zero whole number and a known reason", () => {
  const ok = { variant_id: ID, delta: "-2", reason: "damaged", note: "" };
  assert.ok(stockSchema.safeParse(ok).success);
  assert.equal(errorsOf(stockSchema.safeParse({ ...ok, delta: "0" })).delta, "deltaInvalid");
  assert.equal(errorsOf(stockSchema.safeParse({ ...ok, delta: "1.5" })).delta, "deltaInvalid");
  assert.equal(errorsOf(stockSchema.safeParse({ ...ok, reason: "gift" })).reason, "reasonInvalid");
  assert.equal(errorsOf(stockSchema.safeParse({ ...ok, variant_id: "x" })).variant_id, "invalid");
});

test("category label percentages stay between 0 and 100", () => {
  const base = {
    slug: "honey", name_bn: "মধু", name_en: "Honey", description_bn: "", description_en: "", seo_title_bn: "", seo_title_en: "",
    seo_description_bn: "", seo_description_en: "", label_left_pct: "", label_top_pct: "", label_height_pct: "",
  };
  assert.ok(categorySchema.safeParse(base).success);
  assert.ok(categorySchema.safeParse({ ...base, label_left_pct: "61.52", label_top_pct: "4.07", label_height_pct: "24.71" }).success);
  assert.equal(errorsOf(categorySchema.safeParse({ ...base, label_left_pct: "101" })).label_left_pct, "percentInvalid");
  assert.equal(errorsOf(categorySchema.safeParse({ ...base, label_top_pct: "1.234" })).label_top_pct, "percentInvalid");
  assert.ok(newCategorySchema.safeParse({ slug: "honey", name_bn: "মধু", name_en: "Honey" }).success);
});

test("pages need a slug and a title in both languages", () => {
  assert.ok(newPageSchema.safeParse({ slug: "about-us", title_bn: "আমাদের সম্পর্কে", title_en: "About us" }).success);
  assert.ok(!newPageSchema.safeParse({ slug: "About", title_bn: "ক", title_en: "A" }).success);
  const full = { slug: "privacy", title_bn: "গোপনীয়তা", title_en: "Privacy", body_bn: "", body_en: "", seo_description_bn: "", seo_description_en: "" };
  assert.ok(pageSchema.safeParse(full).success);
  assert.equal(errorsOf(pageSchema.safeParse({ ...full, body_en: "x".repeat(30001) })).body_en, "textLong");
});

test("banner links must be a site path or an https address", () => {
  const base = { placement: "home_hero", title_bn: "", title_en: "", link_url: "", sort_order: "0", status: "draft", starts_at: "", ends_at: "" };
  assert.ok(bannerSchema.safeParse(base).success);
  for (const ok of ["/bn/categories/honey", "https://example.com/x"]) assert.ok(bannerSchema.safeParse({ ...base, link_url: ok }).success, ok);
  for (const bad of ["//evil.com", "http://example.com", "javascript:alert(1)", "evil.com"]) {
    assert.equal(errorsOf(bannerSchema.safeParse({ ...base, link_url: bad })).link_url, "linkInvalid", bad);
  }
  assert.ok(bannerSchema.safeParse({ ...base, placement: "home_popup" }).success);
  assert.ok(!bannerSchema.safeParse({ ...base, placement: "footer" }).success);
});

test("shop settings validate phone numbers, e-mail, links and amounts", () => {
  assert.ok(walletsSchema.safeParse({ bkash: "01632352550", nagad: "" }).success);
  assert.ok(walletsSchema.safeParse({ bkash: "+8801632352550", nagad: "০১৬৩২৩৫২৫৫০" }).success);
  assert.equal(errorsOf(walletsSchema.safeParse({ bkash: "12345", nagad: "" })).bkash, "phoneInvalid");
  const contact = { phone: "", whatsapp: "", email: "", address_bn: "", address_en: "", hours_bn: "", hours_en: "", facebook_url: "" };
  assert.ok(contactSchema.safeParse(contact).success);
  assert.equal(errorsOf(contactSchema.safeParse({ ...contact, email: "nope" })).email, "emailInvalid");
  assert.equal(errorsOf(contactSchema.safeParse({ ...contact, facebook_url: "http://x.com" })).facebook_url, "linkInvalid");
  assert.ok(deliverySchema.safeParse({ charge: "120", free_threshold: "" }).success);
  assert.equal(errorsOf(deliverySchema.safeParse({ charge: "", free_threshold: "" })).charge, "amountInvalid");
  assert.ok(announcementSchema.safeParse({ text_bn: "", text_en: "Delivery across Bangladesh" }).success);
  assert.ok(!announcementSchema.safeParse({ text_bn: "", text_en: "x".repeat(161) }).success);
});
