// Quality findings of the old one-page site, used as the allowed level for the new site.
// Usage: node scripts/capture-quality.mjs http://127.0.0.1:8766 > tests/fixtures/old-quality.json
import { chromium } from "@playwright/test";
import { measureQuality } from "../tests/quality-measure.js";
import { SECTIONS } from "../src/data/sections.js";
import { lessons } from "../src/data/lessons.js";

const BASE = process.argv[2];
const routes = ["start", "panel", "lessons", "skills", "tracks", "challenges", "cheats", "menus", "about", "videos",
  ...SECTIONS.filter(s => s.id !== "base").map(s => "branch-" + s.id), ...lessons.map(l => "l-" + l.n)];
const browser = await chromium.launch({ executablePath: process.env.P6_CHROMIUM || "/ms-playwright/chromium-1255/chrome-linux64/chrome" });
const all = { lowContrast: new Set(), smallText: new Set(), smallTargets: new Set(), overflow: [] };
for (const [w, h] of [[1440, 900], [390, 844]]) for (const scheme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
  const page = await ctx.newPage();
  for (const r of routes) {
    await page.goto(BASE + "/"); await page.evaluate(() => localStorage.clear());
    await page.goto("about:blank"); await page.goto(BASE + "/#" + r); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(150);
    const q = await page.evaluate(measureQuality);
    for (const k of ["lowContrast", "smallText", "smallTargets"]) q[k].forEach(x => all[k].add(x.replace(/ «.*$/, "")));
    if (q.overflowX) all.overflow.push(`${r} ${w} ${scheme}`);
  }
  await ctx.close();
}
await browser.close();
process.stdout.write(JSON.stringify({ source: BASE, lowContrast: [...all.lowContrast].sort(), smallText: [...all.smallText].sort(), smallTargets: [...all.smallTargets].sort(), overflow: all.overflow }, null, 1) + "\n");
