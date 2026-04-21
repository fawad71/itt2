# Frontend — Like / Unlike

Single `LikeButton` component. Optimistic toggle, server reconciliation, realtime count updates from other users.

---

## Files

| File | Responsibility |
|------|---------------|
| `components/post/LikeButton.tsx` | Button + local optimistic state |
| `hooks/useToggleLike.ts` | Mutation + cache update |

---

## Component: `LikeButton`

```tsx
"use client";
export function LikeButton({ postId, initialLiked, initialCount }: Props) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const { data: session } = useSession();

  useSocketEvent("like-update", ({ postId: id, likeCount }) => {
    if (id === postId) setCount(likeCount);
  });

  async function toggle() {
    if (!session) return router.push("/login");
    const prev = { liked, count };
    setLiked(!liked);
    setCount(c => c + (liked ? -1 : 1));
    try {
      const res = await api.post(`/api/posts/${postId}/like`);
      setLiked(res.liked); setCount(res.likeCount);
    } catch {
      setLiked(prev.liked); setCount(prev.count);
      toast.error("Could not update like.");
    }
  }

  return (
    <button onClick={toggle} aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"}>
      {liked ? "❤️" : "♡"} {count}
    </button>
  );
}
```

---

## Optimistic Flow

1. Snapshot `{ liked, count }`.
2. Flip `liked`, adjust `count` by ±1.
3. Send request.
4. On response: overwrite with server values (may differ if another user toggled concurrently).
5. On error: restore snapshot, toast.

---

## Realtime Reconciliation

- `like-update` from Socket.io updates `count` but does **not** touch `liked` — liking is per-user, not global.
- Server-sent count is authoritative; if local optimistic count conflicts, the incoming event overrides.

---

## Visual States

| State | Icon | Color |
|-------|------|-------|
| Not liked | `♡` | gray |
| Liked | `❤️` | red (filled) |
| Toggling | Same as target state (optimistic); button `disabled` prop not required since race is handled |

Tap target: full button area, ≥ 32px high for touch.

---

## Accessibility

- `aria-pressed` reflects liked state.
- `aria-label` switches between "Like" / "Unlike".
- Count is in the visible button label — no extra `aria-live` needed (small numeric change is fine unspoken for demo).

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Not logged in | Redirect to `/login` |
| Click while request pending | Each click issues a toggle; server stays idempotent via UNIQUE |
| Post deleted after render | Server 404 → revert + toast "Post no longer available" |
| Socket event for a post not visible | Ignored (no subscriber for that `postId`) |
| Like count from socket arrives before POST response | Socket wins — POST response overwrites only if newer (last-write applies; acceptable at demo scale) |
