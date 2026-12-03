import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { StatusBadge } from "@/components/order/StatusBadge";
import { listMyOrders } from "@/features/orders/queries";
import { Link } from "@/i18n/navigation";
import { isLocale } from "@/i18n/locales";
import { getCurrentUser } from "@/lib/auth/session";
import { formatDateTime, formatNumber, formatTaka } from "@/lib/format";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "order" });
  return { title: t("myOrders"), robots: { index: false, follow: false } };
}

export default async function MyOrdersPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return null;
  setRequestLocale(locale);

  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/auth/sign-in?next=${encodeURIComponent(`/${locale}/account/orders`)}`);
  const [t, orders] = await Promise.all([getTranslations("order"), listMyOrders(user.id)]);

  return (
    <div className="sf-container max-w-3xl pb-16 pt-8">
      <h1 className="text-[28px] font-semibold leading-10 tracking-tight text-heading lg:text-[36px]">{t("myOrders")}</h1>
      {orders.length === 0 ? (
        <div className="sf-surface mt-5 px-6 py-12 text-center">
          <p>{t("noOrders")}</p>
          <Link href="/shop" className="mt-4 inline-flex min-h-11 items-center rounded-control border border-primary bg-white px-5 font-medium text-primary transition-colors hover:bg-soft">{t("continueShopping")}</Link>
        </div>
      ) : (
        <ul className="sf-surface mt-5 divide-y divide-line overflow-hidden">
          {orders.map((o) => (
            <li key={o.orderNo}>
              <Link href={`/account/orders/${o.orderNo}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-surface-muted">
                <span>
                  <span className="block font-semibold text-heading">{o.orderNo}</span>
                  <span className="text-sm text-muted">{formatDateTime(o.createdAt, locale)} &middot; {t("itemCount", { count: o.itemCount, shown: formatNumber(o.itemCount, locale) })}</span>
                </span>
                <span className="flex items-center gap-3"><StatusBadge status={o.status} /><span className="font-semibold text-heading">{formatTaka(o.totalMinor, locale)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
