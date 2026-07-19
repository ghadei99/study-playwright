import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/**
 * FORM CONTROLS — checkboxes, native <select>, keyboard, and dynamic add/remove.
 * setChecked is idempotent (won't accidentally toggle a box that's already set).
 */
test.describe('Form controls', () => {
  test('checkboxes can be set to explicit states @interactions', async ({ formControlsPage }) => {
    await formControlsPage.openCheckboxes();

    await formControlsPage.setCheckbox(0, true);
    await formControlsPage.setCheckbox(1, false);

    await expect(formControlsPage.checkboxes.nth(0)).toBeChecked();
    await expect(formControlsPage.checkboxes.nth(1)).not.toBeChecked();
  });

  test('native dropdown selection by value @interactions', async ({ formControlsPage }) => {
    await formControlsPage.openDropdown();
    await formControlsPage.chooseDropdownValue('2');

    expect(await formControlsPage.selectedDropdownLabel()).toBe('Option 2');
  });

  test('key presses are reported by the app @interactions', async ({ formControlsPage }) => {
    await formControlsPage.openKeyPresses();

    // NOTE: we deliberately do NOT press Enter here — the input sits inside a
    // <form>, so Enter submits it and reloads the page (clearing #result). A
    // classic gotcha; we use a printable key that the app reports by name.
    await formControlsPage.pressKeyInTarget('A');
    // Web-first assertion auto-retries until the app updates #result.
    await expect(formControlsPage.keyResult).toHaveText('You entered: A');
  });

  test('add/remove elements updates the count @interactions', async ({ formControlsPage }) => {
    await formControlsPage.openAddRemove();

    await formControlsPage.addElements(3);
    await expect(formControlsPage.addedElements).toHaveCount(3);
  });
});
