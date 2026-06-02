import { Page, Locator, expect } from "@playwright/test";

/**
 * 🔐 LoginPage — Page Object Model
 *
 * Encapsulates all interactions with https://www.saucedemo.com (login screen).
 * Tests should NEVER directly call page.locator() — always use this class.
 */
export class LoginPage {
  readonly page: Page;

  // ── Locators (like variables pointing to UI elements) ──
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly loginLogo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput   = page.locator('[data-test="username"]');
    this.passwordInput   = page.locator('[data-test="password"]');
    this.loginButton     = page.locator('[data-test="login-button"]');
    this.errorMessage    = page.locator('[data-test="error"]');
    this.loginLogo       = page.locator(".login_logo");
  }

  /** Navigate to the login page */
  async goto() {
    await this.page.goto("/");
    await expect(this.loginLogo).toBeVisible();
  }

  /** Perform a full login */
  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** Verify the error message text */
  async expectErrorMessage(text: string) {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(text);
  }

  /** Verify we are on the login page */
  async expectLoginPageVisible() {
    await expect(this.loginLogo).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  /** Clear username field */
  async clearUsername() {
    await this.usernameInput.clear();
  }

  /** Clear password field */
  async clearPassword() {
    await this.passwordInput.clear();
  }
}
