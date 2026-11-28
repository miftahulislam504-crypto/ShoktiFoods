# Phase 7: SEO, performance and QA

This phase adds what the plan lists for it and what earlier phases deferred to it: sitemap and robots.txt, permanent redirects when a slug changes, rate limiting, a security policy for the browser, caching of shared content, and the tools to test all of it. **Nothing here has been run against a live server or database.** The sandbox has no network, no browser and no Postgres, so the work is covered by unit tests, static rules and ready-to-run check scripts. "Running the checks" below is the part still to do.

## What was built

| Area | What | Where |
|---|---|---|
| Sitemap | `/sitemap.xml`: home, shop, categories, contact, every published category, product and page, in both languages, each with `hreflang` alternates and `lastmod`. A page that exists in one language only (a content page without a translated body) is listed in that language only. Read at request time, so new products appear without a deploy | `src/app/sitemap.ts`, `src/lib/seo/sitemap-data.ts`, `sitemap-entries.ts` |
| robots.txt | Allows public pages. Blocks `/admin`, `/auth/`, and in both languages cart, checkout, account, auth. Points to the sitemap. Search is not blocked on purpose: it carries `noindex`, and a crawler can only obey `noindex` on a page it may open | `src/app/robots.ts`, `src/lib/seo/robots-rules.ts` |
| Slug redirects | A published product, category or page may now change its slug. The database records the old slug and the old address answers with a permanent redirect to the new one. Several renames in a row never chain. Drafts are never revealed through a redirect. The "slug is locked after publishing" rule from Phase 6 is removed | migration `20261124100000_slug_redirects.sql`, `src/features/catalog/redirects.ts`, the three slug pages |
| Rate limiting | Checkout (per phone number and per address), sign-in (per e-mail and per address), sign-up and password reset. Counters live in the database (no extra service, works on any host). Only hashes are stored. If the limiter itself fails, the customer is let through | migration `20261124100100_rate_limits.sql`, `src/lib/rate-limit/` |
| Browser security policy | `Content-Security-Policy` on every page (no framing unless `ALLOWED_FRAME_ANCESTORS` names the sites that may embed the store, no plugins, forms post to this site only, images and connections only to this site and your Supabase project). `Strict-Transport-Security` in production. `CSP_REPORT_ONLY=1` switches the policy to report-only without a code change | `src/lib/csp.ts`, `src/middleware.ts`, `next.config.ts` |
| Caching | Header and footer content (announcement, contact details, category list, policy page links, logo) is shared between visitors for up to 5 minutes and refreshed at once when the admin saves. Prices, stock, delivery charge and payment numbers are never cached | `src/lib/cache.ts`, `src/lib/supabase/public.ts`, admin actions |
| Page titles | The four sign-in pages had no title (every tab said the same). Fixed | `src/app/[locale]/auth/*/page.tsx` |
| Static rules | `npm run check` now also refuses: raw `<img>`, `<Image>` without `alt` or `sizes`, `target="_blank"` without `rel`, positive `tabIndex`, removed focus outline, script tags outside `JsonLd`, unnamed `<dialog>`, `<html>` without `lang`, a storefront page without a title, and emoji anywhere in source | `scripts/checks/web-quality.mjs` |
| Smoke test | One command that fetches the main pages of a running site and checks title, description, canonical, hreflang, one H1, noindex on private pages, valid JSON-LD, Product and Offer data, robots.txt, sitemap, security headers, 404 for unknown addresses, duplicate titles, and a `localhost` address leaking into a live site | `scripts/qa/smoke.mjs`, `smoke-lib.mjs` |
| Database checks | Three scripts for the Supabase SQL editor that try to break the rules as a visitor, customer, manager and owner, test the redirects and limiter, and place test orders (prices, free delivery at exactly 2,999 taka, stock, refusals, wallet IDs, status and payment rules). They undo all their data | `supabase/tests/` |

## How to run the checks

Do these in order. Send me any FAIL or error text and I will fix it.

1. **Install and verify.** `npm install`, then `npm run verify` (check, typecheck, lint, 212 unit tests).
2. **Apply the two new migrations.** In the Supabase SQL editor run `supabase/migrations/20261124100000_slug_redirects.sql`, then `20261124100100_rate_limits.sql` (after the earlier ones).
3. **Database checks.** In the SQL editor, run each file in `supabase/tests/` on its own: `01-access-checks.sql`, `02-slug-and-rate-limit-checks.sql`, `03-order-checks.sql`. Each ends with a table of PASS or FAIL rows. Run `03` before launch: test orders use up order numbers. If a script stops with an error row, nothing was saved.
4. **Smoke test.** Start the site (`npm run build && npm start`, or open a preview address) and run `node scripts/qa/smoke.mjs <address>`, for example `node scripts/qa/smoke.mjs http://localhost:3000`. Run it again against the live address after launch; that run catches a wrong `NEXT_PUBLIC_SITE_URL`.
5. **Lighthouse and Core Web Vitals** (targets from the plan: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less). In Chrome DevTools, Lighthouse tab, "Mobile", on `/bn`, `/bn/shop`, one category and one product page; or `npx lighthouse <address> --form-factor=mobile --view`. Test the live address, not localhost. After launch, read the field data in Search Console and PageSpeed Insights.
6. **Structured data.** Paste one product page address into Google's Rich Results Test and the Schema Markup Validator. The smoke test already checks the required fields; Google's tool is the final word.

