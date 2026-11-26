import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { getPathname } from "@/i18n/navigation";
import { SearchIcon } from "./Icons";

/** Full-width search field under the header on phones. A plain GET form to /search: it works without JavaScript. */
export async function HeaderSearch() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("common");
  return (
    <form method="get" action={getPathname({ href: "/search", locale })} role="search" className="border-b border-line bg-white px-4 pb-3 pt-1 lg:hidden">
      <label htmlFor="header-q" className="sr-only">{t("search")}</label>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
        <input id="header-q" name="q" type="search" maxLength={60} autoComplete="off" enterKeyHint="search"
          placeholder={t("searchPlaceholder")}
          className="min-h-11 w-full rounded-full border border-line bg-white pl-11 pr-4 text-base text-heading placeholder:text-muted focus:border-primary" />
      </div>
    </form>
  );
}
