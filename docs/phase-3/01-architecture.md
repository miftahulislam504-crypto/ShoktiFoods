# Phase 3 - Foundation and Backend

What exists after Phase 3: the Next.js project, bilingual routing, the Supabase schema with row level security (RLS), authentication with staff roles, Storage for images, and checks that keep the code small and image-free.

## Rules set by the owner in this phase

1. **No image in source code.** Every image (logo, category, product, banner) is a file in Supabase Storage with a row in `media_assets`. Code stores only the record. Replacing an image never needs a deploy. Browser-required app icons (`public/icons`) are the only static images.
2. **Small source files.** Hard limit of 150 lines per file, enforced by `npm run check`.

## Stack and layout

Next.js 15 App Router, TypeScript, Tailwind CSS 4, next-intl, Supabase (Postgres, Auth, Storage), Zod. Versions are pinned loosely in `package.json`; `package-lock.json` is created by the first `npm install`.

```
src/app/[locale]/        storefront pages under /bn and /en (home, auth)
src/app/admin/           admin shell, role-gated, no language prefix, Bengali only
src/app/auth/callback/   email-link landing (confirm account, reset password)
src/features/            auth (actions, schemas), catalog, content queries
src/lib/                 env, supabase clients, auth/roles, media, i18n helpers, seo
src/i18n/                locales, routing, request config, navigation
src/messages/            bn.json, en.json (same keys, checked by a test)
supabase/migrations/     13 SQL files in dependency order
supabase/seed.sql        categories and settings (editable later in admin)
supabase/seed-assets/    seed input only: logo and category photos (not used by the site)
supabase/seed-content/   draft policy pages, Markdown, bn and en
scripts/                 seed and bootstrap scripts, project checks
```

## Languages

- `/bn/...` and `/en/...`; `/` goes to the saved language (cookie `NEXT_LOCALE`) or Bengali. Browser language detection is off so first-time visitors always get Bengali.
- One Latin-script slug per item, shared by both languages (owner decision), so `hreflang` pairs differ only by the prefix. `localeAlternates()` makes canonical and hreflang; each language is canonical to itself.
- Translated content is stored as `*_bn` / `*_en` columns. Names are required in both languages. Optional text has **no cross-language fallback**: a missing translation hides that block (`pickLocalized`).

## Data model

| Area | Tables |
|---|---|
| Access | `staff_roles`, `audit_logs` |
| Media | `media_assets` (files in Storage bucket `media`) |
| Customers | `profiles` (auto-created on sign-up), `addresses` |
| Catalog | `categories`, `products`, `product_images`, `product_variants`, `product_attributes`, `inventory`, view `variant_availability` |
| Commerce | `orders`, `order_items`, `order_status_history`, `payments` |
| Content | `site_settings`, `banners`, `pages` |

Rules built into the schema: prices are `bigint` poisha (`*_minor`), never floats; order lines copy name, SKU, label and price at purchase time; `total = subtotal - discount + delivery` is a table check; a transaction ID is unique per wallet; products and variants are archived, never deleted; order status changes write `order_status_history` automatically.

## Access control (RLS)

Every table has RLS enabled and at least one policy; `npm run check` fails otherwise.

| Who | Can |
|---|---|
| Visitor (anon) | Read published categories, products, variants, images, attributes, active banners, published pages, public settings, media records, `variant_availability`. Nothing else. No writes. |
| Customer | Read and edit own profile (name, phone, language only) and addresses. Read own orders, items, history, payments. |
| Staff (Owner, Manager) | Manage catalog, inventory, media, banners, pages, settings. Read all orders and customers. Change order status and verify payments (only those columns). |
| Owner only | Add, change and remove staff roles (audited). |
| Nobody in the browser | Create orders or change prices, totals, transaction IDs. Orders are created by trusted server code in Phase 5. |

Roles live in `staff_roles`, never in user-editable metadata. The admin layout hides the panel from non-staff (404) but the database is the real guard; every admin Server Action must re-check.

## Authentication

Email and password with Supabase Auth: sign up (email confirmation), sign in, forgot and reset password, sign out. Messages never reveal whether an email has an account. `next` redirect targets are validated (`safeNextPath`). Sessions refresh in middleware using `getUser()` (verified with the auth server).

Hosted Supabase settings to match `supabase/config.toml`: Site URL and redirect `https://<domain>/auth/callback`, email confirmation on, minimum password length 8 with letters and digits, custom SMTP before launch (the built-in sender is rate limited).

## Images

Upload goes to Storage `media/<folder>/<name>.<hash>.<ext>` and a `media_assets` row. Category photos are `categories.image_id`. (Phase 9: the logo is no longer in the database; it is the file `public/brand/shoktifoods-logo.webp`, named in `src/lib/brand-logo.ts`.) `next/image` loads them from the Supabase public URL (allowed in `next.config.ts`). The bucket is public for reading by URL, only staff can list, upload or delete, SVG is refused, 5 MB limit.

## Not in Phase 3 (and where it goes)

| Item | Phase |
|---|---|
| Designed homepage, category and product pages | 4 |
| Cart, checkout, order creation function, payment flow | 5 |
| Admin screens, image upload UI, role screens | 6 |
| Rate limiting, CSP, sitemap, robots, structured data, RLS test suite | 7 |
| Generated Supabase types (`npm run types:generate`) | after first local DB start |
