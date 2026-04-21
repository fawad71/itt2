# X (Twitter) Clone — Demo PRD

| Field | Value |
|-------|-------|
| **Title** | X Clone — Claude Code Workshop Demo |
| **Version** | 2.0 |
| **Date** | April 13, 2026 |
| **Author** | Fawad |
| **Status** | Draft |
| **Purpose** | Demo project for Claude Code workshop |

---

## Executive Summary

A minimal X (Twitter) clone built as a demo for a Claude Code workshop. Covers 7 core features — Login, Signup, Post, Like/Unlike, Impressions, Home Feed, and Following — using a simple monolithic architecture.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | **React** (Vite or Next.js pages) |
| Backend / API | **Next.js** (API Routes) |
| Database | **PostgreSQL** (Prisma ORM) |
| Realtime | **Socket.io** (new post notifications, live like counts) |
| Auth | **NextAuth.js** (credentials + optional OAuth) |
| Styling | Tailwind CSS |
| Deployment | Local dev / Vercel (optional) |

---

## Scope

### In Scope (7 Features — Minimal)

1. **Login** — Email/password only. No OAuth, no MFA.
2. **Signup** — Single-page form (email, username, password). No OTP, no multi-step.
3. **Post** — Text only (280 chars). No media uploads.
4. **Like/Unlike** — Toggle like, show count. No animation required.
5. **Impressions** — Simple view counter (increment on feed render). No viewport tracking.
6. **Home Feed** — Single chronological feed (from followed users). No algorithmic "For You" tab.
7. **Following** — Follow/unfollow toggle. Follower/following counts. Basic suggested users.

### Out of Scope

Everything else: OAuth, media uploads, "For You" algorithm, DMs, search, notifications push, replies, retweets, bookmarks, moderation, analytics dashboards.

---

## Architecture

```
┌─────────────────────────────┐
│  React Frontend (Next.js)   │
│  - Pages / Components       │
│  - Socket.io Client         │
└──────────┬──────────────────┘
           │ HTTP + WebSocket
┌──────────┴──────────────────┐
│  Next.js API Routes         │
│  - /api/auth/*              │
│  - /api/posts/*             │
│  - /api/users/*             │
│  - /api/feed/*              │
│  - Socket.io Server         │
└──────────┬──────────────────┘
           │
┌──────────┴──────────────────┐
│  PostgreSQL (via Prisma)    │
│  - users                    │
│  - posts                    │
│  - likes                    │
│  - follows                  │
└─────────────────────────────┘
```

---

## Data Model (Prisma Schema)

```prisma
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  username      String   @unique
  displayName   String?
  password      String   // bcrypt hash
  bio           String?
  avatarUrl     String?
  createdAt     DateTime @default(now())

  posts         Post[]
  likes         Like[]
  followers     Follow[] @relation("following")
  following     Follow[] @relation("follower")
}

model Post {
  id            String   @id @default(cuid())
  content       String   @db.VarChar(280)
  authorId      String
  author        User     @relation(fields: [authorId], references: [id])
  likeCount     Int      @default(0)
  viewCount     Int      @default(0)
  isDeleted     Boolean  @default(false)
  createdAt     DateTime @default(now())

  likes         Like[]

  @@index([authorId, createdAt(sort: Desc)])
  @@index([createdAt(sort: Desc)])
}

model Like {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  user      User     @relation(fields: [userId], references: [id])
  post      Post     @relation(fields: [postId], references: [id])
  createdAt DateTime @default(now())

  @@unique([userId, postId])
}

model Follow {
  id          String   @id @default(cuid())
  followerId  String
  followingId String
  follower    User     @relation("follower", fields: [followerId], references: [id])
  following   User     @relation("following", fields: [followingId], references: [id])
  createdAt   DateTime @default(now())

  @@unique([followerId, followingId])
}
```

---

## Socket.io Events

| Event | Direction | Payload | Purpose |
|-------|-----------|---------|---------|
| `new-post` | Server → Client | `{ post }` | Notify followers a new post was created |
| `like-update` | Server → Client | `{ postId, likeCount }` | Live like count update |
| `follow-update` | Server → Client | `{ userId, followerCount }` | Live follower count |

---

## API Routes Summary

| Method | Route | Auth | Purpose |
|--------|-------|------|---------|
| POST | `/api/auth/signup` | No | Create account |
| POST | `/api/auth/login` | No | Login, get session |
| POST | `/api/auth/logout` | Yes | End session |
| GET | `/api/posts` | Yes | Get feed (posts from followed users) |
| POST | `/api/posts` | Yes | Create a post |
| DELETE | `/api/posts/:id` | Yes | Soft-delete own post |
| POST | `/api/posts/:id/like` | Yes | Toggle like/unlike |
| POST | `/api/posts/:id/view` | Yes | Increment view count |
| POST | `/api/users/:id/follow` | Yes | Toggle follow/unfollow |
| GET | `/api/users/:id` | Optional | Get user profile |
| GET | `/api/users/:id/followers` | Optional | List followers |
| GET | `/api/users/:id/following` | Optional | List following |
| GET | `/api/users/suggested` | Yes | Get suggested users |

---

## Release Plan

| Phase | Features | Goal |
|-------|----------|------|
| **Phase 1** (Day 1) | Signup + Login + basic layout | Auth works end-to-end |
| **Phase 2** (Day 1) | Post creation + feed | Users can post and see posts |
| **Phase 3** (Day 2) | Follow/Unfollow + filtered feed | Social graph + personalized feed |
| **Phase 4** (Day 2) | Likes + Views + Socket.io realtime | Engagement loop complete |

---

## Module Spec Index

| # | Module | File |
|---|--------|------|
| 1 | Login | `01-login.md` |
| 2 | Signup | `02-signup.md` |
| 3 | Post | `03-post.md` |
| 4 | Like/Unlike | `04-like-unlike.md` |
| 5 | Impressions/Views | `05-impressions.md` |
| 6 | Home Feed | `06-home-feeds.md` |
| 7 | Following | `07-following.md` |
