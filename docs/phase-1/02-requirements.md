# 02 - Requirements (Draft for approval)

Status key: **Plan** = specified in the plan, **Owner** = needs an owner decision before the relevant phase.

## 1. Functional requirements

### Storefront (Phase 4)
| ID | Requirement | Source | Status |
|---|---|---|---|
| FR-01 | Homepage sections: announcement strip, navigation, banner image (database, hidden when none), category tiles, featured products, brand story, campaign area, reviews, articles, newsletter, footer. No hero text card and no delivery/return/payment/support block (owner decision) | Plan 3.1; owner | Decided |
| FR-02 | Announcement strip and campaign area editable from admin; campaign area hidden when no active campaign | Plan 3.1 | Plan |
| FR-03 | Listing page: breadcrumbs, count, sort (featured, newest, price asc/desc), filters (category, price, availability, attributes), crawlable pagination, empty and no-result states, filter/sort state in URL | Plan 3.2 | Plan |
| FR-04 | Product page: gallery with zoom, summary, price and valid previous price, variants, stock, quantity, add to cart, buy now, delivery/payment info, description, specs, verified origin/ingredients/storage, reviews, related products, breadcrumbs, Product structured data | Plan 3.3 | Plan |
| FR-05 | Discount shown only when a valid original price exists | Plan 3.1 | Plan |
| FR-06 | Search across products | Plan 15 | Plan |
| FR-07 | Language toggle with persistence; `/bn` and `/en` routes; `/` resolves to Bengali | Plan 4 | Plan |

### Commerce (Phase 5)
| ID | Requirement | Source | Status |
|---|---|---|---|
| FR-10 | Cart (drawer or page): quantity update, remove, subtotal, delivery charge, total | Plan 3.4 | Plan |
| FR-11 | Checkout: name, phone, address, optional note, district/area where needed; guest checkout supported | Plan 3.4 | Plan |
| FR-12 | Server-side validation of price, stock and totals; transactional order creation and stock reservation | Plan 3.4, 6 | Plan |
| FR-13 | Order confirmation page with order number and support info | Plan 3.4 | Plan |
| FR-14 | Payment methods: Cash on Delivery and transaction-ID payment via bKash and Nagad (manual verification in admin). Online gateway later | Plan 12, 15; owner decision | Decided |
| FR-15 | Flat delivery charge of 120 taka nationwide; free delivery when the order subtotal is 2,999 taka or more (threshold editable in admin) | Plan 12; owner decision | Decided |
| FR-17 | Admin verifies transaction-ID payments; transaction IDs are unique | Owner decision | Decided |
| FR-36 | New-order email to the owner plus dashboard view | Owner decision | Decided |
| FR-18 | Order cancellation rule: cancel any time before dispatch, refund of verified wallet payments, 7-day return after delivery. Drafted by the assistant, to be confirmed by the owner | Owner asked assistant to write it | Draft |
| FR-19 | All images (logo, categories, products, banners) are stored in Supabase Storage and the database, never in source code; source files stay under 150 lines | Owner decision | Decided |
| FR-16 | Order status flow with recorded history; labels configurable | Plan 7, 12 | Plan |

### Customer account (Phase 3 and 5)
| ID | Requirement | Source | Status |
|---|---|---|---|
| FR-20 | Sign in / sign up with Supabase Auth, password reset, secure sessions | Plan 3.5 | Plan |
| FR-21 | Profile, saved addresses, order history, order details and status | Plan 3.5 | Plan |
| FR-22 | Review submission only for eligible purchases; moderated in admin | Plan 3.5, 7 | Plan |

### Admin (Phase 6)
| ID | Requirement | Source | Status |
|---|---|---|---|
| FR-30 | Dashboard: total/today orders, sales summary, pending orders, low stock, recent activity | Plan 7 | Plan |
| FR-31 | Product management: create, edit, archive, publish; bn/en fields; image upload and reorder; variants, SKU, price, discount, stock; SEO fields; preview | Plan 7 | Plan |
| FR-32 | Category and collection management with bn/en labels and slugs | Plan 7 | Plan |
| FR-33 | Order management: search, filter, status update with history, print/export | Plan 7 | Plan |
| FR-34 | Content management: homepage sections, banners, About/Contact/FAQ/policies, articles, reviews, delivery/support info | Plan 7 | Plan |
| FR-35 | Roles: Owner/Super Admin, Manager, Order Operator, Content/Product Editor, least privilege; audit log for sensitive actions | Plan 7, 6 | Plan |

## 2. Non-functional requirements

| ID | Requirement | Source |
|---|---|---|
| NFR-01 | Core Web Vitals: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1 (field data) | Plan 8.5 |
| NFR-02 | Responsive at mobile, tablet and desktop; no horizontal overflow; tested on common Android widths and slow networks | Plan 3.6, 9 |
| NFR-03 | Accessibility: labels, keyboard navigation, visible focus, WCAG contrast and touch-target size, reduced-motion support | Plan 9 |
| NFR-04 | Security: RLS, input validation (Zod), rate limiting on sensitive endpoints, verified payment webhooks, secure uploads, secrets out of source control | Plan 13 |
| NFR-05 | Reliability: database backups with a tested restore, migrations in version control, error monitoring, monitoring of failed orders and payment discrepancies | Plan 13 |
| NFR-06 | SEO: unique title/description, canonical per language, hreflang, sitemap, robots, JSON-LD, 301 on slug change, correct 404/410 | Plan 8 |
| NFR-07 | Timestamps stored in UTC and displayed in local time (Asia/Dhaka) | Plan 6 |
| NFR-08 | No emoji and no placeholder content in production | Plan 1, 14 |

## 3. Out of scope for MVP

Wishlist, product comparison, advanced coupons, loyalty, bundles/subscriptions, courier API tracking, automated SMS/email, advanced analytics, recommendations, abandoned-cart recovery, PWA features.

## 4. Launch acceptance criteria (from Plan 14)

- [ ] English default and Bengali toggle work across all major pages (owner changed the default in Phase 5)
- [ ] Homepage, category, product, cart and checkout are responsive
- [ ] Product, price and inventory data come from the database
- [ ] Admin can manage products, categories, stock and orders
- [ ] Checkout totals and stock are validated on the server
- [ ] Customer data protected by authorization and RLS
- [ ] Metadata, canonicals, hreflang, sitemap, robots.txt verified
- [ ] Structured data is accurate
- [ ] No critical mobile overflow or blocking UI bugs
- [ ] Optimized images and acceptable Core Web Vitals on main pages
- [ ] Payment and delivery workflows tested
- [ ] Policies and real contact information published
- [ ] No emoji or generic placeholder content in the production interface

## 5. Open decisions that block later phases

| Decision | Blocks | Where tracked |
|---|---|---|
| Final product list and categories | Phase 2 content, Phase 4 | `03-content-inventory.md`, template CSV |
| Delivery areas and charges | Phase 5 | Checklist section D |
| Payment methods and merchant accounts | Phase 5 | Checklist section E |
| Return/refund policy | Phase 5, policy pages | Checklist section F |
| Approved logo and vector master | Phase 2 | Checklist section A |
| Product photography | Phase 2 design review, Phase 4 | Shot list in `03-content-inventory.md` |
| Slug script (Bengali vs transliterated) | Phase 3 | Checklist section B |
