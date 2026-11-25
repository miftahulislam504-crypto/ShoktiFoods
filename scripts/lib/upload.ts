import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { ScriptClient } from "./admin-client";
import { readImageInfo } from "./image-size";

export interface UploadInput {
  file: string; // absolute path of the source file
  folder: string; // folder inside the bucket, for example "categories"
  name: string; // base name without extension
  altBn: string;
  altEn: string;
}

const BUCKET = "media";

/**
 * Uploads one image to Storage and records it in media_assets. The stored path
 * contains a short content hash, so replacing an image creates a new path and
 * long browser caching stays safe. Running it twice with the same file changes nothing.
 * Returns the media_assets id.
 */
export async function uploadImage(db: ScriptClient, input: UploadInput): Promise<string> {
  const data = readFileSync(input.file);
  const info = readImageInfo(data);
  const hash = createHash("sha1").update(data).digest("hex").slice(0, 8);
  const ext = info.mime === "image/png" ? "png" : "jpg";
  const path = `${input.folder}/${input.name}.${hash}.${ext}`;

  const { error: uploadError } = await db.storage
    .from(BUCKET)
    .upload(path, data, { contentType: info.mime, upsert: true, cacheControl: "31536000" });
  if (uploadError) throw new Error(`Upload failed for ${path}: ${uploadError.message}`);

  const { data: row, error } = await db
    .from("media_assets")
    .upsert(
      {
        bucket: BUCKET, path, mime_type: info.mime, width: info.width, height: info.height,
        size_bytes: data.length, alt_bn: input.altBn, alt_en: input.altEn,
      },
      { onConflict: "bucket,path" },
    )
    .select("id")
    .single();
  if (error || !row) throw new Error(`media_assets upsert failed for ${path}: ${error?.message}`);
  return row.id as string;
}
