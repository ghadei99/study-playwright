import { APIRequestContext } from '@playwright/test';
import { ApiClient } from './api-client';
import { BooksResponse } from '../types/book.types';

/**
 * Service client for the DemoQA Bookstore API. Used by pure-API tests. Note
 * this hits the REAL endpoint — contrast with the UI mocking tests, which
 * intercept the same URL at the browser layer and never reach the server.
 */
export class BookStoreApi extends ApiClient {
  constructor(request: APIRequestContext) {
    super(request);
  }

  async getBooks(): Promise<BooksResponse> {
    const response = await this.get('/BookStore/v1/Books');
    return this.expectJson<BooksResponse>(response);
  }
}
