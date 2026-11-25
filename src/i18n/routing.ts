import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./locales";

// English is the default for first-time visitors, so browser language detection
// is off. The "/" redirect honours a saved choice (see lib/locale-routing.ts).
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "always",
  localeDetection: false,
});
