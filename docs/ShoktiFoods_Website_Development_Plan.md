# ShoktiFoods.com --- Website Development & Design Plan

**Project type:** Premium e-commerce website\
**Brand direction:** Modern, trustworthy, fresh, premium food
marketplace\
**Default language:** English (owner changed this from বাংলা in Phase 5; বাংলা is the toggle)\
**Additional language:** English (language toggle)\
**Primary colors:** White and Green\
**Core stack:** Next.js + Supabase\
**Document version:** 1.0

------------------------------------------------------------------------

## 1. Project Vision

ShoktiFoods.com হবে একটি premium online food store, যেখানে মধু, ঘি, গুড়,
বাদাম, ড্রাই ফুড এবং অন্যান্য নির্বাচিত খাদ্যপণ্য বিক্রি করা হবে।

ওয়েবসাইটের লক্ষ্য শুধু পণ্য দেখানো ও অর্ডার নেওয়া নয়। লক্ষ্য হলো এমন একটি স্বতন্ত্র
ব্র্যান্ড অভিজ্ঞতা তৈরি করা, যা দেখতে পরিচ্ছন্ন, আধুনিক, বিশ্বাসযোগ্য এবং ব্যবহার
করতে অত্যন্ত সহজ।

### Design principles

-   White-first interface: পুরো ওয়েবসাইটের প্রধান background হবে সাদা।
-   Green brand identity: সবুজ হবে brand accent, CTA, selected state ও
    গুরুত্বপূর্ণ UI element-এর রং।
-   Editorial layout: সাধারণ e-commerce template-এর বদলে
    magazine/editorial-inspired composition।
-   Product-first storytelling: পণ্যের ছবি, উৎস, বৈশিষ্ট্য ও ব্যবহার
    সুন্দরভাবে উপস্থাপন।
-   Mobile-first experience: মোবাইলে shopping হবে দ্রুত, সহজ এবং
    frictionless।
-   Subtle motion: হালকা transition ও micro-interaction; অপ্রয়োজনীয়
    animation নয়।
-   No emoji: কোনো UI, icon, heading বা content-এ emoji ব্যবহার করা যাবে
    না। প্রয়োজন হলে SVG/Lucide icon ব্যবহার করতে হবে।

------------------------------------------------------------------------

## 2. Brand Identity & Visual Design System

### 2.1 Color palette

  Token          Color       Usage
  -------------- ----------- --------------------------------------
  Primary        `#176B45`   Primary button, links, active states
  Primary dark   `#105336`   Hover, strong emphasis
  Background     `#FFFFFF`   Main page background
  Soft green     `#EAF3EA`   Selected sections, subtle panels
  Pale sage      `#F4F7F2`   Alternate section background
  Heading        `#25372D`   Main headings
  Body           `#536258`   Paragraphs and descriptions
  Border         `#E5EBE5`   Dividers, card borders
  Muted          `#87938A`   Secondary labels

Color usage should remain restrained. The website must not become a
fully green interface. White should dominate; green should guide
attention.

### 2.2 Typography

-   Bengali: `Hind Siliguri` or `Noto Sans Bengali`.
-   English: `Inter` or `Manrope`.
-   Use a clear typographic scale for page title, section title, product
    title, price and body text.
-   Avoid overly bold typography and excessive uppercase labels.
-   Use locally hosted or optimized font files where practical to reduce
    layout shift.

### 2.3 Logo and brand usage

-   Use the approved ShoktiFoods logo as the primary brand mark.
-   Preserve the logo's proportions and clear space.
-   Prepare horizontal logo, compact mobile logo and favicon variants.
-   Do not recreate or distort the logo using text if the original asset
    is available.

### 2.4 Shape, spacing and surfaces

-   Use a consistent spacing scale based on 4px/8px increments.
-   Use medium corner radius for product cards and controls; avoid
    making every element pill-shaped.
