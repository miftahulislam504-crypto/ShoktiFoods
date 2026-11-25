// Turns an error from create_order (or a staff update) into a checkout.errors.* key.
// The database raises ERR_* messages; a reused transaction ID is a unique violation.
interface DbError {
  code?: string | null;
  message?: string | null;
  details?: string | null;
}

export type OrderErrorKey = "outOfStock" | "unavailable" | "emptyCart" | "duplicateTransaction" | "paymentUnavailable" | "generic";

export function mapOrderError(error: DbError): { key: OrderErrorKey; variantId: string | null } {
  const message = error.message ?? "";
  const variantId = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.exec(error.details ?? "")?.[0] ?? null;
  if (message.includes("ERR_OUT_OF_STOCK")) return { key: "outOfStock", variantId };
  if (message.includes("ERR_UNAVAILABLE")) return { key: "unavailable", variantId };
  if (message.includes("ERR_EMPTY_CART")) return { key: "emptyCart", variantId: null };
  if (message.includes("ERR_PAYMENT_UNAVAILABLE")) return { key: "paymentUnavailable", variantId: null };
  if (error.code === "23505" && message.includes("payments_trx_unique_idx")) {
    return { key: "duplicateTransaction", variantId: null };
  }
  return { key: "generic", variantId: null };
}
