import "server-only";
import { getMailEnv, getPublicEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildOrderEmail, type EmailOrder } from "./order-email";
import { districtLabel } from "./districts";

type Rec = Record<string, unknown>;

const SELECT =
  "order_no, created_at, customer_name, customer_phone, customer_email, shipping_district, shipping_area, shipping_address, note, " +
  "subtotal_minor, discount_minor, delivery_minor, total_minor, " +
  "items:order_items(sku, product_name_en, variant_label_en, quantity, line_total_minor), " +
  "payments(method, status, transaction_id, wallet_number)";

/** Where the e-mail goes: ORDER_EMAIL_TO, otherwise the shop e-mail from the contact settings. */
async function recipient(db: ReturnType<typeof createAdminClient>, configured: string | null): Promise<string | null> {
  if (configured) return configured;
  const { data } = await db.from("site_settings").select("value").eq("key", "contact").maybeSingle();
  const email = (data?.value as { email?: unknown } | null)?.email;
  return typeof email === "string" && email.includes("@") ? email : null;
}

/**
 * Tells the owner about a new order by e-mail. Never throws: a mail problem must
 * not affect the customer's order, so failures are only logged. Does nothing
 * until RESEND_API_KEY and ORDER_EMAIL_FROM are set.
 */
export async function notifyOwnerOfOrder(orderNo: string): Promise<void> {
  try {
    const mail = getMailEnv();
    if (!mail) return;
    const db = createAdminClient();
    const to = await recipient(db, mail.to);
    if (!to) return;
    const { data } = await db.from("orders").select(SELECT).eq("order_no", orderNo).maybeSingle();
    const o = data as unknown as Rec | null;
    if (!o) return;

    const payment = ((o.payments as Rec[] | undefined) ?? [])[0] ?? {};
    const order: EmailOrder = {
      orderNo: String(o.order_no),
      createdAt: String(o.created_at),
      customerName: String(o.customer_name),
      phone: String(o.customer_phone),
      email: (o.customer_email as string | null) ?? null,
      place: [o.shipping_address, o.shipping_area, districtLabel(String(o.shipping_district), "en")].filter(Boolean).join(", "),
      note: (o.note as string | null) ?? null,
      items: ((o.items as Rec[] | undefined) ?? []).map((i) => ({
        name: String(i.product_name_en), label: String(i.variant_label_en), sku: String(i.sku),
        quantity: Number(i.quantity), lineTotalMinor: Number(i.line_total_minor),
      })),
      subtotalMinor: Number(o.subtotal_minor),
      discountMinor: Number(o.discount_minor),
      deliveryMinor: Number(o.delivery_minor),
      totalMinor: Number(o.total_minor),
      method: String(payment.method ?? ""),
      paymentStatus: String(payment.status ?? ""),
      transactionId: (payment.transaction_id as string | null) ?? null,
      walletNumber: (payment.wallet_number as string | null) ?? null,
    };
    const adminUrl = `${getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "")}/admin/orders/${order.orderNo}`;
    const { subject, text } = buildOrderEmail(order, adminUrl);

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${mail.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: mail.from, to: [to], subject, text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error("Order e-mail was rejected", { status: response.status });
  } catch (error) {
    console.error("Order e-mail failed", error instanceof Error ? error.message : "unknown error");
  }
}
