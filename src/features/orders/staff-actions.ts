"use server";

import { isUuid } from "@/features/cart/cookie";
import { requireStaff } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { isOrderStatus, isPaymentStatus } from "./status";

/** `detail` is the raw database message; admin screens map it to a precise reason (features/admin/errors.ts). */
export type StaffResult = { ok: true } | { ok: false; error: "invalid" | "transition" | "generic"; detail?: string };

/** Payment states a staff member may set. Unpaid and pending belong to the checkout flow. */
const SETTLED = ["paid", "failed", "refunded"] as const;

/**
 * Moves an order to a new status. The admin screens (Phase 6) call this. The
 * database rejects invalid jumps and moves stock with the status, and the
 * history table records who did it, so this only checks that the caller is staff.
 */
export async function changeOrderStatusAction(orderId: string, next: string): Promise<StaffResult> {
  await requireStaff();
  if (!isUuid(orderId) || !isOrderStatus(next)) return { ok: false, error: "invalid" };
  const supabase = await createClient();
  const { error } = await supabase.from("orders").update({ status: next }).eq("id", orderId);
  if (error) return { ok: false, error: error.message.includes("ERR_ORDER_TRANSITION") ? "transition" : "generic", detail: error.message };
  return { ok: true };
}

/** Marks a wallet payment as verified (paid), failed or refunded. The database stamps who and when. */
export async function setPaymentStatusAction(paymentId: string, next: string): Promise<StaffResult> {
  await requireStaff();
  if (!isUuid(paymentId) || !isPaymentStatus(next) || !(SETTLED as readonly string[]).includes(next)) {
    return { ok: false, error: "invalid" };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("payments").update({ status: next }).eq("id", paymentId);
  return error ? { ok: false, error: "generic", detail: error.message } : { ok: true };
}
