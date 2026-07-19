import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';
import { setChecked, selectOption, click } from '../../actions';

/**
 * Aggregates a few simple the-internet pages that share the "form control"
 * theme: checkboxes, native dropdown, key presses, and add/remove elements.
 * Each has its own open* method because they're different URLs.
 */
export class FormControlsPage extends BasePage {
  // /checkboxes
  readonly checkboxes: Locator;
  // /dropdown
  readonly dropdown: Locator;
  // /key_presses
  readonly keyTarget: Locator;
  readonly keyResult: Locator;
  // /add_remove_elements
  readonly addButton: Locator;
  readonly addedElements: Locator;

  constructor(page: Page) {
    super(page);
    this.checkboxes = page.locator('#checkboxes input[type="checkbox"]');
    this.dropdown = page.locator('#dropdown');
    this.keyTarget = page.locator('#target');
    this.keyResult = page.locator('#result');
    this.addButton = page.getByRole('button', { name: 'Add Element' });
    this.addedElements = page.locator('.added-manually');
  }

  // --- checkboxes ---
  async openCheckboxes(): Promise<void> {
    await this.goto('/checkboxes');
  }
  async setCheckbox(index: number, checked: boolean): Promise<void> {
    await setChecked(this.checkboxes.nth(index), checked, `checkbox ${index}`);
  }

  // --- dropdown ---
  async openDropdown(): Promise<void> {
    await this.goto('/dropdown');
  }
  async chooseDropdownValue(value: string): Promise<void> {
    await selectOption(this.dropdown, { value }, 'dropdown');
  }
  async selectedDropdownLabel(): Promise<string> {
    return this.dropdown.locator('option:checked').innerText();
  }

  // --- key presses ---
  async openKeyPresses(): Promise<void> {
    await this.goto('/key_presses');
  }
  async pressKeyInTarget(key: string): Promise<void> {
    // The page binds $(document).keydown, so we focus the field then send the
    // key at the PAGE level. Two teaching notes:
    //  1. The input is inside a <form>; pressing Enter SUBMITS it and reloads
    //     the page, wiping the result — a very common real-world trap.
    //  2. The app maps event.which -> a key name; some keys (e.g. Arrows)
    //     resolve to an empty name under synthetic events, a nice illustration
    //     that synthetic key events aren't always identical to physical ones.
    await this.keyTarget.click();
    await this.page.keyboard.press(key);
  }

  // --- add/remove elements ---
  async openAddRemove(): Promise<void> {
    await this.goto('/add_remove_elements/');
  }
  async addElements(count: number): Promise<void> {
    for (let i = 0; i < count; i++) {
      await click(this.addButton, 'Add Element');
    }
  }
}
