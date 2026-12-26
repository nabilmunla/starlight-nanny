/* Saves: the rows of docs/CORPUS.md, the table in DESIGN 12, 200 damaged saves, full disks, the code for another phone. */
'use strict';
const assert=require('assert'),SN=require('./load.js')(),V=SN.save;
const MAIN='starlight-nanny-2',COPY='starlight-nanny-2b',OLD='starlight-nanny';
const disk=(o={})=>{const m={...o};return{m,writes:[],getItem(k){return k in m?m[k]:null},setItem(k,v){this.writes.push(k);m[k]=String(v)}}};
let n=0;const test=(name,fn)=>{try{fn();n++}catch(e){console.error('save: FAILED at "'+name+'"\n'+e.stack);process.exit(1)}};
const T0={shoes:0,mop:0,wash:0,cook:0,arms:0,beans:0},T3={shoes:3,mop:3,wash:3,cook:3,arms:3,beans:3};
/* what the rest of the game relies on; true for whatever came in */
function sane(d){
  const f=V.fresh();assert.deepEqual(Object.keys(d).sort(),Object.keys(f).sort());assert.equal(d.v,2);
  assert(Number.isInteger(d.done)&&d.done>=0&&d.done<=40);assert(Number.isInteger(d.coins)&&d.coins>=0);
  assert.deepEqual(Object.keys(d.tools),Object.keys(T0));for(const k in d.tools)assert([0,1,2,3].includes(d.tools[k]));
  for(const k in d.days){const x=d.days[k];assert.deepEqual(Object.keys(x),['s','m','h','t','n']);for(const j in x)assert(Number.isFinite(x[j])&&x[j]>=0)}
  for(const k of['half','home','kerchiefs','finds','tricks','mem'])for(const j in d[k])assert.equal(d[k][j],1);
  assert(d.kerchief==='dots'||d.kerchiefs[d.kerchief]===1);assert(Array.isArray(d.papers)&&d.papers.every(p=>typeof p==='string'));
  assert([null,true,false].includes(d.relaxed));assert([null,'ru','en'].includes(d.lang));for(const k of['music','fx'])assert(d[k]>=0&&d[k]<=1);
  assert(typeof d.ded==='string'&&Array.from(d.ded).length<=60);for(const k of['end','frame','v1'])assert(Number.isInteger(d.flags[k]));
  assert.deepEqual(V.check(JSON.parse(JSON.stringify(d))),d,'checking twice changes nothing')}

/* ---------- the corpus ---------- */
test('empty: first launch',()=>{const s=disk(),d=V.load(s);assert.equal(V.from,'new');assert.deepEqual(d,V.fresh());assert.equal(s.writes.length,0);sane(d)});
test('version 1, day 1 done',()=>{const raw='{"lv":1,"st":{},"coins":160,"up":{"shoes":1},"snd":1,"ru":0}',s=disk({[OLD]:raw}),d=V.load(s);
  assert.equal(V.from,'v1');assert.equal(d.done,1);assert.equal(d.coins,160);assert.deepEqual(d.tools,{...T0,shoes:1});assert.equal(d.lang,'en');assert.equal(d.music,1);assert.equal(d.flags.v1,1);assert.equal(d.days.d1.s,0);assert.equal(d.days.d1.n,1);sane(d);
  assert(V.write());assert.equal(s.m[OLD],raw);assert(!s.writes.includes(OLD));V.load(s);assert.equal(V.from,'main');assert.equal(V.d.coins,160)});
test('version 1, everything done',()=>{const raw='{"lv":14,"st":{"0":1,"3":1,"11":1},"coins":900,"up":{"shoes":3,"mop":3,"wash":3,"cook":3,"arms":3,"beans":3},"snd":0,"ru":1}',s=disk({[OLD]:raw}),d=V.load(s);
  assert.equal(d.done,10);assert.deepEqual(Object.keys(d.days).filter(k=>d.days[k].s),['d1','d4','d10']);assert.equal(d.coins,900);assert.deepEqual(d.tools,T3);assert.equal(d.music,0);assert.equal(d.fx,0);assert.equal(d.lang,'ru');sane(d)});
test('broken save',()=>{for(const k of[MAIN,OLD,COPY]){const d=V.load(disk({[k]:'{oops'}));assert.equal(V.from,'new');sane(d)}});

