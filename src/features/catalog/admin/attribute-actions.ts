"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mapAdminError } from "@/features/admin/errors";
import { readFields, str } from "@/features/admin/form";
import { staffContext } from "@/features/admin/guard";
import { withNotice } from "@/features/admin/paths";
import { failed, saved } from "@/features/admin/result";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { isUuid } from "@/features/cart/cookie";
import { ATTRIBUTE_FIELDS, attributeSchema } from "./schemas";

export async function addAttributeAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const productId = str(fd, "product_id");
  if (!isUuid(productId)) return failed("invalid");
  const parsed = attributeSchema.safeParse(readFields(fd, ATTRIBUTE_FIELDS));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const { data: last } = await supabase.from("product_attributes").select("sort_order").eq("product_id", productId).order("sort_order", { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from("product_attributes").insert({ ...parsed.data, product_id: productId, sort_order: (last?.sort_order ?? 0) + 1 });
  if (error) return failed(mapAdminError(error));
  revalidatePath(`/admin/products/${productId}`);
  return saved();
}

export async function updateAttributeAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  if (!isUuid(id)) return failed("invalid");
  const parsed = attributeSchema.safeParse(readFields(fd, ATTRIBUTE_FIELDS));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const { error } = await supabase.from("product_attributes").update(parsed.data).eq("id", id);
  return error ? failed(mapAdminError(error)) : saved();
}

/** Specification rows are not referenced by orders, so deleting one is safe. */
export async function deleteAttributeAction(fd: FormData): Promise<void> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  const productId = str(fd, "product_id");
  if (!isUuid(id) || !isUuid(productId)) redirect(withNotice("/admin/products", { error: "invalid" }));
  const { error } = await supabase.from("product_attributes").delete().eq("id", id).eq("product_id", productId);
  redirect(withNotice(`/admin/products/${productId}`, error ? { error: mapAdminError(error) } : { saved: true }));
}
