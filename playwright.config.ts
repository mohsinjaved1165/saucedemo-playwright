import { defineConfig, devices } from "@playwright/test";

/**
 * 🎭 Playwright Configuration
 * Central config for all test settings, browsers, reporters
 */
export default defineConfig({
  // Directory where tests are located
  testDir: "./tests",

  // Run tests in parallel for speed
  fullyParallel: true,

  // Fail the build on CI if test.only is accidentally left
  forbidOnly: !!process.env.CI,

  // Retry failed tests (2 times on CI, 0 locally)
  retries: process.env.CI ? 2 : 0,

  // Use 4 parallel workers on CI, default locally
  workers: process.env.CI ? 4 : undefined,

  // ───── REPORTERS ─────
  reporter: [
    // Pretty console output
    ["list"],
    // Built-in Playwright HTML report
    ["html", { outputFolder: "playwright-report", open: "never" }],
    // Allure report (npm i allure-playwright)
    ["allure-playwright", {
      detail: true,
      outputFolder: "allure-results",
      suiteTitle: false,
      links: {
        issue: { urlTemplate: "https://jira.example.com/browse/%s" },
        tms: { urlTemplate: "https://tms.example.com/case/%s" },
      },
    }],
    // JUnit for CI integration
    ["junit", { outputFile: "test-results/junit.xml" }],
  ],

  // ───── GLOBAL TEST SETTINGS ─────
  use: {
    // Base URL — all page.goto('/') calls will use this
    baseURL: "https://www.saucedemo.com",

    // Capture screenshot on failure
    screenshot: "only-on-failure",

    // Record video on first retry
    video: "on-first-retry",

    // Capture trace on first retry (opens in Playwright Trace Viewer)
    trace: "on-first-retry",

    // Viewport size
    viewport: { width: 1280, height: 720 },

    // Wait up to 30s for actions
    actionTimeout: 30_000,

    // Wait up to 30s for navigations
    navigationTimeout: 30_000,
  },

  // ───── BROWSERS ─────
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
    // Mobile viewports
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
    },
    {
      name: "Mobile Safari",
      use: { ...devices["iPhone 13"] },
    },
  ],

  // Output folder for videos, screenshots, traces
  outputDir: "test-results/",

  // Global timeout per test
  timeout: 60_000,

  // Global expect timeout
  expect: {
    timeout: 10_000,
  },
});
