# Phase 4 - Storefront Frontend

What exists after Phase 4: the public storefront (header, footer, home, categories, shop, search, product pages, content pages, contact), bilingual, with the SEO metadata and structured data the plan asks for. Cart, checkout and the admin screens are later phases.

## Routes (all under `/bn` and `/en`)

| Route | What it shows | Indexed |
|---|---|---|
| `/` | Banner (only if an active `home_hero` banner exists), category tiles, featured products, brand story (only if written), campaign banner (only if active) | Yes |
| `/shop` | All products: sort, price range, in-stock filter, chips, pagination | Clean URL and `?page=N`: yes. Sorted, filtered or searched: no (see SEO) |
| `/categories` | All category tiles | Yes |
| `/categories/[slug]` | One category list, same tools as the shop | Same rule as the shop |
| `/products/[slug]` | Gallery with zoom, price, sizes, stock, quantity, delivery / payment / return rows, description, ingredients and origin, storage, details, related products | Yes |
| `/search?q=` | Search box and results | No |
| `/pages/[slug]` | Policy and information pages from the `pages` table (Markdown) | Yes, once published |
| `/contact` | Contact details from site settings | Yes |
| `/cart` | Placeholder until Phase 5 | No |

`/auth/*` keeps its own layout from Phase 3. The storefront chrome (announcement strip, sticky header, footer) lives in `src/app/[locale]/(store)/layout.tsx`.

## Where each piece of data comes from

Nothing is hardcoded in components. Every block is hidden when its data is missing, so no placeholder text is ever published.

| Block | Source | Hidden when |
|---|---|---|
| Announcement strip | `site_settings.announcement` | disabled or no text in this language |
| Logo | `site_settings.brand` -> `media_assets` | no logo |
| Top banner, campaign banner | `banners` (`home_hero`, `home_campaign`), date window enforced by RLS | no active banner |
| Category tiles | `categories` + `media_assets`; pill position in `label_*_pct` columns | no categories |
| Featured products | `product_listing` view, `is_featured` | none featured |
| Brand story | `site_settings.brand_story` (must be `is_public`) | no title and text in this language |
| Delivery charge and free threshold | `site_settings.delivery` | no setting |
| bKash / Nagad names | `site_settings.payment_wallets` | not configured |
| Footer contact, address, hours, Facebook, WhatsApp | `site_settings.contact` | field empty |
| Footer policy links, About link | `pages` with `status = published` | page is still a draft |
| Return window (7 days) | `src/features/content/policy.ts` | never (owner decision) |

Optional product text (summary, description, origin, ingredients, storage, SEO text) is read for the current language only. A missing translation hides that block; Bengali and English are never mixed.

## Database changes in this phase

- `20261122090000_category_label_boxes.sql`: three nullable columns on `categories` (`label_left_pct`, `label_top_pct`, `label_height_pct`) with an all-or-none check. They position the HTML name pill over the patched area of the supplied photos. Leave them empty for label-free photos. `seed.sql` fills them for the five supplied photos.
- `20261122090100_product_listing.sql`: view `product_listing`, one row per published product in a published category: cheapest active variant price, previous price, first image, variant count, a yes/no stock flag. Like `variant_availability` it runs with the view owner's rights on purpose and never exposes stock quantities.

Product detail reads `products` with its variants and images (RLS), and the yes/no stock per variant from `variant_availability`.

## URL state, search and sort

Sort, price range, in-stock, search text and page live in the URL (`?sort=price_asc&min=100&max=500&stock=1&q=honey&page=2`) and are read by `parseListingParams`: unknown or invalid values fall back to defaults. Price fields accept Bengali digits. Search text is cleaned so it cannot change the database filter. Filters and sort are plain GET forms and work without JavaScript; only the sort select (auto-submit), the phone filter sheet, the mobile menu and the gallery use client code.

## SEO

- Each page sets title, description, canonical, `hreflang` (bn, en, x-default), Open Graph and Twitter card (`lib/seo/page-metadata.ts`). Each language is canonical to itself.
- Sorted, filtered or searched lists are `noindex, follow` and canonical to the clean URL. `?page=2` stays indexable and canonical to itself (`features/catalog/listing-seo.ts`). Search and cart are `noindex`.
- Missing, draft or unpublished products, categories and pages return 404 (`notFound()`); invalid slugs never reach the database. The product and category routes have no `loading.tsx` on purpose, because a loading boundary can turn a 404 into a 200 response. Only `/shop` and `/search` have skeletons.
- JSON-LD: `Organization` and `WebSite` (with SearchAction) on the home page, `BreadcrumbList` on shop, category and product pages, `Product` with one `Offer` per variant (BDT, in stock or out of stock) on product pages. There is no `AggregateRating`, `Review` or `priceValidUntil` because none exists. The serializer escapes `<` so text can never close the script tag.
- Sitemap, `robots.txt` and the full validation are Phase 7.

## Accessibility and motion

Skip link, one H1 per page (the home page H1 is visually hidden because the owner removed the headline), `aria-current` on menu, breadcrumbs, pagination and category links, 44 px touch targets, visible focus ring, native `<dialog>` for the menu, filter sheet and image zoom (focus trap and Esc included), labels on icon-only buttons, reduced-motion respected. Motion: 150-300 ms colour and image-scale transitions and a 200 ms opacity fade on page load. No parallax, no scroll jacking, no emoji; icons are inline SVG.

## Decisions to confirm (assistant's proposals)

1. Product cards show "View details" instead of "Add to cart" until the cart exists (Phase 5). On the product page the two buttons are disabled and the phone number is shown as the way to order now. `CART_READY` in `PurchasePanel.tsx` is the switch Phase 5 replaces.
2. Header search icon opens `/search` (a page with a search box), not a pop-over.
3. About link appears only when a page with slug `about` is published; policy links only when published. Policy drafts stay hidden until the owner reviews them.
4. Home page has no visible headline (owner removed it); the heading for screen readers and search engines is "ShoktiFoods: honey, ghee, jaggery, nuts and dry foods" in the page language.
5. WhatsApp link is `https://wa.me/<number in international form>` built from the stored WhatsApp number. Confirm the number is on WhatsApp (open item from Phase 1).
6. Filters in this phase: price range and in-stock. Attribute filters wait for real product data.

## Not in Phase 4

Cart, checkout, order flow (Phase 5); admin screens for products, banners, brand story, pages (Phase 6); sitemap, robots, structured data validation, caching of public queries, Lighthouse, RLS tests (Phase 7). Newsletter, articles and reviews are not built: there is no table for them and the owner wants reviews hidden until verified reviews exist.
Pages read the session cookie (header shows sign in or sign out), so they render per request. Caching public catalog queries is a Phase 7 task.

## Trying it locally

1. Follow the Setup steps in `README.md` (database reset, `npm run seed:media`).
2. Add test products: `psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/dev/sample-products.sql` (development only; three clearly marked samples, no photos).
3. Optional brand story (public setting):
   ```sql
   insert into public.site_settings (key, value, is_public) values
     ('brand_story', '{"title_bn":"...","body_bn":"...","title_en":"...","body_en":"..."}', true)
   on conflict (key) do update set value = excluded.value;
   ```
4. Publish a policy draft to see it in the footer: `update public.pages set status = 'published' where slug = 'delivery';` (only after the owner has reviewed the text).
