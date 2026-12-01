// Full-page screenshots at 1440 and 390, light and dark, for side-by-side comparison with the old site.
// Usage: node scripts/shots.mjs <outDir> <prefix> <name=url> [<name=url> ...]
import { chromium } from "@playwright/test";
import { SEED_SCRIPT } from "../tests/text-utils.js";

const [out, prefix, ...pairs] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.P6_CHROMIUM || "/ms-playwright/chromium-1255/chrome-linux64/chrome" });
for (const [w, h] of [[1440, 900], [390, 844]]) for (const scheme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
  await ctx.addInitScript(SEED_SCRIPT);
  const page = await ctx.newPage();
  for (const p of pairs) {
    const [name, url] = p.split(/=(.*)/s);
    await page.goto(url); await page.evaluate(() => localStorage.clear()); await page.goto("about:blank");
    await page.goto(url); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${prefix}-${name}-${w}-${scheme}.png`, fullPage: true });
  }
  await ctx.close();
}
await browser.close();
console.log("shots:", pairs.length * 4);
