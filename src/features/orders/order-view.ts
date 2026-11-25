import type { Locale } from "@/i18n/locales";
import { pickLocalized } from "@/lib/localized";
import { districtLabel } from "./districts";
import { isOrderStatus, isPaymentMethod, isPaymentStatus, type OrderStatus, type PaymentMethod, type PaymentStatus } from "./status";

type Rec = Record<string, unknown>;

/** Columns read for an order page. Never includes public_token or the customer's email. */
export const ORDER_SELECT =
  "id, order_no, status, customer_name, customer_phone, shipping_district, shipping_area, shipping_address, note, " +
  "subtotal_minor, discount_minor, delivery_minor, total_minor, created_at, " +
  "items:order_items(sku, product_name_bn, product_name_en, variant_label_bn, variant_label_en, unit_price_minor, quantity, line_total_minor), " +
  "payments(method, status, amount_minor, transaction_id, wallet_number), " +
  "history:order_status_history(id, to_status, created_at)";

export interface OrderView {
  orderNo: string;
  status: OrderStatus;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  district: string;
  area: string | null;
  address: string;
  note: string | null;
  items: { sku: string; name: string; label: string; unitPriceMinor: number; quantity: number; lineTotalMinor: number }[];
  subtotalMinor: number;
  discountMinor: number;
  deliveryMinor: number;
  totalMinor: number;
  payment: { method: PaymentMethod; status: PaymentStatus; transactionId: string | null; walletNumber: string | null } | null;
  history: { status: OrderStatus; at: string }[];
}

/** Maps a database row (see ORDER_SELECT) to what the pages show, in the page language. */
export function toOrderView(row: Rec, locale: Locale): OrderView | null {
  const status = row.status;
  if (!isOrderStatus(status)) return null;
  const items = (row.items as Rec[] | undefined) ?? [];
  const payment = ((row.payments as Rec[] | undefined) ?? [])[0];
  const history = [...((row.history as (Rec & { id: number })[] | undefined) ?? [])].sort((a, b) => a.id - b.id);
  return {
    orderNo: String(row.order_no),
    status,
    createdAt: String(row.created_at),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    district: districtLabel(String(row.shipping_district), locale),
    area: (row.shipping_area as string | null) ?? null,
    address: String(row.shipping_address),
    note: (row.note as string | null) ?? null,
    items: items.map((i) => ({
      sku: String(i.sku),
      name: pickLocalized(i, "product_name", locale) ?? String(i.sku),
      label: pickLocalized(i, "variant_label", locale) ?? "",
      unitPriceMinor: Number(i.unit_price_minor),
      quantity: Number(i.quantity),
      lineTotalMinor: Number(i.line_total_minor),
    })),
    subtotalMinor: Number(row.subtotal_minor),
    discountMinor: Number(row.discount_minor),
    deliveryMinor: Number(row.delivery_minor),
    totalMinor: Number(row.total_minor),
    payment:
      payment && isPaymentMethod(payment.method) && isPaymentStatus(payment.status)
        ? {
            method: payment.method,
            status: payment.status,
            transactionId: (payment.transaction_id as string | null) ?? null,
            walletNumber: (payment.wallet_number as string | null) ?? null,
          }
        : null,
    history: history.flatMap((h) => (isOrderStatus(h.to_status) ? [{ status: h.to_status, at: String(h.created_at) }] : [])),
  };
}
