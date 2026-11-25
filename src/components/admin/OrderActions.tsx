import { adminT } from "@/features/admin/lang";
import type { AdminOrder } from "@/features/orders/admin-queries";
import { updateOrderStatusAction, updatePaymentAction } from "@/features/orders/admin-actions";
import { allowedPaymentMoves } from "@/features/orders/payment-rules";
import { nextStatuses } from "@/features/orders/status";
import { dangerButton, smallButton } from "./ui";

const summary = `${dangerButton} cursor-pointer list-none`;

/** Buttons for the next order statuses. Cancelling asks for a second click and says what happens to stock. */
export async function OrderStatusActions({ order }: { order: AdminOrder }) {
  const { t } = await adminT("admin.orders");
  const { t: tOrder } = await adminT("order");
  const next = nextStatuses(order.view.status);
  if (next.length === 0) return <p className="text-sm text-muted">{t("finalStatus")}</p>;

  const hidden = (status: string) => (
    <>
      <input type="hidden" name="orderId" value={order.id} />
      <input type="hidden" name="orderNo" value={order.view.orderNo} />
      <input type="hidden" name="status" value={status} />
    </>
  );
  const cancelNote = order.view.status === "shipped" ? t("cancelShippedNote") : t("cancelNote");

  return (
    <div className="flex flex-wrap items-start gap-2">
      {next.map((status) =>
        status === "cancelled" ? (
          <details key={status}>
            <summary className={summary}>{t("cancelOrder")}</summary>
            <form action={updateOrderStatusAction} className="mt-2 max-w-xs space-y-2 rounded-control border border-error p-3">
              {hidden(status)}
              <p className="text-sm">{cancelNote}</p>
              <button type="submit" className={dangerButton}>{t("confirmCancel")}</button>
            </form>
          </details>
        ) : (
          <form key={status} action={updateOrderStatusAction}>
            {hidden(status)}
            <button type="submit" className={smallButton}>{t("moveTo", { status: tOrder(`status.${status}`) })}</button>
          </form>
        ),
      )}
    </div>
  );
}

/** Mark paid / failed / refunded, limited to the moves the database allows for this payment and order. */
export async function PaymentActions({ order }: { order: AdminOrder }) {
  const { t } = await adminT("admin.orders");
  const payment = order.view.payment;
  if (!payment || !order.paymentId) return null;
  const moves = allowedPaymentMoves(payment.method, payment.status, order.view.status);
  if (moves.length === 0) return null;

  const label = (to: string) =>
    to === "paid" ? (payment.method === "cod" ? t("cashReceived") : t("verifyPayment")) : to === "failed" ? t("markFailed") : t("recordRefund");

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {moves.map((to) => (
        <form key={to} action={updatePaymentAction}>
          <input type="hidden" name="paymentId" value={order.paymentId ?? ""} />
          <input type="hidden" name="orderNo" value={order.view.orderNo} />
          <input type="hidden" name="status" value={to} />
          <button type="submit" className={to === "paid" ? smallButton : dangerButton}>{label(to)}</button>
        </form>
      ))}
    </div>
  );
}
