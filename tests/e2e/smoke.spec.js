// The only browser tests that run in CI: deploy.yml does not publish the site when they fail.
// The server answers 200 even when the client script dies, so check what the script draws.
import { test, expect } from "@playwright/test";

const DRAWN = [
  ["", "#plan *"],
  ["l/04/", "#lessonHost li"],
  ["lessons/", "#lessonList a"],
  ["panel/", "#device *"],
  ["cheats/", "#cheatBody *"],
];

for (const lang of ["", "en/"]) for (const [path, sel] of DRAWN)
  test(`/${lang}${path} runs without errors and draws ${sel}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    const res = await page.goto("./" + lang + path);
    expect(res.status()).toBe(200);
    await expect(page.locator(sel).first()).toBeAttached({ timeout: 10_000 });
    expect(errors).toEqual([]);
  });
