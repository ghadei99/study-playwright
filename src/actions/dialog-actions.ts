import { Page, test } from '@playwright/test';

/**
 * ============================================================================
 * DIALOG ACTIONS — native JS alert() / confirm() / prompt().
 * ============================================================================
 *
 * THE #1 GOTCHA: you must register the dialog handler BEFORE the action that
 * triggers it. Playwright auto-dismisses dialogs by default, so if you click
 * first and attach the listener after, you've already missed it.
 *
 * Because of that timing, these helpers take a callback that performs the
 * triggering action *inside* the same step, guaranteeing the handler is armed
 * first. They also return the dialog's message so tests can assert on it.
 */

/** Accept the next dialog (OK on alert/confirm). Returns its message. */
export async function acceptDialog(page: Page, trigger: () => Promise<void>, label = 'dialog'): Promise<string> {
  return test.step(`Accept ${label}`, async () => {
    let message = '';
    page.once('dialog', async (dialog) => {
      message = dialog.message();
      await dialog.accept();
    });
    await trigger();
    return message;
  });
}

/** Dismiss the next dialog (Cancel on confirm). Returns its message. */
export async function dismissDialog(page: Page, trigger: () => Promise<void>, label = 'dialog'): Promise<string> {
  return test.step(`Dismiss ${label}`, async () => {
    let message = '';
    page.once('dialog', async (dialog) => {
      message = dialog.message();
      await dialog.dismiss();
    });
    await trigger();
    return message;
  });
}

/** Answer a prompt() with text, then accept. Returns the prompt message. */
export async function answerPrompt(
  page: Page,
  answer: string,
  trigger: () => Promise<void>,
  label = 'prompt',
): Promise<string> {
  return test.step(`Answer ${label} with "${answer}"`, async () => {
    let message = '';
    page.once('dialog', async (dialog) => {
      message = dialog.message();
      await dialog.accept(answer);
    });
    await trigger();
    return message;
  });
}
