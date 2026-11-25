import type { Locale } from "@/i18n/locales";
import { pickLocalized } from "./localized";

export interface MediaRow {
  bucket: string;
  path: string;
  width: number | null;
  height: number | null;
  alt_bn: string;
  alt_en: string;
}

export interface MediaImage {
  src: string;
  width: number | null;
  height: number | null;
  alt: string;
}

/** Public URL of a file in Supabase Storage. Images never live in source code. */
export function mediaPublicUrl(supabaseUrl: string, bucket: string, path: string): string {
  const base = supabaseUrl.replace(/\/+$/, "");
  const safePath = path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${bucket}/${safePath}`;
}

export function toMediaImage(row: MediaRow, supabaseUrl: string, locale: Locale): MediaImage {
  return {
    src: mediaPublicUrl(supabaseUrl, row.bucket, row.path),
    width: row.width,
    height: row.height,
    alt: pickLocalized(row as unknown as Record<string, unknown>, "alt", locale) ?? "",
  };
}
