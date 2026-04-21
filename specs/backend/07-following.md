# Backend — Following

Follow/unfollow toggle, followers/following lists, suggested users, and profile lookup. Follower counts are computed with `count` queries (no denormalized counter at demo scale).

---

## Files

| Route | Verbs |
|-------|-------|
| `app/api/users/[id]/route.ts` | GET |
| `app/api/users/[id]/follow/route.ts` | POST |
| `app/api/users/[id]/followers/route.ts` | GET |
| `app/api/users/[id]/following/route.ts` | GET |
| `app/api/users/suggested/route.ts` | GET |

---

## POST `/api/users/:id/follow`

```ts
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  const targetId = params.id;
  if (targetId === session.user.id) return err(400, "You cannot follow yourself");

  const target = await prisma.user.findUnique({ where: { id: targetId }, select: { id: true } });
  if (!target) return err(404, "User not found");

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: session.user.id, followingId: targetId } },
  });

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } });
  } else {
    try {
      await prisma.follow.create({
        data: { followerId: session.user.id, followingId: targetId },
      });
    } catch (e) {
      if (!isPrismaUnique(e)) throw e; // concurrent insert → treat as already following
    }
  }

  const followerCount = await prisma.follow.count({ where: { followingId: targetId } });
  emitFollowUpdate(targetId, followerCount);

  return NextResponse.json({ following: !existing, followerCount });
}
```

---

## GET `/api/users/:id`

```ts
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSession(); // optional — public endpoint
  const user = await prisma.user.findUnique({
    where: { id: params.id },
    select: {
      id: true, username: true, displayName: true, bio: true,
      avatarUrl: true, createdAt: true,
    },
  });
  if (!user) return err(404, "User not found");

  const [followerCount, followingCount, isFollowing] = await Promise.all([
    prisma.follow.count({ where: { followingId: user.id } }),
    prisma.follow.count({ where: { followerId: user.id } }),
    session
      ? prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: session.user.id, followingId: user.id } },
        }).then(Boolean)
      : Promise.resolve(false),
  ]);

  return NextResponse.json({ ...user, followerCount, followingCount, isFollowing });
}
```

---

## GET `/api/users/:id/followers` and `/api/users/:id/following`

Both return the same shape — paginated list of users annotated with `isFollowing` for the current viewer.

```ts
// /followers — users that follow :id
const rows = await prisma.follow.findMany({
  where: { followingId: params.id },
  orderBy: { createdAt: "desc" },
  take: limit + 1,
  ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  include: {
    follower: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
  },
});
```

Annotate `isFollowing` with a single `findMany` over the viewer's follows:

```ts
const viewerFollows = session
  ? new Set(
      (await prisma.follow.findMany({
        where: { followerId: session.user.id, followingId: { in: rows.map(r => r.follower.id) } },
        select: { followingId: true },
      })).map(f => f.followingId)
    )
  : new Set<string>();

const users = rows.slice(0, limit).map(r => ({
  ...r.follower,
  isFollowing: viewerFollows.has(r.follower.id),
}));
```

`/following` is symmetric — `where: { followerId: params.id }` and uses `r.following`.

---

## GET `/api/users/suggested`

```ts
export async function GET(req: Request) {
  const session = await requireSession();
  const limit = Math.min(Number(new URL(req.url).searchParams.get("limit") ?? 5), 20);

  const alreadyFollowing = await prisma.follow.findMany({
    where: { followerId: session.user.id },
    select: { followingId: true },
  });
  const excludeIds = [...alreadyFollowing.map(f => f.followingId), session.user.id];

  // Most-followed users, excluding self + already-followed
  const users = await prisma.user.findMany({
    where: { id: { notIn: excludeIds } },
    orderBy: { followers: { _count: "desc" } },
    take: limit,
    select: {
      id: true, username: true, displayName: true, avatarUrl: true,
      _count: { select: { followers: true } },
    },
  });

  return NextResponse.json({
    users: users.map(u => ({
      id: u.id, username: u.username, displayName: u.displayName,
      avatarUrl: u.avatarUrl, followerCount: u._count.followers,
    })),
  });
}
```

---

## Socket.io

`emitFollowUpdate(userId, followerCount)` broadcasts `follow-update`. Any client rendering that profile updates its follower count.

---

## Edge Cases

| Case | Status | Behavior |
|------|--------|----------|
| Follow yourself | 400 | "You cannot follow yourself" |
| Target user does not exist | 404 | "User not found" |
| Already following → POST again | 200 | Toggles off (unfollow) |
| Not following → POST | 200 | Creates follow |
| Concurrent double-POST | 200 | UNIQUE constraint swallowed, count returned |
| Not logged in → suggested | 401 | "Unauthorized" |
| Not logged in → profile GET | 200 | `isFollowing: false` |
