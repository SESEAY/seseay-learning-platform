import { defineConfig } from "@playwright/test";
import regression from "./playwright.config.js";

export default defineConfig({
  ...regression,
  testDir: "./tests/deployment",
  use: {
    ...regression.use,
    browserName: "chromium",
    baseURL: "https://localhost",
    // Caddy issues a certificate from its local CA for localhost.
    ignoreHTTPSErrors: true
  }
});
