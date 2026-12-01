import { test, expect } from "@playwright/test";
import { baseline, freshPage, watchErrors, textOf } from "./helpers.js";

const SCREENS = [
  ["start", "./", "Тренажёр Roland P-6", "P-6", "Старт"],
  ["panel", "panel/", "Панель · Тренажёр Roland P-6", "PAnL", "Панель"],
  ["challenges", "challenges/", "Задания · Тренажёр Roland P-6", "PLAY", "Задания"],
  ["cheats", "cheats/", "Шпаргалка · Тренажёр Roland P-6", "HELP", "Справка"],
  ["menus", "menus/", "Меню прибора · Тренажёр Roland P-6", "MEnU", "Справка"],
  ["about", "about/", "О приборе · Тренажёр Roland P-6", "inFo", "Справка"],
  ["videos", "videos/", "Видео · Тренажёр Roland P-6", "vid", "Справка"],
];

for (const [view, url, title, lcd, tab] of SCREENS) {
  test(`${view}: same text as the old site, title, display and tab`, async ({ page }) => {
    const errors = watchErrors(page);
    await freshPage(page);
    await page.goto(url);
    expect(await textOf(page, `#v-${view}`)).toBe(baseline.pages[view]);
    await expect(page).toHaveTitle(title);
    await expect(page.locator("#lcdHero")).toHaveText(lcd);
    await expect(page.locator('nav.tabs a[aria-current]:not([aria-current="false"])')).toHaveText(tab);
    errors.check();
  });
}

test("menu search gives the old counts", async ({ page }) => {
  await freshPage(page);
  await page.goto("menus/");
  for (const [q, want] of Object.entries(baseline.search.menus)) {
    await page.fill("#mq", q);
    await expect(page.locator("#mCount")).toHaveText(want);
  }
});

test("cheat search shows the old number of rows", async ({ page }) => {
  await freshPage(page);
  await page.goto("cheats/");
  for (const [q, want] of Object.entries(baseline.search.cheats)) {
    await page.fill("#q", q);
    await expect(page.locator("#cheatBody tr")).toHaveCount(want);
  }
});
