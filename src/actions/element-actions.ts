import { Page, Locator, expect, test } from '@playwright/test';

/**
 * ============================================================================
 * REUSABLE ELEMENT ACTIONS — the "clicking" family and basic interactions.
 * ============================================================================
 *
 * WHY a helper layer at all?
 *  - Page objects should read like business steps, not like a pile of
 *    low-level Playwright calls. These helpers are the vocabulary.
 *  - Every action is wrapped in test.step(), so the HTML/Allure report shows a
 *    readable, nested tree of what happened — huge for debugging failures.
 *  - One place to add cross-cutting behaviour (logging, retries, highlighting).
 *
 * DESIGN CHOICE: functions that take a Locator, not a bespoke wrapper class.
 * Locators are Playwright's core abstraction (auto-waiting, strict mode); we
 * lean on them rather than reinventing them.
 */

/** A normal left click. Auto-waits for the element to be actionable. */
export async function click(locator: Locator, label = 'element'): Promise<void> {
  await test.step(`Click ${label}`, async () => {
    await locator.click();
  });
}

/**
 * DOUBLE click. Used for grids/buttons that distinguish single vs double.
 * (Demonstrated against demoqa "Double Click Me".)
 */
export async function doubleClick(locator: Locator, label = 'element'): Promise<void> {
  await test.step(`Double-click ${label}`, async () => {
    await locator.dblclick();
  });
}

/**
 * RIGHT click (context click). Opens native/app context menus.
 * (Demonstrated against the-internet /context_menu and demoqa "Right Click Me".)
 */
export async function rightClick(locator: Locator, label = 'element'): Promise<void> {
  await test.step(`Right-click ${label}`, async () => {
    await locator.click({ button: 'right' });
  });
}

/**
 * FORCE click — bypasses actionability checks (visibility/stability). A "break
 * glass" tool: use ONLY when an element is functional but Playwright's checks
 * are over-cautious (e.g. an overlay you know is harmless). Overusing this
 * hides real bugs, so it's named loudly on purpose.
 */
export async function forceClick(locator: Locator, label = 'element'): Promise<void> {
  await test.step(`Force-click ${label}`, async () => {
    await locator.click({ force: true });
  });
}

/** Click at a specific pixel offset inside an element (canvas, maps, sliders). */
export async function clickAtPosition(
  locator: Locator,
  x: number,
  y: number,
  label = 'element',
): Promise<void> {
  await test.step(`Click ${label} at (${x}, ${y})`, async () => {
    await locator.click({ position: { x, y } });
  });
}

/**
 * HOVER — reveals menus/tooltips that only appear on mouseover.
 * (Demonstrated against the-internet /hovers.)
 */
export async function hover(locator: Locator, label = 'element'): Promise<void> {
  await test.step(`Hover ${label}`, async () => {
    await locator.hover();
  });
}

/** Type into a field after clearing it. `fill` is atomic and preferred over `type`. */
export async function fill(locator: Locator, value: string, label = 'field'): Promise<void> {
  await test.step(`Fill ${label} with "${value}"`, async () => {
    await locator.fill(value);
  });
}

/**
 * Type character-by-character with real key events. Use only when the app needs
 * per-keystroke handlers (autocomplete, masked inputs); otherwise use fill().
 */
export async function pressSequentially(
  locator: Locator,
  value: string,
  label = 'field',
): Promise<void> {
  await test.step(`Type "${value}" into ${label}`, async () => {
    await locator.pressSequentially(value, { delay: 20 });
  });
}

/** Press a keyboard key while an element is focused (Enter, Tab, Escape, ...). */
export async function pressKey(locator: Locator, key: string, label = 'field'): Promise<void> {
  await test.step(`Press "${key}" on ${label}`, async () => {
    await locator.press(key);
  });
}

/** Select an <option> from a native <select> by value, label, or index. */
export async function selectOption(
  locator: Locator,
  option: { value?: string; label?: string; index?: number },
  label = 'dropdown',
): Promise<void> {
  await test.step(`Select ${JSON.stringify(option)} in ${label}`, async () => {
    await locator.selectOption(option);
  });
}

/** Set a checkbox/radio to a desired state idempotently (no toggling surprises). */
export async function setChecked(locator: Locator, checked: boolean, label = 'checkbox'): Promise<void> {
  await test.step(`Set ${label} checked=${checked}`, async () => {
    await locator.setChecked(checked);
  });
}

/**
 * Upload one or more files to an <input type="file">.
 * (Demonstrated against the-internet /upload.)
 */
export async function uploadFiles(locator: Locator, files: string | string[], label = 'file input'): Promise<void> {
  await test.step(`Upload ${Array.isArray(files) ? files.length : 1} file(s) to ${label}`, async () => {
    await locator.setInputFiles(files);
  });
}

/** Scroll an element into view (Playwright usually does this automatically). */
export async function scrollIntoView(locator: Locator, label = 'element'): Promise<void> {
  await test.step(`Scroll ${label} into view`, async () => {
    await locator.scrollIntoViewIfNeeded();
  });
}

/**
 * Web-first "soft" existence helper. Returns a boolean without throwing, for
 * branching logic. NOTE: prefer expect(locator).toBeVisible() for assertions —
 * this is for control flow, not verification.
 */
export async function isVisible(locator: Locator): Promise<boolean> {
  return locator.isVisible();
}

/** Retrieve trimmed visible text. */
export async function getText(locator: Locator): Promise<string> {
  return (await locator.textContent())?.trim() ?? '';
}

/**
 * Global keyboard shortcut not tied to a specific element (Ctrl+A, etc.).
 * Uses the page keyboard rather than a locator.
 */
export async function pressGlobal(page: Page, keys: string): Promise<void> {
  await test.step(`Press global "${keys}"`, async () => {
    await page.keyboard.press(keys);
  });
}

/** Assert-and-return convenience: fail fast if an element isn't visible. */
export async function expectVisible(locator: Locator, label = 'element'): Promise<Locator> {
  await test.step(`Expect ${label} visible`, async () => {
    await expect(locator).toBeVisible();
  });
  return locator;
}
