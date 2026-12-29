/* The words and the dedication, in Node: node v3/tests/text.js
   Both languages complete; DESIGN 11 is in text.js letter for letter; no Latin in Russian, no Cyrillic in English; the same {blanks} in both;
   nothing too long for its place; every key the interface asks for exists; the save of version 2 is read and never written. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),load=require('./load.js');load();load.all(5);const SN=globalThis.SN;
const bad=[],ok=(c,t)=>{if(!c)bad.push(t)},read=f=>fs.readFileSync(path.join(load.ROOT,f),'utf8');
const dict=SN.dict,keys=Object.keys(dict);

/* DESIGN 11, as it is: the block of the first three levels, 11.2, and the block of every later house that is out (houses/<id>/words.js) */
const design=fs.readFileSync(path.join(load.ROOT,'..','docs','v3','DESIGN.md'),'utf8'),want={};
for(const head of['## 11. Words','### 11.2 ',...SN.houses.list.filter(h=>h.out&&h.n>1).map(h=>`### 11.${h.n+1} `)])vm.runInNewContext(design.slice(design.indexOf(head)).match(/```js\n([\s\S]*?)```/)[1],{SN:{text:o=>Object.assign(want,o)}});
for(const k in want){ok(k in dict,'missing: '+k);if(k in dict)for(const i of[0,1])ok(dict[k][i]===want[k][i],`${k} differs from DESIGN 11: ${dict[k][i]}`)}
const EXTRA=['h1.blue','say.cook','say.warm','say.dress','say.iron','ui.done','ded.note','news.1','news.star','ui.paste','move.now','news.house','way.1','way.2','way.back','way.lost'];
for(const why of'hands hands.wash hands.meal hands.bottle clothes run bottle food coffee cook warm dress iron dark log kibble kettle tea bauble case juice juicer gate cabbage mark arms'.split(' '))ok('say.'+why in dict,'no words for the refusal '+why);
for(const k of keys)ok(k in want||EXTRA.includes(k),'not in DESIGN 11 and not listed here: '+k);

/* both languages, the right letters, the same blanks */
const OTHER={'ui.lang':1};                 // names the other language, in the other language
const blanks=s=>(s.match(/\{\w+\}/g)||[]).sort().join();
for(const k of keys){const v=dict[k];
  ok(Array.isArray(v)&&v.length===2&&v.every(s=>typeof s==='string'&&s.trim()===s&&s.length),'not a pair of words: '+k);
  const[ru,en]=v,bare=s=>s.replace(/\{\w+\}/g,'');
  if(!OTHER[k]){ok(!/[A-Za-z]/.test(bare(ru)),`Latin letters in Russian: ${k}: ${ru}`);ok(!/[\u0400-\u04FF]/.test(en),`Cyrillic in English: ${k}: ${en}`)}
  ok(blanks(ru)===blanks(en),'different blanks: '+k);for(const s of v)ok(!/[<>]/.test(s),'signs of HTML: '+k);
  ok(!/  | -- |\.\.\./.test(ru+en),'typing slip: '+k)}

/* lengths: the longest that fits its place */
const LIMIT=[[/^hud\.(chaos|order)$/,7],[/^hud\./,11],[/^ui\.(play|next|again|skip|menu|resume|levels|shop|settings|back|home|sounds|music|easy|old)$/,18],
  [/^ui\.(restart|move|move\.have|copy|copied|bring|undo|paste|pack|gift)$/,24],[/^fx\./,28],[/^say\./,40],[/^h\d+$/,90],[/^h-/,67],[/^h2\./,24],[/^place\./,22],[/^(open\.|mid\d|end\.|s\d+$|c\d|o\d|soon)/,120],[/^l\d+\.title$/,22],[/^l\d+\.sub$/,44],
  [/^news\./,44],[/^way\./,72],[/^move\./,100],[/^(wear|band)\./,24],[/^shop\.\w+\.\d$/,40],
  [/^res\./,32],[/^over\./,60],[/^shop\.\w+$/,20],[/^shop\.\w+\.line$/,36],[/^ded\.note$/,44],[/^ded\./,30]];
for(const k of keys)for(const[re,n]of LIMIT)if(re.test(k)){for(const s of dict[k])ok(s.length<=n,`too long (${s.length} of ${n}): ${k}: ${s}`);break}

