// Puts a storage backup (made by storage-backup.mjs) back into a Supabase project.
//   SUPABASE_URL=... SUPABASE_SECRET_KEY=... node scripts/backup/storage-restore.mjs <folder>
// The buckets must already exist (supabase/setup/all-in-one.sql creates them).
// Files that already exist are replaced.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { storageClient } from "./storage-api.mjs";

/** Files below <folder>/<bucket>/..., as { bucket, file } with "/" separators. manifest.json is skipped. */
export async function listBackupFiles(folder) {
  const found = [];
  async function walk(dir, bucket, prefix) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await walk(path.join(dir, entry.name), bucket, rel);
      else found.push({ bucket, file: rel });
    }
  }
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    if (entry.isDirectory()) await walk(path.join(folder, entry.name), entry.name, "");
  }
  return found;
}

export async function restoreStorage(client, folder, log = console.log) {
  const existing = new Set(await client.buckets());
  const files = await listBackupFiles(folder);
  const missing = [...new Set(files.map((f) => f.bucket))].filter((bucket) => !existing.has(bucket));
  if (missing.length > 0) throw new Error(`These buckets do not exist yet: ${missing.join(", ")}. Run supabase/setup/all-in-one.sql first.`);
  for (const { bucket, file } of files) {
    await client.upload(bucket, file, await readFile(path.join(folder, bucket, ...file.split("/"))));
  }
  log(`Restored ${files.length} files`);
  return files.length;
}

async function main() {
  const [folder] = process.argv.slice(2);
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (!folder || !url || !key) {
    console.error("Usage: SUPABASE_URL=... SUPABASE_SECRET_KEY=... node scripts/backup/storage-restore.mjs <folder>");
    process.exit(2);
  }
  await restoreStorage(storageClient({ url, key }), folder);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
