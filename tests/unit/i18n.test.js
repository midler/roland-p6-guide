import { describe, it, expect } from "vitest";
import { translate, translator, extract } from "../../scripts/i18n.mjs";

const run = (src, dict, file = "a.js") => translate(file, src, translator(file, dict));

describe("build-time translation", () => {
  it("swaps string literals, bare keys and regular expressions", () => {
    expect(run('const a={Темп:"шаг",b:/шаг/g}', { Темп: "Tempo", шаг: 'a "step"', "/шаг/g": "/step/g" })).toBe('const a={"Tempo":"a \\"step\\"",b:/step/g}');
  });
  it("lets a template reorder its placeholders and translates inside them", () => {
    expect(run('`шаг ${n} из ${t?"всех":m}`', { "шаг {0} из {1}": "of {1}, step {0}", всех: "all" })).toBe('`of ${t?"all":m}, step ${n}`');
  });
  it("translates a nested string when the outer template has none", () => {
    expect(run('`<b>${x?`да`:""}</b>`', { да: "yes" })).toBe('`<b>${x?`yes`:""}</b>`');
  });
  it("leaves comments and other code as they are", () => {
    expect(run("// шаг\nconst a=1;/* шаг */", {})).toBe("// шаг\nconst a=1;/* шаг */");
  });
  it("translates text and attributes of a page, keeping markup", () => {
    expect(run('<p title="Шаг">Нажми <b>шаг</b></p>', { Шаг: "Step", Нажми: "Press", шаг: "step" }, "a.astro")).toBe('<p title="Step">Press <b>step</b></p>');
  });
  it("stops on a string without a translation", () => expect(() => run('"шаг"', {})).toThrow(/no English for «шаг»/));
  it("lists each string once", () => expect(extract("a.js", '["шаг","шаг",`такт ${n}`]')).toEqual(["шаг", "такт {0}"]));
});
