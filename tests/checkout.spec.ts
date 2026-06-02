import { test, expect } from "../fixtures";
import { InventoryPage } from "../pages/InventoryPage";
import { CartPage } from "../pages/CartPage";
import { CheckoutPage } from "../pages/CheckoutPage";
import { PRODUCTS, CHECKOUT_DATA } from "../test-data/products";
import { calculateExpectedTotal } from "../utils/helpers";
import { allure } from "allure-playwright";

/**
 * 💳 CHECKOUT TEST SUITE
 *
 * Covers the complete 3-step checkout flow:
 * Cart → Step 1 (Info) → Step 2 (Summary) → Complete
 */
test.describe("Checkout Flow", () => {

  // Helper: add items and navigate to checkout step 1
  async function goToCheckoutStep1(page: any, productName: string) {
    const inventory = new InventoryPage(page);
    const cart = new CartPage(page);

    await inventory.addProductToCartByName(productName);
    await inventory.goToCart();
    await cart.proceedToCheckout();
  }

  // ─────────────────────────────────────────────
  // STEP 1 — CUSTOMER INFO
  // ─────────────────────────────────────────────

  test("✅ TC030 - Checkout Step 1 loads after clicking checkout", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.tag("checkout", "smoke");

    await goToCheckoutStep1(authenticatedPage, PRODUCTS.backpack.name);
    await checkoutPage.expectStep1Loaded();
  });

  test("❌ TC031 - Checkout Step 1 — missing first name shows error", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.tag("checkout", "validation");

    await goToCheckoutStep1(authenticatedPage, PRODUCTS.backpack.name);
    await checkoutPage.fillCustomerInfo(
      CHECKOUT_DATA.missingFirstName.firstName,
      CHECKOUT_DATA.missingFirstName.lastName,
      CHECKOUT_DATA.missingFirstName.postalCode
    );
    await checkoutPage.clickContinue();

    await checkoutPage.expectStep1Error("First Name is required");
  });

  test("❌ TC032 - Checkout Step 1 — missing last name shows error", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.tag("checkout", "validation");

    await goToCheckoutStep1(authenticatedPage, PRODUCTS.backpack.name);
    await checkoutPage.fillCustomerInfo(
      CHECKOUT_DATA.missingLastName.firstName,
      CHECKOUT_DATA.missingLastName.lastName,
      CHECKOUT_DATA.missingLastName.postalCode
    );
    await checkoutPage.clickContinue();

    await checkoutPage.expectStep1Error("Last Name is required");
  });

  test("❌ TC033 - Checkout Step 1 — missing postal code shows error", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.tag("checkout", "validation");

    await goToCheckoutStep1(authenticatedPage, PRODUCTS.backpack.name);
    await checkoutPage.fillCustomerInfo(
      CHECKOUT_DATA.missingPostalCode.firstName,
      CHECKOUT_DATA.missingPostalCode.lastName,
      CHECKOUT_DATA.missingPostalCode.postalCode
    );
    await checkoutPage.clickContinue();

    await checkoutPage.expectStep1Error("Postal Code is required");
  });

  test("✅ TC034 - Valid info proceeds to Step 2", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.tag("checkout", "smoke");

    await goToCheckoutStep1(authenticatedPage, PRODUCTS.backpack.name);
    const d = CHECKOUT_DATA.valid;
    await checkoutPage.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
    await checkoutPage.clickContinue();

    await checkoutPage.expectStep2Loaded();
  });

  // ─────────────────────────────────────────────
  // STEP 2 — ORDER SUMMARY
  // ─────────────────────────────────────────────

  test("✅ TC035 - Order summary shows correct item", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.tag("checkout", "regression");

    await goToCheckoutStep1(authenticatedPage, PRODUCTS.backpack.name);
    const d = CHECKOUT_DATA.valid;
    await checkoutPage.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
    await checkoutPage.clickContinue();

    const count = await checkoutPage.getSummaryItemCount();
    expect(count).toBe(1);
  });

  test("✅ TC036 - Total = Subtotal + Tax (8%)", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.description("Verify total price math: subtotal + 8% tax = total");
    await allure.tag("checkout", "pricing", "regression");

    // Add a known-price item
    const inventory = new InventoryPage(authenticatedPage);
    const cart = new CartPage(authenticatedPage);

    await inventory.addProductToCartByName(PRODUCTS.backpack.name);  // $29.99
    await inventory.goToCart();
    await cart.proceedToCheckout();

    const d = CHECKOUT_DATA.valid;
    await checkoutPage.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
    await checkoutPage.clickContinue();

    const subtotal = await checkoutPage.getSubtotalAmount();
    const tax      = await checkoutPage.getTaxAmount();
    const total    = await checkoutPage.getTotalAmount();

    const expected = calculateExpectedTotal(subtotal);

    expect(tax).toBeCloseTo(expected.tax, 2);
    expect(total).toBeCloseTo(expected.total, 2);
  });

  test("✅ TC037 - Multiple items: subtotal equals sum of prices", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.tag("checkout", "pricing");

    const inventory = new InventoryPage(authenticatedPage);
    const cart = new CartPage(authenticatedPage);

    await inventory.addProductToCartByName(PRODUCTS.backpack.name);   // $29.99
    await inventory.addProductToCartByName(PRODUCTS.bikeLight.name);  // $9.99
    await inventory.goToCart();
    await cart.proceedToCheckout();

    const d = CHECKOUT_DATA.valid;
    await checkoutPage.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
    await checkoutPage.clickContinue();

    const subtotal = await checkoutPage.getSubtotalAmount();
    const expectedSubtotal = PRODUCTS.backpack.price + PRODUCTS.bikeLight.price;

    expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
  });

  // ─────────────────────────────────────────────
  // ORDER COMPLETE
  // ─────────────────────────────────────────────

  test("✅ TC038 - Complete order flow shows confirmation", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.description("Full happy-path: add item → checkout → confirm order");
    await allure.severity("critical");
    await allure.tag("checkout", "smoke", "e2e");

    await goToCheckoutStep1(authenticatedPage, PRODUCTS.backpack.name);
    const d = CHECKOUT_DATA.valid;
    await checkoutPage.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
    await checkoutPage.clickContinue();

    await checkoutPage.expectStep2Loaded();
    await checkoutPage.clickFinish();

    await checkoutPage.expectOrderComplete();
  });

  test("✅ TC039 - After order, Back Home returns to inventory", async ({
    authenticatedPage,
    checkoutPage,
  }) => {
    await allure.tag("checkout", "navigation");

    await goToCheckoutStep1(authenticatedPage, PRODUCTS.onesie.name);
    const d = CHECKOUT_DATA.valid;
    await checkoutPage.fillCustomerInfo(d.firstName, d.lastName, d.postalCode);
    await checkoutPage.clickContinue();
    await checkoutPage.clickFinish();
    await checkoutPage.expectOrderComplete();
    await checkoutPage.clickBackHome();

    // Should be back on inventory
    await expect(authenticatedPage).toHaveURL(/inventory/);
  });
});
