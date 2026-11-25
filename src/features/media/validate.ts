import { readImageInfo, type ImageInfo } from "@/lib/image-info";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // under the 4.5 MB request limit of Vercel Functions
export const MIN_SIDE = 100;
export const MAX_SIDE = 8000;

export type ImageCheck = { ok: true; info: ImageInfo; ext: "jpg" | "png" | "webp" } | { ok: false; error: "imageMissing" | "imageSize" | "imageType" | "imageDimensions" };

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

/** Checks an upload by its bytes: real type (PNG, JPEG or WebP), size and dimensions. The file name and the browser's content type are ignored. */
export function validateImageBytes(buf: Buffer): ImageCheck {
  if (buf.length === 0) return { ok: false, error: "imageMissing" };
  if (buf.length > MAX_UPLOAD_BYTES) return { ok: false, error: "imageSize" };
  const info = readImageInfo(buf);
  if (!info) return { ok: false, error: "imageType" };
  if (Math.min(info.width, info.height) < MIN_SIDE || Math.max(info.width, info.height) > MAX_SIDE) {
    return { ok: false, error: "imageDimensions" };
  }
  return { ok: true, info, ext: EXT[info.mime] };
}
