import { test, expect } from "@playwright/test";

// One worker context per test: the service worker and caches belong to the browser context.
test("service worker replaces old caches and keeps every page and recording offline", async ({ page, context }) => {
  await page.goto("./");
  // A cache left by the old one-page version must be removed when the new worker activates.
  await page.evaluate(async () => { const c = await caches.open("p6-oldversion"); await c.put("old", new Response("x")); });
  await page.reload();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).join(","))).toMatch(/^p6-[0-9a-f]{12}$/);
  // Wait until the install step has stored the recordings too.
  await expect.poll(async () => page.evaluate(async () => {
    const c = await caches.open((await caches.keys())[0]);
    return (await c.keys()).filter(r => r.url.endsWith(".mp3")).length;
  }), { timeout: 30_000 }).toBe(10);

  await context.setOffline(true);
  await page.goto("l/45/"); // never opened before
  await expect(page.locator('#lessonHost details[data-n="45"]')).toBeVisible();
  await page.goto("videos/");
  await expect(page.locator("#offNote")).toBeVisible();
  await page.goto("l/34/");
  const ready = await page.evaluate(async () => {
    const a = document.querySelector("audio"); if (!a) return "no audio";
    a.preload = "auto"; a.load();
    await new Promise(r => { a.oncanplay = r; a.onerror = r; setTimeout(r, 8000); });
    return a.readyState;
  });
  expect(ready).toBe(4);
  await context.setOffline(false);
});
