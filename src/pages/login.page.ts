import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Login page of https://www.saucedemo.com
 *
 * Note the locator strategy order of preference (Playwright best practice):
 *  1. Role-based:  getByRole('button', { name: 'Login' })
 *  2. Test ids:    getByTestId(...)  (SauceDemo ships data-test attributes)
 *  3. CSS/XPath:   last resort only
 */
export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async login(username: string, password: string): Promise<void> {
    await this.goto('/');
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
