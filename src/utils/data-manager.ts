import * as fs from 'fs';
import * as path from 'path';

/**
 * Test-data management.
 *
 * Two complementary strategies in a mature framework:
 *
 *  1. GENERATED data  -> src/utils/data-generator.ts (faker). Use when the
 *     values don't matter, only that they're valid and unique (e.g. creating
 *     a booking). Great for parallel-safe, self-cleaning tests.
 *
 *  2. STATIC / CURATED data -> this module. Use when specific, reviewable
 *     scenarios matter (data-driven tests, mock payloads, golden files).
 *     Stored as JSON under /test-data so non-coders can review and edit them,
 *     and the same file can seed a mock AND assert the rendered result.
 *
 * loadJson is typed and cached so reading the same file repeatedly is cheap.
 */
const DATA_DIR = path.resolve(__dirname, '../../test-data');
const cache = new Map<string, unknown>();

export function loadJson<T>(fileName: string): T {
  if (cache.has(fileName)) {
    return cache.get(fileName) as T;
  }
  const filePath = path.join(DATA_DIR, fileName);
  const raw = fs.readFileSync(filePath, 'utf-8');
  const parsed = JSON.parse(raw) as T;
  cache.set(fileName, parsed);
  return parsed;
}

/** Convenience typed accessors so tests don't repeat filenames/shapes. */
export interface LoginScenario {
  name: string;
  username: string;
  password: string;
  expectSuccess: boolean;
  expectedError: string | null;
}

export const testData = {
  loginScenarios(): LoginScenario[] {
    return loadJson<{ scenarios: LoginScenario[] }>('login-scenarios.json').scenarios;
  },
  mockBooksRaw(): string {
    // Returned as a string because that's what a mock body wants.
    return fs.readFileSync(path.join(DATA_DIR, 'books.mock.json'), 'utf-8');
  },
};
