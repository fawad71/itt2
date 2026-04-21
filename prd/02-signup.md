# Module 2: Signup

## Feature Overview

Single-page registration form. No multi-step flow, no OTP, no age verification. Just collect email, username, and password — create the account.

---

## User Stories

### US-S01: Create Account

**As a** new user, **I want to** sign up with email, username, and password, **so that** I can start using the platform.

- **Given** I fill in a unique email, unique username, and valid password, **When** I tap "Sign Up", **Then** my account is created and I'm logged in and redirected to home feed.
- **Given** the email is already taken, **When** I submit, **Then** I see "Email already registered."
- **Given** the username is taken, **When** I submit, **Then** I see "Username already taken."
- **Given** invalid password (< 8 chars), **When** I submit, **Then** I see "Password must be at least 8 characters."

---

## Functional Requirements

- Single form: **email**, **username**, **password**, **confirm password**.
- Username: 3–15 characters, alphanumeric + underscores, stored lowercase, unique.
- Password: minimum 8 characters (no complex rules for demo).
- Password hashed with **bcrypt** before storing.
- On success → auto-login (create NextAuth session) → redirect to `/`.
- No email verification, no OTP, no CAPTCHA for demo.

---

## API

### POST `/api/auth/signup`

**Request:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Response (201):**
```json
{
  "user": { "id": "clx...", "email": "user@example.com", "username": "johndoe" }
}
```

**Errors:**

| Status | Message |
|--------|---------|
| 400 | "Password must be at least 8 characters." |
| 400 | "Passwords do not match." |
| 400 | "Username must be 3–15 characters, letters/numbers/underscores only." |
| 409 | "Email already registered." |
| 409 | "Username already taken." |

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
│  Username                   │
│  ┌───────────────────────┐  │
│  │                       │  │
│  └───────────────────────┘  │
│  Password                   │
│  ┌───────────────────────┐  │
│  │                       │  │
│  └───────────────────────┘  │
│  Confirm Password           │
│  ┌───────────────────────┐  │
│  │                       │  │
│  └───────────────────────┘  │
│                             │
│  ┌───────────────────────┐  │
│  │      Sign Up          │  │
│  └───────────────────────┘  │
│                             │
│  Already have an account?   │
│  Log in                     │
└─────────────────────────────┘
```

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Duplicate email | 409 error with clear message |
| Duplicate username | 409 error with clear message |
| Passwords don't match | Client-side + server-side validation |
| Username with spaces or special chars | Rejected with validation message |
| Already logged in user visits `/signup` | Redirect to `/` |
