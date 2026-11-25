"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fromDhakaInput } from "@/features/admin/datetime";
import { mapAdminError } from "@/features/admin/errors";
import { readFields, str } from "@/features/admin/form";
import { staffContext } from "@/features/admin/guard";
import { failed, saved } from "@/features/admin/result";
import { fieldErrorsFrom, type FormState } from "@/features/auth/state";
import { isUuid } from "@/features/cart/cookie";
import { saveImage } from "@/features/media/save";
import { BANNER_FIELDS, bannerSchema } from "./schemas";

/** Validates the banner form. Dates are typed in Dhaka time; the end must be after the start. */
function readBanner(fd: FormData) {
  const parsed = bannerSchema.safeParse(readFields(fd, BANNER_FIELDS));
  if (!parsed.success) return { ok: false, state: failed("invalid", fieldErrorsFrom(parsed.error)) } as const;
  const d = parsed.data;
  const starts = d.starts_at ? fromDhakaInput(d.starts_at) : null;
  const ends = d.ends_at ? fromDhakaInput(d.ends_at) : null;
  if ((d.starts_at && !starts) || (d.ends_at && !ends)) return { ok: false, state: failed("invalid", { starts_at: "dateInvalid" }) } as const;
  if (starts && ends && ends <= starts) return { ok: false, state: failed("invalid", { ends_at: "endBeforeStart" }) } as const;
  return {
    ok: true,
    row: {
      placement: d.placement, title_bn: d.title_bn || null, title_en: d.title_en || null, link_url: d.link_url || null,
      sort_order: Number(d.sort_order), status: d.status, starts_at: starts, ends_at: ends,
    },
    title: d.title_en || d.title_bn,
  } as const;
}

/** A banner needs a picture, so the file is uploaded together with the form. */
export async function createBannerAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await staffContext();
  const read = readBanner(fd);
  if (!read.ok) return read.state;
  const image = await saveImage(fd.get("file"), "banners", { bn: str(fd, "alt_bn") || read.title, en: str(fd, "alt_en") || read.title }, user.id);
  if (!image.ok) return failed(image.error);
  const { data, error } = await supabase.from("banners").insert({ ...read.row, media_id: image.mediaId }).select("id").single();
  if (error || !data) return failed(error ? mapAdminError(error) : "generic");
  revalidatePath("/", "layout");
  redirect(`/admin/banners/${data.id}?saved=1`);
}

/** Saves a banner; a new file, when chosen, replaces the picture. */
export async function updateBannerAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const { supabase, user } = await staffContext();
  const id = str(fd, "id");
  if (!isUuid(id)) return failed("invalid");
  const read = readBanner(fd);
  if (!read.ok) return read.state;

  let mediaId: string | undefined;
  const file = fd.get("file");
  if (file instanceof File && file.size > 0) {
    const image = await saveImage(file, "banners", { bn: str(fd, "alt_bn") || read.title, en: str(fd, "alt_en") || read.title }, user.id);
    if (!image.ok) return failed(image.error);
    mediaId = image.mediaId;
  }
  const { error } = await supabase.from("banners").update({ ...read.row, ...(mediaId ? { media_id: mediaId } : {}) }).eq("id", id);
  if (error) return failed(mapAdminError(error));
  revalidatePath("/", "layout");
  return saved();
}
