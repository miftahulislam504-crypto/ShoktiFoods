import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/PrintButton";
import { OrderTotals } from "@/components/admin/OrderParts";
import { adminT } from "@/features/admin/lang";
import { getAdminOrder } from "@/features/orders/admin-queries";
import { isOrderNo } from "@/features/orders/confirmation-cookie";
import { formatPhone } from "@/lib/contact";
import { formatDateTime, formatNumber, formatTaka } from "@/lib/format";

/** Packing slip: what to put in the parcel and where it goes. The admin header and menu are hidden when printing. */
export default async function PrintOrderPage({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  if (!isOrderNo(orderNo)) notFound();
  const { t, locale } = await adminT("admin.orders");
  const { t: tOrder } = await adminT("order");
  const order = await getAdminOrder(orderNo, locale);
  if (!order) notFound();
  const v = order.view;
  const place = [v.address, v.area, v.district].filter(Boolean).join(", ");
  const payment = v.payment;

  return (
    <article className="mx-auto max-w-[720px]">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-heading">ShoktiFoods &middot; {v.orderNo}</h1>
        <PrintButton label={t("printNow")} />
      </div>
      <p className="mb-4 text-sm">{formatDateTime(v.createdAt, locale)}</p>
      <section className="mb-5">
        <h2 className="font-semibold text-heading">{t("deliverTo")}</h2>
        <p>{v.customerName} &middot; {formatPhone(v.customerPhone, locale)}</p>
        <p>{place}</p>
        {v.note ? <p className="text-sm">{t("note")}: {v.note}</p> : null}
      </section>
      <table className="mb-4 w-full text-left text-[15px]">
        <thead><tr className="border-b border-heading"><th className="py-1">{t("item")}</th><th className="py-1">{t("qty")}</th><th className="py-1 text-right">{t("lineTotal")}</th></tr></thead>
        <tbody>
          {v.items.map((i) => (
            <tr key={i.sku} className="border-b border-line">
              <td className="py-1.5">{i.name} <span className="text-sm">({i.label}, {i.sku})</span></td>
              <td className="py-1.5">{formatNumber(i.quantity, locale)}</td>
              <td className="py-1.5 text-right">{formatTaka(i.lineTotalMinor, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <OrderTotals order={v} locale={locale} />
      {payment ? <p className="mt-4 text-[15px]">{tOrder(`method.${payment.method}`)} &middot; {tOrder(`paymentStatus.${payment.method === "cod" && payment.status === "unpaid" ? "codUnpaid" : payment.status}`)}</p> : null}
    </article>
  );
}
