import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ALLOWED_TRANSITIONS, nextStatuses, ORDER_STATUSES, PAYMENT_STATUSES } from "@/features/orders/status";

const migration = readFileSync("supabase/migrations/20261122100100_order_status_rules.sql", "utf8");
const types = readFileSync("supabase/migrations/20261121100100_types.sql", "utf8");

test("the status lists match the database enums", () => {
  const enumValues = (name: string) =>
    [...(new RegExp(`create type public\\.${name} as enum \\(([^)]*)\\)`, "s").exec(types)?.[1] ?? "").matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
  assert.deepEqual([...ORDER_STATUSES], enumValues("order_status"));
  assert.deepEqual([...PAYMENT_STATUSES], enumValues("payment_status"));
});

test("TypeScript transitions equal order_transition_allowed in SQL", () => {
  const fn = /create or replace function public\.order_transition_allowed[\s\S]*?\$\$;/.exec(migration)?.[0] ?? "";
  const fromSql: Record<string, string[]> = {};
  for (const m of fn.matchAll(/when '([a-z]+)' then to_status in \(([^)]*)\)/g)) {
    fromSql[m[1]] = [...m[2].matchAll(/'([a-z]+)'/g)].map((x) => x[1]);
  }
  for (const status of ORDER_STATUSES) {
    assert.deepEqual(fromSql[status] ?? [], [...ALLOWED_TRANSITIONS[status]], `from ${status}`);
  }
});

test("orders move forward only; cancelled and returned are final", () => {
  assert.deepEqual([...nextStatuses("pending")], ["confirmed", "cancelled"]);
  assert.ok(!nextStatuses("pending").includes("shipped"));
  assert.ok(!nextStatuses("delivered").includes("cancelled"));
  assert.deepEqual([...nextStatuses("cancelled")], []);
  assert.deepEqual([...nextStatuses("returned")], []);
});

test("every status change is guarded by a trigger on the orders table", () => {
  assert.match(migration, /create trigger orders_guard_status\s+before update of status on public\.orders/);
});
