import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { MAX_UPLOAD_BYTES, validateImageBytes } from "@/features/media/validate";
import { readImageInfo } from "@/lib/image-info";

function png(w: number, h: number): Buffer {
  const b = Buffer.alloc(64);
  b.writeUInt32BE(0x89504e47, 0);
  b.writeUInt32BE(w, 16);
  b.writeUInt32BE(h, 20);
  return b;
}
function jpeg(w: number, h: number): Buffer {
  const b = Buffer.alloc(40);
  b.set([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08], 0);
  b.writeUInt16BE(h, 7);
  b.writeUInt16BE(w, 9);
  return b;
}
function webp(kind: "VP8 " | "VP8L" | "VP8X", w: number, h: number): Buffer {
  const b = Buffer.alloc(40);
  b.write("RIFF", 0, "ascii");
  b.write("WEBP", 8, "ascii");
  b.write(kind, 12, "ascii");
  if (kind === "VP8 ") {
    b.writeUInt16LE(w, 26);
    b.writeUInt16LE(h, 28);
  } else if (kind === "VP8L") {
    b[20] = 0x2f;
    b.writeUInt32LE((w - 1) | ((h - 1) << 14), 21);
  } else {
    b.writeUIntLE(w - 1, 24, 3);
    b.writeUIntLE(h - 1, 27, 3);
  }
  return b;
}

test("reads the size of PNG, JPEG and all three WebP kinds from their bytes", () => {
  assert.deepEqual(readImageInfo(png(800, 600)), { width: 800, height: 600, mime: "image/png" });
  assert.deepEqual(readImageInfo(jpeg(1200, 900)), { width: 1200, height: 900, mime: "image/jpeg" });
  for (const kind of ["VP8 ", "VP8L", "VP8X"] as const) {
    assert.deepEqual(readImageInfo(webp(kind, 640, 480)), { width: 640, height: 480, mime: "image/webp" }, kind);
  }
});

test("returns null for anything else, including truncated files", () => {
  assert.equal(readImageInfo(Buffer.from("GIF89a....................")), null);
  assert.equal(readImageInfo(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>")), null);
  assert.equal(readImageInfo(Buffer.alloc(0)), null);
  assert.equal(readImageInfo(Buffer.from([0xff, 0xd8])), null);
});

test("upload validation accepts a normal image and names the right extension", () => {
  const ok = validateImageBytes(webp("VP8X", 1000, 1000));
  assert.ok(ok.ok && ok.ext === "webp");
  const j = validateImageBytes(jpeg(500, 400));
  assert.ok(j.ok && j.ext === "jpg");
});

test("upload validation rejects empty, oversized, wrong-type and odd-sized files", () => {
  assert.deepEqual(validateImageBytes(Buffer.alloc(0)), { ok: false, error: "imageMissing" });
  assert.deepEqual(validateImageBytes(Buffer.alloc(MAX_UPLOAD_BYTES + 1)), { ok: false, error: "imageSize" });
  assert.deepEqual(validateImageBytes(Buffer.from("not an image at all, just text")), { ok: false, error: "imageType" });
  assert.deepEqual(validateImageBytes(png(50, 800)), { ok: false, error: "imageDimensions" });
  assert.deepEqual(validateImageBytes(png(9000, 900)), { ok: false, error: "imageDimensions" });
});

test("a renamed script is not accepted as an image", () => {
  assert.deepEqual(validateImageBytes(Buffer.from("<?php echo 1; ?>".padEnd(200, " "))), { ok: false, error: "imageType" });
});

test("a real PNG file from the project is read correctly", () => {
  const check = validateImageBytes(readFileSync("public/icons/icon-512.png"));
  assert.ok(check.ok && check.info.width === 512 && check.info.height === 512 && check.ext === "png");
});
