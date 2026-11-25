import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { buildBundle } from "../scripts/sql/bundle.mjs";

const migrations = readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql")).sort()
  .map((name) => ({ name, sql: readFileSync(`supabase/migrations/${name}`, "utf8") }));
const seed = readFileSync("supabase/seed.sql", "utf8");

test("the committed all-in-one file is the current build (run npm run sql:bundle after changing a migration or the seed)", () => {
  assert.equal(readFileSync("supabase/setup/all-in-one.sql", "utf8"), buildBundle(migrations, seed));
});

test("the bundle starts with the guard, keeps migration order, then the seed, then the result query", () => {
  const text = buildBundle(migrations, seed);
  const positions = migrations.map((m) => text.indexOf(`-- migration: ${m.name}`));
  assert.ok(positions.every((p) => p > 0));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
  assert.ok(text.indexOf("do $guard$") < positions[0]);
  assert.ok(text.indexOf("-- starting data: seed.sql") > positions.at(-1)!);
  assert.ok(text.trimEnd().endsWith("table_type = 'BASE TABLE';"));
});

test("every migration and the whole seed appear unchanged inside the bundle", () => {
  const text = buildBundle(migrations, seed);
  for (const m of migrations) assert.ok(text.includes(m.sql.trim()), m.name);
  assert.ok(text.includes(seed.trim()));
});

test("development-only test products and psql commands are never part of the bundle", () => {
  const text = readFileSync("supabase/setup/all-in-one.sql", "utf8");
  assert.ok(!text.includes("sample-sizes"));
  assert.ok(!/^\\[a-z]/m.test(text), "psql meta-commands do not work in the SQL editor");
});

test("migrations passed out of order are refused", () => {
  assert.throws(() => buildBundle([{ name: "2_b.sql", sql: "select 1;" }, { name: "1_a.sql", sql: "select 2;" }], ""), /ascending/);
});
