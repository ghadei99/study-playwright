import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import { BookingApi } from '../api/booking.api';
import { DbClient } from '../db/db-client';
import { UserRepository } from '../db/user.repository';
import { env } from '../config/env';

/**
 * Custom fixtures — THE core pattern of a modern Playwright framework.
 *
 * Instead of instantiating page objects / clients inside every test
 * (const login = new LoginPage(page)), fixtures inject them ready-made:
 *
 *   test('...', async ({ loginPage, bookingApi }) => { ... })
 *
 * Benefits: no setup boilerplate, automatic teardown, lazy creation (a fixture
 * only initialises if the test actually asks for it).
 */
type Fixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  /** Pre-authenticated app state: logs in before the test body runs. */
  loggedIn: void;
  bookingApi: BookingApi;
  db: DbClient;
  users: UserRepository;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  loggedIn: async ({ loginPage }, use) => {
    await loginPage.login(env.UI_USERNAME, env.UI_PASSWORD);
    await use();
  },

  bookingApi: async ({ request }, use) => {
    await use(new BookingApi(request));
  },

  // eslint-disable-next-line no-empty-pattern -- Playwright fixture with no dependencies
  db: async ({}, use) => {
    const client = new DbClient();
    client.connect();
    await use(client);
    await client.close(); // teardown runs even if the test fails
  },

  users: async ({ db }, use) => {
    await use(new UserRepository(db));
  },
});

export { expect } from '@playwright/test';