-   Prefer thin borders and subtle shadows over heavy elevation.
-   Use generous whitespace and clear content grouping.
-   Buttons must have distinct default, hover, focus, disabled and
    loading states.

------------------------------------------------------------------------

## 3. Unique Frontend Design Direction

The website must not look like a generic marketplace template. It should
combine premium grocery commerce with an editorial food-brand aesthetic.

### 3.1 Homepage layout

1.  **Announcement strip**
    -   Small, low-height strip for delivery updates, offers or
        important notices.
    -   Content editable from the admin panel.
2.  **Main navigation**
    -   Logo on the left.
    -   Center/right navigation: Home, Shop, Categories, About, Contact.
    -   Search, account and cart actions.
    -   Language toggle: বাংলা / English.
    -   Sticky navigation may activate after scrolling, without
        occupying excessive screen space.
3.  **Hero section**
    -   Asymmetric editorial layout rather than a standard centered
        banner.
    -   One strong headline in Bengali.
    -   Short supporting description.
    -   Primary CTA: পণ্য দেখুন.
    -   Secondary CTA: আমাদের সম্পর্কে.
    -   High-quality real food photography with natural light.
    -   Avoid generic AI-looking gradients, excessive decorative shapes
        and stock-template compositions.
4.  **Category discovery**
    -   Visually distinct category tiles for মধু, ঘি, গুড়, বাদাম ও ড্রাই
        ফুড, অন্যান্য পণ্য.
    -   Use product/category photography, concise Bengali labels and
        clear navigation.
    -   Category layout should adapt to screen width.
5.  **Featured products**
    -   Curated product grid with product image, name, short attribute,
        price and add-to-cart action.
    -   Show discount only when a valid original price exists.
    -   Use consistent image ratios and restrained card styling.
6.  **Brand story / quality section**
    -   Explain the brand's approach to product selection, quality and
        customer trust.
    -   Use real brand photography where available.
    -   Do not publish unsupported claims such as "100% pure",
        "chemical-free" or certifications without evidence.
7.  **Seasonal / campaign feature**
    -   Admin-controlled campaign area for seasonal products, gift packs
        or special collections.
    -   Campaign should not dominate the page when no active campaign
        exists.
8.  **Trust and service information**
    -   Delivery information, customer support, payment options and
        return policy.
    -   Present only services that the business actually provides.
9.  **Customer feedback**
    -   Display verified reviews only.
    -   Include review moderation in admin panel.
10. **Editorial content**
    -   Articles about food storage, product knowledge, recipes and
        ingredient guides.
    -   Link articles to relevant product/category pages for SEO and
        discovery.
11. **Newsletter / updates**
    -   Optional email subscription with consent and clear privacy
        information.
12. **Footer**
    -   Logo and short brand statement.
    -   Shop categories, customer support, policies and social links.
    -   Contact details and copyright information.

### 3.2 Product listing page

-   Breadcrumb navigation.
-   Category title and short SEO introduction.
-   Product count.
-   Sorting: featured, newest, price low-to-high, price high-to-low.
-   Filters: category, price range, availability and relevant product
    attributes.
-   Responsive product grid.
-   Pagination or crawlable paginated URLs; avoid an
    infinite-scroll-only implementation.
-   Empty state and no-results state.
-   Preserve filter and sort state in URL query parameters where
    appropriate.

### 3.3 Product details page

Each product page should include:

-   High-resolution product gallery with zoom.
-   Product name and concise summary.
-   Current price and valid previous price, if discounted.
-   Weight/size or available variants.
-   Stock availability.
-   Quantity selector.
-   Add to cart and buy now actions.
-   Delivery and payment information.
-   Product description and specifications.
-   Ingredients, origin, storage instructions and usage information
    where relevant and verified.
-   Customer reviews.
-   Related products.
-   Breadcrumbs and Product structured data.

Product information must be editable from the admin dashboard. Do not
hardcode product data in frontend components.

### 3.4 Cart and checkout

