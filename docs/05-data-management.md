# 5. Test-Data Management

Two complementary strategies. Choosing the right one per test is an architecture
decision, not a detail.

## Strategy 1 — Generated data (faker)

`src/utils/data-generator.ts`. Use when **the values don't matter, only that
they're valid and unique**.

```ts
const booking = buildBooking({ firstname: 'E2E' }); // rest is realistic + random
```

- Builder returns valid defaults and accepts overrides, so a test states only
  the fields it cares about.
- Unique per run (`uniqueEmail`, random names) → **parallel-safe**. Two workers
  creating "a booking" never collide.
- Ideal for create/CRUD flows where the test cleans up after itself.

## Strategy 2 — Curated data (JSON)

`test-data/*.json`, loaded by `src/utils/data-manager.ts`. Use when **specific,
reviewable scenarios matter**.

- Stored as JSON so non-coders can review/edit scenarios.
- `loadJson<T>()` is typed and cached (read once, reuse).
- The same file can seed a mock **and** assert the rendered result, so expected
  and injected data never drift. (`books.mock.json` does exactly this in the
  mocking suite.)

## Data-driven testing

`tests/ui/saucedemo/login-data-driven.spec.ts` generates one test per row of
`test-data/login-scenarios.json`:

```ts
for (const scenario of testData.loginScenarios()) {
  test(`login: ${scenario.name}`, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(scenario.username, scenario.password);
    if (scenario.expectSuccess) {
      await expect(inventoryPage.pageTitle).toHaveText('Products');
    } else {
      await expect(loginPage.errorMessage).toContainText(scenario.expectedError ?? '');
    }
  });
}
```

Key point: call `test()` **inside the loop**, not a loop inside one `test()`.
Each scenario becomes its own test — own title, own retry, own report entry,
own failure isolation. Add a case by editing JSON; no new code.

## Where should data live?

| Data | Home | Why |
|------|------|-----|
| Random-but-valid inputs | `data-generator.ts` | unique, parallel-safe |
| Named scenarios / expected values | `test-data/*.json` | reviewable, data-driven |
| Mock API bodies | `test-data/*.json` | doubles as the assertion source |
| URLs, credentials, flags | `.env` via `src/config/env.ts` | secret, environment-specific |
| Golden/snapshot files | `test-data/` or PW snapshots | version-controlled baselines |

## Anti-patterns to avoid

- **Hardcoding data inside tests** — scatters magic values, blocks reuse.
- **Shared mutable fixtures across tests** — order-dependence and flakiness.
  Each test should arrange (and clean up) its own state.
- **Reusing one "well-known" record** — parallel workers stomp on each other;
  generate unique data instead.
