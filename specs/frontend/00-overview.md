# Frontend Spec — Overview

| Field | Value |
|-------|-------|
| **Scope** | React UI layer for the X Clone — pages, components, state, realtime |
| **Framework** | Next.js (App Router) + React 18 + TypeScript |
| **Source PRD** | `prd/00-main-prd.md` |

---

## Layout

```
app/
  layout.tsx                          # Root layout: session provider, socket provider
  page.tsx                            # Home feed (/)
  login/page.tsx
  signup/page.tsx
  users/[username]/page.tsx           # Profile
  users/[username]/followers/page.tsx
  users/[username]/following/page.tsx
components/
  auth/
    LoginForm.tsx
    SignupForm.tsx
  feed/
    Feed.tsx                          # Infinite scroll list
    NewPostsPill.tsx
    EmptyFeedState.tsx
  post/
    Composer.tsx
    PostCard.tsx
    LikeButton.tsx
    ViewCounter.tsx
    DeletePostMenu.tsx
  user/
    FollowButton.tsx
    ProfileHeader.tsx
    UserListItem.tsx
    SuggestedUsers.tsx
  ui/
    Avatar.tsx, Button.tsx, Spinner.tsx, Input.tsx, Toast.tsx
lib/
  api.ts                              # fetch wrapper
  socket.ts                           # socket.io-client singleton
  useSession.ts                       # thin wrapper over next-auth
  time.ts                             # relative time formatter
  useIntersection.ts                  # for infinite scroll
hooks/
  useFeed.ts                          # SWR/react-query feed
  useToggleLike.ts                    # optimistic update
  useToggleFollow.ts
  useViewTracker.ts
```

---

## Cross-Cutting Concerns

### Data Fetching
- **SWR** for GETs (feed, profile, lists). Keyed by route params. Revalidates on focus.
- Mutations use `fetch` via `lib/api.ts` which sets `credentials: 'include'`, handles JSON, and throws `ApiError` on non-2xx.

### Session
- `SessionProvider` at the root (`next-auth/react`).
- `useSession()` hook is used by the UI to branch on auth state.
- Middleware redirects unauthenticated visitors away from `/` to `/login` (and logged-in visitors away from `/login` and `/signup` to `/`).

### Realtime
- Single `socket.io-client` instance in `lib/socket.ts`, created once at app mount.
- Components subscribe via `useSocketEvent(event, handler)` and auto-unsubscribe on unmount.
- Events: `new-post`, `like-update`, `follow-update` (see PRD).

### Optimistic Updates
- Like and Follow toggles update local state immediately, fire the mutation, and revert on error (show toast).
- Post creation prepends optimistically with a temp id; replaces with server response on success.

### Styling
- **Tailwind CSS**, utility-first. No CSS modules. Design tokens live in `tailwind.config.ts`.
- Dark theme by default; single theme for demo.

### Error UX
- Form errors: red text under the field (for field-specific) or above the submit button (for generic).
- Mutation errors: toast ("Something went wrong"), UI reverts.
- Loading: inline spinners on buttons, skeleton cards on feed first load.

---

## Routes

| Route | Auth | Purpose |
|-------|------|---------|
| `/` | Required | Home feed + composer |
| `/login` | Anon | Login form |
| `/signup` | Anon | Signup form |
| `/users/[username]` | Optional | Profile + posts |
| `/users/[username]/followers` | Optional | Followers list |
| `/users/[username]/following` | Optional | Following list |

---

## Module Index

| # | Module | File |
|---|--------|------|
| 1 | Login | `01-login.md` |
| 2 | Signup | `02-signup.md` |
| 3 | Post | `03-post.md` |
| 4 | Like / Unlike | `04-like-unlike.md` |
| 5 | Impressions | `05-impressions.md` |
| 6 | Home Feed | `06-home-feeds.md` |
| 7 | Following | `07-following.md` |
