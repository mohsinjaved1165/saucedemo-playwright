import { Page, Locator, expect } from "@playwright/test";

/**
 * 📦 ProductDetailPage — Page Object Model
 *
 * Represents the individual product detail page (/inventory-item.html).
 */
export class ProductDetailPage {
  readonly page: Page;

  readonly productName: Locator;
  readonly productDescription: Locator;
  readonly productPrice: Locator;
  readonly addToCartButton: Locator;
  readonly removeButton: Locator;
  readonly backButton: Locator;
  readonly productImage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productName        = page.locator(".inventory_details_name");
    this.productDescription = page.locator(".inventory_details_desc");
    this.productPrice       = page.locator(".inventory_details_price");
    this.addToCartButton    = page.locator('[data-test="add-to-cart"]');
    this.removeButton       = page.locator('[data-test^="remove"]');
    this.backButton         = page.locator('[data-test="back-to-products"]');
    this.productImage       = page.locator(".inventory_details_img");
  }

  async expectDetailPageLoaded() {
    await expect(this.page).toHaveURL(/inventory-item/);
    await expect(this.productName).toBeVisible();
  }

  async getProductName(): Promise<string> {
    return (await this.productName.textContent()) ?? "";
  }

  async getProductPrice(): Promise<string> {
    return (await this.productPrice.textContent()) ?? "";
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  async removeFromCart() {
    await this.removeButton.click();
  }

  async goBack() {
    await this.backButton.click();
  }
}
