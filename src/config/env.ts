import * as dotenv from 'dotenv';
import * as path from 'path';

/**
 * Environment configuration — single source of truth for all URLs, credentials
 * and feature flags.
 *
 * Industry practice:
 *  - Never hardcode URLs/credentials inside tests or page objects.
 *  - .env is git-ignored; .env.example documents every variable.
 *  - TEST_ENV=qa|staging|prod can point at different .env files.
 */
const TEST_ENV = process.env.TEST_ENV ?? '';
dotenv.config({
  path: path.resolve(__dirname, '../../', TEST_ENV ? `.env.${TEST_ENV}` : '.env'),
});

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  // UI under test — SauceDemo is a public demo app built for automation practice
  UI_BASE_URL: required('UI_BASE_URL', 'https://www.saucedemo.com'),
  UI_USERNAME: required('UI_USERNAME', 'standard_user'),
  UI_PASSWORD: required('UI_PASSWORD', 'secret_sauce'),

  // API under test — Restful Booker is a public API built for automation practice
  API_BASE_URL: required('API_BASE_URL', 'https://restful-booker.herokuapp.com'),
  API_USERNAME: required('API_USERNAME', 'admin'),
  API_PASSWORD: required('API_PASSWORD', 'password123'),

  // Second UI under test — "the-internet" is the classic HTML-interactions
  // playground (drag&drop, iframes, alerts, tables, windows, ...).
  INTERNET_BASE_URL: required('INTERNET_BASE_URL', 'https://the-internet.herokuapp.com'),

  // Third system — DemoQA. A DIFFERENT ORIGIN from the two above; used to
  // demonstrate cross-origin flows and to mock its Bookstore REST API.
  DEMOQA_BASE_URL: required('DEMOQA_BASE_URL', 'https://demoqa.com'),

  // Database — disabled by default so the suite runs without local infra.
  // Set DB_ENABLED=true and the connection details to run DB tests for real.
  DB_ENABLED: process.env.DB_ENABLED === 'true',
  DB_HOST: process.env.DB_HOST ?? 'localhost',
  DB_PORT: Number(process.env.DB_PORT ?? 5432),
  DB_NAME: process.env.DB_NAME ?? 'testdb',
  DB_USER: process.env.DB_USER ?? 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD ?? 'postgres',
} as const;
