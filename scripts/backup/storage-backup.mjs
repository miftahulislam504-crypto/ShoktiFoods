// Copies every file of every Supabase Storage bucket into a folder, plus manifest.json.
//   SUPABASE_URL=... SUPABASE_SECRET_KEY=... node scripts/backup/storage-backup.mjs <folder>
// Any file that cannot be downloaded stops the run with an error, so a broken
// backup never looks like a good one.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { storageClient } from "./storage-api.mjs";

/** Where a bucket file goes on disk. Refuses names that would climb out of the folder. */
export function localPathFor(root, bucket, file) {
  const parts = file.split("/");
  if (parts.some((part) => part === "" || part === "." || part === "..")) throw new Error(`Unsafe file path: ${bucket}/${file}`);
  return path.join(root, bucket, ...parts);
}

export async function backupStorage(client, folder, log = console.log) {
  const files = [];
  for (const bucket of await client.buckets()) {
    for (const file of await client.list(bucket)) {
      const body = await client.download(bucket, file);
      const target = localPathFor(folder, bucket, file);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, body);
      files.push({ bucket, path: file, bytes: body.length });
    }
    log(`${bucket}: ${files.filter((f) => f.bucket === bucket).length} files`);
  }
  const totalBytes = files.reduce((sum, f) => sum + f.bytes, 0);
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, "manifest.json"), JSON.stringify({ createdAt: new Date().toISOString(), totalBytes, files }, null, 2));
  return { files: files.length, totalBytes };
}

async function main() {
  const [folder] = process.argv.slice(2);
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (!folder || !url || !key) {
    console.error("Usage: SUPABASE_URL=... SUPABASE_SECRET_KEY=... node scripts/backup/storage-backup.mjs <folder>");
    process.exit(2);
  }
  const result = await backupStorage(storageClient({ url, key }), folder);
  console.log(`Done: ${result.files} files, ${(result.totalBytes / 1048576).toFixed(1)} MB`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
