# Frontend — Home Feed

The `/` route. Composer at top, infinite-scroll list beneath, realtime "New posts" pill, empty state with suggested users when the user follows nobody.

---

## Files

| File | Responsibility |
|------|---------------|
| `app/page.tsx` | Route — composes sections, requires auth |
| `components/feed/Feed.tsx` | Infinite-scroll list |
| `components/feed/NewPostsPill.tsx` | Pill that appears on socket `new-post` |
| `components/feed/EmptyFeedState.tsx` | "Follow some accounts…" + suggestions |
| `hooks/useFeed.ts` | SWR-infinite for `/api/feed` |

---

## Hook: `useFeed`

Uses SWR's infinite mode. Each page key encodes the cursor.

```ts
export function useFeed() {
  return useSWRInfinite<FeedPage>(
    (index, prev) => {
      if (prev && !prev.hasMore) return null;
      const cursor = prev?.nextCursor;
      return `/api/feed?limit=20${cursor ? `&cursor=${cursor}` : ""}`;
    },
    fetcher
  );
}
```

- Revalidates on focus (SWR default).
- Exposes `pages`, `size`, `setSize`, `isLoading`, `isValidating`, `mutate`.

---

## Infinite Scroll

`Feed.tsx` renders a sentinel `<div>` at the bottom wired to `useIntersection`. When it enters the viewport and `hasMore`, call `setSize(s => s + 1)`.

```tsx
const sentinelRef = useRef<HTMLDivElement>(null);
useIntersection(sentinelRef, { rootMargin: "400px" }, (entry) => {
  if (entry.isIntersecting && hasMore && !isValidating) setSize(s => s + 1);
});
```

The `400px` rootMargin triggers the next fetch before the user hits the literal bottom — smoother perceived scroll.

---

## Realtime: "New posts" pill

```tsx
const [pendingCount, setPendingCount] = useState(0);

useSocketEvent("new-post", ({ post }) => {
  const visibleAuthors = getCurrentAuthorIds(); // following + self
  if (!visibleAuthors.has(post.author.id)) return;
  if (isAlreadyInCache(post.id)) return; // our own optimistic post
  stashIncomingPost(post);
  setPendingCount(c => c + 1);
});

function onPillClick() {
  prependStashedPosts();
  setPendingCount(0);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
```

The pill floats sticky-top; clicking it merges stashed posts into page 0 and resets the counter.

---

## Empty State

If `pages[0].posts.length === 0` and the user follows nobody, show `EmptyFeedState` which renders `<SuggestedUsers />` (see Following module).

If the user follows people but they simply have no posts, show a less-prescriptive "No posts yet. Check back soon." message instead.

---

## UI

```
┌─────────────────────────────────┐
│  Home                           │
│  [Composer]                     │
│  ┌── New posts (3) ──┐          │
│                                 │
│  [PostCard]                     │
│  [PostCard]                     │
│  [PostCard]                     │
│                                 │
│  [sentinel — triggers load]     │
│  [Spinner while fetching]       │
└─────────────────────────────────┘
```

---

## Skeleton Loading

On first load (no pages yet): render 5 skeleton cards. Subsequent pages: no skeletons, just a bottom spinner.

---

## Timestamp Formatting

`lib/time.ts` implements:

| Age | Output |
|-----|--------|
| < 60s | "Just now" |
| < 60m | `{m}m` |
| < 24h | `{h}h` |
| < 7d | `{d}d` |
| else | `Mon DD` (e.g., "Mar 15") |

Re-rendered via `useEffect` every 60s so "2m" becomes "3m" without a full page refetch.

---

## Integrations

| Trigger | Effect |
|---------|--------|
| New post created by self | Optimistic prepend to page 0 (see Post spec) |
| Socket `new-post` for followed user | Stashed, pill counter increments |
| Socket `like-update` | Handled inside each `LikeButton` |
| Post deleted (own) | Remove from all pages via `mutate` |
| Follow/unfollow | Invalidate feed (`mutate(() => true)`) — set of visible authors changed |

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Cursor stale (post deleted) | Backend returns 400 "Invalid cursor" → drop cursor, refetch from top |
| User follows nobody | Empty state with suggestions |
| Socket disconnected mid-scroll | Posts still load via SWR; pill simply won't appear until reconnect |
| Very fast new-post flood | Pill shows truthful count; posts all stashed — click merges all |
| User's own post arrives via socket | De-duped by id against optimistic cache entry |
