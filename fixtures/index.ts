import { test as base, Page } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { InventoryPage } from "../pages/InventoryPage";
import { CartPage } from "../pages/CartPage";
import { CheckoutPage } from "../pages/CheckoutPage";
import { ProductDetailPage } from "../pages/ProductDetailPage";
import { USERS } from "../test-data/users";

/**
 * 🔧 Custom Fixtures
 *
 * Think of fixtures like "pre-made setups" for tests.
 * Instead of writing login code in every test, we define it ONCE here.
 *
 * Two main fixture types we create:
 * 1. Page Objects  — pre-instantiated for each test
 * 2. Authenticated pages — already logged in, ready to test
 */

// ── Type definition for our custom fixtures ──
type PageObjects = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  productDetailPage: ProductDetailPage;
};

type AuthenticatedFixtures = {
  authenticatedPage: Page;           // Logged in as standard_user
  lockedOutPage: Page;               // Attempts login as locked_out_user
  performancePage: Page;             // Logged in as performance_glitch_user
  problemPage: Page;                 // Logged in as problem_user
};

// ── Extend base test with our fixtures ──
export const test = base.extend<PageObjects & AuthenticatedFixtures>({

  // ── Page Object Fixtures ──
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  productDetailPage: async ({ page }, use) => {
    await use(new ProductDetailPage(page));
  },

  // ── Authenticated Fixture: Standard User ──
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    // Wait for inventory page to confirm login succeeded
    await page.waitForURL(/inventory/);
    await use(page);
  },

  // ── Locked Out User ──
  lockedOutPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USERS.lockedOut.username, USERS.lockedOut.password);
    await use(page);
  },

  // ── Performance Glitch User ──
  performancePage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USERS.performanceGlitch.username, USERS.performanceGlitch.password);
    await page.waitForURL(/inventory/);
    await use(page);
  },

  // ── Problem User ──
  problemPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(USERS.problemUser.username, USERS.problemUser.password);
    await page.waitForURL(/inventory/);
    await use(page);
  },
});

export { expect } from "@playwright/test";
