# Module 7: Following

## Feature Overview

Follow/unfollow toggle, follower and following counts, follower/following list pages, and a basic suggested users endpoint. Socket.io broadcasts follower count updates.

---

## User Stories

### US-FL01: Follow a User

**As a** logged-in user, **I want to** follow another user, **so that** their posts appear in my feed.

- **Given** I'm on a user's profile, **When** I click "Follow", **Then** the button changes to "Following" and their posts start appearing in my feed.

### US-FL02: Unfollow a User

**As a** logged-in user, **I want to** unfollow a user, **so that** their posts stop appearing in my feed.

- **Given** I follow a user, **When** I click "Following" (which shows "Unfollow" on hover), **Then** the follow is removed.

### US-FL03: View Followers/Following Lists

**As a** user, **I want to** see who follows me and who I follow, **so that** I can manage my connections.

- **Given** I visit a profile, **When** I tap "Followers" or "Following", **Then** a paginated list of users is shown.

### US-FL04: See Suggested Users

**As a** new user, **I want to** see suggested accounts, **so that** I can build my feed.

- **Given** I have few follows, **When** the sidebar or empty state loads, **Then** I see up to 5 suggested users.

---

## Functional Requirements

- Follow/unfollow is a toggle: one endpoint handles both.
- Self-follow prevented: server returns 400 if `userId === currentUserId`.
- Follower/following counts: read from a count query (no denormalized counter needed at demo scale).
- Suggested users: return 5 most-followed users that the current user doesn't already follow.
- Socket.io: emit `follow-update` with new follower count.

---

## API

### POST `/api/users/:id/follow`

Toggle follow/unfollow.

**Response (200):**
```json
{ "following": true, "followerCount": 15 }
```
or
```json
{ "following": false, "followerCount": 14 }
```

**Errors:** 400 (self-follow), 401 (not logged in), 404 (user not found).

### GET `/api/users/:id/followers`

**Query Params:** `cursor`, `limit` (default 20)

**Response (200):**
```json
{
  "users": [
    { "id": "clx...", "username": "jane", "displayName": "Jane", "avatarUrl": null, "isFollowing": true }
  ],
  "nextCursor": "clxabc...",
  "hasMore": false
}
```

### GET `/api/users/:id/following`

Same shape as `/followers`.

### GET `/api/users/suggested`

**Query Params:** `limit` (default 5)

**Response (200):**
```json
{
  "users": [
    { "id": "clx...", "username": "popular", "displayName": "Popular User", "avatarUrl": null, "followerCount": 120 }
  ]
}
```

### GET `/api/users/:id`

**Response (200):**
```json
{
  "id": "clx...",
  "username": "johndoe",
  "displayName": "John Doe",
  "bio": "Hello world",
  "avatarUrl": null,
  "followerCount": 42,
  "followingCount": 15,
  "isFollowing": false,
  "createdAt": "2026-04-01T00:00:00Z"
}
```

---

## Socket.io

On follow/unfollow, server emits:
```js
io.emit('follow-update', { userId: 'clx...', followerCount: 15 })
```

---

## UI

**Follow button states:**

| State | Button |
|-------|--------|
| Not following | `[ Follow ]` — outlined |
| Following | `[ Following ]` — filled. On hover: `[ Unfollow ]` in red |
| Own profile | `[ Edit Profile ]` instead (or no button for demo) |

**Profile header:**

```
┌─────────────────────────────────┐
│ [Avatar]                        │
│ Display Name          [Follow]  │
│ @username                       │
│ Bio text here...                │
│                                 │
│ 15 Following   42 Followers     │
└─────────────────────────────────┘
```

**Suggested users (sidebar or empty state):**

```
Who to follow
┌─────────────────────────────────┐
│ [Av] User1 @user1      [Follow] │
│ [Av] User2 @user2      [Follow] │
│ [Av] User3 @user3      [Follow] │
└─────────────────────────────────┘
```

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Follow yourself | 400 — "You cannot follow yourself" |
| Follow someone you already follow | Idempotent — returns current state |
| Unfollow someone you don't follow | Idempotent — returns current state |
| User has 0 followers | Show "0 Followers" (not hidden) |
