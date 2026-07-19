import { test, expect } from '../../../src/fixtures/interaction-fixtures';

/**
 * NATIVE DIALOGS — alert / confirm / prompt. The handler is armed before the
 * click inside the helper, avoiding the classic "clicked too early" race.
 */
test.describe('JavaScript dialogs', () => {
  test('accepting an alert updates the result @interactions', async ({ jsAlertsPage }) => {
    await jsAlertsPage.open();

    const message = await jsAlertsPage.acceptAlert();
    expect(message).toBe('I am a JS Alert');
    expect(await jsAlertsPage.resultText()).toBe('You successfully clicked an alert');
  });

  test('dismissing a confirm is reflected in the result @interactions', async ({ jsAlertsPage }) => {
    await jsAlertsPage.open();

    await jsAlertsPage.dismissConfirm();
    expect(await jsAlertsPage.resultText()).toBe('You clicked: Cancel');
  });

  test('answering a prompt echoes the typed value @interactions', async ({ jsAlertsPage }) => {
    await jsAlertsPage.open();

    await jsAlertsPage.answerPromptWith('Automation Architect');
    expect(await jsAlertsPage.resultText()).toBe('You entered: Automation Architect');
  });
});
