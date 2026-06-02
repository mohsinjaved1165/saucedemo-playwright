import { test, expect } from "../fixtures";
import { InventoryPage } from "../pages/InventoryPage";
import { PRODUCTS } from "../test-data/products";
import { isSortedAscending, isSortedDescending } from "../utils/helpers";
import { allure } from "allure-playwright";

/**
 * 🛍️ INVENTORY / PRODUCT LISTING TEST SUITE
 */
test.describe("Inventory Page", () => {

  // ─────────────────────────────────────────────
  // PAGE LOAD & DISPLAY
  // ─────────────────────────────────────────────

  test("✅ TC011 - Inventory page displays 6 products", async ({
    authenticatedPage,
  }) => {
    await allure.tag("inventory", "smoke");

    const inventory = new InventoryPage(authenticatedPage);
    await inventory.expectInventoryPageLoaded();

    const count = await inventory.getProductCount();
    expect(count).toBe(6);
  });

  test("✅ TC012 - All expected product names are visible", async ({
    authenticatedPage,
  }) => {
    await allure.tag("inventory", "regression");

    const inventory = new InventoryPage(authenticatedPage);
    const names = await inventory.getAllProductNames();

    expect(names).toContain(PRODUCTS.backpack.name);
    expect(names).toContain(PRODUCTS.bikeLight.name);
    expect(names).toContain(PRODUCTS.fleeceJacket.name);
    expect(names).toContain(PRODUCTS.onesie.name);
  });

  // ─────────────────────────────────────────────
  // SORTING
  // ─────────────────────────────────────────────

  test("✅ TC013 - Sort products A→Z", async ({ authenticatedPage }) => {
    await allure.tag("inventory", "sorting");

    const inventory = new InventoryPage(authenticatedPage);
    await inventory.sortProductsBy("az");

    const names = await inventory.getAllProductNames();
    expect(isSortedAscending(names)).toBe(true);
  });

  test("✅ TC014 - Sort products Z→A", async ({ authenticatedPage }) => {
    await allure.tag("inventory", "sorting");

    const inventory = new InventoryPage(authenticatedPage);
    await inventory.sortProductsBy("za");

    const names = await inventory.getAllProductNames();
    expect(isSortedDescending(names)).toBe(true);
  });

  test("✅ TC015 - Sort products by price low→high", async ({
    authenticatedPage,
  }) => {
    await allure.tag("inventory", "sorting");

    const inventory = new InventoryPage(authenticatedPage);
    await inventory.sortProductsBy("lohi");

    const prices = await inventory.getAllProductPrices();
    expect(isSortedAscending(prices)).toBe(true);
  });

  test("✅ TC016 - Sort products by price high→low", async ({
    authenticatedPage,
  }) => {
    await allure.tag("inventory", "sorting");

    const inventory = new InventoryPage(authenticatedPage);
    await inventory.sortProductsBy("hilo");

    const prices = await inventory.getAllProductPrices();
    expect(isSortedDescending(prices)).toBe(true);
  });

  // ─────────────────────────────────────────────
  // ADD / REMOVE FROM CART
  // ─────────────────────────────────────────────

  test("✅ TC017 - Add single product to cart updates badge", async ({
    authenticatedPage,
  }) => {
    await allure.tag("inventory", "cart", "smoke");

    const inventory = new InventoryPage(authenticatedPage);
    await inventory.addProductToCartByName(PRODUCTS.backpack.name);

    const count = await inventory.getCartCount();
    expect(count).toBe(1);
  });

  test("✅ TC018 - Add multiple products to cart updates badge count", async ({
    authenticatedPage,
  }) => {
    await allure.tag("inventory", "cart");

    const inventory = new InventoryPage(authenticatedPage);
    await inventory.addProductToCartByName(PRODUCTS.backpack.name);
    await inventory.addProductToCartByName(PRODUCTS.bikeLight.name);
    await inventory.addProductToCartByName(PRODUCTS.onesie.name);

    const count = await inventory.getCartCount();
    expect(count).toBe(3);
  });

  test("✅ TC019 - Remove product from cart decreases badge count", async ({
    authenticatedPage,
  }) => {
    await allure.tag("inventory", "cart");

    const inventory = new InventoryPage(authenticatedPage);
    // Add 2 products
    await inventory.addProductToCartByName(PRODUCTS.backpack.name);
    await inventory.addProductToCartByName(PRODUCTS.bikeLight.name);

    // Remove 1
    await inventory.removeProductFromCartByName(PRODUCTS.backpack.name);

    const count = await inventory.getCartCount();
    expect(count).toBe(1);
  });

  test("✅ TC020 - Cart badge disappears when all items removed", async ({
    authenticatedPage,
  }) => {
    await allure.tag("inventory", "cart");

    const inventory = new InventoryPage(authenticatedPage);
    await inventory.addProductToCartByName(PRODUCTS.bikeLight.name);
    await inventory.removeProductFromCartByName(PRODUCTS.bikeLight.name);

    const count = await inventory.getCartCount();
    expect(count).toBe(0); // badge should be gone
  });

  // ─────────────────────────────────────────────
  // PRODUCT DETAIL NAVIGATION
  // ─────────────────────────────────────────────

  test("✅ TC021 - Click product opens detail page", async ({
    authenticatedPage,
    productDetailPage,
  }) => {
    await allure.tag("inventory", "navigation");

    const inventory = new InventoryPage(authenticatedPage);
    await inventory.clickOnProduct(PRODUCTS.backpack.name);

    await productDetailPage.expectDetailPageLoaded();
    const name = await productDetailPage.getProductName();
    expect(name).toBe(PRODUCTS.backpack.name);
  });
});
