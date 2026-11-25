import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (name: string) => readFileSync(`supabase/migrations/${name}`, "utf8").replace(/--.*$/gm, "");
const foundation = read("20261123100000_admin_foundation.sql");
const inventory = read("20261123100100_admin_inventory.sql");
const orders = read("20261123100200_admin_orders_reviews.sql");
const reports = read("20261123100300_admin_reports.sql");
const all = foundation + inventory + orders + reports;

test("every staff change to catalog, content, settings and payments is audited by a trigger", () => {
  for (const [table, entity] of [
    ["products", "product"], ["product_variants", "variant"], ["categories", "category"], ["pages", "page"],
    ["banners", "banner"], ["site_settings", "setting"], ["payments", "payment"],
  ]) {
    assert.match(foundation, new RegExp(`on public\\.${table}\\s+for each row execute function public\\.audit_row_change\\('${entity}'`), table);
  }
  assert.match(orders, /on public\.reviews\s+for each row execute function public\.audit_row_change\('review'/);
});

test("the audit trigger skips work done without a signed-in user and never logs unchanged rows", () => {
  assert.match(foundation, /if \(select auth\.uid\(\)\) is null then\s+return null;/);
  assert.match(foundation, /if v_details = '\{\}'::jsonb then\s+return null;/);
  assert.match(foundation, /left\(n\.value::text, 120\)/);
});

test("the audit log is read by the owner only and written by triggers only", () => {
  assert.match(foundation, /drop policy "audit_logs staff read"/);
  assert.match(foundation, /drop policy "audit_logs staff insert"/);
  assert.match(foundation, /create policy "audit_logs owner read"[\s\S]*has_role\(array\['owner'\]/);
  assert.match(foundation, /revoke insert, update, delete on public\.audit_logs from authenticated/);
});

test("delivery, payment numbers and contact are owner-only; managers get announcement and brand story", () => {
  assert.match(foundation, /drop policy "site_settings staff all"/);
  assert.match(foundation, /create policy "site_settings owner write"[\s\S]*has_role\(array\['owner'\]/);
  assert.match(foundation, /key in \('announcement', 'brand_story'\)/);
  assert.ok(!/key in \([^)]*'(delivery|payment_wallets|contact)'/.test(foundation));
});

test("the last owner cannot be removed or demoted", () => {
  assert.match(foundation, /raise exception 'ERR_LAST_OWNER'/);
  assert.match(foundation, /create trigger staff_roles_last_owner\s+before update or delete on public\.staff_roles/);
});

test("e-mail lookup is for the service role only", () => {
  assert.match(foundation, /revoke execute on function public\.find_user_id_by_email\(text\) from public, anon, authenticated/);
  assert.match(foundation, /grant execute on function public\.find_user_id_by_email\(text\) to service_role/);
});

test("stock is changed only through adjust_inventory, which logs and respects reservations", () => {
  assert.match(inventory, /revoke insert, update, delete on public\.inventory from authenticated/);
  assert.match(inventory, /revoke insert, update, delete on public\.inventory_movements from authenticated/);
  for (const code of ["ERR_NOT_STAFF", "ERR_INVALID_INPUT", "ERR_BELOW_RESERVED"]) assert.ok(inventory.includes(code), code);
  assert.match(inventory, /for update;/);
  assert.match(inventory, /v_after < v_row\.reserved/);
  assert.match(inventory, /insert into public\.inventory_movements/);
  assert.match(inventory, /grant execute on function public\.adjust_inventory\(uuid, integer, text, text\) to authenticated/);
  assert.match(inventory, /revoke execute on function public\.adjust_inventory\(uuid, integer, text, text\) from public, anon/);
});

test("every variant gets a stock row, including existing ones", () => {
  assert.match(inventory, /create trigger product_variants_inventory\s+after insert on public\.product_variants/);
  assert.match(inventory, /insert into public\.inventory \(variant_id\)\s+select id from public\.product_variants/);
});

test("reviews: public sees approved only, staff may change only the status", () => {
  assert.match(orders, /create table public\.reviews/);
  assert.match(orders, /alter table public\.reviews enable row level security/);
  assert.match(orders, /create policy "reviews public read approved"[\s\S]*using \(status = 'approved'\)/);
  assert.match(orders, /unique \(order_id, product_id\)/);
  assert.match(orders, /revoke insert, update, delete on public\.reviews from anon, authenticated/);
  assert.match(orders, /grant update \(status\) on public\.reviews to authenticated/);
});

test("new tables use row level security", () => {
  assert.match(inventory, /alter table public\.inventory_movements enable row level security/);
});

test("report functions check the caller is staff and cannot be called anonymously", () => {
  assert.match(reports, /create or replace function public\.admin_dashboard_stats\(\)[\s\S]*security invoker[\s\S]*is_staff\(\)/);
  assert.match(reports, /create or replace function public\.admin_customers[\s\S]*security invoker[\s\S]*is_staff\(\)/);
  assert.match(reports, /revoke execute on function public\.admin_dashboard_stats\(\) from public, anon/);
  assert.match(reports, /'Asia\/Dhaka'/);
});

test("every function sets an empty search_path", () => {
  const functions = [...all.matchAll(/create or replace function[\s\S]*?\$\$;/g)].map((m) => m[0]);
  assert.ok(functions.length >= 9);
  for (const fn of functions) assert.match(fn, /set search_path = ''/, fn.slice(0, 80));
});

test("definer functions that change data check the role first", () => {
  for (const name of ["adjust_inventory", "set_low_stock_threshold"]) {
    const fn = inventory.match(new RegExp(`function public\\.${name}[\\s\\S]*?\\$\\$;`))?.[0] ?? "";
    assert.match(fn, /security definer/, name);
    assert.match(fn, /if not public\.is_staff\(\)/, name);
  }
});
