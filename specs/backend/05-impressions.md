# Backend — Impressions / Views

Batch endpoint that increments `posts.viewCount` for a list of post IDs. No deduplication, no session tracking.

---

## Files

| Route | Verbs |
|-------|-------|
| `app/api/posts/views/route.ts` | POST |

---

## Validation

```ts
const viewsSchema = z.object({
  postIds: z.array(z.string().cuid()).min(0).max(100),
});
```

Cap at 100 post IDs per request — a single feed page is 20, so 100 is generous but bounds abuse.

---

## POST `/api/posts/views`

```ts
export async function POST(req: Request) {
  await requireSession();
  const { postIds } = viewsSchema.parse(await req.json());
  if (postIds.length === 0) return NextResponse.json({ updated: 0 });

  const result = await prisma.post.updateMany({
    where: { id: { in: postIds }, isDeleted: false },
    data: { viewCount: { increment: 1 } },
  });

  return NextResponse.json({ updated: result.count });
}
```

---

## Design Notes

- `updateMany` silently ignores non-existent IDs — no explicit 404.
- No per-user dedupe table for demo scale. If the same user scrolls past a post twice it counts twice; acceptable.
- No Socket.io broadcast for view counts — clients pick up latest counts on next feed fetch. Pushing view updates would generate high-frequency noise.

---

## Edge Cases

| Case | Status | Behavior |
|------|--------|----------|
| Empty `postIds` | 200 | `{ "updated": 0 }` short-circuit, no DB call |
| IDs for soft-deleted posts | 200 | Filtered out by `where isDeleted: false` |
| Not logged in | 401 | "Unauthorized" |
| > 100 IDs | 400 | zod max message |
| Malformed IDs | 400 | zod cuid message |
