import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { loadDict, sources, extract, translate, translator } from "../../scripts/i18n.mjs";
import fs from "node:fs";

describe("English address and logic", () => {
  let lang, urls, text, videos;
  beforeAll(async () => {
    vi.stubEnv("BASE_URL", "/roland-p6-guide/en/");
    vi.resetModules();
    [lang, urls, text, videos] = await Promise.all([import("../../src/lib/lang.js"), import("../../src/lib/urls.js"), import("../../src/lib/text.js"), import("../../src/data/videos.js")]);
  });
  afterAll(() => { vi.unstubAllEnvs(); vi.resetModules(); });

  it("pages live under en/, files at the site root", () => {
    expect(lang.LANG).toBe("en");
    expect(urls.lessonUrl("04", { step: 2 })).toBe("/roland-p6-guide/en/l/04/#s3");
    expect(urls.assetUrl("audio/x.mp3")).toBe("/roland-p6-guide/audio/x.mp3");
    expect(lang.otherUrl("/roland-p6-guide/en/l/04/")).toBe("/roland-p6-guide/l/04/");
    expect(lang.otherUrl("/roland-p6-guide/en/")).toBe("/roland-p6-guide/");
  });
  it("only 1 is singular", () => {
    expect([1, 2, 5, 11, 21, 101].map(n => text.plural(n, "step", "steps", "steps"))).toEqual(["step", "steps", "steps", "steps", "steps", "steps"]);
  });
  it("Russian videos come last and are marked", () => {
    const langs = videos.vidGroups.map(g => g.lang || "");
    expect(langs).toEqual(["", "", "ru", "ru"]);
    expect(videos.inRussian(videos.vidGroups[2].items[0][1])).toBe(true);
    expect(videos.inRussian(videos.vidGroups[0].items[0][1])).toBe(false);
  });
});

describe("Russian site", () => {
  it("links to the English copy and keeps the video order", async () => {
    vi.resetModules();
    const { LANG, otherUrl } = await import("../../src/lib/lang.js");
    const { vidGroups, inRussian } = await import("../../src/data/videos.js");
    expect(LANG).toBe("ru");
    expect(otherUrl("/roland-p6-guide/l/04/")).toBe("/roland-p6-guide/en/l/04/");
    expect(vidGroups.map(g => g.lang || "")).toEqual(["ru", "ru", "", ""]);
    expect(inRussian(vidGroups[0].items[0][1])).toBe(false);
  });
});

describe("dictionary against the Russian text", () => {
  const dict = loadDict();
  const used = new Set(sources().flatMap(f => extract(f, fs.readFileSync(f, "utf8"))));
  const lines = pairs => pairs.map(([ru, en]) => `${ru}\n→ ${en}`);
  const count = (s, re) => (s.match(re) || []).sort().join(" ");
  const prose = Object.entries(dict).filter(([ru]) => !ru.startsWith("/"));

  it("has every string of the site and nothing stale", () => {
    expect([...used].filter(s => !(s in dict))).toEqual([]);
    expect(Object.keys(dict).filter(s => !used.has(s))).toEqual([]);
  });
  it("keeps button presses and display values", () => {
    expect(lines(prose.filter(([ru, en]) => count(ru, /\[[^\]]+\]|⟨[^⟩]+⟩/g) !== count(en, /\[[^\]]+\]|⟨[^⟩]+⟩/g)))).toEqual([]);
  });
  // On purpose: a corrected lesson number, and «16-х» written in words.
  const fixed = ru => ru.replace("нужен экспорт (урок 00)", "нужен экспорт (урок 01)").replace("аккорд на 16-х", "аккорд");
  it("keeps numbers", () => {
    const nums = s => count(s.replace(/\{\d+\}/g, "").replace(/(\d),(?=\d)/g, "$1.").replace(/P-?6/g, ""), /\d+(?:\.\d+)?/g);
    expect(lines(prose.filter(([ru, en]) => nums(fixed(ru)) !== nums(en)))).toEqual([]);
  });
  it("leaves no Russian except the way back", () => {
    expect(Object.values(dict).filter(s => /[а-яё]/i.test(s)).sort()).toEqual(["RU, Русская версия", "Читать по-русски"]);
  });
  it("translated scripts still parse", async () => {
    const { default: ts } = await import("typescript");
    for (const f of sources().filter(f => f.endsWith(".js"))) {
      const out = ts.transpileModule(translate(f, fs.readFileSync(f, "utf8"), translator(f, dict)), { reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.Latest, module: ts.ModuleKind.ESNext, allowJs: true }, fileName: f });
      expect(out.diagnostics.map(d => f + ": " + d.messageText)).toEqual([]);
    }
  });
});
