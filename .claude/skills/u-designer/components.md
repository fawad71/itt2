# Monolith component recipes

All recipes assume `tokens.css` is loaded. Copy and adapt.

## Pill button (the only button shape)

All actions are pills (`border-radius: var(--r-pill)`). Solid = primary. Accent = *the* most important action on screen (one per view). Outline = secondary. Ghost = tertiary/link-like. Danger = destructive. Disabled = non-interactive.

```html
<button class="m-pill m-pill--solid">Continue</button>
<button class="m-pill m-pill--accent">Create account</button>
<button class="m-pill m-pill--outline">Sign in</button>
<button class="m-pill m-pill--ghost">Forgot password?</button>
<button class="m-pill m-pill--danger">Delete</button>
<button class="m-pill m-pill--disabled" disabled>Next</button>
```

```css
.m-pill {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--sp-sm);
  padding: var(--sp-md) 22px; font-family: var(--font-sans); font-size: 15px;
  font-weight: var(--fw-semi); letter-spacing: -0.1px;
  border-radius: var(--r-pill); border: 1px solid transparent;
  cursor: pointer; transition: filter var(--dur-fast) var(--ease);
}
.m-pill:hover   { filter: brightness(1.1); }
.m-pill:active  { filter: brightness(.95); }

.m-pill--sm { padding: var(--sp-sm) var(--sp-lg); font-size: 13px; }
.m-pill--lg { padding: var(--sp-lg) 28px; font-size: 16px; }

.m-pill--solid   { background: var(--text-fg); color: var(--surface-ink); border-color: var(--text-fg); }
.m-pill--accent  { background: var(--accent-primary); color: var(--surface-ink); border-color: var(--accent-primary); }
.m-pill--outline { background: transparent; color: var(--text-fg); border-color: var(--border-default); }
.m-pill--ghost   { background: transparent; color: var(--text-fg); }
.m-pill--danger  { background: var(--accent-warm); color: var(--text-fg); border-color: var(--accent-warm); }
.m-pill--disabled{ background: var(--border-subtle); color: var(--text-mute); border-color: var(--border-subtle); cursor: not-allowed; }
```

## Icon button (circular, 44×44)

```css
.m-iconbtn {
  width: 44px; height: 44px; border-radius: var(--r-pill);
  background: var(--surface-ink); color: var(--text-fg);
  border: 1px solid var(--border-subtle);
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
}
```
Inner SVG: 16×16, stroke 1.8, `currentColor`.

## Text input

Square well (`--r-hair`) on `--surface-ink`. Resting border is quiet; focus jumps to citron with a 3px soft glow.

```css
.m-field { background: var(--surface-ink); border: 1px solid var(--border-subtle);
  padding: 14px var(--sp-lg); border-radius: var(--r-hair); }
.m-field:focus-within { border-color: var(--accent-primary); border-width: 1.5px;
  box-shadow: 0 0 0 3px var(--accent-soft); }
.m-field.is-error { border-color: var(--state-bad); border-width: 1.5px; }
.m-field__label { font-size: 11px; color: var(--text-mute); margin-bottom: 2px; }
.m-field:focus-within .m-field__label { color: var(--accent-primary); }
.m-field.is-error .m-field__label { color: var(--state-bad); }
.m-field__input { font-size: 15px; color: var(--text-fg); background: none; border: 0; outline: 0; width: 100%; }
.m-field__help { font-size: 12px; color: var(--state-bad); margin-top: 6px; } /* error only */
```

## Toggle

```css
.m-toggle { width: 40px; height: 22px; border-radius: var(--r-pill);
  background: var(--border-default); position: relative; transition: background var(--dur-base) var(--ease); }
.m-toggle[aria-checked="true"] { background: var(--accent-primary); }
.m-toggle::after { content: ""; position: absolute; top: 2px; left: 2px; width: 18px; height: 18px;
  border-radius: 50%; background: var(--surface-void);
  transition: left var(--dur-base) var(--ease); }
.m-toggle[aria-checked="true"]::after { left: 20px; }
```

## Checkbox

Square 18×18, `--r-xs`; filled citron with ink tick when checked.

## Search field (pill-shaped)

Use `border-radius: var(--r-pill)` with a leading 14px magnifier SVG in `--text-mute`.

## Card (post / promo / trend)

All cards: `background: var(--surface-ink)` (promo uses `--surface-slate`), `1px solid var(--border-subtle)`, `border-radius: var(--r-hair)`, padding `var(--sp-xl)`. No shadows on flat ink.

- **Post card:** 44px round avatar + name (15px/600) + `@handle · 2h` in mono/12px/`--text-mute`. Body at 16px/1.5. Footer row of mono counters (`↺ 48 · ♡ 312 · ◷ 4.2k`) at 13px in `--text-mute`.
- **Promo card:** uses `--surface-slate`, title with uppercase mono badge beside it (`50% OFF` on `--accent-primary`). Closes with a small accent pill.
- **Trend card:** uppercase mono label ("TRENDING"), stacked rows of topic + `1.2k posts` metadata.

## Badge

```css
.m-badge { font-family: var(--font-mono); font-size: 11px; font-weight: var(--fw-bold);
  padding: 5px 9px; border-radius: var(--r-xs); letter-spacing: 0.5px; text-transform: uppercase; }
.m-badge--new   { background: var(--accent-primary); color: var(--surface-ink); }
.m-badge--pro   { background: var(--text-fg); color: var(--surface-ink); }
.m-badge--sale  { background: var(--accent-warm); color: var(--text-fg); }
.m-badge--beta  { background: transparent; color: var(--text-fg); border: 1px solid var(--border-default); }
.m-badge--draft { background: var(--surface-slate); color: var(--text-dim); border: 1px solid var(--border-subtle); }
```

## Status dot

8×8 circle + label. Colors: `--state-ok` (online), `--state-warn` (away), `--state-bad` (DND), `--text-mute` (offline).

## Tag

Mono, 13px, `--text-soft` on `--surface-ink` with `1px solid --border-subtle`, `5px 10px` padding, `--r-xs`. Always hash-prefixed: `#design`, `#systems`.

## Navigation — left rail

275px-wide column, `--surface-ink` with hairline border, 20px inner padding, 6px gap between items.

- Items: `10px 14px` padding, `--r-pill` radius. Inactive: `--text-soft`, stroke-only SVG. Active: `background: var(--text-fg)`, `color: var(--surface-ink)`, filled SVG, weight 600.
- Inbox badge: 18×18 circle in `--accent-primary` with mono count in `--surface-ink`.
- Rail ends with a full-width `m-pill--solid m-pill--lg Compose` button.

## Navigation — top tabs

Row of labels with `18px 24px` padding on `--surface-ink`. Active tab: `--text-fg`/600 with a 3px bottom underline in `--accent-primary` (top corners rounded 3px). Inactive: `--text-dim`/500.

## Navigation — mobile bottom bar

Five icons around `justify-content: space-around`, 14px vertical padding, 22px SVG + 10px mono uppercase label below. Active item uses `fill="currentColor"` and `--text-fg`; others stroke-only in `--text-mute`.

## Monogram

Use `assets/monogram.svg`, or inline:

```html
<svg width="32" height="32" viewBox="0 0 32 32">
  <path d="M4 28 V6 L16 22 L28 6 V28" stroke="currentColor" stroke-width="3.2"
        stroke-linecap="square" stroke-linejoin="miter" fill="none" />
</svg>
```

## Verified mark

12-point starburst in any of `--accent-primary` / `--text-fg` / `--text-dim`, with a checkmark in `--surface-ink` inside. Used beside display names.
