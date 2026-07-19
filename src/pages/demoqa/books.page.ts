import { Page, Locator } from '@playwright/test';
import { BasePage } from '../base.page';

/**
 * demoqa /books — the Bookstore listing UI. It renders whatever
 * GET /BookStore/v1/Books returns, which makes it the perfect target to prove
 * a MOCK works: stub the API, load this page, and assert OUR titles appear.
 */
export class BooksPage extends BasePage {
  readonly bookLinks: Locator;

  constructor(page: Page) {
    super(page);
    // Each book title is a link to /books?search=<isbn> whose text is the title.
    // (Anchoring on this stable href pattern beats a brittle table-cell path.)
    this.bookLinks = page.locator('a[href*="books?search="]');
  }

  async open(): Promise<void> {
    await this.goto('/books');
  }

  async bookTitles(): Promise<string[]> {
    await this.bookLinks.first().waitFor({ state: 'visible' });
    return (await this.bookLinks.allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  }
}
