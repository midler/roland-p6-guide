// The site is built twice: Russian at the root, English under en/ (see scripts/i18n.mjs). The language follows from the base path.
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export const LANG = BASE.endsWith("/en/") ? "en" : "ru";
export const OTHER = LANG === "en" ? "ru" : "en";
// Recordings, icons and the service worker exist once, at the site root.
export const ROOT = LANG === "en" ? BASE.slice(0, -"en/".length) : BASE;
// The same page in the other language, from its pathname.
export function otherUrl(pathname) { return ROOT + (LANG === "en" ? "" : "en/") + pathname.slice(BASE.length); }
