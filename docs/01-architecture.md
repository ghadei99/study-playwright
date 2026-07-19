# 1. Architecture & Fixtures

## The layers

| Layer | Folder | Responsibility |
|-------|--------|----------------|
| Config | `src/config/env.ts` | Single source of truth for URLs/creds/flags, from `.env` |
| Actions | `src/actions/` | Reusable, low-level interaction verbs (click, dragTo, readTable, stubJson) |
| Page Objects | `src/pages/` | One class per page; exposes locators + business actions |
| API Clients | `src/api/` | One class per service; hides HTTP plumbing |
| Repositories | `src/db/` | Domain-level DB access over a pooled client |
| Types | `src/types/` | Shared interfaces/response shapes |
| Data | `src/utils/`, `test-data/` | Generated (faker) + curated (JSON) test data |
| Fixtures | `src/fixtures/` | Inject everything above into tests, with teardown |
| Tests | `tests/` | Assertions only; read like requirements |

The dependency arrow always points **downward**. A page object may use actions;
an action never imports a page object. A test may use fixtures; a fixture never
imports a test. Keeping that acyclic is what lets the framework scale.

## Page Object Model (POM)

Rules this repo follows (see `src/pages/the-internet/tables.page.ts` for a clean
example):

1. **One class per page**, extending `BasePage` (`src/pages/base.page.ts`) for
   shared behaviour like `goto`.
2. **Locators are `readonly` fields** initialised in the constructor. Playwright
   locators are lazy, so this is cheap and gives you one place to fix a selector.
3. **Methods are business actions** (`swapColumns`, `addItemToCart`), not
   `clickButtonX`.
4. **No assertions inside page objects.** A page object returns data or exposes a
   locator; the test decides what's correct. This lets two tests reuse the same
   page object with different expectations.

## Fixtures — the backbone

Old frameworks wire setup with `beforeEach`/`afterEach` hooks that grow into an
unmaintainable tangle. Modern Playwright uses **fixtures**: declarative,
composable, lazy dependency injection.

```ts
// tests/ui/the-internet/tables.spec.ts
test('table is read into keyed row objects', async ({ tablesPage }) => {
  await tablesPage.open();
  const rows = await tablesPage.rows();
  ...
});
```

`tablesPage` didn't get constructed in the test. The fixture did it
(`src/fixtures/interaction-fixtures.ts`), and will tear it down automatically.

### Why fixtures beat hooks

- **Lazy**: a fixture only initialises if a test names it. Ask for `db` and you
  get a pooled connection; don't ask, and no connection opens.
- **Automatic teardown**: the code after `await use(...)` always runs, even when
  the test fails. See the `db` fixture closing its pool in
  `src/fixtures/test-fixtures.ts`.
- **Composable**: fixtures depend on other fixtures. `users` depends on `db`;
  `loggedIn` depends on `loginPage`.
- **Layered**: `src/fixtures/interaction-fixtures.ts` extends our OWN extended
  `test`, not Playwright's base — so interaction tests inherit the SauceDemo,
  Booking, and DB fixtures too, transitively. You build focused fixture layers
  instead of one giant file.

```
@playwright/test  ──extend──►  test-fixtures.ts  ──extend──►  interaction-fixtures.ts
  (page, request)              (loginPage, db,               (tablesPage, buttonsPage,
                                bookingApi, ...)               bookStoreApi, ...)
```

## Projects = systems under test

`playwright.config.ts` defines a **project per system**, each with its own
`baseURL`:

| Project | Target | baseURL |
|---------|--------|---------|
| `ui` | SauceDemo | `UI_BASE_URL` |
| `interactions` | the-internet | `INTERNET_BASE_URL` |
| `demoqa` | DemoQA widgets | `DEMOQA_BASE_URL` |
| `mocking` | DemoQA (API stubbed) | `DEMOQA_BASE_URL` |
| `api` | Restful Booker | `API_BASE_URL` |
| `db` | Postgres | — |
| `e2e` | mixed / cross-origin | `UI_BASE_URL` |

Because each project sets `baseURL`, page objects can call `goto('/tables')`
with clean relative paths. Run one project with `--project=interactions` or all
with `npm test`.

## Where to start reading the code

1. `src/fixtures/interaction-fixtures.ts` — see the whole object graph wired up.
2. `src/pages/the-internet/js-alerts.page.ts` — a small, complete page object.
3. `tests/ui/the-internet/js-alerts.spec.ts` — how the test consumes it.
