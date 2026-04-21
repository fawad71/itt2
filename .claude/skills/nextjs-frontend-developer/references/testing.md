# Testing Next.js

## The split

- **Unit**: pure functions, utilities, isolated client components — Vitest or Jest.
- **Integration**: Server Components / Server Actions hitting a real DB — Vitest with a test DB.
- **E2E**: real browser against a running `next start` build — Playwright.

## Vitest for Client Components

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', setupFiles: ['./vitest.setup.ts'] },
})
```

Use `@testing-library/react` + `@testing-library/user-event`. Don't test implementation details — test user-facing behavior.

## Testing Server Components

Async Server Components aren't directly renderable in jsdom. Options:
1. **Extract the data function** and test it directly; snapshot the JSX output of a pure render helper.
2. **E2E**: render via Playwright against the dev server.
3. **Experimental**: React Testing Library has growing RSC support — check current state.

## Testing Server Actions

They're just async functions. Import and call directly:
```ts
import { createTodo } from '@/app/todos/actions'
test('creates todo', async () => {
  const fd = new FormData()
  fd.set('title', 'Write tests')
  const res = await createTodo(null, fd)
  expect(res).toEqual(...)
})
```

Mock or seed the DB. `revalidatePath`/`revalidateTag` are no-ops outside a request — that's fine for unit tests.

## Playwright

```bash
pnpm exec playwright install
```

Use `webServer` in `playwright.config.ts` to boot `next start` (or `next dev` for watch mode). Test real user flows — login, form submit, navigation. Avoid replicating unit tests here; E2E should be thin and high-value.
