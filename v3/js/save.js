/* The save: load, check, write. ARCHITECTURE 7. Nothing in here may throw: a phone in private mode, a full disk and a
   hand-edited save all end in a game that starts. The save of the earlier game is only read, for the dedication (DESIGN 12). */
(function(SN){'use strict';
const KEY='starlight-nanny-3', EARLIER='starlight-nanny-2', UP=['shoes','mop','wash','coffee'], LEVELS=['l1','l2','l3'];
const fresh=()=>({v:1,lang:null,music:1,fx:1,easy:0,glow:'red',ded:'',coins:0,up:{shoes:0,mop:0,wash:0,coffee:0},lv:{},seen:{}});

/* each takes anything and gives back something sane */
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?SN.clamp(v,a,b):d;
const bit=(v,d=0)=>v===1||v===true?1:v===0||v===false?0:d;
/* a line of somebody's own words: one line, at most 60 characters, with a letter in it. Text, never HTML */
const words=v=>{const s=typeof v==='string'?Array.from(v.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ').trim()).slice(0,60).join('').trim():'';return/\p{L}/u.test(s)?s:''};
const lang=v=>v==='ru'||v==='en'?v:null;
function check(o){const d=fresh();if(!isObj(o))return d;
  d.lang=lang(o.lang);d.music=bit(o.music,1);d.fx=bit(o.fx,1);d.easy=bit(o.easy);d.glow=o.glow==='blue'?'blue':'red';d.ded=words(o.ded);
  d.coins=Math.floor(num(o.coins,0,1e6));
  if(isObj(o.up))for(const k of UP)d.up[k]=bit(o.up[k]);
  if(isObj(o.lv))for(const k of LEVELS)if(isObj(o.lv[k])){const l=o.lv[k];d.lv[k]={t:num(l.t,0,1e5),star:bit(l.star),n:Math.floor(num(l.n,0,1e6))}}
  if(isObj(o.seen))for(const k of Object.keys(o.seen).slice(0,100))if(/^[a-z][\w-]{0,23}$/.test(k)&&!(k in {})&&bit(o.seen[k]))d.seen[k]=1;
  return d}

let box=null;
const get=(b,k)=>{try{const s=b.getItem(k),o=typeof s==='string'?JSON.parse(s):null;return isObj(o)?o:null}catch(e){return null}};
const disk=s=>{if(s)return s;try{return globalThis.localStorage||null}catch(e){return null}};

SN.save={d:fresh(),fresh,check,
  /* storage: localStorage, or anything with getItem and setItem */
  load(storage){box=disk(storage);SN.save.d=check(box&&get(box,KEY));return SN.save.d},
  words,
  /* true if it is on the disk */
  write(){try{box.setItem(KEY,JSON.stringify(check(SN.save.d)));return true}catch(e){return false}},
  /* what the earlier game knows: {ded:'' or up to 60 characters, lang}. To be shown as text, never as HTML, never kept */
  gift(storage){const b=disk(storage),o=b&&get(b,EARLIER)||{};
    return{ded:words(o.ded),lang:lang(o.lang)}}
};
})(globalThis.SN=globalThis.SN||{});
