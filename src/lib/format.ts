import type { Locale } from "@/i18n/locales";

const INTL_LOCALE: Record<Locale, string> = { bn: "bn-BD", en: "en-US" };
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Bengali numerals on /bn, Latin numerals on /en (owner-reviewed design rule). */
export function formatNumber(value: number, locale: Locale, maxFraction = 0): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFraction,
  }).format(value);
}

/** Money is stored as integer poisha. 12000 -> "৳120" (fractions only when present). */
export function formatTaka(minor: number, locale: Locale): string {
  return `৳${formatNumber(minor / 100, locale, 2)}`;
}

/** Turns Latin digits into Bengali digits on /bn. Other characters are untouched. */
export function toLocaleDigits(text: string, locale: Locale): string {
  return locale === "bn" ? text.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]) : text;
}

/** Accepts Bengali or Latin digits typed by the customer. */
export function toLatinDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/** Date and time in Bangladesh time (order times are stored in UTC). */
export function formatDateTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(iso));
}
