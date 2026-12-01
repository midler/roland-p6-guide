import { expect } from "@playwright/test";
import { SEED_SCRIPT } from "../text-utils.js";
import baseline from "../fixtures/baseline.json" with { type: "json" };

export { baseline };

// Same seed and empty storage on every document, like the baseline capture.
export async function freshPage(page, storage = {}) {
  await page.addInitScript(SEED_SCRIPT);
  await page.addInitScript(s => { if (!sessionStorage.getItem("__seeded")) { localStorage.clear(); for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); sessionStorage.setItem("__seeded", "1"); } }, storage);
}

// Collects page errors, console errors and failed responses; call check() at the end of a test.
export function watchErrors(page) {
  const errs = [];
  page.on("pageerror", e => errs.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text()); });
  page.on("response", r => { if (r.status() >= 400) errs.push(`http ${r.status()} ${r.url()}`); });
  return { errs, check: () => expect(errs).toEqual([]) };
}

// Text of an element without sub-menus and random-dependent blocks, whitespace collapsed (as in the baseline).
export function textOf(page, sel) {
  return page.evaluate(sel => {
    const el = document.querySelector(sel); if (!el) return null;
    const c = el.cloneNode(true);
    c.querySelectorAll("nav.subnav, [id^=ear_], [id^=diag_], #diceOut").forEach(x => x.remove());
    return c.textContent.replace(/\s+/g, " ").trim();
  }, sel);
}
