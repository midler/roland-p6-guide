import { ROOT } from "./lang.js";

// Site addresses. BASE_URL is "/roland-p6-guide/" on GitHub Pages.
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export function assetUrl(path) { return ROOT + path; }
export function pageUrl(view) { return view === "start" ? BASE : BASE + view + "/"; }
export function sectionUrl(id) { return id === "base" ? pageUrl("lessons") : BASE + "s/" + id + "/"; }
export function lessonUrl(id, opt = {}) {
  return BASE + "l/" + id + "/" + (opt.full ? "#full" : opt.step != null ? "#s" + (opt.step + 1) : "");
}
// "#s3" -> step index 2; "#full" -> the «all pads busy» block. The caller checks the index against the lesson.
export function parseLessonHash(hash) {
  if (hash === "#full") return { s: null, full: true };
  const m = /^#s([1-9]\d*)$/.exec(hash);
  return { s: m ? +m[1] - 1 : null, full: false };
}