-   Cart drawer or dedicated cart page.
-   Update quantity and remove items.
-   Show subtotal, delivery charge and total transparently.
-   Checkout form with customer name, phone, delivery address and
    optional order note.
-   District/area selection where delivery operations require it.
-   Order confirmation page with order number.
-   Clear order status and customer support information.
-   Validate prices and stock on the server; never trust
    client-submitted totals.
-   Guest checkout can be supported initially; account creation should
    not be mandatory unless business policy requires it.

### 3.5 Customer account

-   Sign in / sign up using supported Supabase Auth methods.
-   Profile and saved addresses.
-   Order history and order details.
-   Order status.
-   Review submission for eligible purchases.
-   Password reset and secure session handling.

### 3.6 Mobile experience

Mobile design is a first-class design target, not a compressed desktop
layout.

-   Compact header with logo, search and cart access.
-   Clear navigation that works with one hand.
-   Product cards sized for comfortable tapping.
-   Sticky add-to-cart area on product details where useful.
-   Checkout fields with appropriate keyboard types.
-   Avoid horizontal overflow, tiny text and oversized hero sections.
-   Test common Android screen widths and slower mobile networks.
-   Consider a mobile bottom navigation only if usability testing shows
    a real benefit.

------------------------------------------------------------------------

## 4. Language System: Bengali Default + English Toggle

### Requirements

-   Bengali will be the default language for first-time visitors.
-   A visible language toggle will switch between বাংলা and English.
-   Language selection should persist across pages and sessions.
-   Every key interface string must have both Bengali and English
    translations.
-   Product content, category names, policies, articles, SEO metadata
    and transactional messages should support both languages.
-   Do not mix Bengali and English unintentionally within the same
    interface.

### URL strategy

Use language-prefixed routes for reliable SEO and shareable pages:

-   Bengali: `/bn/...`
-   English: `/en/...`

The root `/` should redirect or resolve consistently to the Bengali
default.

Use `hreflang` annotations for corresponding Bengali and English pages,
and provide a canonical URL for each language version. Do not
canonicalize every English page to the Bengali page.

### Implementation

Use Next.js App Router with a structured localization approach, such as
`next-intl`, or an equivalent maintained solution.

Store translated product and editorial content in structured fields, for
example:

-   `name_bn`, `name_en`
-   `description_bn`, `description_en`
-   `slug_bn`, `slug_en`
-   `seo_title_bn`, `seo_title_en`
-   `seo_description_bn`, `seo_description_en`

If a translation is missing, define a deliberate fallback policy. Do not
silently show mixed-language content.

------------------------------------------------------------------------

## 5. Recommended Technology Stack

  -----------------------------------------------------------------------
  Layer                   Technology              Purpose
  ----------------------- ----------------------- -----------------------
  Framework               Next.js App Router      SEO-friendly frontend
                                                  and server rendering

  Language                TypeScript              Type safety and
                                                  maintainability

  Styling                 Tailwind CSS            Custom responsive
                                                  design system

  UI primitives           Shadcn UI + Radix UI    Accessible foundations,
                                                  fully customized

  Icons                   Lucide React            Consistent SVG icons;
                                                  no emoji

  Backend                 Supabase                Managed backend
                                                  services

  Database                Supabase PostgreSQL     Products, orders,
                                                  customers and content

  Authentication          Supabase Auth           Customer and admin
                                                  authentication

  Storage                 Supabase Storage        Product and editorial
                                                  images

  Server data access      Supabase server client  Secure server-side
                                                  operations

  Validation              Zod                     Validate forms and
                                                  server inputs

  Forms                   React Hook Form         Reliable form handling

  Localization            next-intl               Bengali and English
                                                  routes/translations

  Deployment              Vercel                  Next.js hosting and
                                                  deployment

  Analytics               Privacy-conscious       Measure traffic and
                          analytics               conversion

  Error monitoring        Sentry or equivalent    Track production errors
  -----------------------------------------------------------------------

### Important architecture decisions

-   Use Server Components by default; use Client Components only where
    interaction requires them.
