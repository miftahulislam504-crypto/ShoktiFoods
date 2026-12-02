# ShoktiFoods.com

Premium online food store (honey, ghee, jaggery, nuts, dry food and other selected products).
English default with a Bengali toggle, warm off-white pages with deep green accents and white cards (revised in Phase 8), no emoji.

**Stack:** Next.js App Router, TypeScript, Tailwind CSS, Supabase. Hosting: GitHub and Cloudflare (decided 2026-11-24; the plan said Vercel). Database setup by running the `.sql` files in the Supabase SQL editor; Docker is not needed.

## Current status

Phase 1 is closed with open items. Phase 2 (design) is revised after owner feedback and waits for final approval. Phase 3 (foundation and backend) is built: Next.js project, bilingual routing, Supabase schema with RLS, authentication and roles, image storage. Phase 4 (storefront frontend) is built: header and footer, home, categories, shop with sort and filters, search, product pages, content pages, SEO metadata and structured data. Phase 5 (commerce) is built: cart, checkout with cash on delivery and transaction-ID payment, order creation with stock reservation, order confirmation, customer order history and order status rules. Phase 6 (admin dashboard) is built: orders, products, categories, stock, pages, banners, settings, reviews, customers, staff and an audit log, English by default with a Bengali toggle. Phase 7 (SEO, performance and QA) is built: sitemap and robots.txt, redirects when a slug changes, rate limiting, security headers, shared-content cache, and the check scripts and checklist to test it (`docs/phase-7/01-seo-performance-qa.md`). Phase 8 (launch) is built: Cloudflare settings, one SQL file for the Supabase SQL editor, the launch checklist (`docs/phase-8/01-launch.md`) and a design revision (new palette, header, phone bottom bar, floating WhatsApp button, complete footer), then a wishlist, a track-order page and automatic encrypted backups (`docs/phase-8/02-wishlist-track-order.md`, `docs/phase-8/03-backup.md`). The default language is English with a Bengali toggle. AI-written SEO text (Groq) is described in `docs/phase-9/02-ai-seo.md`. See `Progress.md` for status, `docs/phase-3/01-architecture.md` for the foundation, `docs/phase-4/01-storefront.md` for the storefront and `docs/phase-5/01-commerce.md` for commerce and `docs/phase-6/01-admin.md` for the admin panel.

## Folder layout

```
shoktifoods/
├── Progress.md                 Project status, decisions, change log
├── docs/                       Plan, phase 1-8 documents, design archive
├── src/                        Next.js app (app, features, lib, i18n, messages, components)
├── supabase/                   migrations, seed.sql, setup (all-in-one.sql, make-owner.sql), seed-assets, seed-content, dev (test products), tests (SQL checks), config.toml
├── scripts/                    seed and bootstrap scripts, project checks, qa (smoke test), sql (builds the one-file setup)
├── tests/                      unit tests (node:test via tsx)
└── public/icons/               Browser app icons only. No other images live in the repo.
```

## Delivery rule

At the end of every phase the complete project is delivered as one archive (`shoktifoods-phase-N.zip`).

## Working rules

1. Read only relevant files.
2. Follow the existing architecture.
3. Avoid unnecessary code changes.
4. Never rewrite working modules.
5. Reuse existing components.
6. Implement only the requested task.
7. Run relevant tests.
8. Update `Progress.md`.

Project rules added by the owner: no image in source code (images live in Supabase Storage and the database); source files stay under 150 lines.

## Launch

Hosting is GitHub plus Cloudflare Workers (OpenNext) with Supabase. No Docker. Database: paste `supabase/setup/all-in-one.sql` into the Supabase SQL editor (rebuild it with `npm run sql:bundle` after adding a migration). Step-by-step list: `docs/phase-8/01-launch.md`. On Cloudflare: `npm run cf:preview` (try it on your computer) and `npm run cf:deploy`.

## Setup (local development)

Needs Node 20.9 or newer and the Supabase CLI (`npx supabase`).

```bash
npm install
cp .env.example .env.local          # fill in values
npx supabase start                  # local database, auth, storage (needs Docker)
npx supabase db reset               # applies supabase/migrations and seed.sql
npm run types:generate              # writes src/types/database.ts
npm run seed:media                  # uploads the category photos to Storage (the logo is a file in public/brand)
npm run seed:pages                  # inserts policy pages as drafts
npm run publish:pages               # makes the reviewed policy pages public
# optional, development only: three marked test products
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/dev/sample-products.sql
npm run dev                         # http://localhost:3000  (redirects to /en)
```

Make yourself the Owner: sign up at `/en/auth/sign-up`, confirm the email (local emails are at http://127.0.0.1:54324), copy your user id from Supabase Studio (Authentication, Users), then `npm run bootstrap:owner -- <user-id>`. Open `/admin` (English; the toggle in the header switches to Bengali). A Manager is added later by the Owner on the Staff page.

Optional: set `RESEND_API_KEY` and `ORDER_EMAIL_FROM` (see `.env.example`) to get an e-mail for every new order.

For a hosted Supabase project: `npx supabase link --project-ref <ref>` then `npx supabase db push`, and set the auth options listed in `docs/phase-3/01-architecture.md`.

## Commands

| Command | Does |
|---|---|
| `npm run dev` / `build` / `start` | Run, build, serve |
| `npm run check` | File size limit, no hardcoded images, migration safety |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |
| `npm run verify` | All four checks above |
| `npm run qa:smoke -- <address>` | Fetches the main pages of a running site and checks SEO, structured data, robots.txt, sitemap and headers |

The database checks are in `supabase/tests/` (paste each into the Supabase SQL editor; see its README).
