import { pageUrl, sectionUrl, lessonUrl, parseLessonHash, assetUrl } from "../lib/urls.js";
import { runMigrations } from "../lib/migrate.js";
import { makeCode, readCode } from "../lib/progress-code.js";
import { searchCheats } from "../lib/search.js";
import { COMMUNITY, TROUBLE } from "../data/about.js";
import { CH_GRIDS, TERMS, challenges, dice } from "../data/challenges.js";
import { EVERYDAY, NOSOUND, UNDOIT, cheats } from "../data/cheats.js";
import { DIAGS, EARS } from "../data/ears.js";
import { R } from "../data/genre-lessons.js";
import { GLOSS, GRIDS, TKCOPY, TKSAVE, TRACK } from "../data/grids.js";
import { lessons } from "../data/lessons.js";
import { LESSON_LINKS, LINKS } from "../data/links.js";
import { MENUCODES, MENUS } from "../data/menus.js";
import { KEYS, KX, modeLabel, modes, zones } from "../data/panel.js";
import { GENRE_TRAIT, RECIPES } from "../data/recipes.js";
import { GL, M, PARTS, SECTIONS, SES } from "../data/sections.js";
import { plan } from "../data/start.js";
import { LANG } from "../lib/lang.js";
import { Y, allVids, inRussian, vidGroups } from "../data/videos.js";
import { act, isTip, lessonByN, secOf, sesLabel } from "../lib/lessons-meta.js";
import { store } from "../lib/store.js";
import { esc, lbl, plural, relabel, stepKey, stepNames } from "../lib/text.js";

function fmt(s){s=relabel(s);
  s=esc(s);s=stepNames(s);
  s=s.replace(/\[([^\]]+)\]/g,(m,k)=>{const p=k.split(" · ");const id=chipId(p[0],p[1]);return "<kbd"+(id?` data-ctl="${id}"`:"")+">"+p[0]+(p[1]?" <span class=\"fn\">"+p[1]+"</span>":"")+"</kbd>"});
  s=s.replace(/⟨([^⟩]+)⟩/g,(m,t)=>`<span class="lcd"${menuCode(t)?` data-menu="${t}"`:""}>${t}</span>`);
  s=s.replace(/ \+ /g,'<span class="plus">+</span>');
  return s;
}
function menuCode(t){try{return MENUCODES[t]}catch(e){return null}}
function chipId(a,b){if(!window._CTL){try{KEYS}catch(e){return null}const m={};const add=(k,v)=>{if(!(k in m))m[k]=v};
  if(typeof KEYS!=="undefined")KEYS.forEach(k=>add(k[0]+" "+k[2],k[1]));
  Object.entries({"TEMPO/VALUE":"tempo",VOLUME:"volume",SHIFT:"shift",PATTERN:"pattern","▶":"play","●":"rec",CTRL1:"ctrl",CTRL2:"ctrl",CTRL3:"ctrl",LOOPER:"looper",DELAY:"delay",FILTER:"filter",SCATTER:"scatter",MFX:"mfx",PITCH:"kpitch",START:"kstart",END:"kend",LEVEL:"klevel",SAMPLING:"sampling","LO-Fi":"lofi",GATE:"gate",DELETE:"del",LOOP:"loop","A/E":"banks","B/F":"banks","C/G":"banks","D/H":"banks","1":"pads","2":"pads","3":"pads","4":"pads","5":"pads","6":"pads",GRANULAR:"gran",KYBD:"kybd",TIE:"tie","OCT−":"octm","OCT+":"octp","OCT-":"octm","MIX IN":"mixin","MIX OUT":"mixout"}).forEach(([k,v])=>add(k,v));
  if(typeof KEYS!=="undefined")window._CTL=m;else return null;}
 return (b&&window._CTL[a+" "+b])||window._CTL[a]||null}
let curMode=store.get("p6mode","none"), curCtrl=store.get("p6ctrl",null), allModes=false;
function renderModes(){
  const box=document.getElementById("modes");if(!box)return;
  const all=allModes||modes.findIndex(m=>m[0]===curMode)>3;
  box.innerHTML=(all?modes:modes.slice(0,4)).map(([id,l])=>`<button type="button" data-m="${id}" aria-pressed="${id===curMode}">${l}</button>`).join("")+(all?"":`<button type="button" class="more" data-more="1">Ещё: MFX, SAMPLING, при включении</button>`)+(curMode!=="none"?`<p class="small muted modehint">В оранжевой рамке органы, у которых есть функция в этом режиме. Остальные притушены.</p>`:"");
  box.querySelectorAll("button[data-m]").forEach(b=>b.onclick=()=>{curMode=b.dataset.m;store.set("p6mode",curMode);renderModes();renderDevice();if(curCtrl)showCtrl(curCtrl,true);const nb=box.querySelector(`[data-m="${curMode}"]`);if(nb)nb.focus()});
  const mb=box.querySelector("[data-more]");if(mb)mb.onclick=()=>{allModes=true;renderModes();const f=box.querySelector('[data-m="mfx"]');if(f)f.focus()};
}
function devLayout(){const E=[];const add=(id,l,x,y,w,h,cls,sec,big)=>E.push({id,l,x,y,w,h,cls,sec,big});
 add(null,"90.0",350,170,220,170,"disp");add("tempo","",225,400,120,120,"knob");E.push({lab:"TEMPO/VALUE",x:300,y:470});
 add("shift","SHIFT",170,620,120,110,"");add("pattern","PATTERN",380,620,155,110,"",["STEP LOOP",380,679]);
 add("play","▶",170,780,120,110,"",["COPY",170,850]);add("rec","●",380,780,120,110,"",["QUANTIZE",380,850]);
 [["ctrl","CTRL1",590],["ctrl","CTRL2",820],["ctrl","CTRL3",1050]].forEach(c=>{add(c[0],"",c[2],250,90,90,"knob ctrlk");E.push({lab:c[1],x:c[2],y:310})});
 add("looper","LOOPER",590,430,155,120,"");add("pitchfx","PITCH",820,430,155,120,"");add("delay","DELAY",1050,430,155,120,"");
 add("filter","FILTER",590,575,155,120,"");add("scatter","SCATTER",820,575,155,120,"");add("mfx","MFX",1050,575,155,120,"");E.push({lab:"EFFECTS",x:820,y:642,sec:1});
 E.push({lab:"● CHARGE",x:950,y:80,sec:1});
 [["sync","SYNC IN",1190],["sync","SYNC OUT",1340],["mixin","MIX IN",1490],["mixout","MIX OUT",1640]].forEach(j=>{add(j[0],"",j[2],95,70,70,"jack");E.push({lab:j[1],x:j[2],y:150,sec:1})});
 add("volume","",1880,95,95,95,"knob");E.push({lab:"VOLUME",x:1880,y:160});
 [["kpitch","PITCH",1260],["kstart","START",1440],["kend","END",1620],["klevel","LEVEL",1840]].forEach(k=>{add(k[0],"",k[2],280,95,95,"knob");E.push({lab:k[1],x:k[2],y:345})});
 E.push({lab:"MIC ●",x:1190,y:410,sec:1});
 add("sampling","SAMPLING",1240,560,170,170,"round samp");
 add("lofi","LO-Fi",1420,440,128,105,"");add("gate","GATE",1570,440,128,105,"",["POLY",1570,489]);add("banks","A/E",1720,440,105,105,"");add("banks","B/F",1870,440,105,105,"");
 add("del","DELETE",1420,580,128,105,"",["MIC MUTE",1420,640]);add("loop","LOOP",1570,580,128,105,"",["REVERSE",1570,640]);add("banks","C/G",1720,580,105,105,"");add("banks","D/H",1870,580,105,105,"");E.push({lab:"BANK",x:1795,y:645,sec:1});
 [600,830,1060,1290,1520,1740].forEach((x,i)=>add("pads",String(i+1),x,770,175,165,"pad"));
 add("gran","GRANU-\nLAR",1935,690,125,100,"sm");add("kybd","KYBD",1935,810,110,100,"",["HOLD",1935,870]);
 KEYS.forEach((k,i)=>{add(k[1],k[0],KX[i],975,95,105,"key");E.push({lab:k[2],x:KX[i],y:1050,sec:1})});
 E.push({lab:"SAMPLE EDIT",x:985,y:875,sec:1});E.push({lab:"PTN CLEAR",x:1530,y:875,sec:1});
 return E}
const PHONE=matchMedia("(max-width:560px)"),WIDE=matchMedia("(min-width:1200px)");
function renderDevice(){
  const dev=document.getElementById("device");if(!dev)return;const L=devLayout();
  const half=(x0,W,cls,lbl,H=1080)=>{const px=x=>((x-x0)/W*100).toFixed(3),py=y=>(y/H*100).toFixed(3);
   const html=L.filter(e=>e.x>=x0&&e.x<x0+W&&e.y<H).map(e=>{
   if(e.lab)return `<span class="lab${e.sec?" sec":""}" style="left:${px(e.x)}%;top:${py(e.y)}%">${esc(e.lab)}</span>`;
   const c=e.id?findCtrl(e.id):null;let cls="el "+e.cls;
   if(c&&curMode!=="none")cls+=c.id===curMode?" held":c[curMode]&&c[curMode]!==c.base?" hot":" dim";
   const st=`left:${px(e.x-e.w/2)}%;top:${py(e.y-e.h/2)}%;width:${(e.w/W*100).toFixed(3)}%;height:${(e.h/H*100).toFixed(3)}%`;
   const sec=e.sec?`<span class="lab sec" style="left:${px(e.sec[1])}%;top:${py(e.sec[2])}%">${esc(e.sec[0])}</span>`:"";
   if(!c)return `<span class="${cls}" style="${st}">${esc(e.l)}</span>`;
   return `<button type="button" class="${cls}" style="${st}" data-id="${c.id}" aria-pressed="${curCtrl===c.id}" aria-label="${esc(c.l)}">${esc(e.l)}</button>${sec}`}).join("");
   return `<div class="dev2 ${cls}" role="group" aria-label="${lbl}" style="aspect-ratio:${W}/${H};--k:${(2000/W).toFixed(4)}">${html}</div>`};
  const strip=()=>`<div class="keystrip" role="group" aria-label="16 кнопок-шагов">${KEYS.map((k,i)=>{const c=findCtrl(k[1]);let cls="sk";if(c&&curMode!=="none")cls+=c[curMode]&&c[curMode]!==c.base?" hot":" dim";
    return `<button type="button" class="${cls}" data-id="${k[1]}" aria-pressed="${curCtrl===k[1]}" aria-label="Шаг ${i+1}: ${esc(k[0])}, ${esc(k[2])}"><i aria-hidden="true">${i+1}</i><b>${esc(k[0])}</b><small>${esc(k[2])}</small></button>`}).join("")}</div>`;
  const draw=PHONE.matches?`<div class="devwrap split">${half(0,1155,"half-a","Левая часть панели",900)}${half(1155,845,"half-b","Правая часть панели",900)}${strip()}</div>`:`<div class="devwrap">${half(0,2040,"","Панель P-6")}</div>`;
  const rear=zones.flatMap(z=>z.items).filter(c=>["usb","midi"].includes(c.id)).map(c=>`<button type="button" class="ctrl${curMode!=="none"?(c[curMode]?" hot":" dim"):""}" data-id="${c.id}" aria-pressed="${curCtrl===c.id}">${esc(c.l)} <small>сзади</small></button>`).join("");
  dev.innerHTML=`${draw}<div class="rearrow">${rear}<span class="small" style="color:#9aa3b2;align-self:center">Сзади ещё выключатель POWER.</span></div>`;
  dev.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{const inStrip=!!b.closest(".keystrip");curCtrl=b.dataset.id;store.set("p6ctrl",curCtrl);renderDevice();showCtrl(curCtrl);const nb=dev.querySelector(`${inStrip?".keystrip ":".dev2 "}[data-id="${curCtrl}"][aria-pressed="true"]`)||dev.querySelector(`[data-id="${curCtrl}"]`);if(nb)nb.focus({preventScroll:true})});
}
function findCtrl(id){for(const z of zones)for(const c of z.items)if(c.id===id)return c}
const XSVG=`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
function ctrlBody(id,mode){const c=findCtrl(id);if(!c)return "";
  const keys=["base","shift","pattern","kybd","mfx","sampling","power"].filter(k=>c[k]);
  const order=mode!=="none"&&c[mode]?[mode,...keys.filter(k=>k!==mode)]:keys;
  const stepInfo=KEYS.some(k=>k[1]===id)?`<p class="small muted">${fmt("Кнопка-шаг "+KEYS.filter(k=>k[1]===id).map(k=>KEYS.indexOf(k)+1).join(" и ")+" из 16. В режиме [KYBD] — клавиша "+KEYS.filter(k=>k[1]===id).map(k=>k[0]).join(" и ")+".")}</p>`:"";
  const miss=mode!=="none"&&mode!==id&&!c[mode]?`<p class="small muted">${esc(modeLabel[mode])}: у этого органа отдельной функции нет.</p>`:"";
  return `<h3>${esc(c.l)}</h3>${stepInfo}${miss}<ul>${order.map(k=>`<li><span class="tag">${modeLabel[k]}</span><br>${fmt(c[k])}</li>`).join("")}</ul>`}
function showCtrl(id,keep){
  const d=document.getElementById("detail");
  d.innerHTML=`<button type="button" class="btn sheetx" aria-label="Закрыть описание">${XSVG}</button>${ctrlBody(id,curMode)}`;
  d.classList.toggle("sheet",!WIDE.matches);
  d.querySelector(".sheetx").onclick=()=>{const was=curCtrl;curCtrl=null;store.set("p6ctrl",curCtrl);d.classList.remove("sheet");d.innerHTML=DETAIL0;renderDevice();const b=document.querySelector(`#device [data-id="${was}"]`);if(b)b.focus()};
  if(!WIDE.matches&&!keep)requestAnimationFrame(()=>{const b=document.querySelector(`#device [data-id="${id}"][aria-pressed="true"]`);if(!b)return;const r=b.getBoundingClientRect(),limit=d.getBoundingClientRect().top-12;
   if(r.bottom>limit)window.scrollBy({top:r.bottom-limit,behavior:"instant"});else if(r.top<8)window.scrollBy({top:r.top-16,behavior:"instant"})});

}
const DETAIL0=(document.getElementById("detail")||{}).innerHTML;
PHONE.addEventListener("change",()=>{stopSeq();renderLessons();if(curBranch)renderBranch(curBranch);renderChallenges()});
[PHONE,WIDE].forEach(m=>m.addEventListener("change",()=>{renderDevice();const d=document.getElementById("detail");if(!d)return;if(curCtrl)showCtrl(curCtrl);else d.classList.remove("sheet")}));
function RM(){return matchMedia("(prefers-reduced-motion:reduce)").matches}
let AC=null,seqTimer=null,seqPlaying=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC}
function noiseBuf(c){const b=c.createBuffer(1,c.sampleRate*1.2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
let NB=null;
let CUR_LP=0;
function dest(c){if(!CUR_LP)return c.destination;const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=CUR_LP;f.Q.value=.7;f.connect(c.destination);return f}
function hit(k,t,v,pm){const c=ac();if(!c)return;v=v==null?1:v;const g=c.createGain();g.connect(dest(c));
 if(k==="metal"){pm=pm||1;[540,812].forEach(fr=>{const o=c.createOscillator();o.type="square";o.frequency.value=fr*pm;const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=2400*pm;bp.Q.value=3;o.connect(bp);bp.connect(g);o.start(t);o.stop(t+.2)});g.gain.setValueAtTime(.18*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);return g}
 if(k==="kick"){const o=c.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.25);g.gain.setValueAtTime(.9*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);o.start(t);o.stop(t+.4)}
 else{NB=NB||noiseBuf(c);const n=c.createBufferSource();n.buffer=NB;const f=c.createBiquadFilter();
  if(k==="snare"){f.type="bandpass";f.frequency.value=1800;g.gain.setValueAtTime(.6*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);
   const o=c.createOscillator(),g2=c.createGain();o.frequency.value=190;g2.gain.setValueAtTime(.35*v,t);g2.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(g2);g2.connect(dest(c));o.start(t);o.stop(t+.12)}
  else if(k==="clap"){f.type="bandpass";f.frequency.value=1200;f.Q.value=1.2;[0,.012,.024].forEach((d,j)=>{g.gain.setValueAtTime(.55*v,t+d);g.gain.exponentialRampToValueAtTime(j<2?.05:.001,t+d+(j<2?.011:.2))})}
  else if(k==="crackle"){f.type="highpass";f.frequency.value=2500;for(let q=0;q<3;q++){if(Math.random()<.55){const d=Math.random()*.12;g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(.09*v*(0.4+Math.random()),t+d+.002);g.gain.exponentialRampToValueAtTime(.0001,t+d+.012)}}n.connect(f);f.connect(g);n.start(t);n.stop(t+.15);return g}
  else if(k==="rustle"){f.type="bandpass";f.frequency.value=3200;f.Q.value=.8;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16*v,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.35);n.connect(f);f.connect(g);n.start(t);n.stop(t+.4);return g}
  else if(k==="click"){f.type="highpass";f.frequency.value=1500;g.gain.setValueAtTime(.35*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.008);n.connect(f);f.connect(g);n.start(t);n.stop(t+.02);return g}
  else if(k==="zip"){f.type="bandpass";f.frequency.value=4200;f.Q.value=2;for(let q=0;q<7;q++){const d=q*.022;g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(.3*v,t+d+.002);g.gain.exponentialRampToValueAtTime(.0001,t+d+.015)}n.connect(f);f.connect(g);n.start(t);n.stop(t+.18);return g}
  else if(k==="amb"){f.type="lowpass";f.frequency.value=500;n.loop=true;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.12*v,t+.6);g.gain.setValueAtTime(.12*v,t+3.4);g.gain.linearRampToValueAtTime(.0001,t+4);n.connect(f);f.connect(g);n.start(t);n.stop(t+4.05);return g}
  else if(k==="ohat"){f.type="highpass";f.frequency.value=6500;g.gain.setValueAtTime(.3*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.9)}
  else{f.type="highpass";f.frequency.value=7000;g.gain.setValueAtTime(.35*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.05)}
  n.connect(f);f.connect(g);n.start(t);n.stop(t+(k==="ohat"?1:.3))}return g}
