# Next.js Performance

## Bundle size

- `@next/bundle-analyzer` — wraps `next.config.js` and shows treemap of server + client bundles.
- Watch for large deps in Client Components: date libs (prefer `date-fns` functional imports or native `Intl`), icon sets (import individually), markdown renderers.

## Dynamic imports

Load heavy client components only when needed:

```tsx
import dynamic from 'next/dynamic'
const Editor = dynamic(() => import('./editor'), { ssr: false, loading: () => <Skel /> })
```

`ssr: false` is only valid inside Client Components. Use it for client-only libs (e.g., `monaco`, `react-pdf`) that break during SSR.

## Partial Prerendering (PPR)

Experimental/opt-in in Next 14/15. Static shell + streamed dynamic holes in one response. Enable via `experimental.ppr` in `next.config`. Wrap dynamic bits in `<Suspense>`; Next prerenders everything outside them and streams the holes at request time.

Check the installed Next version before recommending — PPR stability changed between 14 and 15.

## Streaming

- `loading.tsx` → automatic Suspense boundary for a segment.
- Manual `<Suspense>` around expensive children.
- Pass unresolved promises from Server → Client + `use(promise)` for data streaming (not just UI streaming).

## Images

- Always set `width`/`height` or `fill`. Without dimensions the browser can't reserve space → CLS.
- `priority` on the LCP image only. Sprinkled priorities defeat the optimization.
- `sizes` attribute matters for `fill` images — without it the browser downloads the largest source.

## Fonts

`next/font` does three things: downloads at build time, self-hosts on your origin, and sets `font-display: swap` + size-adjust to minimize CLS. Never use raw `<link href="fonts.googleapis..">`.

## Caching and ISR

See `caching.md`. The single biggest perf lever in most Next apps is getting route caching right.

## React Compiler

Next 15 supports React Compiler (experimental). It memoizes automatically — removes most `useMemo` / `useCallback` boilerplate. Enable via `experimental.reactCompiler`. Verify compat with your codebase before recommending broadly.
