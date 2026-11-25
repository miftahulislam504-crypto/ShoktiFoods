// npm run check: size limit, no hardcoded images, migration safety.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { checkFileSizes } from "./checks/file-size.mjs";
import { findHardcodedImages } from "./checks/hardcoded-images.mjs";
import { checkMigrations } from "./checks/migrations.mjs";
import { checkWebQuality } from "./checks/web-quality.mjs";

const root = process.cwd();
const CODE = /\.(ts|tsx|mjs|css|sql)$/;

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const read = (file) => ({ path: relative(root, file).replaceAll("\\", "/"), text: readFileSync(file, "utf8") });

const sourceFiles = ["src", "scripts", "tests", "supabase/migrations"].flatMap((d) => walk(join(root, d))).filter((f) => CODE.test(f)).map(read);
const rootFiles = readdirSync(root).filter((f) => CODE.test(f) || f.endsWith(".config.ts")).map((f) => read(join(root, f)));

const issues = [
  ...checkFileSizes([...sourceFiles, ...rootFiles, read(join(root, "supabase/seed.sql"))]),
  ...sourceFiles.filter((f) => f.path.startsWith("src/")).flatMap((f) => findHardcodedImages(f.path, f.text)),
  ...checkWebQuality(sourceFiles.filter((f) => f.path.startsWith("src/"))),
  ...checkMigrations(walk(join(root, "supabase/migrations")).sort().map((f) => ({ name: f.split("/").pop(), sql: readFileSync(f, "utf8") }))),
];
if (existsSync(join(root, "public/images"))) issues.push("public/images must not exist: images live in Supabase Storage");

if (issues.length > 0) {
  console.error(issues.map((i) => `FAIL ${i}`).join("\n"));
  process.exit(1);
}
console.log(`check passed: ${sourceFiles.length} source files, migrations, no hardcoded images, web quality rules`);
