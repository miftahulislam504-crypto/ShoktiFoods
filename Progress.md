# Progress

Project: ShoktiFoods.com
Plan: `docs/ShoktiFoods_Website_Development_Plan.md` (v1.0)
Last updated: 2026-11-26
Design canvas (Phase 2): https://claude.ai/artifact/1SorXMU8AFT63sr9HiUiBg

## Phase status

| Phase | Name | Status |
|---|---|---|
| 1 | Discovery and brand assets | Closed with open items |
| 2 | UX and visual design | Revised (hero card and info block removed), waiting for final approval |
| 3 | Foundation and backend | Built. Not yet installed or run: needs `npm install` and a local Supabase (see "Not verified") |
| 4 | Storefront frontend | Built. Not run: needs `npm install`, a local Supabase and a browser check (see "Not verified") |
| 5 | Commerce functionality | Built. Not run: needs `npm install`, a local Supabase and a browser check (see "Not verified") |
| 6 | Admin dashboard | Built. Not run: needs `npm install`, the four new migrations and a browser check (see "Not verified"). Decisions confirmed 2026-11-24 |
| 7 | SEO, performance and QA | Built. Not run: needs `npm install`, the two new migrations, the three SQL check scripts, the smoke command, a Lighthouse pass and a real-phone pass (see "Not verified") |
| 8 | Launch and improvement | Built (launch files, one SQL file, Cloudflare settings) together with the design revision. Not run: needs `npm install`, a Cloudflare build and a browser check (see "Not verified"). The launch itself (domain, Search Console) is the owner's checklist in `docs/phase-8/01-launch.md`. Phase 8.1 (2026-11-26) adds the wishlist, the track-order page and automatic encrypted backups (`docs/phase-8/02-wishlist-track-order.md`, `docs/phase-8/03-backup.md`); not run, see "Not verified" |

## Owner decisions recorded

- Logo: the supplied PNG is approved and fine as used; no vector file exists.
- Product details, categories, variants and origin are entered through the admin panel. Product photos are uploaded through the admin panel.
- Category URLs use Latin-script slugs, for example `/bn/categories/honey`. One slug per item, shared by `/bn` and `/en`.
- UI language (changed 2026-11-23): English by default, Bengali is the toggle. Before this the default was Bengali.
- WhatsApp is available on 01632-352550 (confirmed 2026-11-23).
- Drafted policy pages (privacy, terms, delivery, return-refund, including the cancellation and return rules) were reviewed by the owner and approved for publishing (2026-11-23). Run `npm run publish:pages`.
- Phase 5 decisions confirmed by the owner (2026-11-23): stock reserved at order and deducted at shipped; cancelling after dispatch returns stock, a return after delivery does not; customers cannot cancel online; product cards keep "View details"; guest confirmation page works one day on the same browser; admin panel is English by default with a Bengali toggle.
- Phase 6 decisions confirmed by the owner (2026-11-24: "All decisions confirmed"). The slug lock was kept only until Phase 7 redirects existed; it is now removed.
- Deployment (2026-11-24): push to GitHub, deploy on Cloudflare instead of Vercel, run the `.sql` files in the Supabase SQL editor, no Docker. Phase 7 was written to fit this; the rest is Phase 8.
- Phase 7 decisions confirmed by the owner (2026-11-25): permanent redirects stay 308 (not understood, recommended choice applies); checkout limit 5 per phone and 10 per address per 10 minutes, sign-in 5 per e-mail per 15 minutes (changed in `src/lib/rate-limit/policy.ts`); slugs may change after publishing (keep).
- Phase 8 Cloudflare decisions (2026-11-25, the owner said "do whatever is best"): image resizing through the Cloudflare Images binding (`IMAGES` in `wrangler.jsonc`, no code); no shared-content cache on Cloudflare for launch (`SHARED_CONTENT_CACHE=off`, no R2/D1/Durable Object); one combined SQL file `supabase/setup/all-in-one.sql`.
- Design revision (2026-11-25): the owner's "UI/UX DESIGN" file now drives the look: deep green `#1F5A3D`, warm off-white page `#F2EFE7`, white cards with `#DDD8CB` borders, one terracotta accent, header with centred logo and a full-width search row, phone bottom bar, one floating WhatsApp button, deep green full-width band (brand story), complete footer modelled on the greenobd.net reference. Answered 2026-11-26: add the wishlist and a track-order page; the hero slider with two promo banners and the horizontal category scroll are not wanted (see the two lines below).
- Phase 8.1 decisions (2026-11-26): add Wishlist and Track order. No hero slider, no two small promo banners, no horizontal category scroll. The phone bottom bar follows the owner's file again: Shop, Wishlist, Cart, Account (Home is the logo). The wishlist is a browser cookie, no sign-in and no database change. Track order asks for order number plus phone number and shows no address.
- Backups (2026-11-26): the owner noted the Supabase free plan has no regular backups and asked the assistant to do what can be done. Built: daily encrypted database copy and weekly image copy on GitHub Actions (`docs/phase-8/03-backup.md`). The owner must make the repository private, add four secrets, run both workflows once and do a restore drill.
- Delivery charge 120 taka across Bangladesh. Delivery is free for orders of 2,999 taka or more (editable in admin).
- Payments: Cash on Delivery, and transaction-ID payment through bKash and Nagad (manual verification by Owner or Manager). Online gateway later.
- bKash and Nagad receiving number: the contact number already shown (01632-352550) for both. Stored in `site_settings.payment_wallets`, editable in admin.
- Returns: within 7 days if damaged, not good, or not matching what was promised.
- Order cancellation rule: owner asked the assistant to write it. Drafted in `supabase/seed-content/pages/return-refund`; reviewed with the other policy drafts.
- Privacy policy and terms: drafts written (bn and en). Reviewed by the owner; legal review before launch is still advised (the drafts are general text, not legal advice).
- Contact details from Facebook are correct. Hours: "Always open". Facebook page link: https://www.facebook.com/share/19pCYUmuHD/
- Admin roles at start: Owner, Manager. New orders by email and by checking the admin panel.
- Customer feedback section stays hidden until verified reviews exist.
- Home page: the hero text card (headline, description, both buttons) is removed. The delivery / return / payment / support block above the footer is removed. Only an image slot remains at the top, filled from the `banners` table and hidden when empty.
- No image in source code: all images live in Supabase Storage with a `media_assets` row. Source files stay under 150 lines.
- Certificates will be added later.
- Category photos supplied as a collage and cropped into the category tiles.

