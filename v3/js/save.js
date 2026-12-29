/* The save: load, check, write. ARCHITECTURE 7. Nothing in here may throw: a phone in private mode, a full disk and a
   hand-edited save all end in a game that starts. The save of the earlier game is only read, for the language that was chosen there.
   Levels, things of the shop and what was seen are taken by their form, not by a list: an older page must not throw away what a newer one wrote. */
(function(SN){'use strict';
/* COPY: the last good text before the present one; ASIDE: the game that stood here before another one was brought in by a code */
const KEY='starlight-nanny-3', COPY=KEY+'b', ASIDE=KEY+'old', EARLIER='starlight-nanny-2', UP='shoes mop wash coffee vac hands cook warm bag cookies robot'.split(' ');
const LAST='EkV+uJcd5tZ9DhCeMgWw4HVkeyUem2vKXkGLyyn7';
/* the words of the earlier game: codes of versions 312 to 334 carried them along as if somebody had written them here. They do not count as written by hand */
const OLDER=397424263,tag=t=>{let h=2166136261;for(const b of new TextEncoder().encode(t))h=Math.imul(h^b,16777619)>>>0;return h};
const LEVEL=/^l[1-9]\d?$/, THING=/^[a-z]{2,10}$/, SEEN=/^[a-z][\w-]{0,23}$/;
const fresh=()=>({v:1,lang:null,music:1,fx:1,easy:0,glow:'red',ded:'',coins:0,up:Object.fromEntries(UP.map(k=>[k,0])),lv:{},seen:{},last:null,wear:{apron:'white',band:'sky'}});

/* each takes anything and gives back something sane */
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?SN.clamp(v,a,b):d;
const bit=(v,d=0)=>v===1||v===true?1:v===0||v===false?0:d;
/* a line of somebody's own words: one line, at most 60 characters, with a letter in it. Text, never HTML */
const words=v=>{const s=typeof v==='string'?Array.from(v.replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ').trim()).slice(0,60).join('').trim():'';return/\p{L}/u.test(s)?s:''};
const lang=v=>v==='ru'||v==='en'?v:null;
/* the fields of o whose names have this form, at most so many */
const each=(o,form,max,f)=>{if(isObj(o))for(const k of Object.keys(o).filter(k=>form.test(k)&&!(k in {})).slice(0,max))f(k,o[k])};
function check(o){const d=fresh();if(!isObj(o))return d;
  d.lang=lang(o.lang);d.music=bit(o.music,1);d.fx=bit(o.fx,1);d.easy=bit(o.easy);d.glow=o.glow==='blue'?'blue':'red';d.ded=words(o.ded);
  d.coins=Math.floor(num(o.coins,0,1e6));
  each(o.up,THING,30,(k,v)=>{d.up[k]=v===true?1:Math.floor(num(v,0,9))});
  each(o.lv,LEVEL,99,(k,l)=>{if(isObj(l))d.lv[k]={t:num(l.t,0,1e5),star:bit(l.star),n:Math.floor(num(l.n,0,1e6))}});
  each(o.seen,SEEN,400,(k,v)=>{if(bit(v))d.seen[k]=1});
  if(typeof o.last==='string'&&LEVEL.test(o.last))d.last=o.last;
  if(isObj(o.wear))for(const k in d.wear)if(typeof o.wear[k]==='string'&&THING.test(o.wear[k]))d.wear[k]=o.wear[k];
  /* until version 340 everybody began with the yellow band. Who had won the blue one and still wears the yellow has chosen it (w-sky, w-yellow in
     seen: she has looked at them in Outfit); all others begin with the blue one now */
  if(d.wear.band==='yellow'&&!d.seen['w-yellow']&&!d.seen['w-sky'])d.wear.band='sky';
  return d}

let box=null;
const get=(b,k)=>{try{const s=b.getItem(k),o=typeof s==='string'?JSON.parse(s):null;return isObj(o)?o:null}catch(e){return null}};
const disk=s=>{if(s)return s;try{return globalThis.localStorage||null}catch(e){return null}};

SN.save={d:fresh(),fresh,check,
  /* storage: localStorage, or anything with getItem and setItem */
  load(storage){box=disk(storage);SN.save.d=check(box&&(get(box,KEY)||get(box,COPY)));return SN.save.d},
  words,
  /* true if it is on the disk */
  write(){try{if(get(box,KEY))try{box.setItem(COPY,box.getItem(KEY))}catch(e){}
      box.setItem(KEY,JSON.stringify(check(SN.save.d)));return true}catch(e){return false}},
  /* another game takes the place of this one, which is put aside: language, sound and signs of this phone stay. kept: is one aside in which something was played? undo: the two change places */
  bring(d){try{const here=SN.save.d;box.setItem(ASIDE,JSON.stringify(check(here)));SN.save.d=Object.assign(check(d),{lang:here.lang,music:here.music,fx:here.fx,glow:here.glow});return SN.save.write()}catch(e){return false}},
  kept(){const o=box&&get(box,ASIDE),d=o&&check(o);return!!d&&(d.coins>0||Object.keys(d.lv).length>0)},
  undo(){const o=box&&get(box,ASIDE);if(!o)return false;const here=SN.save.d;SN.save.d=check(o);try{box.setItem(ASIDE,JSON.stringify(check(here)))}catch(e){}return SN.save.write()},
  /* the language chosen in the earlier game, or null. Its save is only read */
  earlier(storage){const b=disk(storage),o=b&&get(b,EARLIER);return o?lang(o.lang):null},
  /* The words at the very end of the game: those written by hand (DESIGN 12), else the ones that lie here, rolled up, so that nobody
     meets them by chance in these files. They are unrolled only when they are shown, and are never written anywhere */
  last(){const d=SN.save.d.ded;if(d&&tag(d.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''))!==OLDER)return d;let k=91,s='';for(const c of atob(LAST)){const b=c.charCodeAt(0)^k;s+=String.fromCharCode(b);k=k*73+41+b&255}return s}
};
})(globalThis.SN=globalThis.SN||{});