/* ---------- the migration table ---------- */
test('days finished',()=>{for(const[a,b]of[[0,0],[1,1],[5,5],[8,8],[9,9],[10,9],[11,9],[12,10],[13,10],[99,10]])assert.equal(V.fromV1({lv:a}).done,b,'lv '+a)});
test('stars',()=>{for(let i=0;i<12;i++){const d=V.fromV1({lv:12,st:{[i]:1}});assert.deepEqual(Object.keys(d.days).filter(k=>d.days[k].s),['d'+(i<8?i+1:i<10?9:10)],'star '+i)}
  assert.deepEqual(Object.keys(V.fromV1({lv:14,st:{12:1,13:1}}).days).filter(k=>V.fromV1({lv:14,st:{12:1}}).days[k].s),[])});
test('version 1 untouched and never played',()=>{const d=V.fromV1({lv:0,st:{},coins:0,up:{},snd:1,ru:1});assert.equal(d.flags.v1,0);assert.equal(d.lang,'ru');assert.equal(V.fromV1({ru:null}).lang,null)});
test('the ways version 1 itself could be broken',()=>{for(const o of[{st:null},{up:null},{coins:'abc'},{lv:'3'},{lv:-2},{lv:1e99},{coins:-5},{up:{shoes:9}},{st:[1,1]},[],7,null,'x'])sane(V.fromV1(o));assert.equal(V.fromV1({coins:'abc'}).coins,0)});

/* ---------- storage ---------- */
test('the copy takes over',()=>{const s=disk();V.load(s);V.d.coins=50;V.write();V.d.coins=70;V.write();assert.equal(JSON.parse(s.m[COPY]).coins,50);assert.equal(JSON.parse(s.m[MAIN]).coins,70);
  s.m[MAIN]='{"v":2,"coins":7';assert.equal(V.load(s).coins,50);assert.equal(V.from,'copy');V.write();assert.equal(JSON.parse(s.m[COPY]).coins,50,'a broken text never becomes the copy');assert.equal(JSON.parse(s.m[MAIN]).coins,50)});
test('order: main, copy, version 1, new',()=>{const a={[MAIN]:'{"v":2,"coins":1}',[COPY]:'{"v":2,"coins":2}',[OLD]:'{"coins":3}'};assert.equal(V.load(disk(a)).coins,1);a[MAIN]='null';assert.equal(V.load(disk(a)).coins,2);a[COPY]='[]';assert.equal(V.load(disk(a)).coins,3);a[OLD]='';assert.equal(V.load(disk(a)).coins,0)});
test('nothing to write on',()=>{const boom=()=>{throw new Error('SecurityError')};sane(V.load({getItem:boom,setItem:boom}));assert.equal(V.write(),false);sane(V.load(undefined));
  const full=disk();V.load(full);V.d.coins=9;V.write();full.setItem=()=>{throw new Error('QuotaExceededError')};V.d.coins=10;assert.equal(V.write(),false);assert.equal(JSON.parse(full.m[MAIN]).coins,9)});

/* ---------- two tabs, one save: other() is what the second tab writes ---------- */
const other=(s,o)=>{s.m[MAIN]=JSON.stringify({...V.fresh(),...o})},main=s=>JSON.parse(s.m[MAIN]),copy=s=>JSON.parse(s.m[COPY]);
test('two tabs: an old one never writes over a newer game',()=>{const s=disk();V.load(s);V.d.done=3;assert(V.write());assert.equal(V.sync(),false,'its own text is no news');
  other(s,{done:12,coins:700});V.d.coins=9;assert.equal(V.write(),false);assert.equal(main(s).done,12);assert(!(COPY in s.m),'nor over the copy');assert.equal(V.d.done,12);assert.equal(V.d.coins,700);
  assert.equal(V.sync(),true,'what write() found is still told');assert.equal(V.sync(),false,'and told once');V.d.coins=710;assert(V.write());assert.equal(main(s).coins,710);assert.equal(copy(s).coins,700)});
test('two tabs: the other way round, and what sync() leaves alone',()=>{const s=disk();other(s,{done:12});V.load(s);assert.equal(V.sync(),false);other(s,{done:13});assert.equal(V.sync(),true);assert.equal(V.d.done,13);V.d.done=14;assert(V.write());assert.equal(main(s).done,14);
  for(const t of['{oops','null',null]){if(t==null)delete s.m[MAIN];else s.m[MAIN]=t;assert.equal(V.sync(),false);assert.equal(V.d.done,14)}assert(V.write(),'a broken or lost text is replaced');assert.equal(main(s).done,14);
  other(s,{done:2});V.load(s);assert.equal(V.sync(),false,'loading is reading')});