## Open items

1. Run `npm run publish:pages` against the real database so the reviewed policy pages go live (the owner has reviewed them). I read "Review-করা হয়েছে publish করো" as meaning these pages; tell me if you meant something else.
2. Confirm the free-delivery threshold applies to the subtotal after discounts, excluding delivery (assumed, and written into the delivery policy draft).
3. Label-free, higher-resolution category photos (at least 1200 px wide) and confirmation of image rights; current crops are 343-773 px wide. The label-pill positions are now stored in the `categories.label_*_pct` columns (Phase 4); clear them when label-free photos are uploaded.
4. Phase 1 leftovers: domain ownership, pickup/shop availability, Supabase and Cloudflare account owner, first product list (CSV), compact logo mark for favicon.
5. Phase 4 was started without a recorded final approval of the design; please review the built storefront against the canvas.
6. Run Phases 3 and 4 on a machine with network (see "Not verified") and report any error.
7. Decisions to confirm from Phase 4: see `docs/phase-4/01-storefront.md`, section "Decisions to confirm" (card action, search page, About link, hidden home headline, filters). The WhatsApp link is now confirmed.
9. (Confirmed 2026-11-23) Decisions from Phase 5: see `docs/phase-5/01-commerce.md`, section "Decisions to confirm" (when stock is deducted, stock after a failed delivery, no online cancellation, guest confirmation page, owner email in Phase 6, admin language).
10. (Confirmed 2026-11-25) Decisions from Phase 7: see `docs/phase-7/01-seo-performance-qa.md`, section "Decisions to confirm" (redirect status 308, search page, rate limit numbers, security policy, cache time, slug changes, sitemap size), and the three Cloudflare questions, now settled (see Owner decisions recorded).
11. (Answered 2026-11-26) Phase 8 design questions: wishlist and track order added; slider, two promo banners and category scroll dropped. Still the owner's launch checklist: domain, Search Console, and the backup set-up in `docs/phase-8/03-backup.md` (private repository, four secrets, one manual run of each workflow, one restore drill) before the first real order.
12. Wishlist is per browser. Say if it should follow the customer's account (needs a small table with row level security).
8. Brand story text, banner image, product photos and the first product list are still needed from the owner; those blocks stay hidden until the data exists.

## Phase 3 tasks (from plan)

| Task | Status | Where |
|---|---|---|
| Set up Next.js, TypeScript, Tailwind | Done, not installed | `package.json`, `tsconfig.json`, `next.config.ts`, `src/app/globals.css` |
| Supabase project config and migrations | Done, not executed | `supabase/` (13 migrations, `seed.sql`, `config.toml`) |
| Authentication and role-based access | Done, not run | `src/features/auth`, `src/lib/auth`, `src/app/admin`, `src/app/auth/callback` |
| Storage buckets and access policies | Done, not executed | `20261121101200_storage.sql`, `scripts/seed-media.ts` |
| RLS policies and server-side validation | Done (RLS not executed); Zod schemas written | migrations, `src/features/auth/schemas.ts`, `src/lib/env.ts` |
| Bilingual routing and content model | Done, not run | `src/i18n`, `src/messages`, `middleware.ts`, content tables |
| Owner request: images in database, small files | Done and enforced | `npm run check`, `docs/phase-3/01-architecture.md` |

## Phase 4 tasks (from plan)

| Task | Status | Where |
|---|---|---|
| Navigation (announcement, sticky header, mobile menu, footer, language toggle) | Done, not run | `src/components/layout`, `src/app/[locale]/(store)/layout.tsx` |
| Homepage (banner, categories, featured, brand story, campaign) | Done, not run | `src/app/[locale]/(store)/page.tsx`, `src/components/home` |
| Categories and product listing | Done, not run | `categories/`, `shop/`, `src/components/listing`, `src/features/catalog` |
| Product detail pages | Done, not run | `products/[slug]/`, `src/components/product` |
| Search, filters, sorting, pagination | Done (price range, in-stock; attribute filters wait for product data) | `search/`, `listing-params.ts`, `FilterForm`, `SortForm`, `Pagination` |
| Responsive interactions and motion | Done, not seen in a browser | `globals.css`, component classes |
| SEO metadata and structured data | Done; sitemap and robots were added in Phase 7 | `src/lib/seo`, `listing-seo.ts` |
| Content pages and contact (needed by footer links) | Done | `pages/[slug]/`, `contact/` |
| Cart | Placeholder page only; real cart is Phase 5 | `cart/page.tsx` |

## Phase 7 tasks (from plan)

