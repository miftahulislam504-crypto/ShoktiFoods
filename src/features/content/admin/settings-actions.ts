"use server";

import { mapAdminError } from "@/features/admin/errors";
import { bool, readFields, str, takaToMinor } from "@/features/admin/form";
import { ownerContext, staffContext } from "@/features/admin/guard";
import { failed, saved } from "@/features/admin/result";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { saveImage } from "@/features/media/save";
import { refreshPublicContent } from "@/lib/cache";
import { normalizePhone } from "@/features/orders/schemas";
import { announcementSchema, brandStorySchema, contactSchema, deliverySchema, walletsSchema } from "./schemas";

type Db = Awaited<ReturnType<typeof staffContext>>["supabase"];

/** Writes one public setting. The database decides who may: managers only "announcement" and "brand_story", the Owner all. */
async function writeSetting(supabase: Db, userId: string, key: string, value: Record<string, unknown>): Promise<FormState> {
  const { error } = await supabase.from("site_settings").upsert({ key, value, is_public: true, updated_by: userId }, { onConflict: "key" });
  if (error) return failed(mapAdminError(error));
  refreshPublicContent();
  return saved();
}

export async function saveAnnouncementAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await staffContext();
  const parsed = announcementSchema.safeParse(readFields(fd, ["text_bn", "text_en"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const enabled = bool(fd, "enabled");
  if (enabled && !parsed.data.text_bn && !parsed.data.text_en) return failed("invalid", { text_en: "announcementText" });
  return writeSetting(supabase, user.id, "announcement", { enabled, ...parsed.data });
}

/** Keeps the story's photo when only the text changes. */
export async function saveBrandStoryAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await staffContext();
  const parsed = brandStorySchema.safeParse(readFields(fd, ["title_bn", "title_en", "body_bn", "body_en"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const { data } = await supabase.from("site_settings").select("value").eq("key", "brand_story").maybeSingle();
  const mediaId = (data?.value as { media_id?: string } | null)?.media_id;
  return writeSetting(supabase, user.id, "brand_story", { ...parsed.data, ...(mediaId ? { media_id: mediaId } : {}) });
}

export async function setBrandStoryImageAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await staffContext();
  const image = await saveImage(fd.get("file"), "brand", { bn: str(fd, "alt_bn"), en: str(fd, "alt_en") }, user.id);
  if (!image.ok) return failed(image.error);
  const { data } = await supabase.from("site_settings").select("value").eq("key", "brand_story").maybeSingle();
  const current = (data?.value as Record<string, unknown> | null) ?? {};
  return writeSetting(supabase, user.id, "brand_story", { ...current, media_id: image.mediaId });
}

/** Delivery charge and the order total from which delivery is free (empty = never free). Owner only. */
export async function saveDeliveryAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await ownerContext();
  const parsed = deliverySchema.safeParse(readFields(fd, ["charge", "free_threshold"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const charge = takaToMinor(parsed.data.charge);
  const threshold = parsed.data.free_threshold === "" ? null : takaToMinor(parsed.data.free_threshold);
  if (charge === null) return failed("invalid", { charge: "amountInvalid" });
  if (parsed.data.free_threshold !== "" && (threshold === null || threshold <= 0)) return failed("invalid", { free_threshold: "amountInvalid" });
  return writeSetting(supabase, user.id, "delivery", { charge_minor: charge, free_threshold_minor: threshold });
}

/** bKash and Nagad receiving numbers shown at checkout. An empty number switches that wallet off. Owner only. */
export async function saveWalletsAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await ownerContext();
  const parsed = walletsSchema.safeParse(readFields(fd, ["bkash", "nagad"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const value: Record<string, unknown> = {};
  for (const wallet of ["bkash", "nagad"] as const) {
    const number = normalizePhone(parsed.data[wallet]);
    if (number) value[wallet] = { number };
  }
  return writeSetting(supabase, user.id, "payment_wallets", value);
}

/** Phone, e-mail, address and hours shown across the store. The new-order e-mail goes to this address too. Owner only. */
export async function saveContactAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await ownerContext();
  const parsed = contactSchema.safeParse(readFields(fd, ["phone", "whatsapp", "email", "address_bn", "address_en", "hours_bn", "hours_en", "facebook_url"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const d = parsed.data;
  const value: Record<string, string> = {};
  const entries: [string, string][] = [
    ["phone", normalizePhone(d.phone) ?? ""], ["whatsapp", normalizePhone(d.whatsapp) ?? ""], ["email", d.email],
    ["address_bn", d.address_bn], ["address_en", d.address_en], ["hours_bn", d.hours_bn], ["hours_en", d.hours_en], ["facebook_url", d.facebook_url],
  ];
  for (const [key, text] of entries) if (text) value[key] = text;
  return writeSetting(supabase, user.id, "contact", value);
}
