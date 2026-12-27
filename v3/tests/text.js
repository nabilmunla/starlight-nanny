/* The words and the dedication, in Node: node v3/tests/text.js
   Both languages complete; DESIGN 11 is in text.js letter for letter; no Latin in Russian, no Cyrillic in English; the same {blanks} in both;
   nothing too long for its place; every key the interface asks for exists; the save of version 2 is read and never written. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),load=require('./load.js'),SN=load();
const bad=[],ok=(c,t)=>{if(!c)bad.push(t)},read=f=>fs.readFileSync(path.join(load.ROOT,f),'utf8');
const dict=SN.dict,keys=Object.keys(dict);

/* DESIGN 11, as it is */
const design=fs.readFileSync(path.join(load.ROOT,'..','docs','v3','DESIGN.md'),'utf8');
const block=design.slice(design.indexOf('## 11. Words')).match(/```js\n([\s\S]*?)```/)[1];
let want=null;vm.runInNewContext(block,{SN:{text:o=>{want=o}}});
for(const k in want){ok(k in dict,'missing: '+k);if(k in dict)for(const i of[0,1])ok(dict[k][i]===want[k][i],`${k} differs from DESIGN 11: ${dict[k][i]}`)}
const EXTRA=['h1.blue','say.cook','say.warm','ui.done','ded.note'];
for(const why of'hands hands.wash hands.meal hands.bottle clothes run bottle food coffee cook warm'.split(' '))ok('say.'+why in dict,'no words for the refusal '+why);
for(const k of keys)ok(k in want||EXTRA.includes(k),'not in DESIGN 11 and not listed here: '+k);

/* both languages, the right letters, the same blanks */
const OTHER={'ui.lang':1};                 // names the other language, in the other language
const blanks=s=>(s.match(/\{\w+\}/g)||[]).sort().join();
for(const k of keys){const v=dict[k];
  ok(Array.isArray(v)&&v.length===2&&v.every(s=>typeof s==='string'&&s.trim()===s&&s.length),'not a pair of words: '+k);
  const[ru,en]=v,bare=s=>s.replace(/\{\w+\}/g,'');
  if(!OTHER[k]){ok(!/[A-Za-z]/.test(bare(ru)),`Latin letters in Russian: ${k}: ${ru}`);ok(!/[\u0400-\u04FF]/.test(en),`Cyrillic in English: ${k}: ${en}`)}
  ok(blanks(ru)===blanks(en),'different blanks: '+k);ok(!/  | -- |\.\.\./.test(ru+en),'typing slip: '+k)}

/* lengths: the longest that fits its place */
const LIMIT=[[/^hud\.(chaos|order)$/,7],[/^hud\./,11],[/^ui\.(play|next|again|skip|menu|resume|levels|shop|settings|back|home|sounds|music|easy|old)$/,18],
  [/^ui\.restart$/,24],[/^fx\./,28],[/^say\./,40],[/^h\d/,90],[/^(open|mid\d|end)\./,120],[/^l\d\.title$/,22],[/^l\d\.sub$/,44],
  [/^res\./,32],[/^over\./,60],[/^shop\.\w+$/,20],[/^shop\.\w+\.line$/,36],[/^ded\.note$/,44],[/^ded\./,30]];
for(const k of keys)for(const[re,n]of LIMIT)if(re.test(k)){for(const s of dict[k])ok(s.length<=n,`too long (${s.length} of ${n}): ${k}: ${s}`);break}

/* every key the interface names */
for(const f of['js/ui/hud.js','js/ui/screens.js','js/main.js']){const s=read(f);
  for(const m of s.matchAll(/(?:\bT|SN\.t)\('([\w.]+)'(\+)?/g))if(!m[2]&&!m[1].endsWith('.'))ok(m[1] in dict,`${f} asks for a missing key ${m[1]}`)}
for(let i=1;i<=11;i++){ok('h'+i in dict,'no hint h'+i);ok(read('js/ui/hud.js').includes(`offer('h${i}'`),'hint h'+i+' has no trigger')}
for(const id of SN.levels.order)for(const k of['.title','.sub'])ok(id+k in dict,'missing '+id+k);
for(const k of Object.keys(SN.tune.shop))ok('shop.'+k in dict&&'shop.'+k+'.line' in dict,'shop words for '+k);
for(const c of['red','blue'])ok('ui.glow.'+c in dict,'glow word '+c);

/* the dedication: somebody else's words. Present, absent, broken, with html in it; the earlier save stays byte for byte */
const store=o=>({o,wrote:0,getItem(k){return k in this.o?this.o[k]:null},setItem(k,v){this.wrote++;this.o[k]=String(v)},removeItem(k){this.wrote++;delete this.o[k]}});
const KEY='starlight-nanny-2',long='Очень длинные проверочные слова '.repeat(5);
for(const[name,raw,ded]of[
  ['present','{"v":2,"ded":"Проверочные слова","lang":"ru"}','Проверочные слова'],
  ['absent',null,''],['no words in it','{"v":2}',''],['broken','{"ded":"Пр',''],['not an object','"text"',''],['a number','{"ded":7}',''],['digits only','{"ded":"123 !"}',''],
  ['html in it','{"ded":"<b>Проба</b><img src=x onerror=alert(1)>"}','<b>Проба</b><img src=x onerror=alert(1)>'],
  ['too long',JSON.stringify({ded:long}),Array.from(long.trim()).slice(0,60).join('')]]){
  const b=store(raw===null?{}:{[KEY]:raw});let g=null;try{g=SN.save.gift(b)}catch(e){bad.push(name+': gift throws')}
  if(!g)continue;ok(g.ded===ded,`${name}: gift gives ${JSON.stringify(g.ded)}`);ok(b.wrote===0&&(raw===null?!(KEY in b.o):b.o[KEY]===raw),name+': the earlier save was touched')}
/* a line of its own, written on the title: checked like every other field, kept in the save of this game only */
for(const[name,v,ded]of[['a line','Для проверки','Для проверки'],['none',undefined,''],['a number',7,''],['an object',{a:1},''],['only blanks','   ',''],['no letters','!!! 5',''],['two lines','Раз\nдва','Раз два'],['html','<b>Проба</b>','<b>Проба</b>'],['too long',long,Array.from(long.trim()).slice(0,60).join('').trim()]]){
  const b=store({[KEY]:'{"ded":"Прежние слова"}','starlight-nanny-3':JSON.stringify({v:1,ded:v})});SN.save.load(b);ok(SN.save.d.ded===ded,`own line, ${name}: ${JSON.stringify(SN.save.d.ded)}`);
  ok(SN.save.write()&&JSON.parse(b.o['starlight-nanny-3']).ded===ded,'own line, '+name+': not written as it was read');ok(b.o[KEY]==='{"ded":"Прежние слова"}'&&SN.save.gift(b).ded==='Прежние слова','own line: the earlier save was touched')}
/* and the page shows them as text: no way into HTML anywhere in the interface */
for(const f of['js/ui/hud.js','js/ui/screens.js','js/main.js'])ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(read(f)),f+' builds HTML from strings');

if(bad.length){console.error('text: FAILED\n  '+bad.join('\n  '));process.exit(1)}
console.log(`text: ok, ${keys.length} texts in two languages, 11 hints, dedication safe`);
