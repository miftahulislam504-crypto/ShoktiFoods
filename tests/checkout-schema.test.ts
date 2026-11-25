import assert from "node:assert/strict";
import { test } from "node:test";
import { DISTRICTS, districtLabel, districtOptions, isDistrict } from "@/features/orders/districts";
import { mapOrderError } from "@/features/orders/errors";
import { normalizePhone, normalizeTransactionId, checkoutSchema } from "@/features/orders/schemas";
import { isOrderNo, parseLastOrder, serializeLastOrder } from "@/features/orders/confirmation-cookie";

const valid = {
  name: "Rahim Uddin", phone: "01632-352550", email: "", district: "Sirajganj", area: "Belkuchi",
  address: "Main road, near the market", note: "", payment: "cod", transactionId: "",
};
const errorsOf = (input: Record<string, string>) => {
  const r = checkoutSchema.safeParse(input);
  return r.success ? {} : Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]));
};

test("phone numbers accept Bengali digits, dashes and +88", () => {
  assert.equal(normalizePhone("01632-352550"), "01632352550");
  assert.equal(normalizePhone("০১৬৩২৩৫২৫৫০"), "01632352550");
  assert.equal(normalizePhone("+8801632352550"), "01632352550");
  assert.equal(normalizePhone("8801632 352550"), "01632352550");
  for (const bad of ["", "12345", "02632352550", "0163235255", "016323525501", "abc"]) assert.equal(normalizePhone(bad), null, bad);
});

test("transaction IDs are letters and digits, stored upper-case", () => {
  assert.equal(normalizeTransactionId(" 8n7a6d5ee7 "), "8N7A6D5EE7");
  for (const bad of ["", "abc", "12 34", "ABC-123456", "x".repeat(21)]) assert.equal(normalizeTransactionId(bad), null, bad);
});

test("a valid cash-on-delivery checkout passes without a transaction ID", () => {
  assert.deepEqual(errorsOf(valid), {});
});

test("wallet payments need a transaction ID; cash on delivery does not", () => {
  assert.equal(errorsOf({ ...valid, payment: "bkash" }).transactionId, "transactionIdInvalid");
  assert.deepEqual(errorsOf({ ...valid, payment: "nagad", transactionId: "9K3L2M1N0P" }), {});
});

test("each field reports its own error key", () => {
  const e = errorsOf({ ...valid, name: "A", phone: "123", district: "Atlantis", address: "short", payment: "paypal", email: "no-at" });
  assert.equal(e.name, "nameRequired");
  assert.equal(e.phone, "phoneInvalid");
  assert.equal(e.district, "districtRequired");
  assert.equal(e.address, "addressShort");
  assert.equal(e.payment, "paymentRequired");
  assert.equal(e.email, "emailInvalid");
});

test("64 unique districts with both names; labels follow the language", () => {
  assert.equal(DISTRICTS.length, 64);
  assert.equal(new Set(DISTRICTS.map((d) => d.value)).size, 64);
  assert.ok(DISTRICTS.every((d) => d.bn.trim() !== ""));
  assert.ok(isDistrict("Dhaka") && !isDistrict("dhaka") && !isDistrict(undefined));
  assert.equal(districtLabel("Sirajganj", "bn"), "সিরাজগঞ্জ");
  assert.equal(districtLabel("Sirajganj", "en"), "Sirajganj");
  assert.equal(districtLabel("Unknown", "bn"), "Unknown");
  assert.equal(districtOptions("en")[0].value, "Bagerhat");
});

test("database errors map to checkout error keys", () => {
  const id = "11111111-1111-4111-8111-111111111111";
  assert.deepEqual(mapOrderError({ message: "ERR_OUT_OF_STOCK", details: id }), { key: "outOfStock", variantId: id });
  assert.equal(mapOrderError({ message: "ERR_UNAVAILABLE", details: id }).key, "unavailable");
  assert.equal(mapOrderError({ message: "ERR_EMPTY_CART" }).key, "emptyCart");
  assert.equal(mapOrderError({ message: "ERR_PAYMENT_UNAVAILABLE" }).key, "paymentUnavailable");
  assert.equal(
    mapOrderError({ code: "23505", message: 'duplicate key value violates unique constraint "payments_trx_unique_idx"' }).key,
    "duplicateTransaction",
  );
  assert.equal(mapOrderError({ code: "23505", message: "other_unique" }).key, "generic");
  assert.equal(mapOrderError({}).key, "generic");
});

test("the confirmation cookie carries the order number and secret token only", () => {
  const token = "33333333-3333-4333-8333-333333333333";
  const raw = serializeLastOrder("SF-1001", token);
  assert.deepEqual(parseLastOrder(raw), { orderNo: "SF-1001", token });
  for (const bad of [undefined, "", "SF-1001", `SF-1001.${token}.x`, `1001.${token}`, "SF-1001.nope", `SF-.${token}`]) {
    assert.equal(parseLastOrder(bad), null, String(bad));
  }
  assert.ok(isOrderNo("SF-1234") && !isOrderNo("sf-1234") && !isOrderNo("SF-12; drop"));
});
