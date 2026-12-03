import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { OrderInfo } from "@/components/order/OrderInfo";
import { OrderSummary } from "@/components/order/OrderSummary";
import { StatusBadge } from "@/components/order/StatusBadge";
import { isOrderNo } from "@/features/orders/confirmation-cookie";
import { getOrderView } from "@/features/orders/queries";
import { isLocale } from "@/i18n/locales";
import { getCurrentUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/format";

type Props = { params: Promise<{ locale: string; orderNo: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, orderNo } = await params;
  if (!isLocale(locale)) return {};
  return { title: orderNo, robots: { index: false, follow: false } };
}

export default async function OrderDetailPage({ params }: Props) {
  const { locale, orderNo } = await params;
  if (!isLocale(locale) || !isOrderNo(orderNo)) notFound();
  setRequestLocale(locale);

  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/auth/sign-in?next=${encodeURIComponent(`/${locale}/account/orders/${orderNo}`)}`);
  const [t, nav, order] = await Promise.all([
    getTranslations("order"), getTranslations("nav"), getOrderView(orderNo, { kind: "user", userId: user.id }, locale),
  ]);
  if (!order) notFound();

  return (
    <div className="sf-container max-w-3xl pb-16 pt-6">
      <Breadcrumbs items={[{ label: nav("home"), href: "/" }, { label: t("myOrders"), href: "/account/orders" }, { label: order.orderNo }]} />
      <h1 className="mt-4 text-[28px] font-semibold leading-10 tracking-tight text-heading lg:text-[34px]">{t("orderNumber", { number: order.orderNo })}</h1>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted"><StatusBadge status={order.status} /> {formatDateTime(order.createdAt, locale)}</p>
      <div className="mt-6 grid gap-5">
        <div className="sf-surface p-5 sm:p-6"><OrderSummary items={order.items.map((i) => ({ key: i.sku, name: i.name, label: i.label, quantity: i.quantity, lineTotalMinor: i.lineTotalMinor }))}
          totals={{ subtotalMinor: order.subtotalMinor, totalMinor: order.totalMinor, remainingForFreeMinor: null }}
          deliveryMinor={order.deliveryMinor} discountMinor={order.discountMinor} /></div>
        <div className="sf-surface p-5 sm:p-6"><OrderInfo order={order} /></div>
      </div>
    </div>
  );
}
