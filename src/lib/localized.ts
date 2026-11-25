import type { Locale } from "@/i18n/locales";

/**
 * Reads `<field>_bn` / `<field>_en` for the current language only.
 * There is deliberately no fallback to the other language: a missing
 * translation returns null and the UI hides that block, so Bengali and English
 * are never mixed silently.
 */
export function pickLocalized(
  row: Record<string, unknown>,
  field: string,
  locale: Locale,
): string | null {
  const value = row[`${field}_${locale}`];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}
