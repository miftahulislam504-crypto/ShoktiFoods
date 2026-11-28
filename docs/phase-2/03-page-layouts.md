# Phase 2 - 03 Page Layouts and Behaviour

Drawn on the canvas: design system, home (desktop and mobile), listing (mobile), product (mobile), checkout (mobile). The remaining layouts below are specified here and follow the same system; they are not drawn yet. Product names, prices and photos on the canvas are bracketed placeholders because the real data comes from the owner.

## Home (`/[locale]`)
Order: announcement strip, header, banner image (hidden when no active banner), categories, featured products, brand story, campaign (hidden when none), verified reviews (hidden until real reviews exist), articles (when published), newsletter (optional), footer.
- Desktop: full-width banner image, category grid 2fr/1fr/1fr with a tall honey tile, 4-column featured grid.
- Mobile: 48 px logo in a 64 px header with menu, EN toggle, search, cart; 2-column category and product grids. No bottom navigation unless testing shows a benefit.
- No hero text card: the owner removed the headline, description and both buttons from the top of the home page. Only an image slot remains. It is filled from the `banners` table (placement `home_hero`) in the database and is not shown when no banner is active. No "pure", "organic" or similar claims.
- Categories use the owner's photos: desktop 3-column grid (honey wide beside ghee, then jaggery, nuts and dry foods, other products); mobile 2-column grid with honey full width. The category name is real text in a pill at the top right of each photo, so it translates with the language toggle.
- No delivery / return / payment / support block above the footer (removed by the owner). The same facts live in the delivery and return policy pages, in checkout, and in the footer contact line.

## Listing (`/shop`, `/categories/[slug]`)
Breadcrumb, H1, short intro, count, sort select, filter button (bottom sheet on mobile, sidebar from 1024), active filter chips, 2/3/4-column grid, real-link pagination. State lives in URL parameters; sort and filter URLs are `noindex` or canonicalised to the clean category URL. Empty and no-result states offer category links.

## Product (`/products/[slug]`)
- Mobile: gallery with thumbnails, title, summary, price (previous price only if valid), stock text, variant chips, quantity stepper, delivery/payment/return rows, accordions (description, ingredients and origin, storage), fixed bottom bar with "কার্টে যোগ করুন" and "এখনই কিনুন".
- Desktop: two columns, sticky gallery left, purchase panel right, related products below. Certificates will be added later by the owner; the block stays hidden until filled.
- Reviews block shows only verified reviews and is hidden when none exist.

## Cart (`/cart`)
Proposal: a dedicated page plus a header badge and add-to-cart toast, no drawer in MVP (less client JavaScript). Lines with image, name, variant, quantity stepper, remove; subtotal, delivery charge (120 taka), total. Delivery is free at a subtotal of 2,999 taka or more (value editable in admin). Below that, a hint shows how much more is needed. Unavailable items are marked and block checkout.

## Checkout (`/checkout`)
Single page, guest by default. Sections: delivery details (name, phone, district, address, note), payment, order summary.
- Payment options: Cash on Delivery, or Transaction ID payment. The second lets the customer pick bKash or Nagad, shows the receiving number configured in admin, and has a transaction ID field. Order is created with payment status "pending verification"; an Owner or Manager verifies it in admin. Online gateway comes later and is not designed here.
- The server recomputes prices, stock and delivery charge. The summary on screen is informational.
- Duplicate transaction IDs are rejected.

## Confirmation (`/checkout/confirmation/[orderNo]`)
Order number, items, totals, payment method and status wording (COD: pay on delivery; transaction ID: awaiting verification), delivery note, support phone and WhatsApp.

## Account
Sign in and sign up, order list and details with status history, saved addresses, profile, password reset. Review form only for delivered items.

## Content pages
About, Contact (phone 01632-352550, WhatsApp, email, Belkuchi Sirajganj, "always open" wording only if the owner confirms real support hours), FAQ, and policy pages (privacy, terms, delivery, return/refund). Privacy and terms are drafted from the owner's answers and need legal review before launch.

## Admin (layout rules for Phase 6)
Roles at start: Owner and Manager. New orders trigger an email to the owner and appear on the dashboard. Order detail shows payment method, transaction ID and a verify action with history.

## Order and payment status labels (proposed)
Order: pending, confirmed, processing, dispatched, delivered, cancelled. Payment: unpaid (COD), pending verification, paid, failed, refunded.

## Phase 8 revision: header, bottom bar, footer
- **Header, phones:** menu button with the logo beside it (left), language and cart (right) (with count badge); a full-width search field sits under it and scrolls away, so the sticky part stays 64 px. From 1024 px the header is one row (logo, menu, language, search, cart, account). "Track order" is not in the header: there is no tracking page (guests see their confirmation page for one day; customers use My orders).
- **Bottom bar, phones:** Home, Shop, Cart (badge), Account. The owner's file lists Wishlist as the second tab; a wishlist is a later enhancement in the plan and is not built, so Home takes its place. The bar is hidden on the product page (its purchase bar takes the bottom) and in checkout.
- **Floating contact button:** one round WhatsApp button, drawn only when a valid WhatsApp number is saved. Above the bottom bar on phones, bottom right on desktop.
- **Brand story:** the deep green full-width band in the middle of the home page (white text). Not drawn until the owner writes a story.
- **Product card:** terracotta discount badge, full-width solid green button (it still says "View details"; variants are chosen on the product page).
- **Footer:** white body on the off-white page, then a deep green strip with the copyright. Brand block (logo, one-line statement, round Facebook and WhatsApp buttons for the channels that exist), Quick links, Categories, Customer care (the published policy pages and My orders), Get in touch (address, phone, e-mail, hours, each with an icon). Two columns on phones, five from 1024 px. Nothing is drawn for a missing link, number or address.
