"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/locales";
import { safeAdminPath } from "./paths";
import { ADMIN_LANG_COOKIE } from "./lang";

/** Path and query of the page the form was sent from (the Referer header), never a full URL. */
async function returnPath(): Promise<string> {
  const referer = (await headers()).get("referer");
  if (!referer) return "/admin";
  try {
    const url = new URL(referer);
    return `${url.pathname}${url.search}`;
  } catch {
    return "/admin";
  }
}

/** Saves the admin language and returns to the page the person was on. */
export async function setAdminLanguageAction(formData: FormData): Promise<void> {
  const lang = formData.get("lang");
  if (isLocale(lang)) {
    (await cookies()).set(ADMIN_LANG_COOKIE, lang, { path: "/admin", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true });
  }
  redirect(safeAdminPath(await returnPath()));
}
