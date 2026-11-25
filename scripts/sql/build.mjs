// npm run sql:bundle  ->  supabase/setup/all-in-one.sql
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildBundle } from "./bundle.mjs";

const root = process.cwd();
const dir = join(root, "supabase/migrations");
const migrations = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((name) => ({ name, sql: readFileSync(join(dir, name), "utf8") }));
const seed = readFileSync(join(root, "supabase/seed.sql"), "utf8");

mkdirSync(join(root, "supabase/setup"), { recursive: true });
writeFileSync(join(root, "supabase/setup/all-in-one.sql"), buildBundle(migrations, seed));
console.log(`wrote supabase/setup/all-in-one.sql (${migrations.length} migrations + seed)`);
