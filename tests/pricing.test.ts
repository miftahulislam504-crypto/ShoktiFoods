import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { computeTotals } from "@/features/cart/pricing";

const rule = { chargeMinor: 12000, freeThresholdMinor: 299900 };

test("delivery is 120 taka below the free-delivery threshold", () => {
  const t = computeTotals(100000, rule);
  assert.equal(t.deliveryMinor, 12000);
  assert.equal(t.totalMinor, 112000);
  assert.equal(t.freeDelivery, false);
  assert.equal(t.remainingForFreeMinor, 199900);
});

test("delivery is free at exactly 2,999 taka and above", () => {
  assert.equal(computeTotals(299899, rule).deliveryMinor, 12000);
  const at = computeTotals(299900, rule);
  assert.equal(at.deliveryMinor, 0);
  assert.equal(at.freeDelivery, true);
  assert.equal(at.remainingForFreeMinor, null);
  assert.equal(computeTotals(500000, rule).totalMinor, 500000);
});

test("no threshold means delivery is always charged; an empty cart costs nothing", () => {
  const t = computeTotals(100000, { chargeMinor: 12000, freeThresholdMinor: null });
  assert.equal(t.deliveryMinor, 12000);
  assert.equal(t.remainingForFreeMinor, null);
  assert.equal(computeTotals(0, rule).totalMinor, 0);
});

test("the database function uses the same rule (threshold on the subtotal, charge otherwise)", () => {
  const sql = readFileSync("supabase/migrations/20261122100200_create_order.sql", "utf8");
  assert.match(sql, /v_threshold is not null and v_subtotal >= v_threshold then 0 else v_charge/);
  assert.match(sql, /total_minor[\s\S]*v_subtotal \+ v_delivery/);
});
