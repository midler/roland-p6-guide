import { describe, it, expect } from "vitest";
import { lbl, relabel, stepNames, plural, esc } from "../../src/lib/text.js";

describe("lesson labels (characterisation of the old code)", () => {
  it("base labels follow section order: ids 00 and 01 keep their numbers", () => {
    expect(lbl("00")).toBe("00");
    expect(lbl("01")).toBe("01");
    expect(lbl("08")).toBe("08");
  });
  it("section labels use the section prefix and 1-based position", () => {
    expect(lbl("30")).toBe("ЛФ1");
    expect(lbl("T1")).toBe("T1");
    expect(lbl("70")).toBe("ИН1");
  });
  it("unknown ids pass through", () => expect(lbl("zz")).toBe("zz"));
  it("relabel rewrites «урок NN» by id", () => {
    expect(relabel("см. урок 01")).toBe("см. урок 01");
    expect(relabel("уроки 30 и 31")).toBe("уроки ЛФ1 и ЛФ2");
  });
});

describe("step names", () => {
  it("adds the button name after step numbers", () => {
    expect(stepNames("нажми шаги 1, 5")).toBe('нажми шаги 1 <span class="stepk">(C)</span>, 5 <span class="stepk">(E)</span>');
  });
  // Old behaviour kept on purpose: \b does not see Cyrillic word edges, so «из» does not stop the match.
  it("also names the step in «шаг N из M» (old quirk)", () => expect(stepNames("шаг 3 из 12")).toBe('шаг 3 <span class="stepk">(D)</span> из 12'));
  it("leaves «шаг N (…)» alone", () => expect(stepNames("шаг 3 (D)")).toBe("шаг 3 (D)"));
});

describe("small helpers", () => {
  it("plural picks the Russian form", () => {
    expect([1, 2, 5, 11, 21, 22].map(n => plural(n, "шаг", "шага", "шагов"))).toEqual(["шаг", "шага", "шагов", "шагов", "шаг", "шага"]);
  });
  it("esc escapes markup", () => expect(esc("<a&b>")).toBe("&lt;a&amp;b&gt;"));
});
