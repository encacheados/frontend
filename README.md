# Trace frontend

## Local execution

With backend at `http://localhost:8080`:

```bash
cp .env.example .env.local
npm install
npm run dev
npm test
```

## Testing

Component and E2E tests run in Chromium. Install it once:

```bash
npx playwright install chromium
# Linux/WSL only, if Chromium fails to start:
sudo npx playwright install-deps chromium
```

### Commands

| Command                  | What it runs                             |
| ------------------------ | ---------------------------------------- |
| `npm test`               | Unit and component tests, once (Vitest)  |
| `npm run test:watch`     | Same, re-running on every save           |
| `npm run test:unit`      | Unit tests only (no browser)             |
| `npm run test:component` | Component tests only                     |
| `npm run test:coverage`  | Same as `npm test`, plus coverage report |
| `npm run test:e2e`       | E2E tests (Playwright), builds the app   |

### Where tests go

| Type      | File                      | Runs in                   |
| --------- | ------------------------- | ------------------------- |
| Unit      | `src/**/*.test.ts`        | Node                      |
| Component | `src/**/*.svelte.test.ts` | Chromium (Vitest)         |
| E2E       | `e2e/*.spec.ts`           | Chromium, against a build |

Unit and component tests live next to the file they test. See
`src/lib/utils/api.test.ts`, `src/lib/components/Button.svelte.test.ts`
and `e2e/home.spec.ts` for an example of each.

CI runs all three on every pull request and fails if unit and component
test coverage drops below 75%.
