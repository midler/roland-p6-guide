import { describe, it, expect, beforeEach } from "vitest";
import { store } from "../../src/lib/store.js";
import { fakeStorage } from "./fake-storage.js";

describe("store", () => {
  beforeEach(() => fakeStorage());
  it("round-trips JSON under the same key", () => {
    store.set("p6done", { "04-0": 1 });
    expect(localStorage.getItem("p6done")).toBe('{"04-0":1}');
    expect(store.get("p6done", {})).toEqual({ "04-0": 1 });
  });
  it("returns the default for a missing key, broken JSON and a wrong type", () => {
    expect(store.get("nope", {})).toEqual({});
    localStorage.setItem("p6done", "{oops");
    expect(store.get("p6done", {})).toEqual({});
    localStorage.setItem("p6open", '{"a":1}');
    expect(store.get("p6open", [])).toEqual([]);
    localStorage.setItem("p6chf", "5");
    expect(store.get("p6chf", "Все")).toBe("Все");
  });
  it("swallows storage errors on write", () => {
    localStorage.setItem = () => { throw new Error("quota"); };
    expect(() => store.set("p6done", {})).not.toThrow();
  });
});
