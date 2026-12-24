// The English site is the Russian source with its strings swapped at build time (P6_LANG=en).
// Dictionaries: src/i18n/en/*.json, { "русская строка": "English string" }. A string without a translation stops the build.
// In template literals each ${…} is written as {0}, {1}…; the translation may reorder or repeat them.
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const CYR = /[а-яё]/i;
const ASTRO_RUN = /[^<>"{}`\n]*[а-яё][^<>"{}`\n]*/gi;
const ROOT = path.resolve(import.meta.dirname, "..");
const DICTS = path.join(ROOT, "src/i18n/en");

export function loadDict(dir = DICTS) {
  const all = {};
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort())
    for (const [ru, en] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")))) {
      if (ru in all && all[ru] !== en) throw new Error(`${f}: two translations for «${ru}»`);
      all[ru] = en;
    }
  return all;
}

function missing(file, ru) { return new Error(`${file}: no English for «${ru}». Add it to src/i18n/en/.`); }

// Walks a source file; `tr(ru)` returns the English text. The result is the same source with strings replaced.
export function translate(file, source, tr) {
  if (file.endsWith(".astro")) return source.split("\n").map(line => /^\s*\/\//.test(line) ? line : line.replace(ASTRO_RUN, run => {
    const ru = run.trim(), at = run.indexOf(ru);
    return run.slice(0, at) + tr(ru) + run.slice(at + ru.length);
  })).join("\n");
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const render = node => {
    const from = node.getStart(sf), text = source.slice(from, node.end);
    if (!CYR.test(text)) return text;
    if (ts.isStringLiteral(node)) return JSON.stringify(tr(node.text));
    if (ts.isIdentifier(node)) return JSON.stringify(tr(node.text)); // a bare object key
    if (ts.isRegularExpressionLiteral(node)) return tr(text);
    if (ts.isNoSubstitutionTemplateLiteral(node)) return "`" + tr(text.slice(1, -1)) + "`";
    if (ts.isTemplateExpression(node)) {
      const raw = n => source.slice(n.getStart(sf), n.end);
      let key = raw(node.head).slice(1, -2);
      node.templateSpans.forEach((s, i) => { key += `{${i}}` + raw(s.literal).slice(1, s.literal.kind === ts.SyntaxKind.TemplateTail ? -1 : -2); });
      const exprs = node.templateSpans.map(s => render(s.expression));
      return "`" + (CYR.test(key) ? tr(key) : key).replace(/\{(\d+)\}/g, (m, i) => exprs[i] ? "${" + exprs[i] + "}" : m) + "`";
    }
    let out = "", at = from;
    ts.forEachChild(node, c => { const s = c.getStart(sf); out += source.slice(at, s) + render(c); at = c.end; });
    return out + source.slice(at, node.end);
  };
  return source.slice(0, sf.getStart(sf)) + render(sf) + source.slice(sf.end);
}

export function extract(file, source) {
  const found = new Set();
  translate(file, source, ru => { found.add(ru); return ru; });
  return [...found];
}

export function translator(file, dict) { return ru => { if (!(ru in dict)) throw missing(file, ru); return dict[ru]; }; }

// Files whose strings reach the site.
export function sources() {
  return ["src/data", "src/lib", "src/client", "src/components", "src/layouts", "src/pages"]
    .flatMap(d => fs.readdirSync(path.join(ROOT, d), { recursive: true }).map(f => `${d}/${f.split(path.sep).join("/")}`))
    .filter(f => /\.(js|astro)$/.test(f)).sort();
}

export function p6Translate() {
  const dict = loadDict(), files = new Set(sources().map(f => path.join(ROOT, f)));
  return {
    name: "p6-translate", enforce: "pre",
    load(id) {
      if (!files.has(id)) return null;
      return translate(path.relative(ROOT, id), fs.readFileSync(id, "utf8"), translator(path.relative(ROOT, id), dict));
    },
  };
}