-   Use Server Actions or Route Handlers for trusted mutations and
    integrations.
-   Keep Supabase service-role credentials strictly server-side. Never
    expose them in browser code.
-   Enable Row Level Security (RLS) on all exposed tables.
-   Use typed database schemas and generated Supabase types.
-   Avoid unnecessary global state. Use local component state for local
    interactions and a small cart store only where required.
-   Cache public catalog/content carefully and revalidate after admin
    updates.
-   Keep checkout, inventory and order mutations server-authoritative.

------------------------------------------------------------------------

## 6. Supabase Database Plan

Suggested core tables:

### Catalog

-   `categories`
-   `products`
-   `product_images`
-   `product_variants`
-   `product_attributes`
-   `inventory`
-   `brands` (optional)
-   `collections`

### Commerce

-   `customers` or a profile table linked to `auth.users`
-   `addresses`
-   `carts` (optional if persistent server-side carts are required)
-   `cart_items` (optional)
-   `orders`
-   `order_items`
-   `payments`
-   `shipments`
-   `coupons`
-   `reviews`

### Content and administration

-   `pages`
-   `articles`
-   `banners`
-   `site_settings`
-   `navigation_items`
-   `admin_roles` or role claims managed securely
-   `audit_logs`

### Key data rules

-   Store money as integer minor units (for example, poisha) or use an
    exact numeric type; do not use floating-point arithmetic for prices.
-   Store order item name, SKU, selected variant and price snapshots at
    purchase time. Historical orders must not change when a product is
    edited.
-   Use unique SKUs where applicable.
-   Track stock changes through controlled inventory operations.
-   Use database transactions or secure server-side procedures for order
    creation and stock reservation.
-   Store timestamps in UTC and display them in the appropriate local
    timezone.
-   Use soft deletion or archival for products referenced by historical
    orders.

### Security and access

-   Public visitors can read only published products, categories and
    public content.
-   Customers can read and manage only their own permitted profile,
    addresses and orders.
-   Admin access must be role-based and enforced on the server and
    through database policies.
-   Never rely on hiding an admin button as an authorization mechanism.
-   Validate every order, discount, stock quantity and payment status on
    the server.
-   Keep an audit trail for sensitive admin actions.

------------------------------------------------------------------------

## 7. Admin Dashboard

A practical admin dashboard is essential for daily operation.

### Dashboard overview

-   Total orders
-   Today's orders
-   Sales summary
-   Pending orders
-   Low-stock products
-   Recent activity

### Product management

-   Create, edit, archive and publish products.
-   Manage Bengali and English product information.
-   Upload and reorder product images.
-   Manage variants, SKU, price, discount and stock.
-   Set category, tags and SEO fields.
-   Preview product pages before publishing.

### Category and collection management

-   Create and reorder categories.
-   Manage Bengali and English labels and slugs.
-   Assign products.
-   Manage featured collections.

### Order management

-   View and search orders.
-   Filter by date, status and payment status.
-   Update order status with a recorded history.
-   View customer and item details.
-   Print or export order details.
-   Cancel or refund only through controlled business rules and
    supported payment-provider workflows.

### Content management

-   Edit homepage sections and banners.
-   Manage About, Contact, FAQ and policy pages.
-   Publish articles and guides.
-   Manage verified reviews.
-   Update delivery and support information.

### Roles

Start with: - Owner / Super Admin - Manager - Order Operator - Content /
Product Editor

Give each role only the permissions needed for its work.

------------------------------------------------------------------------

## 8. SEO Strategy

SEO is a core requirement from the beginning, not a final polishing
task.

### 8.1 Technical SEO

-   Use Next.js server rendering or static generation for public
    product, category and article pages.
-   Give every indexable page a unique title and meta description.
-   Generate canonical URLs correctly for each language.
-   Generate XML sitemap(s) for published products, categories, pages
    and articles.
-   Configure `robots.txt` to allow public pages and prevent indexing of
    private account, cart, checkout and admin routes.
