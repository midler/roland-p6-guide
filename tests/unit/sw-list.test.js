import { describe, it, expect } from "vitest";
import { swList } from "../../src/lib/sw-list.js";

describe("files the service worker caches", () => {
  it("pages as folder URLs, assets, icons and manifest go first; recordings separately", () => {
    const files = ["index.html", "l/04/index.html", "_astro/a.js", "audio/x.mp3", "404.html", "en/404.html", "en/l/04/index.html", "sw.js", "icon-192.png", "manifest.webmanifest", "_astro/a.js.map"];
    expect(swList(files)).toEqual({
      core: ["./", "404.html", "_astro/a.js", "en/404.html", "en/l/04/", "icon-192.png", "l/04/", "manifest.webmanifest"],
      audio: ["audio/x.mp3"],
    });
  });
});