| Task | Status | Where |
|---|---|---|
| Validate metadata, canonical URLs, hreflang | Rules written and tested; every storefront page checked by `tests/page-seo.test.ts`; run the smoke command on a live server | `tests/page-seo.test.ts`, `scripts/qa/` |
| Sitemap and robots.txt | Built (did not exist before) and tested | `src/app/{sitemap,robots}.ts`, `src/lib/seo/{sitemap-entries,sitemap-data,robots-rules}.ts` |
| Validate structured data | Required fields checked by the smoke command; Google's Rich Results Test still to run | `scripts/qa/smoke-lib.mjs` |
| 301 redirects when slugs change (plan 8.1) | Done, not run (answers 308) | migration `...124100000_slug_redirects.sql`, `features/catalog/redirects.ts` |
| Rate limiting on checkout and sign-in (plan 13) | Done, not run | migration `...124100100_rate_limits.sql`, `src/lib/rate-limit/` |
| Content Security Policy, HSTS | Done, not run in a browser; report-only switch `CSP_REPORT_ONLY=1` | `src/lib/csp.ts`, `src/middleware.ts`, `next.config.ts` |
| Cache public content, refresh after admin saves (plan 5) | Done for header and footer content; prices and stock deliberately not cached | `src/lib/cache.ts`, `src/lib/supabase/public.ts` |
| Mobile responsiveness and accessibility | Static rules added, one real finding fixed (untitled sign-in pages); real phone, keyboard and TalkBack pass is in the checklist | `scripts/checks/web-quality.mjs`, docs |
| Lighthouse and Core Web Vitals | Not run (needs a browser and a live address); commands and targets documented | `docs/phase-7/01-seo-performance-qa.md` |
| Checkout edge cases, permissions, RLS | Three SQL check scripts written; not executed | `supabase/tests/` |
| Language switching and missing translations | Parity and key tests already existed; fallback policy (never mix languages) documented; checklist | docs |
| Real Android devices and several browsers | Not possible here; checklist | docs |

## Phase 6 tasks (from plan)

| Task | Status | Where |
|---|---|---|
| Admin shell, roles, language toggle | Done, not run | `src/app/admin/layout.tsx`, `src/components/admin/`, `src/features/admin/` |
| Dashboard (orders, sales, pending, low stock, recent activity) | Done, not run | `admin/page.tsx`, `features/admin/dashboard*.ts`, migration `...100300_admin_reports.sql` |
| Order management (search, filters, status with history, payments, print, CSV) | Done, not run | `admin/orders/`, `features/orders/admin-*.ts`, `payment-rules.ts`, migration `...100200_admin_orders_reviews.sql` |
| Product management (create, edit, variants, images, specifications, publish, archive, preview) | Done, not run | `admin/products/`, `features/catalog/admin/`, `components/admin/product/` |
| Category management | Done, not run | `admin/categories/`, `features/catalog/admin/category-*.ts` |
| Inventory management (controlled changes, history) | Done, not run | `admin/inventory/`, `stock-actions.ts`, migration `...100100_admin_inventory.sql` |
| Homepage and content (pages, banners, announcement, brand story, delivery, payment numbers, contact) | Done, not run | `admin/pages`, `admin/banners`, `admin/settings`, `features/content/admin/` |
| Customer and review management | Done, not run (review submission by customers is not built) | `admin/customers`, `admin/reviews` |
| Admin permissions and audit logs | Done in SQL and screens, not run | migration `...100000_admin_foundation.sql`, `admin/staff`, `admin/audit` |
| Owner e-mail on every new order | Done, not run (needs Resend key) | `features/orders/{notify-owner,order-email}.ts`, `place-order.ts` |
| Articles, featured collections, media library | Not built (outside the MVP list) | |

## Phase 5 tasks (from plan)

| Task | Status | Where |
|---|---|---|
| Cart | Done, not run (cookie cart, cart page, header badge, add to cart and buy now) | `src/features/cart`, `src/components/cart`, `cart/page.tsx`, `PurchasePanel.tsx` |
| Checkout and order creation | Done, not run | `checkout/page.tsx`, `src/components/checkout`, `src/features/orders/{place-order,schemas,districts}.ts`, migration `20261122100200_create_order.sql` |
| Validate stock and pricing on the server | Done in SQL (`create_order`) and re-read from the database in the action | `create_order`, `src/features/cart/load.ts` |
| Order confirmation and customer order history | Done, not run | `checkout/confirmation/[orderNo]`, `account/orders`, `src/features/orders/{queries,order-view}.ts` |
| Payment methods (Cash on Delivery, transaction ID by bKash and Nagad) | Done, not run; staff verification actions ready for Phase 6 | `PaymentFields.tsx`, `staff-actions.ts`, trigger `payments_stamp_verification` |
| Order status management | Done in the database and as staff actions; screens are Phase 6 | migration `20261122100100_order_status_rules.sql`, `src/features/orders/status.ts` |
| Language change: English default, Bengali toggle | Done | `src/i18n/locales.ts` and the files listed below |
| Publish reviewed policy pages | Script ready; run it against the real database | `npm run publish:pages` |

## Files added or changed in Phase 7

