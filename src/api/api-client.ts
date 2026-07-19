import { APIRequestContext, APIResponse, expect } from '@playwright/test';

/**
 * Thin wrapper around Playwright's APIRequestContext.
 *
 * Why wrap it at all?
 *  - One place for cross-cutting concerns: auth headers, logging, retries.
 *  - Service clients (BookingApi, etc.) extend this instead of touching
 *    APIRequestContext directly, keeping tests free of HTTP plumbing.
 */
export class ApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get(url: string, params?: Record<string, string | number>): Promise<APIResponse> {
    return this.request.get(url, { params });
  }

  protected async post(url: string, data: unknown, headers?: Record<string, string>): Promise<APIResponse> {
    return this.request.post(url, { data, headers });
  }

  protected async put(url: string, data: unknown, headers?: Record<string, string>): Promise<APIResponse> {
    return this.request.put(url, { data, headers });
  }

  protected async delete(url: string, headers?: Record<string, string>): Promise<APIResponse> {
    return this.request.delete(url, { headers });
  }

  /** Assert status and parse JSON in one step — the most common pattern in API tests. */
  protected async expectJson<T>(response: APIResponse, status = 200): Promise<T> {
    expect(response.status(), `Unexpected status for ${response.url()}`).toBe(status);
    return (await response.json()) as T;
  }
}
