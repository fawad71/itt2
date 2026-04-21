# Module 6: Home Feed

## Feature Overview

Single chronological feed showing posts from users you follow. No algorithmic "For You" tab. Cursor-based pagination with infinite scroll. New posts pushed in real-time via Socket.io.

---

## User Stories

### US-F01: View Feed

**As a** logged-in user, **I want to** see posts from people I follow in reverse-chronological order, **so that** I stay up to date.

- **Given** I follow 3 accounts, **When** I open the home page, **Then** I see their posts newest-first.
- **Given** I follow 0 accounts, **When** I open the home page, **Then** I see "Follow some accounts to see posts here" with suggested users.
- **Given** I scroll to the bottom, **When** more posts exist, **Then** the next page loads automatically.

### US-F02: Realtime New Posts

**As a** user reading my feed, **I want to** be notified when new posts arrive, **so that** I can see fresh content.

- **Given** I'm on the home feed, **When** a followed user publishes a post, **Then** a "New posts" pill appears at the top. Clicking it loads the new posts.

---

## Functional Requirements

- Feed query: posts from followed users + own posts, ordered by `createdAt DESC`.
- Cursor-based pagination: `cursor` = last post's `createdAt` + `id`. Page size = 20.
- Each feed item includes: author info, content, `likeCount`, `viewCount`, `isLiked` (for the current user), `createdAt`.
- Empty state shows suggested users (reuses `/api/users/suggested`).
- Socket.io `new-post` events trigger a "New posts" pill at the top of the feed.

---

## API

### GET `/api/feed`

**Query Params:** `cursor` (optional), `limit` (default 20, max 50)

**Response (200):**
```json
{
  "posts": [
    {
      "id": "clx...",
      "content": "Hello world!",
      "author": {
        "id": "clx...",
        "username": "johndoe",
        "displayName": "John",
        "avatarUrl": null
      },
      "likeCount": 42,
      "viewCount": 128,
      "isLiked": false,
      "createdAt": "2026-04-13T10:00:00Z"
    }
  ],
  "nextCursor": "2026-04-13T09:00:00Z_clxabc123",
  "hasMore": true
}
```

**Prisma query (simplified):**
```ts
const followingIds = await prisma.follow.findMany({
  where: { followerId: currentUserId },
  select: { followingId: true }
}).then(f => f.map(x => x.followingId))

const posts = await prisma.post.findMany({
  where: {
    authorId: { in: [...followingIds, currentUserId] },
    isDeleted: false,
  },
  orderBy: { createdAt: 'desc' },
  take: limit + 1,  // fetch one extra to determine hasMore
  include: { author: true },
  ...(cursor && { cursor: { id: cursor }, skip: 1 })
})
```

---

## UI

```
┌─────────────────────────────────┐
│  Home                           │
│                                 │
│  [Compose area — see Post spec] │
│                                 │
│  ┌── New posts ──┐  (pill)      │
│                                 │
│  ┌─────────────────────────┐    │
│  │ [Av] Name @user · 2h   │    │
│  │ Post content...         │    │
│  │ ♡ 42       👁 128       │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ [Av] Name @user · 5h   │    │
│  │ Another post...         │    │
│  │ ♡ 7        👁 34        │    │
│  └─────────────────────────┘    │
│                                 │
│  [Loading spinner...]           │
└─────────────────────────────────┘
```

**Empty state (no follows):**
```
┌─────────────────────────────────┐
│                                 │
│  Follow some accounts to see    │
│  posts here                     │
│                                 │
│  [Av] User1 @user1    [Follow]  │
│  [Av] User2 @user2    [Follow]  │
│  [Av] User3 @user3    [Follow]  │
└─────────────────────────────────┘
```

---

## Timestamp Formatting

| Age | Format |
|-----|--------|
| < 1 min | "Just now" |
| < 60 min | "5m" |
| < 24 hours | "3h" |
| < 7 days | "2d" |
| Older | "Mar 15" |

---

## Edge Cases

| Case | Behavior |
|------|----------|
| User follows 0 accounts | Show empty state + suggested users |
| User only follows accounts with no posts | Show "No posts yet" message |
| Cursor points to deleted post | Skip to next valid post |
| Very long post text (280 chars) | Render fully, no truncation in feed |
