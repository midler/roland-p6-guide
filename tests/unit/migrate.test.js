import { describe, it, expect } from "vitest";
import { runMigrations } from "../../src/lib/migrate.js";
import { fakeStorage } from "./fake-storage.js";

describe("one-time step-mark migrations (same results as the old inline code)", () => {
  it("lesson 02: marks 8 and above move up by one", () => {
    const ls = fakeStorage({ p6mig06b: 1 });
    const done = { "02-7": 1, "02-8": 1, "02-10": 1 };
    runMigrations(done);
    expect(done).toEqual({ "02-7": 1, "02-9": 1, "02-11": 1 });
    expect(JSON.parse(ls.get("p6done"))).toEqual(done);
    expect(ls.get("p6mig02")).toBe("1");
  });
  it("lesson 06: old indexes are remapped when an old index ≥ 8 exists", () => {
    const ls = fakeStorage({ p6mig02: 1 });
    const done = { "06-0": 1, "06-2": 1, "06-8": 1, "04-1": 1 };
    runMigrations(done);
    expect(done).toEqual({ "04-1": 1, "06-2": 1, "06-1": 1 });
    expect(ls.get("p6mig06b")).toBe("1");
  });
  it("lesson 06: marks stay when no old index ≥ 8 exists", () => {
    fakeStorage({ p6mig02: 1 });
    const done = { "06-0": 1 };
    runMigrations(done);
    expect(done).toEqual({ "06-0": 1 });
  });
  it("does nothing once both flags are set", () => {
    fakeStorage({ p6mig02: 1, p6mig06b: 1 });
    const done = { "02-8": 1, "06-9": 1 };
    runMigrations(done);
    expect(done).toEqual({ "02-8": 1, "06-9": 1 });
  });
});
