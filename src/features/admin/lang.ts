import "server-only";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { defaultLocale, isLocale, type Locale } from "@/i18n/locales";

/** The admin panel has its own language cookie. English is the default; Bengali is the toggle. */
export const ADMIN_LANG_COOKIE = "sf_admin_lang";

export async function getAdminLocale(): Promise<Locale> {
  const value = (await cookies()).get(ADMIN_LANG_COOKIE)?.value;
  return isLocale(value) ? value : defaultLocale;
}

/** Translator for an admin namespace in the admin language, plus the language itself. */
export async function adminT(namespace = "admin") {
  const locale = await getAdminLocale();
  return { t: await getTranslations({ locale, namespace }), locale };
}