function bassNote(t,dur,lv){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type="sawtooth";o.frequency.value=55;const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=400;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.25*Math.max(lv,.001),t+.01);g.gain.setValueAtTime(.25*Math.max(lv,.001),t+dur-.01);g.gain.linearRampToValueAtTime(.0001,t+dur);o.connect(f);f.connect(g);g.connect(dest(c));o.start(t);o.stop(t+dur+.02)}
const NOTE_N=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
function tone(t,dur,midi,v,kind){const c=ac();if(!c)return;const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
 const fr=440*Math.pow(2,(midi-69)/12);o.type=kind==="pad"?"sawtooth":"triangle";o2.type="sine";o.frequency.value=fr;o2.frequency.value=fr*(kind==="pad"?1.005:2);
 f.type="lowpass";f.frequency.value=kind==="pad"?900:2500;const a=kind==="pad"?.25:.01,peak=(kind==="pad"?.07:.12)*(v==null?1:v),rel=kind==="pad"?.6:.4;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setValueAtTime(peak,t+Math.max(a,dur-.05));g.gain.exponentialRampToValueAtTime(.0001,t+dur+rel);
 o.connect(f);o2.connect(f);f.connect(g);g.connect(dest(c));o.start(t);o2.start(t);o.stop(t+dur+rel+.05);o2.stop(t+dur+rel+.05)}
function chordsHTML(list){return `<div class="box"><h4>Схемы аккордов (одна октава кнопок, от C до B)</h4><div class="chords">${list.map((c,ci)=>{
 const on=new Set(c[1]);const whites=[0,2,4,5,7,9,11],blacks=[1,3,6,8,10],bpos={1:1,3:2,6:4,8:5,10:6};
 const w=whites.map(n=>`<span class="w${on.has(n)?" on":""}"><span>${NOTE_N[n]}</span></span>`).join("");
 const b=blacks.map(n=>`<span class="bk${on.has(n)?" on":""}" style="left:calc(${bpos[n]}*100%/7 - 100%/7*.3);width:calc(100%/7*.6)"></span>`).join("");
 return `<div class="chord"><b>${esc(c[0])}</b><div class="piano">${w}${b}</div><span class="notes">${c[1].map(n=>NOTE_N[n]).join(" – ")}${c[2]?" · "+esc(c[2]):""}</span><button type="button" class="btn" data-chord="${c[1].join(",")}">▶ Послушать</button></div>`}).join("")}</div></div>`}
const SPB={"1_8":2,"1_16":4,"1_32":8,"8t":3,"16t":6,"32t":12};
function spb(g){return SPB[g.scale||"1_16"]}
function nBars(g){return Math.max(1,...g.rows.map(r=>r.bars?r.bars.length:1))}
function gridHTML(g,id){const nb=nBars(g),cb=(g.curBar||0)%nb;
 const KN=["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B","C","O−","O+","TIE"];
 const bt={3:3,6:6}[spb(g)]||4;
 const blk=(a,b)=>{const nums=R(a,b).map(i=>`<span class="num${(i-1)%bt===0&&(!g.len||i<=g.len)?" beat":""}">${i}</span>`).join("")+`<span class="num kn">кнопка</span>`+R(a,b).map((i,j)=>`<span class="num kn${j===b-a&&b%16===0?" end":""}">${KN[(i-1)%16]}</span>`).join("");
 const rows=g.rows.map((r,ri)=>`<span class="lbl" data-r="${ri}">${esc(r.n)}<small>${esc(r.pad)}</small></span>`+R(a,b).map(i=>{
   if(g.len&&i>g.len)return `<span class="cell off${(i-1)%bt===0&&i>a?" q":""}" aria-hidden="true"></span>`;
   const on=(r.s||[]).includes(i),q=((i-1)%bt===0&&i>a?" q":"")+(g.hl&&g.hl.includes(i)&&(g.hlr==null||g.hlr===ri)?" hl":"");
   if(r.k==="tone"||r.k==="pad"){const bar=r.bars[cb%r.bars.length];const st=bar.find(x=>x[0]===i),hold=bar.find(x=>i>x[0]&&i<x[0]+x[1]);
     return `<span class="cell ro${st?" on":hold?" hold":""}${q}" data-i="${i}" role="img" aria-label="${esc(r.n)}, шаг ${i}${st?", нота "+esc(st[3]||""):hold?", звучит":", тишина"}">${st&&st[3]?`<span class="tag" aria-hidden="true">${esc(st[3])}</span>`:""}</span>`}
   if(r.lvl){const v=r.v[i]??1;return `<button type="button" class="cell lvlcell${q}" data-g="${id}" data-r="${ri}" data-i="${i}" aria-label="${esc(r.n)}, шаг ${i}, уровень ${Math.round(v*127)}"><span class="lvl" style="height:${Math.max(6,v*100)}%"></span></button>`}
   const p=r.p&&r.p[i],sb=r.sub&&r.sub[i],v=r.v&&r.v[i],mt=r.t&&r.t[i];
   const inner=on&&v!=null&&v<1?`<span class="lvl" style="height:${v*100}%"></span>`:"";
   const tag=on&&mt?`<span class="tag" aria-hidden="true">${mt>0?"+":"−"}${Math.round(Math.abs(mt)*100)}</span>`:on&&sb?`<span class="tag" aria-hidden="true">×${sb}</span>`:on&&p?`<span class="tag" aria-hidden="true">${p}</span>`:"";
   return `<button type="button" class="cell${on&&!(v!=null&&v<1)?" on":""}${on&&p?" on prob":""}${q}" data-g="${id}" data-r="${ri}" data-i="${i}" aria-pressed="${on}" aria-label="${esc(r.n)}, шаг ${i}${on&&p?", вероятность "+p+"%":""}${on&&sb?", дробь ×"+sb:""}${on&&mt?", сдвиг "+(mt>0?"позже":"раньше")+" на "+Math.round(Math.abs(mt)*100)+"% шага":""}">${inner}${tag}</button>`}).join("")).join("");
 return `<div class="seq-grid" style="--cols:${b-a+1}"><span></span>${nums}${rows}</div>`};
 const split=typeof PHONE!=="undefined"&&PHONE.matches;
 return `<div class="seq" id="${id}"><div class="seq-head"><h4>${esc(g.t)}</h4><span class="ctl"><span>${g.bpm} BPM${g.scale&&g.scale!=="1_16"?" · шаг "+g.scale:""}</span>${g.noplay?"":`<button type="button" class="btn" data-play="${id}" aria-pressed="false" aria-label="Слушать: ${esc(g.t)}">▶ Слушать</button>`}${g.edited&&GRID_SRC[id]?`<button type="button" class="btn" data-greset="${id}">Вернуть пример</button>`:""}${GRID_UNDO[id]?`<button type="button" class="btn" data-gundo="${id}">Вернуть мои правки</button>`:""}</span></div>
 ${nb>1?`<div class="earrow gbars" role="group" aria-label="Какой такт показать"><span class="small muted">${seqPlaying===id?"Сейчас звучит":"Показан"} такт ${cb+1} из ${nb}</span>${R(1,nb).map(k=>`<button type="button" class="btn" data-gbar="${id}" data-b="${k-1}" aria-pressed="${k-1===cb}">Такт ${k}</button>`).join("")}</div>`:""}<div class="seq-wrap${split||g.len>16?" split":""}">${g.len>16&&g.len%16===0?R(1,g.len/16).map(k=>[16*k-15,16*k]).map(([a,b],k)=>`<p class="small" style="margin:0">Такт ${k+1} · шаги ${a}–${b} · страница ${k+1}</p>`+(split?blk(a,a+7)+blk(a+8,b):blk(a,b))).join(""):split?(g.len===12?blk(1,6)+blk(7,12):blk(1,8)+blk(9,16)):blk(1,16)}</div><p class="seq-note">${esc(relabel(g.note||""))} Нажимай на клетки, чтобы менять бит.</p></div>`}
const gridState={},GRID_SRC={},GRID_UNDO={};
let GRID_SAVED=store.get("p6grid",{});
function useGrid(id,src){GRID_SRC[id]=src;if(!gridState[id]){const g=JSON.parse(JSON.stringify(src));if(GRID_SAVED[id]){try{GRID_SAVED[id].forEach((r,ri)=>{if(g.rows[ri]){g.rows[ri].s=r.s;if(r.v)g.rows[ri].v=r.v;else delete g.rows[ri].v;if(r.p)g.rows[ri].p=r.p;else delete g.rows[ri].p;if(r.sub)g.rows[ri].sub=r.sub;else delete g.rows[ri].sub;if(r.t)g.rows[ri].t=r.t;else delete g.rows[ri].t}});g.edited=1}catch(e){}}gridState[id]=g}return gridState[id]}
function saveGrid(id){if(!GRID_SRC[id])return;delete GRID_UNDO[id];const g=gridState[id];GRID_SAVED[id]=g.rows.map(r=>({s:r.s,v:r.v,p:r.p,sub:r.sub,t:r.t}));g.edited=1;store.set("p6grid",GRID_SAVED)}
function undoGrid(id){const u=GRID_UNDO[id];if(!u)return;delete GRID_UNDO[id];if(seqPlaying===id)stopSeq();gridState[id]=u;saveGrid(id);refreshGrid(id)}
function resetGrid(id){if(gridState[id].edited)GRID_UNDO[id]=gridState[id];delete GRID_SAVED[id];store.set("p6grid",GRID_SAVED);const pl=seqPlaying===id;if(pl)stopSeq();gridState[id]=JSON.parse(JSON.stringify(GRID_SRC[id]));refreshGrid(id)}
function gridsFor(n){return (GRIDS[n]||[]).map((g,gi)=>{const id=`g${n}_${gi}`;useGrid(id,g);return gridHTML(gridState[id],id)}).join("")}
let seqNext=null;
const MG={};
function refreshGrid(id){const host=document.getElementById(id);if(!host||!gridState[id])return;const f=document.activeElement&&host.contains(document.activeElement)?document.activeElement.getAttribute("data-b"):null;{const h=gridHTML(gridState[id],id),pick=host.classList.contains("pick");host.outerHTML=host.closest(".recipe")?h.replace(/(<\/?)h4/g,"$1h3"):h;if(pick)document.getElementById(id).classList.add("pick")}if(seqPlaying===id){const pb=document.querySelector(`[data-play="${id}"]`);if(pb){pb.textContent="■ Стоп";pb.setAttribute("aria-pressed","true")}}if(f!=null){const b=document.querySelector(`[data-gbar="${id}"][data-b="${f}"]`);if(b)b.focus()}}
function stopSeq(){clearInterval(seqTimer);seqTimer=null;seqNext=null;document.querySelectorAll(".cell.now").forEach(c=>c.classList.remove("now"));document.querySelectorAll("[data-play]").forEach(b=>{b.textContent="▶ Слушать";b.setAttribute("aria-pressed","false")});seqPlaying=null;earBtns()}
function playSeq(id){const c=ac();if(!c)return;if(c.state==="suspended")c.resume();
 if(seqPlaying===id){stopSeq();return}stopSeq();seqPlaying=id;let g=gridState[id];let stepDur=60/g.bpm/spb(g);let step=0,next=c.currentTime+.05,bars=0;
 {const pb=document.querySelector(`[data-play="${id}"]`);if(pb){pb.textContent="■ Стоп";pb.setAttribute("aria-pressed","true")}}earBtns()
 seqTimer=setInterval(()=>{while(next<c.currentTime+.12){if(step===0&&seqNext){id=seqNext;seqNext=null;g=gridState[id];stepDur=60/g.bpm/spb(g);seqPlaying=id;bars=0;earBtns();{const m=id.match(/^trk_(.+)_([A-Z])$/);if(m){const mm=m;setTimeout(()=>trkSelect(mm[1],mm[2]),Math.max(0,(next-c.currentTime)*1000))}}}const i=step+1,tn=next-((g.swing&&i%4===3)?g.swing*stepDur:0);
  g.rows.forEach((r,ri)=>{CUR_LP=(r.lpS&&r.lpS[i])||r.lp||0;
   if(r.k==="tone"||r.k==="pad"){const bar=r.bars[bars%r.bars.length];bar.filter(x=>x[0]===i).forEach(x=>{if(x[4]&&Math.random()*100>x[4])return;(Array.isArray(x[2])?x[2]:[x[2]]).forEach(m=>tone(tn,x[1]*stepDur,m,r.vol||1,r.k))});return}
   // The background is one looped pad: the grid shows a single trigger, the 4 s sound is renewed every 16 steps.
   if(!r.s.includes(i)&&!(r.k==="amb"&&i>16&&r.s.includes(i-16)))return;
   if(r.k==="bass"){bassNote(tn,stepDur,r.v?r.v[i]??1:1);return}
   if(r.p&&r.p[i]&&Math.random()*100>r.p[i])return;
   const n=r.sub&&r.sub[i]||1,v=r.v&&r.v[i]!=null?r.v[i]:1;const tm=tn+(r.t&&r.t[i]||0)*stepDur;if(r.mg){const pv=MG[r.mg];if(pv){try{if(pv.gain.cancelAndHoldAtTime)pv.gain.cancelAndHoldAtTime(tm);else pv.gain.cancelScheduledValues(tm);pv.gain.linearRampToValueAtTime(0,tm+.012)}catch(e){}}}for(let k=0;k<n;k++){const gn=hit(r.k,tm+k*stepDur/n,v,r.pm&&r.pm[i]);if(r.mg)MG[r.mg]=gn}if(r.echo&&(!r.echo.on||r.echo.on.includes(i)))for(let e=1;e<=r.echo.n;e++)hit(r.k,tm+e*r.echo.t*stepDur,v*Math.pow(r.echo.fb,e))});
  CUR_LP=0;const tt=(next-c.currentTime)*1000,cid=id,bi=bars;
  if(i===1&&nBars(g)>1)setTimeout(()=>{if(seqPlaying!==cid)return;g.curBar=bi%nBars(g);refreshGrid(cid)},Math.max(0,tt));
  setTimeout(()=>{const el=document.getElementById(cid);if(seqPlaying!==cid||!el)return;el.querySelectorAll(".cell.now").forEach(x=>x.classList.remove("now"));el.querySelectorAll(`.cell[data-i="${i}"]`).forEach(x=>x.classList.add("now"))},Math.max(0,tt));
  next+=stepDur;step=(step+1)%(g.len||16);if(step===0&&++bars>=(g.loop||8)){setTimeout(stopSeq,tt+stepDur*1000);break}}},25)}
