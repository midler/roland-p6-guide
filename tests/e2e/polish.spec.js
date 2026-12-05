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
  expect(name).toBe(`Урок 04 · ${t}, уровень 2, ≈ 2 занятия по 30 минут, пройдено 1 из 12 шагов`);
  const rest = await row.evaluate(a => getComputedStyle(a).backgroundColor);
  await row.hover();
  expect(await row.evaluate(a => getComputedStyle(a).backgroundColor)).not.toBe(rest);
});

// Antigravity review of PR #61.
test("finishing the last step in whole-lesson mode still leaves one «next lesson» link", async ({ page }) => {
  const steps = {}; const n = lessons.find(l => l.n === "04").steps.length;
  for (let i = 0; i < n - 1; i++) steps[`04-${i}`] = 1;
  await freshPage(page, { p6full: { "04": 1 }, p6done: steps });
  await page.goto("l/04/");
  const links = () => page.evaluate(() => [...document.querySelectorAll('a[href$="/l/05/"]')].filter(a => a.offsetParent).length);
  expect(await links()).toBe(1);
  await page.locator(`#lessonHost li[data-si="${n - 1}"] input`).check();
  await expect(page.locator("#lessonHost .donecard")).toBeVisible();
  expect(await links()).toBe(1);
});

test("the section-end note does not jump to the top of a lesson when a step is unticked", async ({ page }) => {
  const n = lessons.find(l => l.n === "08").steps.length; const steps = {};
  for (let i = 0; i < n; i++) steps[`08-${i}`] = 1;
  await freshPage(page, { p6full: { "08": 1 }, p6done: steps });
  await page.goto("l/08/");
  await page.locator('#lessonHost li[data-si="0"] input').uncheck();
  const topFirst = await page.evaluate(() => document.querySelector("#lessonHost .lbody").firstElementChild.className);
  expect(topFirst).not.toContain("nextles");
});

test("the label under the panel is not drawn in an off-palette colour", async ({ page }) => {
  await page.goto("panel/");
  const inline = await page.evaluate(() => [...document.querySelectorAll('[style*="#8f98a5"]')].length);
  expect(inline).toBe(0);
});

test("sub-menu and phone tab highlight the current section", async ({ page }) => {
  await page.goto("l/31/");
  const sub = page.locator("nav.subnav a", { hasText: "Собери трек" }), other = page.locator("nav.subnav a", { hasText: "Навыки" });
  expect(await sub.evaluate(a => getComputedStyle(a).backgroundColor)).not.toBe(await other.evaluate(a => getComputedStyle(a).backgroundColor));
  await page.setViewportSize({ width: 390, height: 844 });
  const cur = page.locator("nav.tabs a", { hasText: "Уроки" }), plain = page.locator("nav.tabs a", { hasText: "Панель" });
  expect(await cur.locator("svg").evaluate(s => getComputedStyle(s).backgroundColor)).not.toBe(await plain.locator("svg").evaluate(s => getComputedStyle(s).backgroundColor));
});

test("opened challenge grids keep touch-sized cells", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("challenges/");
    const sums = await page.locator("#chList details.chgrid > summary").count();
    expect(sums).toBeGreaterThan(0);
    for (let i = 0; i < sums; i++) await page.locator("#chList details.chgrid > summary").nth(i).click();
    const small = await page.evaluate(() => [...document.querySelectorAll("#chList details.chgrid[open] button.cell")].map(c => c.getBoundingClientRect()).filter(r => r.width > 0 && (r.width < 24 || r.height < 24)).length);
    expect(small, `${width}px`).toBe(0);
  }
});

// Antigravity re-review of PR #61.
test("finishing a lesson in step mode moves focus to the next-lesson link that is on the page", async ({ page }) => {
  const n = lessons.find(l => l.n === "04").steps.length; const steps = {};
  for (let i = 0; i < n - 1; i++) steps[`04-${i}`] = 1;
  await freshPage(page, { p6done: steps, p6focus: { "04": n - 1 } });
  await page.goto("l/04/");
  await page.locator("#lessonHost [data-fnext]").click();
  const verify = page.locator("#lessonHost .verify [data-fnext], #lessonHost [data-vok]");
  if (await verify.count()) await verify.first().click();
  await expect(page.locator("#lessonHost .donecard")).toBeVisible();
  const where = await page.evaluate(() => { const a = document.activeElement; return a && a.tagName === "A" ? a.getAttribute("href") + "|" + !!a.offsetParent : String(a && a.tagName); });
  expect(where).toBe("/roland-p6-guide/l/05/|true");
});

test("a broken #ctl-/#mq- fragment does not stop the page from starting", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("panel/#ctl-%");
  await page.goto("menus/#mq-%");
  await expect(page.locator("#menuList .menu").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("the section-end note is the last thing of the lesson, not missing", async ({ page }) => {
  const n = lessons.find(l => l.n === "08").steps.length; const steps = {};
  for (let i = 0; i < n; i++) steps[`08-${i}`] = 1;
  await freshPage(page, { p6full: { "08": 1 }, p6done: steps });
  await page.goto("l/08/");
  await page.locator('#lessonHost li[data-si="0"] input').uncheck();
  const last = await page.evaluate(() => document.querySelector("#lessonHost .lbody").lastElementChild.className);
  expect(last).toContain("nextles");
});

test("the label under the panel is drawn, in the palette colour", async ({ page }) => {
  await page.goto("panel/");
  const c = await page.locator("#device ~ span.small, .devwrap ~ * span.small, span.small", { hasText: "Сзади ещё выключатель POWER" }).first().evaluate(e => getComputedStyle(e).color);
  expect(c).toBe("rgb(154, 163, 178)");
});
