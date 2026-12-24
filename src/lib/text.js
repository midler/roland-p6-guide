import { PREFIX, SECTIONS } from "../data/sections.js";
import { LANG } from "./lang.js";

/* text formatter: [KEY · FN] -> kbd, ⟨TXT⟩ -> lcd, + between -> plus */
export function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
let _LBL=null;
export function lbl(n){if(!_LBL){_LBL={};SECTIONS.forEach(sec=>{let t=0,b=0;sec.order.forEach((id,i)=>{_LBL[id]=sec.id==="base"?String(i).padStart(2,"0"):PREFIX[sec.id]+(i+1)})})}return _LBL[n]||n}
export function relabel(t){return t.replace(/([Уу]рок(?:а|у|е|ом|и|ов|ам|ах)?\s+)((?:\d\d|T\d)(?:\s*(?:[–-]|,|и)\s*(?:\d\d|T\d))*)/g,(m,pre,list)=>pre+list.replace(/\d\d|T\d/g,x=>lbl(x)))}
export const STEPK=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B","C","OCT−","OCT+","TIE"];
export function stepKey(n){return STEPK[(n-1)%16]}
export function stepNames(s){return s.replace(/([Шш]аг(?:и|ах|ам|е|у|ов|а)?(?:\s+(?:с|на|до|от))?\s+)(\d{1,2}(?:(?:,\s*|\s+и\s+|\s*[–-]\s*|\s*…\s*|,\s*…\s*)\d{1,2})*)(?![\d_]|\s*\(|\s*из\b|-\d)/g,(m,pre,list)=>pre+list.replace(/\d{1,2}/g,d=>{const n=+d;return n>=1&&n<=64?`${n}\u00a0<span class="stepk">(${stepKey(n)})</span>`:d}))}
export function plural(n,a,b,c){if(LANG==="en")return n===1?a:c;const m=n%10,h=n%100;return m===1&&h!==11?a:(m>=2&&m<=4&&(h<12||h>14)?b:c)}
