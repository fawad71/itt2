# Frontend — Following

Follow button (used on profile + lists + suggestions), profile header, followers/following list pages, and a suggested-users sidebar/card.

---

## Files

| File | Responsibility |
|------|---------------|
| `components/user/FollowButton.tsx` | Toggle with optimistic update |
| `components/user/ProfileHeader.tsx` | Avatar, name, bio, counts, follow button |
| `components/user/UserListItem.tsx` | Row used in followers/following lists + suggestions |
| `components/user/SuggestedUsers.tsx` | "Who to follow" sidebar/card |
| `app/users/[username]/page.tsx` | Profile page |
| `app/users/[username]/followers/page.tsx` | Followers list |
| `app/users/[username]/following/page.tsx` | Following list |
| `hooks/useToggleFollow.ts` | Mutation + cache sync |

---

## `FollowButton`

```tsx
"use client";
export function FollowButton({ userId, initialFollowing, initialFollowerCount }: Props) {
  const { data: session } = useSession();
  const [following, setFollowing] = useState(initialFollowing);
  const [count, setCount] = useState(initialFollowerCount);
  const [hover, setHover] = useState(false);

  useSocketEvent("follow-update", ({ userId: id, followerCount }) => {
    if (id === userId) setCount(followerCount);
  });

  async function toggle() {
    if (!session) return router.push("/login");
    if (userId === session.user.id) return;
    const prev = { following, count };
    setFollowing(!following);
    setCount(c => c + (following ? -1 : 1));
    try {
      const res = await api.post(`/api/users/${userId}/follow`);
      setFollowing(res.following); setCount(res.followerCount);
      mutateFeed(); // feed set changed
    } catch {
      setFollowing(prev.following); setCount(prev.count);
      toast.error("Could not update follow.");
    }
  }

  const label = following ? (hover ? "Unfollow" : "Following") : "Follow";
  const variant = following ? (hover ? "destructive" : "filled") : "outlined";

  if (session?.user.id === userId) return null;
  return (
    <Button onClick={toggle} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} variant={variant}>
      {label}
    </Button>
  );
}
```

---

## `ProfileHeader`

```tsx
export function ProfileHeader({ user }: { user: UserProfile }) {
  return (
    <header className="p-4 border-b">
      <div className="flex items-start justify-between">
        <Avatar url={user.avatarUrl} size="lg" />
        <FollowButton userId={user.id} initialFollowing={user.isFollowing} initialFollowerCount={user.followerCount} />
      </div>
      <h1 className="font-bold text-xl">{user.displayName ?? user.username}</h1>
      <p className="text-gray-500">@{user.username}</p>
      {user.bio && <p className="mt-2">{user.bio}</p>}
      <div className="flex gap-6 mt-3">
        <Link href={`/users/${user.username}/following`}><b>{user.followingCount}</b> Following</Link>
        <Link href={`/users/${user.username}/followers`}><b>{user.followerCount}</b> Followers</Link>
      </div>
    </header>
  );
}
```

---

## List Pages

Both follower and following pages share `UserList`:

```tsx
function UserList({ endpoint }: { endpoint: string }) {
  const { data, size, setSize } = useSWRInfinite<UserListPage>(
    (i, prev) => (prev && !prev.hasMore ? null : `${endpoint}?limit=20${prev?.nextCursor ? `&cursor=${prev.nextCursor}` : ""}`),
    fetcher,
  );
  // render UserListItem for each, infinite sentinel at bottom
}
```

- `UserListItem` renders Avatar, name, @handle, and a `FollowButton` (hidden on the viewer's own row).

---

## `SuggestedUsers`

```tsx
export function SuggestedUsers({ limit = 5 }: { limit?: number }) {
  const { data } = useSWR(`/api/users/suggested?limit=${limit}`, fetcher);
  if (!data?.users.length) return null;
  return (
    <aside>
      <h2>Who to follow</h2>
      {data.users.map(u => <UserListItem key={u.id} user={{ ...u, isFollowing: false }} />)}
    </aside>
  );
}
```

Used in: (a) home feed empty state, (b) right sidebar on desktop layouts.

---

## Button Visual States

| State | Style |
|-------|-------|
| Not following | outlined, text "Follow" |
| Following (idle) | filled, text "Following" |
| Following (hover) | red border/text, text "Unfollow" |
| Own profile | button not rendered |

---

## UI Wireframe

```
┌─ Profile ───────────────────────────┐
│ [Avatar]                [Follow]    │
│ Display Name                        │
│ @username                           │
│ Bio text here...                    │
│                                     │
│ 15 Following   42 Followers         │
└─────────────────────────────────────┘

┌─ Who to follow ─────────────────────┐
│ [Av] User1 @user1         [Follow]  │
│ [Av] User2 @user2         [Follow]  │
│ [Av] User3 @user3         [Follow]  │
└─────────────────────────────────────┘
```

---

## Cache Invalidation

| Action | Caches to mutate |
|--------|------------------|
| Follow/unfollow | `/api/feed*` (feed set changed), `/api/users/suggested` (target may drop out of suggestions), target `/api/users/:id`, viewer `/api/users/:viewerId` |
| Receive `follow-update` socket | Update local count for the rendered profile; no cache invalidation needed |

To keep invalidation simple, call `mutate((key) => typeof key === 'string' && (key.startsWith('/api/feed') || key.startsWith('/api/users')))` after a successful toggle.

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Click "Follow" on own profile | Button not rendered (defensive check in handler too) |
| Click twice rapidly | Each click toggles optimistically; server stays consistent |
| Server 400 "cannot follow yourself" | Revert + toast (should be unreachable via UI) |
| Target user deleted mid-view | 404 → show "User not found" page |
| Socket `follow-update` for a row not on screen | Ignored — no subscriber |
