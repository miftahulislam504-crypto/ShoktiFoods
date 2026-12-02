import { z } from "zod";
import { isSlug } from "@/features/admin/form";
import { isUuid } from "@/features/cart/cookie";

// Error messages are translation keys (admin.errors.*), not display text.
const text = (max: number, key = "textLong") => z.string().trim().max(max, key);
const required = (max: number) => z.string().trim().min(1, "nameRequired").max(max, "textLong");

export const BILINGUAL = ["name", "summary", "description", "origin", "ingredients", "storage", "seo_title", "seo_description"] as const;
export const OPTIONAL_TEXT = BILINGUAL.filter((n) => n !== "name");

export const PRODUCT_FIELDS = [
  "slug", "category_id", "sort_order", "search_keywords",
  ...BILINGUAL.flatMap((n) => [`${n}_bn`, `${n}_en`]),
] as const;

export const productSchema = z.object({
  slug: z.string().trim().refine(isSlug, "slugInvalid"),
  category_id: z.string().refine(isUuid, "categoryRequired"),
  sort_order: z.string().regex(/^-?\d{1,5}$/, "orderInvalid"),
  name_bn: required(120), name_en: required(120),
  summary_bn: text(300), summary_en: text(300),
  description_bn: text(5000), description_en: text(5000),
  origin_bn: text(300), origin_en: text(300),
  ingredients_bn: text(1000), ingredients_en: text(1000),
  storage_bn: text(500), storage_en: text(500),
  seo_title_bn: text(70, "seoTitleLong"), seo_title_en: text(70, "seoTitleLong"),
  seo_description_bn: text(170, "seoDescriptionLong"), seo_description_en: text(170, "seoDescriptionLong"),
  search_keywords: text(400),
});

export const newProductSchema = productSchema.pick({ slug: true, category_id: true, name_bn: true, name_en: true });

const SKU = /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/;

export const VARIANT_FIELDS = ["sku", "label_bn", "label_en", "weight_grams", "price", "compare_at", "sort_order"] as const;

export const variantSchema = z.object({
  sku: z.string().trim().regex(SKU, "skuInvalid"),
  label_bn: required(60),
  label_en: required(60),
  weight_grams: z.string().regex(/^(\d{1,6})?$/, "weightInvalid"),
  price: z.string().trim().min(1, "priceInvalid"),
  compare_at: z.string().trim(),
  sort_order: z.string().regex(/^-?\d{1,5}$/, "orderInvalid"),
});

export const ATTRIBUTE_FIELDS = ["label_bn", "label_en", "value_bn", "value_en"] as const;

export const attributeSchema = z.object({
  label_bn: required(60), label_en: required(60), value_bn: required(200), value_en: required(200),
});

export const STOCK_REASONS = ["restock", "correction", "damaged", "return_ok", "other"] as const;

export const stockSchema = z.object({
  variant_id: z.string().refine(isUuid, "invalid"),
  delta: z.string().regex(/^-?\d{1,6}$/, "deltaInvalid").refine((v) => Number(v) !== 0, "deltaInvalid"),
  reason: z.string().refine((v) => (STOCK_REASONS as readonly string[]).includes(v), "reasonInvalid"),
  note: text(300),
});
