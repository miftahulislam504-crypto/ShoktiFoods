# Phase 2 - 02 Design System (Proposed)

Visual reference: Design canvas "ShoktiFoods - Phase 2 Design" (link in `Progress.md`; archive copies in `docs/phase-2/design/`). Machine-readable tokens: `docs/phase-2/design-tokens.json`.

## Principles
Deep green guides attention on a warm off-white page; white cards are separated by a thin border. Calm and premium, no emoji. (Phase 9b reversed the earlier "no glassmorphism, no gradients, motion only where it explains a change" rule at the owner's request: see `docs/phase-9/04-glass-and-motion.md`. The palette is unchanged.) (Revised in Phase 8 from the owner's "UI/UX DESIGN" file; Phases 2 to 7 used a pure white page with `#176B45`.)

## Colour
| Token | Value | Use |
|---|---|---|
| `primary` | `#1F5A3D` | Buttons, links, selected borders, the full-width green band, footer strip |
| `primary-dark` | `#174630` | Hover, pressed |
| `accent` | `#B84E27` (terracotta) | Offers only: the discount badge. Never for text on the page colour (4.4:1) |
| `page` | `#F2EFE7` | Page background (warm off-white, not pure white) |
| `card` | `#FFFFFF` | Cards, header, footer body, bottom bar |
| `soft-green` | `#E5EDE3` | Selected states, image placeholders |
| `pale-sage` | `#ECE8DD` | Hover fills, empty states, neutral status badges |
| `heading` | `#1C231F` | Headings and strong text |
| `body` | `#5B645E` | Body text (secondary text in the owner's file) |
| `muted-text` | `#5F6963` | Small labels (4.96:1 on the page colour; the owner's value `#5B645E` is used for body) |
| `field-border` | `#87938A` | Input and radio borders (3.2:1) |
| `border` | `#DDD8CB` | Card borders and dividers |
| `error` | `#B3261E` | Error text and field border |

The owner's terracotta `#C4572F` gave 4.42:1 with white text, just under 4.5:1; `#B84E27` (5.05:1) is used instead. `tests/design-tokens.test.ts` keeps every text pair at 4.5:1 or better and keeps this table and `design-tokens.json` in step with `globals.css`.

## Typography
Hind Siliguri for Bengali, Inter for English (final font test on real Android devices in Phase 4). Bengali line-height 1.6-1.8; no letter-spacing and no uppercase transformation on Bengali.

| Style | Desktop | Mobile | Weight |
|---|---|---|---|
| Display (hero) | 54/68 | 32/42 | 600 |
| H1 | 36/46 | 28/38 | 600 |
| H2 | 30/40 | 22/32 | 600 |
| Product title | 17/26 | 15/24 | 600 |
| Body | 16-18/28 | 16/27 | 400 |
| Small / label | 14/22 | 14/22 | 400-500 |
| Price | 18-24 | 16-24 | 600 |

## Spacing, shape, elevation
Scale: 4, 8, 12, 16, 24, 32, 48, 64. Radius: 10 for buttons and fields, 12 for cards and images. Elevation: 1px border; if a shadow is needed, `0 1px 2px rgba(37,55,45,.06)`. Container max-width 1200, page padding 20 (mobile) / 32 (desktop).

## Breakpoints and grids
360 (minimum tested), 640, 768, 1024, 1280. Product grid: 2 columns below 640, 3 from 768, 4 from 1024. Listing from 1024 adds a 260px filter sidebar.

## Components
- **Buttons:** primary, outline, disabled, loading. Height 44 minimum. Hover darkens, visible 2px focus outline with 2px offset.
- **Fields:** label always visible, 44 minimum height, border `field-border`, error state with border and message text (never colour alone). Right keyboard types: `tel` with numeric input for phone, `street-address` autocomplete.
- **Product card:** 1:1 image, name, weight, price, add-to-cart. Discount and previous price only when a valid original price exists.
- **Chips and variants:** selected = soft-green fill plus 2px primary border.
- **Radio cards (payment):** selected = soft-green fill plus 2px primary border plus checked radio.
- **Breadcrumbs, pagination (real links, crawlable), accordion (`details`), toast for add-to-cart, skeleton loaders for visible loading.**

## Images
Real photography only at launch. Product cards 1:1, product gallery 1:1 with zoom, hero natural light, category tiles per shot list. Fixed aspect ratios to prevent layout shift; hero image not lazy loaded.

## Motion and accessibility
Transitions 150-200 ms (colour, opacity, small transforms), respect `prefers-reduced-motion`, no parallax or scroll-jacking. Touch targets 44px, 4.5:1 text contrast, visible focus, semantic buttons and links, labels on icon-only buttons. Icons: Lucide, stroke 1.5-1.8, no emoji.

## Numbers and language
In `/bn` show Bengali numerals (for example `৳১২০`), in `/en` Latin numerals, formatted with `Intl.NumberFormat`. Proposal for owner review.

## Contrast results (computed)
`#68746B` on white 4.88:1, on pale sage 4.52:1. `#B3261E` on white 6.5:1. Plan colours are unchanged except where marked above.

## Category tile (added after owner review)
Photo tile with 12 px radius and a text label pill at the top right (soft green `#EAF3EA`, heading colour text, left corners rounded, flush with the tile edge). Honey is a wide tile (about 2:1); the other four are squares. The label is HTML text, never baked into the image, so it follows the language toggle. Pill size scales with the tile. In production, admin-uploaded category photos should be label-free.
