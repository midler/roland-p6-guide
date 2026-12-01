// @ts-check
import { defineConfig } from "astro/config";

// GitHub Pages project site: https://midler.github.io/roland-p6-guide/
export default defineConfig({
  site: "https://midler.github.io",
  base: "/roland-p6-guide",
  trailingSlash: "always",
  build: { format: "directory" },
});
