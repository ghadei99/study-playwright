import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { html5DragAndDrop, getText } from '../../actions';

/**
 * the-internet /drag_and_drop — the canonical HTML5 drag-and-drop trap.
 * dragTo() does NOT work here; we use the synthesized-events helper.
 */
export class DragAndDropPage extends BasePage {
  readonly columnA: Locator;
  readonly columnB: Locator;

  constructor(page: Page) {
    super(page);
    this.columnA = page.locator('#column-a');
    this.columnB = page.locator('#column-b');
  }

  async open(): Promise<void> {
    await this.goto('/drag_and_drop');
  }

  async swapColumns(): Promise<void> {
    await html5DragAndDrop(this.page, '#column-a', '#column-b', 'Column A onto Column B');
  }

  async headers(): Promise<{ a: string; b: string }> {
    return { a: await getText(this.columnA), b: await getText(this.columnB) };
  }
}
