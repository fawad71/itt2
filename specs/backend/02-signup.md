# Backend — Signup

Custom route that creates a user, then the client immediately calls `signIn("credentials", ...)` to obtain a session.

---

## File

`app/api/auth/signup/route.ts`

---

## Validation

```ts
const signupSchema = z.object({
  email: z.string().email().toLowerCase(),
  username: z.string()
    .min(3).max(15)
    .regex(/^[a-zA-Z0-9_]+$/, "Letters, numbers, underscores only")
    .transform(s => s.toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});
```

---

## Handler

```ts
export async function POST(req: Request) {
  const body = signupSchema.parse(await req.json());
  const hash = await bcrypt.hash(body.password, 10);
  try {
    const user = await prisma.user.create({
      data: {
        email: body.email,
        username: body.username,
        password: hash,
        displayName: body.username,
      },
      select: { id: true, email: true, username: true },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (e) {
    if (isPrismaUnique(e, "email"))    return err(409, "Email already registered.");
    if (isPrismaUnique(e, "username")) return err(409, "Username already taken.");
    throw e;
  }
}
```

`isPrismaUnique` inspects `e.code === "P2002"` and `e.meta?.target` for the column name.

---

## Responses

| Status | Body |
|--------|------|
| 201 | `{ "user": { "id", "email", "username" } }` |
| 400 | `{ "error": <zod message>, "field": <path> }` |
| 409 | `{ "error": "Email already registered." }` |
| 409 | `{ "error": "Username already taken." }` |

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Email casing variants | Lowercased before insert; uniqueness checked on lowercase |
| Username casing | Stored lowercase; displayed verbatim via `displayName` if needed |
| Race — two signups same email | DB unique constraint wins → second request gets 409 |
| Missing confirmPassword field | 400 from zod |
