# Wishlist and Track order

Status: built 2026-11-26. Not run in a browser (see Progress.md, "Not verified").

Asked for by the owner on 2026-11-26. Also decided: no hero slider, no two small promo banners and no horizontally scrolling category row. Those were never built, so nothing was removed.

## Wishlist

| Part | What it does | Where |
|---|---|---|
| Heart on every product card | Saves or removes the product. Top right of the photo, outside the card link (a button cannot sit inside a link) | `components/wishlist/WishlistButton.tsx`, `ProductCard.tsx` |
| Labelled button on the product page | "Save to wishlist" under the add-to-cart panel | `products/[slug]/page.tsx` |
| Phone bottom bar | Shop, Wishlist, Cart, Account, with a count on the heart. Home is the logo | `BottomNav.tsx` |
| Desktop header | Heart with a count in the icon row | `WishlistLink.tsx`, `TopBar.tsx` |
| Page `/wishlist` | The saved products in the usual product grid, newest first, empty state with a link to the shop | `app/[locale]/(store)/wishlist/page.tsx` |

How it works:

- The list is a cookie (`sf_wishlist`, one year, up to 50 products), like the cart. No sign-in is needed and **no database change**, so there is no new migration and `all-in-one.sql` is unchanged.
- The cookie holds only product ids. Names, prices and photos are read from the database each time, so a price change shows at once.
- A heart tap changes the count everywhere immediately (`WishlistProvider`), and the Server Action saves it. If saving fails, the heart goes back.
- Only published products can be added. A product that is later unpublished is left out of the page, with a short notice.
- The page is private: `noindex` and blocked in `robots.txt`.

Known limits:

- The list belongs to one browser. It does not follow the customer to another phone or into their account. Syncing it to the account needs a small table with row level security; say so if you want it.
- An unpublished product still counts in the badge until the customer removes it or the cookie expires.

## Track order

Page `/track-order`. The customer enters the order number (for example `SF-1001`, any spelling, Bengali digits allowed) and the phone number used for the order, and sees where the order stands.

| Part | Where |
|---|---|
| Header: van icon beside the menu button on phones, in the icon row on desktop | `TopBar.tsx` |
| Footer: "Track order" under Customer care | `Footer.tsx` |
| Page, form, result | `track-order/page.tsx`, `components/track/` |
| Rules (reading input, what may be shown) | `features/orders/track-view.ts` |
| Lookup and Server Action | `features/orders/track-lookup.ts`, `track-action.ts` |

What the result shows: order number, status, date, a plain sentence for the status, items, totals, payment state and the dated status history. It does **not** show the name, phone, address, note, district or transaction ID.

Why it is safe to offer without a login:

- Order numbers are easy to guess (SF-1001, SF-1002), so the order number alone shows nothing. The phone number must match too.
- A wrong order number and a wrong phone number give the same answer, so nobody can learn which order numbers exist.
- Limit: five tries per order number and 30 per address in 15 minutes (`trackOrder` in `src/lib/rate-limit/policy.ts`). A customer who mistypes six times waits up to 15 minutes.
- The page is `noindex` and blocked in `robots.txt`.

Signed-in customers still see their full orders under My orders, with the address.

## Tests

`tests/wishlist.test.ts`, `tests/track-order.test.ts`: cookie reading and toggling, the 50-product cap, order number and phone reading, that the tracking view carries none of the private fields, that tries are limited before the database is touched, and both languages have every new sentence.