test('two tabs: nothing new, nothing written',()=>{const s=disk();V.load(s);V.d.done=3;V.write();V.d.done=4;V.write();s.writes.length=0;assert.equal(V.write(),true);other(s,{done:9});V.sync();assert(V.write());assert.deepEqual(s.writes,[]);assert.equal(copy(s).done,3)});
test('two tabs: a code and "undo" win on purpose, and put the newest game aside',()=>{const s=disk();V.load(s);V.d.done=3;V.write();other(s,{done:12});assert(V.bring({...V.fresh(),done:20}));assert.equal(main(s).done,20);assert.equal(V.kept().done,12);
  other(s,{done:21});assert(V.undo());assert.equal(main(s).done,12);assert.equal(V.d.done,12)});

/* ---------- fields ---------- */
test('a full save comes back whole',()=>{const o={...V.fresh(),done:23,half:{d8h:1,d20h:1},days:{d1:{s:1,m:0,h:1,t:102,n:3},d8h:{s:0,m:1,h:0,t:60,n:1},'e-mansion':{s:1,m:0,h:0,t:88,n:2}},coins:321,tools:{...T3,mop:1},home:{lamp:1,rocket:1},kerchief:'stars',kerchiefs:{stars:1},
  finds:{sock2:1},photos:{p1:1,p7:2,p9:'rex-blinked'},tricks:{palm:1},papers:['news-3','c12'],mem:{m1:1},vase:3,best:{chain:31},seen:{help_vase:1},relaxed:true,music:.5,fx:0,lang:'ru',ded:'Привет, «звёздочка» ✨',flags:{end:1,frame:2,v1:0,tip:1}};
  const s=disk();V.load(s);V.d=o;assert(V.write());assert.deepEqual(V.load(s),o);sane(o)});
test('the photographs, numbered as the game numbers them',()=>{const s=disk();V.load(s);V.d.photos[1]=2;V.d.photos[12]=1;assert(V.write());assert.deepEqual(V.load(s).photos,{1:2,12:1})});
test('one bad field spoils only itself',()=>{const d=V.check({v:2,done:7,coins:'160',tools:{shoes:'2',mop:2},days:{d3:{s:1},zzz:{s:1},d4:null},kerchief:'gold',music:'loud',ded:'а\u0000б\n'+'я'.repeat(90),papers:['ok',{},'два слова',3]});
  assert.equal(d.done,7);assert.equal(d.coins,0);assert.equal(d.tools.shoes,0);assert.equal(d.tools.mop,2);assert.deepEqual(d.days,{d3:{s:1,m:0,h:0,t:0,n:0}});assert.equal(d.kerchief,'dots');assert.equal(d.music,1);assert.equal(Array.from(d.ded).length,60);assert.deepEqual(d.papers,['ok']);sane(d)});
test('no tricks with prototypes',()=>{const d=V.check(JSON.parse('{"v":2,"home":{"__proto__":{"x":1},"constructor":1},"days":{"__proto__":{"s":1}}}'));sane(d);assert.equal({}.x,undefined);assert(!Object.hasOwn(d.home,'constructor'))});

/* damaged saves 7 and 38 of soak.py stopped the title: a kerchief called '__proto__' was found among the kerchiefs of any save */
test('names that every object has are no names',()=>{for(const w of['__proto__','constructor','toString','valueOf','hasOwnProperty']){const own=JSON.parse(`{"${w}":1,"stars":1}`),d=V.load(disk({[MAIN]:JSON.stringify({v:2,done:23,kerchief:w,papers:['d1',w],seen:{radio:w}}).replace('"done"','"kerchiefs":'+JSON.stringify(own)+',"done"')}));sane(d);
  assert.equal(d.kerchief,'dots',w);assert.deepEqual(d.kerchiefs,{stars:1});assert.deepEqual(d.papers,['d1']);assert.deepEqual(d.seen,{});
  for(const k of['half','days','home','finds','photos','tricks','mem','best','seen','flags'])for(const bad of[own,[own],w,[w]]){const q=V.check({v:2,[k]:bad});sane(q);assert(!Object.hasOwn(q[k],w),k+' '+w)}}});

