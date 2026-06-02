/**
 * 👤 Test Users
 *
 * SauceDemo provides multiple test user types, each with different behaviors.
 * Centralizing them here means if credentials ever change, we fix ONE file.
 */
export const USERS = {
  /** Normal working user — all features work correctly */
  standard: {
    username: "standard_user",
    password: "secret_sauce",
    displayName: "Standard User",
  },

  /** This user is blocked from logging in */
  lockedOut: {
    username: "locked_out_user",
    password: "secret_sauce",
    displayName: "Locked Out User",
  },

  /** Some product images are broken for this user */
  problemUser: {
    username: "problem_user",
    password: "secret_sauce",
    displayName: "Problem User",
  },

  /** Login is slow for this user (simulates network issues) */
  performanceGlitch: {
    username: "performance_glitch_user",
    password: "secret_sauce",
    displayName: "Performance Glitch User",
  },

  /** Another variant with errors */
  errorUser: {
    username: "error_user",
    password: "secret_sauce",
    displayName: "Error User",
  },

  /** Visual differences for this user */
  visualUser: {
    username: "visual_user",
    password: "secret_sauce",
    displayName: "Visual User",
  },

  /** Invalid credentials for negative testing */
  invalid: {
    username: "wrong_user",
    password: "wrong_password",
    displayName: "Invalid User",
  },
} as const;

export type UserKey = keyof typeof USERS;
