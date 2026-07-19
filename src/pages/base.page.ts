import { Page, Locator } from '@playwright/test';

/**
 * BasePage — common behaviour shared by every page object.
 *
 * Page Object Model (POM) rules of thumb:
 *  - Page objects expose ACTIONS (login, addToCart) and LOCATORS.
 *  - Assertions live in the tests, not in page objects, so a page object can
 *    be reused by tests with different expectations.
 *  - Locators are readonly fields initialised in the constructor: Playwright
 *    locators are lazy, so this is cheap and gives one place to fix selectors.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(path: string = '/'): Promise<void> {
    // waitUntil 'domcontentloaded' (not the default 'load') is the robust
    // choice: it returns once the DOM is ready instead of blocking on slow
    // trailing resources (ads, analytics, images) that tests don't care about.
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async title(): Promise<string> {
    return this.page.title();
  }

  /** Expose the underlying page for the rare cases a test needs it directly. */
  get raw(): Page {
    return this.page;
  }

  protected byTestId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }
}
