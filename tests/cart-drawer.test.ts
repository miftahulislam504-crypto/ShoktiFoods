import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { DrawerCart } from "@/features/cart/actions";
import { applyIntent, freeDeliveryPercent } from "@/features/cart/drawer";
import bn from "@/messages/bn.json";
import en from "@/messages/en.json";

const read = (path: string) => readFileSync(path, "utf8");
const line = (variantId: string, quantity: number, unitPriceMinor: number) => ({
  variantId, productSlug: variantId, name: variantId, label: "500 g", unitPriceMinor, quantity, image: null, inStock: true,
});
const cart: DrawerCart = {
  lines: [line("a", 2, 10000), line("b", 1, 5000)], count: 3, subtotalMinor: 25000,
  freeDelivery: false, remainingForFreeMinor: 25000, blocked: false,
};

test("changing a quantity in the drawer updates lines, count and subtotal at once", () => {
  const more = applyIntent(cart, "a", "increase");
  assert.equal(more.lines[0].quantity, 3);
  assert.equal(more.count, 4);
  assert.equal(more.subtotalMinor, 35000);
  assert.deepEqual(applyIntent(cart, "b", "decrease").lines.map((l) => l.variantId), ["a"]);
  assert.deepEqual(applyIntent(cart, "a", "remove").lines.map((l) => l.variantId), ["b"]);
});

test("the free-delivery bar reaches 100 only when delivery is free, and hides when there is no goal", () => {
  assert.equal(freeDeliveryPercent(cart), 50);
  assert.equal(freeDeliveryPercent({ ...cart, freeDelivery: true, remainingForFreeMinor: null }), 100);
  assert.equal(freeDeliveryPercent({ ...cart, remainingForFreeMinor: null }), null);
});

test("the card adds straight to the cart for every in-stock product, outside the card link", () => {
  const card = read("src/components/product/ProductCard.tsx");
  assert.match(card, /const quickAdd = product\.inStock;/);
  assert.doesNotMatch(card, /viewDetails/);
  assert.ok(card.search(/<\/(?:Intent)?Link>/) < card.indexOf("<QuickAdd"));
});

test("the header cart button opens the drawer and the store layout provides it", () => {
  assert.match(read("src/components/layout/TopBar.tsx"), /<CartButton/);
  assert.match(read("src/app/[locale]/(store)/layout.tsx"), /<CartDrawerProvider>/);
  assert.match(read("src/components/cart/CartDrawer.tsx"), /role="dialog" aria-modal="true"/);
});

test("the new cart and card texts exist in both languages", () => {
  for (const [space, keys] of [["card", ["addToCart", "adding", "added", "addFailed"]], ["cart", ["drawerTitle", "viewCart", "freeReached", "loadFailed"]]] as const) {
    for (const key of keys) {
      assert.ok((en as Record<string, Record<string, string>>)[space][key], `en ${space}.${key}`);
      assert.ok((bn as Record<string, Record<string, string>>)[space][key], `bn ${space}.${key}`);
    }
  }
});
