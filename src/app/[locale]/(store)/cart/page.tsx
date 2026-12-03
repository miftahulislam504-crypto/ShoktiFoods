import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CartLineRow } from "@/components/cart/CartLineRow";
import { CartTotals } from "@/components/cart/CartTotals";
import { CartIcon } from "@/components/layout/Icons";
import { getCart } from "@/features/cart/load";
import { Link } from "@/i18n/navigation";
import { isLocale } from "@/i18n/locales";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "cart" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

const primaryLink = "inline-flex min-h-12 w-full items-center justify-center rounded-control border border-primary bg-primary px-5 font-medium text-white shadow-sm transition duration-200 hover:bg-primary-dark active:scale-[0.98]";

export default async function CartPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);
  const [t, cart] = await Promise.all([getTranslations("cart"), getCart(locale)]);
  const removed = cart.removedCount > 0 ? <p role="status" className="mb-4 rounded-control bg-soft px-3.5 py-2.5 text-sm text-heading">{t("removedNotice")}</p> : null;

  if (cart.lines.length === 0) {
    return (
      <div className="sf-container py-12 lg:py-20">
        <div className="sf-surface mx-auto max-w-md px-6 py-12 text-center">
          <span aria-hidden="true" className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-soft text-primary">
            <CartIcon className="h-7 w-7" />
          </span>
          <h1 className="text-[28px] font-semibold text-heading">{t("title")}</h1>
          {removed}
          <p className="mt-2">{t("empty")}</p>
          <Link href="/shop" className="mt-6 inline-flex min-h-12 items-center rounded-control border border-primary bg-primary px-7 font-medium text-white transition hover:bg-primary-dark">{t("continue")}</Link>
        </div>
      </div>
    );
  }

  const hasOutOfStock = cart.lines.some((line) => !line.inStock);
  return (
    <div className="sf-container pb-16 pt-6">
      <h1 className="text-[28px] font-semibold leading-10 tracking-tight text-heading lg:text-[36px]">{t("title")}</h1>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start lg:gap-10">
        <div>
          {removed}
          <ul className="sf-surface divide-y divide-line px-4 sm:px-5">
            {cart.lines.map((line) => <CartLineRow key={line.variantId} line={line} />)}
          </ul>
          <Link href="/shop" className="mt-4 inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4">{t("continue")}</Link>
        </div>
        <aside className="sf-surface h-fit p-5 lg:sticky lg:top-24">
          <h2 className="mb-3 text-lg font-semibold text-heading">{t("summary")}</h2>
          <CartTotals totals={cart.totals} deliveryMinor={cart.totals.deliveryMinor} />
          {cart.blocked ? (
            <>
              <p role="alert" className="mt-4 text-sm text-error">{hasOutOfStock ? t("fixStock") : t("deliveryUnavailable")}</p>
              <span aria-disabled="true" className={`${primaryLink} mt-3 cursor-not-allowed opacity-60`}>{t("checkout")}</span>
            </>
          ) : (
            <Link href="/checkout" className={`${primaryLink} mt-4`}>{t("checkout")}</Link>
          )}
        </aside>
      </div>
    </div>
  );
}