- Added: `docs/phase-7/01-seo-performance-qa.md`; migrations `20261124100000_slug_redirects.sql`, `20261124100100_rate_limits.sql`; `src/app/{sitemap,robots}.ts`; `src/lib/{csp,cache}.ts`, `src/lib/supabase/public.ts`, `src/lib/rate-limit/{policy,check}.ts`, `src/lib/seo/{sitemap-entries,sitemap-data,robots-rules}.ts`; `src/features/catalog/redirects.ts`; `scripts/checks/web-quality.mjs`, `scripts/qa/{smoke,smoke-lib}.mjs`, declaration files `scripts/checks/*.d.mts` and `scripts/qa/smoke-lib.d.mts`; `supabase/tests/` (three scripts and a README); tests `seo-sitemap`, `csp`, `rate-limit`, `slug-redirects`, `web-quality`, `page-seo`, `smoke`.
- Changed (small): `src/middleware.ts` (adds the security policy header to every response; routing unchanged); `next.config.ts` (HSTS in production); the product, category and content slug pages (try a redirect before 404); `features/catalog/categories.ts`, `features/content/{pages,brand,settings}.ts` (shared-content cache); admin actions for products, categories, pages and settings (slug lock removed, cache refresh added); `components/admin/{CategoryPanels,product/ProductDetailsForm}.tsx` and `app/admin/pages/[id]/page.tsx` (slug field editable); `place-order.ts`, `auth/{sign-in,sign-up,password}.ts` (rate limit); the four `auth/*/page.tsx` (page titles); `scripts/check-project.mjs` (web quality rules); `messages/en.json` and `bn.json` (`tooManyAttempts` twice, new slug hint, `slugLocked` texts removed); `.env.example`, `README.md`, `package.json` (version 0.7.0).

## Files added or changed in Phase 6

- Added: `docs/phase-6/01-admin.md`; four migrations `20261123100000_admin_foundation.sql`, `...100100_admin_inventory.sql`, `...100200_admin_orders_reviews.sql`, `...100300_admin_reports.sql`; `src/features/admin/`, `src/features/media/`, `src/features/catalog/admin/`, `src/features/content/admin/`, `src/features/orders/{admin-filters,admin-queries,admin-export,admin-actions,export-csv,payment-rules,order-email,notify-owner}.ts`; `src/components/admin/`; all pages under `src/app/admin/`; `src/lib/image-info.ts`; tests `admin-form`, `admin-orders`, `admin-schemas`, `admin-misc`, `admin-sql`, `payment-rules`, `image-info`.
- Changed (small): `admin/layout.tsx` and `admin/page.tsx` (placeholder replaced), `lib/auth/roles.ts` (`canEditShopSettings`, `canViewAudit`), `lib/auth/session.ts` (`requireOwner`), `lib/env.ts` (`getMailEnv`), `features/orders/staff-actions.ts` (returns the raw database message as `detail`), `features/orders/place-order.ts` (owner e-mail after the order), `next.config.ts` (Server Action body limit for uploads), `.env.example`, `messages/en.json` and `bn.json` (the `admin` namespace; old placeholder keys `intro`, `owner`, `manager` removed), `tests/message-keys.test.ts` (also reads `adminT("namespace")`), `README.md`, `package.json` (version 0.6.0).

## Files added or changed in Phase 5

- Added: `docs/phase-5/01-commerce.md`; migrations `20261122100000_default_language_en.sql`, `20261122100100_order_status_rules.sql`, `20261122100200_create_order.sql`; `src/features/cart/{cookie,pricing,cart-store,actions,load}.ts`; `src/features/orders/{status,districts,schemas,errors,confirmation-cookie,place-order,order-view,queries,staff-actions,checkout-defaults}.ts`; `src/components/{cart,checkout,order}/`; `src/components/ui/FieldControls.tsx`; pages `checkout/`, `checkout/confirmation/[orderNo]/`, `account/orders/`, `account/orders/[orderNo]/`; tests `cart`, `pricing`, `order-status`, `checkout-schema`, `order-view`, `message-keys`.
- Changed (small): `cart/page.tsx` (placeholder replaced by the real cart), `PurchasePanel.tsx` (real buttons), `TopBar.tsx` (cart badge, My orders link), `(store)/layout.tsx` (reads the cart count), `settings.ts` (`getWalletNumbers`), `lib/format.ts` (`formatDateTime`), `messages/en.json` and `bn.json` (new keys; the unused `product.orderSoon` removed), `scripts/seed-pages.ts` and `package.json` (`publish:pages`, version 0.5.0).
- Language change: `locales.ts`, `routing.ts`, `locale-routing.ts`, `auth/callback/route.ts`, `lib/auth/session.ts`, `not-found.tsx`, tests `locale`, `security`, `seo-urls`, `README.md`, `docs/phase-1` and the plan copy.

## Files added or changed in Phase 4

- Added: `docs/phase-4/01-storefront.md`; migrations `20261122090000_category_label_boxes.sql`, `20261122090100_product_listing.sql`; `supabase/dev/sample-products.sql` (development only); `src/app/[locale]/(store)/` (layout, home, shop, search, categories, products, pages, contact, cart, not-found, error); components in `src/components/{home,listing,product,content,seo}` and `layout/{AnnouncementBar,Breadcrumbs,Footer,Icons,MobileMenu,NavLinks}`; `src/features/catalog/{category-page,listing,listing-params,listing-seo,pagination,product,product-card}.ts`; `src/features/content/{banners,brand-story,pages,policy,settings}.ts`; `src/lib/{format,contact,markdown,category-label}.ts`; `src/lib/seo/{json-ld,product-ld,page-metadata,urls}.ts`; tests `format`, `listing-params`, `json-ld`, `markdown`, `product-card`, `pagination`, `category-label`, `seo-urls`.
- Changed (small): `TopBar.tsx` (menu, search, cart, mobile menu; still uses `LanguageSwitcher` and `SignOutButton`), `CategoryTile.tsx` (designed tile replaces the Phase 3 smoke tile), `categories.ts` (label box, request cache), `brand.ts` (request cache), `[locale]/layout.tsx` (Open Graph defaults), `globals.css` (page fade, footer space under the phone purchase bar), `seed.sql` (label positions), `messages/bn.json` and `en.json` (new keys, same keys in both), `README.md`, `package.json` (version).
- Moved: `src/app/[locale]/page.tsx` -> `src/app/[locale]/(store)/page.tsx` (replaced by the designed home page).

