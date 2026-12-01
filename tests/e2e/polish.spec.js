import { test, expect } from "@playwright/test";
import { freshPage, watchErrors } from "./helpers.js";
import { lessons } from "../../src/data/lessons.js";

// Fixes of the problems found in the stage 1/5 audits; each test failed before its fix.

test("panel hint names the real frame colour (orange), not turquoise", async ({ page }) => {
  await freshPage(page);
  await page.goto("panel/");
  await page.click("#modes button:nth-child(2)");
  const hint = await page.locator(".modehint").textContent();
  expect(hint).toContain("оранжев");
  expect(hint).not.toContain("бирюз");
});

test("device codes and key chips are marked as not translatable, also the ones drawn by script", async ({ page }) => {
  await freshPage(page, { p6full: { "04": 1 } });
  const bad = [];
  for (const p of ["./", "panel/", "cheats/", "menus/", "l/04/", "lessons/"]) {
    await page.goto(p);
    await page.waitForTimeout(150);
    const n = await page.evaluate(() => [...document.querySelectorAll("kbd, .lcd")].filter(e => !e.closest("[translate=no]")).length);
    if (n) bad.push(`${p}: ${n} elements`);
  }
  expect(bad).toEqual([]);
});

test("the tab of the current section is marked current, but only the page itself is «page»", async ({ page }) => {
  await page.goto("l/04/");
  const tab = page.locator("nav.tabs a", { hasText: "Уроки" });
  await expect(tab).toHaveAttribute("aria-current", "true");
  await page.goto("lessons/");
  await expect(tab).toHaveAttribute("aria-current", "page");
  await expect(page.locator("nav.subnav a", { hasText: "Путь" })).toHaveAttribute("aria-current", "page");
  await page.goto("s/g-lofi/");
  await expect(tab).toHaveAttribute("aria-current", "true");
  await expect(page.locator("nav.subnav a", { hasText: "Собери трек" })).toHaveAttribute("aria-current", "true");
  await page.goto("videos/");
  await expect(page.locator("nav.tabs a", { hasText: "Справка" })).toHaveAttribute("aria-current", "true");
  await expect(page.locator("nav.subnav a", { hasText: "Видео" })).toHaveAttribute("aria-current", "page");
});

test("the current tab keeps its highlight whether it is the page or the section", async ({ page }) => {
  for (const [url, tab] of [["lessons/", "Уроки"], ["l/04/", "Уроки"], ["videos/", "Справка"]]) {
    await page.goto(url);
    const bg = await page.locator("nav.tabs a", { hasText: tab }).evaluate(a => getComputedStyle(a).backgroundColor);
    const other = await page.locator("nav.tabs a", { hasText: "Панель" }).evaluate(a => getComputedStyle(a).backgroundColor);
    expect(bg, url).not.toBe(other);
  }
});

test("base lessons do not repeat «Путь» as a crumb under the active «Путь» pill", async ({ page }) => {
  await page.goto("l/04/");
  await expect(page.locator("a.crumb")).toHaveCount(0);
  await page.goto("l/31/");
  await expect(page.locator("a.crumb")).toHaveCount(1);
});

test("whole-lesson mode offers one «next lesson» link, not two", async ({ page }) => {
  await freshPage(page, { p6full: { "04": 1 } });
  await page.goto("l/04/");
  const links = await page.evaluate(() => [...document.querySelectorAll('a[href$="/l/05/"]')].filter(a => a.offsetParent).length);
  expect(links).toBe(1);
});

test("a lesson row has a readable name and a hover state", async ({ page }) => {
  await freshPage(page, { p6done: { "04-0": 1 } });
  await page.goto("lessons/");
  const row = page.locator('#lessonList a.lrow[href$="/l/04/"]');
  const name = await row.getAttribute("aria-label");
  const t = lessons.find(l => l.n === "04").t;
  expect(name).toBe(`Урок 04 · ${t}, ≈ 2 занятия по 30 минут, пройдено 1 из 12 шагов`);
  const rest = await row.evaluate(a => getComputedStyle(a).backgroundColor);
  await row.hover();
  expect(await row.evaluate(a => getComputedStyle(a).backgroundColor)).not.toBe(rest);
});
