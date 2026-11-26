// Pure rules for "Track order": reading what the customer typed, and cutting an
// order down to what a stranger holding the order number and phone may see.
import { toLatinDigits } from "@/lib/format";
import { isOrderNo } from "./confirmation-cookie";
import type { OrderView } from "./order-view";
import { normalizePhone } from "./schemas";

/** "sf-1001", "SF 1001", "১০০১" or "SF১০০১" all become "SF-1001"; anything else is null. */
export function normalizeOrderNo(input: string): string | null {
  const compact = toLatinDigits(input).replace(/[\s\-_]/g, "").toUpperCase();
  const digits = compact.startsWith("SF") ? compact.slice(2) : compact;
  const value = `SF-${digits}`;
  return /^\d+$/.test(digits) && isOrderNo(value) ? value : null;
}

export interface TrackInput {
  orderNo: string;
  phone: string;
}

export type ParsedTrackInput =
  | { ok: true; orderNo: string; phone: string }
  | { ok: false; fieldErrors: Record<string, string> };

/** Error values are trackOrder.errors.* translation keys. */
export function parseTrackInput(input: TrackInput): ParsedTrackInput {
  const orderNo = normalizeOrderNo(input.orderNo);
  const phone = normalizePhone(input.phone);
  if (orderNo && phone) return { ok: true, orderNo, phone };
  return {
    ok: false,
    fieldErrors: { ...(orderNo ? {} : { orderNo: "orderNoInvalid" }), ...(phone ? {} : { phone: "phoneInvalid" }) },
  };
}

export type TrackState =
  | { ok: true; order: OrderView }
  | { ok: false; error?: string; fieldErrors?: Record<string, string>; values: TrackInput }
  | null;

/**
 * Order number plus phone is weaker proof than a signed-in account, so the
 * result carries no name, phone, address, note, district or transaction ID.
 * Status, items, totals and the payment state are enough to answer "where is it?".
 */
export function toTrackingView(view: OrderView): OrderView {
  return {
    ...view,
    customerName: "",
    customerPhone: "",
    district: "",
    area: null,
    address: "",
    note: null,
    payment: view.payment ? { ...view.payment, transactionId: null, walletNumber: null } : null,
  };
}

/** True when the phone typed matches the phone on the order, whatever the format (+88, dashes, Bengali digits). */
export function phoneMatches(typed: string, stored: string): boolean {
  const a = normalizePhone(typed);
  return a !== null && a === normalizePhone(stored);
}