## Files added or changed in the Phase 3 revision

- Design canvas and `docs/phase-2/design/Home-*.dc.html`: hero text card and info block removed (canvas republished). Docs `03-page-layouts.md`, `04-owner-design-review.md`, `docs/phase-1/02-requirements.md` (FR-01, FR-18, FR-19) updated.
- Added: `package.json`, configs, `src/`, `supabase/migrations/` (13 files), `supabase/seed.sql`, `supabase/config.toml`, `supabase/seed-content/pages/` (privacy, terms, delivery, return-refund; bn and en), `scripts/`, `tests/`, `docs/phase-3/01-architecture.md`.
- Moved: `public/images/brand` and `public/images/categories` to `supabase/seed-assets/` (seed input only; the site never reads them). `public/` now holds only browser app icons.
- Changed: `README.md`, `Progress.md`, `supabase/seed-assets/categories/README.md`.

## Assumptions to confirm

1. bKash and Nagad use the same receiving number as the contact number.
2. Cancellation (drafted): allowed until the parcel goes to the courier; verified wallet payments are refunded by the same method; no refund deadline is stated; we may cancel for out-of-stock, wrong price, unreachable customer or unverified payment; refused or unreachable parcels may count as cancelled.
3. Returns (drafted): customer sends order number and photo or description within 7 days; we pay return cost when the product was spoiled or did not match what we said. This is a cost commitment: confirm it.
4. Privacy and terms drafts are general and not legal advice; they say no card data is collected today, that data is not sold, and name couriers and hosting providers as recipients.
5. Transaction-ID payments stay "pending verification" until Owner or Manager verifies them in admin.
6. Cart is a dedicated page with a header badge and toast (no drawer in MVP).
7. Muted text colour is `#68746B` for contrast.
8. Bengali numerals on `/bn`, Latin numerals on `/en`.
9. Free delivery uses the subtotal after discounts, excluding delivery.
10. (Updated in Phase 6) The admin panel sits at `/admin` without a language prefix. English by default with a Bengali toggle (cookie `sf_admin_lang`), as confirmed.
11. Favicon and app icons stay as static files in `public/icons` because browsers require them.
12. (Phase 4, updated in Phase 5) Cards still say "View details". The product page buttons now work; the phone number stays as an alternative.
13. (Phase 4) Header search opens a `/search` page. About and policy links appear only for published pages. The home headline is visually hidden. WhatsApp link is built from the stored number. Full list: `docs/phase-4/01-storefront.md`.
14. (Phase 5) Stock is reserved at order time and deducted at "shipped"; a cancelled parcel that was already shipped puts stock back; a return after delivery does not. Details in `docs/phase-5/01-commerce.md`.
15. (Phase 5) The cart is a cookie. A guest sees their confirmation page on the same browser for one day; signed-in customers use `/account/orders`.
16. (Phase 5, done in Phase 7) Rate limiting on checkout and sign-in: limits and the choice to let customers through when the limiter fails are listed in `docs/phase-7/01-seo-performance-qa.md`.
17. (Phase 6) Delivery, payment numbers and contact details are Owner only; a Manager edits the announcement strip and brand story. Full list of Phase 6 decisions to confirm: `docs/phase-6/01-admin.md`.
18. (Phase 7) Permanent redirects answer 308 (what Next.js sends), not 301. Search is crawlable with `noindex`; cart, checkout, account, sign-in and admin are blocked in robots.txt. Shared header and footer content is cached for at most 5 minutes. The security policy allows inline scripts. Full list: `docs/phase-7/01-seo-performance-qa.md`.

## Test log

| Phase 7 check | Result |
|---|---|
| Whole unit suite after Phase 7 (`tsx --test`, zod resolvable) | Pass: 212 of 212 (49 new) |
| `npm run check` after Phase 7 | Pass: 318 source files, migrations, no hardcoded images, all files under 150 lines, new web quality rules |
| Smoke command | Tested end to end against a mock site in `tests/smoke.test.ts` (passes on a correct site, fails and names the check on a broken one). Not run against the real site |
| Type check against loose stand-ins | Remaining errors come only from missing React, Next and Node types. The `.mjs` imports in tests now have declaration files |
| Phase 7 SQL (redirect triggers and lookup, rate limiter, the three check scripts) | Not executed: no Postgres here. Only the static checks in `tests/slug-redirects.test.ts` and `tests/rate-limit.test.ts`. The check scripts themselves have never run, so a script error is possible; send the text if you get one |
| Sitemap, robots.txt, redirects, CSP, rate limit, cache in a running app | Not run: no network, nothing rendered |

| Phase 6 check | Result |
|---|---|
| Whole unit suite after Phase 6 (`tsx --test`, zod resolvable) | Pass: 163 of 163 (62 new) |
| `npm run check` after Phase 6 | Pass: 295 source files, migrations, no hardcoded images, all files under 150 lines (two files were split for that rule) |
| Type check of the new code against loose stand-ins | No errors in Phase 6 code after two fixes (computed Zod keys, union narrowing). Remaining errors come only from the stand-ins for React and Next types |
| Phase 6 SQL (audit trigger, `adjust_inventory`, payment guard, reports) | Not executed: no Postgres here. Only the static checks in `tests/admin-sql.test.ts` |
| Admin pages, forms, uploads, owner e-mail | Not run: no network, nothing rendered |