function regStages(){lessons.forEach(l=>{[].concat(l.stage||[],l.stages||[]).forEach(st=>{if(!TRACK.some(x=>x.id===st.id))TRACK.push(Object.assign({n:l.n,nocopy:1},st))})})}
regStages();
// The base goes into the source version, so the lesson's own "copy A to B" step still works.
function trkStart(t){const cell=t.startCell||t.from;const g=t.startRows?{bpm:t.bpm||96,rows:t.startRows,len:t.startLen}:(gridState[`trk_${t.id}_A`]||{bpm:t.bpm||96,rows:t.A||(t.V?t.V[0].rows:[]),len:t.V?t.V[0].len:t.lenA});const sk=t.startRows?"S":"A";if(t.startRows)useGrid(`trk_${t.id}_S`,{bpm:g.bpm,rows:g.rows,len:g.len,loop:16,noplay:1});const tones=g.rows.filter(r=>r.bars),rows=g.rows.filter(r=>r.s);
 const line=r=>{const weak=r.v?Object.keys(r.v).filter(i=>r.v[i]<1).map(Number):[];const ks=a=>a.map(n=>`${n} (${stepKey(n)})`).join(", ");return [`${r.n} — пэд ${r.p6||""}`,ks(r.s),weak.length?`тише (⟨WEAK⟩): ${ks(weak)}`:"—"]};
 return `<div class="box start-card"><h4>Начать с этого урока</h4><p class="small">Нет сохранённой версии ${t.from} или пришёл сразу сюда? Собери основу по карточке. В скобках — подпись на кнопке-шаге: темп ${g.bpm} BPM, длина ${g.len||16} шагов${t.bank?", "+t.bank:", банк F"}.</p>
 <p class="earrow"><button type="button" class="btn" data-earv="trk_${t.id}_${sk}" data-lbl="Послушать основу" data-toggle="1" aria-pressed="false">▶ Послушать основу</button></p>
 ${tableHTML({cap:"Основа",head:["Партия","Шаги","Акценты"],rows:rows.map(line).concat(tones.map(r=>[r.n,r.bars[0].map(x=>`${x[0]}: ${x[3]||""}${x[1]>1?` (${x[1]} шаг.)`:""}`).join(", "),"—"]))})}
 <ol class="drill"><li>${fmt(`Пустой паттерн ${cell}: [PATTERN] → держи [PATTERN] и нажми шаг ${+cell.split("-")[0]} → отпусти → шаг ${+cell.split("-")[1]} → [PATTERN]. Если там что-то есть, сохрани нужное (урок 01) и очисти: [SHIFT] + [OCT+ · MENU] → ⟨It.Pt⟩ → [C♯ · ENTER]. Темп: крути [TEMPO/VALUE] до ${g.bpm}. Длина: [SHIFT] + [D♯ · LAST] → ${g.len||16} → [C · EXIT].`)}</li><li>${fmt(t.bankHow||"Банк F: нажми [B/F] дважды (кнопка мигает), [KYBD] не горит.")}</li><li>${fmt("Для каждой партии: выбери пэд без звука ([PATTERN] + пэд) и нажми шаги из таблицы. Акцент: держи шаг и нажимай пэд до ⟨WEAK⟩.")}</li><li>${fmt(`Нажми [▶] и сверь с кнопкой «Послушать основу». Совпадает — сохрани в ${cell}: [▶] стоп → [SHIFT] + [TIE · WRITE] → ⟨Ptn⟩ → [C♯ · ENTER] — и переходи к шагам урока.`)}</li></ol></div>`}
const TRKSEL={};
function trkVars(t){if(t.V)return t.V.map((v,k)=>Object.assign({key:"ABCDEFG"[k]},v));const o=[];if(t.A)o.push({key:"A",lbl:"До",rows:t.A,len:t.lenA,swing:t.swingA});if(t.B)o.push({key:"B",lbl:"После",rows:t.B,len:t.lenB,swing:t.swingB,hl:t.hl,hlr:t.hlr});return o}
function trkGridHTML(id,key){return gridHTML(gridState[`trk_${id}_${key}`],`trk_${id}_${key}`)}
function trkSelect(id,key){if(!gridState[`trk_${id}_${key}`])return;TRKSEL[id]=key;const w=document.getElementById(`trk_${id}_gw`);if(w)w.innerHTML=trkGridHTML(id,key);document.querySelectorAll(`[data-earv^="trk_${id}_"]`).forEach(b=>b.classList.toggle("shown",b.dataset.earv===`trk_${id}_${key}`))}
function trkHTML(t){const id=t.id,vars=trkVars(t),has=vars.length>0,bpm=t.bpm||96;
 vars.forEach(v=>useGrid(`trk_${id}_${v.key}`,{t:`${t.track==="cmp"?"":t.to+" · "}${v.lbl}`,bpm:v.bpm||bpm,rows:v.rows,len:v.len,swing:v.swing||0,hl:v.hl,hlr:v.hlr,loop:16,noplay:1,note:v.note||(v.hl?"Рамкой отмечено то, что изменилось.":"")}));
 const sel=has?(TRKSEL[id]&&gridState[`trk_${id}_${TRKSEL[id]}`]?TRKSEL[id]:vars[vars.length-1].key):null;
 const btn=v=>`<button type="button" class="btn${v.key===sel?" shown":""}" data-earv="trk_${id}_${v.key}" data-lbl="${esc(v.lbl)}" aria-pressed="false" aria-label="Пример «${esc(v.lbl)}»">▶ ${esc(v.lbl)}</button>`;
 const tr=t.track||"main",ov=t.overview?`${tableHTML({cap:"Карта трека: каждая версия — отдельный паттерн",head:["Версия","Урок","Что добавляется","Роль"],rows:TRACK.filter(x=>(x.track||"main")===tr).map(x=>[x.to,"урок "+x.n,x.add,x.role])})}${t.final?tableHTML(t.final):""}<p class="small">Поэтому сохраняй каждую версию в свою ячейку, даже простое начало: в финале ты будешь переключать их вживую.</p>`:"";
 return `<div class="seq ear trk" id="trk_${id}"><div class="seq-head"><h4>${t.track==="cmp"?"Сравнение":"Сквозной трек · "+t.to} · ${esc(t.role)}</h4>${has?`<span class="ctl"><span>${bpm} BPM</span>${vars.map(btn).join("")}<button type="button" class="btn" data-earstop="trk_${id}_" hidden>■ Стоп</button></span>`:""}</div>${has?`<p class="small muted earstat" id="trk_${id}_st" aria-live="polite"></p>`:""}${t.rec?`<div class="recs"><p class="small"><b>Записи с P-6</b></p>${t.rec.map(([l,src,d])=>`<figure class="rec"><figcaption class="small"><b>${esc(l)}</b>${d?` — ${esc(d)}`:""}</figcaption><audio controls preload="none" src="${assetUrl(src)}"></audio></figure>`).join("")}</div>`:""}${t.sim?`<p class="small muted">${t.rec?"Ниже — имитация в браузере с сеткой, чтобы видеть, где звучит шорох.":"Звук — имитация в браузере, чтобы услышать разницу. На приборе будет твоя запись."}</p>`:""}
 ${ov}${t.track==="cmp"?`<p>${esc(t.add)}.</p>`:`<p><b>Начни с:</b> ${t.from?`версии ${t.from}`:"пустого паттерна"}. <b>Добавь:</b> ${esc(/^[А-ЯЁ][а-яё]/.test(t.add)?t.add[0].toLowerCase()+t.add.slice(1):t.add)}. <b>Сохрани в:</b> ${t.to}.</p>`}
 ${t.do?`<p>${fmt(t.do)}${t.from&&t.from!==t.to&&!t.nocopy?" "+fmt(TKCOPY):""}${t.track==="cmp"?"":" "+fmt(TKSAVE)}</p>`:""}
 ${has?`<p class="small muted">Сетка показывает выбранный пример; нажми кнопку примера, чтобы послушать и увидеть его шаги.</p><div id="trk_${id}_gw">${trkGridHTML(id,sel)}</div>`:""}
 <p class="small"><b>Проверка на слух.</b> ${esc(t.ear)}</p></div>`}
