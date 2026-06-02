import { test, expect } from "../fixtures";
import { LoginPage } from "../pages/LoginPage";
import { InventoryPage } from "../pages/InventoryPage";
import { CartPage } from "../pages/CartPage";
import { CheckoutPage } from "../pages/CheckoutPage";
import { USERS } from "../test-data/users";
import { PRODUCTS, CHECKOUT_DATA } from "../test-data/products";
import { allure } from "allure-playwright";

/**
 * 🚀 END-TO-END TEST SUITE
 *
 * These tests simulate REAL user journeys from start to finish.
 * They combine all page objects and cover critical business flows.
 */
test.describe("End-to-End User Journeys", () => {

  test("🛒 E2E-001 - Complete purchase journey (single item)", async ({ page }) => {
    await allure.description(
      "Full journey: Login → Browse → Add to Cart → Checkout → Confirm"
    );
    await allure.severity("blocker");
    await allure.tag("e2e", "smoke", "critical-path");

    // Instantiate all pages
    const loginPage    = new LoginPage(page);
    const inventory    = new InventoryPage(page);
    const cart         = new CartPage(page);
    const checkout     = new CheckoutPage(page);

    // STEP 1: Login
    await allure.step("Login as standard user", async () => {
      await loginPage.goto();
      await loginPage.login(USERS.standard.username, USERS.standard.password);
      await inventory.expectInventoryPageLoaded();
    });

    // STEP 2: Browse and add product
    await allure.step("Add Sauce Labs Backpack to cart", async () => {
      await inventory.addProductToCartByName(PRODUCTS.backpack.name);
      const count = await inventory.getCartCount();
      expect(count).toBe(1);
    });

    // STEP 3: Go to Cart
    await allure.step("Review cart contents", async () => {
      await inventory.goToCart();
      await cart.expectCartPageLoaded();
      await cart.expectItemInCart(PRODUCTS.backpack.name);
    });

    // STEP 4: Proceed to checkout
    await allure.step("Proceed to checkout", async () => {
      await cart.proceedToCheckout();
      await checkout.expectStep1Loaded();
    });

    // STEP 5: Fill shipping info
    await allure.step("Fill customer information", async () => {
      const d = CHECKOUT_DATA.valid;
      await checkout.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
      await checkout.clickContinue();
      await checkout.expectStep2Loaded();
    });

    // STEP 6: Verify order summary and complete
    await allure.step("Verify summary and place order", async () => {
      const subtotal = await checkout.getSubtotalAmount();
      expect(subtotal).toBeCloseTo(PRODUCTS.backpack.price, 2);
      await checkout.clickFinish();
    });

    // STEP 7: Confirm completion
    await allure.step("Verify order confirmation", async () => {
      await checkout.expectOrderComplete();
    });
  });

  test("🛒 E2E-002 - Complete purchase journey (multiple items)", async ({ page }) => {
    await allure.severity("critical");
    await allure.tag("e2e", "regression");

    const loginPage = new LoginPage(page);
    const inventory  = new InventoryPage(page);
    const cart       = new CartPage(page);
    const checkout   = new CheckoutPage(page);

    // Login
    await loginPage.goto();
    await loginPage.login(USERS.standard.username, USERS.standard.password);

    // Add 3 products
    await inventory.addProductToCartByName(PRODUCTS.backpack.name);
    await inventory.addProductToCartByName(PRODUCTS.bikeLight.name);
    await inventory.addProductToCartByName(PRODUCTS.boltTShirt.name);
    expect(await inventory.getCartCount()).toBe(3);

    // Go to cart
    await inventory.goToCart();
    expect(await cart.getCartItemCount()).toBe(3);

    // Checkout
    await cart.proceedToCheckout();
    const d = CHECKOUT_DATA.anotherValid;
    await checkout.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
    await checkout.clickContinue();

    // Verify subtotal
    const subtotal = await checkout.getSubtotalAmount();
    const expected = PRODUCTS.backpack.price + PRODUCTS.bikeLight.price + PRODUCTS.boltTShirt.price;
    expect(subtotal).toBeCloseTo(expected, 2);

    await checkout.clickFinish();
    await checkout.expectOrderComplete();
  });

  test("🛒 E2E-003 - Add item, remove in cart, purchase remaining", async ({ page }) => {
    await allure.tag("e2e", "regression");

    const loginPage = new LoginPage(page);
    const inventory  = new InventoryPage(page);
    const cart       = new CartPage(page);
    const checkout   = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.login(USERS.standard.username, USERS.standard.password);

    // Add 2 items
    await inventory.addProductToCartByName(PRODUCTS.backpack.name);
    await inventory.addProductToCartByName(PRODUCTS.fleeceJacket.name);

    // Remove one in cart
    await inventory.goToCart();
    await cart.removeItemByName(PRODUCTS.fleeceJacket.name);
    expect(await cart.getCartItemCount()).toBe(1);

    // Complete purchase with remaining item
    await cart.proceedToCheckout();
    const d = CHECKOUT_DATA.valid;
    await checkout.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
    await checkout.clickContinue();
    await checkout.clickFinish();
    await checkout.expectOrderComplete();
  });

  test("🔄 E2E-004 - Login → Sort → Navigate Detail → Add → Checkout", async ({ page }) => {
    await allure.description("Tests sorting + product detail navigation within a full E2E flow");
    await allure.tag("e2e", "regression");

    const loginPage    = new LoginPage(page);
    const inventory    = new InventoryPage(page);
    const cart         = new CartPage(page);
    const checkout     = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.login(USERS.standard.username, USERS.standard.password);

    // Sort by price low-to-high, grab cheapest product (first one)
    await inventory.sortProductsBy("lohi");
    const names = await inventory.getAllProductNames();
    const cheapestProduct = names[0];

    // Click into it
    await inventory.clickOnProduct(cheapestProduct);
    await page.waitForURL(/inventory-item/);

    // Add from detail page
    await page.locator('[data-test="add-to-cart"]').click();
    await page.locator(".shopping_cart_link").click();

    await cart.expectCartPageLoaded();
    expect(await cart.getCartItemCount()).toBe(1);

    await cart.proceedToCheckout();
    const d = CHECKOUT_DATA.valid;
    await checkout.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
    await checkout.clickContinue();
    await checkout.clickFinish();
    await checkout.expectOrderComplete();
  });

  test("🔐 E2E-005 - Locked out user cannot access any protected pages", async ({ page }) => {
    await allure.severity("critical");
    await allure.tag("e2e", "security");

    const loginPage = new LoginPage(page);

    // Try to login
    await loginPage.goto();
    await loginPage.login(USERS.lockedOut.username, USERS.lockedOut.password);
    await loginPage.expectErrorMessage("Sorry, this user has been locked out");

    // Directly try to access inventory
    await page.goto("/inventory.html");
    await expect(page).toHaveURL(/saucedemo\.com\/?$/); // redirected back to login

    // Directly try to access cart
    await page.goto("/cart.html");
    await expect(page).toHaveURL(/saucedemo\.com\/?$/);
  });

  test("🔄 E2E-006 - Session reset clears the cart", async ({ page }) => {
    await allure.tag("e2e", "session");

    const loginPage = new LoginPage(page);
    const inventory  = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login(USERS.standard.username, USERS.standard.password);

    // Add some items
    await inventory.addProductToCartByName(PRODUCTS.backpack.name);
    await inventory.addProductToCartByName(PRODUCTS.bikeLight.name);
    expect(await inventory.getCartCount()).toBe(2);

    // Reset app state via menu
    await inventory.resetAppState();

    // Badge should be gone (0 items)
    const count = await inventory.getCartCount();
    expect(count).toBe(0);
  });
});
