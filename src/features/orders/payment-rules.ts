import type { OrderStatus, PaymentMethod, PaymentStatus } from "./status";

// Payment status moves. These mirror public.guard_payment_status in the
// database (tests/payment-rules.test.ts compares the two); the database
// enforces them for every update, so this file only decides which buttons the
// admin screens offer.
export const PAYMENT_TRANSITIONS: Record<PaymentStatus, readonly PaymentStatus[]> = {
  unpaid: ["paid", "failed"],
  pending_verification: ["paid", "failed"],
  paid: ["refunded"],
  failed: [],
  refunded: [],
};

const CLOSED: readonly OrderStatus[] = ["cancelled", "returned"];

/**
 * Payment states staff may set now, given the payment and its order.
 * - refunded only after the order is cancelled or returned
 * - paid never on a cancelled or returned order
 * - cash on delivery is paid only once the parcel is shipped or delivered
 */
export function allowedPaymentMoves(method: PaymentMethod, from: PaymentStatus, order: OrderStatus): PaymentStatus[] {
  const closed = CLOSED.includes(order);
  return PAYMENT_TRANSITIONS[from].filter((to) => {
    if (to === "refunded") return closed;
    if (to === "paid") return !closed && (method !== "cod" || order === "shipped" || order === "delivered");
    return true;
  });
}