/* ---------- the save as a code for another phone ---------- */
const plain=d=>{d=V.check(d);for(const k in d.days){d.days[k].t=0;d.days[k].n=1}for(const k in d.seen)if(/^x-/.test(k))delete d.seen[k];return d};
const through=(d,why)=>{const c=V.code(d);assert(/^[1-9A-HJ-NP-Za-km-z]{8,}$/.test(c),'letters and digits only: '+c);const r=V.read(c);assert(r.d,why||'reads its own code');assert.deepEqual(r.d,plain(d));sane(r.d);return c};
/* somebody who has finished day n the usual way */
const upto=(n,ded='')=>{const d=V.fresh(),W=SN.words;Object.assign(d,{done:n,coins:432,relaxed:false,lang:'ru',ded});Object.assign(d.seen,{room:1,shop:1,map:3,album:22});for(const k in d.tools)d.tools[k]=n>30?3:n/10|0;
  for(const s of SN.days){if(!/^d/.test(s.id)||s.n>n)continue;d.days[s.id]={s:s.n%6?1:0,m:0,h:s.n%5?1:0,t:90+s.n,n:2};d.papers.push(s.id);if(W.complaint[s.id])d.papers.push('c'+W.complaint[s.id]);for(const h of W.help[s.id]||[])d.seen['h-'+h]=1;for(const k in s.scene||{})if(s.scene[k])d.seen[s.scene[k]]=1;if(s.find&&s.n%7)d.finds[s.find]=1;if(s.photo)d.photos[s.photo]=2;if(/h$/.test(s.id))d.half[s.id]=1}
  Object.keys(SN.shop.home).slice(0,n/3).forEach(k=>d.home[k]=1);return d};
test('code: every length of a game, and short',()=>{for(let n=0;n<=40;n++)through(upto(n));for(const[n,l]of[[0,24],[5,38],[12,48],[40,68]]){const c=V.code(upto(n));assert(c.length<=l,`day ${n}: ${c.length} signs`)}
  assert(through(upto(40,'Для той, кто всё это читает вслух по вечерам')).length<=110);for(const t of['Привет, «звёздочка» ✨','To Nala, with love ♥','İstanbul ẞ ǅ','x'.repeat(60),'🧦'.repeat(60),'\ud800','ЁЛКА ёлка 12:30'])through({...V.fresh(),ded:t,done:3})});
test('code: a code of today is read for ever',()=>{const d=V.read('4Xt9w7YWSuXcgWx9LrqXu5yswXiU8nUsLrvpJAc').d;assert(d,'version 1 of the format has changed');assert.deepEqual(d,{...V.fresh(),done:3,coins:88,days:{d1:{s:1,m:0,h:1,t:0,n:1},d2:{s:0,m:0,h:1,t:0,n:1},d3:{s:1,m:0,h:0,t:0,n:1}},tools:{...T0,mop:1},home:{lamp:1},finds:{button:1},papers:['d1','d2','bad4'],seen:{s01:1,s02:1,room:1,map:1,'h-tap':1},best:{granny:2},relaxed:true,lang:'ru',ded:'Для Нади'})});
test('code: anything a save may hold',()=>{through({...V.fresh(),done:23,half:{d8h:1},days:{d1:{s:1,m:0,h:1},d44:{s:1},'e-mansion':{s:1,m:1}},coins:1e6,tools:{...T3,mop:1},home:{lamp:1,rocket:1},kerchief:'velvet',kerchiefs:{stars:1,velvet:1},finds:{sock2:1,moonstone:1},photos:{1:2,12:1,p7:2,p9:'rex-blinked'},tricks:{palm:1},papers:['d2','d1','c7','news-3','bad4','tue2','d8h','d20h','c100'],mem:{m1:1,m9:1},vase:3,best:{mansion:31,moon:2.5},seen:{radio:'granny',help_vase:1,'x-home':1},relaxed:true,music:.5,fx:0,lang:'en',flags:{end:1,frame:2,v1:0,tip:7}});
  const t=upto(40,'Маме');t.flags.ded=1+SN.hash('Маме')%999983;through(t);t.flags.ded=5;through(t)});
test('code: 400 odd saves',()=>{const R=SN.rng(77),pick=a=>a[R()*a.length|0],junk=()=>pick([null,1,true,0,-1,.5,1e300,2**53,2**50,'','abc','a-b_c',[],['d3','d9'],{},{d3:{s:1}},{zz:1,yy:2}]);for(let i=0;i<400;i++){const d=upto(R()*41|0,pick(['','ok','Кот']));for(let j=R()*6|0;j--;){const k=pick(Object.keys(d)),o=d[k];if(o&&typeof o==='object'&&!Array.isArray(o)&&R()<.7)o[pick([...Object.keys(o),'new-one','d7','s09'])]=junk();else if(k!=='v')d[k]=junk()}through(d,'save no '+i)}});
test('code: wrong ones are refused, never thrown',()=>{const c=V.code(upto(12));let n=0;for(let i=0;i<c.length;i++)for(const q of[c.slice(0,i)+c.slice(i+1),c.slice(0,i)+(c[i]==='7'?'8':'7')+c.slice(i+1),c.slice(0,i)+c[i+1]+c[i]+c.slice(i+2)])if(q!==c&&V.read(q).d)n++;assert.equal(n,0);
  for(const t of[null,undefined,'',' \n',[]])assert.equal(V.read(t).why,'empty');for(const t of['привет','1','2','z'.repeat(500),'z'.repeat(1e5),c+c,'<b>',{},7,'https://example.com/index.html','1'.repeat(80)])assert.equal(V.read(t).why,'bad',String(t).slice(0,40));
  const R=SN.rng(5),A='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';for(let i=0;i<3000;i++){let q='';for(let j=R()*90|0;j--;)q+=A[R()*58|0];assert(!V.read(q).d)}});
