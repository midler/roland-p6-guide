import { getViteConfig } from "astro/config";
import astro from "./astro.config.mjs";

// In Vitest import.meta.env comes from test.env, not from Astro's `define`, so BASE_URL is set from the same config value.
export default getViteConfig({ test: { include: ["tests/unit/**/*.test.js"], env: { BASE_URL: astro.base + "/" } } });
