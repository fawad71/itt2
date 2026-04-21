# Frontend — Impressions / Views

Every time the feed fetches a page, the client reports the post IDs it rendered to `/api/posts/views`. No viewport observation, no per-card tracking — just a single batched call per page load.

---

## Files

| File | Responsibility |
|------|---------------|
| `hooks/useViewTracker.ts` | Fire batched view calls when a new feed page lands |
| `components/post/ViewCounter.tsx` | Render the eye icon + count |

---

## Hook: `useViewTracker`

```ts
export function useViewTracker() {
  const seen = useRef<Set<string>>(new Set());

  function track(postIds: string[]) {
    const fresh = postIds.filter(id => !seen.current.has(id));
    if (fresh.length === 0) return;
    fresh.forEach(id => seen.current.add(id));
    // Fire and forget — do not block UI on this.
    api.post("/api/posts/views", { postIds: fresh }).catch(() => {
      // Non-critical. Do not retry, do not toast.
    });
  }

  return track;
}
```

- Deduped per session via `seen` set — avoids double-counting when a page is re-rendered (e.g., scroll up then down).
- Fire-and-forget: a failed view report is silent.

---

## Integration with Feed

```tsx
function Feed() {
  const track = useViewTracker();
  const { pages } = useFeed();
  useEffect(() => {
    const lastPage = pages[pages.length - 1];
    if (lastPage) track(lastPage.posts.map(p => p.id));
  }, [pages.length]);
}
```

Fires once per newly-loaded page, not once per card. This makes view counting O(pages) rather than O(posts × scroll).

---

## `ViewCounter`

```tsx
export function ViewCounter({ count }: { count: number }) {
  return <span aria-label={`${count} views`}>👁 {count}</span>;
}
```

- No update-on-socket for views — counts refresh on next feed fetch, which is frequent enough for demo.
- Display: exact integer. No "1.2k" formatting at demo scale.

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Page loads but all IDs already seen | `track` short-circuits, no API call |
| `/api/posts/views` 500s | Silently swallowed; console.debug only in dev |
| User scrolls fast — many pages load quickly | Each page fires one batched call; server handles in parallel |
| User opens feed in two tabs | Each tab has its own `seen` set — post counted once per tab (acceptable) |
| Own posts | Still counted — author sees their own view count climb (fine for demo) |
