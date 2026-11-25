// Turns database errors into admin.errors.* keys. Messages from the SQL
// functions start with ERR_ (see the migrations); constraint names tell which
// unique value was reused.
export interface DbError {
  code?: string;
  message: string;
}

export function mapAdminError(error: DbError): string {
  const m = error.message;
  if (m.includes("ERR_LAST_OWNER")) return "lastOwner";
  if (m.includes("ERR_BELOW_RESERVED")) return "belowReserved";
  if (m.includes("ERR_ORDER_TRANSITION") || m.includes("ERR_PAYMENT_TRANSITION")) return "transition";
  if (m.includes("ERR_REFUND_RULE")) return "refundRule";
  if (m.includes("ERR_PAYMENT_ORDER_CLOSED")) return "paymentOrderClosed";
  if (m.includes("ERR_COD_NOT_SHIPPED")) return "codNotShipped";
  if (m.includes("ERR_INVALID_INPUT")) return "invalid";
  if (m.includes("ERR_NOT_STAFF") || error.code === "42501") return "forbidden";
  if (error.code === "23505") {
    if (m.includes("sku")) return "skuTaken";
    if (m.includes("slug")) return "slugTaken";
    if (m.includes("staff_roles")) return "alreadyStaff";
    return "duplicate";
  }
  if (error.code === "23503") return "inUse";
  return "generic";
}
