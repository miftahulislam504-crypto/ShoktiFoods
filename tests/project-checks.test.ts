import assert from "node:assert/strict";
import { test } from "node:test";
import { checkFileSizes } from "../scripts/checks/file-size.mjs";
import { findHardcodedImages } from "../scripts/checks/hardcoded-images.mjs";
import { checkMigrations } from "../scripts/checks/migrations.mjs";

const mig = (sql: string, name = "20261121100100_t.sql") => [{ name, sql }];

test("file size check flags long files and exempts generated types", () => {
  const long = "x\n".repeat(200);
  assert.equal(checkFileSizes([{ path: "src/a.ts", text: long }]).length, 1);
  assert.equal(checkFileSizes([{ path: "src/a.ts", text: "x\n".repeat(100) }]).length, 0);
  assert.equal(checkFileSizes([{ path: "src/types/database.ts", text: long }]).length, 0);
});

test("image check flags base64, file names and /images/ paths", () => {
  assert.equal(findHardcodedImages("a.tsx", 'src="data:image/png;base64,AAAA"').length, 1);
  assert.equal(findHardcodedImages("a.tsx", 'const s = "/logo.png";').length, 1);
  assert.equal(findHardcodedImages("a.tsx", 'img: "/images/hero.webp"').length >= 1, true);
  assert.equal(findHardcodedImages("a.tsx", 'const x = "image/png"; // mime type only').length, 0);
  assert.equal(findHardcodedImages("a.tsx", 'import x from "./image-size"').length, 0);
});

test("image check lets only the logo file name an image", () => {
  const line = 'src: "/brand/shoktifoods-logo.webp",';
  assert.equal(findHardcodedImages("src/lib/brand-logo.ts", line).length, 0);
  assert.equal(findHardcodedImages("src/components/layout/TopBar.tsx", line).length, 1);
});

test("migration check: table without RLS or policy fails", () => {
  const sql = "create table public.things (id int primary key);";
  const issues = checkMigrations(mig(sql));
  assert.ok(issues.some((i) => i.includes("row level security")));
  assert.ok(issues.some((i) => i.includes("no policy")));
});

test("migration check: table with RLS and policy passes", () => {
  const sql = `create table public.things (id int primary key);
alter table public.things enable row level security;
create policy "things read" on public.things for select using (true);`;
  assert.deepEqual(checkMigrations(mig(sql)), []);
});

test("migration check: float and money columns fail, bigint passes", () => {
  const base = `alter table public.t enable row level security;
create policy "p" on public.t for select using (true);`;
  const bad = checkMigrations(mig(`create table public.t (price float8); ${base}`));
  assert.ok(bad.some((i) => i.includes("floating-point")));
  const good = checkMigrations(mig(`create table public.t (price_minor bigint); ${base}`));
  assert.deepEqual(good, []);
});

test("migration check: security definer needs a fixed search_path", () => {
  const bad = `create function public.f() returns int language sql security definer as $$ select 1 $$;`;
  const good = `create function public.f() returns int language sql security definer set search_path = '' as $$ select 1 $$;`;
  assert.equal(checkMigrations(mig(bad)).length, 1);
  assert.deepEqual(checkMigrations(mig(good)), []);
});

test("migration check: comments are ignored and file names must be ordered", () => {
  assert.deepEqual(checkMigrations(mig("-- create table public.x (a int);")), []);
  const ordered = [
    { name: "20261121100200_b.sql", sql: "" },
    { name: "20261121100100_a.sql", sql: "" },
  ];
  assert.ok(checkMigrations(ordered).some((i) => i.includes("ascending")));
  assert.ok(checkMigrations(mig("", "bad-name.sql")).some((i) => i.includes("file name")));
});
