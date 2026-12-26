/* The save: load, check, migrate, write. ARCHITECTURE 5, DESIGN 12.
   Nothing in here may throw: a phone in private mode, a full disk and a hand-edited save all
   end in a game that starts. Version 1's key is read and never written. */
(function(SN){'use strict';
const MAIN='starlight-nanny-2', COPY='starlight-nanny-2b', OLD='starlight-nanny';
const TOOLS=['shoes','mop','wash','cook','arms','beans'], LAST=40;

const fresh=()=>({v:2,done:0,half:{},days:{},coins:0,
  tools:{shoes:0,mop:0,wash:0,cook:0,arms:0,beans:0},home:{},kerchief:'dots',kerchiefs:{},
  finds:{},photos:{},tricks:{},papers:[],mem:{},vase:0,best:{},seen:{},
  relaxed:null,music:1,fx:1,lang:null,ded:'',flags:{end:0,frame:0,v1:0}});

/* ---------- checks: each takes anything and gives back something sane ---------- */
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const int=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?SN.clamp(Math.floor(v),a,b):d;
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?SN.clamp(v,a,b):d;
const bit=v=>v===1||v===true?1:0;
const word=v=>typeof v==='string'&&v.length>0&&v.length<=24&&/^[\w-]+$/.test(v);
const KEY=/^[a-z][\w-]{0,23}$/i, DAY=/^(d\d{1,2}h?|e[\w-]{1,12})$/;
/* a plain {key:value} table; val returns undefined to drop an entry */
function table(o,re,val,max=400){const out={};if(!isObj(o))return out;let n=0;
  for(const k of Object.keys(o)){if(k==='constructor'||!re.test(k))continue;const v=val(o[k]);if(v===undefined)continue;out[k]=v;if(++n>=max)break}
  return out}
const owned=v=>bit(v)?1:undefined;
/* photos, bests and "seen" marks may hold a number or a short id instead of a plain 1 */
const mark=v=>v===true?1:typeof v==='number'&&isFinite(v)&&v>=0?v:word(v)?v:undefined;
const day=v=>isObj(v)?{s:bit(v.s),m:bit(v.m),h:bit(v.h),t:Math.round(num(v.t,0,1e5)),n:int(v.n,0,1e5)}:undefined;

function check(o){const d=fresh();if(!isObj(o))return d;
  d.done=int(o.done,0,LAST);
  d.half=table(o.half,/^d(8|20)h$/,owned);
  d.days=table(o.days,DAY,day);
  d.coins=int(o.coins,0,1e6);
  if(isObj(o.tools))for(const k of TOOLS)d.tools[k]=int(o.tools[k],0,3);
  d.home=table(o.home,KEY,owned);
  d.kerchiefs=table(o.kerchiefs,KEY,owned);
  d.kerchief=word(o.kerchief)&&d.kerchiefs[o.kerchief]?o.kerchief:'dots';
  d.finds=table(o.finds,KEY,owned);
  d.photos=table(o.photos,/^(\d{1,2}|[a-z][\w-]{0,23})$/i,mark);   // the game numbers its photographs 1..12
  d.tricks=table(o.tricks,KEY,owned);
  d.papers=Array.isArray(o.papers)?[...new Set(o.papers.filter(word))].slice(-200):[];
  d.mem=table(o.mem,KEY,owned);
  d.vase=int(o.vase,0,99);
  d.best=table(o.best,KEY,mark);
  d.seen=table(o.seen,KEY,mark);
  d.relaxed=o.relaxed===true||o.relaxed===1?true:o.relaxed===false||o.relaxed===0?false:null;
  d.music=num(o.music,0,1,1);d.fx=num(o.fx,0,1,1);
  d.lang=o.lang==='ru'||o.lang==='en'?o.lang:null;
  d.ded=typeof o.ded==='string'?Array.from(o.ded.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ').trim()).slice(0,60).join(''):'';
  d.flags=Object.assign(d.flags,table(o.flags,KEY,v=>int(v===true?1:v,0,1e6),40));
  return d}

/* ---------- version 1: {lv,st,coins,up,snd,ru}; its days count from 0 in `st` ---------- */
function fromV1(o){const d=fresh();if(!isObj(o))return d;
  const lv=int(o.lv,0,1e6);d.done=lv<=8?lv:lv<12?9:10;
  for(let n=1;n<=d.done;n++)d.days['d'+n]={s:0,m:0,h:0,t:0,n:1};
  if(isObj(o.st)||Array.isArray(o.st))for(let i=0;i<12;i++)if(o.st[i]===1||o.st[i]===true){
    const id='d'+(i<8?i+1:i<10?9:10);(d.days[id]=d.days[id]||{s:0,m:0,h:0,t:0,n:0}).s=1}
  d.coins=int(o.coins,0,1e6);
  if(isObj(o.up))for(const k of TOOLS)d.tools[k]=int(o.up[k],0,3);
  d.music=d.fx=o.snd===0||o.snd===false?0:1;
  d.lang=o.ru===1||o.ru===true?'ru':o.ru===0||o.ru===false?'en':null;
  /* only somebody who really played gets the welcome card */
  d.flags.v1=d.done||d.coins||TOOLS.some(k=>d.tools[k])?1:0;
  return d}

/* ---------- storage ---------- */
let box=null;
const get=k=>{try{const s=box.getItem(k);return typeof s==='string'?s:null}catch(e){return null}};
const put=(k,s)=>{try{box.setItem(k,s);return true}catch(e){return false}};
const parse=s=>{if(!s)return null;try{const o=JSON.parse(s);return isObj(o)?o:null}catch(e){return null}};
const good=s=>{const o=parse(s);return o&&typeof o.v==='number'&&o.v>=2?o:null};

const save=SN.save={
  d:fresh(), from:'new', fresh, check, fromV1,
  /* storage: localStorage, or anything with getItem/setItem; without one, the page's own */
  load(storage){
    box=storage||null;
    if(!box)try{box=globalThis.localStorage||null}catch(e){box=null}
    if(!box)box={getItem:()=>null,setItem(){}};
    let o;
    if(o=good(get(MAIN))){save.from='main';save.d=check(o)}
    else if(o=good(get(COPY))){save.from='copy';save.d=check(o)}
    else if(o=parse(get(OLD))){save.from='v1';save.d=fromV1(o)}
    else{save.from='new';save.d=fresh()}
    return save.d},
  /* true if it is on the disk. The last good text moves to the copy first */
  write(){if(!box)return false;
    const was=get(MAIN);if(good(was))put(COPY,was);
    return put(MAIN,JSON.stringify(check(save.d)))}
};
})(globalThis.SN=globalThis.SN||{});
