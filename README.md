# Playwright + TypeScript Test Automation Framework

An industry-standard framework covering **UI**, **API**, **Database**, **HTML
interactions**, **network mocking**, **cross-origin**, and **MCP** (Model
Context Protocol) testing in one codebase, built to be learned from — every file
has comments explaining the pattern it demonstrates.

It tests several public practice systems out of the box, so everything runs
without any setup:

- **UI (POM)**: [SauceDemo](https://www.saucedemo.com) — a demo web shop
- **HTML interactions**: [the-internet](https://the-internet.herokuapp.com) — drag&drop, iframes, alerts, tables, windows, keyboard, uploads
- **Widgets + mocking**: [DemoQA](https://demoqa.com) — click variants and a real Bookstore API to intercept (a *different origin*, for cross-origin demos)
- **API**: [Restful Booker](https://restful-booker.herokuapp.com) — auth + CRUD
- **DB**: a local Postgres (optional — skipped unless enabled)

> 📚 **Training curriculum**: a full set of architect-level notes lives in
> [`docs/`](docs/README.md) — one note per concept, each pointing at the runnable
> code that demonstrates it. Start there if you're learning.

## Quick start

```bash
npm install
npx playwright install chromium   # one-time browser download

npm run test:api          # API tests (no browser needed)
npm run test:ui           # SauceDemo POM tests
npm run test:interactions # the-internet HTML interactions
npm run test:demoqa       # DemoQA click widgets
npm run test:mocking      # network interception / mocking
npm run test:mcp          # MCP-server-as-SUT tests (no browser, fully local)
npm run test:e2e          # mixed-layer + cross-origin
npm test                  # everything
npm run report            # open the HTML report

npm run mcp:playwright    # run the Playwright MCP server (AI-assisted authoring)
npm run mcp:demo          # run the demo MCP server (the SUT) standalone
```

> These suites drive **public, free-tier demo sites**. The config caps workers
> and allows one local retry so shared-infra slowness doesn't cause false reds
> (see [docs/07](docs/07-best-practices.md)). Against your own app you'd raise
> workers and run zero local retries.

### Running the DB tests

They are skipped by default. To run them for real:

```bash
docker run -d --name pw-postgres -p 5432:5432 \
  -e POSTGRES_DB=testdb -e POSTGRES_PASSWORD=postgres postgres:16
docker exec -i pw-postgres psql -U postgres -d testdb < test-data/schema.sql

DB_ENABLED=true npm run test:db
```

## Architecture

```
playwright.config.ts          One PROJECT per system-under-test, each with its own baseURL
.mcp.json                     MCP servers for Claude Code (Playwright MCP + demo server)
.github/workflows/ci.yml      CI pipeline with a Postgres service container
docs/                         Architect training curriculum (start at docs/README.md)
src/
  config/env.ts               All URLs/credentials from .env — never hardcoded
  actions/                    Reusable interaction verbs: clicks, drag&drop, tables,
                              frames, dialogs, windows, network mocking (the toolbox)
  fixtures/
    test-fixtures.ts          Base fixtures (SauceDemo, Booking, DB)
    interaction-fixtures.ts   Layered fixtures (the-internet + DemoQA page objects)
    mcp-fixtures.ts           MCP client fixture
  pages/
    saucedemo?/               (login/inventory) + the-internet/ + demoqa/ page objects
  api/                        ApiClient base + Booking & BookStore service clients
  db/                         Pooled pg client + repository pattern
  mcp/                        demo-server.mjs (SUT) + mcp-client.ts (typed client wrapper)
  utils/                      Faker builders, JSON data-manager, logger
  types/                      Shared TypeScript interfaces
test-data/                    Curated JSON (mock bodies, scenarios) + upload fixture + schema.sql
tests/
  ui/saucedemo/  ui/the-internet/  ui/demoqa/   UI projects
  api/  mocking/  db/  mcp/  e2e/                API, mocking, DB, MCP, cross-origin projects
```

### Projects (run one with `--project=<name>`)

| Project | Target | Highlights |
|---------|--------|-----------|
| `ui` | SauceDemo | POM, data-driven login |
| `interactions` | the-internet | drag&drop, iframes, alerts, tables, windows, uploads, keyboard |
| `demoqa` | DemoQA | double/right/dynamic clicks |
| `mocking` | DemoQA API | stub / modify / abort / delay / spy |
| `api` | Restful Booker | HTTP CRUD via service client |
| `db` | Postgres | repository pattern (skipped unless `DB_ENABLED`) |
| `mcp` | a demo MCP server | MCP server as SUT (tools, resources, contract) — no browser |
| `e2e` | mixed | API-arranges-UI-acts, cross-origin, new tabs |

## The patterns, layer by layer (learning guide)

### 1. Fixtures — the backbone (`src/fixtures/test-fixtures.ts`)

Instead of constructing page objects and clients in every test, `test.extend` injects them:

```ts
test('adds to cart', async ({ loggedIn, inventoryPage }) => { ... })
```

- Fixtures are **lazy**: only created if the test asks for them.
- Teardown is automatic (`db` fixture closes its pool even on failure).
- Fixtures compose: `users` depends on `db`; `loggedIn` depends on `loginPage`.

This is the single most important modern-Playwright pattern — it replaces the `before/after` hook soup found in older frameworks.

### 2. UI layer — Page Object Model (`src/pages/`)

- One class per page; `BasePage` holds shared behaviour.
- **Actions and locators in the page object, assertions in the test.** Keeps page objects reusable across tests with different expectations.
- Locator preference: `getByRole` → `getByTestId`/`data-test` → CSS (last resort).
- Web-first assertions (`await expect(locator).toHaveText(...)`) auto-wait and auto-retry — never use `waitForTimeout`/sleeps.

### 3. API layer — service clients (`src/api/`)

- `ApiClient` wraps Playwright's `APIRequestContext`: one place for headers, auth, and the `expectJson<T>()` status-check-and-parse helper.
- `BookingApi` exposes business-level methods (`createBooking`) typed with interfaces from `src/types/` — tests never build URLs or parse JSON themselves.
- Tests create their own data and delete it afterwards (test independence).

### 4. DB layer — repository pattern (`src/db/`)

- `DbClient`: pooled `pg` connections, **parameterised queries only** (`$1, $2` — never string-concatenated SQL).
- `UserRepository`: domain-level methods (`findByEmail`, `countByStatus`) so tests read like requirements, not SQL.
- Real-world uses: verifying a UI/API action persisted correctly, seeding data much faster than the UI can, validating constraints/migrations.
- Gated by `DB_ENABLED` so the suite stays green without local infra; CI spins up a Postgres service container and runs them for real.

### 5. Hybrid E2E (`tests/e2e/`)

The payoff of one unified framework: use the **API to arrange** test data (fast, reliable), the **UI to act and assert** on user-visible behaviour, and the **DB to verify** persistence.

### 6. Configuration & data

- `src/config/env.ts`: single source of truth, loaded from `.env` (git-ignored; `.env.example` documents every variable). `TEST_ENV=staging` switches to `.env.staging`.
- `src/utils/data-generator.ts`: builder functions with faker — valid defaults plus overrides, unique per run so parallel tests never collide.

### 7. Reusable actions (`src/actions/`)

The interaction toolbox every page object and test is built from — each verb is
wrapped in `test.step()` for readable reports:

- `element-actions` — click / doubleClick / rightClick / forceClick / hover /
  fill / select / setChecked / uploadFiles / keyboard.
- `drag-drop-actions` — pointer DnD **and** synthesized HTML5 DnD (the trap).
- `table-actions` — read a `<table>` into keyed row objects; sort assertions.
- `frame-actions` — iframe / nested-frame helpers.
- `dialog-actions` — alert / confirm / prompt (handler armed before the click).
- `window-actions` — new-tab capture and cross-origin navigation.
- `network-actions` — mocking: stub / forceStatus / modify / block / delay / spy.

See [docs/02](docs/02-html-interactions.md) for the full tour.

### 8. Network mocking (`tests/mocking/`, `src/actions/network-actions.ts`)

Intercept at the browser layer to control any request the page makes: stub the
Bookstore API to render your own books, force a 500, simulate offline, inject a
book into the real response, or spy to assert the frontend's request contract.
Full write-up in [docs/03](docs/03-mocking.md).

### 9. Cross-origin & tabs (`tests/e2e/cross-origin.spec.ts`)

the-internet and DemoQA are **different origins**. Navigating between them and
capturing `target=_blank` tabs "just works" because Playwright drives the
browser over CDP, not from inside the page. See [docs/04](docs/04-cross-origin-and-tabs.md).

### 10. Config, reporting & CI (`playwright.config.ts`, `ci.yml`)

- **Projects** split systems; run one with `--project=interactions`.
- CI-aware: workers capped and retries tuned for shared demo infra; `forbidOnly`
  blocks a stray `test.only`.
- Trace/screenshot/video captured **only on failure**.
- Reporters: `list` + `html` + `junit` (CI) + `allure` (trends). View Allure
  with `npm run report:allure`. Details in [docs/06](docs/06-reporting.md).
- Tag tests (e.g. `@interactions`, `@mocking`, `@smoke`) and filter:
  `npx playwright test --grep @mocking`.

### 11. MCP — Model Context Protocol (`.mcp.json`, `src/mcp/`, `tests/mcp/`)

Two angles, both wired up:

- **MCP as a tool** — `@playwright/mcp` lets an AI host (Claude Code/Desktop,
  Cursor) drive a browser via the accessibility tree to **author and repair
  tests**. Registered in `.mcp.json`; run with `npm run mcp:playwright`.
- **MCP as a system-under-test** — `src/mcp/demo-server.mjs` is a real stdio MCP
  server; `src/mcp/mcp-client.ts` connects as a typed client and `tests/mcp/`
  asserts its tools, resources, and error contract (fast, fully local, no
  browser). This is the "API-testing layer, but for MCP".

Full write-ups: [docs/08](docs/08-mcp.md) and [docs/09](docs/09-testing-an-mcp-server.md).

## Useful commands

```bash
npx playwright test --grep @smoke        # only smoke-tagged tests
npx playwright test --debug              # step through with the inspector
npx playwright test --ui                 # interactive UI mode (great for learning)
npx playwright codegen saucedemo.com     # record actions to bootstrap a page object
npx playwright show-trace <trace.zip>    # inspect a failure trace
npm run typecheck && npm run lint        # what CI runs before the tests
```

## Extending the framework

1. **New page**: add a class in `src/pages/`, build it from `src/actions/` verbs, register it as a fixture in the relevant `*-fixtures.ts`, use it in tests.
2. **New reusable action**: add it to the right `src/actions/*.ts` module (wrap in `test.step`), export via `src/actions/index.ts`.
3. **New API resource**: add types in `src/types/`, a client extending `ApiClient` in `src/api/`, a fixture, then tests.
4. **New mock scenario**: drop a JSON body in `test-data/`, load it via `src/utils/data-manager.ts`, stub with `stubJson` (see `tests/mocking/`).
5. **New table**: add a repository in `src/db/`, extend `schema.sql`, add a fixture.
6. **New target system**: add its `baseURL` to `src/config/env.ts` and a project in `playwright.config.ts`.
