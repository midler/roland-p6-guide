// @ts-check
import { defineConfig } from "astro/config";

// GitHub Pages project site: https://midler.github.io/roland-p6-guide/
// P6_LANG=en builds the English site into dist/en from the same sources (scripts/i18n.mjs swaps the strings).
// @ts-expect-error the project has no Node typings
const en = process.env.P6_LANG === "en";

export default defineConfig({
  site: "https://midler.github.io",
  base: en ? "/roland-p6-guide/en" : "/roland-p6-guide",
  outDir: en ? "./dist/en" : "./dist",
  publicDir: en ? "./public-en" : "./public",
  trailingSlash: "always",
  build: { format: "directory" },
  // Keep whitespace between tags exactly as in the original markup (spaces between inline chips are visible).
  compressHTML: false,
  vite: { plugins: en ? [(await import("./scripts/i18n.mjs")).p6Translate()] : [] },
});