| Check | Result |
|---|---|
| `npm run check` (file size, no hardcoded images, migration safety) | Pass: 84 source files |
| Unit tests run here: messages parity and no emoji, locale routing, `pickLocalized`, hreflang, `safeNextPath`, roles, media URL, image-size reader on the real photos, project checkers (with bad inputs), policy pages | Pass: 31 of 31 (the 32nd test file needs zod, see next row) |
| `tests/validation.test.ts` (Zod schemas) | Passes when zod is resolvable (5 of 5 run against a zod copy found in the sandbox); not run through `npm install` |
| Phase 4 unit tests: money and digit formatting, phone and WhatsApp links, URL query parsing, search-term cleaning, pagination window, SEO indexing rules (canonical, noindex), JSON-LD (escaping, no invented ratings), Markdown reader (links, HTML stays text, drafted policies), product card mapping, category label geometry | Pass |
| Whole unit suite, Phase 3 + 4 (`tsx --test`, zod resolvable) | Pass: 75 of 75 |
| `npm run check` after Phase 4 | Pass: 157 source files, migrations, no hardcoded images, all files under 150 lines |
| Type check of the whole `src` tree against loose stand-ins for React, Next, next-intl and Supabase | No errors in Phase 4 code except missing real type information (event parameter types and similar). This is not a substitute for `npm run typecheck` |
| Phase 5 unit tests: cart cookie (merge, caps, bad input), totals (free delivery at exactly 2,999 taka), checkout validation (Bengali digits, +88, transaction IDs, all fields), 64 districts, database error mapping, confirmation cookie, order mapping, status rules compared with the SQL text, status and error messages in both languages, translation key typos | Pass |
| Whole unit suite after Phase 5 (`tsx --test`, zod resolvable) | Pass: 101 of 101 |
| `npm run check` after Phase 5 | Pass: 193 source files, migrations, no hardcoded images, all files under 150 lines (the order migration was split in two for that rule) |
| Syntax check of all `src` files after Phase 5 | No syntax errors. Type errors that remain come only from missing real packages and `@types` |
| Type check | Not possible here. A partial check with missing packages showed no syntax errors; remaining errors are only missing `@types` and packages |
| `npm run lint`, `npm run build` | Not run: no network, packages not installable |
| Phase 5 SQL (`create_order`, status trigger, payment stamp trigger) | Not executed. Only the static migration check and text comparisons in tests |
| SQL migrations | Not executed: no Postgres here. Only the static check above (RLS on every table, no float prices, `search_path` on definer functions) |
| RLS behaviour, auth flows, Storage upload, seed scripts | Not run |
| Visual check of the updated canvas | Not inspected by me; please review the canvas link |

## Phase 8 tasks (from plan)

| Task | Status | Where |
|---|---|---|
| Production environment variables | Listed, owner sets them in Cloudflare | `docs/phase-8/01-launch.md` step 7, `.env.example` |
| Connect domain and HTTPS | Owner step, instructions written | `docs/phase-8/01-launch.md` step 8 |
| Analytics and Search Console, submit sitemap | Owner steps; the security policy already allows Cloudflare Web Analytics | steps 10 and 11 |
| Backups, monitoring and error alerts | Workers Logs on in `wrangler.jsonc`; backup choice is the owner's | steps 12 and 13 |
| Cloudflare deployment files | Done, not run | `wrangler.jsonc`, `open-next.config.ts`, `public/_headers`, `package.json` scripts `cf:preview` and `cf:deploy` |
| One SQL file for the SQL editor | Done | `supabase/setup/all-in-one.sql` (built by `npm run sql:bundle`, kept current by a test), `supabase/setup/make-owner.sql` |
| Design revision from the owner's UI/UX file | Done, not seen in a real browser | `docs/phase-8/01-launch.md`, "Design revision" |
| Monitor conversion, search performance, feedback; improve | After launch | |

## Files added or changed in Phase 8

- Design: `src/app/globals.css` (palette, bottom-bar rules), `docs/phase-2/design-tokens.json`, `docs/phase-2/02-design-system.md`, `docs/phase-2/03-page-layouts.md`, `src/app/[locale]/layout.tsx` (page background).
- Components: `src/components/layout/TopBar.tsx` (centred logo on phones), new `HeaderSearch.tsx`, `BottomNav.tsx`, `FloatingContact.tsx`, `FooterContact.tsx`; `Footer.tsx` redesigned; `Icons.tsx` (+4 icons); `ProductCard.tsx` (terracotta badge, solid green button); `BrandStory.tsx` (green band); `src/app/[locale]/(store)/layout.tsx` (mounts the new parts); messages (`footer`, `nav.account`, `common.*`).
- Rate limits: `src/lib/rate-limit/policy.ts`.
- Cloudflare: `wrangler.jsonc`, `open-next.config.ts`, `public/_headers`, `.gitignore`, `.dev.vars.example`, `.env.example`, `package.json` (0.8.0), `src/lib/cache-mode.ts`, `src/lib/cache.ts` (off switch).
- SQL: `scripts/sql/` (bundle builder), `supabase/setup/`.
- Tests: `tests/cache-mode.test.ts`, `tests/cloudflare-config.test.ts`, `tests/design-tokens.test.ts`, `tests/sql-bundle.test.ts`, one test added to `tests/rate-limit.test.ts`.

