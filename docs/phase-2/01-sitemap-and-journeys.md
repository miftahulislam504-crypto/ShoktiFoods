# Phase 2 - 01 Sitemap and User Journeys

Routes are prefixed with `/bn` or `/en`. `/` resolves to `/bn`. Category slugs are Latin script (owner decision), for example `/bn/categories/honey`.

## Sitemap

```
/                      -> /bn
/[locale]
├── (home)
├── shop                         all products, sort and filters
├── categories/[slug]            honey, ghee, jaggery, nuts-dry-foods, others
├── products/[slug]
├── search?q=
├── cart
├── checkout
│   └── confirmation/[orderNo]
├── account                      noindex
│   ├── orders, orders/[orderNo]
│   ├── addresses
│   └── profile
├── auth                         sign-in, sign-up, reset password (noindex)
├── about, contact, faq
├── articles, articles/[slug]
└── policies                     privacy, terms, delivery, return-refund
/admin                           noindex, role protected (Owner, Manager)
```

Indexable: home, shop, categories, products, articles, about, contact, faq, policies. Excluded from indexing: cart, checkout, account, auth, admin, search results.

## Journeys

**J1 - First-time mobile buyer (primary).** Home -> category tile -> listing (sort/filter) -> product page (variant, quantity) -> add to cart -> cart -> checkout as guest -> choose payment -> confirmation with order number and support contact.

**J2 - Search to product.** Header search -> results -> product page. Empty result shows category links and the support number.

**J3 - Pay with transaction ID.** Checkout -> choose "ট্রানজেকশন আইডি দিয়ে পেমেন্ট" -> see wallet name and number (set in admin) -> pay outside the site -> enter transaction ID -> order created with payment status "pending verification" -> Owner or Manager verifies in admin -> payment status "paid".

**J4 - Return customer.** Sign in -> orders -> order details and status -> support contact. Review form appears only for delivered items.

**J5 - Language switch.** Toggle on any page goes to the same page in the other language and the choice persists. A page missing a translation follows the fallback policy and is never shown as mixed content silently.

**J6 - Admin order handling.** New order email to the owner -> admin dashboard -> open order -> verify payment if transaction ID -> update status (history recorded) -> print or export.

## Failure and edge states to design for

| Situation | Behaviour |
|---|---|
| Item out of stock at add or at checkout | Clear message, item stays in cart marked unavailable, checkout blocked until removed |
| Price changed since cart creation | Server price wins; show updated total before confirming |
| Transaction ID empty or malformed | Inline field error, order not created |
| Transaction ID already used on another order | Inline error, order not created (unique constraint) |
| Network failure at submit | Keep form data, show retry, never create a duplicate order |
| Missing page or unpublished product | Real 404 page with category links |
