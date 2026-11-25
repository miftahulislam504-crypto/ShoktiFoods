import "server-only";
import { createClient } from "@/lib/supabase/server";
import { EXPORT_LIMIT, type OrderFilters } from "./admin-filters";
import { applyFilters, paymentJoin } from "./admin-queries";
import { districtLabel } from "./districts";
import type { ExportOrder } from "./export-csv";

type Rec = Record<string, unknown>;

/** Orders for the CSV export: the same filters as the list, up to EXPORT_LIMIT rows. */
export async function exportOrders(f: OrderFilters): Promise<ExportOrder[]> {
  const supabase = await createClient();
  const select =
    "order_no, status, customer_name, customer_phone, shipping_district, shipping_area, shipping_address, subtotal_minor, discount_minor, delivery_minor, total_minor, created_at, " +
    `items:order_items(sku, quantity, product_name_en, variant_label_en), ${paymentJoin(f)}(method, status, transaction_id)`;
  const { data, error } = await applyFilters(supabase.from("orders").select(select), f)
    .order("created_at", { ascending: false })
    .range(0, EXPORT_LIMIT - 1);
  if (error) throw new Error(`Could not export orders: ${error.message}`);

  return ((data ?? []) as unknown as Rec[]).map((o) => {
    const payment = ((o.payments as Rec[] | undefined) ?? [])[0] ?? {};
    const items = ((o.items as Rec[] | undefined) ?? [])
      .map((i) => `${i.sku} ${i.product_name_en} ${i.variant_label_en} x${i.quantity}`)
      .join("; ");
    return {
      orderNo: String(o.order_no),
      createdAt: String(o.created_at),
      status: String(o.status),
      paymentMethod: String(payment.method ?? ""),
      paymentStatus: String(payment.status ?? ""),
      transactionId: (payment.transaction_id as string | null) ?? null,
      name: String(o.customer_name),
      phone: String(o.customer_phone),
      district: districtLabel(String(o.shipping_district), "en"),
      area: (o.shipping_area as string | null) ?? null,
      address: String(o.shipping_address),
      items,
      subtotalMinor: Number(o.subtotal_minor),
      discountMinor: Number(o.discount_minor),
      deliveryMinor: Number(o.delivery_minor),
      totalMinor: Number(o.total_minor),
    };
  });
}
