# English Version Implementation Plan

**Goal:** a complete English site under `/roland-p6-guide/en/`, built from the same sources.

**Architecture:** `P6_LANG=en astro build` writes `dist/en`. A Vite `load` plugin swaps Russian strings for the ones in `src/i18n/en/*.json` (one dictionary per source file) and throws on a missing string. Language-dependent logic branches on `LANG`.

**Spec:** `docs/superpowers/specs/2026-12-24-english-version-design.md`

## Global Constraints
- `[KEY]` and `⟨LCD⟩` tokens are identical in both languages.
- Storage keys, lesson ids and Russian output do not change.

## Review Focus
- Unknown address under `/en/` shows the English not-found page.
- Switching language on `/l/04/#s3` keeps the step.
- English pages work offline after one visit to either language.
- `plural` for 21 and 101 is plural in English.
- A progress code made in Russian loads in English.

### Task 1: Build plumbing
- [ ] `scripts/i18n.mjs`: `extract(file, source)`, `translate(file, source, dict)`, Vite plugin; unit tests (literals, templates with reordered `{0}`, missing string throws)
- [ ] `astro.config.mjs`: base, outDir and publicDir by `P6_LANG`; `npm run build` builds both, then `sw.js`
### Task 2: Language logic
- [ ] `src/lib/lang.js`: `LANG`, `otherLangUrl`; `plural`, `relabel`, `stepNames`, `searchCheats` in English, with unit tests
- [ ] Switcher, `lang`, `hreflang`, English manifest, 404
### Task 3: Dictionaries
- [ ] Every file in `src/data`, `src/client`, `src/lib`, `src/pages`, `src/layouts`, `src/components`
- [ ] Unit test: tokens and numbers match in every pair
### Task 4: Verification
- [ ] Unit and e2e for both languages, screenshots, README and `ai-memory` notes, final review
