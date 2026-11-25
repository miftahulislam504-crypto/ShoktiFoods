# Phase 6: Admin dashboard

Everything lives under `/admin` (no language prefix). The panel is **English by default with a Bengali toggle**; the choice is kept in the `sf_admin_lang` cookie. Phone-first: the menu scrolls sideways, lists are cards or scrollable tables, every field is at least 44 px high.

## What was built

| Area | Screens | Notes |
|---|---|---|
| Dashboard | `/admin` | Today's / pending / to-dispatch orders, payments to verify, low stock, reviews to check, sales (today, 7 days, 30 days, all time; cancelled and returned excluded; Dhaka dates), latest orders, recent activity |
| Orders | `/admin/orders`, `/admin/orders/<no>`, `.../print`, `/admin/orders/export` | Search (order no., name, phone), filter by status, payment status, method, date; paging; detail with status history and who did it; status buttons; payment buttons; packing slip to print; CSV export of the current filter |
| Products | `/admin/products`, `new`, `<id>`, `<id>/preview` | Create as draft, edit both languages, variants (SKU, price, previous price, weight, active), specifications, image upload with order and alt text, publish / draft / archive, preview in both languages. Nothing is deleted |
| Categories | `/admin/categories`, `new`, `<id>` | Create, edit both languages, move up / down, photo upload, publish / draft / archive |
| Stock | `/admin/inventory`, `history` | On hand / reserved / available, low-stock filter, add or remove stock with a reason, warning level, full history |
| Pages | `/admin/pages`, `new`, `<id>` | About, contact, FAQ, policies. Markdown body in both languages |
| Banners | `/admin/banners`, `new`, `<id>` | Image, placement, link, schedule in Dhaka time |
| Settings | `/admin/settings` | Announcement strip and brand story (Manager and Owner). Delivery charge and free-delivery limit, bKash / Nagad numbers, contact details (Owner only) |
| Reviews | `/admin/reviews` | Approve, reject, back to "to check". Text and rating are never editable |
| Customers | `/admin/customers` | Grouped by phone number (guests included): orders, total spent, last order |
| Staff | `/admin/staff` | Owner only. Add by e-mail (the person must have signed up), change role, remove access |
| Audit log | `/admin/audit` | Owner only, filter by area |
| Owner e-mail | automatic | Plain-text e-mail for every new order (needs `RESEND_API_KEY` and `ORDER_EMAIL_FROM`) |

## Roles

| | Owner | Manager |
|---|---|---|
| Orders, payments, products, categories, stock, pages, banners, reviews, customers | yes | yes |
| Announcement strip, brand story | yes | yes |
| Delivery charge, free-delivery limit, payment numbers, contact details | yes | read only |
| Staff roles | yes | no |
| Audit log | yes | no |

These limits are enforced by database policies, not by hiding buttons (`site_settings`, `audit_logs`, `staff_roles`). `requireOwner()` and the page checks only add a 404.

## What the database now enforces (4 migrations, run in order)

1. `20261123100000_admin_foundation.sql`: an audit trigger on products, variants, categories, pages, banners, settings and payments (old and new values, long text cut to 120 characters; seed scripts and order creation are not logged); audit log readable by the Owner only and writable by triggers only; settings policies split by role; the last Owner cannot be removed or demoted; `find_user_id_by_email` for the service role only.
2. `20261123100100_admin_inventory.sql`: staff can no longer write `inventory` directly. `adjust_inventory()` locks the row, refuses to go below the reserved quantity and writes `inventory_movements` (who, why, how much). Every variant gets a stock row automatically.
3. `20261123100200_admin_orders_reviews.sql`: payment status rules (see below) and the `reviews` table. Staff may change only the review status.
4. `20261123100300_admin_reports.sql`: `admin_dashboard_stats()` and `admin_customers()`, both checking that the caller is staff.

Payment rules (`guard_payment_status`, mirrored in `payment-rules.ts` and compared in a test):

- unpaid or pending verification can become paid or failed;
- paid can become refunded, and only after the order is cancelled or returned;
- nothing is marked paid on a cancelled or returned order;
- cash on delivery can be marked received only after the order is shipped or delivered.

## Decisions that follow the confirmed Phase 5 notes

- Stock is reserved when the order is placed and deducted when it is marked shipped (unchanged). Cancelling after dispatch returns stock; a return after delivery does not. The cancel button says which of these applies.
- Customers cannot cancel online; staff cancel in the order screen.
- Product cards still say "View details".

## Decisions to confirm

1. **Owner-only settings.** Delivery charge, free-delivery limit, payment numbers and contact details are Owner only. A Manager can still verify payments. Say so if Managers should edit some of these.
2. **Slug lock.** A product, category or page cannot change its URL name after it has been published (the plan asks for 301 redirects on slug changes; they are a Phase 7 task). Draft items can change it freely.
3. **Product preview** shows each language's text and says which blocks the store will hide; it is not a pixel copy of the store page (the store only renders published products).
4. **Publishing a product** needs at least one active variant. Missing photo or missing Bengali or English text is a warning, not a block.
5. **A category with published products cannot be unpublished or archived** until those products are moved.
6. **E-mail provider.** Resend is used because it needs no extra package. The sender address must be verified in Resend. Tell me if you prefer another provider.
7. **Reviews.** The table, moderation screen and rules are built. The form where a customer submits a review (after a delivered order) is not part of this phase. The home page section stays hidden until approved reviews exist.
8. **Not built in this phase:** articles and guides, featured collections (neither is in the MVP list), media library page (uploaded files stay in Storage even if removed from a gallery), refunds through a payment provider (refunds are recorded by hand because no online gateway exists yet).
9. **Image uploads** accept JPEG, PNG and WebP up to 4 MB (Vercel and many hosts cap request bodies near 4.5 MB). The real file type and size are read from the bytes. AVIF is not accepted yet.

## Setup for this phase

1. Run the four new files in `supabase/migrations/` in order, in the Supabase SQL editor (or `npx supabase db push`).
2. Optional, for the new-order e-mail: set `RESEND_API_KEY`, `ORDER_EMAIL_FROM` and optionally `ORDER_EMAIL_TO` (see `.env.example`). Without them nothing is sent and orders work as before. The shop e-mail from Settings is used when `ORDER_EMAIL_TO` is empty.
3. On Cloudflare the e-mail uses Next's `after()`. If your adapter version does not support it, the order still succeeds and only the e-mail is skipped (a console error is logged).

## Trying it

Sign in as the Owner and open `/admin`. Suggested walk-through: create a category, upload its photo, create a product with two variants, add stock on the Stock page, publish both, place a test order on the store, then open it in `/admin/orders` and move it through confirmed, processing, shipped (stock is deducted), delivered (cash received becomes available). Check `/admin/audit`.

## Tests

`tests/admin-*.test.ts`, `payment-rules`, `image-info`: form readers and money conversion, order filters and Dhaka day boundaries, CSV safety, payment rules against the SQL text, image type and size detection, all Zod schemas, error mapping, safe return paths, audit formatting, owner e-mail, and static checks of the four migrations (audit triggers present, owner-only reads, stock writes revoked, `search_path` on every function). Messages stay in parity between English and Bengali.
