# Frontend — Login

Single page at `/login`. Uses NextAuth's `signIn("credentials", ...)` from `next-auth/react`.

---

## Files

| File | Responsibility |
|------|---------------|
| `app/login/page.tsx` | Page shell; redirects to `/` if already authed |
| `components/auth/LoginForm.tsx` | Form + submit handler |

---

## Component: `LoginForm`

```tsx
"use client";
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email || !password) { setError("Please enter email and password."); return; }
    setSubmitting(true); setError(null);
    const res = await signIn("credentials", { email, password, redirect: false });
    setSubmitting(false);
    if (res?.error) { setError("Invalid email or password."); return; }
    router.push("/");
  }

  // render form…
}
```

---

## Validation

- Client: both fields non-empty. Do not hit the API if either is blank.
- Server reports a single generic error — client never reveals which field was wrong.

---

## UI States

| State | Visual |
|-------|--------|
| Idle | Button "Log In", enabled when both fields non-empty |
| Submitting | Button "Logging in…" with spinner, fields disabled |
| Error | Red text above button: "Invalid email or password." |

---

## Redirects

- Page server component reads session via `getServerSession`; if present → `redirect("/")`.
- Middleware also guards `/login` — avoids flicker before client mount.

---

## Accessibility

- `<form>` with labels linked via `htmlFor`.
- Error region has `role="alert"` so screen readers announce it.
- Password input: `type="password"`, `autoComplete="current-password"`.
- Email input: `type="email"`, `autoComplete="email"`, `inputMode="email"`.

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Already logged in visits `/login` | Server redirect to `/` |
| Network error | "Something went wrong. Try again." |
| Submits twice before response | Button disabled on first submit; second click is a no-op |
| Browser autofill | Values register in state on change event — no special handling needed |
