"use server";

import { redirect } from "next/navigation";
import { mapAdminError } from "@/features/admin/errors";
import { nullEmpty, readFields, str } from "@/features/admin/form";
import { staffContext } from "@/features/admin/guard";
import { withNotice } from "@/features/admin/paths";
import { failed, saved } from "@/features/admin/result";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { isUuid } from "@/features/cart/cookie";
import { isPublishStatus } from "@/features/catalog/admin/queries";
import { refreshPublicContent } from "@/lib/cache";
import { newPageSchema, PAGE_FIELDS, pageSchema } from "./schemas";

export async function createPageAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const parsed = newPageSchema.safeParse(readFields(fd, ["slug", "title_bn", "title_en"]));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const { data, error } = await supabase.from("pages").insert({ ...parsed.data, status: "draft" }).select("id").single();
  if (error || !data) return failed(error ? mapAdminError(error) : "generic");
  redirect(`/admin/pages/${data.id}?saved=1`);
}

/** Saves a page. A changed slug gets an automatic redirect from the old address. */
export async function updatePageAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  if (!isUuid(id)) return failed("invalid");
  const parsed = pageSchema.safeParse(readFields(fd, PAGE_FIELDS));
  if (!parsed.success) return failed("invalid", fieldErrorsFrom(parsed.error));
  const { data: current } = await supabase.from("pages").select("id").eq("id", id).maybeSingle();
  if (!current) return failed("notFound");
  const { error } = await supabase.from("pages").update(nullEmpty(parsed.data, ["seo_description_bn", "seo_description_en"])).eq("id", id);
  if (error) return failed(mapAdminError(error));
  refreshPublicContent();
  return saved();
}

export async function setPageStatusAction(fd: FormData): Promise<void> {
  const { supabase } = await staffContext();
  const id = str(fd, "id");
  const status = str(fd, "status");
  if (!isUuid(id) || !isPublishStatus(status)) redirect(withNotice("/admin/pages", { error: "invalid" }));
  const { error } = await supabase.from("pages").update({ status }).eq("id", id);
  refreshPublicContent();
  redirect(withNotice(`/admin/pages/${id}`, error ? { error: mapAdminError(error) } : { saved: true }));
}