/* every key the interface names */
for(const f of['js/ui/hud.js','js/ui/screens.js','js/ui/map.js','js/main.js']){const s=read(f);
  for(const m of s.matchAll(/(?:\bT|SN\.t)\('([\w.-]+)'(\+)?/g))if(!m[2]&&!m[1].endsWith('.'))ok(m[1] in dict,`${f} asks for a missing key ${m[1]}`)}
/* every hint has something that shows it: named in hud.js, or its kind is a call, a leak, a wish or a runner of the rules */
{const hud=read('js/ui/hud.js');for(let i=1;i<=11;i++)ok('h'+i in dict,'no hint h'+i);
  for(const k of keys)if(/^h(\d+|-.+)$/.test(k)&&k!=='h1.blue')ok(new RegExp(`'${k}'|\\b${k}:`).test(hud)||k.slice(2)in SN.tune.calls||k.slice(2)in SN.tune.leaks||k.slice(2)in SN.tune.wishes||k.slice(2)in SN.tune.runners,'hint '+k+' has no trigger')}
for(const id of SN.levels.order)for(const k of[id+'.title',id+'.sub',id==='l1'?'open.1':id==='l2'?'mid2.1':id==='l3'?'mid3.1':/1$/.test(id)?'o'+(1+id.slice(1)/10|0)+'.1':'s'+id.slice(1)])ok(k in dict,'missing '+k);
for(const h of SN.houses.list){for(const k of['h2.','place.'])ok(k+h.id in dict,'missing '+k+h.id);/* the last house ends with the finale */if(h.out)for(const k of h.id==='court'?['f.1','f.2','f.3']:['c'+h.n+'.1','c'+h.n+'.2'])ok(k in dict,'missing '+k);if(h.out&&h.n>1)for(const k of['.1','.2','.3'])ok('o'+h.n+k in dict,'missing o'+h.n+k)}
/* the shop: a line for every step the houses that are out can sell; the outfit */
const far=Math.max(...SN.houses.list.filter(h=>h.out).map(h=>h.to));
for(const[k,l]of Object.entries(SN.tune.shop))l.forEach(([,from],i)=>{if(from<=far)for(const q of i?['.'+(i+1)]:['','.line'])ok('shop.'+k+q in dict,'missing shop.'+k+q)});
for(const w of['apron','band'])for(const[k]of SN.tune.wear[w])ok((w==='band'?'band.':'wear.')+k in dict,'no name for the '+w+' '+k);
for(const c of['red','blue'])ok('ui.glow.'+c in dict,'glow word '+c);

/* the last words of the game: those written by hand, else the ones that lie rolled up in save.js. This test never says them: only how long they are, and a
   number made out of them. They must not lie anywhere in the open: neither whole nor a sentence of them, in no file of the game, the papers and the tests */
const store=o=>({o,wrote:0,getItem(k){return k in this.o?this.o[k]:null},setItem(k,v){this.wrote++;this.o[k]=String(v)},removeItem(k){this.wrote++;delete this.o[k]}});
const KEY='starlight-nanny-2',long='Очень длинные проверочные слова '.repeat(5),number=s=>{let h=2166136261;for(const c of Buffer.from(s))h=Math.imul(h^c,16777619)>>>0;return h};
{SN.save.load(store({[KEY]:'{"ded":"Прежние слова"}'}));const last=SN.save.last(),l=last.split('\n');ok(last.length===30&&number(last)===3191287440,'the last words are not what they were: '+last.length+' signs');ok(SN.save.d.ded==='','they have got into the save');
  ok(l.length===2&&l.every(q=>q.length<=24),'their lines do not fit');
  const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):/\.(js|py|html|css|md|sh|json|txt)$/.test(e.name)?[path.join(d,e.name)]:[]),flat=s=>s.toLowerCase().replace(/[^\p{L}]+/gu,' ');
  for(const f of[...walk(load.ROOT),...walk(path.join(load.ROOT,'..','docs'))]){const s=flat(fs.readFileSync(f,'utf8'));for(const q of l)if(s.includes(flat(q).trim()))bad.push(path.relative(load.ROOT,f)+' has the last words in the open')}
  const code=SN.code.read(SN.code.make(SN.save.d));ok(code.d&&code.d.ded==='','they travel in the code for another phone')}
/* a line of its own, written on the title: checked like every other field, kept in the save of this game only */
for(const[name,v,ded]of[['a line','Для проверки','Для проверки'],['none',undefined,''],['a number',7,''],['an object',{a:1},''],['only blanks','   ',''],['no letters','!!! 5',''],['two lines','Раз\nдва','Раз два'],['html','<b>Проба</b>','<b>Проба</b>'],['too long',long,Array.from(long.trim()).slice(0,60).join('').trim()]]){
  const b=store({[KEY]:'{"ded":"Прежние слова"}','starlight-nanny-3':JSON.stringify({v:1,ded:v})});SN.save.load(b);ok(SN.save.d.ded===ded,`own line, ${name}: ${JSON.stringify(SN.save.d.ded)}`);
  ok(SN.save.write()&&JSON.parse(b.o['starlight-nanny-3']).ded===ded,'own line, '+name+': not written as it was read');ok(b.o[KEY]==='{"ded":"Прежние слова"}','own line: the earlier save was touched');
  ok(ded?SN.save.last()===ded:SN.save.last().length===30,`own line, ${name}: not the last words`)}
/* and the page shows them as text: no way into HTML anywhere in the interface */
for(const f of['js/ui/hud.js','js/ui/screens.js','js/ui/map.js','js/main.js'])ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(read(f)),f+' builds HTML from strings');

if(bad.length){console.error('text: FAILED\n  '+bad.join('\n  '));process.exit(1)}
console.log(`text: ok, ${keys.length} texts in two languages, dedication safe`);
