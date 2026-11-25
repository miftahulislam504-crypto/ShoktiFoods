import { useLocale, useTranslations } from "next-intl";
import type { Totals } from "@/features/cart/pricing";
import type { Locale } from "@/i18n/locales";
import { formatTaka } from "@/lib/format";

/** Subtotal, delivery charge and total, plus how much more is needed for free delivery. Used by the cart, checkout and confirmation pages. */
export function CartTotals({ totals, hint = true, deliveryMinor, discountMinor = 0 }: {
  totals: Pick<Totals, "subtotalMinor" | "totalMinor" | "remainingForFreeMinor">;
  /** Show the "add X for free delivery" line (cart and checkout only). */
  hint?: boolean;
  deliveryMinor: number;
  discountMinor?: number;
}) {
  const t = useTranslations("cart");
  const locale = useLocale() as Locale;
  const row = "flex items-center justify-between gap-3 py-1.5";
  return (
    <dl className="text-[15px]">
      <div className={row}><dt>{t("subtotal")}</dt><dd className="font-medium text-heading">{formatTaka(totals.subtotalMinor, locale)}</dd></div>
      {discountMinor > 0 ? (
        <div className={row}><dt>{t("discount")}</dt><dd className="font-medium text-heading">-{formatTaka(discountMinor, locale)}</dd></div>
      ) : null}
      <div className={row}>
        <dt>{t("delivery")}</dt>
        <dd className="font-medium text-heading">{deliveryMinor === 0 ? t("free") : formatTaka(deliveryMinor, locale)}</dd>
      </div>
      {hint && totals.remainingForFreeMinor ? (
        <p className="rounded-control bg-soft px-3 py-2 text-sm text-heading">
          {t("freeHint", { amount: formatTaka(totals.remainingForFreeMinor, locale) })}
        </p>
      ) : null}
      <div className="mt-1 flex items-center justify-between gap-3 border-t border-line pt-3 text-lg font-semibold text-heading">
        <dt>{t("total")}</dt><dd>{formatTaka(totals.totalMinor, locale)}</dd>
      </div>
    </dl>
  );
}