test('code: a message around it, spaces and line breaks in it',()=>{const d=upto(9),c=V.code(d);for(const t of[' '+c+'\n','Вот код: '+c+' целую',c.slice(0,20)+'\n'+c.slice(20),c.slice(0,9)+'\u200b'+c.slice(9),'«'+c+'»'])assert.deepEqual(V.read(t).d,plain(d))});
test('another game comes, the old one waits, and comes back once',()=>{const s=disk();V.load(s);assert.equal(V.kept(),null);V.d.done=3;V.d.coins=70;V.d.seen['x-home']=1;V.d.days.d1={s:1,m:0,h:0,t:99,n:2};V.write();const mine=JSON.stringify(V.check(V.d));
  assert(V.bring(V.read(V.code(upto(20))).d));assert.equal(V.d.done,20);assert.equal(V.d.seen['x-home'],1,'this phone was already told');V.load(s);assert.equal(V.d.done,20);assert.equal(V.kept().done,3);
  assert(V.undo());assert.equal(JSON.stringify(V.d),mine);assert.equal(V.kept(),null);assert.equal(V.undo(),false);V.load(s);assert.equal(JSON.stringify(V.d),mine);assert.equal(V.kept(),null)});
test('an empty game is not worth keeping; a full disk still gives the old one back',()=>{const s=disk();V.load(s);V.bring(upto(5));assert.equal(V.kept(),null);const boom=()=>{throw new Error('Quota')};V.load({getItem:()=>null,setItem:boom});V.d.done=4;V.d.coins=9;assert.equal(V.bring(upto(8)),false);assert.equal(V.d.done,8);assert(V.undo());assert.equal(V.d.coins,9);assert.equal(V.undo(),false)});

/* ---------- 200 damaged saves, always the same 200 ---------- */
test('200 damaged saves',()=>{const R=SN.rng(2026),pick=a=>a[R()*a.length|0],
  junk=()=>pick([null,undefined,true,false,-1,1e308,-0,.5,NaN,'','abc','<b>',[],[[]],{},{a:{b:1}},'9'.repeat(400),{length:3},'💥',2**53]);
  const base=()=>pick([{v:2,done:12,half:{d8h:1},days:{d1:{s:1,m:0,h:1,t:102,n:3},d2:{s:0,m:1,h:0,t:90,n:1}},coins:300,tools:{...T3},home:{lamp:1},kerchief:'stars',kerchiefs:{stars:1},finds:{sock1:1},photos:{p1:2},tricks:{},papers:['a','b'],mem:{},vase:2,best:{chain:9},seen:{x:1},relaxed:false,music:1,fx:1,lang:'en',ded:'hi',flags:{end:0,frame:0,v1:0}},
    {lv:9,st:{0:1,8:1},coins:400,up:{shoes:2,mop:1},snd:1,ru:1}]);
  const hurt=(o,d=0)=>{const k=pick(Object.keys(o));if(k==null)return;if(d<2&&o[k]&&typeof o[k]==='object'&&R()<.6)return hurt(o[k],d+1);if(R()<.25)delete o[k];else o[k]=junk()};
  for(let i=0;i<200;i++){const o=base(),key='v'in o?pick([MAIN,COPY]):OLD;for(let j=1+R()*5|0;j--;)hurt(o);let t=JSON.stringify(o);if(R()<.35){const a=R()*t.length|0;t=t.slice(0,a)+pick(['','"','}','\u0000','{','9'])+t.slice(a+(R()*6|0))}
    const s=disk({[key]:t});let d;try{d=V.load(s);sane(d);V.write();sane(V.load(s));through(V.d);assert.equal(s.m[OLD],key===OLD?t:undefined);assert(!s.writes.includes(OLD))}catch(e){e.message+='\n  save no '+i+': '+t.slice(0,600);throw e}}});
console.log('save: ok, '+n+' groups, 200 damaged saves');
