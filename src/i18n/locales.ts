// Pure locale definitions (no framework imports) so middleware, tests and
// scripts can share them.
export const locales = ["en", "bn"] as const;
export type Locale = (typeof locales)[number];
// English is the default language; Bengali is the toggle (owner decision, Phase 5).
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}
