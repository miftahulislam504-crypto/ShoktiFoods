import { defaultLocale } from "@/i18n/locales";

/**
 * Accepts only same-site relative paths ("/bn/auth/sign-in"). Anything else
 * ("//evil.com", "https://evil.com", "/\evil.com", control characters) falls back.
 */
export function safeNextPath(raw: unknown, fallback = `/${defaultLocale}`): string {
  if (typeof raw !== "string") return fallback;
  if (raw.length === 0 || raw.length > 200) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return fallback;
  return raw;
}
