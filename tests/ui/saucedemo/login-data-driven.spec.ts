import { test, expect } from '../../../src/fixtures/test-fixtures';
import { testData } from '../../../src/utils/data-manager';

/**
 * DATA-DRIVEN TESTING — one test body, many rows from JSON
 * (test-data/login-scenarios.json). Generating tests in a loop keeps coverage
 * and code decoupled: add a scenario by editing JSON, not by writing a test.
 *
 * Each scenario becomes its OWN test (its own title, retries, report entry),
 * which is why we call test() inside the loop rather than looping inside test().
 */
for (const scenario of testData.loginScenarios()) {
  test(`login: ${scenario.name} @data-driven`, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(scenario.username, scenario.password);

    if (scenario.expectSuccess) {
      await expect(inventoryPage.pageTitle).toHaveText('Products');
    } else {
      await expect(loginPage.errorMessage).toContainText(scenario.expectedError ?? '');
    }
  });
}
