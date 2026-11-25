import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { allowedPaymentMoves, PAYMENT_TRANSITIONS } from "@/features/orders/payment-rules";

const sql = readFileSync("supabase/migrations/20261123100200_admin_orders_reviews.sql", "utf8");

test("the TypeScript transition table matches the database guard", () => {
  const found: Record<string, string[]> = {};
  for (const m of sql.matchAll(/old\.status = '(\w+)' and new\.status (?:in \(([^)]*)\)|= '(\w+)')/g)) {
    found[m[1]] = (m[2] ? [...m[2].matchAll(/'(\w+)'/g)].map((x) => x[1]) : [m[3]]).sort();
  }
  for (const [from, targets] of Object.entries(PAYMENT_TRANSITIONS)) {
    assert.deepEqual(found[from] ?? [], [...targets].sort(), `transitions from ${from}`);
  }
});

test("the database guard carries the same business rules", () => {
  for (const code of ["ERR_PAYMENT_TRANSITION", "ERR_REFUND_RULE", "ERR_PAYMENT_ORDER_CLOSED", "ERR_COD_NOT_SHIPPED"]) assert.ok(sql.includes(code), code);
  assert.ok(sql.includes("before update of status on public.payments"));
});

test("a refund is offered only for a paid payment on a cancelled or returned order", () => {
  assert.deepEqual(allowedPaymentMoves("bkash", "paid", "cancelled"), ["refunded"]);
  assert.deepEqual(allowedPaymentMoves("bkash", "paid", "returned"), ["refunded"]);
  assert.deepEqual(allowedPaymentMoves("bkash", "paid", "delivered"), []);
});

test("a wallet payment can be verified or failed until the order closes", () => {
  assert.deepEqual(allowedPaymentMoves("nagad", "pending_verification", "pending"), ["paid", "failed"]);
  assert.deepEqual(allowedPaymentMoves("nagad", "pending_verification", "cancelled"), ["failed"]);
});

test("cash on delivery can be marked received only after dispatch", () => {
  assert.deepEqual(allowedPaymentMoves("cod", "unpaid", "pending"), ["failed"]);
  assert.deepEqual(allowedPaymentMoves("cod", "unpaid", "processing"), ["failed"]);
  assert.deepEqual(allowedPaymentMoves("cod", "unpaid", "shipped"), ["paid", "failed"]);
  assert.deepEqual(allowedPaymentMoves("cod", "unpaid", "delivered"), ["paid", "failed"]);
});

test("settled payments offer nothing further", () => {
  assert.deepEqual(allowedPaymentMoves("bkash", "failed", "pending"), []);
  assert.deepEqual(allowedPaymentMoves("bkash", "refunded", "cancelled"), []);
});
