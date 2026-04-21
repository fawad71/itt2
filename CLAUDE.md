# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

X (Twitter) clone demo — monorepo with a NestJS backend and a Next.js App Router frontend. Feature PRDs live in [prd/](prd/) (00–07), with implementation specs in [specs/](specs/).

## Repo Layout

- [backend/](backend/) — NestJS 11 API (port 3001), Prisma 7 on PostgreSQL, JWT auth via Passport.
- [frontend/](frontend/) — Next.js 15 (App Router, React 19), NextAuth (Credentials) proxying to the backend, Tailwind v4.
- [prd/](prd/), [specs/](specs/) — Source-of-truth product and implementation docs.

## Commands

Backend (run from [backend/](backend/)):
- `npm run start:dev` — watch mode on port 3001 (override via `PORT`).
- `npm run build` / `npm run start:prod` — production build and run.
- `npm run lint` — ESLint with autofix.
- `npm test` — Jest unit tests (`*.spec.ts` under `src/`). Run one: `npx jest path/to/file.spec.ts` or `npx jest -t "name"`.
- `npm run test:e2e` — Jest with [test/jest-e2e.json](backend/test/jest-e2e.json).
- Prisma: `npx prisma migrate dev`, `npx prisma generate` (generates into [backend/src/generated/prisma](backend/src/generated/prisma) — do not edit).

Frontend (run from [frontend/](frontend/)):
- `npm run dev` — Next dev server (default port 3000).
- `npm run build` / `npm start` — production.
- `npm run lint` — `next lint`.

## Architecture

**Auth flow is two-layered.** The backend owns credentials and issues JWTs ([backend/src/auth/auth.service.ts](backend/src/auth/auth.service.ts), guarded routes via [JwtAuthGuard](backend/src/auth/jwt-auth.guard.ts)). The frontend does **not** store the JWT directly — instead, NextAuth's Credentials provider ([frontend/lib/auth.ts](frontend/lib/auth.ts)) calls the backend's `/auth/login` and wraps the result in a NextAuth JWT session. When adding authenticated backend calls from the frontend, decide whether the call goes through a Next.js route handler (server-side, can attach backend JWT) or direct browser → backend (currently relies on `credentials: "include"` in [frontend/lib/api.ts](frontend/lib/api.ts)).

**Prisma client is custom-generated** into [backend/src/generated/prisma/](backend/src/generated/prisma/) (not `node_modules/@prisma/client`) — imports use relative paths like `../generated/prisma/client`. The client uses the `@prisma/adapter-pg` driver adapter (see [PrismaService](backend/src/prisma/prisma.service.ts)); `DATABASE_URL` is required and read via `ConfigService.getOrThrow`.

**Global validation is on.** [main.ts](backend/src/main.ts) installs a `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, and `transform` — every controller input must be a DTO class with `class-validator` decorators; extra properties are rejected.

**CORS** is `origin: true, credentials: true` — fine for local dev across 3000↔3001; tighten before deploying.

**Data model** ([schema.prisma](backend/prisma/schema.prisma)): User, Post (280-char text, soft-delete via `isDeleted`, denormalized `likeCount`/`viewCount`), Like (unique `[userId, postId]`), Follow (unique `[followerId, followingId]`). Composite indexes on Post for feed queries.

## Conventions

- Match existing NestJS module structure: one folder per feature with `*.module.ts`, `*.controller.ts`, `*.service.ts`, `dto/`, optional guards/decorators. Register new modules in [app.module.ts](backend/src/app.module.ts).
- When adding an authenticated endpoint, use `@UseGuards(JwtAuthGuard)` and the `@CurrentUser()` decorator ([current-user.decorator.ts](backend/src/auth/current-user.decorator.ts)).
- Frontend API calls go through the `api` helper in [frontend/lib/api.ts](frontend/lib/api.ts), which throws `ApiError` on non-2xx — handle it in form components like [LoginForm.tsx](frontend/components/auth/LoginForm.tsx).
- Dependency policy (from project guidelines): always use latest stable versions; verify with `npm view <pkg> version` before installing, and consult current docs via context7 MCP for framework APIs rather than relying on training-data defaults.
