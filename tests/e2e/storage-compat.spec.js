import { test, expect } from "@playwright/test";

// Progress saved by the old one-page site (same keys, same JSON) shows up on the new pages.
const OLD = {
  p6done: { "04-0": 1, "04-1": 1 },
  p6focus: { "01": 0, "00": 0, "02": 0, "03": 0, "04": 2, "05": 0, "06": 0, "07": 0, "08": 0 },
  p6last: "04",
  p6mig02: 1,
  p6mig06b: 1,
  p6open: ["04"],
  p6grid: { g04_0: [{ s: [3, 7, 11, 15, 1] }, { s: [5, 13] }, { s: [1, 5, 9, 13] }] },
  p6chd: { 0: 1 },
  p6chf: "Все",
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(s => { if (!sessionStorage.getItem("__seeded")) { localStorage.clear(); for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); sessionStorage.setItem("__seeded", "1"); } }, OLD);
});

test("old marks, current step and grid edits are kept", async ({ page }) => {
  await page.goto("l/04/");
  await expect(page.locator('#lessonHost details[data-n="04"] .fpos')).toContainText("Шаг 3 из 12 · готово 2");
  await page.evaluate(() => { localStorage.setItem("p6full", '{"04":1}'); localStorage.removeItem("p6focus"); });
  await page.reload();
  await expect(page.locator('#lessonHost li[data-si="0"] input')).toBeChecked();
  await expect(page.locator('#lessonHost li[data-si="1"] input')).toBeChecked();
  await expect(page.locator('#g04_0 button.cell[aria-label="Хэт, шаг 1"]')).toHaveAttribute("aria-pressed", "true");
  await page.goto("lessons/");
  await expect(page.locator("#ptext")).toContainText("2 из 82 шагов");
  await page.goto("challenges/");
  await expect(page.locator("#chCount")).toContainText("Сделано заданий: 1 из 29");
  expect(await page.evaluate(() => localStorage.getItem("p6open"))).toBe(null);
  expect(await page.evaluate(() => localStorage.getItem("p6mig-open"))).toBe("1");
});

test("a progress code copied on the old site loads on the new one", async ({ page }) => {
  await page.evaluate(() => 0);
  await page.goto("lessons/");
  await page.evaluate(() => { localStorage.setItem("p6done", "{}"); });
  await page.reload();
  await page.click("details.ptools summary");
  await page.click("#loadCodeBtn");
  await page.fill("#codeText", "P6:eyJkIjpbIjA0LTAiLCIwNC0xIl0sImMiOltdfQ==");
  await page.click("#codeApply");
  await expect(page.locator("#codeMsg")).toHaveText("Загружено, новых отметок: 2.");
  expect(await page.evaluate(() => localStorage.getItem("p6done"))).toBe('{"04-0":1,"04-1":1}');
});
