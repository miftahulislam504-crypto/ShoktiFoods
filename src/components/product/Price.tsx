import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/locales";
import { formatTaka } from "@/lib/format";

interface PriceProps {
  minor: number;
  /** Previous price; only passed when it is really higher than the current price. */
  compareAtMinor?: number | null;
  /** Prefix with "From" for products with several sizes. */
  from?: boolean;
  large?: boolean;
}

/** Current price in poisha shown as taka in the page language, with the previous price struck through. */
export function Price({ minor, compareAtMinor = null, from = false, large = false }: PriceProps) {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const price = formatTaka(minor, locale);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 font-semibold text-primary">
      <span className={large ? "text-[28px] leading-9 lg:text-[32px]" : "text-[17px] leading-6"}>{from ? t("priceFrom", { price }) : price}</span>
      {compareAtMinor ? <s className="text-[13px] font-normal text-muted">{formatTaka(compareAtMinor, locale)}</s> : null}
    </p>
  );
}

/** Whole-number discount for a valid previous price, otherwise null. */
export function discountPercent(minor: number, compareAtMinor: number | null): number | null {
  if (!compareAtMinor || compareAtMinor <= minor) return null;
  return Math.round(((compareAtMinor - minor) * 100) / compareAtMinor);
}
