import { describe, it, expect } from "vitest";
import { searchCheats } from "../../src/lib/search.js";
import { cheats } from "../../src/data/cheats.js";
import baseline from "../fixtures/baseline.json";

describe("cheat sheet search", () => {
  it("an empty query returns every row", () => expect(searchCheats("").rows.length).toBe(cheats.length));
  it("matches the old site's results, synonyms included", () => {
    for (const q of ["свинг", "shuffle", "копировать", "сохран"]) expect(searchCheats(q).rows.length, q).toBe(baseline.search.cheats[q]);
  });
  it("finds nothing for nonsense", () => expect(searchCheats("zzzz").rows).toEqual([]));
  it("normalises case and ё", () => expect(searchCheats("СВИНГ").rows.length).toBe(searchCheats("свинг").rows.length));
});
