"use server";

import { redirect } from "next/navigation";
import { mapAdminError } from "@/features/admin/errors";
import { str } from "@/features/admin/form";
import { staffContext } from "@/features/admin/guard";
import { safeAdminPath, withNotice } from "@/features/admin/paths";
import { isUuid } from "@/features/cart/cookie";

const STATUSES = ["pending", "approved", "rejected"];

/**
 * Approve, reject or move a review back to pending. Staff can change only the
 * status (a column grant), never the rating or the text. Only approved reviews
 * are public; the audit trail records every change.
 */
export async function setReviewStatusAction(fd: FormData): Promise<void> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  const status = str(fd, "status");
  const back = safeAdminPath(str(fd, "back") || "/admin/reviews");
  if (!isUuid(id) || !STATUSES.includes(status)) redirect(withNotice(back, { error: "invalid" }));
  const { error } = await supabase.from("reviews").update({ status }).eq("id", id);
  redirect(withNotice(back, error ? { error: mapAdminError(error) } : { saved: true }));
}
