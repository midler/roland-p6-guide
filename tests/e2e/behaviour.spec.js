import { test, expect } from "@playwright/test";
import { freshPage, watchErrors } from "./helpers.js";

// The remaining scenarios of the stage-1 baseline (old-behave.json), on the new addresses.
test("tabs and sub-menus lead to pages; Back returns", async ({ page }) => {
  await freshPage(page);
  await page.goto("./");
  for (const [tab, url, title, lcd] of [["Уроки", "lessons/", "Уроки", "LESn"], ["Панель", "panel/", "Панель", "PAnL"], ["Задания", "challenges/", "Задания", "PLAY"], ["Справка", "cheats/", "Шпаргалка", "HELP"]]) {
    await page.click(`nav.tabs a:has-text("${tab}")`);
    await expect(page).toHaveURL(new RegExp(url + "$"));
    await expect(page).toHaveTitle(title + " · Тренажёр Roland P-6");
    await expect(page.locator("#lcdHero")).toHaveText(lcd);
  }
  await page.goto("lessons/");
  await page.click('nav.subnav a:has-text("Навыки")');
  await expect(page).toHaveURL(/skills\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/lessons\/$/);
});

test("panel: holding SHIFT, a control's description, Escape releases", async ({ page }) => {
  const errors = watchErrors(page);
  await freshPage(page);
  await page.goto("panel/");
  const modes = page.locator("#modes button");
  await expect(modes.first()).toHaveAttribute("aria-pressed", "true");
  await modes.nth(1).click();
  await expect(modes.nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.click('#device [data-id="tempo"]');
  await expect(page.locator("#detail")).toContainText("Точная подстройка темпа по 0,1.");
  await page.keyboard.press("Escape");
  await expect(modes.first()).toHaveAttribute("aria-pressed", "true");
  errors.check();
});

test("panel on a phone: the description opens as a sheet and Escape closes it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await freshPage(page);
  await page.goto("panel/");
  await expect(page.locator("nav.tabs")).toHaveCSS("position", "fixed");
  await page.click('#device [data-id="tempo"]');
  await expect(page.locator("#detail")).toHaveClass(/sheet/);
  await page.keyboard.press("Escape");
  await expect(page.locator("#detail")).not.toHaveClass(/sheet/);
  const smallest = await page.evaluate(() => Math.min(...[...document.querySelectorAll("nav.tabs a, #modes button")].map(e => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); })));
  expect(smallest).toBeGreaterThanOrEqual(44);
});

test("challenges: dice and filters with the old counts", async ({ page }) => {
  await freshPage(page);
  await page.goto("challenges/");
  const before = await page.locator("#diceOut").textContent();
  await page.click("#roll");
  await expect(page.locator("#diceOut")).not.toHaveText(before);
  const want = { "Все": "Сделано заданий: 0 из 29", "Встроенные": "В этом фильтре сделано 0 из 3 · всего 0 из 29", "Запись": "В этом фильтре сделано 0 из 7 · всего 0 из 29", "Сцена": "В этом фильтре сделано 0 из 1 · всего 0 из 29" };
  for (const [f, text] of Object.entries(want)) {
    await page.click(`#chFilters button:has-text("${f}")`);
    await expect(page.locator("#chCount")).toHaveText(text);
  }
});

test("a dashed term opens its explanation and Escape closes it", async ({ page }) => {
  await freshPage(page);
  await page.goto("challenges/");
  const term = page.locator("button.term:visible").first();
  await term.click();
  await expect(term).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(term).toHaveAttribute("aria-expanded", "false");
  await expect(term).toBeFocused();
});

test("the first Tab reaches «К содержимому», Enter jumps to the content", async ({ page }) => {
  await freshPage(page);
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(page.locator("a.skip")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#v-start h2").first()).toBeFocused();
});

test("reduced motion turns smooth scrolling off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("lessons/");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
});
