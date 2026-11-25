# 01 - Project Understanding

Source: `docs/ShoktiFoods_Website_Development_Plan.md` (v1.0), the uploaded logo, and the Shokti Foods Facebook page screenshot.

## 1. What is being built

ShoktiFoods.com is a premium online food store selling honey, ghee, jaggery, nuts and dry foods, plus other selected food products. The goal is a distinct, trustworthy, editorial-style food brand, not a generic marketplace clone.

- Default language: English (`/en`), with a Bengali toggle (`/bn`). Changed by the owner in Phase 5; it was Bengali by default before.
- Visual identity: white-first interface, green as the accent colour (primary `#176B45`).
- No emoji anywhere in the UI or content. SVG / Lucide icons only.
- Mobile-first. Fast on slower Android and mobile networks.

## 2. Stack (fixed by the plan)

Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui + Radix, Lucide, Supabase (PostgreSQL, Auth, Storage), Zod, React Hook Form, next-intl, Vercel, Sentry (or equivalent) and privacy-conscious analytics.

## 3. Rules that shape every later phase

| Area | Rule |
|---|---|
| Checkout | Prices, stock and totals are validated on the server. Client totals are never trusted. |
| Money | Integer minor units (poisha) or exact numeric. No floating point. |
| Orders | Order items store name, SKU, variant and price snapshots at purchase time. |
| Security | RLS on every exposed table. Service-role key stays server-side. Admin access is role-based and enforced in the database and on the server. |
| Data | Product, category and content data come from the database and the admin panel. Nothing is hardcoded in components. |
| Language | Every key string exists in Bengali and English. Missing translations follow a deliberate fallback policy, never silent mixing. |
| SEO | Server-rendered public pages, per-language canonicals, hreflang, sitemap, robots rules, valid JSON-LD with no fabricated ratings or prices. |
| Claims | No unsupported claims ("100% pure", "chemical-free", certifications). No disease treat/cure claims. |
| Payments | Online payment is confirmed only through the provider's server-side verification or webhook. A browser redirect is never proof of payment. |
| Performance | LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1, measured on real devices. |

## 4. Scope

MVP: bilingual storefront, category/listing/product pages, search, sort, filters, cart, checkout, COD plus one confirmed online payment if ready, order confirmation and history, admin for products/categories/inventory/orders, essential SEO and analytics.

Later: wishlist, comparison, coupon engine, loyalty, bundles/subscriptions, courier API, SMS/email automation, advanced analytics, recommendations, abandoned-cart recovery, PWA.

## 5. Roadmap

| Phase | Name | Deliverable |
|---|---|---|
| 1 | Discovery and brand assets | Approved requirements and content inventory |
| 2 | UX and visual design | Approved responsive design system and page layouts |
| 3 | Foundation and backend | Secure application foundation |
| 4 | Storefront frontend | Complete public storefront |
| 5 | Commerce functionality | End-to-end order flow |
| 6 | Admin dashboard | Operational admin dashboard |
| 7 | SEO, performance and QA | Launch-ready release candidate |
| 8 | Launch and improvement | Production website and improvement backlog |

## 6. Observations from Phase 1 review

These are points to settle with the owner. None of them change the plan; they affect content and design decisions.

1. **No codebase exists yet.** The working rules ("existing architecture", "reuse existing components", "never rewrite working modules") apply from Phase 3 onward. Phase 1 produces documents and brand assets only, so there is no application code to test.
2. **Unsupported claims on the current Facebook page.** The tagline says "খাঁটি অর্গানিক খাবার" and the bio mentions "বিশুদ্ধতা". The plan forbids publishing such claims without evidence. The owner must either provide evidence or accept neutral wording.
3. **Reviews.** The Facebook page shows 1 review. The plan allows verified reviews only, so the homepage feedback section stays hidden until real verified-purchase reviews exist. No `AggregateRating` structured data until then.
4. **Two logo treatments.** The supplied logo is a green house with leaves and a cart. The Facebook profile photo is a circular badge with food photography. The owner needs to confirm which one is the approved mark.
5. **Logo file is raster.** The supplied PNG is 1755 x 896 px with gradients. A vector master is needed for a clean favicon, compact mobile mark and print use.
6. **Muted colour fails contrast.** `#87938A` is 3.20:1 on white and 2.96:1 on pale sage. It does not meet the 4.5:1 AA requirement for normal text. See `04-brand-assets.md` for a proposed replacement.
7. **Slug language.** The data model has `slug_bn` and `slug_en`. Bengali-script slugs become percent-encoded when copied. The owner and SEO approach should decide script vs transliteration before Phase 3.
8. **Delivery, payment and return policy are unknown.** Phase 5 and the policy pages depend on them. See `05-owner-confirmation-checklist.md`.
9. **"Always open" on Facebook.** Business hours and support hours are not published until confirmed.
10. **Build environment.** The sandbox used for this work has no network access, so `npm install`, builds and automated tests cannot run here. From Phase 3, the project is delivered as complete source, and install, lint, type-check and test commands are listed in `README.md` for the owner's machine or CI.
