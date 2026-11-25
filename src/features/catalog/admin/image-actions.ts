"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mapAdminError } from "@/features/admin/errors";
import { str } from "@/features/admin/form";
import { staffContext } from "@/features/admin/guard";
import { withNotice } from "@/features/admin/paths";
import { moveItem } from "@/features/admin/reorder";
import { failed, saved } from "@/features/admin/result";
import type { FormState } from "@/features/auth/state";
import { isUuid } from "@/features/cart/cookie";
import { saveImage } from "@/features/media/save";

/** Uploads an image and adds it at the end of the product's gallery. Empty alt text falls back to the product name. */
export async function addProductImageAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await staffContext();
  const productId = str(fd, "product_id");
  if (!isUuid(productId)) return failed("invalid");
  const { data: product } = await supabase.from("products").select("name_bn, name_en").eq("id", productId).maybeSingle();
  if (!product) return failed("notFound");

  const image = await saveImage(fd.get("file"), "products", {
    bn: str(fd, "alt_bn") || product.name_bn,
    en: str(fd, "alt_en") || product.name_en,
  }, user.id);
  if (!image.ok) return failed(image.error);

  const { data: last } = await supabase.from("product_images").select("sort_order").eq("product_id", productId).order("sort_order", { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from("product_images").insert({ product_id: productId, media_id: image.mediaId, sort_order: (last?.sort_order ?? 0) + 1 });
  if (error) return failed(mapAdminError(error));
  revalidatePath(`/admin/products/${productId}`);
  return saved();
}

/** Edits the alt text of one image. Alt text is what screen readers and search engines read. */
export async function updateImageAltAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const mediaId = str(fd, "media_id");
  if (!isUuid(mediaId)) return failed("invalid");
  const { error } = await supabase.from("media_assets").update({ alt_bn: str(fd, "alt_bn").slice(0, 200), alt_en: str(fd, "alt_en").slice(0, 200) }).eq("id", mediaId);
  return error ? failed(mapAdminError(error)) : saved();
}

/** Takes an image out of the gallery. The file stays in Storage (other rows may still use it). */
export async function removeProductImageAction(fd: FormData): Promise<void> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  const productId = str(fd, "product_id");
  if (!isUuid(id) || !isUuid(productId)) redirect(withNotice("/admin/products", { error: "invalid" }));
  const { error } = await supabase.from("product_images").delete().eq("id", id).eq("product_id", productId);
  redirect(withNotice(`/admin/products/${productId}`, error ? { error: mapAdminError(error) } : { saved: true }));
}

/** Moves an image one place up or down; the first image is the one shown on cards. */
export async function moveProductImageAction(fd: FormData): Promise<void> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  const productId = str(fd, "product_id");
  const direction = str(fd, "direction") === "up" ? "up" : "down";
  if (!isUuid(id) || !isUuid(productId)) redirect(withNotice("/admin/products", { error: "invalid" }));

  const { data } = await supabase.from("product_images").select("id, sort_order").eq("product_id", productId).order("sort_order");
  const rows = (data ?? []) as { id: string; sort_order: number }[];
  const changes = moveItem(rows.map((r) => r.id), id, direction);
  for (const change of changes) {
    if (rows.find((r) => r.id === change.id)?.sort_order !== change.sort_order) {
      await supabase.from("product_images").update({ sort_order: change.sort_order }).eq("id", change.id);
    }
  }
  redirect(withNotice(`/admin/products/${productId}`, { saved: true }));
}
