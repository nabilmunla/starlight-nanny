/* The save: load, check, migrate, write. ARCHITECTURE 5, DESIGN 12.
   Nothing in here may throw: a phone in private mode, a full disk and a hand-edited save all
   end in a game that starts. Version 1's key is read and never written.
   At the end: the same save as a short code, for another phone. */
(function(SN){'use strict';
const MAIN='starlight-nanny-2', COPY='starlight-nanny-2b', KEPT='starlight-nanny-2old', OLD='starlight-nanny';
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
/* no name may be one that every object has by itself ('constructor', '__proto__'): looked up in any list, it would be found there */
const word=v=>typeof v==='string'&&v.length>0&&v.length<=24&&/^[\w-]+$/.test(v)&&!(v in {});
const KEY=/^[a-z][\w-]{0,23}$/i, DAY=/^(d\d{1,2}h?|e[\w-]{1,12})$/;
/* a plain {key:value} table; val returns undefined to drop an entry */
function table(o,re,val,max=400){const out={};if(!isObj(o))return out;let n=0;
  for(const k of Object.keys(o)){if(k in {}||!re.test(k))continue;const v=val(o[k]);if(v===undefined)continue;out[k]=v;if(++n>=max)break}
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
let box=null, kept=null, last=null, news=false;                      // kept: in case the disk takes nothing
const get=k=>{try{const s=box.getItem(k);return typeof s==='string'?s:null}catch(e){return null}};
const put=(k,s)=>{try{box.setItem(k,s);return true}catch(e){return false}};
const parse=s=>{if(!s)return null;try{const o=JSON.parse(s);return isObj(o)?o:null}catch(e){return null}};
const good=s=>{const o=parse(s);return o&&typeof o.v==='number'&&o.v>=2?o:null};

/* Two tabs, one save. last: the text this page last read or wrote. Another good text on the disk is newer than ours: another tab has
   played on, and its game takes the place of the one in here. news: that has happened and sync() has not said so yet */
function take(){const s=box&&get(MAIN),o=s!==last&&good(s);if(!o)return false;last=s;save.d=check(o);return news=true}

/* ---------- the save as a code ----------
   About 60 characters for a finished game: letters and digits only (no 0, O, l, I), because messengers eat other signs and
   a double tap selects the whole of it. Bytes: 1 = version, 3 of checksum, then an arithmetic code. Every yes or no is guessed from
   those before it, so what is usual costs next to nothing. The lists below are part of the format: a new thing goes into the
   save by its name without any change here; changing a list or an order means a new VER.
   Left behind: best time and number of tries of a day (never shown) and seen['x-...'] (what was said about this very phone). */
const VER=1, AZ='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', B32=2**32, B24=2**24;
const L=s=>s.split(' '), to=(p,n)=>Array.from({length:n},(_,i)=>p+(i+1));
const DAYS=to('d',40).concat('d8h','d20h'), HOME=L('lamp geran mug quilt rug curtains garland books wall catbed radio cuckoo rocker sewing'), WEAR=L('daisies stripes cherries stars sky gold'),
  FINDS=L('button programme script sock1 shell plug compass sock2 crown leaf crumb sock3 holder film glove novel tooth bell cone sock5 peel key sock6 wish'),
  MASKS=L('palm light figurehead sail buoy wave hatstand scarecrow snowman floorlamp'), BEST=L('mansion yacht villa train granny'), MEMS=to('m',6),
  SEEN=to('s',27).map(s=>s.length<3?'s0'+s[1]:s).concat(L('room shop map album radio'),MEMS,L('tap queue swipe unqueue bedtime laundry chain coco lullaby feet trash coffee shine dinner burn pap bored tantrum bowl vase night dust perch inspect disguise onair ladder swell gull line rain helper seek cake deco peek dark lantern cosy robot peace gloria hide flip crooked fuse party tea stop moustache quiet errand apple jam hen washtub frost door table hunt fire pack tree jars salad midnight quiethour mug').map(h=>'h-'+h)),
  LETTER={7:1,8:2,9:4,10:9,11:11,12:12,13:15,14:16,15:17,16:18,20:19,21:20,26:22,27:23,30:26,31:29,32:31,34:33,36:36,37:40,38:52,39:99};   // only a guess at which complaint follows which paper
const RUS=' оеаинтсрвлкмдпуяыьгзбчйхжшюцщэфъё', LAT='etaoinshrdlucmfwypvbgkjqxz', SIGN='.,!?-—:;()«»…\'"0123456789_&+/♥“”‘’', ABC=[RUS+SIGN+LAT,' '+LAT+SIGN+RUS.slice(1)].map(s=>Array.from(s));

/* one coder for both ways: with bytes it reads, without them it writes. bit(name,b) gives back the bit */
function coder(src){const seen=new Map(),out=[];let low=0,r=B32,c=0,at=0;const next=()=>src[at++]||0;if(src)for(let i=0;i<4;i++)c=c*256+next();
  const carry=()=>{if(low<B32)return;low-=B32;let i=out.length;while(i&&out[--i]===255)out[i]=0;out[i]++};
  const bit=(name,b)=>{let p=null,m;if(name){p=seen.get(name);if(!p)seen.set(name,p=[1,1]);m=Math.floor(r*p[0]/(p[0]+p[1]))}else m=Math.floor(r/2);
    if(src)b=c<m?0:1;else b=b?1:0;if(b){r-=m;if(src)c-=m;else low+=m}else r=m;if(p)p[b]+=2;
    while(r<B24){if(src)c=c*256+next();else{carry();out.push(Math.floor(low/B24));low=low%B24*256}r*=256}return b};
  /* a whole number from 0: how many binary digits, then the digits */
  const int=(name,v)=>{let n=0;if(!src)while(2**(n+1)<=v+1)n++;let i=0;while(bit(name+'#'+i,i<n)){if(++i>52)throw 0}let q=1;for(let j=i-1;j>=0;j--)q=q*2+bit(j===i-1?name+'~'+i:null,src?0:Math.floor((v+1)/2**j)%2);return q-1};
  const fixed=(n,v)=>{let q=0;for(let j=n-1;j>=0;j--)q=q*2+bit(null,src?0:Math.floor(v/2**j)%2);return q};
  /* words: the usual letters are short */
  const text=v=>{const l=src?[]:Array.from(v),n=int('len',l.length),k=bit('abc',!src&&l.filter(q=>/[a-z]/i.test(q)).length>l.filter(q=>/[а-яё]/i.test(q)).length),A=ABC[k];let gap=1,s='';if(n>400)throw 0;
    for(let i=0;i<n;i++){let q=l[i],w=0,g=4,up=0;if(!src){const low1=q.toLowerCase();w=A.indexOf(low1);up=q!==low1;g=w<0||(up&&low1.toUpperCase()!==q)?4:w<8?0:w<16?1:w<32?2:3}
      let j=0;while(j<4&&bit('g'+j+k,j<g))j++;if(j===4)q=String.fromCodePoint(Math.min(0x10ffff,fixed(21,src?0:q.codePointAt(0))));
      else{const base=[0,8,16,32][j];w=base+fixed([3,3,4,6][j],w-base);q=A[w];if(q==null)throw 0;if(q!==q.toUpperCase()&&bit('up'+gap,up))q=q.toUpperCase()}
      gap=q===' '?1:0;s+=q}return s};
  /* 1, another number, a word */
  const mark=(name,v)=>{if(!bit(name+'=',v!==1))return 1;const t=typeof v==='string'?1:Number.isSafeInteger(v)&&v<2**50?0:2;if(!bit(name+'t',t))return int(name+'v',v);return bit('odd',t===2)?Number(text(src?'':String(v))):text(v)};
  /* a table: the known names one by one, then the others by name */
  const table=(name,o,keys,val,guess)=>{const res={},rest=src?[]:Object.keys(o).filter(k=>!keys.includes(k));let was=0;
    keys.forEach((k,i)=>{was=bit(name+(guess?guess(i):was),!src&&k in o);if(was)res[k]=val?val(name,src?0:o[k]):1});
    const n=int('rest',rest.length);if(n>400)throw 0;for(let i=0;i<n;i++){const k=text(rest[i]);res[k]=val?val(name,src?0:o[k]):1}return res};
  /* the shortest bytes that still say the same; a reader takes what is missing for zeros */
  const end=()=>{for(let n=0;n<5;n++){const m=2**(32-8*n),v=Math.ceil(low/m)*m;if(v<low+r){low=v;carry();for(let i=0;i<n;i++){out.push(Math.floor(low/B24));low=low%B24*256}break}}while(out.length&&!out[out.length-1])out.pop();return out};
  return{bit,int,fixed,text,mark,table,end}}

/* the same steps write a save (d given) and read one */
function walk(c,d){const r=!d,o=fresh(),tag=s=>1+SN.hash(String(s))%999983;if(r)d=o;
  o.done=c.fixed(6,d.done);o.coins=c.int('coins',d.coins);o.vase=c.int('vase',d.vase);
  o.half=c.table('half',d.half,['d8h','d20h']);
  o.days=c.table('day',d.days,DAYS,(n,v)=>({s:c.bit('s',v.s),m:c.bit('m',v.m),h:c.bit('h',v.h),t:0,n:1}),i=>i<40?i<o.done?'y':'n':o.half[DAYS[i]]?'y':'n');
  for(const k of TOOLS)o.tools[k]=c.bit('t2',d.tools[k]>1)*2;for(const k of TOOLS)o.tools[k]+=c.bit('t1',d.tools[k]%2);
  o.home=c.table('home',d.home,HOME);o.kerchiefs=c.table('wear',d.kerchiefs,WEAR);const own=Object.keys(o.kerchiefs);if(c.bit(null,d.kerchief!=='dots'))o.kerchief=own[c.int('worn',own.indexOf(d.kerchief))];
  o.finds=c.table('find',d.finds,FINDS);o.photos=c.table('photo',d.photos,to('',12),c.mark);o.tricks=c.table('mask',d.tricks,MASKS);o.mem=c.table('mem',d.mem,MEMS);o.best=c.table('best',d.best,BEST,c.mark);
  o.seen=c.table('seen',r?{}:Object.fromEntries(Object.entries(d.seen).filter(([k])=>!/^x-/.test(k))),SEEN,c.mark);
  /* papers lie in the order of the days, each with its complaint */
  let day=0,extra=0;const n=c.int('papers',d.papers.length),KIND=['d','c','bad','tue'];if(n>400)throw 0;o.papers=[];
  for(let i=0;i<n;i++){const guess=extra?'c'+extra:'d'+(day+1);let p=r?'':d.papers[i];if(!c.bit('p',p!==guess))p=guess;
    else{const m=/^(d|c|bad|tue)(0|[1-9]\d{0,5})$/.exec(p),h=p==='d8h'||p==='d20h',k=c.int('kind',m?KIND.indexOf(m[1]):h?4:5);if(k>5)throw 0;p=k<4?KIND[k]+c.int('pn'+k,m?+m[2]:0):k===4?['d8h','d20h'][c.bit(null,p==='d20h')]:c.text(p)}
    extra=0;const m=/^d(\d+)$/.exec(p);if(m){day=+m[1];extra=LETTER[day]||0}else if(/^bad/.test(p))day++;o.papers.push(p)}
  o.relaxed=c.bit(null,d.relaxed==null)?null:!!c.bit(null,d.relaxed);for(const k of['music','fx'])o[k]=c.bit('snd',d[k]!==1)?c.bit('snd0',d[k]!==0)?Number(c.text(r?'':String(d[k]))):0:1;
  o.lang=c.bit('nolang',!d.lang)?null:['ru','en'][c.bit(null,d.lang==='en')];o.ded=c.bit('ded',d.ded)?c.text(d.ded):'';
  const own2=c.bit('told',!r&&d.flags.ded===tag(d.ded));o.flags=Object.assign(o.flags,c.table('flag',r?{}:Object.fromEntries(Object.entries(d.flags).filter(([k,v])=>(v||!(k in o.flags))&&!(k==='ded'&&own2))),['end','frame','v1'],c.mark));if(own2)o.flags.ded=tag(o.ded);
  return o}
const sum=b=>{let h=2166136261;for(const v of b)h=Math.imul(h^v,16777619)>>>0;h=(h^h>>>24)>>>0;return[h>>>16&255,h>>>8&255,h&255]};
const base=(l,a,b)=>{const o=[];for(const v of l){let q=v;for(let i=0;i<o.length;i++){q+=o[i]*a;o[i]=q%b;q=Math.floor(q/b)}while(q){o.push(q%b);q=Math.floor(q/b)}}return o.reverse()};   // l has no zeros in front
const pack=d=>{const c=coder();walk(c,check(d));const b=c.end();return base([VER,...sum([VER,...b]),...b],256,58).map(i=>AZ[i]).join('')};
function unpack(s){const b=base(Array.from(s,c=>AZ.indexOf(c)),58,256),v=b[0],p=b.slice(4);if(b.length<5||String(sum([v,...p]))!==String(b.slice(1,4)))return null;return v===VER?{d:check(walk(coder(p)))}:{why:'new'}}

const save=SN.save={
  d:fresh(), from:'new', fresh, check, fromV1,
  /* storage: localStorage, or anything with getItem/setItem; without one, the page's own */
  load(storage){
    box=storage||null;
    if(!box)try{box=globalThis.localStorage||null}catch(e){box=null}
    if(!box)box={getItem:()=>null,setItem(){}};kept=null;news=false;last=get(MAIN);
    let o;
    if(o=good(last)){save.from='main';save.d=check(o)}
    else if(o=good(get(COPY))){save.from='copy';save.d=check(o)}
    else if(o=parse(get(OLD))){save.from='v1';save.d=fromV1(o)}
    else{save.from='new';save.d=fresh()}
    return save.d},
  /* has another tab played on? Then its game is save.d now. Whoever holds the old object has to ask for the new one */
  sync(){take();const n=news;news=false;return n},
  /* true if it is on the disk. The last good text moves to the copy first. A newer game of another tab is taken, never written over:
     so whoever has something to add calls sync() first, and adds it to what is then save.d. Nothing new, nothing written: a tab that only
     opens a room must not answer the other one's writing with its own */
  write(){if(!box||take())return false;
    const was=get(MAIN),s=JSON.stringify(check(save.d));if(s===was)return true;if(good(was))put(COPY,was);
    if(!put(MAIN,s))return false;last=s;return true},
  /* ---------- to another phone and back ---------- */
  code(d=save.d){try{return pack(d)}catch(e){return''}},
  /* whatever was pasted -> {d} a clean save, or {why:'empty'|'bad'|'new'}. Words around the code and line breaks in it do no harm */
  read(text){const s=String(text==null?'':text).slice(0,2e4).replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g,'');if(!s.trim())return{why:'empty'};
    for(const q of[s.replace(/\s+/g,''),...(s.match(/[1-9A-HJ-NP-Za-km-z]{8,}/g)||[]).slice(0,40)])if(q.length<3000&&/^[2-9A-HJ-NP-Za-km-z][1-9A-HJ-NP-Za-km-z]*$/.test(q))try{const r=unpack(q);if(r)return r}catch(e){}
    return{why:'bad'}},
  begun:(d=save.d)=>!!(d.done||d.coins||Object.keys(d.days).length),
  /* the game of a code takes the place of this one, which is put aside. What this phone was told stays told */
  bring(d){take();news=false;if(save.begun()){kept=JSON.stringify(check(save.d));put(KEPT,kept)}
    const mine=save.d.seen;d=check(d);for(const k in mine)if(/^x-/.test(k))d.seen[k]=mine[k];if(!d.lang)d.lang=save.d.lang;save.d=d;return save.write()},
  kept:()=>good(get(KEPT)||kept),
  /* once: the game that was put aside comes back */
  undo(){const o=save.kept();if(!o)return false;take();news=false;save.d=check(o);kept=null;put(KEPT,'');save.write();return true}
};
})(globalThis.SN=globalThis.SN||{});
