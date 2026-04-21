# Backend Spec — Overview

| Field | Value |
|-------|-------|
| **Scope** | Next.js API Routes + Prisma + Socket.io server |
| **Runtime** | Node.js (Next.js custom server to host Socket.io) |
| **Source PRD** | `prd/00-main-prd.md` |

---

## Layout

```
app/
  api/
    auth/
      signup/route.ts
      [...nextauth]/route.ts          # NextAuth handler
    posts/
      route.ts                        # GET feed-shaped list, POST create
      [id]/route.ts                   # DELETE
      [id]/like/route.ts              # POST toggle
      views/route.ts                  # POST batch increment
    feed/route.ts                     # GET home feed
    users/
      [id]/route.ts
      [id]/follow/route.ts
      [id]/followers/route.ts
      [id]/following/route.ts
      suggested/route.ts
lib/
  prisma.ts                           # PrismaClient singleton
  auth.ts                             # NextAuth options
  socket.ts                           # io singleton + emit helpers
  validation.ts                       # zod schemas
  session.ts                          # getServerSession helper
server.ts                             # Custom server (Next + Socket.io)
prisma/schema.prisma
```

---

## Cross-Cutting Concerns

### Authentication
- NextAuth.js with `CredentialsProvider`.
- JWT session strategy (stateless), 7-day expiry.
- Every mutation route starts with `const session = await requireSession(req)` — throws 401 if none.

### Validation
- `zod` schemas at the boundary of every route. Reject with 400 + field-specific messages.
- Parse before any DB access.

### Error Handling
- Shared `handleError(e)` converts `ZodError → 400`, `Prisma P2002 → 409`, `AuthError → 401`, otherwise 500.
- Never leak Prisma errors to the client — map to generic messages.

### Response Shape
- Success: raw JSON object (no envelope).
- Error: `{ "error": "message", "field"?: "email" }`.

### Socket.io
- Single `io` instance attached to the custom Node server.
- Helpers: `emitNewPost(post)`, `emitLikeUpdate(postId, count)`, `emitFollowUpdate(userId, count)`.
- For demo scale: broadcast to all connected sockets. No room/per-follower targeting.

### Prisma Client
- Singleton in `lib/prisma.ts` to avoid connection storms in dev hot-reload.

---

## Module Index

| # | Module | File |
|---|--------|------|
| 1 | Auth / Login | `01-login.md` |
| 2 | Signup | `02-signup.md` |
| 3 | Posts | `03-post.md` |
| 4 | Like / Unlike | `04-like-unlike.md` |
| 5 | Impressions | `05-impressions.md` |
| 6 | Feed | `06-home-feeds.md` |
| 7 | Following | `07-following.md` |
