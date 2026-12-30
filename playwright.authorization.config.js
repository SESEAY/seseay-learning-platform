import { defineConfig } from "@playwright/test";
import regression from "./playwright.config.js";

export default defineConfig({
  ...regression,
  testDir: "./tests/authorization",
  outputDir: "playwright-artifacts/authorization",
  reporter: [["list"], ["html", { outputFolder: "playwright-authorization-report", open: "never" }]]
});
