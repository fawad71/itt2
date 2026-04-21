---
name: nestjs-backend-developer
description: Expert guidance for building, refactoring, and debugging NestJS backend applications. Use this skill whenever the user is working on NestJS code, mentions NestJS (or Nest.js / nest), or is touching files/patterns that indicate a Nest project — controllers, providers, modules, DTOs with class-validator, guards, interceptors, pipes, exception filters, `@Injectable()`, `@Module()`, `@Controller()`, `main.ts` with `NestFactory`, `nest-cli.json`, or `@nestjs/*` imports. Also trigger for related backend work in a Nest repo: Prisma/TypeORM integration, JWT auth with Passport, WebSockets via `@nestjs/websockets`, GraphQL via `@nestjs/graphql`, queues via BullMQ, config via `@nestjs/config`, and Jest-based e2e/unit testing with `Test.createTestingModule`. Trigger even when the user doesn't say "NestJS" explicitly — cues like `app.module.ts`, `*.controller.ts`, `*.service.ts`, `*.dto.ts`, `*.guard.ts`, `nest g` CLI commands, or `@nestjs/common` imports in the working tree are strong signals.
---

# NestJS Backend Developer

Build NestJS backends the way the framework wants to be used: modular, dependency-injected, decorator-driven, and strongly-typed. The goal of this skill is to keep you aligned with idiomatic Nest patterns so the resulting code is predictable, testable, and maintainable — not a pile of Express middleware in a trench coat.

## Before you start

1. Look at the existing project layout (`src/`, `nest-cli.json`, `package.json`). Match the conventions already in use — file naming (`foo.service.ts` vs `foo.service.ts`), barrel files, module boundaries.
2. Check which ORM/DB layer is wired up (Prisma, TypeORM, Mongoose). Don't introduce a new one.
3. Check which auth strategy exists (Passport JWT, session, custom guard). Reuse it.
4. Prefer `nest g` CLI commands (`nest g module users`, `nest g controller users`, `nest g service users`) when scaffolding — they wire imports correctly and match CLI conventions.

If the project doesn't exist yet and the user wants to bootstrap, use `nest new <name>` rather than assembling files by hand.

## Core mental model

NestJS is organized around three primitives. Keep them in their lanes:

| Primitive | Role | Holds |
|-----------|------|-------|
| **Controller** | HTTP/transport boundary. Parses the request, calls a service, shapes the response. | Route decorators, parameter decorators, DTOs. No business logic, no DB calls. |
| **Service (Provider)** | Business logic and orchestration. | Domain rules, calls to repositories, calls to other services. No HTTP concerns (no `Request`/`Response`, no status codes). |
| **Module** | Dependency graph unit. Declares what's in scope and what leaks out. | `imports`, `controllers`, `providers`, `exports`. |

If a controller is reaching into Prisma directly, that's a smell — push it into a service. If a service is handling `res.status(201)`, that's a smell — let Nest's return-value convention handle it.

## The standard module shape

A feature module is a directory:

```
src/users/
  users.module.ts
  users.controller.ts
  users.service.ts
  dto/
    create-user.dto.ts
    update-user.dto.ts
  entities/            # only if using TypeORM; skip for Prisma
    user.entity.ts
```

The module file wires it together:

```ts
import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // only if another module needs it
})
export class UsersModule {}
```

Only `export` what other modules actually consume. A wide `exports` array means the module boundary is leaking.

## Controllers

Keep them thin. A controller method should read like a sentence:

```ts
@Post()
@UseGuards(JwtAuthGuard)
create(@CurrentUser() user: User, @Body() dto: CreatePostDto) {
  return this.postsService.create(user.id, dto);
}
```

- **Return values, not `res.json`.** Nest serializes the return value. Reach for `@Res()` only when you need to stream or set unusual headers — and know it opts you out of interceptors.
- **Use parameter decorators.** `@Body()`, `@Param()`, `@Query()`, `@Headers()`, custom ones like `@CurrentUser()`. They're testable and type-safe.
- **Status codes come from decorators.** `@HttpCode(204)` on delete routes. Default `POST` is 201, everything else 200.
- **Group by resource, not by verb.** One `UsersController` with `GET /users`, `POST /users`, `GET /users/:id` — not three separate controllers.

## DTOs and validation

Every request body and query string gets a DTO class with `class-validator` decorators. This is the boundary — don't trust anything that hasn't been through a DTO.

```ts
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}
```

Wire the global `ValidationPipe` in `main.ts` so every route validates automatically:

```ts
app.useGlobalPipes(new ValidationPipe({
  whitelist: true,           // strip properties not on the DTO
  forbidNonWhitelisted: true, // 400 if client sends extras
  transform: true,           // auto-convert query strings to numbers/booleans per DTO types
}));
```

`whitelist` and `forbidNonWhitelisted` together prevent mass-assignment bugs. `transform: true` is what makes `@Query('page') page: number` actually be a number at runtime.

Why classes, not interfaces? Decorators need runtime metadata. Interfaces disappear after compilation — `class-validator` can't see them.

## Services and dependency injection

Services are `@Injectable()` classes. Inject dependencies via the constructor; don't `new` things up.

```ts
@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly users: UsersService,
  ) {}

  async create(authorId: string, dto: CreatePostDto) {
    return this.prisma.post.create({
      data: { ...dto, authorId },
    });
  }
}
```

Nest's DI resolves the graph at startup. If you need circular dependencies you probably have a module boundary problem — break up the service or use `forwardRef()` only as a last resort.

### When to create a new service

- Shared logic across ≥2 controllers → service.
- Logic that needs to be mocked independently in tests → service.
- Thin wrapper around a single Prisma call that's used once → don't bother, inline it. Not every DB call needs its own abstraction.

