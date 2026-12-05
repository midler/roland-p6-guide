import { store } from "./store.js";

// One-time fixes of saved step marks; mutates `done` in place, as the old inline code did.
export function runMigrations(done){
/* one-time swap of lesson ids 00/01: the first-sound lesson became 00, the backup lesson 01 */
if(!store.get("p6mig-swap",0)){
 const sw=o=>{if(!o||typeof o!=="object")return o;const r={};for(const k of Object.keys(o)){const m=/^(00|01)(-\d+)?$/.exec(k);r[m?(m[1]==="00"?"01":"00")+(m[2]||""):k]=o[k]}return r};
 const nd=sw(done);
 if(JSON.stringify(nd)!==JSON.stringify(done)){Object.keys(done).forEach(k=>delete done[k]);Object.assign(done,nd);store.set("p6done",done)}
 for(const key of ["p6focus","p6full"]){const v=store.get(key,null);if(v&&typeof v==="object"){const s=sw(v);if(JSON.stringify(s)!==JSON.stringify(v))store.set(key,s)}}
 const last=store.get("p6last",null);if(last==="00")store.set("p6last","01");else if(last==="01")store.set("p6last","00");
 store.set("p6mig-swap",1);
}
/* lesson 02 got a new step 8 (menu navigation): shift old marks 8+ by one */
if(!store.get("p6mig02",0)){const ks=Object.keys(done).filter(k=>k.startsWith("02-")&&+k.slice(3)>=8).sort((a,b)=>+b.slice(3)-+a.slice(3));ks.forEach(k=>{delete done[k];done["02-"+(+k.slice(3)+1)]=1});if(ks.length)store.set("p6done",done);const f=store.get("p6focus",null);if(f&&typeof f==="object"&&f["02"]!=null&&f["02"]>=8){f["02"]+=1;store.set("p6focus",f)}store.set("p6mig02",1)}
/* lesson 00 got a new practice step 10 (switch patterns in time): shift old marks 10+ by one */
if(!store.get("p6mig00",0)){const ks=Object.keys(done).filter(k=>k.startsWith("00-")&&+k.slice(3)>=10).sort((a,b)=>+b.slice(3)-+a.slice(3));ks.forEach(k=>{delete done[k];done["00-"+(+k.slice(3)+1)]=1});if(ks.length)store.set("p6done",done);const f=store.get("p6focus",null);if(f&&typeof f==="object"&&f["00"]!=null&&f["00"]>=10){f["00"]+=1;store.set("p6focus",f)}store.set("p6mig00",1)}
/* one-time move of old step marks after lesson 06 was rewritten (old index -> new index) */
if(!store.get("p6mig06b",0)){const M={2:1,0:2,1:2,5:5,4:6};const old=Object.keys(done).filter(k=>k.startsWith("06-"));if(!store.get("p6mig06",0)&&old.some(k=>+k.slice(3)>=8)){const nd={};old.forEach(k=>{const o=+k.slice(3);if(M[o]!=null)nd["06-"+M[o]]=1;delete done[k]});Object.assign(done,nd);store.set("p6done",done)}store.set("p6mig06b",1)}
/* one-time removal of unused p6open key (which lessons were expanded) */
if(!store.get("p6mig-open",0)){localStorage.removeItem("p6open");store.set("p6mig-open",1)}
}