-   Add Bengali/English `hreflang` alternates.
-   Use clean, stable, readable URLs.
-   Add Open Graph and social sharing metadata.
-   Implement breadcrumb navigation and BreadcrumbList structured data.
-   Avoid duplicate URLs caused by filter and sort parameters; define
    canonical/indexing rules.
-   Use 301 redirects when changing established slugs.
-   Return correct HTTP status codes for missing or unpublished pages.
-   Ensure important content is present in server-rendered HTML.

### 8.2 Structured data

Implement valid JSON-LD where applicable:

-   `Organization`
-   `WebSite`
-   `BreadcrumbList`
-   `Product`
-   `Offer`
-   `AggregateRating` and `Review` only when genuine, eligible review
    data exists.
-   `Article` for editorial content.

Do not add fabricated ratings, review counts, prices, availability or
unsupported product claims.

### 8.3 On-page SEO

-   Research Bengali and English search intent before writing category
    and product copy.
-   Use one clear H1 per page.
-   Organize sections using logical H2/H3 hierarchy.
-   Write unique product descriptions rather than copying supplier text.
-   Add descriptive image alt text.
-   Link related products, categories and educational articles
    contextually.
-   Use meaningful anchor text.
-   Keep product specifications readable and structured.

### 8.4 Content SEO

Potential content clusters:

-   মধু: ধরন, সংরক্ষণ, ব্যবহার ও কেনার গাইড
-   ঘি: পণ্য পরিচিতি, সংরক্ষণ ও রান্নায় ব্যবহার
-   গুড়: ধরন, মৌসুমি সংগ্রহ ও ব্যবহার
-   বাদাম ও ড্রাই ফুড: পুষ্টি-তথ্য, সংরক্ষণ ও রেসিপি

Health or nutrition claims must be evidence-based, appropriately
qualified and legally reviewed. Do not claim that a product treats or
cures a disease.

### 8.5 Performance and Core Web Vitals

Targets should be measured on real devices and field data:

-   LCP: ideally 2.5 seconds or less.
-   INP: ideally 200 milliseconds or less.
-   CLS: ideally 0.1 or less.

Implementation practices:

-   Use `next/image` with correct dimensions, responsive sizes and
    modern formats.
-   Optimize hero and product images; do not lazy-load the primary
    above-the-fold hero image.
-   Lazy-load below-the-fold images.
-   Use appropriate font loading and avoid layout shifts.
-   Minimize client-side JavaScript.
-   Avoid unnecessary animation libraries and oversized dependencies.
-   Use caching and revalidation strategically.
-   Test on mobile networks, not only fast desktop connections.

------------------------------------------------------------------------

## 9. Frontend Quality and Interaction Standards

-   Design every page at mobile, tablet and desktop breakpoints.
-   Use consistent loading skeletons where loading is visible.
-   Provide useful empty, error, success and offline/network-failure
    states.
-   Use accessible labels, keyboard navigation and visible focus
    indicators.
-   Meet practical WCAG accessibility expectations, including contrast
    and touch target size.
-   Respect reduced-motion preferences.
-   Use subtle hover, press and page-transition effects.
-   Avoid scroll-jacking, excessive parallax, autoplay audio and
    distracting motion.
-   Prevent layout shift when images load.
-   Use realistic product photography and consistent image treatment.
-   Do not fill the website with placeholder text or generic stock
    imagery at launch.

### Design review checklist

-   Does the homepage feel like a distinct food brand?
-   Is the primary action obvious without being visually aggressive?
-   Can a visitor find a product within a few seconds?
-   Are product images consistent in crop and quality?
-   Is the Bengali typography comfortable to read?
-   Does the mobile experience feel intentionally designed?
-   Are cart and checkout steps clear?
-   Are trust claims supported by real business information?

------------------------------------------------------------------------

## 10. Suggested Project Structure

