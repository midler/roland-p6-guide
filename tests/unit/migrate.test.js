import { describe, it, expect } from "vitest";
import { runMigrations } from "../../src/lib/migrate.js";
import { fakeStorage } from "./fake-storage.js";

describe("one-time step-mark migrations (same results as the old inline code)", () => {
  it("lesson 02: marks 8 and above move up by one", () => {
    const ls = fakeStorage({ "p6mig-swap": 1, p6mig06b: 1, p6focus: JSON.stringify({ "02": 9, "04": 2 }) });
    const done = { "02-7": 1, "02-8": 1, "02-10": 1 };
    runMigrations(done);
    expect(done).toEqual({ "02-7": 1, "02-9": 1, "02-11": 1 });
    expect(JSON.parse(ls.get("p6done"))).toEqual(done);
    // the current-step pointer shifts too, so step mode does not land one step off
    expect(JSON.parse(ls.get("p6focus"))).toEqual({ "02": 10, "04": 2 });
    expect(ls.get("p6mig02")).toBe("1");
  });
  it("lesson 00: marks 10 and above move up by one (new practice step)", () => {
    const ls = fakeStorage({ "p6mig-swap": 1, p6mig02: 1, p6mig06b: 1, p6focus: JSON.stringify({ "00": 10, "04": 2 }) });
    const done = { "00-9": 1, "00-10": 1 };
    runMigrations(done);
    expect(done).toEqual({ "00-9": 1, "00-11": 1 });
    expect(JSON.parse(ls.get("p6done"))).toEqual(done);
    // the current-step pointer shifts too, so step mode does not land one step off
    expect(JSON.parse(ls.get("p6focus"))).toEqual({ "00": 11, "04": 2 });
    expect(ls.get("p6mig00")).toBe("1");
  });
  it("lesson 06: old indexes are remapped when an old index ≥ 8 exists", () => {
    const ls = fakeStorage({ "p6mig-swap": 1, p6mig02: 1 });
    const done = { "06-0": 1, "06-2": 1, "06-8": 1, "04-1": 1 };
    runMigrations(done);
    expect(done).toEqual({ "04-1": 1, "06-2": 1, "06-1": 1 });
    expect(ls.get("p6mig06b")).toBe("1");
  });
  it("lesson 06: marks stay when no old index ≥ 8 exists", () => {
    fakeStorage({ "p6mig-swap": 1, p6mig02: 1 });
    const done = { "06-0": 1 };
    runMigrations(done);
    expect(done).toEqual({ "06-0": 1 });
  });
  it("does nothing once both flags are set", () => {
    fakeStorage({ "p6mig-swap": 1, p6mig02: 1, p6mig06b: 1 });
    const done = { "02-8": 1, "06-9": 1 };
    runMigrations(done);
    expect(done).toEqual({ "02-8": 1, "06-9": 1 });
  });
  it("lesson open key: p6open is removed once, other 12 keys untouched", () => {
    const ls = fakeStorage({ "p6mig-swap": 1,
      p6mig02: 1,
      p6mig06b: 1,
      p6open: '["01","04"]',
      p6done: '{"01-1":1}',
      p6focus: '{}',
      p6last: '1',
      p6full: 'false',
      p6chd: '{}',
      p6chf: '{}',
      p6undo: '[]',
      p6grid: '{}',
      p6blink: '{}',
      p6mig06: 1,
    });
    const done = { "01-1": 1 };
    runMigrations(done);
    // p6open should be removed
    expect(ls.has("p6open")).toBe(false);
    // migration flag should be set
    expect(ls.get("p6mig-open")).toBe("1");
    // all other 12 keys should remain untouched
    expect(ls.get("p6done")).toBe('{"01-1":1}');
    expect(ls.get("p6focus")).toBe("{}");
    expect(ls.get("p6last")).toBe("1");
    expect(ls.get("p6full")).toBe("false");
    expect(ls.get("p6chd")).toBe("{}");
    expect(ls.get("p6chf")).toBe("{}");
    expect(ls.get("p6undo")).toBe("[]");
    expect(ls.get("p6grid")).toBe("{}");
    expect(ls.get("p6blink")).toBe("{}");
    expect(ls.get("p6mig02")).toBe("1");
    expect(ls.get("p6mig06b")).toBe("1");
    expect(ls.get("p6mig06")).toBe("1");
    // done object should be unchanged
    expect(done).toEqual({ "01-1": 1 });
  });
  it("p6open removal runs only once (flag prevents re-run)", () => {
    const ls = fakeStorage({ "p6mig-swap": 1,
      p6mig02: 1,
      p6mig06b: 1,
      "p6mig-open": 1,
      p6open: '["01","04"]',
    });
    const done = {};
    runMigrations(done);
    // p6open should still exist because migration already ran
    expect(ls.get("p6open")).toBe('["01","04"]');
  });
  it("lessons 00/01: marks, focus, whole-lesson state and last lesson swap once", () => {
    const ls = fakeStorage({ p6done: JSON.stringify({ "00-0": 1, "01-2": 1, "02-1": 1 }), "p6focus": JSON.stringify({ "00": 2, "01": 0, "02": 0 }), "p6full": JSON.stringify({ "00": 1 }), "p6last": JSON.stringify("00"), "p6mig02": 1, "p6mig06b": 1, "p6mig-open": 1 });
    const done = { "00-0": 1, "01-2": 1, "02-1": 1 };
    runMigrations(done);
    expect(done).toEqual({ "01-0": 1, "00-2": 1, "02-1": 1 });
    expect(JSON.parse(ls.get("p6done"))).toEqual(done);
    expect(JSON.parse(ls.get("p6focus"))).toEqual({ "01": 2, "00": 0, "02": 0 });
    expect(JSON.parse(ls.get("p6full"))).toEqual({ "01": 1 });
    expect(JSON.parse(ls.get("p6last"))).toBe("01");
    expect(ls.get("p6mig-swap")).toBe("1");
  });
  it("lessons 00/01: swap does not run twice", () => {
    const ls = fakeStorage({ "p6done": JSON.stringify({ "01-0": 1 }), "p6mig-swap": 1, "p6mig02": 1, "p6mig06b": 1, "p6mig-open": 1 });
    const done = { "01-0": 1 };
    runMigrations(done);
    expect(done).toEqual({ "01-0": 1 });
    expect(JSON.parse(ls.get("p6done"))).toEqual({ "01-0": 1 });
  });
});
