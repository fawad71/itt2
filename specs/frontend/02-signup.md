# Frontend — Signup

Single page at `/signup`. POSTs to `/api/auth/signup`, then calls `signIn("credentials", ...)` with the same email/password to create a session and land on `/`.

---

## Files

| File | Responsibility |
|------|---------------|
| `app/signup/page.tsx` | Page shell; redirects if authed |
| `components/auth/SignupForm.tsx` | Form + handler |

---

## Component: `SignupForm`

```tsx
"use client";
export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", username: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form | "_", string>>>({});
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const fieldErrs = validate(form);
    if (Object.keys(fieldErrs).length) return setErrors(fieldErrs);

    setSubmitting(true); setErrors({});
    try {
      await api.post("/api/auth/signup", form);
      const res = await signIn("credentials", {
        email: form.email, password: form.password, redirect: false,
      });
      if (res?.error) throw new Error("Signed up but login failed — try logging in.");
      router.push("/");
    } catch (e: any) {
      if (e.field) setErrors({ [e.field]: e.message });
      else setErrors({ _: e.message ?? "Something went wrong." });
    } finally { setSubmitting(false); }
  }
}
```

---

## Client Validation

Runs before the API call. Server remains the source of truth — duplicates can only be caught server-side.

| Field | Rule | Error |
|-------|------|-------|
| email | matches `^\S+@\S+\.\S+$` | "Enter a valid email." |
| username | 3–15 chars, `/^[a-z0-9_]+$/i` | "Letters, numbers, underscores. 3–15 chars." |
| password | ≥ 8 chars | "Password must be at least 8 characters." |
| confirmPassword | equals password | "Passwords do not match." |

---

## Error Mapping

| Server response | UI placement |
|-----------------|--------------|
| 400 with `field: "password"` | Under password input |
| 400 with `field: "confirmPassword"` | Under confirm input |
| 409 `"Email already registered."` | Under email input |
| 409 `"Username already taken."` | Under username input |
| Other 5xx / network | Generic above submit button |

---

## UI States

| State | Visual |
|-------|--------|
| Idle | Button "Sign Up", enabled when all fields populated |
| Submitting | Button "Creating account…" spinner, inputs disabled |
| Error | Field-level red text, or generic red text above button |

---

## Accessibility

- Each input has an associated label.
- Inline errors use `aria-describedby` tied to the error text id.
- `autoComplete`: `email`, `username`, `new-password`, `new-password`.

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Already logged in visits `/signup` | Redirect to `/` |
| Signup succeeds, auto-login fails | Toast error, redirect to `/login` |
| Submits while request in flight | Button disabled; second click no-op |
| Username entered in mixed case | Allowed client-side; server lowercases on store |