``` text
shoktifoods/
├── public/
│   ├── images/
│   ├── icons/
│   └── fonts/
├── src/
│   ├── app/
│   │   └── [locale]/
│   │       ├── page.tsx
│   │       ├── shop/
│   │       ├── categories/
│   │       ├── products/
│   │       ├── cart/
│   │       ├── checkout/
│   │       ├── account/
│   │       ├── about/
│   │       ├── contact/
│   │       └── articles/
│   ├── components/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── home/
│   │   ├── product/
│   │   ├── cart/
│   │   ├── checkout/
│   │   └── ui/
│   ├── features/
│   │   ├── catalog/
│   │   ├── orders/
│   │   ├── customers/
│   │   └── reviews/
│   ├── lib/
│   │   ├── supabase/
│   │   ├── seo/
│   │   ├── validation/
│   │   └── utils/
│   ├── messages/
│   │   ├── bn.json
│   │   └── en.json
│   ├── types/
│   └── styles/
├── supabase/
│   ├── migrations/
│   ├── seed.sql
│   └── config.toml
├── next.config.ts
├── middleware.ts
├── package.json
└── README.md
```

The exact structure may evolve during implementation, but business
logic, UI components, database access and SEO utilities should remain
clearly separated.

------------------------------------------------------------------------

## 11. Development Roadmap

### Phase 1 --- Discovery and brand assets

-   Confirm logo files and brand guidelines.
-   Finalize product categories and initial product list.
-   Collect real product photography.
-   Confirm delivery areas, payment methods, shipping fees and return
    policy.
-   Define Bengali and English content requirements.

**Deliverable:** Approved requirements and content inventory.

### Phase 2 --- UX and visual design

-   Create sitemap and user journeys.
-   Design desktop and mobile homepage.
-   Design category, listing and product detail pages.
-   Design cart and checkout.
-   Define typography, colors, spacing, buttons, forms and cards.
-   Review the design before development.

**Deliverable:** Approved responsive design system and page layouts.

### Phase 3 --- Foundation and backend

-   Set up Next.js, TypeScript and Tailwind.
-   Configure Supabase project and database migrations.
-   Implement authentication and role-based access.
-   Configure Storage buckets and access policies.
-   Add RLS policies and server-side validation.
-   Implement bilingual routing and content model.

**Deliverable:** Secure application foundation.

### Phase 4 --- Storefront frontend

-   Build navigation and homepage.
-   Build categories and product listing.
-   Build product detail pages.
-   Build search, filters and sorting.
-   Implement responsive interactions and motion.
-   Add SEO metadata and structured data.

**Deliverable:** Complete public storefront.

### Phase 5 --- Commerce functionality

-   Implement cart.
-   Implement checkout and order creation.
-   Validate stock and pricing on the server.
-   Implement order confirmation and customer order history.
-   Integrate selected payment methods.
-   Implement order status management.

**Deliverable:** End-to-end order flow.

### Phase 6 --- Admin dashboard

-   Product and category management.
-   Inventory management.
-   Order management.
-   Homepage and content management.
-   Customer and review management.
-   Admin permissions and audit logs.

**Deliverable:** Operational admin dashboard.

### Phase 7 --- SEO, performance and QA

-   Validate metadata, canonical URLs and hreflang.
-   Test sitemap and robots.txt.
-   Validate structured data.
-   Test mobile responsiveness and accessibility.
-   Run Lighthouse and Core Web Vitals checks.
-   Test checkout edge cases, permissions and RLS.
-   Test language switching and missing translations.
-   Test on real Android devices and multiple browsers.

**Deliverable:** Launch-ready release candidate.

### Phase 8 --- Launch and improvement

-   Configure production environment variables.
-   Connect domain and HTTPS.
-   Configure analytics and Search Console.
-   Submit sitemap.
-   Set up backups, monitoring and error alerts.
-   Monitor conversion, search performance and customer feedback.
-   Improve based on real user behavior.

**Deliverable:** Production website and post-launch improvement backlog.

------------------------------------------------------------------------

