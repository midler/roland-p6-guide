import { test, expect } from "@playwright/test";
import { freshPage, watchErrors } from "./helpers.js";
import { lessons } from "../../src/data/lessons.js";

// Findings of the stage-5 review that were accepted; each test failed before its fix.

test("links that open a lesson carry the lesson address (middle-click, copy link, no JS)", async ({ page }) => {
  await freshPage(page);
  const bad = [];
  for (const p of ["./", "videos/", "lessons/", "cheats/", "s/g-lofi/", "l/04/"]) {
    await page.goto(p);
    const links = await page.evaluate(() => [...document.querySelectorAll("a[data-open]")].map(a => [a.dataset.open, a.dataset.step || null, a.getAttribute("href")]));
    for (const [id, step, href] of links) {
      const want = "/roland-p6-guide/l/" + id + "/" + (step != null ? "#s" + (+step + 1) : "");
      if (href !== want) bad.push(`${p}: ${href} instead of ${want}`);
    }
  }
  expect(bad).toEqual([]);
});

test("a lesson page opens at the top, focus not moved, nothing to fold", async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("l/04/");
  await expect(page.locator("#lessonHost details[data-n='04']")).toHaveAttribute("open", "");
  expect(await page.evaluate(() => [scrollY, document.activeElement.tagName])).toEqual([0, "BODY"]);
  await expect(page.locator("nav.subnav")).toBeInViewport();
  await page.goto("l/31/");
  await expect(page.locator("a.crumb")).toBeInViewport();
  await page.goto("l/04/");
  await page.locator("#lessonHost details[data-n='04'] > summary").click();
  await expect(page.locator("#lessonHost details[data-n='04']")).toHaveAttribute("open", "");
  await page.locator("#lessonHost details[data-n='04'] > summary").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#lessonHost details[data-n='04']")).toHaveAttribute("open", "");
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("#lessonHost .lesson>summary"), "::after").display)).toBe("none");
});

test("the lesson title is the page's h2", async ({ page }) => {
  await page.goto("l/31/");
  const t = lessons.find(l => l.n === "31").t;
  await expect(page.locator("h2").first()).toHaveText(`ЛФ2 · ${t}`);
});

test("prev/next buttons keep a gap between arrow and text on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("l/31/");
  const gaps = await page.evaluate(() => [...document.querySelectorAll("nav.lessonnav a")].map(a => {
    const arrow = a.querySelector("span[aria-hidden]").getBoundingClientRect();
    const r = document.createRange(); const t = [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); r.selectNodeContents(t);
    const text = [...r.getClientRects()].filter(x => x.width > 0);
    const textBox = { left: Math.min(...text.map(x => x.left)), right: Math.max(...text.map(x => x.right)) };
    return Math.round(arrow.left >= textBox.right ? arrow.left - textBox.right : textBox.left - arrow.right);
  }));
  for (const g of gaps) expect(g).toBeGreaterThanOrEqual(4);
});

test("the breadcrumb is only as wide as its text", async ({ page }) => {
  await page.goto("l/31/");
  const w = await page.locator("a.crumb").evaluate(a => a.getBoundingClientRect().width);
  expect(w).toBeLessThan(200);
});

test("two tabs: a mark set in one tab is kept when the other tab saves", async ({ context }) => {
  const a = await context.newPage(), b = await context.newPage();
  await a.goto("l/04/"); await a.evaluate(() => { localStorage.clear(); localStorage.setItem("p6full", '{"04":1,"05":1}'); });
  await a.reload(); await b.goto("l/05/");
  await a.locator('#lessonHost li[data-si="0"] input').check();
  await b.locator('#lessonHost li[data-si="0"] input').check();
  const done = JSON.parse(await b.evaluate(() => localStorage.getItem("p6done")));
  expect(Object.keys(done).sort()).toEqual(["04-0", "05-0"]);
  await a.locator('#lessonHost li[data-si="0"] input').uncheck();
  const after = JSON.parse(await a.evaluate(() => localStorage.getItem("p6done")));
  expect(Object.keys(after)).toEqual(["05-0"]);
});

test("Back to a cached page refreshes progress without reloading it", async ({ page }) => {
  const errors = watchErrors(page);
  await freshPage(page);
  await page.goto("lessons/");
  await page.evaluate(() => {
    window.__notReloaded = true;
    localStorage.setItem("p6done", '{"04-0":1,"04-1":1}');
    dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect(page.locator("#ptext")).toContainText("2 из 82 шагов");
  expect(await page.evaluate(() => window.__notReloaded)).toBe(true);
  errors.check();
});

test("pages are cached by the service worker install only, not rewritten while browsing", async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).length)).toBe(1);
  await page.reload(); // controlled by the worker from here on
  const key = new URL("l/04/", page.url()).href;
  await page.evaluate(async k => { const c = await caches.open((await caches.keys())[0]); await c.delete(k); }, key);
  await page.goto("l/04/");
  await page.waitForTimeout(500);
  expect(await page.evaluate(async k => !!(await (await caches.open((await caches.keys())[0])).match(k)), key)).toBe(false);
});
