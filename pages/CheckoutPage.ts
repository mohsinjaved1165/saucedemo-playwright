import { Page, Locator, expect } from "@playwright/test";

/**
 * 💳 CheckoutPage — Page Object Model
 *
 * Covers three checkout steps:
 *  Step 1: Customer information (/checkout-step-one.html)
 *  Step 2: Order summary      (/checkout-step-two.html)
 *  Complete: Order confirmation (/checkout-complete.html)
 */
export class CheckoutPage {
  readonly page: Page;

  // ── Step 1: Customer Info ──
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;
  readonly cancelButton: Locator;

  // ── Step 2: Summary ──
  readonly summaryItems: Locator;
  readonly summarySubtotal: Locator;
  readonly summaryTax: Locator;
  readonly summaryTotal: Locator;
  readonly finishButton: Locator;

  // ── Complete ──
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Step 1
    this.firstNameInput   = page.locator('[data-test="firstName"]');
    this.lastNameInput    = page.locator('[data-test="lastName"]');
    this.postalCodeInput  = page.locator('[data-test="postalCode"]');
    this.continueButton   = page.locator('[data-test="continue"]');
    this.errorMessage     = page.locator('[data-test="error"]');
    this.cancelButton     = page.locator('[data-test="cancel"]');

    // Step 2
    this.summaryItems     = page.locator(".cart_item");
    this.summarySubtotal  = page.locator(".summary_subtotal_label");
    this.summaryTax       = page.locator(".summary_tax_label");
    this.summaryTotal     = page.locator(".summary_total_label");
    this.finishButton     = page.locator('[data-test="finish"]');

    // Complete
    this.completeHeader   = page.locator(".complete-header");
    this.completeText     = page.locator(".complete-text");
    this.backHomeButton   = page.locator('[data-test="back-to-products"]');
  }

  // ──────────────────────────────────────────
  // STEP 1 METHODS
  // ──────────────────────────────────────────

  async expectStep1Loaded() {
    await expect(this.page).toHaveURL(/checkout-step-one/);
    await expect(this.firstNameInput).toBeVisible();
  }

  async fillCustomerInfo(firstName: string, lastName: string, postalCode: string) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async expectStep1Error(text: string) {
    await expect(this.errorMessage).toContainText(text);
  }

  // ──────────────────────────────────────────
  // STEP 2 METHODS
  // ──────────────────────────────────────────

  async expectStep2Loaded() {
    await expect(this.page).toHaveURL(/checkout-step-two/);
    await expect(this.finishButton).toBeVisible();
  }

  async getSummaryItemCount(): Promise<number> {
    return this.summaryItems.count();
  }

  async getSubtotalAmount(): Promise<number> {
    const text = await this.summarySubtotal.textContent() ?? "";
    return parseFloat(text.replace(/[^0-9.]/g, ""));
  }

  async getTaxAmount(): Promise<number> {
    const text = await this.summaryTax.textContent() ?? "";
    return parseFloat(text.replace(/[^0-9.]/g, ""));
  }

  async getTotalAmount(): Promise<number> {
    const text = await this.summaryTotal.textContent() ?? "";
    return parseFloat(text.replace(/[^0-9.]/g, ""));
  }

  async clickFinish() {
    await this.finishButton.click();
  }

  // ──────────────────────────────────────────
  // COMPLETE METHODS
  // ──────────────────────────────────────────

  async expectOrderComplete() {
    await expect(this.page).toHaveURL(/checkout-complete/);
    await expect(this.completeHeader).toHaveText("Thank you for your order!");
  }

  async clickBackHome() {
    await this.backHomeButton.click();
  }
}
