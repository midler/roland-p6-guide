// Pixel comparison of old-*.png vs new-*.png in a directory; writes diff-*.png (changed pixels in red) where they differ.
// Usage: node scripts/diff-shots.mjs <dir> [name-filter]
import { chromium } from "@playwright/test";
import fs from "node:fs";

const [dir, filter = ""] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.P6_CHROMIUM || "/ms-playwright/chromium-1255/chrome-linux64/chrome" });
const page = await browser.newPage();
const files = fs.readdirSync(dir).filter(f => f.startsWith("new-") && f.includes(filter)).sort();
for (const f of files) {
  const o = dir + "/" + f.replace(/^new-/, "old-");
  if (!fs.existsSync(o)) { console.log(f, "no old shot"); continue; }
  const res = await page.evaluate(async ([a, b]) => {
    const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
    const [A, B] = await Promise.all([load(a), load(b)]);
    const w = Math.max(A.width, B.width), h = Math.max(A.height, B.height);
    const px = img => { const c = new OffscreenCanvas(w, h), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
    const da = px(A), db = px(B), c = new OffscreenCanvas(w, h), x = c.getContext("2d"), out = x.createImageData(w, h);
    let n = 0, firstY = -1;
    for (let i = 0; i < da.length; i += 4) {
      const d = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
      if (d > 30) { n++; if (firstY < 0) firstY = Math.floor(i / 4 / w); out.data.set([255, 0, 0, 255], i); } else out.data.set([db[i], db[i + 1], db[i + 2], 60], i);
    }
    x.putImageData(out, 0, 0);
    const blob = n ? await c.convertToBlob() : null;
    return { size: [A.width, A.height, B.width, B.height], n, firstY, png: blob ? [...new Uint8Array(await blob.arrayBuffer())] : null };
  }, ["data:image/png;base64," + fs.readFileSync(o).toString("base64"), "data:image/png;base64," + fs.readFileSync(dir + "/" + f).toString("base64")]);
  if (res.png) fs.writeFileSync(dir + "/" + f.replace(/^new-/, "diff-"), Buffer.from(res.png));
  console.log(f.replace(/^new-/, "").padEnd(34), `old ${res.size[0]}x${res.size[1]} new ${res.size[2]}x${res.size[3]}`, res.n ? `DIFF ${res.n}px from y=${res.firstY}` : "same");
}
await browser.close();
