import { z } from "zod";
import { isSlug } from "@/features/admin/form";

const text = (max: number, key = "textLong") => z.string().trim().max(max, key);
const required = (max: number) => z.string().trim().min(1, "nameRequired").max(max, "textLong");
const percent = z.string().trim().regex(/^(\d{1,3}(\.\d{1,2})?)?$/, "percentInvalid").refine((v) => v === "" || Number(v) <= 100, "percentInvalid");

export const CATEGORY_FIELDS = [
  "slug", "name_bn", "name_en", "description_bn", "description_en", "seo_title_bn", "seo_title_en",
  "seo_description_bn", "seo_description_en", "label_left_pct", "label_top_pct", "label_height_pct",
] as const;

export const categorySchema = z.object({
  slug: z.string().trim().refine(isSlug, "slugInvalid"),
  name_bn: required(80), name_en: required(80),
  description_bn: text(600), description_en: text(600),
  seo_title_bn: text(70, "seoTitleLong"), seo_title_en: text(70, "seoTitleLong"),
  seo_description_bn: text(170, "seoDescriptionLong"), seo_description_en: text(170, "seoDescriptionLong"),
  label_left_pct: percent, label_top_pct: percent, label_height_pct: percent,
});

export const newCategorySchema = categorySchema.pick({ slug: true, name_bn: true, name_en: true });

export const CATEGORY_OPTIONAL = [
  "description_bn", "description_en", "seo_title_bn", "seo_title_en", "seo_description_bn", "seo_description_en",
  "label_left_pct", "label_top_pct", "label_height_pct",
] as const;
