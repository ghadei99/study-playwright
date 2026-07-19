import { test, expect } from '@playwright/test';
import { navigateCrossOrigin, originOf, openNewTab } from '../../src/actions';
import { env } from '../../src/config/env';

/**
 * ============================================================================
 * CROSS-ORIGIN — driving two DIFFERENT origins in a single test.
 * ============================================================================
 * the-internet.herokuapp.com and demoqa.com are separate origins. Playwright
 * drives the browser over CDP (not from inside the page's JS sandbox), so
 * moving between origins "just works" — no special config, unlike the historic
 * pain of cross-origin in Cypress/Selenium. This test proves the origin really
 * changes and that we can interact on both sides.
 *
 * This spec uses the RAW Playwright test (not our fixtures) and absolute URLs,
 * because it deliberately isn't tied to any single project's baseURL.
 */
test.describe('Cross-origin navigation', () => {
  test('same page navigates from the-internet to demoqa @e2e', async ({ page }) => {
    await page.goto(`${env.INTERNET_BASE_URL}/`);
    const firstOrigin = originOf(page);
    expect(firstOrigin).toBe(new URL(env.INTERNET_BASE_URL).origin);
    await expect(page.locator('h1.heading')).toContainText('Welcome to the-internet');

    await navigateCrossOrigin(page, `${env.DEMOQA_BASE_URL}/books`);
    const secondOrigin = originOf(page);
    expect(secondOrigin).toBe(new URL(env.DEMOQA_BASE_URL).origin);
    expect(secondOrigin).not.toBe(firstOrigin);
  });

  test('a target=_blank link is captured as a new tab @e2e', async ({ context, page }) => {
    await page.goto(`${env.INTERNET_BASE_URL}/windows`);

    const newTab = await openNewTab(context, () =>
      page.getByRole('link', { name: 'Click Here' }).click(),
    );
    await expect(newTab.locator('.example h3')).toHaveText('New Window');
    // Original tab is still ours to use — Playwright never lost track of it.
    expect(originOf(page)).toBe(new URL(env.INTERNET_BASE_URL).origin);

    await newTab.close();
  });
});
