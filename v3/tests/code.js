/* The code for another phone, in Node: node v3/tests/code.js
   2000 made-up saves there and back; words round it, line breaks, a wrong letter, a cut end, the codes of the earlier game and of a later one;
   how long a finished game is; the game that was here before comes back. */
'use strict';
const load=require('./load.js'),SN=load(),bad=[],ok=(c,t)=>{if(!c&&bad.length<20)bad.push(t)};
const R=SN.rng('codes'),n=k=>R()*k|0,one=l=>l[n(l.length)],some=(l,p)=>l.filter(()=>R()<p);
const LV=Array.from({length:50},(_,i)=>'l'+(i+1)),UP=Object.keys(SN.save.fresh().up),SEEN='open mid2 mid3 end fin h1 h2 h11 s4 s5 s22 c1 gift-villa h-sand h-dog something new-thing'.split(' ');
const WORDS=['','Для проверки','Test line, "quoted" & <b>','Ёлка №5 — ура! 🎄','ПРОБА','x'.repeat(60),'Ж'.repeat(60),'ß İ ǆ Ǆ'];
function made(){const d=SN.save.fresh(),far=n(51);d.lang=one([null,'ru','en']);d.music=n(2);d.fx=n(2);d.easy=n(2);d.glow=one(['red','blue']);d.ded=one(WORDS);d.coins=one([0,n(300),n(9000),1e6]);
  LV.forEach((id,i)=>{if(R()<(i<far?.96:.03))d.lv[id]={t:one([0,60+n(9000)/20,1e5,R()*400]),star:n(2),n:one([1,1+n(9),1e6])}});
  for(const k of some(UP,.5))d.up[k]=n(4);if(R()<.2)d.up.balloon=1+n(9);for(const k of some(SEEN,.6))d.seen[k]=1;d.wear={apron:one(['white','mimosa','garnet','velvet']),band:one(['yellow','gold','plaid'])};return d}
/* the same save as the code may give it back */
const same=(a,b)=>{const f=d=>{const c=SN.save.check(d);c.last=null;for(const k in c.lv)c.lv[k].t=Math.ceil(c.lv[k].t*10-1e-6)/10;const s=o=>Object.fromEntries(Object.entries(o).sort());c.lv=s(c.lv);c.seen=s(Object.fromEntries(Object.entries(c.seen).filter(([k])=>k[1]!=='-'||k[0]!=='x')));c.up=s(c.up);return JSON.stringify(c)};return f(a)===f(b)};

let longest=0;
for(let i=0;i<2000;i++){const d=made();d.seen['x-told']=1;d.last='l3';const s=SN.code.make(d),q=SN.code.read(s);
  ok(/^[1-9A-HJ-NP-Za-km-z]+$/.test(s),'signs that get lost on the way: '+s);ok(q.d&&same(d,q.d),'not the same after the way: '+JSON.stringify(d)+' '+JSON.stringify(q.d||q));ok(!q.d||!q.d.seen['x-told'],'what was said about this phone goes along');
  if(i<300){const cut=s.replace(/(.{17})/g,'$1\n');ok(SN.code.read('  Вот код: \n'+s+' (вставь его)').d,'words round the code');ok(SN.code.read(cut).d,'line breaks in the code');
    const at=n(s.length),wrong=s.slice(0,at)+(s[at]==='7'?'8':'7')+s.slice(at+1);ok(!SN.code.read(wrong).d,'a wrong letter is not seen');ok(!SN.code.read(s.slice(0,-1-n(4))).d,'a lost end is not seen');ok(!SN.code.read(s.slice(1)).d,'a lost beginning is not seen')}}
for(const[t,why]of[['','empty'],['  \n ','empty'],[null,'empty'],['Привет! Как дела?','bad'],['1111111111111','bad'],['z'.repeat(2999),'bad'],['<b>'.repeat(9000),'bad']])ok(SN.code.read(t).why===why,`${JSON.stringify(t).slice(0,30)} gives ${JSON.stringify(SN.code.read(t))}, not ${why}`);
/* a code of the earlier game (made by it, an empty save) and one of a later format */
ok(SN.code.read('2K7KsPuZwww3Ukam').why==='old','a code of the earlier game: '+JSON.stringify(SN.code.read('2K7KsPuZwww3Ukam')));
ok(SN.code.read('4nNp5D6oASed').why==='new','a code of a later game: '+JSON.stringify(SN.code.read('4nNp5D6oASed')));

/* codes made by the releases 1 to 4: five of each, read for ever, letter for letter */
for(const c of require('./codes.json')){const q=SN.code.read(c.code);ok(q.d&&same(q.d,c.save),`a code of release ${c.release} gives ${JSON.stringify(q)}`)}

/* the whole game, everything seen and bought */
const full=SN.save.fresh();LV.forEach((id,i)=>{full.lv[id]={t:140+n(1600)/10,star:R()<.85?1:0,n:1+n(3)};full.seen[i<3?['open','mid2','mid3'][i]:'s'+(i+1)]=1});for(const k of UP)full.up[k]=1+n(3);full.coins=1234;full.ded='Для проверки';for(let i=1;i<12;i++)full.seen['h'+i]=1;for(const h of SN.houses.list)full.seen['gift-'+h.id]=1;full.seen.fin=1;
longest=SN.code.make(full).length;ok(longest<190,'the code of a finished game has '+longest+' letters');
const three=SN.save.fresh();Object.assign(three,{coins:412,lv:{l1:{t:71.4,star:1,n:2},l2:{t:221.9,star:1,n:3},l3:{t:362.2,star:0,n:1}}});const short=SN.code.make(three).length;

/* a game comes in, the one before it is kept once */
{const o={},b={getItem:k=>k in o?o[k]:null,setItem(k,v){o[k]=String(v)},removeItem(k){delete o[k]}};SN.save.load(b);SN.save.d.coins=5;SN.save.d.lang='en';SN.save.write();
  const got=SN.code.read(SN.code.make(full)).d;ok(SN.save.bring(got)&&SN.save.d.coins===1234&&SN.save.d.lang==='en'&&SN.save.d.ded==='Для проверки'&&SN.save.kept(),'bringing a game');SN.save.load(b);ok(Object.keys(SN.save.d.lv).length===50,'it is not there after a reload');ok(SN.save.undo()&&SN.save.d.coins===5&&!Object.keys(SN.save.d.lv).length,'the way back')}

if(bad.length){console.error('code: FAILED\n  '+bad.join('\n  '));process.exit(1)}
console.log(`code: ok, 2000 saves there and back; three levels ${short} letters, a finished game ${longest}`);
