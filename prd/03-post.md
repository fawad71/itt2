# Module 3: Post (Create/Publish)

## Feature Overview

Text-only posts with a 280-character limit. No media uploads, no rich text. Posts can be soft-deleted by the author.

---

## User Stories

### US-P01: Create a Post

**As a** logged-in user, **I want to** write and publish a text post, **so that** my followers can see it.

- **Given** I type 1–280 characters, **When** I click "Post", **Then** the post is saved and appears at the top of the feed.
- **Given** I type nothing, **When** I view the Post button, **Then** it's disabled.
- **Given** I type 280 characters, **When** I try to type more, **Then** input is blocked and counter shows red.

### US-P02: Delete a Post

**As a** post author, **I want to** delete my own post, **so that** I can remove it.

- **Given** I click "Delete" on my post, **When** I confirm, **Then** the post is hidden from all feeds (soft-delete).

---

## Functional Requirements

- Text content: 1–280 characters. Trimmed of leading/trailing whitespace.
- Live character counter: shows remaining characters. Green → yellow (< 20 left) → red (0 left).
- On create → emit Socket.io `new-post` event to notify connected clients.
- Soft-delete: sets `isDeleted = true`. Excluded from all queries.
- Only the author can delete their own posts.

---

## API

### POST `/api/posts`

**Request:**
```json
{ "content": "Hello world!" }
```

**Response (201):**
```json
{
  "id": "clx...",
  "content": "Hello world!",
  "authorId": "clx...",
  "author": { "username": "johndoe", "displayName": "John", "avatarUrl": null },
  "likeCount": 0,
  "viewCount": 0,
  "isLiked": false,
  "createdAt": "2026-04-13T10:00:00Z"
}
```

### DELETE `/api/posts/:id`

**Response (200):** `{ "message": "Post deleted" }`

**Errors:** 403 if not the author, 404 if not found.

### GET `/api/posts` → see Feed module

---

## UI

Compose area at the top of the home feed:

```
┌─────────────────────────────────┐
│ [Avatar]  What's happening?     │
│ ┌───────────────────────────┐   │
│ │                           │   │
│ └───────────────────────────┘   │
│                     247/280     │
│                       [Post]    │
└─────────────────────────────────┘
```

Post card in feed:

```
┌─────────────────────────────────┐
│ [Av] Display Name @user · 2h   │
│                                 │
│ Post content here...            │
│                                 │
│ ♡ 42        👁 128              │
└─────────────────────────────────┘
```

---

## Socket.io

When a post is created, the server emits:
```js
io.emit('new-post', { post: createdPost })
```
Clients listening on the home feed prepend the new post (or show a "New posts available" pill).

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Empty content (whitespace only) | Rejected — "Post cannot be empty" |
| Content > 280 chars | Client blocks input; server rejects with 400 |
| Delete someone else's post | 403 Forbidden |
| Delete already-deleted post | 404 Not Found |
