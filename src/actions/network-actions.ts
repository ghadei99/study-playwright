import { Page, Request, Route, test } from '@playwright/test';

/**
 * ============================================================================
 * NETWORK ACTIONS — mocking, stubbing, modifying, aborting & spying.
 * ============================================================================
 *
 * Playwright intercepts at the BROWSER network layer (page.route), so it can
 * mock ANY request the page makes — XHR, fetch, images, scripts — regardless
 * of the framework the app uses. This is far more powerful than app-level mocks.
 *
 * WHY MOCK?
 *  - SPEED & STABILITY: stop depending on a flaky third-party backend.
 *  - EDGE CASES: force a 500, an empty list, a slow response, malformed JSON —
 *    states that are hard or impossible to produce for real.
 *  - ISOLATION: test the FRONTEND's rendering/handling independent of the API.
 *  - CONTRACT: assert the frontend sends the RIGHT request (spying).
 *
 * A route handler must do exactly ONE of: fulfill (fake response), continue
 * (let it go, optionally modified), or abort (kill it). First matching handler
 * wins; register specific patterns before broad ones.
 */

/** STUB: replace the response for URLs matching `urlPattern` with fixed JSON. */
export async function stubJson(
  page: Page,
  urlPattern: string | RegExp,
  body: unknown,
  status = 200,
): Promise<void> {
  await test.step(`Stub ${urlPattern} -> ${status}`, async () => {
    await page.route(urlPattern, async (route: Route) => {
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: typeof body === 'string' ? body : JSON.stringify(body),
      });
    });
  });
}

/** ERROR INJECTION: force a status code + optional body (e.g. 500, 404). */
export async function forceStatus(
  page: Page,
  urlPattern: string | RegExp,
  status: number,
  body: unknown = { error: 'mocked failure' },
): Promise<void> {
  await stubJson(page, urlPattern, body, status);
}

/**
 * MODIFY REAL RESPONSE: let the request hit the server, then tamper with the
 * response before the app sees it. Great for "what if the API returned an
 * extra/edge field" without a full stub.
 */
export async function modifyResponse(
  page: Page,
  urlPattern: string | RegExp,
  transform: (json: unknown) => unknown,
): Promise<void> {
  await test.step(`Modify response of ${urlPattern}`, async () => {
    await page.route(urlPattern, async (route: Route) => {
      const response = await route.fetch();
      const json = await response.json();
      await route.fulfill({ response, json: transform(json) });
    });
  });
}

/**
 * ABORT / BLOCK: kill matching requests. Common uses: block images/analytics
 * for speed, or simulate the API being unreachable (network failure).
 */
export async function blockRequests(page: Page, urlPattern: string | RegExp): Promise<void> {
  await test.step(`Block requests to ${urlPattern}`, async () => {
    await page.route(urlPattern, (route) => route.abort());
  });
}

/**
 * DELAY: simulate a slow network to test spinners/timeouts. Continues the real
 * request after waiting.
 */
export async function delayRequests(page: Page, urlPattern: string | RegExp, ms: number): Promise<void> {
  await test.step(`Delay ${urlPattern} by ${ms}ms`, async () => {
    await page.route(urlPattern, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      await route.continue();
    });
  });
}

/**
 * SPY / CONTRACT: capture requests matching a pattern WITHOUT changing them.
 * Returns a live array you assert on later (e.g. "the app sent isbn=X").
 */
export function spyOnRequests(page: Page, urlPattern: string | RegExp): Request[] {
  const captured: Request[] = [];
  const matches = (url: string) =>
    typeof urlPattern === 'string' ? url.includes(urlPattern) : urlPattern.test(url);
  page.on('request', (request) => {
    if (matches(request.url())) captured.push(request);
  });
  return captured;
}

/**
 * WAIT for a specific response and return its parsed JSON — the clean way to
 * synchronise on an XHR/fetch instead of sleeping.
 */
export async function waitForJson<T>(page: Page, urlPattern: string | RegExp, trigger: () => Promise<void>): Promise<T> {
  const [response] = await Promise.all([page.waitForResponse(urlPattern), trigger()]);
  return (await response.json()) as T;
}
