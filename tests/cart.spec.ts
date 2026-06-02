import { test, expect } from "../fixtures";
import { InventoryPage } from "../pages/InventoryPage";
import { CartPage } from "../pages/CartPage";
import { PRODUCTS } from "../test-data/products";
import { allure } from "allure-playwright";

/**
 * 🛒 CART TEST SUITE
 */
test.describe("Shopping Cart", () => {

  test("✅ TC022 - Cart shows correct item after adding from inventory", async ({
    authenticatedPage,
  }) => {
    await allure.tag("cart", "smoke");

    const inventory = new InventoryPage(authenticatedPage);
    const cart = new CartPage(authenticatedPage);

    await inventory.addProductToCartByName(PRODUCTS.backpack.name);
    await inventory.goToCart();

    await cart.expectCartPageLoaded();
    await cart.expectItemInCart(PRODUCTS.backpack.name);
  });

  test("✅ TC023 - Cart shows correct count of items", async ({
    authenticatedPage,
  }) => {
    await allure.tag("cart", "regression");

    const inventory = new InventoryPage(authenticatedPage);
    const cart = new CartPage(authenticatedPage);

    await inventory.addProductToCartByName(PRODUCTS.backpack.name);
    await inventory.addProductToCartByName(PRODUCTS.bikeLight.name);
    await inventory.goToCart();

    const count = await cart.getCartItemCount();
    expect(count).toBe(2);
  });

  test("✅ TC024 - Product price in cart matches inventory price", async ({
    authenticatedPage,
  }) => {
    await allure.tag("cart", "regression", "pricing");

    const inventory = new InventoryPage(authenticatedPage);
    const cart = new CartPage(authenticatedPage);

    // Get price from inventory
    const inventoryPrice = await inventory.getProductPrice(PRODUCTS.bikeLight.name);

    await inventory.addProductToCartByName(PRODUCTS.bikeLight.name);
    await inventory.goToCart();

    // Get price from cart
    const prices = await cart.getCartItemPrices();
    expect(`$${prices[0]}`).toBe(inventoryPrice);
  });

  test("✅ TC025 - Remove item from cart removes it from list", async ({
    authenticatedPage,
  }) => {
    await allure.tag("cart", "regression");

    const inventory = new InventoryPage(authenticatedPage);
    const cart = new CartPage(authenticatedPage);

    await inventory.addProductToCartByName(PRODUCTS.backpack.name);
    await inventory.addProductToCartByName(PRODUCTS.bikeLight.name);
    await inventory.goToCart();

    await cart.removeItemByName(PRODUCTS.backpack.name);

    const names = await cart.getCartItemNames();
    expect(names).not.toContain(PRODUCTS.backpack.name);
    expect(names).toContain(PRODUCTS.bikeLight.name);
  });

  test("✅ TC026 - Removing all items leaves cart empty", async ({
    authenticatedPage,
  }) => {
    await allure.tag("cart", "regression");

    const inventory = new InventoryPage(authenticatedPage);
    const cart = new CartPage(authenticatedPage);

    await inventory.addProductToCartByName(PRODUCTS.onesie.name);
    await inventory.goToCart();
    await cart.removeItemByName(PRODUCTS.onesie.name);

    await cart.expectCartEmpty();
  });

  test("✅ TC027 - Continue Shopping returns to inventory page", async ({
    authenticatedPage,
  }) => {
    await allure.tag("cart", "navigation");

    const inventory = new InventoryPage(authenticatedPage);
    const cart = new CartPage(authenticatedPage);

    await inventory.goToCart();
    await cart.continueShopping();

    await inventory.expectInventoryPageLoaded();
  });

  test("✅ TC028 - Cart persists items across page navigation", async ({
    authenticatedPage,
  }) => {
    await allure.tag("cart", "regression", "persistence");

    const inventory = new InventoryPage(authenticatedPage);
    const cart = new CartPage(authenticatedPage);

    // Add item, go to cart, go back to inventory, go to cart again
    await inventory.addProductToCartByName(PRODUCTS.fleeceJacket.name);
    await inventory.goToCart();
    await cart.continueShopping();
    await inventory.goToCart();

    // Item should still be there
    await cart.expectItemInCart(PRODUCTS.fleeceJacket.name);
  });

  test("✅ TC029 - Cart is empty for fresh session", async ({
    authenticatedPage,
  }) => {
    await allure.tag("cart", "smoke");

    const inventory = new InventoryPage(authenticatedPage);
    // Don't add anything, just go to cart
    await inventory.goToCart();

    const cart = new CartPage(authenticatedPage);
    await cart.expectCartEmpty();
  });
});
