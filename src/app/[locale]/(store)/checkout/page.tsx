import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { OrderSummary } from "@/components/order/OrderSummary";
import { getCart } from "@/features/cart/load";
import { getWalletNumbers } from "@/features/content/settings";
import { getCheckoutDefaults } from "@/features/orders/checkout-defaults";
import { districtOptions } from "@/features/orders/districts";
import { isLocale } from "@/i18n/locales";
import { getCurrentUser } from "@/lib/auth/session";
import { formatPhone } from "@/lib/contact";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "checkout" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function CheckoutPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);

  const cart = await getCart(locale);
  // An empty cart, a sold-out line or missing delivery settings are explained on the cart page.
  if (cart.blocked) redirect(`/${locale}/cart`);

  const [t, user, numbers] = await Promise.all([getTranslations("checkout"), getCurrentUser(), getWalletNumbers()]);
  const defaults = await getCheckoutDefaults(user);
  const wallets = {
    bkash: numbers.bkash ? formatPhone(numbers.bkash, locale) : null,
    nagad: numbers.nagad ? formatPhone(numbers.nagad, locale) : null,
  };
  const items = cart.lines.map((l) => ({ key: l.variantId, name: l.name, label: l.label, quantity: l.quantity, lineTotalMinor: l.lineTotalMinor, image: l.image }));

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-6 lg:px-8">
      <h1 className="mb-6 text-[28px] font-semibold leading-10 text-heading lg:text-[34px]">{t("title")}</h1>
      <CheckoutForm districts={districtOptions(locale)} wallets={wallets} defaults={defaults}
        summary={<OrderSummary items={items} totals={cart.totals} deliveryMinor={cart.totals.deliveryMinor} hint />} />
    </div>
  );
}