## The pipe / guard / interceptor / filter pyramid

Nest layers cross-cutting concerns. Each has a specific job:

| Layer | Runs | Use for |
|-------|------|---------|
| **Middleware** | Before guards | Raw request shaping (rarely needed — prefer the others) |
| **Guard** | After middleware, before interceptors | Authorization — "is this request allowed?" Returns boolean. |
| **Interceptor (pre)** | After guards, before handler | Request transformation, timing, logging |
| **Pipe** | Before handler, per-parameter | Validation and type transformation (`ValidationPipe`, `ParseIntPipe`) |
| **Handler** | — | Controller method runs |
| **Interceptor (post)** | After handler | Response transformation, caching, mapping |
| **Exception filter** | On throw | Converting exceptions to HTTP responses |

Rule of thumb:
- **Auth check?** Guard.
- **Shape the input?** Pipe.
- **Shape the output or wrap the flow?** Interceptor.
- **Translate an error?** Filter.

Throw Nest's built-in exceptions (`UnauthorizedException`, `NotFoundException`, `ConflictException`, `BadRequestException`) rather than crafting HTTP responses manually. The built-in `HttpExceptionFilter` handles them.

## Authentication pattern

The common shape is Passport + JWT:

1. `AuthModule` exposes `AuthService` (issues tokens) and registers `JwtStrategy`.
2. `JwtStrategy extends PassportStrategy(Strategy, 'jwt')` — validates the token and returns the user payload attached to `req.user`.
3. `JwtAuthGuard extends AuthGuard('jwt')` — the guard controllers actually use.
4. A `@CurrentUser()` param decorator pulls `req.user` so controllers don't reach into the raw request.

Register the guard globally via `APP_GUARD` if "auth by default, opt-out with `@Public()`" fits; otherwise apply per-controller with `@UseGuards(JwtAuthGuard)`.

## Prisma integration (most common DB path)

Create a `PrismaService` that extends `PrismaClient` and handles lifecycle:

```ts
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() { await this.$connect(); }
}
```

Expose it via a `PrismaModule` with `providers: [PrismaService]` and `exports: [PrismaService]`, then import `PrismaModule` in any feature module that needs it. Don't inject `PrismaClient` directly — the service wrapper gives you lifecycle hooks and a single injection token.

Map Prisma errors (`P2002` unique violation, `P2025` not found) to Nest exceptions either in the service or via a `PrismaExceptionFilter`. Never let raw Prisma errors reach the client.

## Configuration

Use `@nestjs/config` with a validation schema. Read config through `ConfigService`, never `process.env` directly in feature code — that makes it impossible to override in tests.

```ts
ConfigModule.forRoot({
  isGlobal: true,
  validationSchema: Joi.object({
    DATABASE_URL: Joi.string().required(),
    JWT_SECRET: Joi.string().required(),
  }),
})
```

## Testing

Nest's `Test.createTestingModule` is the entry point. Unit-test services by mocking their dependencies; integration-test controllers with a real module graph and mocked DB.

```ts
const moduleRef = await Test.createTestingModule({
  controllers: [PostsController],
  providers: [
    PostsService,
    { provide: PrismaService, useValue: mockPrisma },
  ],
}).compile();

const controller = moduleRef.get(PostsController);
```

Use `.overrideProvider(X).useValue(mock)` when you need to swap a provider without restructuring the module. For e2e, use `supertest` against `app.getHttpServer()`.

## Common smells to fix on sight

- **Controllers calling Prisma directly.** Push it into a service.
- **`any` on DTOs.** Every DTO field has a concrete type and at least one validator.
- **`try/catch` wrapping every service method to return `{ error }` objects.** Throw Nest exceptions; let the filter format them.
- **Circular imports between modules.** Usually means a shared concern needs to be extracted into its own module.
- **`@Res()` used when the default return would work.** It disables interceptors; only use when you truly need to control the response object.
- **Logic in controllers.** If a controller method is more than ~5 lines, something has drifted down from the service.
- **Manual `process.env` reads in services.** Inject `ConfigService`.
- **Hand-rolled validation inside controllers.** That's what `class-validator` DTOs are for.

## When asked to add a new feature

The default playbook:

1. `nest g module <name>` — creates the module and registers it in `AppModule`.
2. `nest g controller <name>` and `nest g service <name>`.
3. Create DTOs under `dto/` with `class-validator` decorators.
4. Wire the service into the controller; inject any needed collaborators (PrismaService, other feature services).
5. Add guards (`@UseGuards(JwtAuthGuard)`) and custom decorators (`@CurrentUser()`) as needed.
6. Write one unit test for the service's main path and one e2e test for the controller.

Don't skip steps 1–2 by hand-writing files when the CLI would do it correctly — the CLI auto-updates module registrations and keeps import paths consistent.

## Project-specific note

This repo's `specs/backend/` currently describes a Next.js-API-routes architecture, not NestJS. If the user is converting those specs to NestJS, translate them as follows:

| Next.js concept in spec | NestJS equivalent |
|-------------------------|-------------------|
| `app/api/foo/route.ts` handlers | `FooController` methods |
| `lib/prisma.ts` singleton | `PrismaService` + `PrismaModule` |
| `lib/auth.ts` NextAuth options | `AuthModule` + Passport JWT strategy |
| `lib/validation.ts` zod schemas | DTO classes with `class-validator` |
| `handleError(e)` shared helper | Global `ExceptionFilter` |
| `requireSession(req)` inline check | `JwtAuthGuard` + `@CurrentUser()` |
| `lib/socket.ts` io singleton | `@WebSocketGateway()` class |

Keep the same route shapes and response envelopes so the frontend contract doesn't change.
