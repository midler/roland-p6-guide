import { describe, it, expect } from "vitest";
import { lessons } from "../../src/data/lessons.js";
import { TRACK } from "../../src/data/grids.js";
import { BLIND_EAR } from "../../src/data/genre-lessons.js";
import { cheats } from "../../src/data/cheats.js";
import { allVids } from "../../src/data/videos.js";

const stages = [...TRACK, ...lessons.flatMap((l) => [].concat(l.stage || [], l.stages || []).map((s) => ({ n: l.n, ...s })))];
const cells = (s) => String(s).match(/\b[1-4]-(?:0[1-9]|1[0-6])\b/g) || [];
const rows = (r) => r.map((x) => JSON.stringify([x.n, x.s || x.bars, x.v || {}])).sort();
const lesson = (n) => lessons.find((l) => l.n === n);

// The card "Начать с этого урока" rebuilds the version the lesson copies from, so it must hold the same notes.
describe("starter cards", () => {
  // 40 and 41 start from the previous state of the same slot; 62 returns to 1-15 without the bass on purpose.
  const same = stages.filter((s) => s.start && s.from !== s.to && !s.startCell);
  it("covers every lesson that copies a version", () => expect(same.map((s) => s.n)).toEqual(["07", "31", "35", "39", "43", "46", "49", "52", "55", "68"]));
  it.each(same.map((s) => [s.n, s]))("lesson %s: the base equals the source version", (_, s) => {
    const src = stages.filter((x) => x.to === s.from).at(-1), last = src.V?.at(-1);
    expect(rows(s.startRows || s.A || s.V[0].rows)).toEqual(rows(src.B || last.rows));
    expect((s.startRows ? s.startLen : s.lenA) || 16).toBe(src.lenB || last?.len || 16);
  });
});

describe("pattern slots", () => {
  const owner = {};
  for (const s of stages) if (s.track !== "cmp") for (const c of cells(s.to)) owner[c] ??= s.track || "main";
  it("each track keeps its own slots", () => {
    for (const s of stages) if (s.track !== "cmp") for (const c of cells(s.to)) expect(owner[c], `${s.n}: ${c}`).toBe(s.track || "main");
  });
  it("lesson 57 builds its two versions in slots no track uses", () => {
    const l = lesson("57");
    const used = cells([...l.table.head, ...l.steps, BLIND_EAR.p6].join(" "));
    expect(new Set(used)).toEqual(new Set(["3-13", "3-14"]));
    for (const c of used) expect(owner[c]).toBe(undefined);
  });
  it("lessons that start in bank 1 say how to back up and clear the factory pattern", () => {
    for (const n of ["48", "51", "54", "58", "61"]) {
      const s = lesson(n).steps.find((x) => x.includes("заводские паттерны"));
      expect(s, n).toContain("⟨It.Pt⟩");
      expect(s, n).toContain("урок 01");
    }
  });
});

// Lessons 00 (first sound) and 01 (backup) once swapped numbers; the cheat sheet and videos were left behind.
describe("references to lessons 00 and 01", () => {
  const ref = (what) => cheats.find((c) => c[1].startsWith(what))[2];
  it("cheat sheet", () => {
    for (const w of ["Старт и стоп паттерна", "Темп 40", "Выбрать банк", "Банки A–D", "Заглушить пэд"]) expect(ref(w), w).toBe("00");
    for (const w of ["Экспорт сэмплов", "Бэкап"]) expect(ref(w), w).toBe("01");
    expect(ref("Сброс к заводским")).toBe("27");
  });
  it("unboxing videos lead to the first-sound lesson", () => {
    for (const v of allVids.filter((v) => /Распаковка/.test(v[0]))) expect(v[3]).toEqual(["00"]);
  });
});
