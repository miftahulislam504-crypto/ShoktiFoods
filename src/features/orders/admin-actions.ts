"use server";

import { redirect } from "next/navigation";
import { mapAdminError } from "@/features/admin/errors";
import { str } from "@/features/admin/form";
import { withNotice } from "@/features/admin/paths";
import { isOrderNo } from "./confirmation-cookie";
import { changeOrderStatusAction, setPaymentStatusAction, type StaffResult } from "./staff-actions";

function finish(orderNo: string, result: StaffResult): never {
  const back = isOrderNo(orderNo) ? `/admin/orders/${orderNo}` : "/admin/orders";
  if (result.ok) redirect(withNotice(back, { saved: true }));
  const error = result.error === "invalid" ? "invalid" : result.detail ? mapAdminError({ message: result.detail }) : "generic";
  redirect(withNotice(back, { error }));
}

/** Plain form action: moves one order to its next status. Staff check, transition rules and stock effects live in staff-actions and the database. */
export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  finish(str(formData, "orderNo"), await changeOrderStatusAction(str(formData, "orderId"), str(formData, "status")));
}

/** Plain form action: marks a payment paid, failed or refunded (rules are enforced by the database). */
export async function updatePaymentAction(formData: FormData): Promise<void> {
  finish(str(formData, "orderNo"), await setPaymentStatusAction(str(formData, "paymentId"), str(formData, "status")));
}
