/* The save as a code for another phone. ARCHITECTURE 7.
   Letters and digits only (no 0, O, l, I), because messengers eat other signs and a double tap selects the whole of it.
   Bytes: 4 = this format (the earlier game has 1; 3 = the same steps with the shorter lists of the first forty levels, read for ever), 3 of checksum, then an arithmetic code: every yes or no is guessed from those before it,
   so what is usual costs next to nothing. The lists below are part of the format: a new thing goes into the save by its name without any
   change here; changing a list or an order means a new first byte.
   Left behind: the last level, and seen['x-...'] (what was said about this very phone). Times are kept to a tenth of a second. */
(function(SN){'use strict';
const VER=4, FORTY=3, EARLIER=1, AZ='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', B32=2**32, B24=2**24;
const L=s=>s.split(' '), to=(p,a,b)=>Array.from({length:b-a+1},(_,i)=>p+(a+i));
const LISTS={};
LISTS[FORTY]={LEVELS:to('l',1,40),THINGS:L('shoes mop wash coffee vac hands cook warm bag cookies robot'),
  SEEN:L('open h1 h2 h3 h4 mid2 h5 h6 h7 h8 mid3 h9 h10 h11 end').concat(to('s',4,40),to('c',1,4),L('villa penthouse chalet court').map(h=>'gift-'+h),['fin'],
    L('sand dog seek photo tantrum roof bell cake help twins bird dress phone song wet washer guest snow log bowl tea fuse trim sleep peacock fount robot case juice ring heat').map(h=>'h-'+h),L('mimosa stars knit garnet sky dots leaf pearl gold').map(h=>'w-'+h)),
  WORN:L('white mimosa stars knit garnet yellow sky dots leaf pearl gold')};
{const o=LISTS[FORTY];LISTS[VER]={LEVELS:to('l',1,80),THINGS:o.THINGS.concat(L('cart lamp')),WORN:o.WORN.concat(L('sailor anchor')),
  SEEN:o.SEEN.concat(to('o',2,8),to('s',41,80),to('c',5,8),L('steamer treetop circus cottage').map(h=>'gift-'+h),L('parcel goat munch wave duck fog gong letter gate orders hunt claim').map(h=>'h-'+h),L('w-yellow w-sailor w-anchor'))}}
const RUS=' оеаинтсрвлкмдпуяыьгзбчйхжшюцщэфъё', LAT='etaoinshrdlucmfwypvbgkjqxz', SIGN='.,!?-—:;()«»…\'"0123456789_&+/♥“”‘’', ABC=[RUS+SIGN+LAT,' '+LAT+SIGN+RUS.slice(1)].map(s=>Array.from(s));

/* one coder for both ways: with bytes it reads, without them it writes. bit(name,b) gives back the bit */
function coder(src){const seen=new Map(),out=[];let low=0,r=B32,c=0,at=0;const next=()=>src[at++]||0;if(src)for(let i=0;i<4;i++)c=c*256+next();
  const carry=()=>{if(low<B32)return;low-=B32;let i=out.length;while(i&&out[--i]===255)out[i]=0;out[i]++};
  const bit=(name,b)=>{let p=null,m;if(name){p=seen.get(name);if(!p)seen.set(name,p=[1,1]);m=Math.floor(r*p[0]/(p[0]+p[1]))}else m=Math.floor(r/2);
    if(src)b=c<m?0:1;else b=b?1:0;if(b){r-=m;if(src)c-=m;else low+=m}else r=m;if(p)p[b]+=2;
    while(r<B24){if(src)c=c*256+next();else{carry();out.push(Math.floor(low/B24));low=low%B24*256}r*=256}return b};
  /* a whole number from 0: how many binary digits, then the digits */
  const int=(name,v)=>{let n=0;if(!src)while(2**(n+1)<=v+1)n++;let i=0;while(bit(name+'#'+i,i<n)){if(++i>40)throw 0}let q=1;for(let j=i-1;j>=0;j--)q=q*2+bit(j===i-1?name+'~'+i:null,src?0:Math.floor((v+1)/2**j)%2);return q-1};
  const fixed=(n,v)=>{let q=0;for(let j=n-1;j>=0;j--)q=q*2+bit(null,src?0:Math.floor(v/2**j)%2);return q};
  /* words: the usual letters are short */
  const text=v=>{const l=src?[]:Array.from(v),n=int('len',l.length),k=bit('abc',!src&&l.filter(q=>/[a-z]/i.test(q)).length>l.filter(q=>/[а-яё]/i.test(q)).length),A=ABC[k];let gap=1,s='';if(n>99)throw 0;
    for(let i=0;i<n;i++){let q=l[i],w=0,g=4,up=0;if(!src){const small=q.toLowerCase();w=A.indexOf(small);up=q!==small;g=w<0||(up&&small.toUpperCase()!==q)?4:w<8?0:w<16?1:w<32?2:3}
      let j=0;while(j<4&&bit('g'+j+k,j<g))j++;if(j===4)q=String.fromCodePoint(Math.min(0x10ffff,fixed(21,src?0:q.codePointAt(0))));
      else{const base=[0,8,16,32][j];w=base+fixed([3,3,4,6][j],w-base);q=A[w];if(q==null)throw 0;if(q!==q.toUpperCase()&&bit('up'+gap,up))q=q.toUpperCase()}
      gap=q===' '?1:0;s+=q}return s};
  /* a table: the known names one by one, then the others by name. val(v) writes or reads what stands under a name */
  const table=(name,o,keys,val)=>{const res={},rest=src?[]:Object.keys(o).filter(k=>!keys.includes(k));let was=0;
    for(const k of keys){was=bit(name+was,!src&&k in o);if(was)res[k]=val(src?null:o[k])}
    const n=int('rest',rest.length);if(n>500)throw 0;for(let i=0;i<n;i++){const k=text(rest[i]);res[k]=val(src?null:o[k])}return res};
  /* the shortest bytes that still say the same; a reader takes what is missing for zeros */
  const end=()=>{for(let n=0;n<5;n++){const m=2**(32-8*n),v=Math.ceil(low/m)*m;if(v<low+r){low=v;carry();for(let i=0;i<n;i++){out.push(Math.floor(low/B24));low=low%B24*256}break}}while(out.length&&!out[out.length-1])out.pop();return out};
  return{bit,int,text,table,end}}

/* the same steps write a save (d given) and read one. l: its lists */
function walk(c,l,d){const{LEVELS,THINGS,SEEN,WORN}=l,r=!d,o=SN.save.fresh();if(r)d=o;
  o.coins=c.int('coins',d.coins);
  o.lv=c.table('lv',d.lv,LEVELS,l=>({t:c.int('t',r?0:Math.ceil(l.t*10-1e-6))/10,star:c.bit('star',!r&&l.star),n:c.int('n',r?0:l.n)}));
  o.up=c.table('up',r?{}:Object.fromEntries(Object.entries(d.up).filter(([,v])=>v)),THINGS,v=>c.int('step',v));
  o.seen=c.table('seen',r?{}:Object.fromEntries(Object.entries(d.seen).filter(([k])=>!/^x-/.test(k))),SEEN,()=>1);
  for(const k in d.wear){const i=c.int('worn',WORN.indexOf(d.wear[k])+1);if(i>WORN.length)throw 0;o.wear[k]=i?WORN[i-1]:c.text(d.wear[k])}
  o.easy=c.bit(null,d.easy);o.music=c.bit(null,d.music);o.fx=c.bit(null,d.fx);o.glow=c.bit('glow',d.glow==='blue')?'blue':'red';
  o.lang=c.bit(null,!d.lang)?null:['ru','en'][c.bit(null,d.lang==='en')];o.ded=c.bit(null,d.ded)?c.text(d.ded):'';
  return o}
const sum=b=>{let h=2166136261;for(const v of b)h=Math.imul(h^v,16777619)>>>0;h=(h^h>>>24)>>>0;return[h>>>16&255,h>>>8&255,h&255]};
/* a number in signs of base a -> in signs of base b. l has no zeros in front */
const base=(l,a,b)=>{const o=[];for(const v of l){let q=v;for(let i=0;i<o.length;i++){q+=o[i]*a;o[i]=q%b;q=Math.floor(q/b)}while(q){o.push(q%b);q=Math.floor(q/b)}}return o.reverse()};
function unpack(s){const b=base(Array.from(s,c=>AZ.indexOf(c)),58,256),v=b[0],p=b.slice(4);if(b.length<5||String(sum([v,...p]))!==String(b.slice(1,4)))return null;
  return v===VER||v===FORTY?{d:SN.save.check(walk(coder(p),LISTS[v]))}:{why:v===EARLIER?'old':'new'}}

SN.code={
  make(d){const c=coder();walk(c,LISTS[VER],SN.save.check(d));const b=c.end();return base([VER,...sum([VER,...b]),...b],256,58).map(i=>AZ[i]).join('')},
  /* whatever was pasted -> {d} a clean save, or {why:'empty'|'bad'|'old'|'new'}. Words round the code and line breaks in it do no harm */
  read(text){const s=String(text==null?'':text).slice(0,2e4).replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g,'');if(!s.trim())return{why:'empty'};
    for(const q of[s.replace(/\s+/g,''),...(s.match(/[1-9A-HJ-NP-Za-km-z]{8,}/g)||[]).slice(0,40)])if(q.length<3000&&/^[2-9A-HJ-NP-Za-km-z][1-9A-HJ-NP-Za-km-z]*$/.test(q))try{const r=unpack(q);if(r)return r}catch(e){}
    return{why:'bad'}}
};
})(globalThis.SN=globalThis.SN||{});
