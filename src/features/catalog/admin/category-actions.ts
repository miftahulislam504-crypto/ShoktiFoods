"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mapAdminError } from "@/features/admin/errors";
import { nullEmpty, readFields, str } from "@/features/admin/form";
import { staffContext } from "@/features/admin/guard";
import { withNotice } from "@/features/admin/paths";
import { moveItem } from "@/features/admin/reorder";
import { failed, saved } from "@/features/admin/result";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { isUuid } from "@/features/cart/cookie";
import { saveImage } from "@/features/media/save";
import { refreshPublicContent } from "@/lib/cache";
import { isPublishStatus } from "./queries";
import { CATEGORY_FIELDS, CATEGORY_OPTIONAL, categorySchema, newCategorySchema } from "./category-schema";

/** Creates a draft category at the end of the list and opens it. */
export async function createCategoryAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const parsed = newCategorySchema.safeParse(readFields(fd, ["slug", "name_bn", "name_en"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const { data: last } = await supabase.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
  const { data, error } = await supabase.from("categories").insert({ ...parsed.data, status: "draft", sort_order: (last?.sort_order ?? 0) + 1 }).select("id").single();
  if (error || !data) return failed(error ? mapAdminError(error) : "generic");
  redirect(`/admin/categories/${data.id}?saved=1`);
}

/** Saves names, texts, SEO and the label position. A changed slug gets an automatic redirect from the old address. */
export async function updateCategoryAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  if (!isUuid(id)) return failed("invalid");
  const parsed = categorySchema.safeParse(readFields(fd, CATEGORY_FIELDS));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const { data: current } = await supabase.from("categories").select("id").eq("id", id).maybeSingle();
  if (!current) return failed("notFound");

  const row = nullEmpty(parsed.data, CATEGORY_OPTIONAL);
  const boxFields = [row.label_left_pct, row.label_top_pct, row.label_height_pct].filter((v) => v !== null).length;
  if (boxFields !== 0 && boxFields !== 3) return failed("invalid", { label_left_pct: "labelAllOrNone" });
  const { error } = await supabase.from("categories").update({
    ...row,
    label_left_pct: row.label_left_pct === null ? null : Number(row.label_left_pct),
    label_top_pct: row.label_top_pct === null ? null : Number(row.label_top_pct),
    label_height_pct: row.label_height_pct === null ? null : Number(row.label_height_pct),
  }).eq("id", id);
  if (error) return failed(mapAdminError(error));
  refreshPublicContent();
  return saved();
}

/** Publish, draft or archive. A category with published products stays published: hiding it would hide those products. */
export async function setCategoryStatusAction(fd: FormData): Promise<void> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  const status = str(fd, "status");
  const back = `/admin/categories/${id}`;
  if (!isUuid(id) || !isPublishStatus(status)) redirect(withNotice("/admin/categories", { error: "invalid" }));
  if (status !== "published") {
    const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("category_id", id).eq("status", "published");
    if (count) redirect(withNotice(back, { error: "categoryHasProducts" }));
  }
  const { error } = await supabase.from("categories").update({ status }).eq("id", id);
  refreshPublicContent();
  redirect(withNotice(back, error ? { error: mapAdminError(error) } : { saved: true }));
}

export async function moveCategoryAction(fd: FormData): Promise<void> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  if (!isUuid(id)) redirect(withNotice("/admin/categories", { error: "invalid" }));
  const { data } = await supabase.from("categories").select("id, sort_order").order("sort_order").order("created_at");
  const rows = (data ?? []) as { id: string; sort_order: number }[];
  for (const change of moveItem(rows.map((r) => r.id), id, str(fd, "direction") === "up" ? "up" : "down")) {
    if (rows.find((r) => r.id === change.id)?.sort_order !== change.sort_order) {
      await supabase.from("categories").update({ sort_order: change.sort_order }).eq("id", change.id);
    }
  }
  refreshPublicContent();
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

/**
 * Replaces the category photo. The old photos had the category name printed on
 * them and the store covers it with a label box; a new photo has no printed
 * name, so the label box is cleared.
 */
export async function setCategoryImageAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await staffContext();
  const id = str(fd, "id");
  if (!isUuid(id)) return failed("invalid");
  const { data: category } = await supabase.from("categories").select("name_bn, name_en").eq("id", id).maybeSingle();
  if (!category) return failed("notFound");
  const image = await saveImage(fd.get("file"), "categories", { bn: str(fd, "alt_bn") || category.name_bn, en: str(fd, "alt_en") || category.name_en }, user.id);
  if (!image.ok) return failed(image.error);
  const { error } = await supabase.from("categories").update({ image_id: image.mediaId, label_left_pct: null, label_top_pct: null, label_height_pct: null }).eq("id", id);
  if (error) return failed(mapAdminError(error));
  refreshPublicContent();
  revalidatePath(`/admin/categories/${id}`);
  return saved();
}
