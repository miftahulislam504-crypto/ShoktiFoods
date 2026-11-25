import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import bn from "@/messages/bn.json";
import en from "@/messages/en.json";
import { toOrderView, ORDER_SELECT } from "@/features/orders/order-view";
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "@/features/orders/status";

const row = {
  order_no: "SF-1001", status: "pending", created_at: "2026-11-22T09:30:00Z", customer_name: "Rahim", customer_phone: "01632352550",
  shipping_district: "Sirajganj", shipping_area: null, shipping_address: "Main road, Belkuchi", note: null,
  subtotal_minor: 100000, discount_minor: 0, delivery_minor: 12000, total_minor: 112000,
  items: [{ sku: "H-500", product_name_bn: "খাঁটি মধু", product_name_en: "Honey", variant_label_bn: "৫০০ গ্রাম", variant_label_en: "500 g", unit_price_minor: 50000, quantity: 2, line_total_minor: 100000 }],
  payments: [{ method: "nagad", status: "pending_verification", transaction_id: "9K3L2M1N0P", wallet_number: "01632352550" }],
  history: [{ id: 2, to_status: "confirmed", created_at: "2026-11-22T10:00:00Z" }, { id: 1, to_status: "pending", created_at: "2026-11-22T09:30:00Z" }],
};

test("an order row becomes a view in the page language", () => {
  const view = toOrderView(row, "bn");
  assert.ok(view);
  assert.equal(view.items[0].name, "খাঁটি মধু");
  assert.equal(view.items[0].label, "৫০০ গ্রাম");
  assert.equal(view.district, "সিরাজগঞ্জ");
  assert.equal(toOrderView(row, "en")?.items[0].name, "Honey");
  assert.equal(view.totalMinor, 112000);
  assert.deepEqual(view.payment, { method: "nagad", status: "pending_verification", transactionId: "9K3L2M1N0P", walletNumber: "01632352550" });
});

test("status history is shown oldest first", () => {
  assert.deepEqual(toOrderView(row, "en")?.history.map((h) => h.status), ["pending", "confirmed"]);
});

test("unknown statuses are rejected instead of shown", () => {
  assert.equal(toOrderView({ ...row, status: "teleported" }, "en"), null);
  assert.equal(toOrderView({ ...row, payments: [{ method: "paypal", status: "paid" }] }, "en")?.payment, null);
});

test("the order query never asks for the secret token or the email", () => {
  assert.ok(!ORDER_SELECT.includes("public_token"));
  assert.ok(!ORDER_SELECT.includes("customer_email"));
});

test("every status, payment state and error has text in both languages", () => {
  for (const messages of [en, bn]) {
    for (const s of ORDER_STATUSES) assert.ok(messages.order.status[s], `order.status.${s}`);
    for (const m of PAYMENT_METHODS) assert.ok(messages.order.method[m], `order.method.${m}`);
    for (const p of [...PAYMENT_STATUSES, "codUnpaid"]) assert.ok((messages.order.paymentStatus as Record<string, string>)[p], `paymentStatus.${p}`);
  }
  const schemaSource = readFileSync("src/features/orders/schemas.ts", "utf8") + readFileSync("src/features/orders/errors.ts", "utf8");
  const keys = new Set([...schemaSource.matchAll(/"([a-zA-Z]+(?:Required|Long|Short|Invalid))"/g)].map((m) => m[1]));
  for (const key of ["emptyCart", "outOfStock", "unavailable", "duplicateTransaction", "paymentUnavailable", "generic"]) keys.add(key);
  assert.ok(keys.size >= 12);
  for (const key of keys) {
    assert.ok((en.checkout.errors as Record<string, string>)[key], `en checkout.errors.${key}`);
    assert.ok((bn.checkout.errors as Record<string, string>)[key], `bn checkout.errors.${key}`);
  }
});
