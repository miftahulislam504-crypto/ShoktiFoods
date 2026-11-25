import type { Locale } from "@/i18n/locales";
import { toLocaleDigits } from "./format";

const digitsOnly = (value: string) => value.replace(/\D/g, "");

/** "01632352550" -> "01632-352550" (11-digit Bangladeshi mobile), shown in the page language. */
export function formatPhone(number: string, locale: Locale): string {
  const d = digitsOnly(number);
  const shown = /^01\d{9}$/.test(d) ? `${d.slice(0, 5)}-${d.slice(5)}` : number;
  return toLocaleDigits(shown, locale);
}

/** International form used by links and structured data: "+8801632352550". Null if it is not a Bangladeshi number. */
export function toE164(number: string): string | null {
  const d = digitsOnly(number);
  if (/^01\d{9}$/.test(d)) return `+88${d}`;
  if (/^8801\d{9}$/.test(d)) return `+${d}`;
  return null;
}

export function whatsappUrl(number: string): string | null {
  const e164 = toE164(number);
  return e164 ? `https://wa.me/${e164.slice(1)}` : null;
}
