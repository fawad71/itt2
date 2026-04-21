# Next.js Caching Reference

Next.js has four caches. Confusion about which one is in play causes most "why is my data stale/fresh" bugs.

## The four caches

| Cache | Scope | Purpose | Lifetime |
|-------|-------|---------|----------|
| Request Memoization | React render | Dedupe identical `fetch` calls in one render | Per request |
| Data Cache | Server, across requests | Persist `fetch` results | Until revalidated |
| Full Route Cache | Server, at build/first-hit | Store rendered RSC payload + HTML | Until revalidated or redeployed |
| Router Cache | Client (in-memory) | Cache RSC payloads of visited routes for back/forward nav | Session, with soft TTL |

## Controlling each

### Request Memoization
Automatic. Deduplicates identical `fetch(url, opts)` during one render tree. No opt-in / opt-out needed — it's a React feature.

### Data Cache
Controlled by `fetch` options:
- `{ cache: 'force-cache' }` — cache until revalidated.
- `{ cache: 'no-store' }` — never cache; always fresh.
- `{ next: { revalidate: N } }` — cache N seconds.
- `{ next: { tags: ['x'] } }` — taggable; invalidate with `revalidateTag('x')`.

**Next 15 default**: `fetch` is NOT cached unless you ask. Set `cache: 'force-cache'` or `next.revalidate` explicitly.

For non-fetch sources (ORM, SDK), use `unstable_cache`:
```ts
import { unstable_cache } from 'next/cache'
const getUser = unstable_cache(
  async (id: string) => db.user.findUnique({ where: { id } }),
  ['user'],
  { revalidate: 60, tags: ['user'] }
)
```

### Full Route Cache
A route is statically rendered (full route cached) unless it uses dynamic APIs: `cookies()`, `headers()`, `searchParams`, `draftMode()`, or an uncached fetch. Using any of them opts the route into dynamic rendering.

Force static or dynamic via route segment config:
```ts
export const dynamic = 'force-static' | 'force-dynamic' | 'auto'
export const revalidate = 60 // ISR
```

### Router Cache (client)
Invalidated by:
- `router.refresh()` — refetches current route.
- `revalidatePath('/foo')` from a Server Action — invalidates on next navigation.
- Full page reload.

## Invalidation patterns

From a Server Action or Route Handler:
```ts
import { revalidatePath, revalidateTag } from 'next/cache'
revalidatePath('/posts')      // invalidates the route
revalidateTag('posts')         // invalidates all fetches tagged 'posts'
```

After a mutation, call `revalidatePath` or `revalidateTag` before returning — otherwise the client will re-render with stale server data.

## Debugging stale/fresh bugs

1. Is the route statically or dynamically rendered? Check the build output (`○` static, `ƒ` dynamic, `◐` partial).
2. Did the fetch have `cache` / `revalidate` set? What's the installed Next version default?
3. Is there a `revalidateTag`/`revalidatePath` after the mutation?
4. Is the client looking at stale Router Cache? `router.refresh()` after the action.
