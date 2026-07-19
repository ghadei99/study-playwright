import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { acceptDialog, dismissDialog, answerPrompt, getText } from '../../actions';

/** the-internet /javascript_alerts — alert / confirm / prompt. */
export class JsAlertsPage extends BasePage {
  readonly alertButton: Locator;
  readonly confirmButton: Locator;
  readonly promptButton: Locator;
  readonly result: Locator;

  constructor(page: Page) {
    super(page);
    this.alertButton = page.getByRole('button', { name: 'Click for JS Alert' });
    this.confirmButton = page.getByRole('button', { name: 'Click for JS Confirm' });
    this.promptButton = page.getByRole('button', { name: 'Click for JS Prompt' });
    this.result = page.locator('#result');
  }

  async open(): Promise<void> {
    await this.goto('/javascript_alerts');
  }

  async acceptAlert(): Promise<string> {
    return acceptDialog(this.page, () => this.alertButton.click(), 'JS Alert');
  }

  async dismissConfirm(): Promise<string> {
    return dismissDialog(this.page, () => this.confirmButton.click(), 'JS Confirm');
  }

  async answerPromptWith(answer: string): Promise<string> {
    return answerPrompt(this.page, answer, () => this.promptButton.click(), 'JS Prompt');
  }

  async resultText(): Promise<string> {
    return getText(this.result);
  }
}
