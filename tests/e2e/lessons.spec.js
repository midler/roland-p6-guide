import { test, expect } from "@playwright/test";
import { baseline, freshPage, watchErrors, textOf } from "./helpers.js";
import { lessons } from "../../src/data/lessons.js";

const IDS = Object.keys(baseline.lessons);

test.describe("every lesson keeps its text", () => {
  for (const id of IDS) {
    test(`lesson ${id}: step mode and whole lesson`, async ({ page }) => {
      const errors = watchErrors(page);
      await freshPage(page);
      await page.goto(`l/${id}/`);
      expect(await textOf(page, `#lessonHost details[data-n="${id}"]`), "step mode").toBe(baseline.lessons[id].step);
      await page.evaluate(id => { localStorage.setItem("p6full", JSON.stringify({ [id]: 1 })); localStorage.removeItem("p6focus"); }, id);
      await page.reload();
      expect(await textOf(page, `#lessonHost details[data-n="${id}"]`), "whole lesson").toBe(baseline.lessons[id].whole);
      errors.check();
    });
  }
});

test("lesson page: title, display, breadcrumb and prev/next", async ({ page }) => {
  await freshPage(page);
  await page.goto("l/31/");
  await expect(page).toHaveTitle(`ЛФ2 · ${lessons.find(l => l.n === "31").t} · Тренажёр Roland P-6`);
  await expect(page.locator("#lcdHero")).toHaveText("trAc");
  await expect(page.locator('nav.tabs a[aria-current]:not([aria-current="false"])')).toHaveText("Уроки");
  await expect(page.locator("a.crumb")).toHaveAttribute("href", "/roland-p6-guide/s/g-lofi/");
  await expect(page.locator("nav.lessonnav a")).toHaveCount(2);
  await expect(page.locator("nav.lessonnav a").first()).toHaveAttribute("href", "/roland-p6-guide/l/30/");
  await expect(page.locator("nav.lessonnav a").last()).toHaveAttribute("href", "/roland-p6-guide/l/32/");
  await page.goto("l/00/");
  await expect(page.locator("a.crumb")).toHaveCount(0); // base lessons: the active «Путь» pill above already leads there
  await expect(page.locator("nav.lessonnav a")).toHaveCount(1);
});

// Same as the old site: focus starts on the lesson title, arrows move between steps,
// Enter on the current step's checkbox marks the step. On its own page the lesson no longer folds (review finding).
test("step mode keyboard: arrows move, Enter marks the step", async ({ page }) => {
  await freshPage(page);
  await page.goto("l/00/");
  const det = page.locator('#lessonHost details[data-n="00"]'), pos = det.locator(".fpos");
  await expect(pos).toContainText("Шаг 1 из 11");
  await page.keyboard.press("ArrowRight");
  await expect(pos).toContainText("Шаг 2 из 11");
  await page.keyboard.press("ArrowLeft");
  await expect(pos).toContainText("Шаг 1 из 11");
  await det.locator("li.cur input").focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("p6done"))).toBe('{"00-0":1}');
  await det.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(det).toHaveAttribute("open", "");
});

test("ticked steps survive a reload", async ({ page }) => {
  await freshPage(page, { p6full: { "04": 1 } });
  await page.goto("l/04/");
  const box = i => page.locator(`#lessonHost details[data-n="04"] li[data-si="${i}"] input`);
  await box(0).check();
  await box(1).check();
  expect(await page.evaluate(() => localStorage.getItem("p6done"))).toBe('{"04-0":1,"04-1":1}');
  await page.reload();
  await expect(box(0)).toBeChecked();
  await expect(box(1)).toBeChecked();
  await expect(box(2)).not.toBeChecked();
});

test("A/B listening and grid playback", async ({ page }) => {
  const errors = watchErrors(page);
  await freshPage(page, { p6full: { "04": 1 } });
  await page.goto("l/04/");
  const ab = page.locator("#lessonHost button[data-earv]:visible").first();
  await ab.click();
  await expect(ab).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#lessonHost .ear [aria-live]").first()).toContainText("Звучит");
  await page.locator("#lessonHost button[data-earstop]:visible").first().click();
  const play = page.locator('#lessonHost button[data-play="g04_0"]');
  await play.click();
  await expect(play).toContainText("Стоп");
  await play.click();
  await expect(play).toContainText("Слушать");
  await page.locator('#g04_0 button.cell[aria-label="Хэт, шаг 1"]').click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("p6grid"))).toContain("g04_0");
  errors.check();
});

test("deep links: step, «all pads busy» block, a step that does not exist", async ({ page }) => {
  const errors = watchErrors(page);
  await freshPage(page);
  await page.goto("l/04/#s3");
  await expect(page.locator('#lessonHost details[data-n="04"] .fpos')).toContainText("Шаг 3 из");
  await page.goto("l/04/#s99");
  await expect(page.locator('#lessonHost details[data-n="04"]')).toHaveAttribute("open", "");
  errors.check();
});

test("lesson lists link to lesson pages; the Path keeps progress tools", async ({ page }) => {
  const errors = watchErrors(page);
  await freshPage(page, { p6done: { "04-0": 1, "04-1": 1 } });
  await page.goto("lessons/");
  await expect(page.locator('#lessonList a.lrow[href="/roland-p6-guide/l/04/"]')).toHaveCount(1);
  await expect(page.locator("#lessonList details.lesson")).toHaveCount(0);
  await expect(page.locator("#ptext")).toContainText("2 из");
  await page.click("details.ptools summary");
  await page.click("#copyCode");
  await expect(page.locator("#codeMsg")).toHaveText("Скопировано.");
  const code = await page.locator("#codeText").inputValue();
  expect(code.startsWith("P6:")).toBe(true);
  await page.click("#codeClose");
  await page.click("#resetProgress");
  await page.click("#resetYes");
  expect(await page.evaluate(() => localStorage.getItem("p6done"))).toBe("{}");
  await page.click("#undoReset");
  expect(await page.evaluate(() => localStorage.getItem("p6done"))).toBe('{"04-0":1,"04-1":1}');
  await page.goto("s/g-lofi/");
  await expect(page.locator('#branchList a.lrow[href="/roland-p6-guide/l/30/"]')).toHaveCount(1);
  await expect(page.locator("#branchList details.recipebox")).toHaveCount(1);
  errors.check();
});
