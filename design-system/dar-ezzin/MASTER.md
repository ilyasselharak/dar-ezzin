# Dar Ezzin — Design System (MASTER)

Source of truth for the storefront. Page files in `pages/` override this file.
Built with the ui-ux-pro-max skill: product = premium electronics retail, style = Bento Box Grid
(rtl_level: full), constraint = French + Arabic (RTL) parity.

## Direction
A modern appliance store in the Apple/Samsung-store family, made Moroccan by its colors and its
signature arch: neutral porcelain canvas, white product "stages", modular bento tiles, one petrol
action color, brass for highlights. Products are the visuals; chrome stays quiet.

## Color (semantic tokens, src/app/globals.css)
| Token | Value | Use |
|---|---|---|
| background | porcelain `oklch(0.968 0.003 240)` (~#F4F5F7) | page canvas |
| card | white | tiles, product stage |
| foreground | ink `oklch(0.2 0.02 245)` | text |
| primary | petrol `oklch(0.38 0.075 225)` | buttons, links, active states |
| brass | `oklch(0.76 0.12 75)` | highlights, badges on dark, focus accents |
| destructive | sale red `oklch(0.56 0.2 27)` | discounts & errors only |
| success | `oklch(0.55 0.13 155)` | in stock, confirmations |
| muted-foreground | `oklch(0.48 0.02 245)` | secondary text (≥4.5:1 on card and canvas) |

Rules: no raw hex in components; red only for price drops/errors; one primary button per view.

## Type
One family for both scripts: **Readex Pro** (variable wght 160–700; Arabic and Latin drawn together).
- Display: 40/44 → 56/60 desktop, wght 650, tracking −0.02em (Latin only)
- H2 24 → 32, wght 600 · H3 17–18, wght 600 · Body 16 / 1.6, wght 400 · Small 13–14
- Prices: tabular numbers, wght 600; Western digits in both languages
- Arabic: never letter-space; line-height +0.1 on body

## Shape & depth
Radius: tiles 24px (`rounded-3xl`), cards 20px, inputs/buttons 12px or full pill. Shadow only on hover
or overlays: `0 1px 2px rgb(0 0 0 / .04), 0 8px 24px -8px rgb(15 40 60 / .12)`. Borders 1px, low contrast.
Signature: the arch (`.arch`) — hero frame and category tiles only.

## Layout
Container 1280px, gutters 16/24/32. Spacing scale 4-8-12-16-24-32-48-64. Home = bento grid
(hero tile 2×2 + side tiles), then rails. Logical properties only (ps/pe, start/end) so RTL mirrors.

## Motion (dial 3/10)
150–250ms ease-out on hover/press; one entrance on the hero; no scroll-reveal on every section;
`prefers-reduced-motion` disables all.

## Components
- Product card: white tile, image on a soft porcelain stage (1:1), brand → name (2 lines) → price →
  stock dot; round add-to-cart button; hover = lift 2px + shadow.
- Buttons: primary (petrol, white text), secondary (white, border), WhatsApp (#25D366 tint), pill for chips.
- Header: white, 72px, logo · search pill · account · cart; category pill bar below on desktop.

## Accessibility (non-negotiable)
Contrast ≥ 4.5:1 text, visible focus ring, 44×44 touch targets, labels on icon buttons,
`lang`/`dir` on html, mirrored directional icons in RTL.

## Avoid
Emoji icons, gradient washes, identical shadow on every card, all-caps eyebrows, fake urgency/reviews.
