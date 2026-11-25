"use server";

import { revalidatePath } from "next/cache";
import { mapAdminError } from "@/features/admin/errors";
import { int, readFields, str } from "@/features/admin/form";
import { staffContext } from "@/features/admin/guard";
import { failed, saved } from "@/features/admin/result";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { isUuid } from "@/features/cart/cookie";
import { stockSchema } from "./schemas";

/** Adds or removes stock through adjust_inventory: the database locks the row, refuses to go below the reserved quantity and logs who and why. */
export async function adjustStockAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const parsed = stockSchema.safeParse(readFields(fd, ["variant_id", "delta", "reason", "note"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const { error } = await supabase.rpc("adjust_inventory", {
    p_variant: parsed.data.variant_id,
    p_delta: Number(parsed.data.delta),
    p_reason: parsed.data.reason,
    p_note: parsed.data.note || null,
  });
  if (error) return failed(mapAdminError(error));
  revalidatePath("/admin/inventory");
  return saved();
}

export async function setThresholdAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const variantId = str(fd, "variant_id");
  const threshold = int(fd, "threshold");
  if (!isUuid(variantId) || threshold === null || threshold < 0) return failed("invalid", { threshold: "thresholdInvalid" });
  const { error } = await supabase.rpc("set_low_stock_threshold", { p_variant: variantId, p_threshold: threshold });
  if (error) return failed(mapAdminError(error));
  revalidatePath("/admin/inventory");
  return saved();
}
