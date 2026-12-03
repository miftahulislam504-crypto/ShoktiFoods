import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { OrderInfo } from "@/components/order/OrderInfo";
import { OrderSummary } from "@/components/order/OrderSummary";
import { StatusBadge } from "@/components/order/StatusBadge";
import { getContactInfo } from "@/features/content/settings";
import { isOrderNo, LAST_ORDER_COOKIE, parseLastOrder } from "@/features/orders/confirmation-cookie";
import { getOrderView } from "@/features/orders/queries";
import { Link } from "@/i18n/navigation";
import { isLocale } from "@/i18n/locales";
import { getCurrentUser } from "@/lib/auth/session";
import { formatPhone, toE164, whatsappUrl } from "@/lib/contact";
import { formatTaka } from "@/lib/format";

type Props = { params: Promise<{ locale: string; orderNo: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "order" });
  return { title: t("confirmedTitle"), robots: { index: false, follow: false } };
}

/** Shown to the signed-in owner of the order, or to the guest whose browser holds the secret from checkout. Anyone else gets a 404. */
export default async function ConfirmationPage({ params }: Props) {
  const { locale, orderNo } = await params;
  if (!isLocale(locale) || !isOrderNo(orderNo)) notFound();
  setRequestLocale(locale);

  const user = await getCurrentUser();
  const last = parseLastOrder((await cookies()).get(LAST_ORDER_COOKIE)?.value);
  let order = user ? await getOrderView(orderNo, { kind: "user", userId: user.id }, locale) : null;
  if (!order && last?.orderNo === orderNo) order = await getOrderView(orderNo, { kind: "token", token: last.token }, locale);
  if (!order) notFound();

  const [t, contact] = await Promise.all([getTranslations("order"), getContactInfo(locale)]);
  const wallet = order.payment !== null && order.payment.method !== "cod";
  const e164 = contact.phone ? toE164(contact.phone) : null;
  const whatsapp = contact.whatsapp ? whatsappUrl(contact.whatsapp) : null;
  const link = "inline-flex min-h-11 items-center rounded-control border border-primary bg-white px-5 font-medium text-primary transition-colors hover:bg-soft";

  return (
    <div className="sf-container max-w-3xl pb-16 pt-8">
      <p className="text-sm font-medium text-primary">{t("confirmedTitle")}</p>
      <h1 className="mt-1 text-[28px] font-semibold leading-10 tracking-tight text-heading lg:text-[36px]">{t("orderNumber", { number: order.orderNo })}</h1>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-[15px]"><StatusBadge status={order.status} /> {t("placedHint")}</p>
      <p className="mt-4 rounded-card border border-line bg-soft p-4 text-[15px] text-heading">
        {wallet ? t("nextWallet") : t("nextCod", { total: formatTaka(order.totalMinor, locale) })}
      </p>

      <div className="mt-6 grid gap-5">
        <div className="sf-surface p-5 sm:p-6"><OrderSummary items={order.items.map((i) => ({ key: i.sku, name: i.name, label: i.label, quantity: i.quantity, lineTotalMinor: i.lineTotalMinor }))}
          totals={{ subtotalMinor: order.subtotalMinor, totalMinor: order.totalMinor, remainingForFreeMinor: null }}
          deliveryMinor={order.deliveryMinor} discountMinor={order.discountMinor} /></div>
        <div className="sf-surface p-5 sm:p-6"><OrderInfo order={order} /></div>
        <section className="sf-surface p-5 sm:p-6">
          <h2 className="mb-1 text-lg font-semibold text-heading">{t("helpTitle")}</h2>
          <p className="text-[15px]">{t("helpText")}</p>
          <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
            {contact.phone && e164 ? <a href={`tel:${e164}`} className="inline-flex min-h-11 items-center text-primary underline">{formatPhone(contact.phone, locale)}</a> : null}
            {whatsapp ? <a href={whatsapp} className="inline-flex min-h-11 items-center text-primary underline" rel="noopener">{t("whatsapp")}</a> : null}
          </p>
        </section>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className={link}>{t("continueShopping")}</Link>
        {user ? <Link href="/account/orders" className={link}>{t("myOrders")}</Link> : null}
      </div>
    </div>
  );
}