## 12. Payment, Delivery and Bangladesh-specific Requirements

Before implementation, confirm which services the business will actually
use.

Possible payment methods to evaluate:

-   Cash on Delivery (COD)
-   bKash
-   Nagad
-   Card / online payment gateway through a supported provider

Possible delivery workflow:

-   Inside Dhaka
-   Outside Dhaka
-   Delivery charge by area or weight
-   Order processing and dispatch status
-   Tracking reference where courier integration is available

Payment gateway integration must use the provider's official server-side
verification or webhook flow. A browser redirect alone must never be
treated as proof of successful payment.

Keep delivery charges, delivery areas, payment methods and order status
labels configurable from the admin panel where practical.

------------------------------------------------------------------------

## 13. Security, Reliability and Operations

-   Enforce RLS and least-privilege access.
-   Keep secrets out of source control and client bundles.
-   Validate and sanitize all user inputs.
-   Add rate limiting or abuse protection to sensitive endpoints.
-   Verify payment callbacks/webhooks.
-   Protect admin routes and privileged mutations.
-   Use secure image upload validation and size limits.
-   Back up the database and test restoration procedures.
-   Maintain database migrations in version control.
-   Monitor server errors, failed orders and payment discrepancies.
-   Create a privacy policy, terms, delivery policy, return/refund
    policy and contact page before launch.

------------------------------------------------------------------------

## 14. Launch Acceptance Criteria

The website is ready to launch only when:

-   Bengali is the default language and English toggle works across all
    major pages.
-   Homepage, category, product, cart and checkout are responsive.
-   Product, price and inventory data come from the database.
-   Admin can manage products, categories, stock and orders.
-   Checkout totals and stock are validated server-side.
-   Customer data is protected by correct authorization and RLS.
-   SEO metadata, canonical URLs, hreflang, sitemap and robots.txt are
    verified.
-   Structured data contains accurate information.
-   No critical mobile overflow or blocking UI bugs remain.
-   Main pages have optimized images and acceptable Core Web Vitals.
-   Payment and delivery workflows are tested.
-   Policies and real contact information are published.
-   No emoji or generic placeholder content remains in the production
    interface.

------------------------------------------------------------------------

## 15. Scope: MVP vs Later Enhancements

### MVP --- First production release

-   Bilingual storefront (Bengali default, English toggle)
-   Homepage, category, product listing and product details
-   Search, sorting and essential filters
-   Cart and checkout
-   COD and one confirmed online payment integration, if ready
-   Customer order confirmation and order history
-   Admin product, category, inventory and order management
-   Essential SEO and analytics
-   Responsive mobile-first design

### Later enhancements

-   Wishlist
-   Product comparison
-   Advanced coupon and promotion engine
-   Loyalty points
-   Gift bundles and subscriptions
-   Courier API integration and shipment tracking
-   Automated SMS/email notifications
-   Advanced sales and customer analytics
-   Personalized recommendations
-   Abandoned-cart recovery
-   Progressive Web App features, if supported by actual customer needs

Do not delay the first release by building every advanced feature at
once. Launch a polished, secure core store first.

------------------------------------------------------------------------

## 16. Final Technical Recommendation

**Recommended stack: Next.js App Router + TypeScript + Tailwind CSS +
Supabase + Vercel.**

This is a strong fit for ShoktiFoods.com because it supports:

-   SEO-friendly public pages and server rendering.
-   A custom, premium frontend rather than a fixed template.
-   PostgreSQL-based product, order and inventory data.
-   Authentication, storage and access control through Supabase.
-   A path from a focused MVP to a more advanced commerce platform.

The most important success factor will not be the framework alone. It
will be the combination of a distinctive visual system, excellent
product photography, accurate bilingual content, fast mobile
performance, trustworthy product information and a reliable checkout
experience.

**Project direction:** Build ShoktiFoods as a premium, editorial-style
food brand with a white-first, green-accented interface --- not as a
generic marketplace clone.
