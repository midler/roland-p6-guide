import { defineConfig } from "@playwright/test";

// The machine ships Chromium build 1255; point Playwright at it instead of downloading a browser.
const executablePath = process.env.P6_CHROMIUM || "/ms-playwright/chromium-1255/chrome-linux64/chrome";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4321/roland-p6-guide/",
    launchOptions: { executablePath },
  },
  webServer: {
    command: "npm run preview",
    url: "http://127.0.0.1:4321/roland-p6-guide/",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