## Manual QA checklist (a real phone and a laptop)

| Area | Try |
|---|---|
| Phones | Android Chrome at 360, 390 and 412 px wide, on mobile data and on slow 3G (DevTools throttling). No sideways scroll, text readable, buttons easy to tap |
| Browsers | Chrome, Firefox, Samsung Internet, Safari on iPhone if you have one |
| Keyboard | Tab through header, menu, filter sheet, product page and checkout: focus always visible, filter and zoom dialogs close with Escape |
| Screen reader | TalkBack on Android: page titles announced, images have sensible descriptions, form errors are read out |
| Language | Switch language on home, shop, a category, a product, cart, checkout, sign-in and the admin panel: the page stays on the same item, nothing is half Bengali and half English. Hide one translation in admin: that block disappears, it does not show the other language |
| Checkout | Double-tap "Place order"; press Back after ordering; remove an item from the cart in another tab; sell the last unit in admin while it is in a cart; reuse a transaction ID; type a Bengali phone number; try an order of 2,999 taka and 2,998.99 taka |
| Redirects | Publish a product, rename its slug in admin, open the old address: it should land on the new one |
| Limits | Place 6 orders with the same phone number within 10 minutes: the 6th is refused with a friendly message |

## Decisions to confirm

1. **Redirect status.** Next.js answers a permanent redirect with HTTP 308, not 301. Google treats both the same for ranking; the plan says "301".
2. **Search page** stays crawlable with `noindex` (explained above); cart, checkout, account, sign-in and admin are blocked in `robots.txt`.
3. **Limits.** Checkout 5 per phone and 10 per address per 10 minutes. Sign-in 5 per e-mail and 30 per address per 15 minutes (changed by the owner after Phase 7). Sign-up 10 per address per hour. Password reset 3 per e-mail and 10 per address per hour. Addresses are generous because many phones on a mobile network share one address. Confirmed by the owner. The numbers are in `src/lib/rate-limit/policy.ts`.
4. **Security policy** still allows inline scripts (Next.js needs them without a stricter setup). It blocks everything else listed above. A stricter version needs a browser test first. If anything on the site breaks after launch, set `CSP_REPORT_ONLY=1` and tell me what broke.
5. **Cache time** for shared header and footer content is 5 minutes at most; an admin save refreshes it immediately. A change made directly in the SQL editor shows within 5 minutes. Product pages, prices and stock are read fresh on every request.
6. **Slug changes after publishing** are now allowed (they redirect). Change it back if you prefer the lock.
7. **Sitemap size.** It lists up to 1,000 items of each kind. Beyond that it must become a sitemap index (not needed for the first product list).

## Hosting on Cloudflare (for Phase 8)

You chose GitHub and Cloudflare instead of Vercel, and the SQL editor instead of Docker. Phase 7 was written to fit: rate limiting uses the database, not server memory; the limiter reads Cloudflare's `cf-connecting-ip` header; the policy allows Cloudflare Web Analytics. Things Phase 8 has to settle, because they behave differently from Vercel:

- **Adapter.** Next.js 15 runs on Cloudflare through the OpenNext adapter (`@opennextjs/cloudflare`). Check at the first deploy that the build fits the Worker size limit of your Cloudflare plan.
- **Images.** `next/image` resizing needs a Cloudflare image setting or a custom loader. Without one, images are served at full size, which hurts the LCP target. Needs a decision.
- **Caching.** The shared-content cache (`unstable_cache`) is stored through the adapter's cache setting. Without it nothing breaks; every request just reads the database as before.
- **Environment.** `NEXT_PUBLIC_*` values must exist at build time; secrets are set in the Cloudflare project.
- **SQL editor setup.** 24 migration files plus `seed.sql` is a lot to paste one by one. Phase 8 will add one combined file in the right order.

## Findings made while testing

- The four sign-in pages had no page title (fixed).
- The test files imported the `.mjs` check scripts without type declarations, which `npm run typecheck` would reject. Declaration files were added next to the scripts (`*.d.mts`).
- The first version of the static rule flagged words inside comments; comments are now ignored.
- The code already passed the rest: every `<Image>` has `alt` and `sizes`, the logo, the banner and the first product photo can load with `priority`, fonts are self-hosted with `display: swap`, there are no raw `<img>` tags and no third-party scripts.

## Not covered by this phase

Real-device and Lighthouse numbers, a screen-reader pass and Google's validators (all in the checklist above); load testing; the analytics choice and Search Console setup (Phase 8); customer review submission (not built).

## Phase 8 update

The answers to the Phase 7 questions are recorded in `docs/phase-8/01-launch.md`: redirects stay 308, checkout is limited to 5 per phone and 10 per address per 10 minutes, sign-in to 5 per e-mail per 15 minutes, slugs may change. On Cloudflare the shared-content cache described above is switched off (`SHARED_CONTENT_CACHE=off`), so header and footer data is read on every request and admin changes show at once.
