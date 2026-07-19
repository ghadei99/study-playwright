import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { openNewTab } from '../../actions';

/** the-internet /windows — "Click Here" opens a new browser tab. */
export class WindowsPage extends BasePage {
  readonly clickHere: Locator;

  constructor(page: Page) {
    super(page);
    this.clickHere = page.getByRole('link', { name: 'Click Here' });
  }

  async open(): Promise<void> {
    await this.goto('/windows');
  }

  /** Returns the newly opened Page so the test can assert against it. */
  async openNewWindow(): Promise<Page> {
    return openNewTab(this.page.context(), () => this.clickHere.click(), '"Click Here"');
  }
}
