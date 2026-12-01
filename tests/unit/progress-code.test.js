import { describe, it, expect } from "vitest";
import { makeCode, readCode } from "../../src/lib/progress-code.js";

describe("progress code P6:", () => {
  it("round-trips step and challenge marks", () => {
    const code = makeCode({ "04-0": 1, "04-1": 1 }, { 3: 1 });
    expect(code.startsWith("P6:")).toBe(true);
    expect(readCode(code)).toEqual({ d: ["04-0", "04-1"], c: ["3"] });
  });
  it("reads a code copied from the old site", () => {
    expect(readCode("P6:eyJkIjpbIjA0LTAiLCIwNC0xIl0sImMiOltdfQ==")).toEqual({ d: ["04-0", "04-1"], c: [] });
  });
  it("drops marks of unknown lessons and out-of-range steps", () => {
    const code = "P6:" + btoa(JSON.stringify({ d: ["04-0", "zz-1", "04-99", "04-01"], c: ["999"] }));
    expect(readCode(code)).toEqual({ d: ["04-0"], c: [] });
  });
  it("rejects garbage, a missing prefix and oversized codes", () => {
    expect(() => readCode("мусор")).toThrow();
    expect(() => readCode("P6:" + "A".repeat(200001))).toThrow();
    const many = "P6:" + btoa(JSON.stringify({ d: Array(5001).fill("04-0") }));
    expect(() => readCode(many)).toThrow();
  });
});
