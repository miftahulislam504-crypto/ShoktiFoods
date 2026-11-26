import "server-only";
import type { Locale } from "@/i18n/locales";
import { createAdminClient } from "@/lib/supabase/admin";
import { ORDER_SELECT, toOrderView, type OrderView } from "./order-view";
import { phoneMatches, toTrackingView } from "./track-view";

/**
 * Finds one order by its number and checks the phone number. A wrong number
 * and a wrong phone give the same answer (null), so nobody can learn which
 * order numbers exist. Uses the service role because the visitor has no login;
 * the phone check and the rate limit are what protect the order.
 */
export async function findOrderForTracking(orderNo: string, phone: string, locale: Locale): Promise<OrderView | null> {
  const { data, error } = await createAdminClient().from("orders").select(ORDER_SELECT).eq("order_no", orderNo).maybeSingle();
  if (error) throw new Error(`Could not look up the order: ${error.message}`);
  if (!data) return null;
  const row = data as unknown as Record<string, unknown>;
  if (!phoneMatches(phone, String(row.customer_phone))) return null;
  const view = toOrderView(row, locale);
  return view ? toTrackingView(view) : null;
}
