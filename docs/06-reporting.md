# 6. Reporting & Observability

Configured in `playwright.config.ts` under `reporter` and `use`.

## Reporters (we run four)

| Reporter | Output | Use |
|----------|--------|-----|
| `list` | console | live feedback while running |
| `html` | `playwright-report/` | rich local debugging (`npm run report`) |
| `junit` | `results/junit.xml` | CI dashboards (Jenkins, Azure, GitLab) |
| `allure-playwright` | `allure-results/` | historical trends, flakiness, categorisation |

```bash
npm run report          # open the Playwright HTML report
npm run report:allure   # build & serve the Allure report (needs allure CLI)
```

Allure only *writes* results during the run; view with `npx allure serve
allure-results`. In CI you publish the generated site as an artifact.

## `test.step` — readable, nested reports

Every action helper wraps its work in `test.step()` (see
`src/actions/element-actions.ts`). Instead of a flat wall of Playwright calls,
the report shows a labelled tree:

```
▸ Fill username with "standard_user"
▸ Fill password with "secret_sauce"
▸ Click Login
```

When a test fails, you see **which business step** failed, not just a line
number. This is the cheapest, highest-value reporting upgrade you can make —
and it costs nothing because it's baked into the reusable actions.

You can also group at the test level:
```ts
await test.step('Arrange: create booking via API', async () => { ... });
await test.step('Act: drive the UI', async () => { ... });
```

## Failure artifacts (only on failure)

```ts
use: {
  trace: 'retain-on-failure',
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
}
```

- **Trace** is the killer feature: a time-travel DOM snapshot + network +
  console for every step. Open with `npx playwright show-trace <trace.zip>`.
- Capturing only on failure keeps green runs fast while keeping red runs fully
  debuggable — the right default for CI.

## Attaching custom evidence

Beyond the built-ins you can attach anything to a test/step:
```ts
await test.info().attach('api-response', {
  body: JSON.stringify(payload, null, 2),
  contentType: 'application/json',
});
```
Attach request/response bodies, generated data, or a computed diff so a failing
report is self-contained and a reviewer needn't rerun anything.

## Logging

`src/utils/logger.ts` is a minimal structured logger (timestamp + level +
context object). Tests and clients log through it, never `console.log`. In a
larger framework you'd swap the body for pino/winston; the **interface** is what
matters so call sites don't change.

## What "good reporting" means for an architect

1. **Triage in seconds**: failure → which step → trace, without local repro.
2. **Trends over time**: Allure history surfaces flaky tests and slow suites.
3. **CI-native**: JUnit feeds the pipeline's own pass/fail gates.
4. **Self-contained failures**: attachments mean no "works on my machine" loop.
