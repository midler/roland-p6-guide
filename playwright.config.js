import fs from "node:fs";
import { defineConfig } from "@playwright/test";

// P6_CHROMIUM, then the Chromium shipped with the old work machine, then the one from `npx playwright install chromium` (CI).
const shipped = "/ms-playwright/chromium-1255/chrome-linux64/chrome";
const executablePath = process.env.P6_CHROMIUM || (fs.existsSync(shipped) ? shipped : undefined);

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4329/roland-p6-guide/",
    launchOptions: { executablePath },
  },
  webServer: {
    // Own port and a plain Node server: another project's dev server on 4321 and its astro processes must not interfere with the tests.
    command: "node scripts/serve-dist.mjs 4329",
    url: "http://127.0.0.1:4329/roland-p6-guide/",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
