import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { OrderView } from "@/features/orders/order-view";
import { normalizeOrderNo, parseTrackInput, phoneMatches, toTrackingView } from "@/features/orders/track-view";
import { RATE_POLICIES } from "@/lib/rate-limit/policy";
import bn from "@/messages/bn.json";
import en from "@/messages/en.json";

const read = (path: string) => readFileSync(path, "utf8");

const order: OrderView = {
  orderNo: "SF-1001", status: "shipped", createdAt: "2026-11-20T04:00:00Z",
  customerName: "Rahim Uddin", customerPhone: "01712345678", district: "Dhaka", area: "Mirpur",
  address: "House 4, Road 2", note: "Call at the gate",
  items: [{ sku: "HONEY-500", name: "Honey", label: "500 g", unitPriceMinor: 45000, quantity: 2, lineTotalMinor: 90000 }],
  subtotalMinor: 90000, discountMinor: 0, deliveryMinor: 12000, totalMinor: 102000,
  payment: { method: "bkash", status: "paid", transactionId: "ABC123XYZ", walletNumber: "01812345678" },
  history: [{ status: "pending", at: "2026-11-20T04:00:00Z" }, { status: "shipped", at: "2026-11-21T04:00:00Z" }],
};

test("order numbers are read in any reasonable spelling, including Bengali digits", () => {
  for (const typed of ["SF-1001", "sf-1001", " SF 1001 ", "sf1001", "1001", "এসএফ"]) {
    assert.equal(normalizeOrderNo(typed), typed === "এসএফ" ? null : "SF-1001");
  }
  assert.equal(normalizeOrderNo("SF-১০০১"), "SF-1001");
  assert.equal(normalizeOrderNo("১০০১"), "SF-1001");
});

test("things that are not order numbers are refused", () => {
  for (const typed of ["", "SF-", "SF-10a1", "AB-1001", "SF-1001; drop table", "SF-" + "9".repeat(13)]) {
    assert.equal(normalizeOrderNo(typed), null, typed);
  }
});

test("the form needs both fields, and says which one is wrong", () => {
  assert.deepEqual(parseTrackInput({ orderNo: "sf-1001", phone: "+8801712345678" }), { ok: true, orderNo: "SF-1001", phone: "01712345678" });
  assert.deepEqual(parseTrackInput({ orderNo: "", phone: "01712345678" }), { ok: false, fieldErrors: { orderNo: "orderNoInvalid" } });
  assert.deepEqual(parseTrackInput({ orderNo: "SF-1001", phone: "12345" }), { ok: false, fieldErrors: { phone: "phoneInvalid" } });
  assert.deepEqual(parseTrackInput({ orderNo: "x", phone: "y" }), { ok: false, fieldErrors: { orderNo: "orderNoInvalid", phone: "phoneInvalid" } });
});

test("the phone matches however it is written, and never matches by accident", () => {
  assert.equal(phoneMatches("01712345678", "01712345678"), true);
  assert.equal(phoneMatches("+880 1712-345678", "01712345678"), true);
  assert.equal(phoneMatches("০১৭১২৩৪৫৬৭৮", "01712345678"), true);
  assert.equal(phoneMatches("01712345679", "01712345678"), false);
  assert.equal(phoneMatches("", ""), false);
  assert.equal(phoneMatches("garbage", "garbage"), false);
});

test("the tracking view carries no name, phone, address, note, district or transaction ID", () => {
  const view = toTrackingView(order);
  assert.equal(view.customerName, "");
  assert.equal(view.customerPhone, "");
  assert.equal(view.address, "");
  assert.equal(view.area, null);
  assert.equal(view.district, "");
  assert.equal(view.note, null);
  assert.equal(view.payment?.transactionId, null);
  assert.equal(view.payment?.walletNumber, null);
  const text = JSON.stringify(view);
  for (const secret of ["Rahim", "01712345678", "House 4", "Mirpur", "gate", "ABC123XYZ", "01812345678"]) assert.equal(text.includes(secret), false, secret);
  // What the customer came for is still there.
  assert.equal(view.orderNo, "SF-1001");
  assert.equal(view.status, "shipped");
  assert.equal(view.totalMinor, 102000);
  assert.equal(view.items.length, 1);
  assert.equal(view.history.length, 2);
  assert.equal(view.payment?.status, "paid");
});

test("tracking an order does not change the original view", () => {
  toTrackingView(order);
  assert.equal(order.customerName, "Rahim Uddin");
  assert.equal(order.payment?.transactionId, "ABC123XYZ");
});

test("guessing is limited: few tries per order number, more per address", () => {
  const { ip, id } = RATE_POLICIES.trackOrder;
  assert.equal(id.limit <= 5, true);
  assert.equal(id.limit < ip.limit, true);
  assert.equal(id.windowSeconds >= 600, true);
});

test("the server action limits tries before it touches the database", () => {
  const action = read("src/features/orders/track-action.ts");
  assert.ok(action.indexOf("checkRateLimit(") < action.indexOf("findOrderForTracking("));
  assert.ok(action.indexOf("parseTrackInput(") < action.indexOf("checkRateLimit("));
});

test("the lookup never reads the public token or the email, and answers a wrong phone like a wrong order", () => {
  const lookup = read("src/features/orders/track-lookup.ts");
  assert.equal(/public_token|customer_email/.test(lookup), false);
  assert.match(lookup, /if \(!data\) return null;/);
  assert.match(lookup, /if \(!phoneMatches\(/);
  assert.match(lookup, /toTrackingView\(/);
});

test("the result leaves out the delivery block", () => {
  assert.match(read("src/components/track/TrackResult.tsx"), /<OrderInfo order=\{order\} hideDelivery \/>/);
});

test("every error and status sentence exists in both languages", () => {
  for (const messages of [en, bn]) {
    const t = messages.trackOrder;
    for (const key of ["orderNoInvalid", "phoneInvalid", "notFound", "tooManyAttempts", "failed"]) assert.ok(t.errors[key as keyof typeof t.errors], key);
    for (const status of ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"]) {
      assert.ok(t.statusNote[status as keyof typeof t.statusNote], status);
    }
  }
});