## Phase 8 checks

| Phase 8 check | Result |
|---|---|
| Whole unit suite after Phase 8 (`tsx --test`, zod resolvable) | Pass: 231 of 231 (19 new: cache switch, Cloudflare config, palette contrast and token sync, SQL bundle, rate-limit numbers) |
| `npm run check` after Phase 8 | Pass: 329 source files, migrations, no hardcoded images, web quality rules |
| Header, product cards, green band, footer and bottom bar drawn from the same classes with Tailwind 4 and Chrome, at 390 px and 1280 px | Looked at; the floating button was invisible on the green band and got a white ring. Not the real app: no Next.js, no data |
| Type check of the pure TypeScript added in this phase | Pass. The React components were only syntax-checked |
| `npm install`, `npm run verify`, `npm run build`, `npm run cf:preview`, Cloudflare build, SQL file in the SQL editor | Not run: no network |

## Not verified (do this first)

Phase 8.1 additions: nothing was run in a browser, on GitHub or against Supabase, and the sandbox cannot install the project's packages, so `npm run typecheck`, `npm run lint` and `npm run build` were not run. The new unit tests were run with Node's own test runner and a small stand-in for the `@/` imports (see "Phase 8.1 checks" below). Untested: the heart button position over the card photo at 390 px and 1280 px, the header with the extra van icon at 360 px, the bottom bar with four items and a count badge, cookies set inside the Server Action together with the provider refreshing the count, `useActionState` on the track-order form with and without JavaScript, `getLocale()` inside that action, the new `trackOrder` rate-limit bucket against the real `rate_limit_hit`, both GitHub workflows, `pg_dump` through the Session pooler, and a full restore into a new project (`docs/phase-8/03-backup.md`, "Before you rely on it").

Phase 8 additions: nothing was run against Cloudflare, Supabase or a real browser. Untested: `npm install` of `@opennextjs/cloudflare` and `wrangler` (versions guessed from the OpenNext documentation), the first Cloudflare build and the Worker size limit, `wrangler.jsonc` as written, the Images binding resizing `/_next/image` requests, `SHARED_CONTENT_CACHE=off`, pasting `all-in-one.sql` into the SQL editor, and every new component in a browser (header grid, bottom bar and floating button positions, the footer on a real phone, the product page hiding the bottom bar through `:has()`). Follow `docs/phase-8/01-launch.md`, "Not verified".

Phase 7 additions: nothing was run in a browser or against a database. Untested: both migrations (the triggers that record redirects, `resolve_slug_redirect`, `rate_limit_hit`); `permanentRedirect` from a page that also builds metadata; `unstable_cache` with the cookie-free Supabase client and the tag refresh from Server Actions; the security policy in a real browser (images from Storage, the filter dialog, Server Action posts, any font); `sitemap.xml` and `robots.txt` output format; the middleware change; and, on Cloudflare, whether the shared-content cache and image resizing need their own settings. Follow "How to run the checks" in `docs/phase-7/01-seo-performance-qa.md`.

Phase 6 additions: no admin page was rendered. Untested: the four migrations and their triggers (run them in order, then try changing a product price and look at `/admin/audit`), `adjust_inventory` and the column and table grants, the `auth.uid()` lookup inside the audit trigger, the nested selects (`inventory(...)` inside variants, `payments!inner`, `products!inner`), PostgREST `or(...)` filters with search text, Server Action file uploads (4 MB limit and `bodySizeLimit`), `AdminForm` keeping typed values after a failed save, the language cookie, CSV download, `after()` for the owner e-mail on your host, and the Resend call itself.

Phase 4 additions to the list below: no page was rendered in a browser, so visual match with the canvas, Tailwind classes, the container-query font sizes on category pills, the native dialogs (menu, filter sheet, zoom), `next-intl` Link objects with query, and the two new SQL migrations (`product_listing` view, label columns) are all untested. Run `npx supabase db reset`, `npm run seed:media`, load `supabase/dev/sample-products.sql`, open `/bn`, `/bn/shop`, `/bn/categories/honey`, `/bn/products/sample-sizes`, `/bn/search?q=...`, then `npm run verify` and `npm run build`.


Phase 5 additions: no cart, checkout, confirmation or order page was rendered. Untested: the SQL functions and triggers, `rpc("create_order")` through the service role, cookies set inside Server Actions, the redirect after checkout, the guest confirmation cookie, the nested selects in `ORDER_SELECT` and `load.ts`, React 19 form reset on a failed checkout, and the stock effects of status changes. See "Trying it locally" in `docs/phase-5/01-commerce.md`.

The sandbox has no network, so none of this could be run: `npm install`, `npx supabase db reset`, `npm run verify`, `npm run dev`, `npm run seed:media`. The migrations and the Next.js code were written carefully but never executed. Run the Setup steps in `README.md` and send any error output back. Expect small fixes (for example library version differences).

## Phase 8.1 checks

Run 2026-11-26 without the project's packages: `node scripts/check-project.mjs` (file sizes, hardcoded images, migrations, web quality, emoji); the new test files `wishlist`, `track-order`, `backup-storage`, `backup-workflows`; and the existing tests that need no framework. Run `npm run verify` on a machine with network before relying on any of it.

## Change log

