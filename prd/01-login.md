# Module 1: Login

## Feature Overview

Email/password login using NextAuth.js credentials provider. No OAuth, no MFA, no multi-device session management. Keep it simple.

---

## User Stories

### US-L01: Log In

**As a** registered user, **I want to** log in with email and password, **so that** I can access my feed.

- **Given** valid credentials, **When** I submit the form, **Then** I'm redirected to the home feed with an active session.
- **Given** invalid credentials, **When** I submit, **Then** I see "Invalid email or password."
- **Given** empty fields, **When** I submit, **Then** inline validation errors appear and the API is not called.

---

## Functional Requirements

- Login form: email + password fields + "Log In" button.
- Use **NextAuth.js** `CredentialsProvider` — compares bcrypt hash.
- Session stored as a JWT cookie (NextAuth default).
- On success → redirect to `/` (home feed).
- On failure → show generic error (no email enumeration).
- No "Remember Me" toggle (session lasts until browser close or 7 days default).
- No brute-force lockout for demo (optional stretch goal).

---

## API

### POST `/api/auth/callback/credentials` (NextAuth built-in)

Handled by NextAuth. No custom route needed.

### GET `/api/auth/session` (NextAuth built-in)

Returns current session/user info.

---

## UI

```
┌─────────────────────────────┐
│        X Clone Logo         │
│                             │
│  Email                      │
│  ┌───────────────────────┐  │
│  │                       │  │
│  └───────────────────────┘  │
│  Password                   │
│  ┌───────────────────────┐  │
│  │                       │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │       Log In          │  │
│  └───────────────────────┘  │
│                             │
│  Don't have an account?     │
│  Sign up                    │
└─────────────────────────────┘
```

- Full-page centered card.
- Error shown as red text above the button.
- Button shows "Logging in…" spinner on submit.

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Non-existent email | "Invalid email or password" |
| Wrong password | "Invalid email or password" |
| Empty fields | Client-side validation blocks submit |
| Already logged in user visits `/login` | Redirect to `/` |
