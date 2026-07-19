import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { click } from '../../actions';

/**
 * the-internet /dynamic_loading/1 — element is hidden then revealed after a
 * loading spinner. Demonstrates web-first auto-waiting: no sleeps needed.
 */
export class DynamicLoadingPage extends BasePage {
  readonly startButton: Locator;
  readonly loading: Locator;
  readonly finishText: Locator;

  constructor(page: Page) {
    super(page);
    this.startButton = page.locator('#start button');
    this.loading = page.locator('#loading');
    this.finishText = page.locator('#finish');
  }

  async open(): Promise<void> {
    await this.goto('/dynamic_loading/1');
  }

  async start(): Promise<void> {
    await click(this.startButton, 'Start');
  }
}
