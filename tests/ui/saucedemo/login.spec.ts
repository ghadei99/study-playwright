import { test, expect } from '../../../src/fixtures/test-fixtures';
import { env } from '../../../src/config/env';

/**
 * UI tests — Page Object Model in action.
 * Notice: no selectors here, no new LoginPage(page) boilerplate (fixtures
 * inject the page objects), and assertions use Playwright's web-first
 * auto-waiting expect().
 */
test.describe('Login', () => {
  test('valid user lands on the inventory page @smoke', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(env.UI_USERNAME, env.UI_PASSWORD);

    await expect(inventoryPage.pageTitle).toHaveText('Products');
    await expect(inventoryPage.raw).toHaveURL(/inventory\.html/);
  });

  test('wrong password shows an error message', async ({ loginPage }) => {
    await loginPage.login(env.UI_USERNAME, 'wrong-password');

    await expect(loginPage.errorMessage).toContainText(
      'Username and password do not match',
    );
  });

  test('locked out user is rejected', async ({ loginPage }) => {
    await loginPage.login('locked_out_user', env.UI_PASSWORD);

    await expect(loginPage.errorMessage).toContainText('locked out');
  });
});
