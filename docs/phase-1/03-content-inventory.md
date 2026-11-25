# 03 - Content Inventory

Everything the site needs before Phase 4 content entry. "Owner" = the business must supply or confirm it. "Draft" = can be prepared by the project team for review. Nothing here is invented product data: prices, stock, origins and claims come only from the owner.

## 1. Categories (from the plan)

| Bengali | English | Proposed slug (key) | Status |
|---|---|---|---|
| মধু | Honey | `honey` | Names from plan, owner to confirm |
| ঘি | Ghee | `ghee` | Names from plan, owner to confirm |
| গুড় | Jaggery (Gur) | `jaggery` | Names from plan, owner to confirm |
| বাদাম ও ড্রাই ফুড | Nuts & Dry Foods | `nuts-dry-foods` | Names from plan, owner to confirm |
| অন্যান্য পণ্য | Other Products | `others` | Names from plan, owner to confirm |

Each category also needs: short SEO introduction (bn/en), category photo, SEO title and description (bn/en). Slug script (Bengali vs transliterated) is an open decision.

## 2. Product data fields

The owner fills `product-inventory-template.csv` (UTF-8 with BOM, opens correctly in Excel). One row per sellable variant. Prices are entered in taka; the database stores integer poisha.

Required per product: SKU, category, name (bn/en), short description (bn/en), variant/weight, price, stock. Optional but recommended: previous price (only if a real earlier price existed), origin, ingredients, storage and usage notes (only verified facts), photo file names, featured flag.

Rules: no copying supplier text; no health or purity claims without evidence; discounts only with a valid original price.

## 3. Pages and routes

| Route (per locale) | Page | Content source | Needs |
|---|---|---|---|
| `/` -> `/bn` | Home | Admin sections + catalog | Hero copy and photo, category photos, brand story, trust info |
| `/shop` | All products | Catalog | Category intro texts |
| `/categories/[slug]` | Category listing | Catalog | Intro text and SEO per category |
| `/products/[slug]` | Product detail | Catalog | Full product data and photos |
| `/search` | Search results | Catalog | UI strings |
| `/cart` | Cart | Session | UI strings |
| `/checkout` | Checkout | Session | Delivery areas and charges, payment methods |
| `/checkout/confirmation` | Order confirmation | Order | Support contact info |
| `/account/*` | Profile, addresses, orders | Customer | UI strings |
| `/about` | About | CMS | Brand story, real photos |
| `/contact` | Contact | CMS | Confirmed phone, WhatsApp, email, address, hours |
| `/articles`, `/articles/[slug]` | Editorial | CMS | Articles (see section 6) |
| `/faq` | FAQ | CMS | Questions and answers |
| `/privacy`, `/terms`, `/delivery-policy`, `/return-refund-policy` | Policies | CMS | Owner rules; legal review before launch |

Private routes (cart, checkout, account, admin) are excluded from indexing.

## 4. Business contact data (from the Facebook page screenshot, to be confirmed)

| Item | Value shown on Facebook | Status |
|---|---|---|
| Phone | 01632-352550 | Confirmed correct by owner |
| WhatsApp | +880 1632-352550 | Owner to confirm |
| Email | shoktifoods@gmail.com | Owner to confirm |
| Location | Belkuchi, Sirajganj, Bangladesh | Owner to confirm full address |
| Hours | "Always open" | Real support and order hours needed |
| Page | Shokti Foods (53 followers) | Page URL needed for social links |

## 5. Interface strings (`messages/bn.json`, `messages/en.json`)

Namespaces to translate: `common`, `nav`, `home`, `shop`, `product`, `cart`, `checkout`, `account`, `auth`, `orders` (status labels), `reviews`, `footer`, `newsletter`, `errors`, `empty-states`, `seo`, `policies`, `language`.

Locked wording from the plan: primary CTA "পণ্য দেখুন", secondary CTA "আমাদের সম্পর্কে", navigation Home / Shop / Categories / About / Contact. Bengali is written first; English is translated from it, not machine-pasted.

Proposed order statuses (labels configurable in admin): pending, confirmed, processing, dispatched, delivered, cancelled. Proposed payment statuses: unpaid, pending verification, paid, failed, refunded. These are proposals for owner review.

## 6. Editorial content clusters (from Plan 8.4)

| Cluster | Topics |
|---|---|
| মধু | Types, storage, usage, buying guide |
| ঘি | Product introduction, storage, cooking use |
| গুড় | Types, seasonal collection, usage |
| বাদাম ও ড্রাই ফুড | Nutrition facts, storage, recipes |

Keyword research (Bengali and English search intent) must happen before copy is written. Nutrition or health statements need evidence, careful wording and legal review. No statement that a product treats or cures a disease.

## 7. Homepage content blocks

| Block | Needs from owner | Status |
|---|---|---|
| Announcement strip | Current notice text | Owner |
| Hero | One Bengali headline, short description, real photo | Draft copy + owner photo |
| Category tiles | 5 category photos | Owner photo |
| Featured products | Choice of featured SKUs | Owner |
| Brand story / quality | Real sourcing and selection process, verifiable facts only | Owner |
| Campaign feature | Optional seasonal item | Hidden when none |
| Trust and service | Delivery, support, payment, return policy (only real services) | Owner |
| Customer feedback | Verified reviews only | Hidden until real reviews exist |
| Editorial | 2-3 launch articles | Draft + owner review |
| Newsletter | Consent text and privacy link | Draft |
| Footer | Short brand statement, links, contact | Draft |

## 8. Photography shot list (proposed standards)

| Shot | Purpose | Quantity |
|---|---|---|
| Hero photograph, natural light | Homepage hero | 1-3 |
| Category photographs | Category tiles and listing headers | 5 |
| Product main shot | Cards and gallery (consistent crop and background) | 1 per product |
| Product detail shots (label, texture, pack) | Gallery and zoom | 2-3 per product |
| In-use / serving shot | Product page and articles | 1 per product where relevant |
| Brand / sourcing / packing photos | About and brand story | As available |

Proposed technical standard (to confirm in Phase 2): original files at least 2000 px on the long edge, sRGB, consistent aspect ratio for product cards, descriptive file names, no watermarks, no stock imagery at launch.

## 9. SEO content per page

Unique title and meta description in Bengali and English, Open Graph image, canonical per language, hreflang pair, one H1, descriptive image alt text. Structured data: Organization, WebSite, BreadcrumbList, Product + Offer, Article. Review/AggregateRating only after genuine reviews exist.

## 10. Updates after owner review (Phase 2)

- Hero headline: the draft was removed by the owner. The hero keeps a headline slot that the owner fills (editable in admin). No replacement copy is invented.
- Category photos: supplied by the owner as one collage; cropped into five category images (`public/images/categories/`). See the README in that folder.
- Product photos: uploaded by the owner through the admin panel, not supplied up front.
- Certificates: owner will add them later. Certificate fields stay optional and hidden until filled.
- Facebook page link: https://www.facebook.com/share/19pCYUmuHD/ (for footer and contact social links; stored in admin site settings).
- Payment wallets for transaction-ID payments: bKash and Nagad. Numbers are entered in admin.
- Free delivery: orders of 2,999 taka or more.
