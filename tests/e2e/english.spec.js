import { test, expect } from "@playwright/test";
import { freshPage, watchErrors } from "./helpers.js";
import { ALL_PAGES } from "./pages.js";

const SITE = "/roland-p6-guide/";
// What a page must share with its Russian original, whatever the word order: presses, display values, step names, grids, controls, lesson links.
const facts = page => page.evaluate(site => {
  const all = (sel, f) => [...document.querySelectorAll("main " + sel)].filter(e => !e.closest("[id^=ear_],[id^=diag_],#diceOut")).map(f).sort();
  const text = e => e.textContent.trim();
  return {
    kbd: all("kbd", text), lcd: all(".lcd", text), // The Russian text reads "8t" as step 8; the English one does not.
    stepk: all(".stepk", e => (e.nextSibling && /^t\b/.test(e.nextSibling.data || "") ? "" : text(e))).filter(Boolean),
    cells: all(".cell", e => [e.dataset.g, e.dataset.r, e.dataset.i, e.className].join(" ")),
    steps: all("ol.steps>li", e => e.dataset.si || "part"), controls: all("button:not(.term):not(.pt),input", () => 1).length,
    links: all("a[href]", e => e.href.replace(location.origin + site + "en/", location.origin + site)),
  };
}, SITE);

// Every page: no Russian outside the language switch, same facts as the Russian page, links stay in the English version.
const SHARDS = 6;
for (let s = 0; s < SHARDS; s++) test(`English pages match the Russian ones, part ${s + 1} of ${SHARDS}`, async ({ page }) => {
  test.setTimeout(240_000);
  const errors = watchErrors(page), problems = [];
  await freshPage(page);
  for (const p of ALL_PAGES.filter((_, i) => i % SHARDS === s)) {
    await page.goto(SITE + p);
    const ru = await facts(page);
    await page.goto(SITE + "en/" + p);
    const en = await facts(page);
    for (const k in ru) if (JSON.stringify(ru[k]) !== JSON.stringify(en[k])) {
      const miss = [].concat(ru[k]).filter(x => ![].concat(en[k]).includes(x)), extra = [].concat(en[k]).filter(x => ![].concat(ru[k]).includes(x));
      problems.push(`${p} ${k}: ${[].concat(ru[k]).length} → ${[].concat(en[k]).length}; missing ${miss.slice(0, 5)}; extra ${extra.slice(0, 5)}`);
    }
    problems.push(...await page.evaluate(([p, site]) => {
      const bad = [], cyr = /[а-яё]/i;
      if (document.documentElement.lang !== "en") bad.push("lang");
      if (cyr.test(document.title)) bad.push("title");
      const w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const n = w.currentNode, el = n.nodeType === 3 ? n.parentElement : n;
        if (el.closest('[lang="ru"],script,style')) continue;
        if (n.nodeType === 3) { if (cyr.test(n.data) || /undefined|\bNaN\b|\{\d\}/.test(n.data)) bad.push(n.data.trim().slice(0, 80)); }
        else for (const a of n.attributes) if (cyr.test(a.value) || /undefined/.test(a.value)) bad.push(a.name + "=" + a.value.slice(0, 80));
      }
      for (const a of document.querySelectorAll("a[href]:not([data-lang])")) if (a.origin === location.origin && !a.pathname.startsWith(site + "en/")) bad.push("leaves English: " + a.getAttribute("href"));
      return bad.map(b => `${p}: ${b}`);
    }, [p, SITE]));
  }
  expect(problems).toEqual([]);
  errors.check();
});

