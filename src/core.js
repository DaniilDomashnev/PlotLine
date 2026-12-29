'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
/* Все данные — плоский список записей. У каждой своё время изменения u,
   поэтому копии с ПК и телефона объединяются по записям, а не целиком. */
let R={},H={},idb=null,saveT=0;
function openDB(){return new Promise(ok=>{try{const q=indexedDB.open('plotline',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}catch{ok(null)}})}
const idbGet=k=>new Promise(ok=>{if(!idb)return ok(null);const q=idb.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)});
async function load(){idb=await openDB();R=await idbGet('rec')||JSON.parse(store.get('plotline-rec')||'{}');H=await idbGet('hist')||{}}
function flush(){clearTimeout(saveT);saveT=0;
 const fail=()=>toast('Не получилось сохранить. Скачай копию в настройках.');
 if(idb){const t=idb.transaction('kv','readwrite');t.objectStore('kv').put(R,'rec');t.objectStore('kv').put(H,'hist');t.onerror=t.onabort=fail}
 else try{localStorage.setItem('plotline-rec',JSON.stringify(R))}catch{fail()}}
function save(){clearTimeout(saveT);saveT=setTimeout(flush,300);driveLater()}
const get=id=>R[id]&&!R[id].del?R[id]:null;
const all=(t,f={})=>Object.values(R).filter(r=>r.t===t&&!r.del&&Object.keys(f).every(k=>r[k]===f[k])).sort((a,b)=>(a.order??0)-(b.order??0)||(a.c??0)-(b.c??0));
function add(t,data){const r={id:uid(),t,c:Date.now(),u:Date.now(),...data};R[r.id]=r;save();return r}
function upd(r,data){Object.assign(r,data,{u:Date.now()});save()}
const kill=r=>upd(r,{del:true});
function merge(remote){let n=0;for(const [id,r] of Object.entries(remote||{})){
 if(!r||typeof r!=='object'||r.id!==id||typeof r.t!=='string')continue;
 const l=R[id];if(!l||(r.u||0)>(l.u||0)){if(l&&l.t==='scene'&&JSON.stringify(l.blocks)!==JSON.stringify(r.blocks))snapshot(l);R[id]=r;n++}}
 return n}
function snapshot(s){const h=H[s.id]||(H[s.id]=[]),b=JSON.stringify(s.blocks);
 if(s.blocks.some(x=>x.x.trim())&&h[0]?.b!==b){h.unshift({at:Date.now(),b});h.length=Math.min(h.length,15)}}
const plural=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?b:c;
let toastT;function toast(m){const e=$('#toast');e.textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>e.textContent='',3500)}
function download(name,text,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const safeName=s=>String(s||'plotline').replace(/[^\p{L}\p{N} _.-]+/gu,'').trim()||'plotline';
