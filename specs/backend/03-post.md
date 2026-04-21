# Backend — Posts

Create and soft-delete posts. Listing is handled by the Feed module.

---

## Files

| Route | Verbs |
|-------|-------|
| `app/api/posts/route.ts` | POST |
| `app/api/posts/[id]/route.ts` | DELETE |

---

## Validation

```ts
const createPostSchema = z.object({
  content: z.string().transform(s => s.trim()).pipe(
    z.string().min(1, "Post cannot be empty").max(280)
  ),
});
```

---

## POST `/api/posts`

```ts
export async function POST(req: Request) {
  const session = await requireSession();
  const { content } = createPostSchema.parse(await req.json());

  const post = await prisma.post.create({
    data: { content, authorId: session.user.id },
    include: { author: { select: { id: true, username: true, displayName: true, avatarUrl: true } } },
  });

  const shaped = { ...post, isLiked: false };
  emitNewPost(shaped);
  return NextResponse.json(shaped, { status: 201 });
}
```

---

## DELETE `/api/posts/:id`

```ts
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await requireSession();
  const post = await prisma.post.findUnique({ where: { id: params.id } });
  if (!post || post.isDeleted) return err(404, "Not found");
  if (post.authorId !== session.user.id) return err(403, "Forbidden");

  await prisma.post.update({
    where: { id: params.id },
    data: { isDeleted: true },
  });
  return NextResponse.json({ message: "Post deleted" });
}
```

No Socket.io event on delete for demo scope — clients will drop it on next refresh or we optionally emit `post-deleted` (out of scope here).

---

## Socket.io

`emitNewPost(post)` → broadcast `new-post` to all sockets. Clients decide whether to show the pill based on whether the author is followed.

---

## Edge Cases

| Case | Status | Message |
|------|--------|---------|
| Whitespace-only content | 400 | "Post cannot be empty" |
| Content > 280 chars | 400 | zod max message |
| Missing auth | 401 | "Unauthorized" |
| Delete others' post | 403 | "Forbidden" |
| Delete non-existent or already-deleted | 404 | "Not found" |
