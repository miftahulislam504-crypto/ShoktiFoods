import { useLocale, useTranslations } from "next-intl";
import type { OrderView } from "@/features/orders/order-view";
import type { Locale } from "@/i18n/locales";
import { formatPhone } from "@/lib/contact";
import { formatDateTime } from "@/lib/format";

/**
 * Delivery address, payment status and the dated status history of one order.
 * `hideDelivery` leaves the address block out (the track-order page).
 */
export function OrderInfo({ order, hideDelivery = false }: { order: OrderView; hideDelivery?: boolean }) {
  const t = useTranslations("order");
  const locale = useLocale() as Locale;
  const payment = order.payment;
  const paymentKey = payment ? (payment.method === "cod" && payment.status === "unpaid" ? "codUnpaid" : payment.status) : null;
  const place = [order.address, order.area, order.district].filter(Boolean).join(", ");

  return (
    <div className="space-y-6">
      {hideDelivery ? null : (
        <section>
          <h2 className="mb-1 text-lg font-semibold text-heading">{t("deliveryTo")}</h2>
          <p className="text-[15px] text-heading">{order.customerName} &middot; {formatPhone(order.customerPhone, locale)}</p>
          <p className="text-[15px]">{place}</p>
          {order.note ? <p className="mt-1 text-sm text-muted">{t("noteLabel")}: {order.note}</p> : null}
        </section>
      )}

      {payment && paymentKey ? (
        <section>
          <h2 className="mb-1 text-lg font-semibold text-heading">{t("paymentTitle")}</h2>
          <p className="text-[15px] text-heading">{t(`method.${payment.method}`)}</p>
          <p className="text-[15px]">{t(`paymentStatus.${paymentKey}`)}</p>
          {payment.transactionId ? <p className="text-sm text-muted">{t("transactionId")}: {payment.transactionId}</p> : null}
        </section>
      ) : null}

      <section>
        <h2 className="mb-2 text-lg font-semibold text-heading">{t("historyTitle")}</h2>
        <ol className="space-y-2 border-l border-line pl-4">
          {order.history.map((h, i) => (
            <li key={`${h.status}-${i}`} className="relative text-[15px]">
              <span aria-hidden="true" className="absolute -left-[21px] top-2 h-2.5 w-2.5 rounded-full bg-primary" />
              <span className="font-medium text-heading">{t(`status.${h.status}`)}</span>
              <span className="block text-sm text-muted">{formatDateTime(h.at, locale)}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
