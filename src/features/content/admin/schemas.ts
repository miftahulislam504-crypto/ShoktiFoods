import { z } from "zod";
import { isSlug } from "@/features/admin/form";
import { normalizePhone } from "@/features/orders/schemas";

// Error messages are translation keys (admin.errors.*), not display text.
const text = (max: number, key = "textLong") => z.string().trim().max(max, key);
const required = (max: number) => z.string().trim().min(1, "nameRequired").max(max, "textLong");

export const PAGE_FIELDS = ["slug", "title_bn", "title_en", "body_bn", "body_en", "seo_description_bn", "seo_description_en"] as const;
export const pageSchema = z.object({
  slug: z.string().trim().refine(isSlug, "slugInvalid"),
  title_bn: required(120), title_en: required(120),
  body_bn: text(30000), body_en: text(30000),
  seo_description_bn: text(170, "seoDescriptionLong"), seo_description_en: text(170, "seoDescriptionLong"),
});
export const newPageSchema = pageSchema.pick({ slug: true, title_bn: true, title_en: true });

// A banner link is a path on this site or an https address, like the database check.
const link = z.string().trim().max(300, "textLong").refine((v) => v === "" || /^(\/(?!\/)|https:\/\/)\S*$/.test(v), "linkInvalid");
export const BANNER_PLACEMENTS = ["home_hero", "home_campaign", "home_popup"] as const;
export const BANNER_FIELDS = ["placement", "title_bn", "title_en", "link_url", "sort_order", "status", "starts_at", "ends_at"] as const;
export const bannerSchema = z.object({
  placement: z.string().refine((v) => (BANNER_PLACEMENTS as readonly string[]).includes(v), "invalid"),
  title_bn: text(120), title_en: text(120), link_url: link,
  sort_order: z.string().regex(/^-?\d{1,5}$/, "orderInvalid"),
  status: z.string().refine((v) => ["draft", "published", "archived"].includes(v), "invalid"),
  starts_at: z.string(), ends_at: z.string(),
});

const phone = z.string().trim().refine((v) => v === "" || normalizePhone(v) !== null, "phoneInvalid");

export const announcementSchema = z.object({ text_bn: text(160), text_en: text(160) });
export const brandStorySchema = z.object({
  title_bn: text(120), title_en: text(120), body_bn: text(2000), body_en: text(2000),
});
export const deliverySchema = z.object({ charge: z.string().trim().min(1, "amountInvalid"), free_threshold: z.string().trim() });
export const walletsSchema = z.object({ bkash: phone, nagad: phone });
export const contactSchema = z.object({
  phone, whatsapp: phone,
  email: z.string().trim().max(120, "emailInvalid").refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "emailInvalid"),
  address_bn: text(200), address_en: text(200), hours_bn: text(100), hours_en: text(100),
  facebook_url: z.string().trim().max(300, "textLong").refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "linkInvalid"),
});
