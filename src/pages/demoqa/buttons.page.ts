import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { doubleClick, rightClick, click, getText } from '../../actions';

/**
 * demoqa /buttons — the cleanest demo of the three "click" variants:
 *  - Double Click Me  (fixed id #doubleClickBtn)
 *  - Right Click Me   (fixed id #rightClickBtn)
 *  - Click Me         (DYNAMIC id -> must be located by role/text, not id)
 *
 * The dynamic button is itself a lesson: never anchor on an id the app
 * regenerates; use an accessible name instead.
 */
export class ButtonsPage extends BasePage {
  readonly doubleClickBtn: Locator;
  readonly rightClickBtn: Locator;
  readonly dynamicClickBtn: Locator;
  readonly doubleClickMessage: Locator;
  readonly rightClickMessage: Locator;
  readonly dynamicClickMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.doubleClickBtn = page.locator('#doubleClickBtn');
    this.rightClickBtn = page.locator('#rightClickBtn');
    this.dynamicClickBtn = page.getByRole('button', { name: 'Click Me', exact: true });
    this.doubleClickMessage = page.locator('#doubleClickMessage');
    this.rightClickMessage = page.locator('#rightClickMessage');
    this.dynamicClickMessage = page.locator('#dynamicClickMessage');
  }

  async open(): Promise<void> {
    await this.goto('/buttons');
  }

  async performDoubleClick(): Promise<string> {
    await doubleClick(this.doubleClickBtn, 'Double Click Me');
    return getText(this.doubleClickMessage);
  }

  async performRightClick(): Promise<string> {
    await rightClick(this.rightClickBtn, 'Right Click Me');
    return getText(this.rightClickMessage);
  }

  async performDynamicClick(): Promise<string> {
    await click(this.dynamicClickBtn, 'Click Me (dynamic)');
    return getText(this.dynamicClickMessage);
  }
}
