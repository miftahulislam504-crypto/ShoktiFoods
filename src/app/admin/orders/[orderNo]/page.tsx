import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderPayment, OrderTotals } from "@/components/admin/OrderParts";
import { OrderStatusActions } from "@/components/admin/OrderActions";
import { Notice, Panel, PageHeader, smallButton, Tag, tableClass, tdClass, thClass, TableWrap } from "@/components/admin/ui";
import { adminT } from "@/features/admin/lang";
import { isOrderNo } from "@/features/orders/confirmation-cookie";
import { getAdminOrder } from "@/features/orders/admin-queries";
import { formatDateTime, formatNumber, formatTaka } from "@/lib/format";
import { formatPhone } from "@/lib/contact";

type Props = { params: Promise<{ orderNo: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function AdminOrderPage({ params, searchParams }: Props) {
  const { orderNo } = await params;
  if (!isOrderNo(orderNo)) notFound();
  const sp = await searchParams;
  const { t, locale } = await adminT("admin.orders");
  const { t: tOrder } = await adminT("order");
  const order = await getAdminOrder(orderNo, locale);
  if (!order) notFound();
  const v = order.view;
  const place = [v.address, v.area, v.district].filter(Boolean).join(", ");

  return (
    <>
      <PageHeader title={`${t("order")} ${v.orderNo}`}>
        <Tag tone={v.status === "cancelled" || v.status === "returned" ? "warn" : "good"}>{tOrder(`status.${v.status}`)}</Tag>
        <Link className={smallButton} href={`/admin/orders/${v.orderNo}/print`}>{t("print")}</Link>
        <Link className={smallButton} href="/admin/orders">{t("backToList")}</Link>
      </PageHeader>
      <Notice saved={sp.saved} error={sp.error} />
      <p className="mb-5 text-sm text-muted">{t("placedAt", { date: formatDateTime(v.createdAt, locale) })}</p>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          <Panel title={t("items")}>
            <TableWrap>
              <table className={tableClass}>
                <thead><tr><th className={thClass}>{t("item")}</th><th className={thClass}>{t("qty")}</th><th className={thClass}>{t("lineTotal")}</th></tr></thead>
                <tbody>
                  {v.items.map((i) => (
                    <tr key={i.sku}>
                      <td className={tdClass}>{i.name}<span className="block text-sm text-muted">{i.label} &middot; {i.sku}</span></td>
                      <td className={tdClass}>{formatNumber(i.quantity, locale)} &times; {formatTaka(i.unitPriceMinor, locale)}</td>
                      <td className={tdClass}>{formatTaka(i.lineTotalMinor, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
            <OrderTotals order={v} locale={locale} />
          </Panel>

          <Panel title={t("history")}>
            <ol className="space-y-3 border-l border-line pl-4">
              {order.history.map((h, i) => (
                <li key={`${h.to}-${i}`} className="text-[15px]">
                  <span className="font-medium text-heading">{tOrder(`status.${h.to}`)}</span>
                  <span className="block text-sm text-muted">{formatDateTime(h.at, locale)} &middot; {h.actor ?? t("system")}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title={t("status")}><OrderStatusActions order={order} /></Panel>
          <OrderPayment order={order} locale={locale} />
          <Panel title={t("customer")}>
            <p className="font-medium text-heading">{v.customerName}</p>
            <p><a className="text-primary" href={`tel:${v.customerPhone}`}>{formatPhone(v.customerPhone, locale)}</a></p>
            {order.email ? <p className="break-all">{order.email}</p> : null}
            <p className="mt-2">{place}</p>
            {v.note ? <p className="mt-2 text-sm text-muted">{t("note")}: {v.note}</p> : null}
            <Link className="mt-3 inline-block text-sm text-primary underline-offset-2 hover:underline" href={`/admin/orders?q=${v.customerPhone}`}>{t("otherOrders")}</Link>
          </Panel>
        </div>
      </div>
    </>
  );
}
