# 7. Best Practices & Anti-Patterns

The habits that separate a suite that scales from one that rots.

## Locator strategy (in order of preference)

1. **Role/accessible name** — `getByRole('button', { name: 'Login' })`. Closest
   to how a user perceives the UI; resilient and encourages accessibility.
2. **Test ids** — `getByTestId(...)` / `[data-test="..."]`. Stable contract
   between dev and QA. SauceDemo ships `data-test`; we use it there.
3. **Stable attributes** — a meaningful `href`, `name`, `aria-*`. We anchor
   DemoQA book links on `a[href*="books?search="]`.
4. **CSS/XPath by structure** — last resort. `div > span:nth-child(3)` breaks
   the moment markup shifts.

**Never anchor on a value the app regenerates** (dynamic ids, hashed classes).
DemoQA's dynamic "Click Me" button is located by name for this reason.

## Waiting — web-first, never sleep

- **Do**: `await expect(locator).toBeVisible()` / `.toHaveText()` /
  `.toHaveCount()` — they auto-retry until true or timeout.
- **Do**: `page.waitForResponse(url)` to synchronise on a network call.
- **Don't**: `page.waitForTimeout(3000)`. A fixed sleep is either too short
  (flaky) or too slow (wasteful), and it's both on different machines.

`tests/ui/the-internet/dynamic-loading.spec.ts` waits out a real async spinner
with **zero** sleeps.

## Assertions belong in tests, actions belong in helpers

A page object returns data or exposes a locator. The test asserts. This lets one
page object serve many tests with different expectations, and keeps "what is
correct" visible in the test file where reviewers look.

## Test independence & isolation

- Each test **arranges its own state** and **cleans up** (`afterEach` delete,
  or API teardown as in the booking tests).
- No ordering assumptions — Playwright runs tests in parallel across workers.
- Generate **unique** data so parallel workers don't collide.
- Use the API (fast, reliable) to set up state; use the UI only for what's
  actually under test. See `tests/e2e/ui-api-combined.spec.ts`.

## Flakiness & retries — a considered policy

Retries are a **smoother for infrastructure flakiness, not a fix for a flaky
test.** A test that only passes on retry against your own app is hiding a real
race — fix the race.

This repo targets **public, shared, free-tier demo sites** that genuinely slow
under load, so `playwright.config.ts` caps workers and allows one local retry
(two in CI). Against your own app on dedicated infra you'd raise workers and run
**0 local retries**, letting flakes surface loudly. Know *why* each retry exists.

When a test does flake, triage with the **trace**, don't just bump the retry
count. Common real causes: fixed sleeps, non-unique data, asserting before a
network call resolves, animations, and time zones.

## `forbidOnly` in CI

`forbidOnly: !!process.env.CI` fails the build if a stray `test.only` is
committed — otherwise one `.only` silently skips the entire suite in CI.

## Typing discipline

`tsconfig.json` runs `strict` **plus `noUncheckedIndexedAccess`**, so
`array[i]` is `T | undefined` and you must handle the gap. It's stricter than
most tutorials and catches real "undefined row/cell" bugs at compile time.

## Quality gates before tests run

CI runs `npm run lint` and `npm run typecheck` **before** the suite (see
`.github/workflows/ci.yml`). A type error or lint violation should never reach
the (slow, browser-driven) test phase.

## A checklist for reviewing a new test

- [ ] No `waitForTimeout` / arbitrary sleeps.
- [ ] Locators use role/test-id, not structural CSS or dynamic ids.
- [ ] Assertions are web-first (`expect(locator)...`), in the test not the page object.
- [ ] Data is generated-unique or curated JSON, not hardcoded magic values.
- [ ] The test creates and cleans up its own state; no cross-test dependence.
- [ ] Steps read like business intent (thanks to `test.step` in the helpers).
- [ ] It passes **without** a retry against a stable target.
