import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/**
 * DYNAMIC CONTENT / WAITING — the "Hello World!" text appears only after a
 * spinner. The RIGHT way is a web-first assertion that auto-retries until the
 * element is visible. There is deliberately NO waitForTimeout anywhere.
 */
test.describe('Dynamic loading', () => {
  test('waits for the finish text to appear after the spinner @interactions', async ({ dynamicLoadingPage }) => {
    await dynamicLoadingPage.open();
    await dynamicLoadingPage.start();

    // toBeVisible auto-waits: no manual sleep, no flaky fixed delay.
    await expect(dynamicLoadingPage.finishText).toBeVisible();
    await expect(dynamicLoadingPage.finishText).toHaveText('Hello World!');
    await expect(dynamicLoadingPage.loading).toBeHidden();
  });
});
