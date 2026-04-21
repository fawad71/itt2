# Backend — Login

Handled entirely by NextAuth.js `CredentialsProvider`. No custom login route.

---

## Files

| File | Responsibility |
|------|---------------|
| `app/api/auth/[...nextauth]/route.ts` | NextAuth handler (GET + POST) |
| `lib/auth.ts` | `authOptions` export |
| `lib/session.ts` | `getSession()`, `requireSession()` helpers |

---

## `authOptions`

```ts
export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: { email: {}, password: {} },
      async authorize(creds) {
        const parsed = loginSchema.parse(creds);
        const user = await prisma.user.findUnique({ where: { email: parsed.email } });
        if (!user) return null;
        const ok = await bcrypt.compare(parsed.password, user.password);
        if (!ok) return null;
        return { id: user.id, email: user.email, username: user.username };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.id = user.id; token.username = user.username; }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id as string;
      session.user.username = token.username as string;
      return session;
    },
  },
  pages: { signIn: "/login" },
};
```

---

## Validation

```ts
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
```

---

## Behavior

- Return `null` from `authorize` for both "no such email" and "wrong password" → NextAuth responds with CredentialsSignin error. Client shows generic "Invalid email or password" to prevent enumeration.
- Session cookie: `next-auth.session-token`, `HttpOnly`, `SameSite=Lax`, `Secure` in prod.

---

## Session Helpers

```ts
export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new HttpError(401, "Unauthorized");
  return session;
}
```

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Empty email/password | `authorize` receives bad input → zod throws → NextAuth returns error |
| User soft-deleted (future) | Treat as non-existent — return `null` |
| bcrypt comparison failure | Return `null` |
