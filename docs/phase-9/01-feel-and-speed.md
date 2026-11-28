# Phase 9: feel and speed

Goal: the shop should feel as quick and smooth as a native app on a phone, with no new libraries and without
changing the owner's palette (`design-tokens.test.ts` guards the colours).

## What was added

| Area | Change | Where |
| --- | --- | --- |
| Look | Frosted (glass) header, soft shadow once the page scrolls | `.glass-header` in `globals.css`, `TopBar.tsx` |
| Motion | Cards rise in on scroll (CSS only), shimmer loading, badge pop, WhatsApp ring, press feedback | `globals.css`, `Button.tsx` |
| Instant feedback | Thin progress bar the moment a link is tapped | `RouteProgress.tsx` |
| Buying | "Add to cart" on single-size cards, slide-in cart with free-delivery bar | `QuickAdd.tsx`, `CartDrawer*.tsx`, `features/cart/` |
| Pictures | Images fade in over the soft frame instead of popping in | `FadeImage.tsx` |
| Prefetch | Product cards prefetch only on touch, hover or focus (not all 100 on the home page) | `IntentLink.tsx` |
| Loading shells | `loading.tsx` for the store, product and category pages, so navigation shows a page at once and the shell can be prefetched | `src/app/[locale]/(store)/**/loading.tsx` |

Everything animated respects `prefers-reduced-motion`. Scroll-driven effects (card reveal, header shadow) are
progressive: browsers without support show the page normally.

## Measuring with Lighthouse

```bash
npm install
npm run lighthouse        # builds, starts the site, audits /en, /bn, /en/shop, /en/cart three times each
```

Reports are written to `.lighthouseci/`. The budgets are in `lighthouserc.json`: accessibility at least 0.95 and
layout shift at most 0.1 fail the run; performance, LCP (2.5 s), blocking time (300 ms), SEO and best practices
only warn. The site needs `.env.local` (Supabase) to render.

`next start` is not the Cloudflare Workers runtime. For numbers that match what customers get, run the same
audit against the deployed preview: `npx @lhci/cli@0.14.0 collect --url=https://<your-preview>.workers.dev/en`
(or use PageSpeed Insights on the live URL). Test on "mobile" (the default), not desktop.

## Not done yet (needs the database)

A true blur-up placeholder needs a tiny preview stored for every picture. That means a new column on
`media_assets`, a step in the admin upload that creates it, a change to the `product_listing` view and a backfill
for existing pictures. One neutral placeholder for all pictures would look the same as the soft frame that is
already there, so it was left out. `FadeImage` gives the smooth arrival without database changes.
