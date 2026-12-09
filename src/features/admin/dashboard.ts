import "server-only";
import { createClient } from "@/lib/supabase/server";
import { dailySales, dhakaDay, topProducts, type DayTotal, type TopProduct } from "./dashboard-charts";
import { parseStats, type DashboardStats } from "./dashboard-stats";
import { isOrderStatus, type OrderStatus } from "@/features/orders/status";

export interface RecentOrder {
  orderNo: string;
  status: OrderStatus;
  customerName: string;
  totalMinor: number;
  createdAt: string;
}

export interface RecentChange {
  orderNo: string;
  from: OrderStatus | null;
  to: OrderStatus;
  at: string;
}

export interface Dashboard {
  stats: DashboardStats;
  recentOrders: RecentOrder[];
  recentChanges: RecentChange[];
  daily: DayTotal[]; // the last 14 days, oldest first
  top: TopProduct[]; // best sellers of the last 30 days
}

const DAY_MS = 86_400_000;

/** Everything the dashboard shows, read as the signed-in staff member (RLS applies). */
export async function loadDashboard(): Promise<Dashboard> {
  const supabase = await createClient();
  // A little extra on both windows: the day edges are in Bangladesh time, the filter is in UTC. The helpers trim exactly.
  const since14 = new Date(Date.now() - 16 * DAY_MS).toISOString();
  const since30 = new Date(Date.now() - 31 * DAY_MS).toISOString();
  const [stats, orders, changes, sales, items] = await Promise.all([
    supabase.rpc("admin_dashboard_stats"),
    supabase.from("orders").select("order_no, status, customer_name, total_minor, created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("order_status_history").select("from_status, to_status, created_at, order:orders(order_no)").order("id", { ascending: false }).limit(8),
    supabase.from("orders").select("status, total_minor, created_at").gte("created_at", since14).limit(2000),
    supabase.from("order_items")
      .select("product_name_en, product_name_bn, quantity, line_total_minor, order:orders!inner(status, created_at)")
      .gte("order.created_at", since30).not("order.status", "in", "(cancelled,returned)").limit(3000),
  ]);
  if (stats.error) throw new Error(`Could not load dashboard: ${stats.error.message}`);

  const recentOrders = ((orders.data ?? []) as { order_no: string; status: string; customer_name: string; total_minor: number; created_at: string }[]).flatMap((o) =>
    isOrderStatus(o.status)
      ? [{ orderNo: o.order_no, status: o.status, customerName: o.customer_name, totalMinor: Number(o.total_minor), createdAt: o.created_at }]
      : [],
  );
  const recentChanges = ((changes.data ?? []) as unknown as { from_status: string | null; to_status: string; created_at: string; order: { order_no: string } | null }[]).flatMap((c) =>
    isOrderStatus(c.to_status) && c.order
      ? [{ orderNo: c.order.order_no, from: isOrderStatus(c.from_status) ? c.from_status : null, to: c.to_status, at: c.created_at }]
      : [],
  );
  // The chart and the top list are extras: if they fail to load, the rest of the dashboard still opens.
  const salesRows = ((sales.data ?? []) as unknown as { status: string; total_minor: number; created_at: string }[])
    .map((r) => ({ status: r.status, totalMinor: Number(r.total_minor), createdAt: r.created_at }));
  const itemRows = ((items.data ?? []) as unknown as { product_name_en: string; product_name_bn: string; quantity: number; line_total_minor: number }[])
    .map((r) => ({ nameEn: r.product_name_en, nameBn: r.product_name_bn, quantity: Number(r.quantity), lineTotalMinor: Number(r.line_total_minor) }));
  return {
    stats: parseStats(stats.data),
    recentOrders,
    recentChanges,
    daily: dailySales(salesRows, dhakaDay(new Date())),
    top: topProducts(itemRows),
  };
}
