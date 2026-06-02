/**
 * 📦 Product Test Data
 *
 * Real product names from SauceDemo, used across multiple test files.
 * Change once here, applies everywhere.
 */
export const PRODUCTS = {
  backpack: {
    name: "Sauce Labs Backpack",
    price: 29.99,
    id: "sauce-labs-backpack",
  },
  bikeLight: {
    name: "Sauce Labs Bike Light",
    price: 9.99,
    id: "sauce-labs-bike-light",
  },
  boltTShirt: {
    name: "Sauce Labs Bolt T-Shirt",
    price: 15.99,
    id: "sauce-labs-bolt-t-shirt",
  },
  fleeceJacket: {
    name: "Sauce Labs Fleece Jacket",
    price: 49.99,
    id: "sauce-labs-fleece-jacket",
  },
  onesie: {
    name: "Sauce Labs Onesie",
    price: 7.99,
    id: "sauce-labs-onesie",
  },
  redTShirt: {
    name: "Test.allTheThings() T-Shirt (Red)",
    price: 15.99,
    id: "test-allthethings-t-shirt-red",
  },
} as const;

export const ALL_PRODUCT_NAMES = Object.values(PRODUCTS).map((p) => p.name);

/**
 * 🛍️ Checkout Customer Data
 */
export const CHECKOUT_DATA = {
  valid: {
    firstName: "Ahmed",
    lastName: "Khan",
    postalCode: "75001",
  },
  anotherValid: {
    firstName: "Sara",
    lastName: "Ali",
    postalCode: "10001",
  },
  missingFirstName: {
    firstName: "",
    lastName: "Doe",
    postalCode: "12345",
  },
  missingLastName: {
    firstName: "John",
    lastName: "",
    postalCode: "12345",
  },
  missingPostalCode: {
    firstName: "John",
    lastName: "Doe",
    postalCode: "",
  },
} as const;

/**
 * 🔃 Sort options
 */
export const SORT_OPTIONS = {
  nameAZ: "az",
  nameZA: "za",
  priceLowHigh: "lohi",
  priceHighLow: "hilo",
} as const;
