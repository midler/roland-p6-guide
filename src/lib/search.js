import { cheats } from "../data/cheats.js";
import { LANG } from "./lang.js";

const EN_SYN={unmu:["mute"],loud:["volume","level"],quiet:["volume","level"],bpm:["tempo"]};

// Filter the cheat sheet: stems words longer than 5 letters and expands synonyms.
export function searchCheats(q){
  const N=t=>t.toLowerCase().replace(/ё/g,"е");q=N(q||"").trim();
  const SYN={свинг:["shuffle","шаффл"],шаффл:["shuffle","свинг"],shuffle:["свинг","шаффл"],копир:["copy"],copy:["копир"],сохран:["write"],write:["сохран"],удал:["delete","clear","стер","очист"],стер:["clear","delete","удал"],метроном:["mtro","m.ply"],темп:["tempo","bpm"],эффект:["mfx","fx"],нарез:["chop"],chop:["нарез"],запис:["rec","●","sampl"],отмен:["откат"],выключ:["заглуш","останов"],очист:["удал"],громк:["level","vol"],откат:["rl."],паттерн:["ptn","pattern"],...(LANG==="en"?EN_SYN:{})};
  const words=q.split(/\s+/).filter(Boolean).map(w=>{if(LANG==="en"&&w.length>5&&/(ing|ed)$/.test(w))w=w.replace(/(ing|ed)$/,"");const st=w.length>5?w.slice(0,w.length-2):w;const k=Object.keys(SYN).find(x=>st.startsWith(x)||x.startsWith(st));return [st,...(k?SYN[k]:[])]});
  const rows=cheats.filter(r=>{if(!words.length)return true;const t=N(r.join(" "));return words.every(alts=>alts.some(a=>t.includes(a)))});
  return {q,words,rows};
}
