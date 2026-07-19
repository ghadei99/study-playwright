# 3. Network Mocking & Interception

Helpers in `src/actions/network-actions.ts`. All techniques are demonstrated in
`tests/mocking/bookstore-mock.spec.ts` against the DemoQA Bookstore, whose
`/books` page renders whatever `GET /BookStore/v1/Books` returns.

## Why interception is powerful

Playwright intercepts at the **browser network layer** (`page.route`), so it can
mock ANY request the page makes — `fetch`, `XHR`, images, scripts — regardless
of the app's framework. That's more powerful than app-level mocks and requires
no cooperation from the frontend code.

## Why mock at all?

| Reason | Example in this repo |
|--------|----------------------|
| **Speed & stability** — stop depending on a flaky third-party backend | STUB test runs without the real API |
| **Edge cases** — force states you can't produce for real | 500 error, empty list |
| **Isolation** — test the frontend's rendering independent of the API | all stub tests |
| **Contract** — assert the frontend sends the *right* request | SPY test |
| **Resilience** — prove the UI survives failure | ERROR / OFFLINE tests |

## The one rule of a route handler

Each handler must do **exactly one** of:
- `route.fulfill(...)` — return a fake response (STUB)
- `route.continue(...)` — let it go, optionally modified
- `route.abort()` — kill it (OFFLINE)

The **first matching** handler wins, so register specific patterns before broad
ones. And **arm the route before navigation** so the page's first call is
intercepted.

## The techniques (each is a helper + a test)

### STUB — replace the response
```ts
await stubJson(page, /\/BookStore\/v1\/Books/, mockBooksJson);
await booksPage.open();
// UI now shows OUR books — ones that don't exist on the real site.
```
Proof the mock is in effect: the mocked titles (`test-data/books.mock.json`)
don't exist on demoqa.

### FORCE STATUS — inject an error
```ts
await forceStatus(page, BOOKS_API, 500);
// Assert the page degrades gracefully (no crash, empty list).
```

### MODIFY — pass the real response through, then tamper
```ts
await modifyResponse(page, BOOKS_API, json => ({
  books: [injectedBook, ...json.books],
}));
```
`route.fetch()` gets the real response; we edit it before the app sees it. Great
for "what if the API returned one more/edge item" without a full stub.

### ABORT / BLOCK — simulate offline or strip noise
```ts
await blockRequests(page, BOOKS_API);          // network failure
await blockRequests(page, /googlesyndication|doubleclick/); // kill ads for speed
```

### DELAY — simulate a slow network
```ts
await delayRequests(page, BOOKS_API, 3000);    // test spinners/timeouts
```

### SPY — assert the contract without changing anything
```ts
const requests = spyOnRequests(page, 'BookStore/v1/Books');
await booksPage.open();
expect(requests[0]?.method()).toBe('GET');
```
Use this to verify the frontend sends the correct method/headers/body — a
consumer-side contract check.

### WAIT FOR a response
```ts
const data = await waitForJson(page, BOOKS_API, () => booksPage.open());
```
The clean way to synchronise on an XHR/fetch instead of sleeping.

## Mock data lives with the framework

`test-data/books.mock.json` is loaded by `src/utils/data-manager.ts`. The same
file could seed the mock **and** drive the assertion, so the expected result and
the injected data never drift apart. See [note 5](05-data-management.md).

## HAR record/replay (the next step)

For large or many endpoints, record real traffic once and replay it:
```ts
// record:  await context.routeFromHAR('books.har', { update: true });
// replay:  await context.routeFromHAR('books.har');
```
This turns a whole session into a fixture — useful for locking a complex backend
to a known state. Not wired into a test here, but it's the natural scale-up of
the per-route stubbing above.
