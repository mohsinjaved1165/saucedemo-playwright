import { Page } from "@playwright/test";

/**
 * 🛠️ Test Utilities
 *
 * Reusable helper functions shared across test files.
 */

/**
 * Take a labeled screenshot and attach to report
 */
export async function takeScreenshot(page: Page, name: string): Promise<void> {
  await page.screenshot({
    path: `test-results/screenshots/${name}-${Date.now()}.png`,
    fullPage: true,
  });
}

/**
 * Wait for a toast/notification to appear and disappear
 */
export async function waitForNotification(page: Page, text: string): Promise<void> {
  await page.locator(`text=${text}`).waitFor({ state: "visible" });
  await page.locator(`text=${text}`).waitFor({ state: "hidden" });
}

/**
 * Verify an array is sorted in ascending order
 */
export function isSortedAscending(arr: (string | number)[]): boolean {
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] > arr[i + 1]) return false;
  }
  return true;
}

/**
 * Verify an array is sorted in descending order
 */
export function isSortedDescending(arr: (string | number)[]): boolean {
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] < arr[i + 1]) return false;
  }
  return true;
}

/**
 * Calculate expected total (subtotal + 8% tax)
 */
export function calculateExpectedTotal(subtotal: number): {
  tax: number;
  total: number;
} {
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  return { tax, total };
}

/**
 * Retry a flaky assertion up to N times
 */
export async function retryAction<T>(
  fn: () => Promise<T>,
  retries = 3,
  delay = 500
): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise((res) => setTimeout(res, delay));
    }
  }
  throw new Error("retryAction: exhausted retries");
}

/**
 * Generate a random integer between min and max (inclusive)
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Measure page load time in milliseconds
 */
export async function measurePageLoad(page: Page, url: string): Promise<number> {
  const start = Date.now();
  await page.goto(url);
  const end = Date.now();
  return end - start;
}
