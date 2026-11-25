import "server-only";
import { cache } from "react";
import { z } from "zod";
import type { Locale } from "@/i18n/locales";
import { pickLocalized } from "@/lib/localized";
import { cachedPublic } from "@/lib/cache";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";

/** Reads one public site_settings row (RLS only exposes rows with is_public) and validates its shape. */
async function readSetting<T>(key: string, schema: z.ZodType<T>): Promise<T | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle();
  const parsed = schema.safeParse(data?.value);
  return parsed.success ? parsed.data : null;
}

/**
 * Like readSetting, but shared between visitors for a few minutes. Only for
 * text that is shown, never for delivery charges or payment numbers.
 */
async function readCachedSetting<T>(key: string, schema: z.ZodType<T>): Promise<T | null> {
  const raw = await cachedPublic(
    ["setting", key],
    async () => {
      const { data, error } = await createPublicClient().from("site_settings").select("value").eq("key", key).maybeSingle();
      if (error) throw new Error(`Could not load setting ${key}: ${error.message}`);
      return (data?.value ?? null) as unknown;
    },
    { value: null },
  );
  const parsed = schema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

const announcementSchema = z.object({
  enabled: z.boolean(),
  text_bn: z.string().optional(),
  text_en: z.string().optional(),
});

/** Text of the strip above the header, or null when it is switched off or has no text in this language. */
export async function getAnnouncement(locale: Locale): Promise<string | null> {
  const value = await readCachedSetting("announcement", announcementSchema);
  return value?.enabled ? pickLocalized(value, "text", locale) : null;
}

const deliverySchema = z.object({
  charge_minor: z.number().int().nonnegative(),
  free_threshold_minor: z.number().int().nonnegative().nullable().optional(),
});

export interface DeliveryInfo {
  chargeMinor: number;
  freeThresholdMinor: number | null;
}

export async function getDeliveryInfo(): Promise<DeliveryInfo | null> {
  const value = await readSetting("delivery", deliverySchema);
  return value ? { chargeMinor: value.charge_minor, freeThresholdMinor: value.free_threshold_minor ?? null } : null;
}

const contactSchema = z.object({
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  email: z.string().optional(),
  address_bn: z.string().optional(),
  address_en: z.string().optional(),
  hours_bn: z.string().optional(),
  hours_en: z.string().optional(),
  facebook_url: z.string().url().optional(),
});

export interface ContactInfo {
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  hours: string | null;
  facebookUrl: string | null;
}

async function loadContactInfo(locale: Locale): Promise<ContactInfo> {
  const value = await readCachedSetting("contact", contactSchema);
  return {
    phone: value?.phone || null,
    whatsapp: value?.whatsapp || null,
    email: value?.email || null,
    address: value ? pickLocalized(value, "address", locale) : null,
    hours: value ? pickLocalized(value, "hours", locale) : null,
    facebookUrl: value?.facebook_url ?? null,
  };
}

export const getContactInfo = cache(loadContactInfo);

const paymentSchema = z.object({ bkash: z.unknown().optional(), nagad: z.unknown().optional() });

/** Which wallet payments are configured (yes/no only; the numbers come from getWalletNumbers). */
export async function getPaymentWallets(): Promise<{ bkash: boolean; nagad: boolean }> {
  const value = await readSetting("payment_wallets", paymentSchema);
  return { bkash: Boolean(value?.bkash), nagad: Boolean(value?.nagad) };
}

const walletNumbersSchema = z.object({
  bkash: z.object({ number: z.string().min(1) }).optional(),
  nagad: z.object({ number: z.string().min(1) }).optional(),
});

/** Receiving numbers shown at checkout for transaction-ID payments (null when that wallet is not set up). */
export async function getWalletNumbers(): Promise<{ bkash: string | null; nagad: string | null }> {
  const value = await readSetting("payment_wallets", walletNumbersSchema);
  return { bkash: value?.bkash?.number ?? null, nagad: value?.nagad?.number ?? null };
}
