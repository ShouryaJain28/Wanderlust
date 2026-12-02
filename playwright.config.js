require("dotenv").config();
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:8080",
    headless: true,
  },
  webServer: {
    command: "npm start",
    url: "http://127.0.0.1:8080/listings",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  reporter: [["list"], ["html", { open: "never" }]],
});