- 2026-11-21: Phase 1 documents and brand assets created.
- 2026-11-21: Phase 2 sitemap, design system, page layouts and design canvas created.
- 2026-11-21: Owner feedback applied: hero draft removed, bKash / Nagad, free delivery at 2,999 taka, category photos placed, certificates deferred, Facebook link recorded.
- 2026-11-21: Owner feedback applied: hero text card and info block above the footer removed from the home designs; bKash / Nagad number set; cancellation rule, privacy policy and terms drafted.
- 2026-11-21: Phase 3 built: Next.js foundation, Supabase schema with RLS, auth and roles, Storage, bilingual routing, project checks. Images moved out of `public/` into the database workflow.
- 2026-11-22: Phase 4 built: storefront chrome, home, categories, shop, search, product pages, content pages, contact, SEO metadata and structured data, two migrations, 39 new unit tests.
- 2026-11-23: Owner decisions applied: English default with Bengali toggle; WhatsApp confirmed on 01632-352550; reviewed policy drafts approved for publishing (`npm run publish:pages`).
- 2026-11-23: Phase 5 built: cookie cart, checkout (Cash on Delivery and transaction ID), `create_order` with stock reservation, confirmation page, customer order history, order status rules with stock effects, staff status and payment actions, 26 new unit tests (101 total).
- 2026-11-24: Phase 6 built: admin shell with English default and Bengali toggle, dashboard, orders (search, filters, status history, payments, print, CSV), products with variants and images, categories, controlled stock, pages, banners, settings, reviews, customers, staff and audit log, owner e-mail on new orders, four migrations, 62 new unit tests (163 total).
- 2026-11-24: Phase 7 built: sitemap and robots.txt, slug redirects (slug lock removed), database rate limiting on checkout and sign-in, security policy and HSTS, shared-content cache, page titles for sign-in pages, web quality rules in `npm run check`, smoke command for a running site, three SQL check scripts, QA checklist, two migrations, 49 new unit tests (212 total).
- 2026-11-25: Phase 8 built: Phase 7 answers applied (checkout 10 per address, sign-in 5 per e-mail), Cloudflare settings (Images binding, no cache), one combined SQL file, launch checklist, and the design revision from the owner's UI/UX file (palette, header, bottom bar, floating contact button, green band, complete footer).
- 2026-11-26: Phase 8.1: wishlist (heart on cards and product page, `/wishlist`, bottom bar and header), track-order page (order number plus phone, no address shown, rate limited), phone bottom bar back to Shop, Wishlist, Cart, Account; hero slider, two promo banners and category scroll dropped by the owner; automatic encrypted backups on GitHub Actions (database daily, images weekly) with restore scripts and guide; new tests `wishlist`, `track-order`, `backup-storage`, `backup-workflows`.
- 2026-11-26: Phase 9 (owner's list of 10 changes): (1) white page, footer in the warm off-white `#f2efe7`; (2) logo hardcoded from `public/brand/shoktifoods-logo.webp` (600 px, 28 KB; `src/lib/brand-logo.ts`), no longer read from Supabase, and the old 1.1 MB and 1.3 MB logo files in `supabase/seed-assets/brand` replaced by the supplied 127 KB logo; the image check lets that one file name an image; (3) home banners bigger (full width on phones, 16:10 / 2:1 / 11:5) and category tiles square, name below, scrolling sideways; (4) home page lists all products (up to 100, then a link to the shop); (5) several home banners slide every 5 seconds (swipe, dots, pauses on touch, hover and keyboard focus, off for reduced motion); (6) footer on the home page only, with Quick links and Get in touch side by side (Categories and Customer care removed); (7) phone menu opens the category list under Categories; (8) new Account screen `/account` with orders, wishlist, track order, language, help pages, sign in and out, and the phone header no longer carries language and track order; (9) announcement strip on large screens only; (10) admin top bar removed, its title, role, language switch and sign out are the first block of Admin > Settings; new test file `home-redesign`.
- 2026-12-02: AI-written SEO text (`docs/phase-9/02-ai-seo.md`): one hour after a product or category is published, a GitHub workflow calls `POST /api/seo/run` every 30 minutes and the site fills blank translations, SEO titles and descriptions, search keywords (Banglish, used by the shop search) and photo descriptions through Groq. Owner text is never changed; every AI value is checked and logged; the admin product page lists fields still written by AI. Two migrations, 4 new test files (34 tests). Not run against Supabase, Groq or Cloudflare yet.
- 2026-12-02: Site name and icon in Google (`docs/phase-9/03-site-name-and-icon.md`): site icon links added (they were missing: files in `public/icons` were never linked, no `/favicon.ico`), name is `Shokti Foods` everywhere (`src/lib/brand-name.ts`), WebSite and Organization data use the domain root and `alternateName`, home title is the name only. New test file `tests/site-identity.test.ts`. Not checked on the live site yet.
- 2026-12-03: Home hero cleaned up (description and the two buttons removed, heading shown in capitals by CSS so the page title stays `Shokti Foods`, banner 16:9 everywhere and edge to edge on phones). Offer popup added: new banner placement `home_popup` (migration `20261203100000_banner_popup_placement.sql`, run it once in the Supabase SQL editor on a live database), managed in Admin > Banners, shown by `src/components/home/PromoPopup.tsx` once per visit after its picture has loaded; new test file `promo-popup`.
- 2026-12-04: The logo is adjusted to the site, not the other way round: the site palette is unchanged (forest green `#245B3B`); `public/brand/shoktifoods-logo.webp` is recoloured into that palette (deep forest wordmark, softer parrot-green leaves, muted gold swoosh) and has a transparent background (it was an opaque off-white box). The three `saturate/brightness` filters on the logo are gone because the file itself now fits. Hero heading hidden visually (kept as sr-only h1).
