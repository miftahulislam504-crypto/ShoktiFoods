import "server-only";
import type { Locale } from "@/i18n/locales";
import { createClient } from "@/lib/supabase/server";
import { dayAfter, dhakaDayStart, ORDER_PAGE_SIZE, type OrderFilters } from "./admin-filters";
import { toOrderView, type OrderView } from "./order-view";
import { isOrderStatus, isPaymentMethod, isPaymentStatus, type OrderStatus, type PaymentMethod, type PaymentStatus } from "./status";

type Rec = Record<string, unknown>;

export interface AdminOrderRow {
  orderNo: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  totalMinor: number;
  createdAt: string;
  method: PaymentMethod | null;
  paymentStatus: PaymentStatus | null;
}

/** The few filter methods used below. Not generic on purpose: Supabase's query builder types are so deep that a recursive constraint makes TypeScript give up. */
interface Filterable {
  eq(column: string, value: string): Filterable;
  gte(column: string, value: string): Filterable;
  lt(column: string, value: string): Filterable;
  or(filters: string): Filterable;
}

/** Applies the screen's filters to an orders query. Search text was cleaned by cleanSearch. */
export function applyFilters<Q>(query: Q, f: OrderFilters): Q {
  let q = query as unknown as Filterable;
  if (f.status) q = q.eq("status", f.status);
  if (f.payment) q = q.eq("payments.status", f.payment);
  if (f.method) q = q.eq("payments.method", f.method);
  if (f.from) q = q.gte("created_at", dhakaDayStart(f.from));
  if (f.to) q = q.lt("created_at", dhakaDayStart(dayAfter(f.to)));
  if (f.q) q = q.or(`order_no.ilike.%${f.q}%,customer_name.ilike.%${f.q}%,customer_phone.ilike.%${f.q}%`);
  return q as unknown as Q;
}

export const paymentJoin = (f: OrderFilters) => (f.payment || f.method ? "payments!inner" : "payments");

export async function listOrders(f: OrderFilters): Promise<{ rows: AdminOrderRow[]; total: number }> {
  const supabase = await createClient();
  const select = `order_no, status, customer_name, customer_phone, total_minor, created_at, ${paymentJoin(f)}(method, status)`;
  const from = (f.page - 1) * ORDER_PAGE_SIZE;
  const { data, count, error } = await applyFilters(supabase.from("orders").select(select, { count: "exact" }), f)
    .order("created_at", { ascending: false })
    .range(from, from + ORDER_PAGE_SIZE - 1);
  if (error) throw new Error(`Could not load orders: ${error.message}`);

  const rows = ((data ?? []) as unknown as Rec[]).flatMap((o) => {
    if (!isOrderStatus(o.status)) return [];
    const payment = ((o.payments as Rec[] | undefined) ?? [])[0];
    return [{
      orderNo: String(o.order_no),
      status: o.status,
      customerName: String(o.customer_name),
      customerPhone: String(o.customer_phone),
      totalMinor: Number(o.total_minor),
      createdAt: String(o.created_at),
      method: isPaymentMethod(payment?.method) ? payment.method : null,
      paymentStatus: isPaymentStatus(payment?.status) ? payment.status : null,
    }];
  });
  return { rows, total: count ?? rows.length };
}

const ADMIN_SELECT =
  "id, order_no, status, customer_name, customer_phone, customer_email, shipping_district, shipping_area, shipping_address, note, " +
  "subtotal_minor, discount_minor, delivery_minor, total_minor, created_at, " +
  "items:order_items(sku, product_name_bn, product_name_en, variant_label_bn, variant_label_en, unit_price_minor, quantity, line_total_minor), " +
  "payments(id, method, status, amount_minor, transaction_id, wallet_number, verified_at), " +
  "history:order_status_history(id, from_status, to_status, created_at, changed_by)";

export interface AdminOrder {
  id: string;
  email: string | null;
  paymentId: string | null;
  verifiedAt: string | null;
  view: OrderView;
  history: { from: OrderStatus | null; to: OrderStatus; at: string; actor: string | null }[];
}

/** One order with everything staff need. `actor` is the staff member's name, or null for the system or the customer. */
export async function getAdminOrder(orderNo: string, locale: Locale): Promise<AdminOrder | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("orders").select(ADMIN_SELECT).eq("order_no", orderNo).maybeSingle();
  if (error) throw new Error(`Could not load order: ${error.message}`);
  const row = data as unknown as Rec | null;
  const view = row ? toOrderView(row, locale) : null;
  if (!row || !view) return null;

  const raw = [...((row.history as (Rec & { id: number })[] | undefined) ?? [])].sort((a, b) => a.id - b.id);
  const ids = [...new Set(raw.flatMap((h) => (typeof h.changed_by === "string" ? [h.changed_by] : [])))];
  const names = new Map<string, string>();
  if (ids.length > 0) {
    const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", ids);
    for (const p of (profiles ?? []) as { id: string; full_name: string | null }[]) names.set(p.id, p.full_name ?? p.id.slice(0, 8));
  }
  const payment = ((row.payments as Rec[] | undefined) ?? [])[0];
  return {
    id: String(row.id),
    email: (row.customer_email as string | null) ?? null,
    paymentId: typeof payment?.id === "string" ? payment.id : null,
    verifiedAt: typeof payment?.verified_at === "string" ? payment.verified_at : null,
    view,
    history: raw.flatMap((h) =>
      isOrderStatus(h.to_status)
        ? [{ from: isOrderStatus(h.from_status) ? h.from_status : null, to: h.to_status, at: String(h.created_at), actor: typeof h.changed_by === "string" ? (names.get(h.changed_by) ?? h.changed_by.slice(0, 8)) : null }]
        : [],
    ),
  };
}
