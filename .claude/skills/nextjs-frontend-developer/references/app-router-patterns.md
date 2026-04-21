# App Router Patterns

## Route groups

Folders in parens don't affect the URL: `app/(marketing)/about/page.tsx` → `/about`. Use for organizing routes by concern or giving groups different root layouts.

## Parallel routes

Named slots via `@slot` folders. A layout renders multiple pages simultaneously:

```
app/
  layout.tsx         // receives children + @analytics + @team as props
  @analytics/
    page.tsx
  @team/
    page.tsx
  page.tsx
```

```tsx
export default function Layout({ children, analytics, team }) {
  return <>{children}{analytics}{team}</>
}
```

Useful for dashboards with independent loading / error boundaries per pane.

## Intercepting routes

`(.)segment` intercepts a sibling, `(..)segment` a level up, `(...)segment` from root. Typical use: modal over a list.

```
app/
  feed/
    page.tsx
    photo/[id]/page.tsx           // full page
    (.)photo/[id]/page.tsx        // modal when navigated from feed
```

Keep modal + full page in sync. Don't reach for intercepting routes for toggles or popovers — a Client Component dialog is simpler.

## Template vs Layout

`template.tsx` remounts on navigation (fresh state, re-runs effects). `layout.tsx` persists. Use `template` only when you specifically need remount semantics (e.g., page-transition animations).

## Error boundaries

`error.tsx` must be a Client Component and receives `{ error, reset }`. It catches errors from its segment and below. Put one at the root for global fallback, plus targeted ones around risky sub-trees.

`global-error.tsx` replaces the root layout when the root itself throws. It must render `<html>` and `<body>`.

## Loading UI

`loading.tsx` wraps the segment's `page.tsx` in Suspense automatically. For finer control, use `<Suspense>` inside the page around specific slow children.

## Route Handlers

`app/api/foo/route.ts` exports named methods:

```ts
export async function GET(req: Request) {
  return Response.json({ ok: true })
}
```

In Next 15, GET handlers are uncached by default. Add `export const dynamic = 'force-static'` or use `revalidate` for caching.

Prefer Server Actions over Route Handlers for in-app mutations. Keep Route Handlers for webhooks, third-party integrations, and public APIs.
