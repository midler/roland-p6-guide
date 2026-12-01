import { describe, it, expect } from "vitest";
import { lessonUrl, sectionUrl, pageUrl, parseLessonHash } from "../../src/lib/urls.js";

describe("page addresses under the GitHub Pages base", () => {
  it("lesson pages", () => {
    expect(lessonUrl("04")).toBe("/roland-p6-guide/l/04/");
    expect(lessonUrl("T1")).toBe("/roland-p6-guide/l/T1/");
    expect(lessonUrl("04", { step: 2 })).toBe("/roland-p6-guide/l/04/#s3");
    expect(lessonUrl("04", { full: true })).toBe("/roland-p6-guide/l/04/#full");
  });
  it("section pages: the base course is the Path page", () => {
    expect(sectionUrl("base")).toBe("/roland-p6-guide/lessons/");
    expect(sectionUrl("g-lofi")).toBe("/roland-p6-guide/s/g-lofi/");
  });
  it("screen pages: start is the site root", () => {
    expect(pageUrl("start")).toBe("/roland-p6-guide/");
    expect(pageUrl("cheats")).toBe("/roland-p6-guide/cheats/");
  });
});

describe("lesson hash", () => {
  it("reads a 1-based step as a 0-based index", () => expect(parseLessonHash("#s3")).toEqual({ s: 2, full: false }));
  it("reads the «all pads busy» jump", () => expect(parseLessonHash("#full")).toEqual({ s: null, full: true }));
  it("ignores anything else", () => {
    for (const h of ["", "#", "#s0", "#sx", "#s", "#s-1", "#s3x"]) expect(parseLessonHash(h), h).toEqual({ s: null, full: false });
  });
});
