import { Page, Locator, expect } from "@playwright/test";

/**
 * 🛒 CartPage — Page Object Model
 *
 * Represents the shopping cart page (/cart.html).
 */
export class CartPage {
  readonly page: Page;

  readonly title: Locator;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title                    = page.locator(".title");
    this.cartItems                = page.locator(".cart_item");
    this.checkoutButton           = page.locator('[data-test="checkout"]');
    this.continueShoppingButton   = page.locator('[data-test="continue-shopping"]');
  }

  /** Verify cart page is loaded */
  async expectCartPageLoaded() {
    await expect(this.page).toHaveURL(/cart/);
    await expect(this.title).toHaveText("Your Cart");
  }

  /** Get number of items in cart */
  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  /** Get names of all items in cart */
  async getCartItemNames(): Promise<string[]> {
    return this.cartItems.locator(".inventory_item_name").allTextContents();
  }

  /** Get prices of all items in cart */
  async getCartItemPrices(): Promise<number[]> {
    const texts = await this.cartItems
      .locator(".inventory_item_price")
      .allTextContents();
    return texts.map((p) => parseFloat(p.replace("$", "")));
  }

  /** Remove an item from the cart by name */
  async removeItemByName(itemName: string) {
    const item = this.cartItems.filter({
      has: this.page.locator(".inventory_item_name", { hasText: itemName }),
    });
    await item.locator("button").click();
  }

  /** Verify a specific item is in the cart */
  async expectItemInCart(itemName: string) {
    const item = this.cartItems.filter({
      has: this.page.locator(".inventory_item_name", { hasText: itemName }),
    });
    await expect(item).toBeVisible();
  }

  /** Verify cart is empty */
  async expectCartEmpty() {
    await expect(this.cartItems).toHaveCount(0);
  }

  /** Click checkout */
  async proceedToCheckout() {
    await this.checkoutButton.click();
  }

  /** Continue shopping */
  async continueShopping() {
    await this.continueShoppingButton.click();
  }
}
