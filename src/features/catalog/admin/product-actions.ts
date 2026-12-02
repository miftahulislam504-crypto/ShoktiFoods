"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mapAdminError } from "@/features/admin/errors";
import { bool, nullEmpty, readFields, str } from "@/features/admin/form";
import { withNotice } from "@/features/admin/paths";
import { staffContext } from "@/features/admin/guard";
import { failed, saved } from "@/features/admin/result";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { isUuid } from "@/features/cart/cookie";
import { isPublishStatus } from "./queries";
import { newProductSchema, OPTIONAL_TEXT, productSchema, PRODUCT_FIELDS } from "./schemas";

const optionalKeys = [...OPTIONAL_TEXT.flatMap((n) => [`${n}_bn`, `${n}_en`]), "search_keywords"];

/** Creates a draft product (slug, category, names) and opens it for the rest of the details. */
export async function createProductAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const parsed = newProductSchema.safeParse(readFields(fd, ["slug", "category_id", "name_bn", "name_en"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const { data, error } = await supabase.from("products").insert({ ...parsed.data, status: "draft" }).select("id").single();
  if (error || !data) return failed(error ? mapAdminError(error) : "generic");
  redirect(`/admin/products/${data.id}?saved=1`);
}

/** Saves the product details. Changing the slug is allowed: the database records a permanent redirect from the old address. */
export async function updateProductAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  if (!isUuid(id)) return failed("invalid");
  const parsed = productSchema.safeParse(readFields(fd, PRODUCT_FIELDS));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));

  const { data: current } = await supabase.from("products").select("id").eq("id", id).maybeSingle();
  if (!current) return failed("notFound");

  const row = nullEmpty(parsed.data, optionalKeys);
  const { error } = await supabase
    .from("products")
    .update({ ...row, sort_order: Number(row.sort_order), is_featured: bool(fd, "is_featured") })
    .eq("id", id);
  if (error) return failed(mapAdminError(error));
  revalidatePath("/admin/products");
  return saved();
}

/** Publish, move back to draft, or archive. Publishing needs at least one active variant. Products are never deleted. */
export async function setProductStatusAction(fd: FormData): Promise<void> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  const status = str(fd, "status");
  const back = `/admin/products/${id}`;
  if (!isUuid(id) || !isPublishStatus(status)) redirect(withNotice("/admin/products", { error: "invalid" }));

  if (status === "published") {
    const { count } = await supabase.from("product_variants").select("id", { count: "exact", head: true }).eq("product_id", id).eq("is_active", true);
    if (!count) redirect(withNotice(back, { error: "needVariant" }));
  }
  const { error } = await supabase.from("products").update({ status }).eq("id", id);
  if (error) redirect(withNotice(back, { error: mapAdminError(error) }));
  redirect(withNotice(back, { saved: true }));
}
