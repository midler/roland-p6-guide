import { test, expect } from "@playwright/test";
import { freshPage, watchErrors } from "./helpers.js";

// State the old one-page site carried in memory between its screens must survive a real page change.
const sheet = "#helpSheet";

test("help sheet → «Показать на панели» opens the panel with that control selected", async ({ page }) => {
  const errors = watchErrors(page);
  await freshPage(page);
  await page.goto("./");
  await page.goto("l/04/");
  await page.locator("#lessonHost kbd[data-ctl]:visible").first().click();
  const name = await page.locator(`${sheet} h3`).first().textContent();
  await page.click(`${sheet} a[data-ctlopen]`);
  await expect(page).toHaveURL(/\/panel\//);
  await expect(page.locator("#detail h3").first()).toHaveText(name);
  errors.check();
});

test("help sheet → «Все пункты этого меню» opens the menu page already searched", async ({ page }) => {
  await freshPage(page, { p6full: { "05": 1 } });
  await page.goto("l/04/");
  await page.evaluate(() => localStorage.setItem("p6full", '{"04":1}'));
  await page.reload();
  const code = page.locator("#lessonHost .lcd[data-menu]:visible").first();
  const word = await code.getAttribute("data-menu");
  await code.click();
  await page.click(`${sheet} a[data-mq]`);
  await expect(page).toHaveURL(/\/menus\//);
  await expect(page.locator("#mq")).toHaveValue(word);
  await expect(page.locator("#mCount")).toContainText("Найдено пунктов");
});

test("«Ссылка на шаг» and «Ссылка на урок» give working lesson addresses", async ({ page }) => {
  await freshPage(page);
  await page.goto("l/04/");
  const step = page.locator("#lessonHost a.flink");
  await expect(step).toHaveAttribute("href", "/roland-p6-guide/l/04/#s1");
  await page.keyboard.press("ArrowRight");
  await expect(step).toHaveAttribute("href", "/roland-p6-guide/l/04/#s2");
  await expect(page.locator("#lessonHost a.permalink")).toHaveAttribute("href", "/roland-p6-guide/l/04/");
});

test("a page restored by the Back button shows the latest progress", async ({ page }) => {
  await freshPage(page);
  await page.goto("lessons/");
  // Simulate a back/forward-cache restore: progress changed on another page, then this one is shown again.
  await page.evaluate(() => {
    window.__stale = true;
    localStorage.setItem("p6done", '{"04-0":1,"04-1":1}');
    dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect(page.locator("#ptext")).toContainText("2 из 82 шагов");
});

// Rotating a phone or resizing the window crosses the layout breakpoints (560px, 1200px) on any page.
for (const url of ["l/72/", "lessons/", "./", "cheats/", "challenges/", "panel/"]) {
  test(`crossing layout breakpoints on ${url} raises no errors`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await freshPage(page);
    await page.goto(url);
    for (const width of [390, 800, 1440, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    }
    errors.check();
  });
}
