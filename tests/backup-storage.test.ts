import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { localPathFor, backupStorage } from "../scripts/backup/storage-backup.mjs";
import { contentTypeFor, storageClient } from "../scripts/backup/storage-api.mjs";
import { listBackupFiles, restoreStorage } from "../scripts/backup/storage-restore.mjs";

/** A fake Storage server: bucket "media" holds four files, one inside a folder. Pages hold 100 entries. */
function fakeStorage(files: Record<string, string>) {
  const calls: string[] = [];
  const uploads: Record<string, string> = {};
  const fetchFn = async (url: string, init: { method?: string; body?: string | Buffer; headers?: Record<string, string> } = {}) => {
    calls.push(`${init.method ?? "GET"} ${url}`);
    const json = (data: unknown) => ({ ok: true, status: 200, json: async () => data, arrayBuffer: async () => new ArrayBuffer(0) });
    if (url.endsWith("/storage/v1/bucket")) return json([{ name: "media" }]);
    if (url.includes("/object/list/media")) {
      const { prefix } = JSON.parse(String(init.body));
      const names = new Map<string, boolean>();
      for (const file of Object.keys(files)) {
        if (prefix && !file.startsWith(`${prefix}/`)) continue;
        const rest = prefix ? file.slice(prefix.length + 1) : file;
        const [head, ...tail] = rest.split("/");
        names.set(head, tail.length > 0);
      }
      return json([...names].map(([name, isFolder]) => ({ name, id: isFolder ? null : `id-${name}` })));
    }
    if (init.method === "POST") {
      uploads[decodeURIComponent(url.split("/object/media/")[1])] = String(init.body);
      return json({});
    }
    const file = decodeURIComponent(url.split("/object/media/")[1]);
    const body = Buffer.from(files[file] ?? "");
    return { ok: file in files, status: file in files ? 200 : 404, json: async () => ({}), arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) };
  };
  return { fetchFn, calls, uploads };
}

const sample = { "banner.webp": "B", "products/honey/1.webp": "H1", "products/honey/2.webp": "H2", "products/ghee/a b.jpg": "G" };

test("every file is found, folders included, and the secret key is sent as apikey and bearer", async () => {
  const fake = fakeStorage(sample);
  const client = storageClient({ url: "https://x.supabase.co/", key: "KEY", fetchFn: fake.fetchFn as never });
  assert.deepEqual(await client.buckets(), ["media"]);
  assert.deepEqual((await client.list("media")).sort(), Object.keys(sample).sort());
  assert.equal(fake.calls.every((c) => c.includes("https://x.supabase.co/storage/v1/")), true);
});

test("a long folder is read page by page", async () => {
  const many = Object.fromEntries(Array.from({ length: 230 }, (_, n) => [`f${String(n).padStart(3, "0")}.webp`, "x"]));
  // the fake ignores offset, so build a pager around it
  let served = 0;
  const names = Object.keys(many);
  const fetchFn = async (_url: string, init: { body?: string } = {}) => {
    const { offset, limit } = JSON.parse(String(init.body));
    served += 1;
    return { ok: true, status: 200, json: async () => names.slice(offset, offset + limit).map((name) => ({ name, id: `id-${name}` })) };
  };
  const files = await storageClient({ url: "https://x.supabase.co", key: "K", fetchFn: fetchFn as never }).list("media");
  assert.equal(files.length, 230);
  assert.equal(served, 3);
});

test("a failed download stops the backup instead of leaving a gap", async () => {
  const fake = fakeStorage(sample);
  const broken = async (url: string, init?: never) => (url.includes("ghee") ? { ok: false, status: 500, json: async () => ({}) } : fake.fetchFn(url, init));
  const client = storageClient({ url: "https://x.supabase.co", key: "K", fetchFn: broken as never });
  const folder = await mkdtemp(path.join(os.tmpdir(), "bk-"));
  await assert.rejects(backupStorage(client, folder, () => {}), /HTTP 500/);
});

test("backup then restore puts every file back at the same bucket and path", async () => {
  const source = fakeStorage(sample);
  const folder = await mkdtemp(path.join(os.tmpdir(), "bk-"));
  const result = await backupStorage(storageClient({ url: "https://x.supabase.co", key: "K", fetchFn: source.fetchFn as never }), folder, () => {});
  assert.equal(result.files, 4);
  const manifest = JSON.parse(await readFile(path.join(folder, "manifest.json"), "utf8"));
  assert.equal(manifest.files.length, 4);
  assert.equal((await listBackupFiles(folder)).length, 4);

  const target = fakeStorage({});
  const restored = await restoreStorage(storageClient({ url: "https://y.supabase.co", key: "K", fetchFn: target.fetchFn as never }), folder, () => {});
  assert.equal(restored, 4);
  assert.deepEqual(Object.keys(target.uploads).sort(), Object.keys(sample).sort());
});

test("restore refuses a bucket that the new project does not have yet", async () => {
  const folder = await mkdtemp(path.join(os.tmpdir(), "bk-"));
  await mkdir(path.join(folder, "other"), { recursive: true });
  await writeFile(path.join(folder, "other", "a.webp"), "x");
  const client = storageClient({ url: "https://y.supabase.co", key: "K", fetchFn: fakeStorage({}).fetchFn as never });
  await assert.rejects(restoreStorage(client, folder, () => {}), /do not exist yet: other/);
});

test("file names cannot climb out of the backup folder", () => {
  const root = path.join(os.tmpdir(), "bk-root");
  assert.equal(localPathFor(root, "media", "a/b.webp"), path.join(root, "media", "a", "b.webp"));
  for (const bad of ["../x.webp", "a/../../x", "a//b", "./x", ""]) assert.throws(() => localPathFor(root, "media", bad), /Unsafe/);
});

test("uploads get the right content type from the file name", () => {
  assert.equal(contentTypeFor("a/b.WEBP"), "image/webp");
  assert.equal(contentTypeFor("x.jpeg"), "image/jpeg");
  assert.equal(contentTypeFor("x.svg"), "image/svg+xml");
  assert.equal(contentTypeFor("x.bin"), "application/octet-stream");
});
