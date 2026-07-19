import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/**
 * CLICK VARIANTS on DemoQA: double-click, right-click, and a dynamic-id button
 * (located by accessible name, never by its regenerated id).
 *
 * DemoQA carries ads and can be slow, so we give the project a little slack and
 * ignore ad-network noise. This is realistic: real apps have third-party junk.
 */
test.describe('Click variants', () => {
  test('double, right, and dynamic clicks each show their message @demoqa', async ({ buttonsPage }) => {
    await buttonsPage.open();

    expect(await buttonsPage.performDoubleClick()).toBe('You have done a double click');
    expect(await buttonsPage.performRightClick()).toBe('You have done a right click');
    expect(await buttonsPage.performDynamicClick()).toBe('You have done a dynamic click');
  });
});
