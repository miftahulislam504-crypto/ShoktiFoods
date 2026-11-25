"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { isUuid } from "@/features/cart/cookie";
import { isStaffRole } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { mapAdminError } from "./errors";
import { readFields, str } from "./form";
import { ownerContext } from "./guard";
import { withNotice } from "./paths";
import { failed, saved } from "./result";

const addSchema = z.object({
  email: z.string().trim().toLowerCase().max(120, "emailInvalid").regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "emailInvalid"),
  role: z.string().refine(isStaffRole, "invalid"),
});

/**
 * Gives an existing account a staff role. The person must have signed up on the
 * store first. The e-mail lookup uses the service role (the only caller allowed
 * by the database); the role itself is written as the Owner, so the audit trail
 * names the Owner.
 */
export async function addStaffAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await ownerContext();
  const parsed = addSchema.safeParse(readFields(fd, ["email", "role"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));

  const { data: userId, error: lookup } = await createAdminClient().rpc("find_user_id_by_email", { p_email: parsed.data.email });
  if (lookup) return failed("generic");
  if (typeof userId !== "string") return failed("noAccount");

  const { error } = await supabase.from("staff_roles").insert({ user_id: userId, role: parsed.data.role, created_by: user.id });
  if (error) return failed(mapAdminError(error));
  revalidatePath("/admin/staff");
  return saved();
}

export async function changeStaffRoleAction(fd: FormData): Promise<void> {
  const { supabase } = await ownerContext();
  const userId = str(fd, "user_id");
  const role = str(fd, "role");
  if (!isUuid(userId) || !isStaffRole(role)) redirect(withNotice("/admin/staff", { error: "invalid" }));
  const { error } = await supabase.from("staff_roles").update({ role }).eq("user_id", userId);
  redirect(withNotice("/admin/staff", error ? { error: mapAdminError(error) } : { saved: true }));
}

/** Removes staff access. The account stays; the last Owner cannot be removed (database guard). */
export async function removeStaffAction(fd: FormData): Promise<void> {
  const { supabase } = await ownerContext();
  const userId = str(fd, "user_id");
  if (!isUuid(userId)) redirect(withNotice("/admin/staff", { error: "invalid" }));
  const { error } = await supabase.from("staff_roles").delete().eq("user_id", userId);
  redirect(withNotice("/admin/staff", error ? { error: mapAdminError(error) } : { saved: true }));
}