test("the switch opens the same lesson and step, and the choice is suggested later", async ({ page }) => {
  await freshPage(page);
  await page.goto("l/04/#s3");
  await expect(page.locator("#langHint")).toBeHidden();
  await page.locator("[data-fnext]").first().click(); // on to step 4: the address still says #s3
  await page.click(".langs a");
  await expect(page).toHaveURL(/\/en\/l\/04\/#s4$/);
  await expect(page.locator("li.cur")).toHaveAttribute("data-si", "3");
  await expect(page.locator("#langHint")).toBeHidden();
  await page.goto("cheats/");
  await expect(page.locator("#langHint a")).toHaveText(/Read in English/);
  await page.click("#langHint button");
  await expect(page.locator("#langHint")).toBeHidden();
  await page.goto("en/cheats/");
  await page.click("#langHint a");
  await expect(page).toHaveURL(/roland-p6-guide\/cheats\/$/);
});

test("the suggestion appears on a page restored by the Back button", async ({ page }) => {
  await freshPage(page);
  await page.goto("lessons/");
  await expect(page.locator("#langHint")).toBeHidden();
  await page.evaluate(() => { localStorage.setItem("p6lang", '"en"'); dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })); });
  await expect(page.locator("#langHint")).toBeVisible();
});

test("marks and the progress code are shared", async ({ page }) => {
  await freshPage(page, { p6done: { "05-0": 1, "05-1": 1 } });
  await page.goto("lessons/");
  await page.locator("details.ptools summary").click();
  await page.click("#copyCode");
  const code = await page.inputValue("#codeText");
  await page.goto("en/lessons/");
  await expect(page.locator('.lesson a[href$="/l/05/"] .lcount')).toHaveText(/^2 \//);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('.lesson a[href$="/l/05/"] .lcount')).toHaveText(/^0 \//);
  await page.locator("details.ptools summary").click();
  await page.click("#loadCodeBtn");
  await page.fill("#codeText", code);
  await page.click("#codeApply");
  await expect(page.locator("#codeMsg")).toHaveText("Loaded, new checkmarks: 2.");
  await expect(page.locator('.lesson a[href$="/l/05/"] .lcount')).toHaveText(/^2 \//);
});

test("an unknown English address shows the English not-found page", async ({ page }) => {
  await page.goto("en/l/zzz/");
  await expect(page).toHaveURL(/\/en\/404\.html$/);
  await expect(page.locator("#v-start h2").first()).toHaveText("Page not found");
  await page.click(".langs a");
  await expect(page).toHaveURL(/\/roland-p6-guide\/$/);
});

test("search understands English words", async ({ page }) => {
  await page.goto("en/cheats/");
  for (const q of ["swing", "save", "delete", "metronome", "copy", "saving", "deleting", "unmute", "loud", "quiet", "bpm"]) {
    await page.fill("#q", q);
    expect(await page.locator("#cheatBody tr td:nth-child(3)").count(), q).toBeGreaterThan(0);
  }
  for (const q of ["no sound", "can't hear", "don't hear"]) {
    await page.fill("#q", q);
    await expect(page.locator("#cheatBody"), q).toContainText("About the P-6");
  }
  await page.goto("en/menus/");
  await page.fill("#mq", "metronome");
  await expect(page.locator("#mCount")).toHaveText(/^Items found: [1-9]/);
});

test("step mode finds the grid of a step", async ({ page }) => {
  await freshPage(page);
  for (const lang of ["", "en/"]) {
    await page.goto(lang + "l/04/#s3");
    await expect(page.locator(".lref.autogrid .seq.pick")).toHaveCount(1);
  }
});

test("Russian videos are marked in English lessons and listed last", async ({ page }) => {
  await page.goto("en/l/16/");
  await expect(page.locator(".srcs a", { hasText: "in Russian" }).first()).toBeAttached();
  await expect(page.getByText("Idea from the video")).toContainText("in Russian");
  await page.goto("en/videos/");
  const heads = await page.locator("#vidList h2").allTextContents();
  expect(heads[0]).toMatch(/English/);
  await page.goto("l/16/");
  await expect(page.locator(".srcs a", { hasText: "in Russian" })).toHaveCount(0);
});

test("one visit to the Russian site is enough for the English one offline", async ({ page, context }) => {
  await page.goto("./");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto("en/l/45/");
  await expect(page.locator('#lessonHost details[data-n="45"]')).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goto("en/l/zzz/");
  await expect(page.locator("#v-start h2").first()).toHaveText("Page not found");
  await context.setOffline(false);
});
