import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

/**
 * Central Playwright configuration.
 *
 * Key industry-standard ideas demonstrated here:
 *  - "projects" split the suite by SYSTEM UNDER TEST, each with its own baseURL,
 *    so page objects can use clean relative gotos (goto('/tables')). Run one
 *    with `--project=interactions`, or all with `npm test`.
 *  - CI-aware settings: retries and workers change when process.env.CI is set.
 *  - Artifacts (trace, screenshot, video) captured only on failure.
 *  - Reporters: list (console) + html (debug) + junit (CI) + allure (rich
 *    historical dashboards). Allure only WRITES results here; view with
 *    `npx allure serve allure-results` (see README).
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // These suites drive PUBLIC, shared, free-tier demo sites (the-internet is a
  // single free Heroku dyno; demoqa carries ads). They saturate under heavy
  // parallelism, so we cap workers low and allow one local retry (CI gets two).
  // Against your OWN app on dedicated infra you'd raise workers and typically
  // run 0 local retries — a retry that turns red green can hide a real race, so
  // treat retries as a smoother for infra flakiness, never as a fix for a
  // genuinely flaky test.
  retries: process.env.CI ? 2 : 1,
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'results/junit.xml' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
  ],

  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
  },

  projects: [
    // --- UI: SauceDemo (POM + login/inventory flows) ---
    {
      name: 'ui',
      testDir: './tests/ui/saucedemo',
      use: { ...devices['Desktop Chrome'], baseURL: env.UI_BASE_URL },
    },
    // --- UI: the-internet (HTML interaction playground) ---
    {
      name: 'interactions',
      testDir: './tests/ui/the-internet',
      use: { ...devices['Desktop Chrome'], baseURL: env.INTERNET_BASE_URL },
    },
    // --- UI: DemoQA widgets (click variants) ---
    {
      name: 'demoqa',
      testDir: './tests/ui/demoqa',
      use: { ...devices['Desktop Chrome'], baseURL: env.DEMOQA_BASE_URL },
    },
    // --- Network mocking (drives DemoQA UI but stubs its API) ---
    {
      name: 'mocking',
      testDir: './tests/mocking',
      use: { ...devices['Desktop Chrome'], baseURL: env.DEMOQA_BASE_URL },
    },
    // --- API: Restful Booker (pure HTTP CRUD) ---
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: env.API_BASE_URL,
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
    // --- DB: Postgres via repositories (skipped unless DB_ENABLED) ---
    {
      name: 'db',
      testDir: './tests/db',
    },
    // --- MCP: an MCP server as the system under test (no browser) ---
    {
      name: 'mcp',
      testDir: './tests/mcp',
    },
    // --- E2E: mixed-layer & cross-origin journeys ---
    {
      name: 'e2e',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Chrome'], baseURL: env.UI_BASE_URL },
    },
  ],
});
