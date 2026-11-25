# 04 - Brand Assets and Guidelines

## 1. Colour tokens (from the plan)

| Token | Value | Use |
|---|---|---|
| Primary | `#176B45` | Buttons, links, active states |
| Primary dark | `#105336` | Hover, strong emphasis |
| Background | `#FFFFFF` | Main page background |
| Soft green | `#EAF3EA` | Selected sections, subtle panels |
| Pale sage | `#F4F7F2` | Alternate section background |
| Heading | `#25372D` | Headings |
| Body | `#536258` | Paragraphs |
| Border | `#E5EBE5` | Dividers, card borders |
| Muted | `#87938A` | Secondary labels |

White dominates; green guides attention. The interface is never fully green.

## 2. Contrast check (WCAG 2.x, computed in Phase 1)

| Pair | Ratio | Result |
|---|---|---|
| Heading on white | 12.63 | Pass |
| Body on white | 6.45 | Pass |
| Body on pale sage | 5.97 | Pass |
| Primary on white | 6.51 | Pass |
| White on Primary (button text) | 6.51 | Pass |
| White on Primary dark | 9.08 | Pass |
| Primary on soft green | 5.74 | Pass |
| Muted on white | 3.20 | **Fails 4.5:1 for normal text** |
| Muted on pale sage | 2.96 | **Fails 4.5:1 for normal text** |
| Border on white | 1.21 | Fine for decorative dividers; too light for form-field borders (3:1 needed) |

Proposal for Phase 2 review: use a darker muted text value such as `#68746B` (4.88:1 on white, 4.52:1 on pale sage). Keep `#87938A` only for non-text decoration. Use a darker border token for input fields. These are proposals; the plan's values stay until the design review approves a change.

## 3. Typography

- Bengali: Hind Siliguri or Noto Sans Bengali.
- English: Inter or Manrope.
- Self-host or optimize font files to limit layout shift. Final choice is made in Phase 2 after testing Bengali readability.
- Avoid heavy weights and excessive uppercase.

## 4. Logo usage rules (from the plan)

- Use the approved logo as the primary mark. Never redraw or retype it when the original asset exists.
- Preserve proportions and clear space. Never stretch, recolour or add effects.
- Variants needed: horizontal logo, compact mobile logo, favicon.

Visual check done in Phase 1: the transparent-background logo renders cleanly on white and on pale sage `#F4F7F2`. The logo's own yellow/orange swoosh and lime gradient are part of the mark and are not extended into the UI palette.

## 5. Asset status

| File | Description | Status |
|---|---|---|
| `public/images/brand/shoktifoods-logo.png` | Original logo, trimmed, white background, 1817 x 926 | Ready |
| `public/images/brand/shoktifoods-logo-transparent.png` | Transparent background version | Ready (checked on white and pale sage) |
| `public/images/brand/shoktifoods-logo-h40@1x.png`, `@2x` | 40 px height (78 px wide) | Provisional: the wordmark is small at this size; verify on a real phone in Phase 2 |
| `public/images/brand/shoktifoods-logo-h56@1x.png`, `@2x` | 56 px height | Ready |
| `public/images/brand/shoktifoods-logo-h64@1x.png`, `@2x` | 64 px height | Ready |
| `public/icons/icon-512.png`, `icon-192.png` | App icon sizes, full logo fitted on white | Interim |
| `public/icons/apple-touch-icon.png` | 180 px touch icon | Interim |
| `public/icons/favicon-64.png` | Small icon, full logo fitted | Interim (too detailed at 16-32 px) |
| Vector master (SVG/AI/PDF) | Clean source for all sizes | Owner confirmed the supplied PNG is the logo; no vector provided |
| Compact mobile mark | Small mark that stays legible at header size | **Needed from owner/designer** |
| True favicon (16/32 px, `.ico`) | Legible small mark | **Blocked on compact mark** |
| Fonts | Chosen Bengali and English fonts | Phase 2 |

The interim icons only fit the existing logo into a square. They are not a redesigned mark, and the complete wordmark is too detailed to read at favicon sizes.

## 5a. Logo file observations

- Source is a raster PNG, 1755 x 896 px, with gradients and a white outline halo around the lettering. It scales down well but will look soft above roughly 1000 px wide.
- The Facebook profile photo uses a different circular badge with food photography. The owner must confirm which mark is approved.

## 6. Brand voice notes

- Bengali first, plain and warm; English mirrors it.
- Describe what is verifiably true: how products are sourced, packed and delivered.
- Avoid "100% pure", "chemical-free", "organic" or certification language unless backed by evidence the owner can show.
