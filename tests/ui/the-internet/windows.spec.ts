import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/**
 * NEW TAB / WINDOW handling. The link opens a second tab; we capture it as a
 * context 'page' event and assert against the NEW page, then close it.
 */
test.describe('Multiple windows', () => {
  test('clicking the link opens a new tab with its own content @interactions', async ({ windowsPage }) => {
    await windowsPage.open();

    const newTab = await windowsPage.openNewWindow();
    await expect(newTab.locator('.example h3')).toHaveText('New Window');

    await newTab.close(); // always clean up extra tabs
  });
});
