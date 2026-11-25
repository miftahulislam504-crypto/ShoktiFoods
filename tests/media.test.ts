import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { mediaPublicUrl, toMediaImage } from "@/lib/media";
import { readImageInfo } from "../scripts/lib/image-size";

test("mediaPublicUrl builds a Supabase Storage public URL", () => {
  assert.equal(
    mediaPublicUrl("https://abc.supabase.co/", "media", "categories/honey.1a2b3c4d.jpg"),
    "https://abc.supabase.co/storage/v1/object/public/media/categories/honey.1a2b3c4d.jpg",
  );
});

test("mediaPublicUrl encodes unsafe characters per path segment", () => {
  assert.equal(
    mediaPublicUrl("http://127.0.0.1:54321", "media", "a b/c#d.jpg"),
    "http://127.0.0.1:54321/storage/v1/object/public/media/a%20b/c%23d.jpg",
  );
});

test("toMediaImage uses alt text of the current language only", () => {
  const row = { bucket: "media", path: "x.jpg", width: 10, height: 5, alt_bn: "মধু", alt_en: "" };
  assert.equal(toMediaImage(row, "https://a.co", "bn").alt, "মধু");
  assert.equal(toMediaImage(row, "https://a.co", "en").alt, "");
});

test("readImageInfo reads the supplied category photos and logo", () => {
  const dir = "supabase/seed-assets";
  const expected: Record<string, [number, number]> = {
    "categories/honey.jpg": [773, 379],
    "categories/ghee.jpg": [343, 344],
    "categories/jaggery.jpg": [343, 344],
    "categories/nuts-dry-foods.jpg": [368, 369],
    "categories/others.jpg": [367, 368],
    "brand/shoktifoods-logo-transparent.png": [1817, 926],
  };
  for (const [file, [width, height]] of Object.entries(expected)) {
    const info = readImageInfo(readFileSync(`${dir}/${file}`));
    assert.deepEqual([info.width, info.height], [width, height], file);
  }
});

test("readImageInfo rejects non-image data", () => {
  assert.throws(() => readImageInfo(Buffer.from("not an image at all, just text")));
});
