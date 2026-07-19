import { test, expect } from '../../src/fixtures/interaction-fixtures';
import {
  stubJson,
  forceStatus,
  modifyResponse,
  blockRequests,
  spyOnRequests,
} from '../../src/actions';
import { testData } from '../../src/utils/data-manager';
import { Book, BooksResponse } from '../../src/types/book.types';

/**
 * ============================================================================
 * NETWORK MOCKING — full coverage against the DemoQA Bookstore.
 * ============================================================================
 * The DemoQA /books page renders whatever GET /BookStore/v1/Books returns. By
 * intercepting that call at the browser layer we control the UI's data WITHOUT
 * touching the server. Note the mock data (test-data/books.mock.json) contains
 * books that DON'T exist on the real site — proof the mock is in effect.
 */
const BOOKS_API = /\/BookStore\/v1\/Books/;

test.describe('Bookstore API mocking', () => {
  test('STUB: UI renders exactly the books we mock @mocking', async ({ page, booksPage }) => {
    // Arm the stub BEFORE navigation so the page's very first call is intercepted.
    await stubJson(page, BOOKS_API, testData.mockBooksRaw());

    await booksPage.open();
    const titles = await booksPage.bookTitles();

    expect(titles).toContain('Architecting Test Frameworks');
    expect(titles).toContain('Playwright In Practice');
    expect(titles).toHaveLength(2);
  });

  test('EMPTY STATE: mocking an empty list shows no books @mocking', async ({ page, booksPage }) => {
    await stubJson(page, BOOKS_API, { books: [] } satisfies BooksResponse);

    await booksPage.open();
    await expect(booksPage.bookLinks).toHaveCount(0);
  });

  test('ERROR INJECTION: a 500 from the API does not crash the page @mocking', async ({ page, booksPage }) => {
    await forceStatus(page, BOOKS_API, 500);

    await booksPage.open();
    // The app stays up and simply shows no rows — exactly the resilience we want to verify.
    await expect(booksPage.bookLinks).toHaveCount(0);
  });

  test('OFFLINE: aborting the request simulates a network failure @mocking', async ({ page, booksPage }) => {
    await blockRequests(page, BOOKS_API);

    await booksPage.open();
    await expect(booksPage.bookLinks).toHaveCount(0);
  });

  test('SPY / CONTRACT: the app really calls the Books endpoint on load @mocking', async ({ page, booksPage }) => {
    const requests = spyOnRequests(page, 'BookStore/v1/Books');
    // Stub so the test is fast and backend-independent, but still observe the call.
    await stubJson(page, BOOKS_API, testData.mockBooksRaw());

    await booksPage.open();
    await expect(booksPage.bookLinks.first()).toBeVisible();

    expect(requests.length).toBeGreaterThan(0);
    expect(requests[0]?.method()).toBe('GET');
  });

  test('MODIFY: pass the real response through and inject one extra book @mocking', async ({ page, booksPage }) => {
    const injected: Book = {
      isbn: '9999999999999',
      title: 'Injected By Interceptor',
      subTitle: '',
      author: 'Middleware',
      publish_date: '2026-01-01T00:00:00.000Z',
      publisher: 'Proxy Press',
      pages: 1,
      description: 'Added on the wire between server and browser.',
      website: 'https://example.com',
    };

    await modifyResponse(page, BOOKS_API, (json) => {
      const data = json as BooksResponse;
      return { books: [injected, ...data.books] } satisfies BooksResponse;
    });

    await booksPage.open();
    const titles = await booksPage.bookTitles();
    expect(titles).toContain('Injected By Interceptor');
  });
});
