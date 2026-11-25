# Phase 5: Commerce functionality

Scope from the plan: cart, checkout and order creation, server-side price and stock checks, order confirmation and customer order history, selected payment methods (cash on delivery and transaction-ID payment), order status management.
Not in this phase: admin screens (Phase 6), online payment gateway (later), email to the owner (Phase 6), rate limiting and robots rules (Phase 7).

## Owner decisions applied in this phase

- The storefront is English by default and Bengali is the toggle. `defaultLocale` is `en`; `/` opens `/en` for first-time visitors; `x-default` in hreflang points to `/en`. The saved language choice still wins. New migration `20261122100000_default_language_en.sql` changes the database defaults (`profiles.preferred_locale`, `orders.locale`) and leaves existing rows alone.
- WhatsApp is available on 01632-352550 (the link `https://wa.me/8801632352550` is used on the confirmation page and in the footer).
- The drafted policy pages were reviewed by the owner. `npm run publish:pages` makes the four seeded pages (privacy, terms, delivery, return-refund) public. It never overwrites text edited in admin.

## How it works

### Cart
- Stored in an httpOnly cookie `sf_cart` as `variant-id:quantity,...` (30 days, at most 30 lines, 20 per line). It holds no prices or names.
- The cart page, header badge and checkout read the cookie and load names, prices, photos and stock from the database (row level security hides anything unpublished). Items that can no longer be bought are left out with a notice. Out-of-stock lines block checkout.
- Add to cart and Buy now on the product page call `addToCartAction`, which refuses variants that are not in stock. Quantity buttons and Remove on the cart page are plain forms (`updateCartLineAction`) and work without JavaScript.
- Delivery: 120 taka; free when the subtotal reaches the threshold (2,999 taka). Both values come from `site_settings.delivery`. `src/features/cart/pricing.ts` shows totals; the database computes the real ones.

### Checkout (`/checkout`, guest by default)
- Fields: name, phone (Bengali digits, dashes and +88 are accepted), optional email, district (64), optional area, address, optional note, payment.
- Payment: Cash on Delivery, or bKash / Nagad with a transaction ID. The receiving number comes from `site_settings.payment_wallets`. A wallet is offered only if it is set up.
- A signed-in customer gets name, phone, email and district/address pre-filled from their profile and default saved address. Saving addresses from checkout is not built yet.
- Validation is in `src/features/orders/schemas.ts` (error messages are `checkout.errors.*` keys).

### Order creation (`public.create_order`, migration `20261122100200`)
One database transaction. It reads prices, delivery rule and wallet number itself, locks the stock rows in a fixed order, checks stock, reserves it (`inventory.reserved + qty`), then writes `orders`, `order_items` (name, SKU, size and price snapshots) and `payments`. Any failure rolls everything back. Only the service role can call it; the Server Action `placeOrderAction` does so after validating the form and re-reading the cart from the database.
- Checkout needs `SUPABASE_SECRET_KEY` in the server environment (Vercel project settings too), because only the service role can call `create_order`. It must never be exposed to the browser.
- Cash on delivery: payment status `unpaid`. Wallet: `pending_verification`.
- A transaction ID can be used once per wallet (existing unique index); a reused ID shows a clear message.
- After success the cart is cleared and the browser is sent to `/checkout/confirmation/<order no>`.

### Confirmation and history
- Confirmation page: order number, status, what happens next (COD: pay on delivery; wallet: waiting for verification), items, totals, address, payment, progress and the support phone and WhatsApp. Order numbers are guessable (SF-1001, SF-1002), so the page opens only for the signed-in owner of the order or for the browser that holds the secret token from checkout (httpOnly cookie `sf_last_order`, one day). The token is never in a URL.
- `/account/orders` lists the signed-in customer's own orders; `/account/orders/<no>` shows one with its status history. Staff accounts only see their own purchases there.

### Order status management
- Order status moves: pending to confirmed or cancelled; confirmed to processing or cancelled; processing to shipped or cancelled; shipped to delivered or cancelled; delivered to returned. Cancelled and returned are final. Enforced by a database trigger for every update, from any source. `src/features/orders/status.ts` mirrors the rules and a test compares the two.
- Stock follows the status: shipped deducts stock and releases the reservation; cancelled before shipping releases the reservation; cancelled after shipping puts the stock back (parcel returned); delivered to returned changes nothing (staff adjust stock by hand).
- `changeOrderStatusAction` and `setPaymentStatusAction` (staff only, `src/features/orders/staff-actions.ts`) are ready for the Phase 6 screens. Payment verification stamps who and when in the database, not from the request.

## Decisions to confirm (assistant's proposals) - all confirmed by the owner on 2026-11-23

The owner replied that everything is fine, with one change: the admin panel is English by default with a Bengali toggle (built in Phase 6).

1. Stock is reserved when the order is placed and deducted when the order is marked shipped.
2. Cancelling after dispatch (courier could not deliver, parcel refused) returns the stock. A return after delivery does not, because a returned product may be spoiled.
3. Customers cannot cancel online; the policy says to call or WhatsApp with the order number. Staff cancel in admin.
4. Product cards still say "View details" (variants differ in size and price). Cart actions are on the product page.
5. The confirmation page for guests works on the browser that placed the order for one day. After that a guest uses the order number with support; signed-in customers always have their history.
6. Email to the owner on every new order is built with the admin dashboard in Phase 6 (needs an email provider and key).
7. The admin panel language is still Bengali only. Tell me if it should follow the English default.

## Trying it locally

After the Setup steps in `README.md` and `npm run seed:pages`: load `supabase/dev/sample-products.sql` (it creates stock), open `/en/products/sample-sizes`, add to cart, open `/en/cart`, check out with Cash on Delivery, then with a transaction ID. In Supabase Studio check `orders`, `order_items`, `payments`, `inventory.reserved` and `order_status_history`. Then change an order's status in the table editor and watch `inventory`. Try an invalid jump (pending to delivered): it must fail.

## Not verified

No page was rendered, no SQL was executed and no package was installed (no network and no Postgres in the build environment). Unit tests cover the cart cookie, totals, checkout validation, error mapping, status rules (compared with the SQL text), order mapping, districts and message keys. The SQL in `20261122100100` and `20261122100200`, the Server Actions and the pages need the first real run; expect small fixes.
