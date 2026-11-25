import { Panel } from "@/components/admin/ui";
import { PaymentActions } from "@/components/admin/OrderActions";
import { adminT } from "@/features/admin/lang";
import type { AdminOrder } from "@/features/orders/admin-queries";
import type { OrderView } from "@/features/orders/order-view";
import type { Locale } from "@/i18n/locales";
import { formatDateTime, formatTaka } from "@/lib/format";

/** Subtotal, discount (only when there is one), delivery and total of an order. */
export async function OrderTotals({ order, locale }: { order: OrderView; locale: Locale }) {
  const { t } = await adminT("admin.orders");
  const rows: [string, number][] = [[t("subtotal"), order.subtotalMinor]];
  if (order.discountMinor > 0) rows.push([t("discount"), -order.discountMinor]);
  rows.push([t("delivery"), order.deliveryMinor]);
  return (
    <dl className="mt-3 space-y-1 text-[15px]">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between"><dt>{label}</dt><dd>{formatTaka(value, locale)}</dd></div>
      ))}
      <div className="flex justify-between border-t border-line pt-2 text-lg font-semibold text-heading">
        <dt>{t("total")}</dt><dd>{formatTaka(order.totalMinor, locale)}</dd>
      </div>
    </dl>
  );
}

/** Payment method and state, the customer's transaction ID, and the buttons that settle it. */
export async function OrderPayment({ order, locale }: { order: AdminOrder; locale: Locale }) {
  const { t } = await adminT("admin.orders");
  const { t: tOrder } = await adminT("order");
  const p = order.view.payment;
  if (!p) return null;
  const statusKey = p.method === "cod" && p.status === "unpaid" ? "codUnpaid" : p.status;
  return (
    <Panel title={t("payment")}>
      <p className="font-medium text-heading">{tOrder(`method.${p.method}`)}</p>
      <p>{tOrder(`paymentStatus.${statusKey}`)}</p>
      {p.transactionId ? <p className="mt-1 break-all text-sm">{t("transactionId")}: <strong className="text-heading">{p.transactionId}</strong></p> : null}
      {p.walletNumber ? <p className="text-sm text-muted">{t("paidTo", { number: p.walletNumber })}</p> : null}
      {order.verifiedAt ? <p className="text-sm text-muted">{t("settledAt", { date: formatDateTime(order.verifiedAt, locale) })}</p> : null}
      <PaymentActions order={order} />
    </Panel>
  );
}
