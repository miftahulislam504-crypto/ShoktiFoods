# Phase 8: launch on Cloudflare, and the design revision

This phase does three things: it settles the three Cloudflare decisions, it adds what is needed to launch (Cloudflare settings, one SQL file for Supabase, a step-by-step launch list), and it revises the storefront design from the owner's "UI/UX DESIGN" file (new colours, header, bottom bar, floating contact button, a complete footer). **Nothing here has been run against Cloudflare, Supabase or a browser.** The sandbox has no network. The unit tests, the static checks and a rendered picture of the new header, cards and footer are the only checks done.

## Answers recorded (Phase 7 questions)

| Question | Answer | Result |
|---|---|---|
| Permanent redirects answer 308, not 301 | Not understood by the owner, so the recommended choice applies: keep 308. When a product link changes, the old link forwards visitors and Google to the new one. 301 and 308 do the same job for Google. Nothing to do | Unchanged |
| Rate limits | Checkout: 5 per phone number and 10 per address per 10 minutes. Sign-in: 5 per e-mail per 15 minutes | `src/lib/rate-limit/policy.ts` changed; the sign-in limit per address (30 per 15 minutes), sign-up and password reset are as in Phase 7 |
| Slugs after publishing | Keep: slugs may change, the old address redirects | Unchanged |

## The three Cloudflare decisions

The owner asked for the best choice. Reasons below come from the OpenNext and Cloudflare documentation (checked 2026-11-25).

**1. Images: use the Cloudflare Images binding.** One setting in `wrangler.jsonc` (`"images": {"binding": "IMAGES"}`). `next/image` keeps working exactly as written; the adapter asks Cloudflare for the right size and format, and it respects the Supabase address already allowed in `next.config.ts`. No code, no custom loader, no dashboard zone setting, and it works on the free `*.workers.dev` address before the domain is connected. The first 5,000 unique resized images each month are free (one original in three sizes counts as three). Beyond that, new sizes fail on the free plan until you buy the paid Images plan ($0.50 per extra 1,000). A shop with a few hundred product photos is far below the limit. The custom-loader alternative needs a domain on Cloudflare and a dashboard setting, and gives no benefit here.

**2. Shared-content cache: store it nowhere for launch.** Cloudflare's documentation says server-rendered pages "work out of the box without any caching config", and all ShoktiFoods pages are rendered per request. The Phase 7 cache (header and footer data kept for 5 minutes) would need an R2 bucket, a Durable Object queue and a D1 table to work properly on Cloudflare, plus a card for R2. For a new shop the gain is a few tens of milliseconds, and the cost is more setup and slower updates. So `wrangler.jsonc` sets `SHARED_CONTENT_CACHE=off`: header and footer data is read from the database on every request, and an admin change shows at once. Prices, stock and payment numbers were never cached. To turn the cache back on later, see "Later" below.

**3. One SQL file: `supabase/setup/all-in-one.sql`.** Built by `npm run sql:bundle` from the 24 migrations plus `seed.sql`, in order (about 72 KB). It starts with a guard that stops at once if the shop tables already exist, and ends with a "Setup finished" row. `npm test` fails if the file is out of date, so a new migration cannot be forgotten. Paste it into a new, empty Supabase project once. For a project that already has Phases 1 to 7 applied, run only new migration files.

## Launch steps (in this order)

