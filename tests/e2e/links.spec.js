import { test, expect } from "@playwright/test";
import { ALL_PAGES } from "./pages.js";
import { lessons } from "../../src/data/lessons.js";

const ROOT = "/roland-p6-guide/";
const IDS = new Set(lessons.map(l => l.n));

// Every link inside the site leads to a built page, and a #fragment to an element on it; no «#view» links are left over.
test("every internal link works", async ({ page, request }) => {
  test.setTimeout(300_000);
  const targets = new Map(); // url without hash -> set of fragments
  const problems = [];
  for (const p of ALL_PAGES) {
    await page.goto(p);
    const hrefs = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map(a => [a.getAttribute("href"), a.href, a.dataset.open || null, a.closest("[data-scroll]") ? 1 : 0]));
    for (const [raw, abs, open] of hrefs) {
      const u = new URL(abs);
      if (u.origin !== new URL(page.url()).origin) continue;
      if (raw === "#") continue; // skip link handled by script
      if (/^#(start|panel|lessons|skills|tracks|recipes|challenges|cheats|menus|about|videos|branch-|l-)/.test(raw)) problems.push(`${p}: old link ${raw}`);
      if (!u.pathname.startsWith(ROOT)) problems.push(`${p}: outside base ${raw}`);
      if (open && !IDS.has(open)) problems.push(`${p}: data-open to unknown lesson ${open}`);
      const key = u.origin + u.pathname;
      if (!targets.has(key)) targets.set(key, new Set());
      if (u.hash && !/^#(s\d+|full)$/.test(u.hash)) targets.get(key).add(decodeURIComponent(u.hash.slice(1)));
    }
  }
  for (const [url, frags] of targets) {
    const res = await request.get(url);
    if (res.status() !== 200) { problems.push(`${url}: HTTP ${res.status()}`); continue; }
    if (!frags.size) continue;
    await page.goto(url);
    for (const f of frags) if (!(await page.evaluate(id => !!document.getElementById(id), f))) problems.push(`${url}#${f}: no such element`);
  }
  expect(problems).toEqual([]);
});

test("an unknown address renders the not-found page with the start content", async ({ page }) => {
  await page.goto("l/zzz/");
  await expect(page).toHaveTitle("Страница не найдена · Тренажёр Roland P-6");
  await expect(page.locator("#v-start")).toBeVisible();
  await expect(page.locator("body")).toContainText("Страница не найдена");
});

test("«О приборе: нет звука» from the cheat sheet opens the block on the other page", async ({ page }) => {
  await page.goto("cheats/");
  await page.fill("#q", "нет звука");
  await page.locator("a[data-scroll=helpNow]").first().click();
  await expect(page).toHaveURL(/\/about\/#helpNow$/);
  await expect(page.locator("#helpNow")).toBeInViewport();
});
