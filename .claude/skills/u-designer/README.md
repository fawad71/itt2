# Monolith Design System

An original dark-mode design language for social and content products. High-contrast near-black surfaces, tight editorial typography, pill-shaped actions, and a single saturated accent (electric citron). Not a recreation of any existing branded product — all tokens, naming, and components are original.

## Brand

**Monolith** — architectural, symmetrical, quiet. The monogram is a single heavy "M" stroke (`assets/monogram.svg`), never rotated, never italicized. The wordmark pairs the monogram with "Monolith" set in Inter Tight 700 at tight tracking (`-1.5`).

Voice: direct, present-tense, sentence case.
- Do: "Drafts now survive refresh." · "18 new replies." · "This post is archived."
- Don't: "Drafts are now magically persisted!" · "You've got mail! 🎉" · "Oops, content unavailable."

## Visual foundations

- **Palette:** near-black canvas (`#0A0A0B`), layered surfaces in tight steps (`#121214`, `#1B1B1F`). Single electric citron accent `#E8F04A` for primary action; vermilion `#FF5B3A` for warm/destructive. Pure white `#FFFFFF` for foreground, graded mutes for secondary text.
- **Type:** Inter Tight for UI (400/500/600/700), JetBrains Mono for metadata, tokens, tags, and uppercase labels. Display sizes run tight (letter-spacing negative, down to `-3.2` at 96px); body is 17px and stays open.
- **Radius:** pills (`9999px`) for all buttons and rail-nav active states. Cards/inputs stay architectural at `2–4px` — never soft.
- **Spacing:** 4-base rhythm — 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64.
- **Borders:** hairline 1px at `#26262B` (`--border-subtle`). Stronger dividers and focus rings at `#3A3A42`.
- **Shadows:** none on flat ink. Elevated ("rise") and floating ("float") reserved for modals/popovers. A fourth "glow" style uses the citron accent for focus emphasis.
- **Hover:** buttons brighten ~8% (`filter: brightness(1.1)`); list rows gain `rgba(255,255,255,.03)` wash. No scale transforms.
- **Focus:** inputs jump border to citron + a 3px `rgba(232,240,74,.18)` outer glow — no ambiguity about where keystrokes go.
- **Motion:** 120ms fast / 160ms base / 240ms slow, all `cubic-bezier(.2,.6,.2,1)`. Spring-free.
- **Imagery:** high-contrast photography, warm-cool neutral grading. No illustrations in product UI. Avatars circular; media clips to 12px radius.

## Layout

- **Desktop (3-column):** 275px nav rail · 600px feed · 350px discovery rail. Nav and discovery are sticky; feed scrolls.
- **Mobile:** single column with bottom tab bar (Home · Discover · Signals · Inbox · Spaces — accent underline on active tab).

## Content rules

- Sentence case everywhere. Uppercase only for mono-typed metadata labels ("NEW", "BETA", "TRENDING").
- Numerals always numeric (`1.2K posts`, `3 min ago`).
- No trailing periods on buttons or single-line labels.
- No emoji in system surfaces. User-generated content may include them.
- Second-person for prompts ("Your feed"). First-person plural for system messages ("We'll keep you posted").

## Iconography

Inline SVG, 1.7–1.8px stroke, `currentColor` so icons inherit text color. Sizes: 16px dense metadata, 20px inline/nav-rail, 22–24px mobile tab bar. Use `fill="currentColor"` only on the active nav item; otherwise stroke-only.

## Fonts

Loaded from Google Fonts:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
```

## Index

- `SKILL.md` — skill descriptor & usage rules
- `tokens.css` — CSS custom properties (authoritative)
- `components.md` — component recipes
- `assets/monogram.svg` — brand mark
- `templates/starter.html` — blank dark canvas, tokens + fonts pre-wired
