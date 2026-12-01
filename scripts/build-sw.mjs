// After `astro build`: write dist/sw.js with every built page, asset and recording, versioned by a content hash.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { swList } from "../src/lib/sw-list.js";

const DIST = "dist";
const FONT_CSS = "https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700&family=Manrope:wght@400;500;700&family=JetBrains+Mono:wght@500;700&display=swap";
const files = fs.readdirSync(DIST, { recursive: true }).map(f => f.split(path.sep).join("/")).filter(f => fs.statSync(path.join(DIST, f)).isFile()).sort();
const { core, audio } = swList(files);
const hash = crypto.createHash("sha256");
for (const f of files) if (f !== "sw.js") { hash.update(f); hash.update(fs.readFileSync(path.join(DIST, f))); }
const config = [
  `const CACHE = "p6-${hash.digest("hex").slice(0, 12)}";`,
  `const CORE = ${JSON.stringify(core)};`,
  `const FONT_CSS = ${JSON.stringify(FONT_CSS)};`,
  `const AUDIO = ${JSON.stringify(audio)};`,
].join("\n");
const tpl = fs.readFileSync(new URL("./sw.template.js", import.meta.url), "utf8");
if (!tpl.includes("/*CONFIG*/")) throw new Error("sw.template.js has no /*CONFIG*/ marker");
fs.writeFileSync(path.join(DIST, "sw.js"), tpl.replace("/*CONFIG*/", config));
console.log(`sw.js: ${core.length} files + ${audio.length} recordings`);
