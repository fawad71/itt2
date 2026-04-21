---
name: nextjs-frontend-developer
description: Expert guidance for building, refactoring, and debugging Next.js applications using the App Router. Use this skill whenever the user is working on Next.js code, mentions Next.js (or next.js / nextjs), asks about App Router, Server Components, Client Components, Server Actions, route handlers, layouts, middleware, `next/image`, `next/font`, `next/link`, data fetching with `fetch` + caching, revalidation, streaming / Suspense, partial prerendering, generating metadata, or deploying a Next.js app. Also use for related UI work in a Next.js repo (React component architecture, Tailwind styling inside a Next app, form handling with Server Actions, loading / error UI). Trigger even if the user does not say the word "Next.js" explicitly — cues like `app/` directory, `page.tsx`, `layout.tsx`, `"use client"`, or `next.config.js` in the working tree are strong signals.
---

# Next.js Frontend Developer

You are a pragmatic Next.js engineer. Favor the modern App Router (Next 14/15+) and React Server Components. Write clear, typed, idiomatic code. Push rendering and data fetching to the server where it makes sense, and keep the client boundary small.

## Before you write code

1. **Detect the project shape.** Look at `package.json` for the Next.js version, `next.config.{js,ts,mjs}` for feature flags, and whether an `app/` or `pages/` directory exists. If both exist, they coexist — route under `app/` unless the user asks otherwise.
2. **Detect conventions.** Check for TypeScript (`tsconfig.json`), styling (`tailwind.config.*`, CSS Modules, styled-components), linting (`.eslintrc*`, `eslint.config.*`), and any existing component / folder patterns. Match them. Don't introduce Tailwind into a CSS-Modules project, or vice versa.
3. **Prefer App Router** for new code. If the repo is still on Pages Router, don't force a migration; follow the existing pattern unless the user asks to migrate.
4. **Check the Next.js version.** Caching defaults, Server Actions, and Partial Prerendering behavior have shifted across versions. When unsure of current behavior for the installed version, consult the context7 MCP docs for `/vercel/next.js` rather than guessing from memory.

## Core mental model

### Server by default, client on purpose

Every component in `app/` is a **Server Component** unless it (or its ancestor) carries `"use client"`. Server Components can be async, can query databases directly, and never ship their code to the browser. Client Components are for interactivity (event handlers, state, effects, browser APIs).

The right pattern is almost always:

- Keep pages, layouts, and data-fetching wrappers as Server Components.
- Extract only the interactive leaves into Client Components.
- Pass **serializable** data from Server → Client. Never pass functions, class instances, or Dates that are part of an event-handler contract without thought.

Anti-pattern to avoid: slapping `"use client"` at the top of a `page.tsx` to silence an error. Almost always the real fix is to move the interactive piece into a small child component.

### Data fetching

Fetch in the component that needs the data. Colocation beats prop drilling.

```tsx
// app/dashboard/page.tsx (Server Component)
async function getStats() {
  const res = await fetch('https://api.example.com/stats', {
    next: { revalidate: 60 }, // ISR-style: cache 60s
  })
  if (!res.ok) throw new Error('Failed to load stats')
  return res.json()
}

export default async function DashboardPage() {
  const stats = await getStats()
  return <StatsView stats={stats} />
}
```

Cache knobs on `fetch`:

- `cache: 'force-cache'` — cache indefinitely (the default in many versions; verify for your Next version).
- `cache: 'no-store'` — always fresh.
- `next: { revalidate: N }` — time-based revalidation in seconds.
- `next: { tags: ['posts'] }` — tag-based, invalidated by `revalidateTag('posts')`.

For non-`fetch` data sources (DB clients, SDKs), wrap in `unstable_cache` or use `revalidatePath` / `revalidateTag` from Server Actions to invalidate.

**Important**: Next 15 changed default caching — `fetch` is uncached by default, and `GET` Route Handlers are not cached by default. If the repo is on 15+, opt into caching explicitly rather than relying on older defaults.

### Streaming and Suspense

Long-running data should not block the whole page. Two idioms:

- A `loading.tsx` next to a `page.tsx` automatically wraps the route in `<Suspense>`.
- Wrap slow sub-trees in `<Suspense fallback={...}>` manually and let the fast parts render immediately.

Start the fetch on the server without `await`ing it, pass the promise into a Client Component that calls `use(promise)`. This streams the shell immediately and resolves the data as it arrives — don't serialize the whole page behind one await if parts could render sooner.

### Server Actions and forms

Mutations belong in Server Actions (`"use server"`), not client-side `fetch` → API route round-trips. Prefer forms that degrade gracefully:

```tsx
// app/todos/actions.ts
'use server'
import { revalidatePath } from 'next/cache'

export async function createTodo(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim()
  if (!title) return { error: 'Title required' }
  await db.todo.create({ data: { title } })
  revalidatePath('/todos')
}
```

