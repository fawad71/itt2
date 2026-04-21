# Backend — Like / Unlike

Single toggle endpoint. Keeps `posts.likeCount` denormalized and in sync via a transaction. Broadcasts updated count via Socket.io.

---

## Files

| Route | Verbs |
|-------|-------|
| `app/api/posts/[id]/like/route.ts` | POST |

---

## POST `/api/posts/:id/like`

```ts
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  const postId = params.id;

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true, isDeleted: true },
  });
  if (!post || post.isDeleted) return err(404, "Not found");

  const existing = await prisma.like.findUnique({
    where: { userId_postId: { userId: session.user.id, postId } },
  });

  const { liked, likeCount } = await prisma.$transaction(async (tx) => {
    if (existing) {
      await tx.like.delete({ where: { id: existing.id } });
      const updated = await tx.post.update({
        where: { id: postId },
        data: { likeCount: { decrement: 1 } },
        select: { likeCount: true },
      });
      return { liked: false, likeCount: updated.likeCount };
    } else {
      try {
        await tx.like.create({ data: { userId: session.user.id, postId } });
      } catch (e) {
        if (isPrismaUnique(e)) {
          // concurrent insert — treat as no-op, re-read count
          const p = await tx.post.findUnique({ where: { id: postId }, select: { likeCount: true } });
          return { liked: true, likeCount: p!.likeCount };
        }
        throw e;
      }
      const updated = await tx.post.update({
        where: { id: postId },
        data: { likeCount: { increment: 1 } },
        select: { likeCount: true },
      });
      return { liked: true, likeCount: updated.likeCount };
    }
  });

  emitLikeUpdate(postId, likeCount);
  return NextResponse.json({ liked, likeCount });
}
```

---

## Why a Transaction

The `likes` row and `posts.likeCount` must move together. If the insert succeeds but the counter update fails, the UI and the truth diverge. Wrapping both in `$transaction` keeps them consistent under concurrent toggles.

The `UNIQUE(userId, postId)` constraint handles double-click races: a duplicate insert throws P2002, caught and converted to a no-op read.

---

## Socket.io

```ts
emitLikeUpdate(postId, likeCount); // emits 'like-update' { postId, likeCount }
```

Broadcast to all sockets. Clients update any rendered card with that `postId`.

---

## Edge Cases

| Case | Status | Message |
|------|--------|---------|
| Not logged in | 401 | "Unauthorized" |
| Post not found or soft-deleted | 404 | "Not found" |
| Double-click race | 200 | Idempotent — returns current state |
| Self-like | 200 | Allowed (no restriction) |
