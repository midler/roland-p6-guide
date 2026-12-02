// Static server for the built site under the GitHub Pages base path, used by the e2e tests (Node only).
// It behaves like Pages: folders serve index.html, a folder without the trailing slash redirects, unknown paths get 404.html with status 404.
// Usage: node scripts/serve-dist.mjs [port]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = +process.argv[2] || 4329, BASE = "/roland-p6-guide/", ROOT = path.resolve("dist");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2", ".ico": "image/x-icon" };
const notFound = res => { const f = path.join(ROOT, "404.html"); const body = fs.existsSync(f) ? fs.readFileSync(f) : "404"; res.writeHead(404, { "Content-Type": TYPES[".html"] }); res.end(body); };

http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, "http://x"); } catch { res.writeHead(400); return res.end("bad request"); }
  let p;
  try { p = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end("bad request"); }
  if (p === BASE.slice(0, -1)) { res.writeHead(301, { Location: BASE }); return res.end(); }
  if (!p.startsWith(BASE)) return notFound(res);
  const f = path.join(ROOT, p.slice(BASE.length));
  if (f !== ROOT && !f.startsWith(ROOT + path.sep)) return notFound(res);
  let file = f;
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!p.endsWith("/")) { res.writeHead(301, { Location: p + "/" + url.search }); return res.end(); }
    file = path.join(f, "index.html");
  }
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return notFound(res);
  const buf = fs.readFileSync(file), type = TYPES[path.extname(file)] || "application/octet-stream";
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
  if (m && (m[1] || m[2])) {
    const s = m[1] ? +m[1] : Math.max(0, buf.length - +m[2]), e = m[1] && m[2] ? Math.min(+m[2], buf.length - 1) : buf.length - 1;
    if (s > e || s >= buf.length) { res.writeHead(416, { "Content-Range": `bytes */${buf.length}` }); return res.end(); }
    res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${s}-${e}/${buf.length}`, "Content-Length": e - s + 1, "Accept-Ranges": "bytes" });
    return res.end(buf.subarray(s, e + 1));
  }
  res.writeHead(200, { "Content-Type": type, "Content-Length": buf.length, "Accept-Ranges": "bytes" });
  res.end(buf);
}).listen(PORT, "127.0.0.1", () => console.log(`serving dist on http://127.0.0.1:${PORT}${BASE}`));
