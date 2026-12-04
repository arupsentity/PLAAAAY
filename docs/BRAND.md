# PLAAAAY Brand Guide

**Name:** PLAAAAY — always P-L-A-A-A-A-Y, four A's, all capitals. Never "Plaaaay" in running text headlines, never PLAAAY, PLAY or PLAPLAAY.
**Tagline:** *Play first. Ask questions later.*
**Personality:** fun, energetic, smart, bold, youthful without being childish, premium without being corporate.

## The logo — "Quad Play"

| Part | Idea |
|---|---|
| **Symbol** | A rounded Play triangle sliced into four colour bands — one band for each A. The bands taper toward the tip, like motion compressing into a press of Play. |
| **Wordmark** | Monoline, rounded lettering built from strokes with round caps. The four A's rise in a crescendo (each apex 7 units higher than the last) — the sound of someone shouting "PLAAAAY" — and each A carries one of the four brand colours. P, L and Y are ink. |

All logo assets are generated from one source, `src/brand/geometry.ts`, by `npm run brand`, so the website and the exported files never drift apart. Concept exploration is documented in `brand/concepts/README.md`.

### Files (`brand/logo/` SVG, `brand/png/` PNG)

| Use | File |
|---|---|
| Primary horizontal logo (light backgrounds) | `plaaaay-logo-primary.svg` / `plaaaay-logo-light-bg.svg`, PNG 600/1200/2400 |
| Dark backgrounds | `plaaaay-logo-dark-bg.svg`, `plaaaay-logo-dark-bg-1200.png` |
| Monochrome (ink / white) | `plaaaay-logo-mono.svg`, `plaaaay-logo-mono-white.svg`, `plaaaay-logo-mono-1200.png` |
| Compact (mobile nav, tight spaces) | `plaaaay-logo-compact.svg`, `plaaaay-logo-compact-dark.svg`, `plaaaay-logo-compact-600.png` |
| Wordmark only | `plaaaay-wordmark.svg`, `plaaaay-wordmark-dark-bg.svg` |
| Standalone symbol (app icon, social avatar, loading mark) | `plaaaay-icon.svg`, `plaaaay-icon-dark-bg.svg`, `plaaaay-icon-mono.svg`, PNG 32/64/180/512/1024 |
| Favicon & web icons | `public/favicon.svg`, `public/icons/*` (32, 180 apple-touch, 192, 512, maskable 512) |
| Social share card 1200×630 | `public/og-image.png`, `brand/png/plaaaay-social-card-1200x630.png` |

### Clear space and minimum size
- Clear space around the lockup: at least the width of one A on every side.
- Minimum lockup height: 24 px on screen (use the compact lockup below 32 px).
- Symbol alone: minimum 16 px (favicon). The four bands remain distinct at 16 px.

### Don'ts
- Don't change the order of the A colours (coral → sun → mint → violet).
- Don't flatten the crescendo or add a fifth A.
- Don't place the light-background logo on dark or busy backgrounds — use the dark or mono version.
- Don't rotate, outline, add drop shadows or gradients to the logo.
- Don't recreate the wordmark in a typed font.

## Colour

| Name | Hex | Use |
|---|---|---|
| Ink | `#17133A` | Text, outlines, dark surfaces, symbol tile |
| Ink Soft | `#2A2463` | Symbol tile on dark backgrounds, secondary dark |
| Paper | `#FFF8EE` | Page background |
| White | `#FFFFFF` | Cards, inputs |
| Coral | `#FF5A47` | A #1, primary action (Play) |
| Sun | `#FFC233` | A #2, highlights (deeper `#F2A500` for text-weight use on light) |
| Mint | `#1FC995` | A #3, success (deeper `#0FAF7F` on light) |
| Violet | `#7A5CFF` | A #4, focus rings, scores |

Category accents extend the palette (Brain uses a slightly deeper violet `#7350FF` for text contrast): Sky `#3DA5FF`, Pink `#FF73B9`, Orange `#FF8A2B`, Lime `#8BD13A`, Teal `#18B6C9`, Red `#D63A27`.

## Typography
- **Display:** Fredoka (variable, SIL Open Font License), self-hosted via `@fontsource-variable/fredoka`, weights 550–700. Headings, buttons, scores.
- **Body:** the device's system UI font (`system-ui`, Segoe UI, Roboto, SF Pro) for speed and legibility.
- Headings use tight leading (1.12) and slight negative tracking; body copy 16 px / 1.6.

## Shape & spacing
- "Sticker" style: 2 px ink outlines, rounded corners (10 / 16 / 24 px) and a solid ink offset shadow (`0 4px 0`) that collapses when pressed.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64 px.
- Touch targets ≥ 44 px.
