// Re-capture the text baseline fixture from the BUILT new site (path routing), e.g. after an
// intentional lesson-text change. The sibling capture-baseline.mjs targets the old one-page
// hash-URL site and does not work here. Lesson ids come from src/data/lessons.js, so a new
// lesson gets a baseline entry (and e2e text coverage) automatically.
// Safe to run as `node scripts/capture-baseline-paths.mjs > tests/fixtures/baseline.json`:
// the fixture is never read, so the shell's redirect truncation is harmless.
// Usage: npm run build, then `node scripts/serve-dist.mjs 4329 &`, then the command above.
// Gotcha: localStorage is cleared before every page, so the one-time 00/01 swap migration would
// re-run and flip p6full marks mid-capture (lesson 01 comes out in step mode). The script seeds
// p6mig-swap=1 to keep migrations quiet.
import { fileURLToPath } from "node:url";
import path from "node:path";
import { chromium } from "@playwright/test";
import { lessons } from "../src/data/lessons.js";
import { normText, SEED_SCRIPT } from "../tests/text-utils.js";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BASE = "http://127.0.0.1:4329/roland-p6-guide/";
const browser = await chromium.launch({ executablePath: process.env.P6_CHROMIUM || "/ms-playwright/chromium-1255/chrome-linux64/chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(SEED_SCRIPT);
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", e => errors.push(e.message));

async function open(url, storage = {}) {
  await page.goto(BASE);
  await page.evaluate(s => { localStorage.clear(); for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); localStorage.setItem("p6mig-swap", "1"); }, storage);
  await page.goto("about:blank");
  await page.goto(BASE + url);
  await page.waitForTimeout(150);
}
const textOf = sel => page.evaluate(([sel, norm]) => {
  const el = document.querySelector(sel); if (!el) return null;
  const c = el.cloneNode(true);
  c.querySelectorAll("nav.subnav, [id^=ear_], [id^=diag_], #diceOut").forEach(x => x.remove());
  return new Function("s", norm)(c.textContent);
}, [sel, normText.toString().replace(/^[^{]*\{|\}$/g, "")]);

const out = { source: BASE, lessons: {}, pages: {}, search: { cheats: {}, menus: {} } };
for (const { n: id } of lessons) {
  await open(`l/${id}/`);
  const step = await textOf(`details[data-n="${id}"]`);
  const head = await page.evaluate(id => { const s = document.querySelector(`details[data-n="${id}"] summary`); return s ? s.textContent.replace(/\s+/g, " ").trim() : null; }, id);
  await open(`l/${id}/`, { p6full: { [id]: 1 } });
  const whole = await textOf(`details[data-n="${id}"]`);
  out.lessons[id] = { head, step, whole };
}
for (const v of ["start", "panel", "challenges", "cheats", "menus", "about", "videos"]) {
  const url = { start: "", panel: "panel/", challenges: "challenges/", cheats: "cheats/", menus: "menus/", about: "about/", videos: "videos/" }[v];
  await open(url);
  out.pages[v] = await textOf(`#v-${v}`);
}
await open("cheats/");
for (const q of ["свинг", "shuffle", "копировать", "сохран", "zzzz"]) { await page.fill("#q", q); out.search.cheats[q] = await page.evaluate(() => document.querySelectorAll("#cheatBody tr").length); }
await open("menus/");
for (const q of ["метроном", "vOL", "кассета", "Scatter", "zzzz"]) { await page.fill("#mq", q); out.search.menus[q] = await page.evaluate(() => document.getElementById("mCount").textContent); }
out.errors = errors;
await browser.close();
process.stdout.write(JSON.stringify(out, null, 1) + "\n");
