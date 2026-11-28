"use client";

import { useLocale, useTranslations } from "next-intl";
import type { DrawerCart } from "@/features/cart/actions";
import { freeDeliveryPercent } from "@/features/cart/drawer";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { formatTaka } from "@/lib/format";

/** Free-delivery progress bar, subtotal and the checkout buttons at the bottom of the slide-in cart. */
export function DrawerFooter({ cart, onNavigate }: { cart: DrawerCart; onNavigate: () => void }) {
  const t = useTranslations("cart");
  const locale = useLocale() as Locale;
  const percent = freeDeliveryPercent(cart);
  return (
    <div className="border-t border-line/70 bg-white/80 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
      {percent !== null ? (
        <div className="mb-3">
          <p className="mb-1.5 text-[13px] text-body">
            {cart.freeDelivery ? t("freeReached") : t("freeHint", { amount: formatTaka(cart.remainingForFreeMinor ?? 0, locale) })}
          </p>
          <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-soft">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-[width] duration-500 ease-out" style={{ width: `${percent}%` }} />
          </div>
        </div>
      ) : null}
      <div className="mb-3 flex items-center justify-between text-heading">
        <span>{t("subtotal")}</span>
        <span className="text-lg font-semibold">{formatTaka(cart.subtotalMinor, locale)}</span>
      </div>
      {/* A blocked cart (out-of-stock line, delivery not set up) goes to the cart page, which explains why. */}
      <Link href={cart.blocked ? "/cart" : "/checkout"} onClick={onNavigate}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-primary px-5 text-base font-medium text-white transition duration-200 active:scale-[0.98] hover:bg-primary-dark">{t("checkout")}</Link>
      <Link href="/cart" onClick={onNavigate} className="mt-1 inline-flex min-h-11 w-full items-center justify-center text-[15px] font-medium text-primary hover:text-primary-dark">{t("viewCart")}</Link>
    </div>
  );
}
