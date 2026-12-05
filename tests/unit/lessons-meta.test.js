import { describe, it, expect } from "vitest";
import { lessonNav } from "../../src/lib/lessons-meta.js";
import { lessons } from "../../src/data/lessons.js";

describe("previous / next lesson inside a section", () => {
  it("first lesson of the base course has no previous one", () => expect(lessonNav("00")).toEqual({ prev: null, next: "01", section: "base" }));
  it("last lesson of the base course has no next one", () => expect(lessonNav("08")).toEqual({ prev: "07", next: null, section: "base" }));
  it("genre track lessons follow the section order", () => expect(lessonNav("31")).toEqual({ prev: "30", next: "32", section: "g-lofi" }));
  it("unknown lesson", () => expect(lessonNav("zz")).toBe(null));
});

// The lesson rows render a level chip from l.lv without a fallback, so every lesson needs one.
describe("lesson levels", () => {
  it("every lesson has a level L1–L5 for the row chip", () => {
    for (const l of lessons) expect(l.lv, `урок ${l.n}`).toMatch(/^L[1-5]$/);
  });
});
