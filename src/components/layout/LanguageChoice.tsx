"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** Both languages side by side, the current one filled in. Each is a link to the same page in that language (the choice is remembered in a cookie). */
export function LanguageChoice() {
  const current = useLocale();
  const pathname = usePathname();
  const t = useTranslations("common");
  return (
    <div role="group" aria-label={t("language")} className="grid grid-cols-2 gap-2">
      {routing.locales.map((locale) => (
        <Link key={locale} href={pathname} locale={locale} hrefLang={locale} lang={locale}
          aria-current={locale === current ? "true" : undefined}
          className={`inline-flex min-h-11 items-center justify-center rounded-control border px-4 font-medium transition-colors ${
            locale === current ? "border-primary bg-primary text-white" : "border-line bg-white text-heading hover:border-primary hover:text-primary"
          }`}>
          {t(locale)}
        </Link>
      ))}
    </div>
  );
}
