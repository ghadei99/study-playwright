import { BrowserContext, Page, test } from '@playwright/test';

/**
 * ============================================================================
 * WINDOW / TAB / CROSS-ORIGIN ACTIONS.
 * ============================================================================
 *
 * NEW TABS: when a link opens a new tab (target=_blank), Playwright does NOT
 * auto-focus it. You capture it as a 'page' event on the BrowserContext.
 * The classic pattern is to start waiting for the event BEFORE the click, then
 * await both — otherwise you can race and miss the popup.
 *
 * CROSS-ORIGIN: this is where Playwright shines vs older tools. Selenium/Cypress
 * historically struggled to drive two different origins in one test. Playwright
 * treats origins transparently — page.goto() to a different domain, or a popup
 * to another origin, "just works" because it drives the browser via CDP rather
 * than living inside the page's JS sandbox. The helpers below make that explicit.
 */

/**
 * Perform an action that opens a new tab and return the new Page.
 * @param context  The BrowserContext (test fixture `context`).
 * @param trigger  The click/action that spawns the popup.
 */
export async function openNewTab(
  context: BrowserContext,
  trigger: () => Promise<void>,
  label = 'link',
): Promise<Page> {
  return test.step(`Open new tab via ${label}`, async () => {
    const [newPage] = await Promise.all([context.waitForEvent('page'), trigger()]);
    await newPage.waitForLoadState('domcontentloaded');
    return newPage;
  });
}

/** Bring an existing tab to the front (focus it). */
export async function switchToTab(page: Page, label = 'tab'): Promise<void> {
  await test.step(`Switch to ${label}`, async () => {
    await page.bringToFront();
  });
}

/**
 * Navigate the SAME page to a different origin. Demonstrates that cross-origin
 * navigation is a non-event in Playwright — no special config needed.
 */
export async function navigateCrossOrigin(page: Page, url: string): Promise<void> {
  await test.step(`Navigate cross-origin to ${new URL(url).origin}`, async () => {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
  });
}

/** Read the origin of a page — used to assert we really did cross origins. */
export function originOf(page: Page): string {
  return new URL(page.url()).origin;
}
