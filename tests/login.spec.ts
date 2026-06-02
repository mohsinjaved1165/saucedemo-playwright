import { test, expect } from "../fixtures";
import { USERS } from "../test-data/users";
import { allure } from "allure-playwright";

/**
 * 🔐 LOGIN TEST SUITE
 *
 * Tests all login scenarios: valid, invalid, locked, empty fields.
 */
test.describe("Login Functionality", () => {

  // ─────────────────────────────────────────────
  // POSITIVE TESTS
  // ─────────────────────────────────────────────

  test("✅ TC001 - Standard user can login successfully", async ({
    loginPage,
    inventoryPage,
  }) => {
    await allure.description("Verify standard_user can login and reach inventory page");
    await allure.severity("critical");
    await allure.tag("login", "smoke", "positive");

    await loginPage.goto();
    await loginPage.login(USERS.standard.username, USERS.standard.password);

    await inventoryPage.expectInventoryPageLoaded();
  });

  test("✅ TC002 - Performance glitch user can login (within timeout)", async ({
    loginPage,
    page,
  }) => {
    await allure.description("Glitch user login is slow but should succeed within 10s");
    await allure.severity("normal");
    await allure.tag("login", "performance");

    await loginPage.goto();
    await loginPage.login(
      USERS.performanceGlitch.username,
      USERS.performanceGlitch.password
    );

    // Allow extra time for this slow user
    await expect(page).toHaveURL(/inventory/, { timeout: 15_000 });
  });

  test("✅ TC003 - Problem user can login successfully", async ({
    loginPage,
    inventoryPage,
  }) => {
    await allure.tag("login", "positive");

    await loginPage.goto();
    await loginPage.login(USERS.problemUser.username, USERS.problemUser.password);
    await inventoryPage.expectInventoryPageLoaded();
  });

  // ─────────────────────────────────────────────
  // NEGATIVE TESTS
  // ─────────────────────────────────────────────

  test("❌ TC004 - Locked out user sees error message", async ({ loginPage }) => {
    await allure.description("locked_out_user should see an error and NOT proceed to inventory");
    await allure.severity("critical");
    await allure.tag("login", "negative");

    await loginPage.goto();
    await loginPage.login(USERS.lockedOut.username, USERS.lockedOut.password);

    await loginPage.expectErrorMessage("Sorry, this user has been locked out");
  });

  test("❌ TC005 - Invalid credentials show error message", async ({ loginPage }) => {
    await allure.severity("critical");
    await allure.tag("login", "negative", "security");

    await loginPage.goto();
    await loginPage.login(USERS.invalid.username, USERS.invalid.password);

    await loginPage.expectErrorMessage("Username and password do not match");
  });

  test("❌ TC006 - Empty username shows validation error", async ({ loginPage }) => {
    await allure.tag("login", "validation");

    await loginPage.goto();
    await loginPage.login("", USERS.standard.password);

    await loginPage.expectErrorMessage("Username is required");
  });

  test("❌ TC007 - Empty password shows validation error", async ({ loginPage }) => {
    await allure.tag("login", "validation");

    await loginPage.goto();
    await loginPage.login(USERS.standard.username, "");

    await loginPage.expectErrorMessage("Password is required");
  });

  test("❌ TC008 - Both fields empty shows validation error", async ({ loginPage }) => {
    await allure.tag("login", "validation");

    await loginPage.goto();
    await loginPage.login("", "");

    await loginPage.expectErrorMessage("Username is required");
  });

  // ─────────────────────────────────────────────
  // LOGOUT TEST
  // ─────────────────────────────────────────────

  test("✅ TC009 - User can logout successfully", async ({
    authenticatedPage,
    loginPage,
    inventoryPage,
  }) => {
    await allure.description("After logout, user should be back on login page");
    await allure.tag("login", "logout", "smoke");

    // We start already logged in (thanks to authenticatedPage fixture)
    const inventory = new (await import("../pages/InventoryPage")).InventoryPage(authenticatedPage);
    await inventory.expectInventoryPageLoaded();

    await inventory.logout();

    await loginPage.expectLoginPageVisible();
  });

  test("✅ TC010 - Accessing inventory without login redirects to login", async ({
    page,
    loginPage,
  }) => {
    await allure.description("Direct URL access without auth should redirect to login");
    await allure.tag("login", "security");

    await page.goto("/inventory.html");

    // Should be back at the root (login) page
    await expect(page).toHaveURL(/saucedemo\.com\/?$/);
    await loginPage.expectLoginPageVisible();
  });
});
