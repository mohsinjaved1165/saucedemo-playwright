# 🎭 SauceDemo Playwright Framework

> Enterprise-grade test automation framework built with **Playwright + TypeScript**, featuring Page Object Model, custom fixtures, Allure reporting, screenshots, and videos.

---

## 📁 Project Structure

```
saucedemo-playwright/
├── tests/                    # Test files (one per feature area)
│   ├── login.spec.ts         # 10 login scenarios
│   ├── inventory.spec.ts     # 11 inventory/product tests
│   ├── cart.spec.ts          # 8 cart tests
│   ├── checkout.spec.ts      # 10 checkout tests
│   └── e2e.spec.ts           # 6 full end-to-end journeys
│
├── pages/                    # Page Object Models (POM)
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   ├── CheckoutPage.ts
│   └── ProductDetailPage.ts
│
├── fixtures/
│   └── index.ts              # Custom test fixtures (pre-logged-in sessions)
│
├── test-data/
│   ├── users.ts              # All test user credentials
│   └── products.ts           # Product data + checkout data
│
├── utils/
│   └── helpers.ts            # Reusable utility functions
│
├── .github/workflows/
│   └── playwright.yml        # CI/CD GitHub Actions pipeline
│
├── playwright.config.ts      # Main Playwright configuration
├── tsconfig.json             # TypeScript configuration
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repo
git clone <your-repo-url>
cd saucedemo-playwright

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

### Running Tests

```bash
# Run all tests (headless)
npm test

# Run with visible browser
npm run test:headed

# Run with Playwright UI (interactive mode)
npm run test:ui

# Run only login tests
npm run test:login

# Run only E2E tests
npm run test:e2e

# Debug mode (step through)
npm run test:debug
```

---

## 📊 Reports

### Playwright HTML Report
```bash
npm run report
# Opens: playwright-report/index.html
```

### Allure Report
```bash
# Generate + open
npm run allure:generate
npm run allure:open

# Or serve live
npm run allure:serve
```

---

## 🏗️ Framework Architecture

### 1. Page Object Model (POM)
Each page of the application has its own class in `/pages/`.
- **Why?** If a selector changes, you fix it in ONE place — not across 50 tests.
- Each class exposes clean methods like `login()`, `addProductToCart()`, `checkout()`

### 2. Custom Fixtures (`/fixtures/index.ts`)
Fixtures are reusable test setups. Instead of writing login code in every test:
```typescript
// Without fixture (repeated in every test 😩)
test("my test", async ({ page }) => {
  await page.goto("/");
  await page.fill("#username", "standard_user");
  await page.fill("#password", "secret_sauce");
  await page.click("#login-button");
  // ... now write the actual test
});

// With fixture (clean 😍)
test("my test", async ({ authenticatedPage }) => {
  // Already logged in! Start testing immediately.
});
```

### 3. Test Data (`/test-data/`)
All credentials, product names, and form data live here.
- Change once → applies everywhere
- No "magic strings" scattered across tests

### 4. Utilities (`/utils/helpers.ts`)
Shared helper functions: sorting validators, price calculators, screenshot helpers.

---

## 🧪 Test Coverage

| Suite | Tests | Coverage |
|-------|-------|----------|
| Login | 10 | Valid login, invalid credentials, locked user, empty fields, logout, auth redirect |
| Inventory | 11 | Product count, sorting (A-Z, Z-A, price), add/remove cart, navigation |
| Cart | 8 | Add items, remove items, price verification, persistence |
| Checkout | 10 | Step 1 validation, Step 2 summary, price math (tax), order complete |
| E2E | 6 | Full purchase journeys, security, session management |
| **Total** | **45** | |

---

## 🌐 Multi-Browser Support

Tests run on:
- ✅ Chromium (Chrome/Edge)
- ✅ Firefox
- ✅ WebKit (Safari)
- ✅ Mobile Chrome (Pixel 5)
- ✅ Mobile Safari (iPhone 13)

---

## 🎥 Artifacts on Failure

On test failure, Playwright automatically captures:
- **Screenshots** — full page capture
- **Videos** — full test recording
- **Trace files** — open with `npx playwright show-trace trace.zip`

---

## 🔧 Configuration Highlights (`playwright.config.ts`)

```typescript
retries: process.env.CI ? 2 : 0,     // Auto-retry on CI
workers: process.env.CI ? 4 : auto,   // Parallel execution
screenshot: "only-on-failure",         // Screenshots on failure
video: "on-first-retry",              // Video on retry
trace: "on-first-retry",              // Trace on retry
```

---

## 🏷️ Test Tags (Allure)

Tests are tagged for filtering:
- `smoke` — critical path, run on every deployment
- `regression` — full regression suite
- `e2e` — end-to-end journeys
- `negative` — error/failure scenarios
- `validation` — form validation
- `security` — auth/access tests

---

## 🤝 Interview Talking Points

1. **"Why Page Object Model?"** — Separation of concerns; test logic vs page structure. Single source of truth for locators.

2. **"Why Fixtures?"** — DRY principle. Shared setup/teardown. Typed, reusable, composable.

3. **"How do you handle flakiness?"** — Playwright's auto-wait, retries in config, `actionTimeout`, `navigationTimeout`.

4. **"How does your CI/CD work?"** — GitHub Actions runs tests on every PR across 3 browsers, uploads Allure + HTML reports as artifacts.

5. **"How do you verify pricing?"** — `calculateExpectedTotal()` utility computes expected tax (8%) and total, then `toBeCloseTo()` handles floating point comparison.

6. **"What's the difference between your test suites?"** — Unit-style tests (login.spec) test single features. E2E tests (e2e.spec) test complete user journeys across all layers.

