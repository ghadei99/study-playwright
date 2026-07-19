import { test, expect } from '../../../src/fixtures/test-fixtures';

/**
 * Demonstrates the `loggedIn` fixture: including it in the destructured
 * arguments makes the test start already authenticated — no login steps
 * repeated in every test.
 */
test.describe('Inventory', () => {
  test('adding an item updates the cart badge', async ({ loggedIn, inventoryPage }) => {
    void loggedIn;
    await inventoryPage.addItemToCart('Sauce Labs Backpack');

    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('sorting by price low-to-high orders items correctly', async ({ loggedIn, inventoryPage }) => {
    void loggedIn;
    await inventoryPage.sortBy('lohi');

    const prices = await inventoryPage.itemPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('all six products are displayed', async ({ loggedIn, inventoryPage }) => {
    void loggedIn;
    await expect(inventoryPage.inventoryItems).toHaveCount(6);
  });
});
