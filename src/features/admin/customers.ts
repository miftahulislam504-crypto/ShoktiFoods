import "server-only";
import { createClient } from "@/lib/supabase/server";
import { cleanSearch } from "@/features/orders/admin-filters";

export const CUSTOMER_PAGE_SIZE = 25;

export interface CustomerRow {
  phone: string;
  name: string;
  email: string | null;
  orders: number;
  spentMinor: number;
  lastOrderAt: string;
}

/** Customers grouped by phone number (guests have no account), newest order first. */
export async function listCustomers(search: string, page: number): Promise<{ rows: CustomerRow[]; total: number }> {
  const { data, error } = await (await createClient()).rpc("admin_customers", {
    p_search: cleanSearch(search),
    p_limit: CUSTOMER_PAGE_SIZE,
    p_offset: (page - 1) * CUSTOMER_PAGE_SIZE,
  });
  if (error) throw new Error(`Could not load customers: ${error.message}`);
  const raw = (data ?? []) as { phone: string; name: string; email: string | null; orders_count: number; spent_minor: number; last_order_at: string; total_count: number }[];
  return {
    rows: raw.map((c) => ({ phone: c.phone, name: c.name, email: c.email, orders: Number(c.orders_count), spentMinor: Number(c.spent_minor), lastOrderAt: c.last_order_at })),
    total: Number(raw[0]?.total_count ?? 0),
  };
}
