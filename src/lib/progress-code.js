import { lessonByN } from "./lessons-meta.js";
import { challenges } from "../data/challenges.js";

export function makeCode(done,chDone){const o={d:Object.keys(done),c:Object.keys(chDone)};return "P6:"+btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
export function readCode(t){t=t.trim();if(!t.startsWith("P6:")||t.length>200000)throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(t.slice(3)))));if(!o||!Array.isArray(o.d)||o.d.length>5000||(o.c!=null&&(!Array.isArray(o.c)||o.c.length>500)))throw 0;
 const okD=k=>{if(typeof k!=="string")return false;const i=k.lastIndexOf("-"),l=i>0&&lessonByN(k.slice(0,i)),x=k.slice(i+1);return !!l&&/^\d{1,3}$/.test(x)&&String(+x)===x&&+x<l.steps.length};
 const okC=k=>/^\d{1,3}$/.test(String(k))&&String(+k)===String(k)&&+k<challenges.length;
 return {d:o.d.filter(okD),c:(o.c||[]).filter(okC)}}
