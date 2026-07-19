# 4. Windows, Tabs & Cross-Origin

Helpers in `src/actions/window-actions.ts`; tests in
`tests/e2e/cross-origin.spec.ts` and `tests/ui/the-internet/windows.spec.ts`.

## New tabs (target=_blank)

When a link opens a new tab, Playwright does **not** auto-focus it. You capture
it as a `page` event on the `BrowserContext`. The classic pattern starts
waiting for the event **before** the click, then awaits both — otherwise you can
race and miss the popup:

```ts
const [newPage] = await Promise.all([
  context.waitForEvent('page'),
  triggerThatOpensTab(),
]);
await newPage.waitForLoadState('domcontentloaded');
```

That's exactly what `openNewTab` does. The original page stays fully usable —
Playwright never loses track of it, so you can assert on both tabs and then
`newPage.close()`.

## Cross-origin — where Playwright shines

`the-internet.herokuapp.com` and `demoqa.com` are **different origins**. In
`tests/e2e/cross-origin.spec.ts` a single test:

1. loads the-internet, asserts the origin,
2. navigates the same page to demoqa, asserts the origin **changed**,
3. interacts on both sides.

```ts
await page.goto(`${INTERNET_BASE_URL}/`);
expect(originOf(page)).toBe(new URL(INTERNET_BASE_URL).origin);

await navigateCrossOrigin(page, `${DEMOQA_BASE_URL}/books`);
expect(originOf(page)).toBe(new URL(DEMOQA_BASE_URL).origin);
```

### Why this is a non-event in Playwright

Playwright drives the browser **out-of-process over CDP**, not from inside the
page's JavaScript sandbox. So moving between origins — via navigation or a
cross-origin popup — needs no special config.

Contrast:
- **Selenium**: cross-origin generally works but multi-tab/-window handling is
  manual `driver.getWindowHandles()` bookkeeping and brittle.
- **Cypress**: historically *couldn't* visit two different origins in one test;
  it added `cy.origin()` specifically to work around running inside the app's
  page context. Playwright never had that limitation.

For a trainee, the takeaway: **"different link / different domain" is not a
special mode in Playwright.** Just navigate, and assert the origin to prove it.

## Practical guidance

- Assert the **origin** (`new URL(page.url()).origin`), not the full URL, when
  you only care that you crossed domains — it's stable against query strings and
  paths.
- Always `close()` extra tabs you open so parallel tests don't leak pages.
- If a popup itself goes to another origin, the same `context.waitForEvent
  ('page')` capture works unchanged.
