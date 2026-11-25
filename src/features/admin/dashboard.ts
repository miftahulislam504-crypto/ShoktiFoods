import "server-only";
import { createClient } from "@/lib/supabase/server";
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
}

/** Everything the dashboard shows, read as the signed-in staff member (RLS applies). */
export async function loadDashboard(): Promise<Dashboard> {
  const supabase = await createClient();
  const [stats, orders, changes] = await Promise.all([
    supabase.rpc("admin_dashboard_stats"),
    supabase.from("orders").select("order_no, status, customer_name, total_minor, created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("order_status_history").select("from_status, to_status, created_at, order:orders(order_no)").order("id", { ascending: false }).limit(8),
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
  return { stats: parseStats(stats.data), recentOrders, recentChanges };
}
