import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { acceptDialog } from '../../actions';

/** the-internet /context_menu — right-clicking the hotspot fires a JS alert. */
export class ContextMenuPage extends BasePage {
  readonly hotSpot: Locator;

  constructor(page: Page) {
    super(page);
    this.hotSpot = page.locator('#hot-spot');
  }

  async open(): Promise<void> {
    await this.goto('/context_menu');
  }

  /** Right-click the box; the resulting alert message is returned. */
  async rightClickHotspot(): Promise<string> {
    return acceptDialog(this.page, () => this.hotSpot.click({ button: 'right' }), 'context-menu alert');
  }
}
