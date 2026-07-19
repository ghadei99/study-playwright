import { test, expect } from '../../src/fixtures/test-fixtures';
import { BookingApi } from '../../src/api/booking.api';
import { buildBooking } from '../../src/utils/data-generator';
import { env } from '../../src/config/env';

/**
 * Hybrid E2E example — mixing layers in one test is where a unified
 * Playwright framework really pays off:
 *
 *  - Use the API to create test data (fast, reliable) instead of the UI.
 *  - Use the UI only for the behaviour actually under test.
 *  - (With DB_ENABLED you could additionally assert persistence in Postgres.)
 *
 * Note: this test drives two different systems (SauceDemo UI + Restful Booker
 * API) purely to demonstrate the mechanics; in a real project both layers
 * would belong to the same application.
 */
test('API sets up data while UI drives the user journey', async ({ page, playwright, loginPage, inventoryPage }) => {
  // --- API layer: create a booking via a dedicated request context ---
  const apiContext = await playwright.request.newContext({ baseURL: env.API_BASE_URL });
  const bookingApi = new BookingApi(apiContext);

  const booking = buildBooking({ firstname: 'E2E', lastname: 'Journey' });
  const created = await bookingApi.createBooking(booking);
  expect(created.bookingid).toBeGreaterThan(0);

  // --- UI layer: user logs in and adds a product to the cart ---
  await loginPage.login(env.UI_USERNAME, env.UI_PASSWORD);
  await inventoryPage.addItemToCart('Sauce Labs Bike Light');
  await expect(inventoryPage.cartBadge).toHaveText('1');

  // --- API layer again: verify the earlier data round-trips ---
  const fetched = await bookingApi.getBooking(created.bookingid);
  expect(fetched.firstname).toBe('E2E');

  // Teardown: remove the booking so repeated runs don't accumulate data
  const token = await bookingApi.createToken();
  await bookingApi.deleteBooking(created.bookingid, token);
  await apiContext.dispose();

  void page;
});
