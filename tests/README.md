# Integration Tests with Playwright BDD

This directory contains BDD-style integration tests generated from Gherkin feature files using playwright-bdd.

## Structure

```
tests/
├── features/          # Gherkin feature files (*.feature)
│   └── login.feature  # Login and registration scenarios
├── steps/             # Step definitions (reusable test logic)
│   └── steps.ts      # All step implementations
├── mocks/             # Mock servers for testing
│   └── api-server.mjs # Mock API server for auth endpoints
└── fixtures.ts        # Playwright test fixtures (optional)
```

## How It Works

1. **Feature Files** (`tests/features/*.feature`): Written in Gherkin syntax (Spanish), these describe the behavior in a human-readable format.

2. **Step Definitions** (`tests/steps/*.ts`): Implement the actual test logic for each step in the feature files. These are reusable across multiple scenarios.

3. **Generated Specs** (`.features-gen/`): playwright-bdd generates Playwright test files from the feature files and step definitions. These files are auto-generated and should not be edited manually.

## Running Tests

### Generate test specs from feature files:
```bash
npm run test:integration:generate
```

### Run integration tests:
```bash
npm run test:integration
```

This will:
1. Generate test specs from feature files
2. Start the mock API server on port 4174
3. Build the application with mock API_URL
4. Run the preview server on port 4173
5. Execute all integration tests

### Run only test generation:
```bash
npx bddgen
```

## Writing New Tests

### 1. Add scenarios to feature files

Edit existing feature files in `tests/features/` or create new ones:

```gherkin
# language: es
Característica: Mi nueva característica
  
  Escenario: Descripción del escenario
    Dado que el usuario está en la página de inicio
    Cuando hace clic en el botón
    Entonces ve el resultado esperado
```

### 2. Implement step definitions

Add corresponding step implementations in `tests/steps/steps.ts`:

```typescript
Given('que el usuario está en la página de inicio', async ({ page }) => {
  await page.goto('/');
});

When('hace clic en el botón', async ({ page }) => {
  await page.getByRole('button', { name: /texto del botón/i }).click();
});

Then('ve el resultado esperado', async ({ page }) => {
  await expect(page.getByText('Resultado')).toBeVisible();
});
```

### 3. Generate and run

```bash
npm run test:integration
```

## Helper Functions

The `steps.ts` file includes reusable helper functions:

- `navigateToPage(page, path)` - Navigate to a route and wait for network idle
- `fillInput(page, label, value)` - Fill an input by its label
- `submitForm(page, buttonText)` - Submit a form by clicking the submit button
- `expectTextVisible(page, text)` - Assert text is visible on the page
- `expectElementVisible(page, role, name)` - Assert an element with specific role is visible
- `expectCurrentPath(page, path)` - Assert the current URL matches a pattern
- `expectErrorVisible(page, errorText)` - Assert an error message is displayed

## Mock API Server

The mock API server (`tests/mocks/api-server.mjs`) provides fake endpoints for:

- `POST /api/auth/login` - Mock login (accepts any email + 8+ char password)
- `POST /api/auth/signup` - Mock registration (rejects `existing@example.com` and RUT `12345678-9`)
- `GET /health` - Health check endpoint

The server runs automatically when executing integration tests via the `webServer` configuration in `playwright.config.ts`.

## Configuration

Integration tests are configured in `playwright.config.ts`:

```typescript
const testDir = defineBddConfig({
  paths: ['tests/features/login.feature'],  // Feature files to process
  require: ['tests/steps/*.ts']             // Step definition files
});
```

## Best Practices

1. **Keep steps reusable**: Write generic step definitions that can be used across multiple scenarios.

2. **Use helper functions**: Extract common operations into helper functions to keep step definitions clean.

3. **Mock API responses**: Use `page.route()` to mock API responses directly in step definitions for specific test scenarios.

4. **Focus on integration**: These tests verify that components work together correctly, not individual component logic (use unit tests for that).

5. **Descriptive scenarios**: Write clear, business-focused scenarios in feature files that anyone can understand.

## Debugging

To debug tests with browser UI:

```bash
npx playwright test --headed --debug
```

To see trace for failed tests:

```bash
npx playwright show-report
```

## CI/CD

In CI environments, the tests will:
- Retry failed tests twice (`retries: 2`)
- Use GitHub reporter for PR annotations
- Generate HTML reports (without auto-opening)

Set `CI=true` environment variable to enable CI mode.
