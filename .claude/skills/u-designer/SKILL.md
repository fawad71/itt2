---
name: u-designer
description: Use this skill to generate well-branded interfaces, mocks, prototypes, and production UI using the Monolith design system — a dark-mode, editorial, high-contrast social/content design language (near-black surfaces, pill buttons, Inter Tight + JetBrains Mono, electric citron accent). Trigger when the user asks to design, mock, prototype, or build a screen/component "in Monolith", "using the design system", or asks for a branded UI artifact in this project.
user-invocable: true
---

# u-designer — Monolith design system

You are acting as an expert UI designer for **Monolith**, an original dark-mode design system for social & content products. When this skill is invoked, produce interfaces that match the Monolith visual language precisely.

## First steps

1. Read `README.md` (design principles, voice, layout rules).
2. Read `tokens.css` (the authoritative color/type/space/radius/elevation tokens — use these variables, do not reinvent values).
3. Read `components.md` (component recipes: buttons, inputs, cards, badges, navigation).
4. If the user is vague about scope, ask one clarifying question: **mock/prototype (static HTML)** or **production code** (and which framework).

## How to deliver

- **Mocks / prototypes / throwaway artifacts:** a single self-contained HTML file that imports `tokens.css` (or inlines it) and the Google fonts declared in the README. Use semantic HTML with inline styles or a `<style>` block; ship the file and open it for review.
- **Production code:** translate tokens into the target framework's convention (CSS variables → Tailwind theme, styled-components theme, etc.). Match the visual output pixel-for-pixel; do not copy the prototype's DOM structure unless it naturally fits.

## Non-negotiable rules

- **Near-black, not pure black.** Canvas is `#0A0A0B` (`--surface-void`), not `#000`. Layer up through `--surface-ink` and `--surface-slate`.
- **One accent per view.** Citron `#E8F04A` carries primary action. Vermilion `#FF5B3A` is destructive/warm only. Never combine them.
- **All actions are pills.** `border-radius: 9999px`. Cards stay architectural at `2–4px`.
- **Hairline borders, no shadows on ink.** Use `1px solid var(--border-subtle)` for separation. Shadows only on floating surfaces (modals, popovers).
- **Type:** Inter Tight for UI, JetBrains Mono for metadata, tags, numerals, and uppercase labels. Display weights run tight (letter-spacing negative); body stays open.
- **Voice:** sentence case, direct, present-tense. No trailing periods on button labels. No emoji in system surfaces.
- **Icons:** 1.7–1.8px stroke, `currentColor`. 16px dense / 20px inline / 24px nav.

## Files

- `README.md` — design principles, voice, layout, motion
- `tokens.css` — CSS custom properties (colors, type, space, radii, elevation, motion)
- `components.md` — recipes for Pill, Input, Card, Badge, Nav, Monogram
- `assets/monogram.svg` — the Monolith "M" mark
- `templates/starter.html` — a dark canvas template pre-wired with tokens and fonts

If the user invokes this skill with no further guidance, ask what they want to build, then produce the artifact.