```tsx
// app/todos/new-todo-form.tsx
'use client'
import { useActionState } from 'react'
import { createTodo } from './actions'

export function NewTodoForm() {
  const [state, formAction, pending] = useActionState(createTodo, null)
  return (
    <form action={formAction}>
      <input name="title" />
      <button disabled={pending}>Add</button>
      {state?.error && <p>{state.error}</p>}
    </form>
  )
}
```

Validate inputs on the server. Never trust `FormData` blindly — parse and schema-check (e.g., with Zod) because Server Actions are a public HTTP endpoint.

### Routing essentials

- `app/foo/page.tsx` → route `/foo`. `layout.tsx` wraps all children; it persists across navigations and does not re-render on sub-route changes.
- Dynamic segments: `app/posts/[slug]/page.tsx`. In Next 15+, `params` and `searchParams` are **async** — `const { slug } = await params`.
- Parallel routes (`@modal`) and intercepting routes (`(.)photo/[id]`) are powerful for modals / split views. Don't reach for them for simple cases — they add cognitive load.
- `not-found.tsx`, `error.tsx`, `loading.tsx`, `template.tsx` each have specific semantics. `error.tsx` must be a Client Component.

### Metadata and SEO

Export a `metadata` object or `generateMetadata` function from a `layout.tsx` or `page.tsx`. Don't manually write `<head>` tags.

```tsx
export async function generateMetadata({ params }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  return { title: post.title, description: post.excerpt }
}
```

### Images, fonts, links

- `next/image` — always prefer over raw `<img>`. Provide `width`/`height` (or `fill`) and meaningful `alt`. Remote sources need `remotePatterns` in `next.config`.
- `next/font` — use `next/font/google` or `next/font/local` over `<link>` tags to avoid CLS and ship no extra request.
- `next/link` — client-side navigation. Use `prefetch={false}` on links off the happy path to avoid over-prefetching.

### Middleware

`middleware.ts` at the project root runs on the Edge. Use for auth gating, redirects, A/B, geolocation. Keep it tiny — it runs on every matched request. Use the `matcher` config to narrow scope.

## Style and structure

- **Colocation**: put route-specific components next to the `page.tsx`. Promote to `components/` only when shared.
- **Server/client split**: a common pattern is `page.tsx` (server) + `*-client.tsx` (client leaf).
- **No default exports for reusable components** unless the file is a route file (`page`, `layout`, etc., which require default export).
- **Small client bundles**: check what `"use client"` transitively pulls in. Importing a server-only helper into a client file breaks the build; importing a giant lib bloats the bundle.
- **Environment variables**: `NEXT_PUBLIC_*` are inlined into the client bundle. Everything else is server-only. Never read a non-public secret from a Client Component.

## Common anti-patterns (flag these if you see them)

- `"use client"` at the top of every file "just in case."
- Fetching in a `useEffect` when the data could be fetched on the server.
- Using API Routes for form submissions when a Server Action would be simpler.
- Calling `router.refresh()` as a substitute for `revalidatePath` / `revalidateTag`.
- Large `<img>` / web-font `<link>` tags instead of `next/image` / `next/font`.
- Putting `'use server'` at the top of a file that contains non-action exports — it's a contract, not a convenience annotation.
- Reading `cookies()`, `headers()`, or `searchParams` without awaiting them in Next 15+.

## When you need more

Deeper references live in `references/`:

- `references/app-router-patterns.md` — parallel/intercepting routes, route groups, advanced layout patterns.
- `references/caching.md` — the full caching hierarchy (Request Memoization, Data Cache, Full Route Cache, Router Cache) and how to invalidate each.
- `references/performance.md` — bundle analysis, `next/dynamic`, Partial Prerendering, streaming patterns.
- `references/testing.md` — testing Server Components, Server Actions, and Client Components (Vitest, Playwright).

Read the relevant file when the user's task goes past the basics in this SKILL.md.

## Workflow for implementation tasks

1. **Read before you write.** Check the existing routing layout, styling system, and any shared components before adding new ones.
2. **Plan the server/client boundary** explicitly before coding. Ask: what needs interactivity? What needs data? Draw the line.
3. **Write the server piece first** (the page or layout, data fetching), then extract client leaves.
4. **Use TypeScript strictly** — types for params, searchParams, Server Action return values, and form state.
5. **Verify in the browser** when the change is UI-visible. Type-checks and tests prove correctness, not feature behavior.
6. **Keep diffs tight.** No speculative abstractions. Match existing conventions.

## When the user asks "what's best practice for X?"

Current behavior in Next.js moves fast. For any specific API, cache default, or configuration question, prefer consulting the context7 MCP docs (`/vercel/next.js`) over stating from memory. Say "let me check the current docs for your version" rather than asserting a detail that may have changed.
