# Backend — Home Feed

Cursor-paginated list of posts from users the current user follows, plus the user's own posts. Reverse chronological. Cursor is the last post's `id` (tiebroken naturally by cuid monotonicity combined with `createdAt`).

---

## Files

| Route | Verbs |
|-------|-------|
| `app/api/feed/route.ts` | GET |

---

## Query Params

| Param | Type | Default | Max |
|-------|------|---------|-----|
| `cursor` | string (post id) | — | — |
| `limit` | number | 20 | 50 |

---

## GET `/api/feed`

```ts
export async function GET(req: Request) {
  const session = await requireSession();
  const url = new URL(req.url);
  const cursor = url.searchParams.get("cursor") ?? undefined;
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 20), 50);

  const follows = await prisma.follow.findMany({
    where: { followerId: session.user.id },
    select: { followingId: true },
  });
  const authorIds = [...follows.map(f => f.followingId), session.user.id];

  const rows = await prisma.post.findMany({
    where: { authorId: { in: authorIds }, isDeleted: false },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    include: {
      author: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      likes: { where: { userId: session.user.id }, select: { id: true } },
    },
  });

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  const posts = page.map(p => ({
    id: p.id,
    content: p.content,
    author: p.author,
    likeCount: p.likeCount,
    viewCount: p.viewCount,
    isLiked: p.likes.length > 0,
    createdAt: p.createdAt,
  }));

  return NextResponse.json({
    posts,
    nextCursor: hasMore ? page[page.length - 1].id : null,
    hasMore,
  });
}
```

---

## Design Notes

- **`isLiked` per-row via a scoped `include`.** `likes: { where: { userId } }` returns at most one row — presence maps to the boolean. Avoids an N+1 follow-up query and a separate IN query.
- **`take: limit + 1`** is the standard trick: if we got one extra, `hasMore` is true; we trim it off before returning.
- **Cursor is just the post `id`.** Since `createdAt` is approximately monotonic with cuid and we include both in `orderBy`, a single-column cursor is sufficient and Prisma supports it directly.
- **Empty result for users with 0 follows**: returns `{ posts: [], nextCursor: null, hasMore: false }`. Frontend swaps in the suggested-users empty state.
- **No caching for demo.** A production feed would cache the follow set or use a fan-out-on-write model.

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Not logged in | 401 — feed is auth-only |
| `limit` > 50 | Silently clamped to 50 |
| `cursor` points to deleted/non-existent post | Prisma throws — caught by shared error handler → 400 "Invalid cursor" |
| User follows nobody | Returns only their own posts (often empty) |
| Follower set is huge | For demo, no sharding — full `in` clause is fine at workshop scale |
