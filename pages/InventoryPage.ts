import { Page, Locator, expect } from "@playwright/test";

/**
 * 🛍️ InventoryPage — Page Object Model
 *
 * Represents the products listing page (/inventory.html).
 * All product browsing, sorting, and cart-add actions live here.
 */
export class InventoryPage {
  readonly page: Page;

  readonly title: Locator;
  readonly productItems: Locator;
  readonly sortDropdown: Locator;
  readonly cartBadge: Locator;
  readonly cartIcon: Locator;
  readonly hamburgerMenu: Locator;
  readonly menuLogout: Locator;
  readonly menuResetAppState: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title           = page.locator(".title");
    this.productItems    = page.locator(".inventory_item");
    this.sortDropdown    = page.locator('[data-test="product-sort-container"]');
    this.cartBadge       = page.locator(".shopping_cart_badge");
    this.cartIcon        = page.locator(".shopping_cart_link");
    this.hamburgerMenu   = page.locator("#react-burger-menu-btn");
    this.menuLogout      = page.locator("#logout_sidebar_link");
    this.menuResetAppState = page.locator("#reset_sidebar_link");
  }

  /** Verify we landed on the inventory page */
  async expectInventoryPageLoaded() {
    await expect(this.page).toHaveURL(/inventory/);
    await expect(this.title).toHaveText("Products");
  }

  /** Get total count of products visible */
  async getProductCount(): Promise<number> {
    return this.productItems.count();
  }

  /** Add a product to cart by its name */
  async addProductToCartByName(productName: string) {
    const product = this.page.locator(".inventory_item", {
      has: this.page.locator(".inventory_item_name", { hasText: productName }),
    });
    await product.locator("button").click();
  }

  /** Remove a product from cart by its name */
  async removeProductFromCartByName(productName: string) {
    const product = this.page.locator(".inventory_item", {
      has: this.page.locator(".inventory_item_name", { hasText: productName }),
    });
    await product.locator("button").click();
  }

  /** Get the price of a product by name */
  async getProductPrice(productName: string): Promise<string> {
    const product = this.page.locator(".inventory_item", {
      has: this.page.locator(".inventory_item_name", { hasText: productName }),
    });
    return product.locator(".inventory_item_price").textContent() ?? "";
  }

  /** Sort products by a given option value */
  async sortProductsBy(option: "az" | "za" | "lohi" | "hilo") {
    await this.sortDropdown.selectOption(option);
  }

  /** Get all product names in current order */
  async getAllProductNames(): Promise<string[]> {
    return this.productItems.locator(".inventory_item_name").allTextContents();
  }

  /** Get all product prices as numbers */
  async getAllProductPrices(): Promise<number[]> {
    const priceTexts = await this.productItems
      .locator(".inventory_item_price")
      .allTextContents();
    return priceTexts.map((p) => parseFloat(p.replace("$", "")));
  }

  /** Click on a product name to open detail page */
  async clickOnProduct(productName: string) {
    await this.page
      .locator(".inventory_item_name", { hasText: productName })
      .click();
  }

  /** Get current cart badge count (returns 0 if no badge) */
  async getCartCount(): Promise<number> {
    const visible = await this.cartBadge.isVisible();
    if (!visible) return 0;
    const text = await this.cartBadge.textContent();
    return parseInt(text ?? "0");
  }

  /** Navigate to cart */
  async goToCart() {
    await this.cartIcon.click();
  }

  /** Logout via hamburger menu */
  async logout() {
    await this.hamburgerMenu.click();
    await this.menuLogout.click();
  }

  /** Reset app state via hamburger menu */
  async resetAppState() {
    await this.hamburgerMenu.click();
    await this.menuResetAppState.click();
    await this.hamburgerMenu.click(); // close menu
  }
}
