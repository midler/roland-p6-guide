import { lessons } from "../data/lessons.js";
import { TIPS } from "../data/links.js";
import { PARTS, SECTIONS, SES } from "../data/sections.js";

export function isTip(n,i){return TIPS.has(n+"-"+i)}
export function act(l){return l.steps.map((_,i)=>i).filter(i=>!isTip(l.n,i))}
export function lessonByN(n){return lessons.find(l=>l.n===n)}
export function sesLabel(l){if(SES[l.n])return SES[l.n];const k=(PARTS[l.n]||[]).length+1;return "≈ "+k+(k===1?" занятие":" занятия")+" по 30 минут"}
export function secOf(n){return SECTIONS.find(x=>x.order.includes(n))}
// Neighbours of a lesson in its section, for the prev/next links on the lesson page.
export function lessonNav(n){const sec=secOf(n);if(!sec)return null;const i=sec.order.indexOf(n);return {prev:sec.order[i-1]??null,next:sec.order[i+1]??null,section:sec.id}}
