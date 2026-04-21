# itt2

X (Twitter) clone demo — NestJS backend + Next.js App Router frontend. Feature PRDs in [prd/](prd/), implementation specs in [specs/](specs/).

## Stack

- **Backend** — NestJS 11, Prisma 7, PostgreSQL, JWT auth (Passport)
- **Frontend** — Next.js 15 (App Router, React 19), NextAuth (Credentials), Tailwind v4

## Prerequisites

- Node.js ≥ 20 (tested on 24)
- npm
- PostgreSQL ≥ 14 running locally (or a reachable instance)

## Setup

### 1. Clone and install

```bash
git clone git@github.com:fawad71/itt2.git
cd itt2

(cd backend && npm install)
(cd frontend && npm install)
```

### 2. Create the database

```bash
createdb itt2
```

### 3. Configure environment

Create `backend/.env`:

```env
DATABASE_URL="postgresql://<user>@localhost:5432/itt2?schema=public"
JWT_SECRET="change-me-in-production"
JWT_EXPIRES_IN="7d"
PORT=3002
```

Create `frontend/.env.local`:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=dev-secret-change-me
NEXT_PUBLIC_BACKEND_URL=http://localhost:3002
```

### 4. Run Prisma migrations

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

The Prisma client is generated into [backend/src/generated/prisma/](backend/src/generated/prisma/) (not `node_modules`).

### 5. Start the dev servers

In two terminals:

```bash
# Terminal 1 — backend on :3002
cd backend && npm run start:dev

# Terminal 2 — frontend on :3000
cd frontend && npm run dev
```

Open http://localhost:3000.

## Common commands

### Backend (from `backend/`)

| Command | Purpose |
| --- | --- |
| `npm run start:dev` | Watch-mode dev server |
| `npm run build` / `npm run start:prod` | Production build & run |
| `npm run lint` | ESLint (autofix) |
| `npm test` | Jest unit tests (`*.spec.ts`) |
| `npm run test:e2e` | Jest e2e ([test/jest-e2e.json](backend/test/jest-e2e.json)) |
| `npx prisma migrate dev` | Apply/create migrations |
| `npx prisma studio` | DB GUI |

Run a single test: `npx jest path/to/file.spec.ts` or `npx jest -t "test name"`.

### Frontend (from `frontend/`)

| Command | Purpose |
| --- | --- |
| `npm run dev` | Next dev server |
| `npm run build` / `npm start` | Production build & run |
| `npm run lint` | `next lint` |

## Project layout

```
backend/    NestJS API (port 3002 by default)
frontend/   Next.js app (port 3000)
prd/        Product requirement docs (00–07)
specs/      Implementation specs
```

See [CLAUDE.md](CLAUDE.md) for architecture notes and conventions.

## Troubleshooting

- **`DATABASE_URL` error on boot** — `backend/.env` is missing or the DB is unreachable. Verify `psql -d itt2` works.
- **Login works but API calls 401** — frontend expects the backend at `NEXT_PUBLIC_BACKEND_URL`; make sure it matches the backend `PORT`.
- **Prisma type errors after a schema change** — re-run `npx prisma generate` in `backend/`.
