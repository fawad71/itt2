# Module 4: Like / Unlike

## Feature Overview

Toggle like on a post. Shows like count. Optimistic UI update on the client. Realtime count broadcast via Socket.io.

---

## User Stories

### US-LK01: Like / Unlike a Post

**As a** logged-in user, **I want to** tap the heart icon to like or unlike a post, **so that** I can show appreciation.

- **Given** I haven't liked a post, **When** I tap the heart, **Then** it fills red and the count goes up by 1.
- **Given** I already liked a post, **When** I tap the heart, **Then** it empties and the count goes down by 1.
- **Given** the server call fails, **When** the error returns, **Then** the UI reverts to the previous state.

---

## Functional Requirements

- Single toggle endpoint: if liked → unlike, if not liked → like.
- `posts.likeCount` is a denormalized counter updated in the same Prisma transaction as the `likes` table insert/delete.
- Client does optimistic UI: update icon + count immediately, reconcile on response.
- Idempotent: UNIQUE constraint on `(userId, postId)` prevents duplicates.
- Like count formatting: show exact number (no compact notation needed for demo scale).

---

## API

### POST `/api/posts/:id/like`

**Response (200):**
```json
{ "liked": true, "likeCount": 43 }
```
or
```json
{ "liked": false, "likeCount": 42 }
```

**Errors:** 401 (not logged in), 404 (post not found).

---

## Socket.io

On like/unlike, server emits:
```js
io.emit('like-update', { postId: 'clx...', likeCount: 43 })
```
All clients update the count in real-time.

---

## UI

| State | Display |
|-------|---------|
| Not liked | `♡ 42` (outline heart, gray) |
| Liked | `❤️ 43` (filled red heart) |

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Double-click race | UNIQUE constraint prevents duplicate; second request is a no-op |
| Like a deleted post | 404 Not Found |
| Not logged in | 401 Unauthorized |
