// Small Supabase Storage client for backups: list, download, upload.
// No dependencies (Node 20+ has fetch). `fetchFn` can be swapped in tests.
import { extname } from "node:path";

const PAGE = 100;

const CONTENT_TYPES = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".avif": "image/avif", ".gif": "image/gif", ".svg": "image/svg+xml", ".pdf": "application/pdf",
};

export const contentTypeFor = (file) => CONTENT_TYPES[extname(file).toLowerCase()] ?? "application/octet-stream";

const encodePath = (file) => file.split("/").map(encodeURIComponent).join("/");

export function storageClient({ url, key, fetchFn = fetch }) {
  const base = `${url.replace(/\/+$/, "")}/storage/v1`;
  const auth = { apikey: key, Authorization: `Bearer ${key}` };

  async function ok(res, what) {
    if (!res.ok) throw new Error(`${what} failed: HTTP ${res.status}`);
    return res;
  }

  return {
    /** Names of all buckets. */
    async buckets() {
      const res = await ok(await fetchFn(`${base}/bucket`, { headers: auth }), "List buckets");
      return (await res.json()).map((bucket) => bucket.name);
    },

    /** Every file in a bucket as a path like "products/honey/1.webp". Folders (entries with id null) are walked. */
    async list(bucket) {
      const files = [];
      async function walk(dir) {
        for (let offset = 0; ; offset += PAGE) {
          const res = await ok(
            await fetchFn(`${base}/object/list/${encodeURIComponent(bucket)}`, {
              method: "POST",
              headers: { ...auth, "Content-Type": "application/json" },
              body: JSON.stringify({ prefix: dir, limit: PAGE, offset, sortBy: { column: "name", order: "asc" } }),
            }),
            `List ${bucket}/${dir}`,
          );
          const page = await res.json();
          for (const entry of page) {
            const full = dir ? `${dir}/${entry.name}` : entry.name;
            if (entry.id === null) await walk(full);
            else files.push(full);
          }
          if (page.length < PAGE) return;
        }
      }
      await walk("");
      return files;
    },

    async download(bucket, file) {
      const res = await ok(await fetchFn(`${base}/object/${encodeURIComponent(bucket)}/${encodePath(file)}`, { headers: auth }), `Download ${bucket}/${file}`);
      return Buffer.from(await res.arrayBuffer());
    },

    /** Uploads, replacing a file that already has this path. */
    async upload(bucket, file, body, contentType = contentTypeFor(file)) {
      await ok(
        await fetchFn(`${base}/object/${encodeURIComponent(bucket)}/${encodePath(file)}`, {
          method: "POST",
          headers: { ...auth, "Content-Type": contentType, "x-upsert": "true" },
          body,
        }),
        `Upload ${bucket}/${file}`,
      );
    },
  };
}
