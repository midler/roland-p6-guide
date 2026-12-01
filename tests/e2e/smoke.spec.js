import { test, expect } from "@playwright/test";

test("built site answers on the base path", async ({ page }) => {
  const res = await page.goto("./");
  expect(res.status()).toBe(200);
});
