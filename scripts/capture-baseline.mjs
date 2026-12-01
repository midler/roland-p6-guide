// Capture the text baseline of the old one-page site (or check the new one against it later).
// Usage: node scripts/capture-baseline.mjs http://127.0.0.1:8766 > tests/fixtures/baseline.json
import { chromium } from "@playwright/test";
import { normText, SEED_SCRIPT } from "../tests/text-utils.js";

const BASE = process.argv[2];
if (!BASE) throw new Error("usage: capture-baseline.mjs <old-site-url>");
const browser = await chromium.launch({ executablePath: process.env.P6_CHROMIUM || "/ms-playwright/chromium-1255/chrome-linux64/chrome" });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(SEED_SCRIPT);
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", e => errors.push(e.message));

async function open(hash, storage = {}) {
  await page.goto(BASE + "/");
  await page.evaluate(s => { localStorage.clear(); for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, storage);
  await page.goto("about:blank");
  await page.goto(BASE + "/#" + hash);
  await page.waitForTimeout(150);
}
// Text of an element with the random-dependent blocks (ear variants, diagnosis cases, dice) removed.
const textOf = sel => page.evaluate(([sel, norm]) => {
  const el = document.querySelector(sel); if (!el) return null;
  const c = el.cloneNode(true);
  c.querySelectorAll("nav.subnav, [id^=ear_], [id^=diag_], #diceOut").forEach(x => x.remove());
  return new Function("s", norm)(c.textContent);
}, [sel, normText.toString().replace(/^[^{]*\{|\}$/g, "")]);

const ids = await (async () => { await open("lessons"); return page.evaluate(() => [...new Set([...document.querySelectorAll("a[data-open]")].map(a => a.dataset.open))]); })();
const out = { source: BASE, lessons: {}, pages: {}, search: { cheats: {}, menus: {} } };
// Every lesson id comes from SECTIONS order via the branch pages; collect them all.
const sections = ["lessons", "branch-theory", "branch-beats", "branch-sound", "branch-live", "branch-comp", "branch-g-lofi", "branch-g-amb", "branch-g-dnb", "branch-g-house", "branch-g-dub", "branch-g-ukg", "branch-g-min", "branch-g-disco", "branch-g-jungle", "branch-g-trap", "branch-g-french", "branch-g-electro", "branch-g-ind"];
const all = [];
for (const s of sections) { await open(s); all.push(...await page.evaluate(() => [...document.querySelectorAll("section.view:not([hidden]) details.lesson")].map(d => d.dataset.n))); }
for (const id of [...new Set([...all, ...ids])]) {
  await open("l-" + id);
  const step = await textOf(`details[data-n="${id}"]`);
  const head = await page.evaluate(id => { const s = document.querySelector(`details[data-n="${id}"] summary`); return s ? s.textContent.replace(/\s+/g, " ").trim() : null; }, id);
  await open("l-" + id, { p6full: { [id]: 1 } });
  const whole = await textOf(`details[data-n="${id}"]`);
  out.lessons[id] = { head, step, whole };
}
for (const v of ["start", "panel", "challenges", "cheats", "menus", "about", "videos"]) { await open(v); out.pages[v] = await textOf(`#v-${v}`); }
await open("cheats");
for (const q of ["свинг", "shuffle", "копировать", "сохран", "zzzz"]) { await page.fill("#q", q); out.search.cheats[q] = await page.evaluate(() => document.querySelectorAll("#cheatBody tr").length); }
await open("menus");
for (const q of ["метроном", "vOL", "кассета", "Scatter", "zzzz"]) { await page.fill("#mq", q); out.search.menus[q] = await page.evaluate(() => document.getElementById("mCount").textContent); }
out.errors = errors;
await browser.close();
process.stdout.write(JSON.stringify(out, null, 1) + "\n");
