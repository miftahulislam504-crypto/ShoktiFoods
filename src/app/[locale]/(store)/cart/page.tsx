import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CartLineRow } from "@/components/cart/CartLineRow";
import { CartTotals } from "@/components/cart/CartTotals";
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

const primaryLink = "inline-flex min-h-11 w-full items-center justify-center rounded-control border border-primary bg-primary px-5 font-medium text-white hover:bg-primary-dark";

export default async function CartPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);
  const [t, cart] = await Promise.all([getTranslations("cart"), getCart(locale)]);
  const removed = cart.removedCount > 0 ? <p role="status" className="mb-4 rounded-control bg-soft px-3 py-2 text-sm text-heading">{t("removedNotice")}</p> : null;

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <h1 className="text-[28px] font-semibold text-heading">{t("title")}</h1>
        {removed}
        <p className="mt-2">{t("empty")}</p>
        <Link href="/shop" className="mt-6 inline-flex min-h-11 items-center rounded-control border border-primary px-5 font-medium text-primary hover:bg-soft">{t("continue")}</Link>
      </div>
    );
  }

  const hasOutOfStock = cart.lines.some((line) => !line.inStock);
  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-6 lg:px-8">
      <h1 className="text-[28px] font-semibold leading-10 text-heading lg:text-[34px]">{t("title")}</h1>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
        <div>
          {removed}
          <ul className="divide-y divide-line border-y border-line">
            {cart.lines.map((line) => <CartLineRow key={line.variantId} line={line} />)}
          </ul>
          <Link href="/shop" className="mt-4 inline-flex min-h-11 items-center text-primary underline">{t("continue")}</Link>
        </div>
        <aside className="h-fit rounded-card border border-line p-4 lg:sticky lg:top-24">
          <h2 className="mb-2 text-lg font-semibold text-heading">{t("summary")}</h2>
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
