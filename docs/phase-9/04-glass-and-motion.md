# Phase 9b: glass look and smooth motion

Owner request: a shinier, more glass-like (glassmorphism) storefront with smooth animation. The palette in
`tokens.css` / `design-tokens.json` is **unchanged** (`design-tokens.test.ts` still guards it). Only light, depth and
motion were added, in CSS, with no new libraries.

## Where things live

| File | What it does |
| --- | --- |
| `src/styles/tokens.css` | New `--sf-*` tokens: glass fill, hairline edge, lit top edge, button glow, the shine streak |
| `src/styles/surfaces.css` | `.sf-surface` glass card, `.sf-glass` / `.glass-header` frosted bars, `.sf-lift` lift + shine sweep, `.sf-pill`, `.sf-gloss` (glossy primary button), `.sf-soft-btn` |
| `src/styles/glass.css` | `.sf-ambient` page glow (set on `<body>`), hero panel with floating light, bottom-bar active pill, `.sf-sheet`, `.sf-title` bar, `.sf-footer`, `.sf-announce`, form focus halo |
| `src/styles/motion.css` | Entrance, floating-light, scroll reveal, sheet and popup animations, icon springs, cart-line stagger, route bar glow |

## Rules that keep it fast on cheap phones

- Real blur (`backdrop-filter`) only on the header, bottom bar, sheets, cart drawer, the hero tagline pill, wishlist
  hearts and category labels. Product cards are translucent and lit from the top edge without blur: blurring a smooth
  background changes nothing and 100 blurred cards would stutter.
- Only `transform` and `opacity` are animated (the banner never starts invisible, so the largest paint is not delayed).
- The page glow is two fixed gradient layers moved with `transform` (GPU only), faint on purpose so text stays readable.
- Everything animated is off under `prefers-reduced-motion` (base.css). Hover effects run on mouse devices only.
- Browsers without scroll-driven animations get a short staggered entrance instead of the scroll reveal.

## Tuning

Make the glow stronger or softer in `glass.css` (`.sf-ambient::before/::after` alpha values), the shine in
`--sf-sheen` (tokens.css), and speed in `motion.css` (the `animation` durations).

## Admin panel (Phase 9c)

The admin panel got the same glass look plus a new frame and dashboard, modelled on the owner's reference screenshot.

- **Frame** (`AdminShell.tsx`, `AdminNav.tsx`, `app/admin/layout.tsx`): a frosted side bar on large screens with the menu in
  groups (Overview, Sales, Catalog, Content, System); on a phone a slim top bar and a slide-in menu. The current section is a
  glossy green pill. Both are hidden when printing, so the order print page is unchanged. The language switch and sign out
  stay on the Settings page (`home-redesign.test.ts` still guards that).
- **Dashboard** (`app/admin/page.tsx`, `components/admin/dashboard/`): ten figure cards (today's sales is the dark hero card;
  cards that need a person turn terracotta), a 14-day sales chart, top products of the last 30 days, latest orders with a
  coloured status pill, and a recent-activity timeline.
- **Data** (`features/admin/dashboard.ts`, `dashboard-charts.ts`): the chart and the top list are read with two plain queries
  (no new migration) and counted in Bangladesh time, leaving out cancelled and returned orders, the same rule as
  `admin_dashboard_stats`. If either query fails the rest of the dashboard still opens. Pure helpers are covered by
  `tests/admin-dashboard-charts.test.ts`.
- **Shared pieces** (`components/admin/ui.tsx`, `styles.ts`): `Panel`, `TableWrap`, `Tag`, buttons and a new `StatusPill` use
  the glass card, so every other admin page picked up the new look without being touched.
- **Styles**: `src/styles/admin.css` (icon chips, hero card, chart, meters, timeline, row hover).
