import "server-only";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { validateImageBytes } from "./validate";

export type SavedImage = { ok: true; mediaId: string } | { ok: false; error: string };

/**
 * Stores one uploaded image in the "media" bucket and records it in
 * media_assets. Runs as the signed-in staff member, so the storage and table
 * policies apply. Files are never deleted here: other rows may still use them.
 */
export async function saveImage(
  file: FormDataEntryValue | null,
  folder: "products" | "categories" | "banners" | "brand",
  alt: { bn: string; en: string },
  userId: string,
): Promise<SavedImage> {
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "imageMissing" };
  const buf = Buffer.from(await file.arrayBuffer());
  const check = validateImageBytes(buf);
  if (!check.ok) return check;

  const supabase = await createClient();
  const path = `${folder}/${randomUUID()}.${check.ext}`;
  const upload = await supabase.storage.from("media").upload(path, buf, {
    contentType: check.info.mime,
    cacheControl: "31536000",
    upsert: false,
  });
  if (upload.error) return { ok: false, error: "uploadFailed" };

  const { data, error } = await supabase
    .from("media_assets")
    .insert({
      bucket: "media",
      path,
      mime_type: check.info.mime,
      width: check.info.width,
      height: check.info.height,
      size_bytes: buf.length,
      alt_bn: alt.bn.slice(0, 200),
      alt_en: alt.en.slice(0, 200),
      created_by: userId,
    })
    .select("id")
    .single();
  if (error || !data) {
    await supabase.storage.from("media").remove([path]);
    return { ok: false, error: "uploadFailed" };
  }
  return { ok: true, mediaId: data.id as string };
}
