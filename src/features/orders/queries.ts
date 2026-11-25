import "server-only";
import type { Locale } from "@/i18n/locales";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { ORDER_SELECT, toOrderView, type OrderView } from "./order-view";
import type { OrderStatus } from "./status";

export interface OrderListItem {
  orderNo: string;
  status: OrderStatus;
  createdAt: string;
  totalMinor: number;
  itemCount: number;
}

/**
 * The signed-in customer's own orders, newest first. The user id filter is
 * explicit because staff accounts can read every order through RLS; this list
 * must still show only their own purchases.
 */
export async function listMyOrders(userId: string): Promise<OrderListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("order_no, status, created_at, total_minor, items:order_items(quantity)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(`Could not load orders: ${error.message}`);
  return ((data ?? []) as { order_no: string; status: OrderStatus; created_at: string; total_minor: number; items: { quantity: number }[] }[]).map((o) => ({
    orderNo: o.order_no,
    status: o.status,
    createdAt: o.created_at,
    totalMinor: Number(o.total_minor),
    itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
  }));
}

export type OrderAccess = { kind: "user"; userId: string } | { kind: "token"; token: string };

/**
 * One order, only for someone allowed to see it: its signed-in owner (row level
 * security plus an explicit user id filter), or a guest holding the secret token
 * from the cookie set when the order was placed. Anyone else gets null.
 */
export async function getOrderView(orderNo: string, access: OrderAccess, locale: Locale): Promise<OrderView | null> {
  const query =
    access.kind === "user"
      ? (await createClient()).from("orders").select(ORDER_SELECT).eq("order_no", orderNo).eq("user_id", access.userId)
      : createAdminClient().from("orders").select(ORDER_SELECT).eq("order_no", orderNo).eq("public_token", access.token);
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error(`Could not load order: ${error.message}`);
  return data ? toOrderView(data as unknown as Record<string, unknown>, locale) : null;
}
