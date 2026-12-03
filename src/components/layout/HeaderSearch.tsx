import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { getPathname } from "@/i18n/navigation";
import { SearchIcon } from "./Icons";

/**
 * Search field. "mobile" is the full-width field under the header on phones and tablets; "desktop" is the compact
 * field inside the header from 1280 px. Both are plain GET forms to /search, so they work without JavaScript.
 */
export async function HeaderSearch({ variant }: { variant: "mobile" | "desktop" }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("common");
  const desktop = variant === "desktop";
  const id = desktop ? "header-q-desktop" : "header-q";
  return (
    <form method="get" action={getPathname({ href: "/search", locale })} role="search"
      className={desktop ? "hidden w-60 xl:block 2xl:w-72" : "px-4 pb-3 pt-2.5 sm:px-6 lg:hidden"}>
      <label htmlFor={id} className="sr-only">{t("search")}</label>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input id={id} name="q" type="search" maxLength={60} autoComplete="off" enterKeyHint="search"
          placeholder={t("searchPlaceholder")}
          className={`w-full rounded-full border border-line pl-11 pr-4 text-heading transition placeholder:text-muted hover:border-primary/50 focus:border-primary focus:bg-white ${
            desktop ? "min-h-10 bg-surface-muted text-[15px]" : "min-h-12 bg-white text-base shadow-card"
          }`} />
      </div>
    </form>
  );
}
