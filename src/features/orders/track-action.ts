"use server";

import { getLocale } from "next-intl/server";
import { isLocale, defaultLocale } from "@/i18n/locales";
import { checkRateLimit } from "@/lib/rate-limit/check";
import { findOrderForTracking } from "./track-lookup";
import { parseTrackInput, type TrackState } from "./track-view";

const text = (value: FormDataEntryValue | null) => (typeof value === "string" ? value.slice(0, 40) : "");

/** Track-order form: order number and phone in, the order's progress out. Limited to five tries per order number per 15 minutes. */
export async function trackOrderAction(_prev: TrackState, formData: FormData): Promise<TrackState> {
  const values = { orderNo: text(formData.get("orderNo")), phone: text(formData.get("phone")) };
  const parsed = parseTrackInput(values);
  if (!parsed.ok) return { ok: false, fieldErrors: parsed.fieldErrors, values };

  if (!(await checkRateLimit("trackOrder", parsed.orderNo))) return { ok: false, error: "tooManyAttempts", values };

  try {
    const current = await getLocale();
    const order = await findOrderForTracking(parsed.orderNo, parsed.phone, isLocale(current) ? current : defaultLocale);
    return order ? { ok: true, order } : { ok: false, error: "notFound", values };
  } catch (error) {
    console.error("track order failed", error instanceof Error ? error.message : error);
    return { ok: false, error: "failed", values };
  }
}