/* ---------------- TALLY (+/− per bar, two series) ---------------- */
const TALLY=store.get("p6tally",{});
function tallyHTML(key){const T=TALLY[key]||(TALLY[key]=[Array(8).fill(0),Array(8).fill(0)]);const sym=["·","+","−"],say=["не отмечен","хлопок был","хлопка не было"];
 const sum=r=>{const p=r.filter(x=>x===1).length,m=r.filter(x=>x===2).length,pp=r.some((x,i)=>x===1&&r[i+1]===1),mm=r.some((x,i)=>x===2&&r[i+1]===2);return {p,m,pp,mm,full:p+m===8}};
 const S=T.map(sum),both=S[0].full&&S[1].full;
 return `<div class="tally" id="tally_${key}"><p class="small"><b>Журнал.</b> Нажимай клетку такта: «+» — хлопок был, «−» — не было.</p>${T.map((r,ri)=>`<div class="tallyrow"><span class="small">Серия ${ri+1}</span><div class="earopts steps8" role="group" aria-label="Серия ${ri+1}">${r.map((v,i)=>`<button type="button" class="btn" data-tally="${key}" data-r="${ri}" data-i="${i}" aria-label="Серия ${ri+1}, такт ${i+1}: ${say[v]}">${sym[v]}</button>`).join("")}</div><span class="small muted">+ ${S[ri].p} · − ${S[ri].m}${S[ri].pp?" · два «+» подряд":""}${S[ri].mm?" · две паузы подряд":""}</span></div>`).join("")}
 <div aria-live="polite">${both?`<p class="small">${fmt((S[0].p===S[1].p?`В обеих сериях по ${S[0].p} — так тоже бывает, даже ровно 4 и 4.`:`Хлопков ${S[0].p} и ${S[1].p}: серии разные, и это нормально.`)+" Вероятность бросается заново на каждом проходе шага, поэтому подряд могут выпасть и два хлопка, и две паузы. А с ⟨P.2_4⟩ хлопок всегда во 2-м и 6-м тактах.")}</p>`:""}</div></div>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-tally]");if(!b)return;const k=b.dataset.tally,T=TALLY[k];T[+b.dataset.r][+b.dataset.i]=(T[+b.dataset.r][+b.dataset.i]+1)%3;store.set("p6tally",TALLY);const el=document.getElementById("tally_"+k);el.outerHTML=tallyHTML(k);const f=document.querySelector(`#tally_${k} [data-r="${b.dataset.r}"][data-i="${b.dataset.i}"]`);if(f)f.focus()});
const diagState={};
function diagHTML(id){const D=DIAGS[id],st=diagState[id]||(diagState[id]={c:Math.floor(Math.random()*D.cases.length),log:[],why:null}),C=D.cases[st.c];
 const fixed=st.log.includes(C.fix),ok=st.why===C.why;
 return `<div class="seq diag" id="diag_${id}"><div class="seq-head"><h4>Тренажёр · ${esc(D.t)}</h4><span class="ctl">Случай ${st.c+1} из ${D.cases.length}</span></div>
 <p>${fmt(D.symptom)}</p><p class="small">${fmt(C.story)}</p>
 <p><b>Что проверишь первым?</b></p><div class="earopts" role="group" aria-label="Проверки">${D.checks.map(([k,l,how])=>`<button type="button" class="btn" data-diag="${id}" data-c="${k}" aria-pressed="${st.log.includes(k)}"><span>${esc(l)}: ${fmt(how)}</span></button>`).join("")}</div>
 <ol class="drill" aria-live="polite">${st.log.map(k=>`<li><b>${esc(D.checks.find(x=>x[0]===k)[1])}.</b> ${fmt(C.res[k])}</li>`).join("")}</ol>
 ${fixed?`<div class="box task"><h4>Исправь на P-6</h4><p>${fmt(C.done)}</p><p><b>Самопроверка: почему пэд молчал?</b></p><div class="earopts" role="group" aria-label="Почему пэд молчал">${D.why.map((w,i)=>`<button type="button" class="btn" data-diagwhy="${id}" data-a="${i}" aria-pressed="${st.why===i}">${esc(w)}</button>`).join("")}</div><div aria-live="polite">${st.why==null?"":ok?`<p class="earfb ok">Верно. Удар слышен, и ты знаешь причину.</p>`:`<p class="earfb no">Пока нет. Перечитай, что показали проверки выше.</p>`}</div></div>`:""}
 <p class="earrow"><button type="button" class="btn" data-diagnew="${id}">Другой случай</button></p></div>`}
function diagRender(id,sel){const el=document.getElementById("diag_"+id);if(!el)return;el.outerHTML=diagHTML(id);const f=sel&&document.querySelector(`#diag_${id} ${sel}`);if(f)f.focus()}
document.addEventListener("click",e=>{
 const c=e.target.closest("[data-diag]");if(c){const id=c.dataset.diag,st=diagState[id];if(!st.log.includes(c.dataset.c))st.log.push(c.dataset.c);diagRender(id,`[data-c="${c.dataset.c}"]`);return}
 const w=e.target.closest("[data-diagwhy]");if(w){const id=w.dataset.diagwhy;diagState[id].why=+w.dataset.a;diagRender(id,`[data-diagwhy][data-a="${w.dataset.a}"]`);return}
 const n=e.target.closest("[data-diagnew]");if(n){const id=n.dataset.diagnew,st=diagState[id];st.c=(st.c+1)%DIAGS[id].cases.length;st.log=[];st.why=null;diagRender(id,"[data-diagnew]")}
});
const earState=store.get("p6ear",{});
function earBtns(){const L=id=>{const b=document.querySelector(`[data-earv="${id}"]`);return b?(b.dataset.lbl||id.slice(-1)):""};
 document.querySelectorAll("[data-earv]").forEach(b=>{const id=b.dataset.earv,lb=b.dataset.lbl||id.slice(-1),pl=seqPlaying===id,q=seqNext===id;b.setAttribute("aria-pressed",pl);b.classList.toggle("primary",pl);b.classList.toggle("queued",q);b.textContent=(pl?"♪ ":q?"→ ":"▶ ")+lb});
 document.querySelectorAll("[data-earstop]").forEach(x=>{const g=x.dataset.earstop,on=!!seqPlaying&&seqPlaying.startsWith(g);x.hidden=!on;const st=document.getElementById(g+"st");if(st)st.textContent=on?`Звучит ${L(seqPlaying)}`+(seqNext&&seqNext.startsWith(g)?`, с нового такта — ${L(seqNext)}`:""):""})}
function earHTML(eid){const E=EARS[eid],st=earState[eid]||(earState[eid]={v:Math.floor(Math.random()*E.vars.length),ans:null,show:false}),V=E.vars[st.v];
 gridState[`ear_${eid}_A`]={bpm:V.bpmA||E.bpm,rows:V.A||E.A,loop:16};gridState[`ear_${eid}_B`]={bpm:V.bpmB||E.bpm,rows:V.B,loop:16};
 const opts=E.pick==="step"?R(1,16).map(i=>`<button type="button" class="btn" data-earans="${eid}" data-a="${i}" aria-pressed="${st.ans===i}" aria-label="Шаг ${i}">${i}</button>`).join("")
  :E.opts.map((o,i)=>`<button type="button" class="btn" data-earans="${eid}" data-a="${i}" aria-pressed="${st.ans===i}">${esc(o)}</button>`).join("");
 const ok=st.ans!=null&&st.ans===V.ans;
 const fb=st.ans==null?"":ok?`<p class="earfb ok">Верно. ${fmt(V.why)}</p>`:`<p class="earfb no">Пока нет. ${fmt(E.pick==="step"?`Двойной удар звучит ${st.ans<V.ans?"позже":"раньше"} шага ${st.ans}.`:E.hint)} Послушай A и B ещё раз.</p>`;
 const gid=`ear_${eid}_g${st.v}`;if(st.show)useGrid(gid,{t:V.gt||"Пример B по шагам",bpm:V.bpmB||E.bpm,rows:V.B,hl:V.hl,hlr:V.hlr??0,note:V.gnote||"Рамкой отмечены шаги, которые отличаются от A."});
  earState[eid]=st;
  store.set("p6ear",earState);
  return `<div class="seq ear" id="ear_${eid}"><div class="seq-head"><h4>${esc(E.t)}</h4><span class="ctl">${E.bpm?`<span>${E.bpm} BPM</span>`:""}${["A","B"].map(v=>`<button type="button" class="btn" data-earv="ear_${eid}_${v}" aria-pressed="false" aria-label="Пример ${v}">▶ ${v}</button>`).join("")}<button type="button" class="btn" data-earstop="ear_${eid}_" hidden>■ Стоп</button></span></div><p class="small muted earstat" id="ear_${eid}_st" aria-live="polite"></p>
 <p class="small">${fmt(E.intro)} Включи A, потом выбери B прямо во время игры: текущий такт доиграет, и с первой доли следующего зазвучит B. Обратно — так же.</p>
 <p><b>${esc(E.q)}</b></p><div class="earopts${E.pick==="step"?" steps16":""}" role="group" aria-label="${esc(E.q)}">${opts}</div><div aria-live="polite">${fb}</div>
 <p class="earrow"><button type="button" class="btn" data-earshow="${eid}" aria-expanded="${st.show}">${st.show?"Скрыть шаги":"Показать шаги"}</button>${E.vars.length>1?`<button type="button" class="btn" data-earnew="${eid}">Другое задание</button>`:""}</p>
 ${st.show?gridHTML(gridState[gid],gid):""}
 <div class="box task"><h4>Повтори на P-6</h4><p>${fmt(ok||!E.p6pre?(V.p6||E.p6):E.p6pre)}</p></div></div>`;
}
function earRender(eid,focusSel){const el=document.getElementById("ear_"+eid);if(!el)return;el.outerHTML=earHTML(eid);earBtns();if(focusSel){const f=document.querySelector(`#ear_${eid} ${focusSel}`);if(f)f.focus()}}
document.addEventListener("click",e=>{
 const v=e.target.closest("[data-earv]");if(v){const id=v.dataset.earv,c=ac();if(!c)return;if(c.state==="suspended")c.resume();{const m=id.match(/^trk_(.+)_([A-Z])$/);if(m&&!v.dataset.toggle)trkSelect(m[1],m[2])}
  if(seqPlaying===id){if(seqNext){seqNext=null;earBtns()}else if(v.dataset.toggle)stopSeq();return}
  if(seqPlaying&&seqPlaying.slice(0,-1)===id.slice(0,-1)){seqNext=id;earBtns();return}
  playSeq(id);return}
 const sp=e.target.closest("[data-earstop]");if(sp){stopSeq();const v=sp.parentElement.querySelector("[data-earv]");if(v)v.focus();return}
 const a=e.target.closest("[data-earans]");if(a){const eid=a.dataset.earans,st=earState[eid];st.ans=+a.dataset.a;if(st.ans===EARS[eid].vars[st.v].ans)st.show=true;earState[eid]=st;store.set("p6ear",earState);earRender(eid,`[data-a="${a.dataset.a}"]`);return}
 const sh=e.target.closest("[data-earshow]");if(sh){const eid=sh.dataset.earshow;earState[eid].show=!earState[eid].show;store.set("p6ear",earState);earRender(eid,"[data-earshow]");return}
 const nw=e.target.closest("[data-earnew]");if(nw){const eid=nw.dataset.earnew,st=earState[eid],n=EARS[eid].vars.length;if(seqPlaying&&seqPlaying.startsWith(`ear_${eid}_`))stopSeq();st.v=(st.v+1+Math.floor(Math.random()*(n-1)))%n;st.ans=null;st.show=false;earState[eid]=st;store.set("p6ear",earState);earRender(eid,"[data-earnew]");return}
});
document.addEventListener("click",e=>{
 const ch=e.target.closest("[data-chord]");if(ch){const c=ac();if(c){if(c.state==="suspended")c.resume();ch.dataset.chord.split(",").map(Number).forEach(n=>tone(c.currentTime+.02,1.2,60+n,.8,"tone"))}return}
 const hb=e.target.closest("[data-hit]");if(hb){const c=ac();if(c){if(c.state==="suspended")c.resume();hit(hb.dataset.hit,c.currentTime+.02,1)}return}
 const gu=e.target.closest("[data-gundo]");if(gu){const id=gu.dataset.gundo;undoGrid(id);const b=document.querySelector(`[data-greset="${id}"]`);if(b)b.focus();return}
 const gr=e.target.closest("[data-greset]");if(gr){const id=gr.dataset.greset;resetGrid(id);const pb=document.querySelector(`[data-gundo="${id}"]`)||document.querySelector(`[data-play="${id}"]`)||document.querySelector(`.cell[data-g="${id}"]`);if(pb)pb.focus();return}
 const gb=e.target.closest("[data-gbar]");if(gb){const id=gb.dataset.gbar;gridState[id].curBar=+gb.dataset.b;refreshGrid(id);const b=document.querySelector(`[data-gbar="${id}"][data-b="${gb.dataset.b}"]`);if(b)b.focus();return}
 const pb=e.target.closest("[data-play]");if(pb){playSeq(pb.dataset.play);return}
 const cell=e.target.closest(".cell[data-g]");if(!cell||cell.disabled)return;const g=gridState[cell.dataset.g],r=g.rows[+cell.dataset.r],i=+cell.dataset.i;
 if(r.lvl){const v=r.v[i]??1;r.v[i]=v>=1?0:v<.28?.28:1}else{const at=r.s.indexOf(i);if(at>=0)r.s.splice(at,1);else{r.s.push(i);if(r.p)delete r.p[i];if(r.v)delete r.v[i];if(r.sub)delete r.sub[i];if(r.t)delete r.t[i]}if(!r.lvl&&r.k!=="bass"&&r.s.includes(i))hit(r.k,ac()?ac().currentTime:0,1)}
 saveGrid(cell.dataset.g);refreshGrid(cell.dataset.g);{const c2=document.querySelector(`#${cell.dataset.g} .cell[data-r="${cell.dataset.r}"][data-i="${cell.dataset.i}"]`);if(c2)c2.focus()}
});
/* ---------------- LESSON RENDER ---------------- */
let done=store.get("p6done",{});
runMigrations(done);
function clipsHTML(c){const lane=(name,clips,note)=>`<div class="cl-row"><span class="cl-name">${esc(name)}</span><div class="cl-lane">${clips.map(([a,b,lab,bad])=>`<span class="cl-clip${bad?" bad":""}" style="left:${a/2*100}%;width:${(b-a)/2*100}%">${esc(lab)}</span>`).join("")}</div>${note?`<span class="cl-note small">${esc(note)}</span>`:""}</div>`;
 return c.map(v=>`<figure class="clips"><figcaption class="small"><b>${esc(v.t)}</b></figcaption><div class="cl-row cl-head"><span class="cl-name"></span><div class="cl-lane"><span class="cl-bar" style="left:0">Такт 1</span><span class="cl-bar" style="left:50%">Такт 2</span></div></div>${v.rows.map(r=>lane(r[0],r[1],r[2])).join("")}</figure>`).join("")}
function tableHTML(t){return `<div class="tablewrap"><table><caption class="small" style="text-align:left;padding-bottom:4px">${esc(relabel(t.cap))}</caption><thead><tr>${t.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map(c=>`<td>${fmt(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`}
function extBox(x){const r=x.filter(e=>e[2]==="roland"),c=x.filter(e=>e[2]==="com"),id=x.filter(e=>e[2]==="idea");const a=e=>`<a href="${e[1]}" target="_blank" rel="noopener">${esc(e[0])} <span aria-hidden="true">↗</span></a>`;
  return `<div class="box"><h4>Не из руководства</h4>${r.length?`<p class="small">Справка Roland: ${r.map(a).join(", ")}.</p>`:""}${c.length?`<p class="small">Совет с форума Elektronauts, проверь на своём приборе: ${c.map(a).join(", ")}.</p>`:""}${id.length?`<p class="small">Идея упражнения: ${id.map(a).join(", ")}.</p>`:""}</div>`}
function linksBox(keys){return `<div class="box"><h4>Сайты и программы</h4><ul class="small" style="margin:0;padding-left:18px;display:grid;gap:6px">${keys.map(k=>{const L=LINKS[k];return `<li><a href="${L[1]}" target="_blank" rel="noopener">${esc(L[0])} <span aria-hidden="true">↗</span></a><br>${esc(relabel(L[2]))}</li>`}).join("")}</ul></div>`}
let focus=store.get("p6focus",{});
function saveFocus(){store.set("p6focus",focus)}
let fullPref=store.get("p6full",{});
function autoStep(l){if(focus[l.n]!=null||fullPref[l.n])return;const i=act(l).find(k=>!done[l.n+"-"+k]);if(i!=null)focus[l.n]=i}
function stepGrid(n,txt){const G=GRIDS[n];if(!G)return -1;const t=txt.replace(/\([^)]*\)/g,"");const set=new Set();for(const m of t.matchAll(/шаг(?:и|ах|ам)\s+([\d\s,и]+)/gi))for(const d of m[1].match(/\d+/g)||[])set.add(+d);if(set.size<2)return -1;const S=[...set];
 const fit=r=>{const rs=new Set(r.s||[]);return S.every(x=>rs.has(x))&&(S.length===rs.size||S.length>=3)};for(let gi=0;gi<G.length;gi++){const ri=G[gi].rows.findIndex(fit);if(ri>=0)return [gi,ri]}return -1}
function doneCnt(l){return act(l).filter(i=>done[l.n+"-"+i]).length}
const INFO=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>`;
function stepsHTML(l){const sp=PARTS[l.n]||[];const letters="абвг";let out="";
 l.steps.forEach((st,i)=>{const pi=sp.indexOf(i);
  if(sp.length&&i===0)out+=`<li class="parthead">Занятие 1 (часть а)</li>`;
  if(pi>=0)out+=`<li class="parthead">Занятие ${pi+2} (часть ${letters[pi+1]})</li>`;
  if(isTip(l.n,i)){out+=`<li class="tip" data-si="${i}"><span class="tipmark" aria-hidden="true">${INFO}</span><p><span class="vh">Совет. </span>${fmt(st)}</p></li>`;return}
  const id=`s${l.n}-${i}`,on=done[l.n+"-"+i],pp=stepParts(st);
  out+=`<li class="${on?"on":""}${pp?" hasparts":""}" data-si="${i}"><input type="checkbox" id="${id}" data-k="${l.n}-${i}"${on?" checked":""}><label for="${id}">${fmt(st)}</label>${pp?`<ol class="parts" aria-label="То же по действиям">${pp.map(x=>`<li><button type="button" class="pt" aria-pressed="false"><span>${fmt(x)}</span></button></li>`).join("")}</ol>`:""}</li>`});
 return out}
function refLabel(l){const p=[];if(GRIDS[l.n]||TRACK.some(t=>t.n===l.n&&t.start))p.push("сетки");if(l.chords)p.push("аккорды");if(l.table)p.push("таблицу");if(TRACK.some(t=>t.n===l.n||(t.also||[]).includes(l.n)))p.push("треки");if(l.ear)p.push("на слух");if(l.diag)p.push("диагностику");if(l.full)p.push("планы Б");return p.length?p.join(" и ").replace(/ и (?=.* и )/,", ")+" урока":""}
function stepParts(st){if(typeof st!=="string")return null;const out=[];
 if(st.includes("?"))return null;
 for(const se of st.split(/(?<=[.!])\s+(?=[А-ЯЁA-Z\[⟨])/)){if(out.length&&/^(На дисплее|Дисплей|А лучше)/.test(se)){out[out.length-1]+=" "+se;continue}out.push(se)}
 const p=out.map(x=>x.trim()).filter(Boolean);if(p.some(x=>x.split("(").length!==x.split(")").length))return null;return p.length>=3&&p.length<=9?p:null}
const ruMark=url=>inRussian(url)?" · in Russian":"";
function lessonHTML(l,open){return lessonHTML0(l,open).replace("блок «Если все пэды заняты» ниже",`<a href="#l-${l.n}-full">блок «Если все пэды заняты»</a> ниже`)}
const lvChip=l=>`<span class="lvchip">уровень ${l.lv.slice(1)}</span>`;
function lessonRowHTML(l){autoStep(l);const tot=act(l).length,cnt=doneCnt(l);
 return `<div class="lesson${cnt===tot?" complete":""}${focus[l.n]!=null?" focusmode":""}"><a class="lrow" aria-label="Урок ${lbl(l.n)} · ${esc(l.t)}, уровень ${l.lv.slice(1)}, ${sesLabel(l)}, пройдено ${cnt} из ${tot} ${plural(tot,"шага","шагов","шагов")}" href="${lessonUrl(l.n)}"><span class="lnum">${lbl(l.n)}</span><span><h3>${esc(l.t)}</h3>${lvChip(l)}<span class="lmeta">${sesLabel(l)}</span><span class="lcount">${cnt} / ${tot}</span></span></a></div>`}
function lessonHTML0(l,open){autoStep(l);
 const tot=act(l).length,cnt=doneCnt(l),complete=cnt===tot;
 return `<details class="lesson${complete?" complete":""}${focus[l.n]!=null?" focusmode":""}" data-n="${l.n}"${open?" open":""}>
<summary><span class="lnum">${lbl(l.n)}</span><span><h3>${esc(l.t)}</h3>${lvChip(l)}<span class="lmeta">${sesLabel(l)}</span><span class="lcount">${cnt} / ${tot}</span></span></summary>
<div class="lbody">
${complete?doneHTML(l):""}<div class="lrow"><p class="goal" style="flex:1;min-width:0">${fmt(l.goal)}</p><button type="button" class="btn" data-focus="${l.n}" aria-pressed="${focus[l.n]!=null}">${focus[l.n]!=null?"Показать весь урок":"Режим по шагам"}</button>${(GRIDS[l.n]||[]).length>1?`<button type="button" class="btn quiet" data-tosteps="${l.n}">К шагам <span aria-hidden="true">↓</span></button>`:""}<a class="btn quiet permalink" href="#l-${l.n}" aria-label="Ссылка на урок ${lbl(l.n)}">Ссылка на урок</a></div>
${l.gloss?`<details class="hideinfocus refbox"><summary>Словарик ударных: как звучит каждый барабан</summary>${stepNames(relabel(GLOSS.replace("<h4>Словарик ударных</h4>","")))}</details>`:""}${l.chords?`<div class="lref">${chordsHTML(l.chords)}</div>`:""}
${GRIDS[l.n]?`<div class="lref" style="display:grid;gap:10px">${gridsFor(l.n)}</div>`:""}
${(()=>{const st=TRACK.filter(t=>t.n===l.n&&t.start).map(trkStart).join("");return st?`<div class="lref"><details class="refbox"><summary>Пришёл сразу сюда? Собери основу по карточке</summary>${st.replace("<h4>Начать с этого урока</h4>","")}</details></div>`:""})()}<p class="fpos" aria-live="polite"></p><ol class="steps">${stepsHTML(l)}</ol>${l.table?`<div class="lref">${tableHTML(l.table)}</div>`:""}
<div class="focusbar"><button type="button" class="btn" data-fprev="${l.n}"><span aria-hidden="true">←</span> Назад</button><button type="button" class="btn primary" data-fnext="${l.n}">Готово <span aria-hidden="true">✓</span></button><button type="button" class="btn" data-focus="${l.n}">Весь урок</button><span class="khint" aria-hidden="true">Enter — готово, ← → — листать шаги</span></div>
<div class="ftools">${refLabel(l)?`<button type="button" class="btn quiet" data-fref="${l.n}" aria-expanded="false">Показать ${refLabel(l)} <span aria-hidden="true">▾</span></button>`:""}<a class="btn quiet flink" href="#l-${l.n}">Ссылка на шаг</a></div>
<div class="hideinfocus" style="display:grid;gap:14px">
${TRACK.filter(t=>t.n===l.n||(t.also||[]).includes(l.n)).sort((a,b)=>(b.first|0)-(a.first|0)).map(trkHTML).join("")}${l.ear?l.ear.map(earHTML).join(""):""}${l.diag?l.diag.map(diagHTML).join(""):""}
${GL[l.n]?`<p class="small"><a href="#tracks"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/></svg>${esc(GL[l.n])} <span>, рецепты жанров в «Собери трек»</span> <span aria-hidden="true">→</span></a></p>`:""}
${l.src?`<p class="small muted">Идея из ролика ${esc(l.src)}${LANG==="en"&&/CREW/.test(l.src)?" · in Russian":""}. Нажатия сверены с руководством Roland.</p>`:""}
${l.ext?extBox(l.ext):""}
${l.tc?`<div class="box"><h4>Смотри в роликах · нужен интернет</h4><p class="small">${l.tc.map(t=>{const [m,sec]=t[1].split(":").map(Number);return `<a href="https://www.youtube.com/watch?v=${t[0]}&t=${m*60+sec}s" target="_blank" rel="noopener">▶ ${t[1]} · ${esc(t[2])}${ruMark(Y+t[0])}</a>`}).join("<br>")}</p></div>`:""}
${LESSON_LINKS[l.n]?linksBox(LESSON_LINKS[l.n]):""}
${l.more?`<div class="box"><h4>Дополнительные опыты</h4><ul class="drill">${l.more.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul></div>`:""}
${l.full?`<div class="box" id="full_${l.n}" tabindex="-1"><h4>Если все пэды заняты</h4><ol class="drill">${l.full.map(x=>`<li>${fmt(x)}</li>`).join("")}</ol></div>`:""}
${l.fixes?`<div class="box"><h4>Как исправить ошибку</h4><ul class="drill">${l.fixes.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul></div>`:""}
${l.warn?`<div class="box warn"><h4>Важно</h4><p>${fmt(l.warn)}</p></div>`:""}
<div class="box"><h4>Что должно получиться</h4><p>${fmt(l.check)}</p></div>
${l.task?`<div class="box task"><h4>Творческое задание</h4><p>${fmt(l.task)}</p></div>`:""}
${l.drill?[].concat(l.drill).map(d=>`<div class="box task"><h4>Упражнение · ${esc(d.t)}</h4><p>${fmt(d.goal)}</p><ol class="drill">${d.steps.map(x=>`<li>${fmt(x)}</li>`).join("")}</ol>${d.table?tableHTML(d.table):""}${d.clips?clipsHTML(d.clips):""}${d.tally?tallyHTML(l.n+"_"+d.tally):""}<p><b>Самопроверка.</b> ${fmt(d.check)}</p></div>`).join(""):""}
<div class="box srcs"><h4>Источники</h4><ul class="small"><li><a href="${M}${l.page}.html" target="_blank" rel="noopener">Раздел руководства Roland <span aria-hidden="true">↗</span></a></li>${allVids.filter(v=>v[3].includes(l.n)).map(v=>`<li><a href="${v[1]}" target="_blank" rel="noopener">${esc(v[0])}${ruMark(v[1])} <span aria-hidden="true">↗</span></a></li>`).join("")}</ul></div>
</div>
${complete?"":nextHTML(l)}
</div></details>`}
function nextHTML(l){const sec=secOf(l.n);const nx=sec?sec.order[sec.order.indexOf(l.n)+1]:null;
 if(nx){const L=lessonByN(nx);return `<p class="nextles"><a class="btn" href="#${lessonHash(nx)}" data-open="${nx}">Следующий урок: ${lbl(nx)} · ${esc(L.t)} <span aria-hidden="true">→</span></a></p>`}
 return sec&&sec.id==="base"?`<p class="nextles"><a class="btn" href="#skills">База пройдена: выбери навык или собери трек <span aria-hidden="true">→</span></a></p>`:`<p class="nextles"><a class="btn" href="#branch-${sec?sec.id:""}" data-scroll="branchOther">Раздел пройден: что дальше <span aria-hidden="true">↓</span></a></p>`}
function doneHTML(l){return `<div class="donecard"><span class="lcd" aria-hidden="true">donE</span><div><b>Урок ${lbl(l.n)} пройден</b><p>Все шаги отмечены в гайде. Паттерн на самом приборе сохраняй через ${fmt("[SHIFT] + [TIE · WRITE]")}.</p></div>${nextHTML(l).replace('class="btn"','class="btn primary"')}</div>`}
function hasUndo(){const u=store.get("p6undo",null);return !!(u&&Object.keys(u.d||{}).length)}
function dropUndo(){if(hasUndo())store.set("p6undo",null);const n=document.getElementById("undoNote");if(n)n.hidden=true}
function announce(t){const a=document.getElementById("announce");if(a){a.textContent="";setTimeout(()=>{a.textContent=t},60)}}
function resumePoint(){const last=store.get("p6last",null);const first=l=>act(l).find(k=>!done[l.n+"-"+k]);
 const cands=[];if(last&&lessonByN(last)){cands.push(last);cands.push(...secOf(last).order)}SECTIONS.forEach(x=>cands.push(...x.order));
 for(const n of cands){const l=lessonByN(n);if(!l)continue;const i=first(l);if(i!=null){const a=act(l);return {l,i,k:a.indexOf(i),tot:a.length,fresh:!Object.keys(done).length}}}return null}
function earlierNote(r){const base=SECTIONS[0],idx=base.order.indexOf(r.l.n),upto=idx<0?base.order.length:idx;
 const e=base.order.slice(0,upto).map(lessonByN).find(l=>l&&doneCnt(l)<act(l).length);if(!e)return "";const i=act(e).find(k=>!done[e.n+"-"+k]);
 const more=base.order.slice(0,upto).map(lessonByN).filter(l=>l&&l!==e&&doneCnt(l)<act(l).length).length;
 return `<p class="also">В уроке ${lbl(e.n)} остались шаги${more?` (и ещё ${more} ${plural(more,"урок","урока","уроков")} до текущего)`:""}: <a href="#lessons" data-open="${e.n}" data-step="${i}">вернуться к ним <span aria-hidden="true">→</span></a></p>`}
function renderResume(){document.body.classList.toggle("returning",Object.keys(done).length>0);const r=resumePoint();const all=lessons.length,dl=lessons.filter(l=>doneCnt(l)===act(l).length).length;
 const html=!r?`<a class="btn primary" href="#tracks">Все уроки пройдены. Дальше: собери трек <span aria-hidden="true">→</span></a>`
 :r.fresh?`<a class="btn primary" href="#${lessonHash(r.l.n)}" data-open="${r.l.n}" data-step="${r.i}">Начать с урока ${lbl(r.l.n)} · ${esc(r.l.t)} <span aria-hidden="true">→</span></a><p>Первый урок без компьютера: наушники, звук пэдов и заводские паттерны. Следом — бэкап заводских звуков, чтобы дальше смело экспериментировать.</p>`
 :`<a class="btn primary" href="#${lessonHash(r.l.n)}" data-open="${r.l.n}" data-step="${r.i}">Продолжить: ${lbl(r.l.n)} · ${esc(r.l.t)} <small>${(PARTS[r.l.n]||[]).length?`занятие ${(PARTS[r.l.n]||[]).filter(x=>x<=r.i).length+1} · `:""}шаг ${r.k+1} из ${r.tot}</small> <span aria-hidden="true">→</span></a>${earlierNote(r)}<p>${progressLine()}</p>`;
 const s=document.getElementById("resumeStart");if(s)s.innerHTML=html;const l=document.getElementById("resumeLessons");if(l)l.innerHTML=html.replace(/<p>[^<]*<\/p>$/,"")}
function progressLine(){const b=secStats(SECTIONS[0]);
 if(b.dn<b.ls.length){const r=resumePoint();return `База: пройдено ${b.dn} из ${b.ls.length} ${plural(b.ls.length,"урока","уроков","уроков")} · ${b.sd} из ${b.steps} ${plural(b.steps,"шага","шагов","шагов")}`+""}
 const total=lessons.reduce((a,l)=>a+act(l).length,0),n=lessons.reduce((a,l)=>a+doneCnt(l),0),dl=lessons.filter(l=>doneCnt(l)===act(l).length).length;
 return `База пройдена · всего уроков пройдено ${dl} из ${lessons.length} · ${n} ${plural(n,"шаг","шага","шагов")} из ${total}`}
function secStats(sec){const ls=sec.order.map(lessonByN).filter(Boolean);
 const dn=ls.filter(l=>doneCnt(l)===act(l).length).length;
 const steps=ls.reduce((a,l)=>a+act(l).length,0),sd=ls.reduce((a,l)=>a+doneCnt(l),0);
 const ses=ls.reduce((a,l)=>a+(SES[l.n]?1:(PARTS[l.n]||[]).length+1),0);return {ls,dn,steps,sd,ses}}
function curBase(){const b=SECTIONS[0];const ls=b.order.map(lessonByN);const last=store.get("p6last","");const isDone=l=>doneCnt(l)===act(l).length;
 if(last&&b.order.includes(last)&&!isDone(lessonByN(last)))return lessonByN(last);return ls.find(l=>!isDone(l))||null}
function pathHTML(){const b=SECTIONS[0],ls=b.order.map(lessonByN),cur=curBase();const isDone=l=>doneCnt(l)===act(l).length;
 return `<section class="card pathcard" aria-labelledby="pathH"><h2 id="pathH">Путь</h2><ol class="pathline" style="--n:${ls.length}">${ls.map(l=>{const d=isDone(l),c=cur&&cur.n===l.n;return `<li class="${d?"done":""}${c?" cur":""}"><a href="#l-${l.n}" aria-label="Урок ${lbl(l.n)} · ${esc(l.t)}${d?", пройден":c?", ты здесь":""}"${c?' aria-current="step"':""}>${lbl(l.n)}</a><span class="pl" aria-hidden="true">${esc(l.t.split(/[:,]/)[0])}</span></li>`}).join("")}</ol>
 ${cur?"":`<p class="pathnow"><b>База пройдена.</b> Выбирай навык или собери трек ниже.</p>`}</section>`}
function skillTile(sec){const st=secStats(sec);return `<a class="skill${st.dn===st.ls.length?" complete":""}" href="#branch-${sec.id}"><span class="bt">${esc(sec.name)}</span><span class="sd">${esc(relabel(sec.desc))}</span><span class="small muted">${st.ls.length} ${plural(st.ls.length,"урок","урока","уроков")} · ≈ ${st.ses} ${plural(st.ses,"занятие","занятия","занятий")}</span><span class="bar" role="progressbar" aria-label="Шаги раздела ${esc(sec.name)}" aria-valuemin="0" aria-valuemax="${st.steps}" aria-valuenow="${st.sd}"><i style="transform:scaleX(${st.steps?st.sd/st.steps:0})"></i></span></a>`}
function trackTile(sec){const st=secStats(sec),id="prev_"+sec.id;const stg=TRACK.filter(t=>t.track!=="cmp"&&sec.order.includes(t.n)&&(t.V||t.B));const last=stg[stg.length-1];
 if(last&&!gridState[id]){const v=last.V?last.V[last.V.length-1]:{rows:last.B,len:last.lenB,swing:last.swingB};gridState[id]={t:sec.name,bpm:v.bpm||last.bpm||sec.bpm||96,rows:v.rows,len:v.len,swing:v.swing||0,loop:4}}
 return `<div class="trackc${st.dn===st.ls.length?" complete":""}"><a class="tt" href="#branch-${sec.id}">${esc(sec.name)} <span class="go" aria-hidden="true">→</span></a><span class="tm">${sec.bpm} BPM · ${esc(sec.dur)} · ${st.ls.length} ${plural(st.ls.length,"урок","урока","уроков")}${sec.recipe?" · есть рецепт":""}</span>${GENRE_TRAIT[sec.id]?`<span class="trait"><b>Чем узнаётся:</b> ${GENRE_TRAIT[sec.id]}.</span>`:""}<span class="ta">${last?`<button type="button" class="btn" data-play="${id}" aria-pressed="false" aria-label="Слушать: ${esc(sec.name)}">▶ Слушать</button>`:""}</span>${st.sd?`<span class="tprog"><span class="bar" role="progressbar" aria-label="Шаги трека ${esc(sec.name)}" aria-valuemin="0" aria-valuemax="${st.steps}" aria-valuenow="${st.sd}"><i style="transform:scaleX(${st.sd/st.steps})"></i></span><span>${st.dn===st.ls.length?"готово":`пройдено ${st.dn} из ${st.ls.length}`}</span></span>`:""}</div>`}
function skillsHTML(){const sk=SECTIONS.slice(1).filter(x=>!x.genre);return `<div class="levelhead"><h2>Навыки</h2></div><p class="secdesc">Отдельные темы, в любом порядке. Теорию можно пройти до базы, остальное — когда база пройдена или по ходу.</p><div class="skills" id="forkMain">${sk.map(skillTile).join("")}</div>`}
function tracksHTML(){const G=SECTIONS.filter(x=>x.genre),MAIN=["g-lofi","g-amb","g-dnb"],b=secStats(SECTIONS[0]),bd=b.dn===b.ls.length;
 const root=`<a class="troot${bd?" complete":""}" href="#lessons"><span class="lcd" aria-hidden="true">${bd?"donE":"bASE"}</span><span class="tt">База</span><span class="tm">Бит, бас, ноты, моушены, запись — общее для всех жанров.</span><span class="tm">${bd?"Пройдена: можно в любой жанр.":`Пройдено ${b.dn} из ${b.ls.length} ${plural(b.ls.length,"урока","уроков","уроков")}. Лучше начать с неё.`}</span></a>`;
 return `<div class="levelhead"><h2>Собери трек</h2></div><p class="secdesc">От базы — к жанрам. Трек в жанре собирается по слоям, от первого грува до записи; у главных жанров есть рецепт с сеткой. Нажми «Слушать», чтобы услышать, к чему придёшь.</p>
<div class="tree">${root}<div class="tbranches" id="forkGenre">${G.filter(x=>MAIN.includes(x.id)).map(trackTile).join("")}</div></div>
<h3 class="trkgroup">Ещё ${G.length-MAIN.length} ${plural(G.length-MAIN.length,"направление","направления","направлений")}</h3><p class="secdesc">В любом порядке, когда захочется нового.</p><div class="tracks">${G.filter(x=>!MAIN.includes(x.id)).map(trackTile).join("")}</div>`}
function branchTile(sec,showList){const st=secStats(sec);
 return `<a class="branch${st.dn===st.ls.length?" complete":""}" href="#branch-${sec.id}"><span class="bname"><span class="bt">${esc(sec.name.replace(/^(Ветка|Жанр) · /,""))}</span><span class="go">Открыть <span aria-hidden="true">→</span></span></span>
 <span class="bdesc">${esc(relabel(sec.desc))}</span>
 ${showList?`<span class="bles">${st.ls.map(l=>`${lbl(l.n)} · ${esc(l.t)}`).join("<br>")}</span>`:""}
 <span class="bmeta"><span>${st.ls.length} ${plural(st.ls.length,"урок","урока","уроков")} · ≈ ${st.ses} ${plural(st.ses,"занятие","занятия","занятий")}</span><span class="bar" role="progressbar" aria-label="Шаги раздела" aria-valuemin="0" aria-valuemax="${st.steps}" aria-valuenow="${st.sd}"><i style="transform:scaleX(${st.steps?st.sd/st.steps:0})"></i></span><span>${st.dn} из ${st.ls.length}</span></span></a>`}
function bindDetails(box){box.querySelectorAll("details").forEach(d=>{if(focus[d.dataset.n]!=null)placeFocus(d.dataset.n)})}
function renderLessons(){
  const box=document.getElementById("lessonList");
  const base=SECTIONS[0],st=secStats(base);
  if(box){let html=pathHTML();
  html+=`<div class="levelhead"><h2>${base.name}</h2><span id="baseStat">${base.span} · пройдено уроков ${st.dn} из ${st.ls.length}</span></div><p class="secdesc">${esc(base.desc)}</p>`;
  st.ls.forEach(l=>{html+=lessonRowHTML(l)});
  box.innerHTML=html;bindDetails(box)}
  const sb=document.getElementById("skillsBox");if(sb)sb.innerHTML=skillsHTML();const tb=document.getElementById("tracksBox");if(tb)tb.innerHTML=tracksHTML();
  if(curBranch)renderBranch(curBranch);
  const lh=document.getElementById("lessonHost");if(lh){lh.innerHTML=lessonHTML(lessonByN(lh.dataset.n),true);bindDetails(lh)}
  updateProgress();
}
let curBranch=null;
function renderBranch(id){const sec=SECTIONS.find(x=>x.id===id);if(!sec)return;curBranch=id;const st=secStats(sec);
 document.getElementById("branchHead").innerHTML=`<div class="bhead"><a class="crumb" href="#${sec.genre?"tracks":"skills"}"><span aria-hidden="true">←</span> ${sec.genre?"Собери трек":"Навыки"}</a><h2>${esc(sec.name)}</h2><p class="secdesc">${esc(relabel(sec.desc))} Уроки ${sec.span}.</p>${GENRE_TRAIT[sec.id]?`<p class="secdesc trait"><b>Чем узнаётся:</b> ${GENRE_TRAIT[sec.id]}.</p>`:""}
 <span class="bmeta"><span>${st.ls.length} ${plural(st.ls.length,"урок","урока","уроков")} · ≈ ${st.ses} ${plural(st.ses,"занятие","занятия","занятий")}</span><span class="bar" role="progressbar" aria-label="Шаги раздела" aria-valuemin="0" aria-valuemax="${st.steps}" aria-valuenow="${st.sd}"><i style="transform:scaleX(${st.steps?st.sd/st.steps:0})"></i></span><span>пройдено ${st.dn} из ${st.ls.length}</span></span></div>`;
 const box=document.getElementById("branchList");const rc=sec.recipe&&RECIPES.find(r=>r.id===sec.recipe);box.innerHTML=(rc?`<details class="refbox recipebox" open><summary>Рецепт жанра: темп, бит, пэды, приёмы</summary>${recipeHTML(rc)}</details>`:"")+st.ls.map(lessonRowHTML).join("");bindDetails(box);if(rc)bindOpenLinks(box.querySelector(".recipebox"));
 document.getElementById("branchOther").innerHTML=`<div class="levelhead" style="margin:32px 0 12px"><h2>${sec.genre?"Другие треки":"Другие навыки"}</h2></div><div class="othergrid">${SECTIONS.slice(1).filter(x=>x.id!==id&&!!x.genre===!!sec.genre).map(x=>branchTile(x,false)).join("")}</div>`}
function setStep(k,on){done=store.get("p6done",{});if(on){done[k]=1;dropUndo()}else delete done[k];store.set("p6done",done);store.set("p6last",k.slice(0,k.lastIndexOf("-")))}
function refreshLesson(n){const det=document.querySelector(`details[data-n="${n}"]`);if(!det)return;const l=lessonByN(n);
 const cnt=doneCnt(l),tot=act(l).length,was=det.classList.contains("complete");det.querySelector(".lcount").textContent=cnt+" / "+tot;det.classList.toggle("complete",cnt===tot);
 if(cnt===tot&&!was){const nl=det.querySelector(".lbody > div > .nextles, .lbody .nextles");if(nl&&!nl.closest(".donecard"))nl.outerHTML=doneHTML(l);announce(`Урок ${lbl(n)} пройден. ${(det.querySelector(".donecard .nextles a")||{}).textContent||""}`.replace(/[→↓]/g,"").trim())}
 else if(cnt<tot&&was){const dc=det.querySelector(".donecard");if(dc){dc.remove();det.querySelector(".lbody").insertAdjacentHTML("beforeend",nextHTML(l))}}
 updateProgress();refreshTiles()}
function refreshTiles(){const bs=document.getElementById("baseStat");if(bs){const b=SECTIONS[0],t=secStats(b);bs.textContent=`${b.span} · пройдено уроков ${t.dn} из ${t.ls.length}`}
 const bo=document.querySelector("#branchOther .othergrid");if(bo&&curBranch){const cs=SECTIONS.find(x=>x.id===curBranch);bo.innerHTML=SECTIONS.slice(1).filter(x=>x.id!==curBranch&&!!x.genre===!!(cs&&cs.genre)).map(x=>branchTile(x,false)).join("")}const fb=document.getElementById("forkMain");if(fb)fb.innerHTML=SECTIONS.slice(1).filter(x=>!x.genre).map(skillTile).join("");const fg=document.getElementById("forkGenre");if(fg&&!(seqPlaying||"").startsWith("prev_"))fg.innerHTML=SECTIONS.filter(x=>x.genre).map(trackTile).join("");const pc=document.querySelector("#lessonList .pathcard");if(pc)pc.outerHTML=pathHTML();const tr=document.querySelector("#tracksBox .troot");if(tr){const t=document.createElement("div");t.innerHTML=tracksHTML();const nt=t.querySelector(".troot");if(nt)tr.replaceWith(nt)}
 if(curBranch&&document.getElementById("v-branch")){const sec=SECTIONS.find(x=>x.id===curBranch),st=secStats(sec);const m=document.querySelector("#branchHead .bmeta");if(m)m.innerHTML=`<span>${st.ls.length} ${plural(st.ls.length,"урок","урока","уроков")} · ≈ ${st.ses} ${plural(st.ses,"занятие","занятия","занятий")}</span><span class="bar" role="progressbar" aria-label="Шаги раздела" aria-valuemin="0" aria-valuemax="${st.steps}" aria-valuenow="${st.sd}"><i style="transform:scaleX(${st.steps?st.sd/st.steps:0})"></i></span><span>пройдено ${st.dn} из ${st.ls.length}</span>`}}
function placeFocus(n,scroll){const det=document.querySelector(`details[data-n="${n}"]`);if(!det)return;if(det.classList.contains("verifying")){det.classList.remove("verifying");const v=det.querySelector(".verify");if(v)v.remove()}const l=lessonByN(n);const a=act(l);let i=focus[n];
 if(!a.includes(i)){i=a.find(k=>k>=i);if(i==null)i=a[0];focus[n]=i;saveFocus()}
 det.querySelectorAll("li.cur,li.curtip").forEach(x=>x.classList.remove("cur","curtip"));const li=det.querySelector(`li[data-si="${i}"]`);if(li)li.classList.add("cur");
 for(let k=i+1;isTip(n,k);k++){const t=det.querySelector(`li[data-si="${k}"]`);if(t)t.classList.add("curtip")}
 const sp=PARTS[n]||[];let part=0;sp.forEach(x=>{if(i>=x)part++});
 {const dn=a.filter(k=>done[n+"-"+k]).length;det.querySelector(".fpos").innerHTML=`<span class="leds" aria-hidden="true">${a.map(k=>`<i class="${k===i?"cur":done[n+"-"+k]?"on":""}"></i>`).join("")}</span><span>Шаг ${a.indexOf(i)+1} из ${a.length} · готово ${dn}${sp.length?` · занятие ${part+1}`:""}</span>`}{const fl=det.querySelector(".flink");if(fl)fl.setAttribute("href",lessonUrl(n,{step:i}))}
 {const gl=det.querySelector(`#g${n}_0`),box=gl&&gl.closest(".lref");if(box){const m=li?stepGrid(n,li.textContent):-1,gi=m===-1?-1:m[0];box.classList.toggle("autogrid",gi>=0);if(gi>=0)box.dataset.row=m[1];else delete box.dataset.row;box.querySelectorAll(":scope>.seq").forEach((q,k)=>q.classList.toggle("pick",k===gi))}}
 {const pv=det.querySelector("[data-fprev]");if(pv){const had=pv===document.activeElement;pv.disabled=a.indexOf(i)<=0;if(had&&pv.disabled)det.querySelector(".focusbar [data-fnext]").focus({preventScroll:true})}}
 if(scroll&&li){const r=li.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-90)li.scrollIntoView({block:"center",behavior:"instant"})}}
["lessonList","branchList","lessonHost"].forEach(hid=>{const host=document.getElementById(hid);if(!host)return;
host.addEventListener("change",e=>{const cb=e.target.closest("input[type=checkbox][data-k]");if(!cb)return;
 {const fd0=cb.closest("details.focusmode"),n0=cb.closest("details").dataset.n;if(cb.checked&&fd0&&cb.closest("li.cur")){const l0=lessonByN(n0),si=+cb.closest("li").dataset.si,rest=act(l0).filter(x=>x!==si&&!done[n0+"-"+x]);if(!rest.length){cb.checked=false;const nb=fd0.querySelector(".focusbar [data-fnext]");if(nb)nb.click();return}}}
 setStep(cb.dataset.k,cb.checked);cb.closest("li").classList.toggle("on",cb.checked);refreshLesson(cb.closest("details").dataset.n);
 const fd=cb.closest("details.focusmode");if(cb.checked&&fd&&cb.closest("li.cur")){const nb=fd.querySelector("[data-fnext]");if(nb){nb.click();const nf=document.querySelector(`details[data-n="${fd.dataset.n}"] [data-fnext]`)||document.querySelector(".lessonnav a[rel=next]")||document.querySelector(`details[data-n="${fd.dataset.n}"] .nextles a`);if(nf)nf.focus({preventScroll:true})}}});
host.addEventListener("click",e=>{
 const f=e.target.closest("[data-focus]");if(f){const n=f.dataset.focus,l=lessonByN(n);
  if(focus[n]!=null){delete focus[n];fullPref[n]=1}else{delete fullPref[n];const a=act(l);const i=a.find(k=>!done[n+"-"+k]);focus[n]=i==null?a[0]:i}saveFocus();store.set("p6full",fullPref);
  const det=f.closest("details");det.outerHTML=lessonHTML(l,true);const nd=document.querySelector(`details[data-n="${n}"]`);
  
  if(focus[n]!=null)placeFocus(n);nd.scrollIntoView({block:"start"});if(focus[n]==null){const b=nd.querySelector("[data-focus]");if(b)b.focus({preventScroll:true})}else{const g=nd.querySelector("[data-fnext]");if(g)g.focus({preventScroll:true})}return}
 const vb=e.target.closest("[data-vback]");if(vb){const n=vb.dataset.vback,det=document.querySelector(`details[data-n="${n}"]`);det.classList.remove("verifying");const v=det.querySelector(".verify");if(v)v.remove();focus[n]=+vb.dataset.s;saveFocus();placeFocus(n,true);const cur=det.querySelector("li.cur input");if(cur)cur.focus();return}
 const nx=e.target.closest("[data-fnext]");if(nx){const n=nx.dataset.fnext,l=lessonByN(n),i=focus[n];const k=n+"-"+i;
  {const a0=act(l),rest=a0.filter(x=>x!==i&&!done[n+"-"+x]);const det=document.querySelector(`details[data-n="${n}"]`);
   if(!rest.length&&!nx.hasAttribute("data-verified")&&det&&det.classList.contains("focusmode")){const V=l.verify||{},bk=V.back??((PARTS[n]||[]).slice(-1)[0]??a0[0]);
    det.classList.add("verifying");const old=det.querySelector(".verify");if(old)old.remove();det.querySelector("[data-fprev]").disabled=false;
    det.querySelector("ol.steps").insertAdjacentHTML("afterend",`<div class="verify" role="group" aria-labelledby="vh_${n}"><h3 id="vh_${n}" tabindex="-1">Проверь на приборе</h3><p>${fmt(V.q||l.check)}</p><p class="earrow"><button type="button" class="btn primary" data-fnext="${n}" data-verified="1">Получилось <span aria-hidden="true">✓</span></button><button type="button" class="btn" data-vback="${n}" data-s="${bk}">${esc(V.backLabel||"Вернуться к шагу "+(a0.indexOf(bk)+1))}</button></p><details class="refbox nogo"><summary>Не получается?</summary>${l.fixes?`<ul class="drill">${l.fixes.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul>`:""}${helpNowHTML()}<p class="small"><a href="#about" data-scroll="helpNow">Другие неполадки в «О приборе»</a></p></details></div>`);
    const h=det.querySelector(".verify h3");if(h)h.focus();announce("Проверь результат на приборе");return}}
  setStep(k,true);
  const li=document.querySelector(`details[data-n="${n}"] li[data-si="${i}"]`);if(li){li.classList.add("on");li.querySelector("input").checked=true}
  refreshLesson(n);const a=act(l),nxt=a.find(k=>k>i&&!done[n+"-"+k])??a.find(k=>!done[n+"-"+k]);
  if(nxt!=null){focus[n]=nxt;saveFocus();const sp=PARTS[n]||[],det=document.querySelector(`details[data-n="${n}"]`);
   if(sp.includes(nxt)&&nxt>i&&det&&det.classList.contains("focusmode")){const pn=sp.filter(x=>x<=nxt).length;placeFocus(n);det.classList.add("verifying");const old=det.querySelector(".verify");if(old)old.remove();
    det.querySelector("ol.steps").insertAdjacentHTML("afterend",`<div class="verify sesend" role="group" aria-labelledby="vh_${n}"><span class="lcd" aria-hidden="true">PAUS</span><h3 id="vh_${n}" tabindex="-1">Занятие ${pn} из ${sp.length+1} готово</h3><p>Можно остановиться: отметки сохранены, в следующий раз урок откроется на занятии ${pn+1}. Паттерн на приборе сохраняй сам: ${fmt("[SHIFT] + [TIE · WRITE]")}.</p><p class="earrow"><button type="button" class="btn primary" data-sesnext="${n}">Начать занятие ${pn+1} <span aria-hidden="true">→</span></button></p></div>`);
    const h=det.querySelector(".verify h3");if(h)h.focus();announce(`Занятие ${pn} готово`);return}
   placeFocus(n,true)}else{delete focus[n];saveFocus();const det=document.querySelector(`details[data-n="${n}"]`);det.outerHTML=lessonHTML(l,true);
   const nd=document.querySelector(`details[data-n="${n}"]`);const nl=document.querySelector(".lessonnav a[rel=next]")||nd.querySelector(".nextles a");if(nl){nl.scrollIntoView({block:"center",behavior:RM()?"auto":"smooth"});nl.focus({preventScroll:true})}
   const lcd=document.getElementById("lcdHero"),was=lcd.textContent;lcd.textContent="donE";setTimeout(()=>{if(lcd.textContent==="donE")lcd.textContent=was},2600)}return}
 const sn=e.target.closest("[data-sesnext]");if(sn){const n=sn.dataset.sesnext,det=document.querySelector(`details[data-n="${n}"]`);det.classList.remove("verifying");const v=det.querySelector(".verify");if(v)v.remove();placeFocus(n,true);const g=det.querySelector("[data-fnext]");if(g)g.focus({preventScroll:true});return}
 const ts=e.target.closest("[data-tosteps]");if(ts){const det=ts.closest("details.lesson"),ol=det&&det.querySelector("ol.steps"),i=ol&&ol.querySelector("li input");if(ol){ol.firstElementChild.scrollIntoView({block:"start",behavior:RM()?"auto":"smooth"});if(i)i.focus({preventScroll:true})}return}
 const pt=e.target.closest(".parts .pt");if(pt){pt.setAttribute("aria-pressed",pt.getAttribute("aria-pressed")==="true"?"false":"true");return}
 const fr=e.target.closest("[data-fref]");if(fr){const det=fr.closest("details.lesson"),on=det.classList.toggle("showref");fr.setAttribute("aria-expanded",on);fr.innerHTML=(on?"Скрыть ":"Показать ")+refLabel(lessonByN(fr.dataset.fref))+` <span aria-hidden="true">${on?"▴":"▾"}</span>`;if(on){const r=det.querySelector(".lbody>.lref");if(r)r.scrollIntoView({block:"start",behavior:RM()?"auto":"smooth"})}return}
 const pv=e.target.closest("[data-fprev]");if(pv){const n=pv.dataset.fprev,a=act(lessonByN(n)),p=a.indexOf(focus[n]);
  if(pv.closest("details").querySelector(".verify:not(.sesend)")){placeFocus(n,true);return}
  if(p>0){focus[n]=a[p-1];saveFocus();placeFocus(n,true)}return}
});});
function updateProgress(){
  const B=secStats(SECTIONS[0]),bOnly=B.dn<B.ls.length;
  const total=bOnly?B.steps:lessons.reduce((a,l)=>a+act(l).length,0);
  const n=bOnly?B.sd:lessons.reduce((a,l)=>a+doneCnt(l),0);
  if(!document.getElementById("pbar")){renderResume();return}
  document.getElementById("pbar").style.transform="scaleX("+(total?n/total:0)+")";
  const pw=document.getElementById("pbarWrap");pw.setAttribute("aria-valuemax",total);pw.setAttribute("aria-valuenow",n);
  document.getElementById("ptext").textContent=progressLine();
  renderResume();
}
const rBtn=document.getElementById("resetProgress"),rBox=document.getElementById("resetConfirm"),uNote=document.getElementById("undoNote");
function closeReset(){if(!rBox)return;rBox.hidden=true;rBtn.setAttribute("aria-expanded","false")}
if(rBtn){rBtn.onclick=()=>{if(!rBox.hidden){closeReset();return}rBox.hidden=false;rBtn.setAttribute("aria-expanded","true");uNote.hidden=true;document.getElementById("codeBox").hidden=true;document.getElementById("resetNo").focus()};
document.getElementById("resetNo").onclick=()=>{closeReset();rBtn.focus()};
document.getElementById("resetYes").onclick=()=>{const n=Object.keys(done).length;if(n)store.set("p6undo",{d:done,f:focus,last:store.get("p6last",null)});
 done={};focus={};store.set("p6done",done);saveFocus();closeReset();renderLessons();
 const u=hasUndo();document.getElementById("undoText").textContent=n?`Отметки стёрты (${n} ${plural(n,"шаг","шага","шагов")}).`:u?"Новых отметок не было. Можно вернуть стёртые раньше.":"Отметок не было.";document.getElementById("undoReset").hidden=!u;uNote.hidden=false;(u?document.getElementById("undoReset"):rBtn).focus()};
document.getElementById("undoReset").onclick=()=>{const u=store.get("p6undo",null);if(!u)return;done=Object.assign({},u.d,done);focus=u.f||{};store.set("p6done",done);saveFocus();if(u.last)store.set("p6last",u.last);
 store.set("p6undo",null);renderLessons();document.getElementById("undoText").textContent="Отметки возвращены.";document.getElementById("undoReset").hidden=true;uNote.hidden=false;announce("Отметки возвращены");rBtn.focus();
 setTimeout(()=>{if(document.getElementById("undoReset").hidden)uNote.hidden=true},6000)};
if(hasUndo()&&!Object.keys(done).length){document.getElementById("undoText").textContent="Отметки стёрты.";uNote.hidden=false}}
let chFilter=store.get("p6chf","Все");
let chDone=store.get("p6chd",{});
function renderChallenges(){
  if(!document.getElementById("chList"))return;
  const tags=["Все",...new Set(challenges.map(c=>c.tag))];
  const f=document.getElementById("chFilters");
  if(!tags.includes(chFilter))chFilter="Все";
  f.innerHTML=tags.map(t=>`<button type="button" class="btn" aria-pressed="${t===chFilter}" style="${t===chFilter?"background:var(--accent-soft);color:var(--accent);border-color:color-mix(in srgb,var(--accent) 45%,transparent)":""}">${t}</button>`).join("");
  f.querySelectorAll("button").forEach(b=>b.onclick=()=>{chFilter=b.textContent;store.set("p6chf",chFilter);renderChallenges();const nb=[...f.querySelectorAll("button")].find(x=>x.textContent===chFilter);if(nb)nb.focus()});
  const opened=c=>{const L=lessonByN(c.need);return !L||doneCnt(L)===act(L).length};const rank=c=>chDone[c.i]?2:opened(c)?0:1;
  const list=challenges.map((c,i)=>({...c,i})).filter(c=>chFilter==="Все"||c.tag===chFilter).sort((a,b)=>rank(a)-rank(b)||a.i-b.i);
  document.getElementById("chList").innerHTML=list.map(c=>terms(`<div class="card ch"><div class="tags"><span>${c.tag}</span>${chDone[c.i]?"":opened(c)?`<span class="ok">доступно сейчас</span>`:`<span>после урока ${lbl(c.need)}</span>`}</div><h3>${esc(c.t)}</h3><p class="small">${fmt(c.d)}</p>${CH_GRIDS[c.t]?(()=>{const id="ch_"+c.i;useGrid(id,CH_GRIDS[c.t]);return `<details class="refbox chgrid"><summary>Показать сетку</summary>${gridHTML(gridState[id],id)}</details>`})():""}<label><input type="checkbox" data-i="${c.i}"${chDone[c.i]?" checked":""}> Сделано</label></div>`)).join("");
  const cnt=()=>{const n=Object.keys(chDone).filter(k=>challenges[k]).length,fn=list.filter(c=>chDone[c.i]).length;document.getElementById("chCount").textContent=chFilter==="Все"?`Сделано заданий: ${n} из ${challenges.length}`:`В этом фильтре сделано ${fn} из ${list.length} · всего ${n} из ${challenges.length}`};cnt();
  document.querySelectorAll("#chList input").forEach(cb=>{const card=cb.closest(".ch");card.classList.toggle("done",cb.checked);cb.onchange=()=>{chDone=store.get("p6chd",{});if(cb.checked)chDone[cb.dataset.i]=1;else delete chDone[cb.dataset.i];store.set("p6chd",chDone);card.classList.toggle("done",cb.checked);cnt();announce(cb.checked?"Задание отмечено":"Отметка снята")}});
}
function terms(html){const used=new Set();const stack=[];
 return html.split(/(<[^>]+>)/).map(part=>{
  if(part.startsWith("<")){const m=part.match(/^<(\/?)([a-z0-9]+)/i);if(!m)return part;const tag=m[2].toLowerCase();
   if(/^(br|img|input|hr|svg|path|circle|rect)$/.test(tag)||part.endsWith("/>"))return part;
   if(m[1])stack.pop();else stack.push(tag==="span"&&/class="[^"]*lcd/.test(part)?"lcd":tag);return part}
  if(stack.some(t=>/^(a|button|kbd|lcd|b|label|h3|h4|textarea)$/.test(t)))return part;
  let out=part;TERMS.forEach(([re,def],ti)=>{if(used.has(ti))return;const m=out.match(re);if(!m)return;used.add(ti);
   out=out.slice(0,m.index)+`<button type="button" class="term" aria-expanded="false" data-term="${ti}">${m[0]}</button>`+out.slice(m.index+m[0].length)});
  return out}).join("")}
document.addEventListener("click",e=>{const t=e.target.closest("button.term");if(!t)return;
 if(t.getAttribute("aria-expanded")==="true"){const d=document.getElementById(t.getAttribute("aria-controls"));if(d)d.remove();t.setAttribute("aria-expanded","false");return}
 const id="td"+Math.random().toString(36).slice(2,8),html=`<span class="termdef" id="${id}" role="note">${fmt(TERMS[+t.dataset.term][1])}</span>`;
 const blk=t.closest("p,.slot,.seq-note,td");const li=t.closest("li");
 if(li&&(!blk||li.contains(blk)===false&&blk.contains(li)===false&&!li.contains(blk)))li.insertAdjacentHTML("beforeend",html);
 else if(blk&&blk.matches(".slot,td"))blk.insertAdjacentHTML("beforeend",html);
 else if(blk)blk.insertAdjacentHTML("afterend",html);else t.insertAdjacentHTML("afterend",html);
 t.setAttribute("aria-controls",id);t.setAttribute("aria-expanded","true")});
function roll(){
  const out=document.getElementById("diceOut");if(!out)return;
  out.innerHTML=terms(Object.entries(dice).map(([k,v])=>`<div class="slot"><b>${k}</b>${esc(v[Math.floor(Math.random()*v.length)])}</div>`).join(""));
}
if(document.getElementById("roll"))document.getElementById("roll").onclick=roll;
function helpNowHTML(){const ul=a=>`<ul class="drill">${a.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul>`;return `<p><b>Нет звука</b></p>${ul(NOSOUND)}<p><b>Откатить или остановить</b></p>${ul(UNDOIT)}`}
function renderCheats(q){
  if(!document.getElementById("cheatBody"))return;
  const saved=sessionStorage.getItem("p6cheatSearch");if(q===undefined)q=saved||"";if(q!==saved)sessionStorage.setItem("p6cheatSearch",q);
  const found=searchCheats(q),{words,rows}=found;q=found.q;
  const row=r=>`<tr><td>${fmt(r[0])}</td><td>${fmt(r[1])}</td><td><a href="#lessons" data-open="${r[2]}">${lbl(r[2])}</a></td></tr>`,grp=t=>`<tr class="grp"><th colspan="3">${t}</th></tr>`;
  const day=EVERYDAY.map(k=>cheats.find(r=>r[0]===k)).filter(Boolean),rest=cheats.filter(r=>!day.includes(r)).sort((a,b)=>String(lbl(a[2])).localeCompare(String(lbl(b[2])),LANG,{numeric:true}));
  const silent=/нет звук|без звук|звука нет|не слышн|тишин|(^|\s)молч/.test(q),help=`<a href="#about" data-scroll="helpNow">«О приборе»: нет звука и другие неполадки</a>`;
  document.getElementById("cheatBody").innerHTML=(silent?`<tr><td colspan="3">${helpNowHTML()}<p>${help}</p></td></tr>`:"")+(!words.length?grp("Каждый день")+day.map(row).join("")+grp("Всё остальное, по урокам")+rest.map(row).join(""):silent?"":rows.length?rows.map(row).join(""):`<tr><td colspan="3" class="muted">Ничего не нашлось. Попробуй другое слово: «запись», «копир», «эффект». Если что-то идёт не так на приборе: ${help}.</td></tr>`);
  bindOpenLinks(document.getElementById("cheatBody"));
}
if(document.getElementById("q")){const q=document.getElementById("q");q.addEventListener("input",e=>renderCheats(e.target.value));if(q.value===undefined||q.value===""){const saved=sessionStorage.getItem("p6cheatSearch");if(saved){q.value=saved;renderCheats(saved)}}}
if(document.getElementById("vidList"))document.getElementById("vidList").innerHTML=vidGroups.map(g=>`<h2 style="grid-column:1/-1;margin-top:6px">${esc(g.name)}</h2>`+g.items.map(v=>`<div class="card vid"><a href="${v[1]}" target="_blank" rel="noopener">${esc(v[0])} <span aria-hidden="true">↗</span></a><p class="small muted">${esc(relabel(v[2]))}${v[3].length?" К урокам: "+v[3].map(n=>`<a href="#${lessonHash(n)}" data-open="${n}">${lbl(n)}</a>`).join(", ")+".":""}</p></div>`).join("")).join("")+`<h2 style="grid-column:1/-1;margin-top:6px">Сайты и программы</h2>`+Object.values(LINKS).map(L=>`<div class="card vid"><a href="${L[1]}" target="_blank" rel="noopener">${esc(L[0])} <span aria-hidden="true">↗</span></a><p class="small muted">${esc(relabel(L[2]))}</p></div>`).join("");
if(document.getElementById("plan"))document.getElementById("plan").innerHTML=plan.map(p=>`<div class="wk"><b>${p[0]}</b><span>${p[1]}</span></div>`).join("");
function recipeHTML(r){const id="rc_"+r.id;useGrid(id,r.grid);
 return terms(`<div class="recipe" id="recipe-${r.id}"><div class="meta"><span>${esc(r.bpm)} в жанре</span></div>
 <p>${esc(relabel(r.mood))}</p><p class="small"><b>Послушать на приборе:</b> ${esc(relabel(r.ex))}</p>
 ${gridHTML(gridState[id],id)}
 <div class="box"><h4>Какие пэды взять</h4><p class="small">${esc(relabel(r.pads))}</p></div>
 <div class="box"><h4>Приёмы</h4><ul class="small">${r.tips.map(t=>`<li>${fmt(t[0])} <a href="#lessons" data-open="${t[1]}">урок ${lbl(t[1])}</a></li>`).join("")}</ul></div>
 <div class="box task"><h4>Итоговое задание</h4><p>${esc(relabel(r.task))}</p></div></div>`).replace(/(<\/?)h4/g,"$1h3")}
/* ---------------- PROGRESS CODE ---------------- */
const cbx=document.getElementById("codeBox"),ctx=document.getElementById("codeText"),cmsg=document.getElementById("codeMsg");
function setCodeErr(on){cmsg.classList.toggle("err",on);if(on)ctx.setAttribute("aria-invalid","true");else ctx.removeAttribute("aria-invalid")}
if(ctx){ctx.setAttribute("aria-describedby","codeHint codeMsg");
document.getElementById("copyCode").onclick=()=>{const c=makeCode(done,chDone);closeReset();setCodeErr(false);cbx.hidden=false;document.getElementById("codeApply").hidden=true;
 document.getElementById("codeHint").textContent="Это твой прогресс. Скопируй код и вставь его на другом устройстве через «Загрузить код». Нигде на сервере он не хранится.";
 ctx.value=c;cmsg.textContent="";const sel=()=>{ctx.focus();ctx.select();cmsg.textContent="Автоматически скопировать не вышло. Код выделен: скопируй его вручную."};
 try{navigator.clipboard.writeText(c).then(()=>{cmsg.textContent="Скопировано."},sel)}catch(e){sel()}};
document.getElementById("loadCodeBtn").onclick=()=>{closeReset();setCodeErr(false);cbx.hidden=false;document.getElementById("codeApply").hidden=false;ctx.value="";cmsg.textContent="";
 document.getElementById("codeHint").textContent="Вставь код с другого устройства. Отметки сложатся с теми, что уже есть здесь: ничего не сотрётся.";ctx.focus()};
document.getElementById("codeClose").onclick=()=>{cbx.hidden=true};
document.getElementById("codeApply").onclick=()=>{try{const o=readCode(ctx.value);let n=0;done=store.get("p6done",{});chDone=store.get("p6chd",{});o.d.forEach(k=>{if(!done[k]){done[k]=1;n++}});if(n)dropUndo();o.c.forEach(k=>{chDone[k]=1});
 store.set("p6done",done);store.set("p6chd",chDone);renderLessons();renderChallenges();setCodeErr(false);cmsg.textContent="Загружено, новых отметок: "+n+"."}catch(e){setCodeErr(true);cmsg.textContent="Код не подошёл. Скопируй его целиком, он начинается с P6:";ctx.focus()}}}
function lessonHash(n){const sec=SECTIONS.find(x=>x.order.includes(n));return !sec||sec.id==="base"?"lessons":"branch-"+sec.id}
function bindOpenLinks(root){root.querySelectorAll("a[data-open]").forEach(a=>a.setAttribute("href",lessonUrl(a.dataset.open,{step:a.dataset.step!=null?+a.dataset.step:null})))}
function openLesson(n,step){location.href=lessonUrl(n,{step})}
document.addEventListener("click",e=>{const a=e.target.closest("a[data-open]");if(a){e.preventDefault();openLesson(a.dataset.open,a.dataset.step!=null?+a.dataset.step:null);return}
 const sc=e.target.closest("a[data-scroll]");if(sc){e.preventDefault();const go=()=>{const t=document.getElementById(sc.dataset.scroll);if(!t)return;t.scrollIntoView({block:"start",behavior:"instant"});const to=t.querySelector("h2")||t;if(!to.hasAttribute("tabindex"))to.setAttribute("tabindex","-1");to.focus({preventScroll:true})};if(document.getElementById(sc.dataset.scroll))go();else location.href=sc.href.split("#")[0]+"#"+sc.dataset.scroll}});
/* The language switch keeps the step and remembers the choice; the other language is only suggested, never forced. */
function langHref(a){const det=document.querySelector("#lessonHost details.focusmode"),n=det&&det.dataset.n;a.hash=n&&focus[n]!=null?"s"+(focus[n]+1):location.hash}
document.querySelectorAll("a[data-lang]").forEach(a=>{["pointerdown","focus"].forEach(t=>a.addEventListener(t,()=>langHref(a)));
 a.addEventListener("click",()=>{langHref(a);store.set("p6lang",a.dataset.lang);["p6cheatSearch","p6menuSearch"].forEach(k=>sessionStorage.removeItem(k))})});
function langHint(){const was=store.get("p6lang",null);document.getElementById("langHint").hidden=!was||was===LANG}
langHint();
{const h=document.getElementById("langHint");h.querySelector("button").onclick=()=>{store.set("p6lang",LANG);langHint();document.querySelector(".langs a").focus()}}
function netNote(){const n=document.getElementById("offNote");if(n)n.hidden=navigator.onLine!==false}
addEventListener("online",netNote);
addEventListener("offline",netNote);
netNote();
/* keyboard: step mode and Escape */
document.addEventListener("keydown",e=>{document.querySelectorAll("[data-progfocus]").forEach(x=>delete x.dataset.progfocus);
 if(e.key==="Escape"){if(closeHelp()){e.preventDefault();return}const d=document.getElementById("detail");
  if(d&&d.classList.contains("sheet")&&document.getElementById("v-panel")){d.querySelector(".sheetx").click();e.preventDefault();return}
  const cb=document.getElementById("codeBox");if(cb&&!cb.hidden){cb.hidden=true;document.getElementById("copyCode").focus();e.preventDefault();return}
  const rc=document.getElementById("resetConfirm");if(rc&&!rc.hidden){document.getElementById("resetNo").click();e.preventDefault();return}
  const td=document.querySelector(".term[aria-expanded=\"true\"]");if(td){td.click();td.focus();e.preventDefault();return}
  if(document.getElementById("v-panel")&&curMode!=="none"){curMode="none";renderModes();renderDevice();if(curCtrl)showCtrl(curCtrl,true);e.preventDefault()}return}
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const t=e.target;if(t.closest&&t.closest("input:not([type=checkbox]),textarea,select,[contenteditable],audio,#helpSheet"))return;
 let det=t.closest&&t.closest("details.focusmode[open]");
 if(!det&&t.closest&&t.closest("details.lesson,input[type=checkbox]"))return;
 if(!det){const v=[...document.querySelectorAll("details.focusmode[open]")].filter(x=>x.offsetParent);if(v.length===1)det=v[0]}
 if(!det)return;
 if(det.querySelector(".verify"))return;
 const onStep=!!(t.closest&&t.closest("li.cur")),n0=det.dataset.n,keep=()=>{const d=document.querySelector(`details[data-n="${n0}"]`);if(onStep&&d&&!d.querySelector(".verify")){const c=d.querySelector("li.cur input");if(c)c.focus({preventScroll:true})}};
 if(e.key==="Enter"&&!t.closest("button,a,summary")){const b=det.querySelector(".focusbar [data-fnext]");if(b){b.click();keep();e.preventDefault()}}
 else if(e.key==="ArrowRight"||e.key==="ArrowLeft"){const n=det.dataset.n,a=act(lessonByN(n)),p=a.indexOf(focus[n]),q=p+(e.key==="ArrowRight"?1:-1);
  if(q>=0&&q<a.length){focus[n]=a[q];saveFocus();placeFocus(n,true);keep()}e.preventDefault()}});
MENUS.forEach(m=>m.items.forEach(it=>{if(it[0]&&!(it[0] in MENUCODES))MENUCODES[it[0]]=[m,it]}));
function menuBody(code){const [m,it]=MENUCODES[code];return `<h3><span class="lcd">${esc(code)}</span> ${esc(it[1])}</h3><p class="small muted">${esc(m.t)}: ${fmt(m.open)}</p><p>${fmt(it[3])}</p><p class="small muted">Значения: ${fmt(it[2])}</p><p class="small"><a href="#menus" data-mq="${esc(code)}">Все пункты этого меню <span aria-hidden="true">→</span></a></p>`}
function openHelp(html){const h=document.getElementById("helpSheet");h.querySelector(".hbody").innerHTML=html;h.hidden=false;h.querySelector(".sheetx").focus({preventScroll:true})}
function closeHelp(){const h=document.getElementById("helpSheet");if(h.hidden)return false;h.hidden=true;if(window._helpFrom&&document.contains(window._helpFrom))window._helpFrom.focus({preventScroll:true});return true}
document.addEventListener("click",e=>{
 const k=e.target.closest("main kbd[data-ctl], main .lcd[data-menu]");
 if(k&&!k.closest("#v-panel,#v-menus,.dev2,.keystrip,#helpSheet")){e.preventDefault();k.setAttribute("tabindex","-1");window._helpFrom=k;
  if(k.dataset.ctl){const id=k.dataset.ctl;openHelp(ctrlBody(id,"none")+`<p class="small"><a href="#panel" data-ctlopen="${id}">Показать на панели <span aria-hidden="true">→</span></a></p>`)}
  else openHelp(menuBody(k.dataset.menu));return}
 const po=e.target.closest("a[data-ctlopen]");if(po&&!document.getElementById("device")){e.preventDefault();location.href=pageUrl("panel")+"#ctl-"+encodeURIComponent(po.dataset.ctlopen);return}if(po){closeHelp();curCtrl=po.dataset.ctlopen;setTimeout(()=>{renderDevice();showCtrl(curCtrl)},60)}
 const mq=e.target.closest("a[data-mq]");if(mq&&!document.getElementById("mq")){e.preventDefault();location.href=pageUrl("menus")+"#mq-"+encodeURIComponent(mq.dataset.mq);return}if(mq){closeHelp();setTimeout(()=>{const i=document.getElementById("mq");i.value=mq.dataset.mq;renderMenus(i.value)},60)}
 if(e.target.closest("#helpSheet .sheetx"))closeHelp()});
function menusHTML(q){const N=t=>t.toLowerCase().replace(/ё/g,"е");q=N(q||"").trim();let shown=0;
 const html=MENUS.map(m=>{const ws=q.split(/\s+/).filter(Boolean).map(w=>w.length>5?w.slice(0,w.length-2):w);const its=m.items.filter(it=>{if(!ws.length)return true;const t=N(it.join(" ")+" "+m.t+" "+m.note);return ws.every(w=>t.includes(w))});if(!its.length)return "";shown+=its.length;
  return `<details class="menu card" id="menu-${m.id}"${q?" open":""}><summary><h3>${esc(m.t)}</h3><span class="mopen">${fmt(m.open)}</span><span class="lcount">${m.items.length} ${plural(m.items.length,"пункт","пункта","пунктов")}</span></summary>
  <p class="small muted">${fmt(m.note)}</p>
  <dl class="mlist">${its.map(it=>`<div class="mrow"><dt>${it[0]?`<span class="lcd">${esc(it[0])}</span>`:""}</dt><dd><b>${esc(it[1])}</b>${/ Паттерн\.$/.test(it[3])?` <span class="ptag">в паттерне</span>`:""}${it[4]?` <span class="mknob">ручка ${fmt(it[4].split(", ")[0].split("+").map(x=>"["+x+"]").join(" + "))}${it[4].includes(",")?" "+esc(it[4].split(", ").slice(1).join(", ")):""}</span>`:""}<br>${fmt(it[3].replace(/ Паттерн\.$/,""))}<span class="mval">${fmt(it[2])}</span></dd></div>`).join("")}</dl>
  <p class="small"><a href="${M}${m.page}.html" target="_blank" rel="noopener">Этот раздел в руководстве Roland <span aria-hidden="true">↗</span></a></p></details>`}).join("");
 return shown?html:`<p class="muted">Ничего не нашлось. Попробуй ⟨vOL⟩ или слово по-русски: «метроном», «реверб», «гранул».</p>`.replace(/⟨([^⟩]+)⟩/g,'<span class="lcd">$1</span>')}
function renderMenus(q){if(!document.getElementById("menuList"))return;const saved=sessionStorage.getItem("p6menuSearch");if(q!==saved)sessionStorage.setItem("p6menuSearch",q);document.getElementById("menuList").innerHTML=menusHTML(q);const n=document.querySelectorAll("#menuList .mrow").length;document.getElementById("mCount").textContent=q&&q.trim()?`Найдено пунктов: ${n}`:""}
if(document.getElementById("mq")){const mq=document.getElementById("mq");mq.addEventListener("input",e=>renderMenus(e.target.value));if(mq.value===undefined||mq.value===""){const saved=sessionStorage.getItem("p6menuSearch");if(saved){mq.value=saved;renderMenus(saved)}}}
const savedMenu=sessionStorage.getItem("p6menuSearch");if(savedMenu)renderMenus(savedMenu);else renderMenus("");
if(document.getElementById("aboutMore"))document.getElementById("aboutMore").innerHTML=`<div class="card" id="helpNow"><h2>Нет звука или всё пошло не так</h2>${helpNowHTML()}</div>
<div class="card"><h2>Если что-то не так</h2><p class="muted small" style="margin:8px 0 10px">Ответы из справочного центра Roland и обзоров.</p><div class="facts">${TROUBLE.map(t=>`<div class="fact"><h3>${esc(t[0])}</h3><p>${fmt(t[1])} <a href="${t[2]}" target="_blank" rel="noopener">Источник <span aria-hidden="true">↗</span></a></p></div>`).join("")}</div></div>
<div class="card"><h2>Советы сообщества</h2><p class="muted small" style="margin:8px 0 10px">Приёмы владельцев P-6 с форума Elektronauts. Это не руководство Roland: проверяй на своём приборе.</p><div class="facts">${COMMUNITY.map(t=>`<div class="fact"><h3>${esc(t[0])}</h3><p>${fmt(t[1])} <a href="${t[2]}" target="_blank" rel="noopener">Источник <span aria-hidden="true">↗</span></a></p></div>`).join("")}</div></div>`;
/* ---------------- PAGES ---------------- */
const views=["start","panel","lessons","skills","tracks","challenges","cheats","menus","about","videos"];
function pageHref(h){const v=h.slice(1);if(v==="recipes")return pageUrl("tracks");if(views.includes(v))return pageUrl(v);
 if(v.startsWith("branch-")&&SECTIONS.some(x=>"branch-"+x.id===v&&x.id!=="base"))return sectionUrl(v.slice(7));
 const m=v.match(/^l-([0-9A-Za-z]+?)(?:-s(\d+)|-(full))?$/);if(m&&lessonByN(m[1]))return lessonUrl(m[1],{step:m[2]?+m[2]-1:null,full:!!m[3]});return null}
function fixLinks(root){if(!root.querySelectorAll)return;root.querySelectorAll("kbd,.lcd").forEach(e=>e.setAttribute("translate","no"));root.querySelectorAll('a[href^="#"]').forEach(a=>{const u=pageHref(a.getAttribute("href"));if(u)a.setAttribute("href",u)});bindOpenLinks(root)}
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)fixLinks(n.parentNode||n)}))).observe(document.body,{childList:true,subtree:true});
function initPage(){
  // Restore focus after page transition using sessionStorage
  const savedFocus = sessionStorage.getItem("p6focusTarget");
  if (savedFocus) {
    try {
      const target = document.querySelector(savedFocus);
      if (target) target.focus({preventScroll: true});
    } catch (e) {}
    sessionStorage.removeItem("p6focusTarget");
  }
  const h=document.querySelector("main").dataset.page,br=(document.getElementById("v-branch")||{dataset:{}}).dataset.sec||null;
  if(h==="tracks"){const lcd=document.querySelector("#tracksBox .troot.complete .lcd");if(lcd&&!store.get("p6blink",0)){store.set("p6blink",1);lcd.classList.remove("blink");void lcd.offsetWidth;lcd.classList.add("blink");lcd.addEventListener("animationend",()=>lcd.classList.remove("blink"),{once:true})}}
  if(br)renderBranch(br);
  const cur=document.querySelector('nav.tabs a[aria-current]:not([aria-current="false"])');if(cur){const w=cur.parentElement;w.scrollLeft=Math.max(0,cur.offsetLeft-(w.clientWidth-cur.offsetWidth)/2)}
  fixLinks(document);
  {const m=location.hash.match(/^#(ctl|mq)-(.+)$/);let v=null;try{v=m&&decodeURIComponent(m[2])}catch(e){}
   if(m&&m[1]==="ctl"&&document.getElementById("device")&&findCtrl(v)){curCtrl=v;renderDevice();showCtrl(v)}
   const q=document.getElementById("mq");if(m&&m[1]==="mq"&&q){q.value=v;renderMenus(v)}}
  const lh=document.getElementById("lessonHost");
  if(lh){const go=()=>openDeep(Object.assign({n:lh.dataset.n},parseLessonHash(location.hash)));if(location.hash)go();addEventListener("hashchange",go);
   // The lesson is the whole page: its title does not fold it away.
   lh.addEventListener("click",e=>{if(e.target.closest("#lessonHost > details.lesson > summary"))e.preventDefault()})}
  else if(location.hash.length>1){const t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView({block:"start",behavior:"instant"})}
}
function openDeep(d){const det=[...document.querySelectorAll(`details[data-n="${d.n}"]`)].find(x=>x.offsetParent!==null||!x.closest("[hidden]"));if(!det)return;
 if(!det.open)det.open=true;document.querySelectorAll("li.linked").forEach(x=>x.classList.remove("linked"));
 if(d.s!=null&&det.classList.contains("focusmode")&&act(lessonByN(d.n)).includes(d.s)){det.classList.remove("verifying");const v=det.querySelector(".verify");if(v)v.remove();focus[d.n]=d.s;saveFocus();placeFocus(d.n)}
 let tgt=det;if(d.full){const fb=det.querySelector(`#full_${d.n}`);if(fb){det.classList.remove("focusmode");tgt=fb;const sc=()=>fb.scrollIntoView({block:"start",behavior:"instant"});sc();setTimeout(sc,150);fb.focus({preventScroll:true});return}}if(d.s!=null){const li=det.querySelector(`li[data-si="${d.s}"]`);if(li){li.classList.add("linked");tgt=li}}
 const sc=()=>tgt.scrollIntoView({block:d.s!=null?"center":"start",behavior:"instant"});sc();setTimeout(sc,150);const f=d.s!=null?tgt.querySelector("input"):det.querySelector("summary");if(f){f.dataset.progfocus="1";f.addEventListener("blur",()=>delete f.dataset.progfocus,{once:true});f.focus({preventScroll:true})}}
if(window.ResizeObserver){const tb=document.querySelector("nav.tabs");new ResizeObserver(()=>document.documentElement.classList.toggle("bigtext",parseFloat(getComputedStyle(document.documentElement).fontSize)>=24)).observe(document.body);new ResizeObserver(()=>{const r=document.documentElement.style;if(getComputedStyle(tb).position==="fixed")r.setProperty("--tabh",tb.offsetHeight+"px");else r.removeProperty("--tabh")}).observe(tb)}
document.querySelector("[data-skip]").addEventListener("click",e=>{e.preventDefault();const v=document.querySelector("section.view:not([hidden]) h2")||document.getElementById("main");if(!v.hasAttribute("tabindex"))v.setAttribute("tabindex","-1");v.focus()});
// Save focus target before navigation
document.addEventListener("focusin",e=>{
  const t=e.target;
  if(!t)return;
  // Only save focus for interactive elements we care about
  if(t.matches('[data-tally], [data-id], [data-m], [data-earv], [data-earans], [data-earshow], [data-earnew], [data-focus], [data-fnext], [data-fprev], [data-fref], [data-tosteps], #q, #mq')){
    try{
      let sel="";
      if(t.id) sel="#"+t.id;
      else if(t.dataset.tally) sel=`[data-tally="${t.dataset.tally}"][data-r="${t.dataset.r}"][data-i="${t.dataset.i}"]`;
      else if(t.dataset.id) sel=`[data-id="${t.dataset.id}"]`;
      else if(t.dataset.m) sel=`[data-m="${t.dataset.m}"]`;
      else if(t.dataset.earv) sel=`[data-earv="${t.dataset.earv}"]`;
      else if(t.dataset.earans) sel=`[data-earans="${t.dataset.earans}"][data-a="${t.dataset.a}"]`;
      else if(t.dataset.earshow) sel=`[data-earshow="${t.dataset.earshow}"]`;
      else if(t.dataset.earnew) sel=`[data-earnew="${t.dataset.earnew}"]`;
      else if(t.dataset.focus) sel=`[data-focus="${t.dataset.focus}"]`;
      else if(t.dataset.fnext) sel=`[data-fnext="${t.dataset.fnext}"]`;
      else if(t.dataset.fprev) sel=`[data-fprev="${t.dataset.fprev}"]`;
      else if(t.dataset.fref) sel=`[data-fref="${t.dataset.fref}"]`;
      else if(t.dataset.tosteps) sel=`[data-tosteps="${t.dataset.tosteps}"]`;
      else if(t.id==="q") sel="#q";
      else if(t.id==="mq") sel="#mq";
      else return;
      sessionStorage.setItem("p6focusTarget",sel);
    }catch(e){}
  }
});
renderModes();
renderDevice();
renderLessons();
renderChallenges();
roll();
renderCheats("");
initPage();
// A page restored from the back/forward cache holds old progress in memory and would overwrite newer marks.
addEventListener("pageshow",e=>{if(!e.persisted)return;done=store.get("p6done",{});focus=store.get("p6focus",{});fullPref=store.get("p6full",{});chDone=store.get("p6chd",{});renderLessons();renderChallenges();langHint()});
