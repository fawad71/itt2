# Module 5: Impressions / Views

## Feature Overview

Simple view counter. When a post appears in someone's feed, increment its view count. No viewport tracking, no session deduplication, no batching — just a straightforward counter for demo purposes.

---

## User Stories

### US-I01: Track Views

**As a** platform, **we want to** count how many times a post is seen, **so that** authors know their reach.

- **Given** a post loads in a user's feed, **When** the feed renders, **Then** the post's view count is incremented.
- **Given** any user views a post, **When** displayed, **Then** the view count is visible (eye icon + number).

---

## Functional Requirements

- When the client fetches the feed, it sends a batch of post IDs that were rendered.
- Server increments `posts.viewCount` for each post ID.
- No deduplication (same user viewing same post twice counts twice — acceptable for demo).
- Display: `👁 128` next to each post.

---

## API

### POST `/api/posts/views`

Batch increment views for rendered posts.

**Request:**
```json
{ "postIds": ["clx1...", "clx2...", "clx3..."] }
```

**Response (200):**
```json
{ "updated": 3 }
```

**Implementation (Prisma):**
```ts
await prisma.post.updateMany({
  where: { id: { in: postIds }, isDeleted: false },
  data: { viewCount: { increment: 1 } }
})
```

---

## UI

Shown below each post alongside the like button:

```
♡ 42        👁 128
```

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Empty postIds array | Return 200 with `{ "updated": 0 }` |
| Non-existent post IDs | Silently ignored by `updateMany` |
| Not logged in | 401 (views only tracked for logged-in users) |
