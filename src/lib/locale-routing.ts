import { defaultLocale, isLocale, type Locale } from "@/i18n/locales";

/** Where "/" should go: the saved language if valid, otherwise English. */
export function resolveRootLocale(cookieValue: string | undefined): Locale {
  return isLocale(cookieValue) ? cookieValue : defaultLocale;
}

/** Paths that have no language prefix: the admin panel and the auth callback. */
export function isLocaleFreePath(pathname: string): boolean {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/auth/")
  );
}
