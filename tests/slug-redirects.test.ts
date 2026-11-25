import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const sql = readFileSync("supabase/migrations/20261124100000_slug_redirects.sql", "utf8").replace(/--.*$/gm, "");
const read = (file: string) => readFileSync(file, "utf8");

test("the redirect table is protected: staff may read, nobody writes directly", () => {
  assert.match(sql, /alter table public\.slug_redirects enable row level security/);
  assert.match(sql, /create policy "slug_redirects staff read"[\s\S]*using \(public\.is_staff\(\)\)/);
  assert.match(sql, /revoke all on public\.slug_redirects from anon/);
  assert.match(sql, /revoke insert, update, delete on public\.slug_redirects from authenticated/);
  assert.match(sql, /unique \(kind, old_slug\)/);
});

test("products, categories and pages record a redirect when the slug changes", () => {
  for (const [table, kind] of [["products", "product"], ["categories", "category"], ["pages", "page"]]) {
    assert.match(sql, new RegExp(`after insert or update of slug on public\\.${table}\\s+for each row execute function public\\.record_slug_change\\('${kind}'\\)`), table);
  }
  assert.match(sql, /if tg_op = 'UPDATE' and new\.slug is distinct from old\.slug/);
});

test("an address that is live again is never also a redirect, and renames do not chain", () => {
  assert.match(sql, /delete from public\.slug_redirects where kind = v_kind and old_slug = new\.slug/);
  assert.match(sql, /insert into public\.slug_redirects \(kind, old_slug, target_id\)\s+values \(v_kind, old\.slug, new\.id\)/);
  assert.match(sql, /target_id uuid not null/);
  assert.ok(!/new_slug/.test(sql), "the table stores the item id, not a slug, so there is no chain to maintain");
});

test("the lookup reveals only published items and is open to visitors", () => {
  for (const table of ["products", "categories", "pages"]) {
    assert.match(sql, new RegExp(`from public\\.${table} where id = v_target and status = 'published'`), table);
  }
  assert.match(sql, /grant execute on function public\.resolve_slug_redirect\(text, text\) to anon, authenticated/);
  assert.match(sql, /revoke execute on function public\.resolve_slug_redirect\(text, text\) from public/);
});

test("product, category and content pages try the redirect before answering 404", () => {
  for (const [file, kind] of [
    ["src/app/[locale]/(store)/products/[slug]/page.tsx", "product"],
    ["src/app/[locale]/(store)/categories/[slug]/page.tsx", "category"],
    ["src/app/[locale]/(store)/pages/[slug]/page.tsx", "page"],
  ]) {
    assert.match(read(file), new RegExp(`await redirectIfRenamed\\("${kind}", slug, locale\\);\\s+notFound\\(\\);`), file);
  }
});

test("the redirect helper sends a permanent redirect to a valid slug only", () => {
  const helper = read("src/features/catalog/redirects.ts");
  assert.match(helper, /permanentRedirect\(`\/\$\{locale\}\$\{BASE_PATH\[kind\]\}\/\$\{next\}`\)/);
  assert.match(helper, /isValidSlug\(data\) && data !== slug/);
});

test("the admin no longer blocks slug changes after publishing", () => {
  for (const file of [
    "src/features/catalog/admin/product-actions.ts", "src/features/catalog/admin/category-actions.ts",
    "src/features/content/admin/page-actions.ts", "src/components/admin/CategoryPanels.tsx",
    "src/components/admin/product/ProductDetailsForm.tsx", "src/app/admin/pages/[id]/page.tsx",
  ]) {
    const text = read(file);
    assert.ok(!text.includes("slugLocked"), file);
    assert.ok(!/readOnly=\{locked\}/.test(text), file);
  }
});
