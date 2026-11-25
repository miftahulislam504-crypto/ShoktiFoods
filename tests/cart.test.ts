import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addEntry, cartCount, MAX_LINES, MAX_QUANTITY, parseCart, removeEntry, serializeCart, setEntryQuantity,
} from "@/features/cart/cookie";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

test("cart cookie round-trips and merges the same variant", () => {
  const entries = parseCart(`${A}:2,${B}:1,${A}:3`);
  assert.deepEqual(entries, [{ variantId: A, quantity: 5 }, { variantId: B, quantity: 1 }]);
  assert.equal(serializeCart(entries), `${A}:5,${B}:1`);
});

test("malformed cart cookies are ignored, never thrown", () => {
  for (const bad of [undefined, null, "", "garbage", ":", `${A}`, `${A}:0`, `${A}:-1`, `${A}:1.5`, `${A}:x`, "a".repeat(3000)]) {
    assert.deepEqual(parseCart(bad as string | undefined), [], String(bad).slice(0, 20));
  }
  assert.deepEqual(parseCart(`not-a-uuid:2,${B}:1`), [{ variantId: B, quantity: 1 }]);
});

test("quantity is capped per line and lines are capped per cart", () => {
  assert.equal(parseCart(`${A}:99`)[0].quantity, MAX_QUANTITY);
  assert.equal(addEntry([{ variantId: A, quantity: 19 }], A, 5)[0].quantity, MAX_QUANTITY);
  const many = Array.from({ length: MAX_LINES + 5 }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, "0")}:1`).join(",");
  assert.equal(parseCart(many).length, MAX_LINES);
  const full = parseCart(many);
  assert.equal(addEntry(full, A, 1).length, MAX_LINES);
});

test("add, set and remove keep one line per variant", () => {
  let cart = addEntry([], A.toUpperCase(), 1);
  cart = addEntry(cart, A, 2);
  assert.deepEqual(cart, [{ variantId: A, quantity: 3 }]);
  cart = setEntryQuantity(cart, A, 7);
  assert.equal(cart[0].quantity, 7);
  assert.equal(cartCount(addEntry(cart, B, 2)), 9);
  assert.deepEqual(setEntryQuantity(cart, A, 0), []);
  assert.deepEqual(removeEntry(cart, A), []);
  assert.deepEqual(setEntryQuantity(cart, B, 3), cart);
});