1. **Supabase project.** Create a new project. Authentication > URL configuration: set the Site URL to your final address (for example `https://shoktifoods.com`) and add `https://shoktifoods.com/**` (and the same with your `workers.dev` address while testing) to the redirect list, so the e-mail links of sign-up and password reset can come back to the site (the site's own landing page is `/auth/callback`). Other auth options: `docs/phase-3/01-architecture.md`.
2. **Database.** SQL Editor > New query > paste all of `supabase/setup/all-in-one.sql` > Run. The last row says "Setup finished". If it shows an error, send me the text; nothing else is needed from you.
3. **Keys.** Settings > API: copy the project URL, the publishable key and the secret key (the secret key never goes into the browser or into GitHub).
4. **Owner.** After step 7 the site is online: sign up on it, confirm the e-mail, then run `supabase/setup/make-owner.sql` in the SQL editor (put your e-mail in it). Open `/admin`.
5. **Images and policy pages.** On any computer with Node 20.9 or newer, with a `.env.local` holding the three keys: `npm install`, `npm run seed:media` (logo and category photos), `npm run seed:pages`, then, after reading the drafts in the admin panel, `npm run publish:pages`.
6. **GitHub.** Push the project (the `.gitignore` already keeps `.env*`, `.dev.vars`, `.open-next/` and `.wrangler/` out).
7. **Cloudflare.** Workers & Pages > Create > import the GitHub repository. Build command: `npx opennextjs-cloudflare build`. Deploy command: `npx opennextjs-cloudflare deploy`. (If the screen offers other wording, the two commands are the same as `npm run cf:deploy`.) Add these as variables (both as build variables and as runtime variables, to be safe): `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; and as secrets: `SUPABASE_SECRET_KEY` and, if you want an e-mail to yourself for each order, `RESEND_API_KEY` and `ORDER_EMAIL_FROM` (`ORDER_EMAIL_TO` is optional). Do not set `SHARED_CONTENT_CACHE` here; `wrangler.jsonc` already sets it. `NEXT_PUBLIC_*` values are fixed into the site when it is built, so after changing one, deploy again. The Worker name `shoktifoods` in `wrangler.jsonc` must match the name of the Cloudflare project.
8. **Domain and HTTPS.** Worker > Settings > Domains & routes > add `shoktifoods.com` (the domain must use Cloudflare DNS). HTTPS is automatic. Then set `NEXT_PUBLIC_SITE_URL` to the final address and deploy again (the sitemap, canonical links and hreflang are built from it).
9. **Smoke test the live address:** `node scripts/qa/smoke.mjs https://shoktifoods.com`. It also catches a wrong `NEXT_PUBLIC_SITE_URL`. Then the checks in `docs/phase-7/01-seo-performance-qa.md` (database check scripts, Lighthouse on a phone, Rich Results Test).
10. **Search Console.** Add the domain, submit `https://shoktifoods.com/sitemap.xml`.
11. **Analytics.** Cloudflare dashboard > Web Analytics > add the site (cookie-free). The browser security policy already allows it. If the screen asks for a snippet, send it to me instead of pasting it.
12. **Logs and errors.** `observability` is on, so every request and error is in Workers > shoktifoods > Logs without extra code. Check it after the first orders. (Sentry was named in the plan as an option; it is not needed to launch.)
13. **Backups.** The Supabase free plan keeps no backups. The project now makes its own encrypted copies on GitHub (database every day, images every week): follow `docs/phase-8/03-backup.md` once, run both workflows by hand, and do one restore drill before real orders arrive. A paid Supabase plan adds its own daily backups; the weekly CSV export from the Table Editor is no longer needed.

## Launch acceptance (plan section 14)

| Criterion | Where it stands |
|---|---|
| English default, Bengali toggle on all major pages | Built (Phases 3 to 6); check on the live site |
| Home, category, product, cart, checkout responsive | Built; new header, bottom bar and footer drawn and checked as pictures at 390 px and 1280 px; check on a real phone |
| Data from the database; admin manages products, categories, stock, orders | Built (Phases 4 to 6) |
| Checkout totals and stock checked on the server | Built (Phase 5); run `supabase/tests/03-order-checks.sql` |
| RLS and authorization | Built; run `supabase/tests/01-access-checks.sql` |
| Metadata, canonical, hreflang, sitemap, robots, structured data | Built (Phases 4 and 7); smoke test and Google's tool |
| Core Web Vitals | Lighthouse on the live address, mobile |
| Payment and delivery tested | Cash on delivery and transaction ID: place real test orders |
| Policies and real contact details published | Drafts approved; `npm run publish:pages`; contact details in admin settings |
| No emoji, no placeholder content | `npm run check` refuses emoji in source; check the live text |

## Design revision (from the owner's UI/UX file)

| In the file | Done | Note |
|---|---|---|
| Deep green `#1F5A3D`, off-white page `#F2EFE7`, white cards with `#DDD8CB` border, text `#1C231F` / `#5B645E`, one terracotta accent | Yes (`globals.css`, `design-tokens.json`, `docs/phase-2/02-design-system.md`) | Accent darkened to `#B84E27` and muted text to `#5F6963` so small text reaches 4.5:1 contrast; tested |
| Header: menu and logo side by side (left), track order and cart (right) with badge, full-width search below | Yes | Language switch stays in the header. Track order is a van icon beside the menu button on phones and in the icon row on desktop (`docs/phase-8/02-wishlist-track-order.md`) |
| Bottom bar of four | Yes: Shop, Wishlist, Cart, Account | Home is the logo (Home was in the bar before the wishlist was added). Hidden on the product page (purchase bar) and in checkout |
| One floating contact button (WhatsApp) | Yes | Drawn only when a valid WhatsApp number is saved in admin settings |
| Deep green full-width band in the middle | Yes: the brand story section | Appears when the owner writes the story |
| Product card: discount badge top left, full-width solid green button | Yes (terracotta badge) | Button says "View details" (confirmed in Phase 5); heart icon top right saves to the wishlist |
| Footer complete and well designed | Yes | See `docs/phase-2/03-page-layouts.md`, "Phase 8 revision" |
| Hero slider and two small promo banners side by side | Dropped (owner, 2026-11-26) | Not needed. The one hero image slot and one campaign banner stay as they are |
| Category cards as a horizontal scroll | Dropped (owner, 2026-11-26) | The five approved photo tiles are kept |
| No gradients, glow, glass, blurry shadows; one radius; Lucide-style stroke icons; no emoji | Yes | Radius 10 and 12 as before; new icons follow the same stroke style |

## Later (optional, not needed to launch)

To keep the shared-content cache on Cloudflare, follow "Small site using revalidation" in the OpenNext Cloudflare caching guide: an R2 bucket (`NEXT_INC_CACHE_R2_BUCKET`), a Durable Object queue (`NEXT_CACHE_DO_QUEUE`) and a D1 database (`NEXT_TAG_CACHE_D1`) in `wrangler.jsonc`, the matching three entries in `open-next.config.ts`, and remove `SHARED_CONTENT_CACHE`. `tests/cloudflare-config.test.ts` checks that the config file and `wrangler.jsonc` agree.

## Not verified (do this first)

`npm install` (new packages `@opennextjs/cloudflare` and `wrangler`; I could not check that `^1.20.15` is the version you get), `npm run verify`, `npm run cf:preview`, the first Cloudflare build (watch the Worker size limit of your plan), the Images binding in a live page, `wrangler.jsonc` accepted as written, the paste of `all-in-one.sql` into the SQL editor, and the new components in a real browser (only a static picture was drawn from the same classes). Send me any error text.
