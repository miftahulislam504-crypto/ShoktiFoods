"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

/** Switches between /bn and /en on the same page. next-intl remembers the choice in a cookie. */
export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("common");
  const target = locale === "bn" ? "en" : "bn";
  return (
    <Link
      href={pathname}
      locale={target}
      hrefLang={target}
      lang={target}
      aria-label={t("language")}
      className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-heading transition-colors hover:bg-soft hover:text-primary"
    >
      {t(target)}
    </Link>
  );
}
