import { test, expect } from "@playwright/test";
import { measureQuality } from "../quality-measure.js";
import { ALL_PAGES } from "./pages.js";
import old from "../fixtures/old-quality.json" with { type: "json" };

// No new contrast, size or target problems compared with the old site; no sideways scroll; no errors or missing files.
for (const [w, h] of [[1440, 900], [390, 844]]) for (const scheme of ["light", "dark"]) {
  test(`all pages at ${w}px, ${scheme} theme`, async ({ browser }) => {
    test.setTimeout(240_000);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, baseURL: test.info().project.use.baseURL });
    const page = await ctx.newPage();
    const problems = [];
    page.on("pageerror", e => problems.push("pageerror " + e.message));
    page.on("console", m => { if (m.type() === "error") problems.push("console " + m.text()); });
    page.on("response", r => { if (r.status() >= 400) problems.push(`http ${r.status()} ${r.url()}`); });
    for (const p of ALL_PAGES) {
      await page.goto(p);
      await page.evaluate(() => document.fonts.ready);
      const q = await page.evaluate(measureQuality);
      if (q.overflowX) problems.push(`${p}: sideways scroll ${q.overflowX}px`);
      q.lowContrast.forEach(x => problems.push(`${p}: low contrast ${x}`));
      q.smallText.filter(x => !old.smallText.includes(x)).forEach(x => problems.push(`${p}: text under 12px ${x}`));
      q.smallTargets.filter(x => !old.smallTargets.includes(x)).forEach(x => problems.push(`${p}: target under 24px ${x}`));
    }
    await ctx.close();
    expect(problems).toEqual([]);
  });
}
