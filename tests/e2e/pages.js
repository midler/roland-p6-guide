// Every page of the built site, as paths relative to the base URL.
import { SECTIONS } from "../../src/data/sections.js";
import { lessons } from "../../src/data/lessons.js";

export const SCREEN_PAGES = ["", "panel/", "lessons/", "skills/", "tracks/", "challenges/", "cheats/", "menus/", "about/", "videos/"];
export const SECTION_PAGES = SECTIONS.filter(s => s.id !== "base").map(s => `s/${s.id}/`);
export const LESSON_PAGES = lessons.map(l => `l/${l.n}/`);
export const ALL_PAGES = [...SCREEN_PAGES, ...SECTION_PAGES, ...LESSON_PAGES];
