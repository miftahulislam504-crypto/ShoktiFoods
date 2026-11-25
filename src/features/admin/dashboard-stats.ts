// Shape of public.admin_dashboard_stats(). Pure, so it is unit tested.
export interface DashboardStats {
  totalOrders: number;
  todayOrders: number;
  pendingOrders: number;
  toShipOrders: number;
  salesTodayMinor: number;
  sales7dMinor: number;
  sales30dMinor: number;
  salesTotalMinor: number;
  lowStock: number;
  unverifiedPayments: number;
  pendingReviews: number;
}

const num = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

/** Anything missing or malformed counts as 0, so a half-empty result never breaks the page. */
export function parseStats(raw: unknown): DashboardStats {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    totalOrders: num(r.total_orders),
    todayOrders: num(r.today_orders),
    pendingOrders: num(r.pending_orders),
    toShipOrders: num(r.to_ship_orders),
    salesTodayMinor: num(r.sales_today_minor),
    sales7dMinor: num(r.sales_7d_minor),
    sales30dMinor: num(r.sales_30d_minor),
    salesTotalMinor: num(r.sales_total_minor),
    lowStock: num(r.low_stock),
    unverifiedPayments: num(r.unverified_payments),
    pendingReviews: num(r.pending_reviews),
  };
}
