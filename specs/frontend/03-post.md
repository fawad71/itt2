# Frontend — Post

Composer at the top of the home feed. Post card rendering is shared across feed, profile, and elsewhere. Author-only delete menu.

---

## Files

| File | Responsibility |
|------|---------------|
| `components/post/Composer.tsx` | Textarea + counter + submit |
| `components/post/PostCard.tsx` | Renders a post (used everywhere) |
| `components/post/DeletePostMenu.tsx` | Overflow menu with "Delete" (author only) |

---

## `Composer`

```tsx
"use client";
export function Composer() {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { addOptimisticPost, replaceOptimisticPost, rollbackOptimisticPost } = useFeedCache();

  const trimmed = content.trim();
  const remaining = 280 - content.length;
  const canSubmit = trimmed.length > 0 && remaining >= 0 && !submitting;

  async function onSubmit() {
    if (!canSubmit) return;
    const tempId = addOptimisticPost(trimmed);
    setContent(""); setSubmitting(true);
    try {
      const real = await api.post("/api/posts", { content: trimmed });
      replaceOptimisticPost(tempId, real);
    } catch (e) {
      rollbackOptimisticPost(tempId);
      toast.error("Could not post. Try again.");
    } finally { setSubmitting(false); }
  }
}
```

- Textarea `maxLength={280}` — browser enforces hard cap.
- Counter: `remaining` — green, yellow when `<= 20`, red when `0`.
- `Ctrl/Cmd + Enter` submits.

---

## `PostCard`

Pure presentational with a few interactive children.

```tsx
export function PostCard({ post }: { post: FeedPost }) {
  const { data: session } = useSession();
  const isAuthor = session?.user.id === post.author.id;
  return (
    <article className="border-b p-4">
      <header className="flex gap-2">
        <Avatar url={post.author.avatarUrl} />
        <div>
          <Link href={`/users/${post.author.username}`}>
            <b>{post.author.displayName ?? post.author.username}</b>
            <span className="text-gray-500"> @{post.author.username}</span>
          </Link>
          <span className="text-gray-500"> · {relativeTime(post.createdAt)}</span>
        </div>
        {isAuthor && <DeletePostMenu postId={post.id} />}
      </header>
      <p className="whitespace-pre-wrap">{post.content}</p>
      <footer className="flex gap-6 mt-2 text-gray-500">
        <LikeButton postId={post.id} initialLiked={post.isLiked} initialCount={post.likeCount} />
        <ViewCounter count={post.viewCount} />
      </footer>
    </article>
  );
}
```

---

## `DeletePostMenu`

- Rendered only when `isAuthor`.
- Click → confirm dialog ("Delete this post? This cannot be undone.") → `DELETE /api/posts/:id`.
- On success: remove from local feed cache (`mutate` the SWR feed key).
- On error: toast.

---

## UI Wireframe

```
┌─ Composer ──────────────────────────┐
│ [Av]  What's happening?             │
│ ┌───────────────────────────────┐   │
│ │                               │   │
│ └───────────────────────────────┘   │
│                         247/280     │
│                          [Post]     │
└─────────────────────────────────────┘

┌─ PostCard ──────────────────────────┐
│ [Av] Name @user · 2h        ⋯       │
│ Post content here...                │
│ ♡ 42        👁 128                  │
└─────────────────────────────────────┘
```

---

## State Flow

1. User types → local state only.
2. Submit → optimistic insert into feed cache with `tempId`.
3. API resolves → replace temp post with server post (gets real id, timestamps).
4. Socket `new-post` arrives for same post — de-duped by id (skip if already in cache).
5. On error → remove temp post, re-show draft in composer.

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Whitespace-only content | Post button stays disabled |
| Paste > 280 chars | Browser truncates to `maxLength`; counter shows 0 red |
| Composer submitted with network offline | Optimistic add rolled back, toast shown, draft restored |
| Delete someone else's post | Menu never rendered — no client path to call it |
| Own `new-post` socket event | De-dup by id against already-inserted post |
