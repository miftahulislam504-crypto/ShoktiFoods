import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseWishlist, serializeWishlist, toggleWishlist, WISHLIST_MAX } from "@/features/wishlist/cookie";
import { privatePaths } from "@/lib/seo/robots-rules";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const read = (path: string) => readFileSync(path, "utf8");

test("reading the cookie drops malformed ids and repeats, and keeps the order", () => {
  assert.deepEqual(parseWishlist(undefined), []);
  assert.deepEqual(parseWishlist(""), []);
  assert.deepEqual(parseWishlist(`${id(2)},nonsense,${id(1)},${id(2).toUpperCase()}`), [id(2), id(1)]);
});

test("a cookie that is too long or carries too many ids is cut down, not trusted", () => {
  assert.deepEqual(parseWishlist("a".repeat(2001)), []);
  const many = Array.from({ length: 80 }, (_, n) => id(n)).join(",");
  assert.equal(parseWishlist(many.slice(0, 2000)).length <= WISHLIST_MAX, true);
});

test("the heart adds a product at the front and removes it the second time", () => {
  const first = toggleWishlist([id(1)], id(2));
  assert.deepEqual(first, { ids: [id(2), id(1)], saved: true });
  assert.deepEqual(toggleWishlist(first.ids, id(2)), { ids: [id(1)], saved: false });
  assert.deepEqual(toggleWishlist([id(1)], id(1).toUpperCase()), { ids: [], saved: false });
});

test("a full wishlist makes room by dropping the oldest product", () => {
  const full = Array.from({ length: WISHLIST_MAX }, (_, n) => id(n + 1));
  const next = toggleWishlist(full, id(999));
  assert.equal(next.ids.length, WISHLIST_MAX);
  assert.equal(next.ids[0], id(999));
  assert.equal(next.ids.includes(id(WISHLIST_MAX)), false);
});

test("the list survives being written and read back", () => {
  const ids = [id(3), id(2), id(1)];
  assert.deepEqual(parseWishlist(serializeWishlist(ids)), ids);
  assert.equal(serializeWishlist(ids).length < 4000, true);
});

test("the wishlist and track-order pages are private: no robots access and a noindex tag", () => {
  const paths = privatePaths();
  assert.ok(paths.some((p) => p.endsWith("/wishlist")));
  assert.ok(paths.some((p) => p.endsWith("/track-order")));
  for (const file of ["wishlist", "track-order"]) {
    assert.match(read(`src/app/[locale]/(store)/${file}/page.tsx`), /robots: \{ index: false, follow: false \}/);
  }
});

test("the heart button sits next to the product link, never inside it", () => {
  const card = read("src/components/product/ProductCard.tsx");
  assert.ok(card.indexOf("</Link>") < card.indexOf("<WishlistButton"));
});

test("the phone bottom bar is Shop, Wishlist, Cart, Account", () => {
  const nav = read("src/components/layout/BottomNav.tsx");
  const hrefs = [...nav.matchAll(/href: (?:signedIn \? "([^"]+)" : "[^"]+"|"([^"]+)")/g)].map((m) => m[1] ?? m[2]);
  assert.deepEqual(hrefs, ["/shop", "/wishlist", "/cart", "/account/orders"]);
});

test("every Server Action file with a wishlist write checks the product exists before adding", () => {
  const action = read("src/features/wishlist/actions.ts");
  assert.ok(action.indexOf("product_listing") < action.indexOf("writeWishlist("));
});
