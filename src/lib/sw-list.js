// What the offline cache keeps, from the list of built files (paths relative to dist/).
// Pages are cached under their folder URL ("l/04/"), the start page as "./". Recordings are cached best-effort, separately.
export function swList(files) {
  const core = [], audio = [];
  for (const f of files) {
    if (f.startsWith("audio/") && f.endsWith(".mp3")) audio.push(f);
    else if (f === "index.html") core.push("./");
    else if (f.endsWith("/index.html")) core.push(f.slice(0, -"index.html".length));
    else if (f === "404.html" || f === "en/404.html") core.push(f);
    else if (f === "sw.js" || f.endsWith(".map") || f.endsWith(".html")) continue;
    else core.push(f);
  }
  return { core: core.sort(), audio: audio.sort() };
}
