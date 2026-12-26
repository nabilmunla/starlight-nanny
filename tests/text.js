/* Words: both languages complete, clean, short enough, never the same joke twice.
     node tests/text.js            the checks
     node tests/text.js --read ru  everything in story order, for reading aloud (ru or en)
   Buttons (18 characters): keys listed in SN.words.buttons, if js/text/ui.js fills it, and ui.btn.* */
'use strict';
const fs=require('fs'),path=require('path'),load=require('./load.js'),SN=load(),D=SN.dict,W=SN.words,bad=[];
const no=(k,why)=>bad.push(k+': '+why),len=s=>[...s].length;
/* rows of a key as [who|null,ru,en,face] */
const rows=k=>{const v=D[k],a=Array.isArray(v[0])?v:[v];return a.map(l=>l.length>2?l:[null,l[0],l[1]])};
const need=(k,why)=>{if(!SN.has(k)){no(k,'missing, '+why);return false}return true};
const DAYS=[];for(let i=1;i<=40;i++){DAYS.push('d'+i);if(i===8||i===20)DAYS.push('d'+i+'h')}

if(process.argv[2]==='--read'){
  const L=process.argv[3]==='en'?2:1,out=[],say=(k,t)=>{if(SN.has(k))for(const r of rows(k))out.push((t||'')+(r[0]?'<'+r[0]+'> ':'')+r[L])},all=p=>Object.keys(D).filter(k=>k.startsWith(p));
  const when={s01:'<d1',s02:'d3',s03:'d6',s04:'d10',s05:'<d11',s06:'<d14',s07:'d16',s08:'d17',s09:'d18',s10:'<d19',s11:'d19',s12:'d20h',s13:'d23',s14:'d24',s15:'<d25',s16:'<d26',s17:'d28',s18:'~d29',
    s19:'<d30',s20:'d31',s21:'d33',s22:'d34',s23:'d35',s24:'d36',s25:'<d37',s26:'d39',s27:'d40'};
  const scenes=t=>{for(const s in when)if(when[s]===t){out.push('  ['+s+']');for(let p=1;p<=W.panels[s];p++){if(W.silent.includes(s+'.'+p))out.push('    '+p+' ...');say('scene.'+s+'.'+p,'    '+p+' ')}}};
  for(const d of DAYS){const n=d.slice(1);scenes('<'+d);out.push('','== '+d+' '+SN.dict['day.'+d+'.title'][L-1]);say('day.'+d+'.open','  ');say('day.'+d+'.new','  new: ');say('day.'+d+'.heart','  heart: ');
    scenes('~'+d);say('news.'+d,'  NEWS ');say('elbow.'+n,'       ');say('tea.'+d,'  ');if(W.complaint[d])say('complaint.'+W.complaint[d],'  ');scenes(d)}
  for(const p of['credits.','mem.','chapter.','disguise.','find.','gossip.','faint.','photo.','news.bad','news.tue','elbow.tue','tea.tue','complaint.10','day.endless','mini.','shop.','kerchief.','gift.','mod.','say.','help.','bark.']){out.push('','=== '+p);for(const k of all(p))say(k,p==='bark.'?k.slice(5)+': ':'  ')}
  console.log(out.join('\n'));process.exit(0);
}

/* ---------- 1. every line, both languages ---------- */
const MAX=[[/^bark\./,38],[/^say\./,38],[/^disguise\..*\.line$/,38],[/^day\..*\.title$/,30],[/^day\..*\.new$/,30],[/^day\..*\.heart$/,34],[/^day\..*\.open$/,92],[/^(name|chapter\..*\.(title|when)|kerchief|mod)\b/,28],
  [/^(shop|find)\..*\.name$/,30],[/^shop\..*\.line$/,80],[/^find\..*\.line$/,104],[/^news\./,76],[/^elbow\./,84],[/^tea\./,56],[/^complaint\./,104],[/^help\./,124],[/^(scene|mem)\./,112],[/^photo\./,84],[/^mini\./,64],[/^gossip\./,84],[/^credits\./,72]];
const buttons=new Set(W.buttons||[]);
let lines=0;
for(const k in D){
  const v=D[k];if(!Array.isArray(v)||!v.length){no(k,'not a list');continue}
  const cap=buttons.has(k)||k.startsWith('ui.btn.')?18:(MAX.find(m=>m[0].test(k))||[0,0])[1];
  for(const r of rows(k)){lines++;
    if(r.length>4||typeof r[1]!=='string'||typeof r[2]!=='string'||!r[1].trim()||!r[2].trim()){no(k,'needs [ru,en]');continue}
    const ru=r[1].replace(/\{\w+\}/g,''),en=r[2].replace(/\{\w+\}/g,'');
    if(/[A-Za-z]/.test(ru.replace(/ I{1,3}(?=»)/g,'')))no(k,'Latin letters in Russian: '+ru);
    if(/[А-Яа-яЁё№«»]/.test(en))no(k,'Cyrillic or Russian signs in English: '+en);
    if(cap&&len(r[1])>cap)no(k,`${len(r[1])} > ${cap}: ${r[1]}`);
    if(cap&&len(r[2])>cap)no(k,`${len(r[2])} > ${cap}: ${r[2]}`);
    for(const s of[r[1],r[2]])if(/ {2}|^ | $|\.\.\.|["'`]/.test(s))no(k,'spaces, three dots or straight quotes: '+s);
    if(/[“”‘’]/.test(ru))no(k,'English quotes in Russian');
    if((ru.match(/«/g)||[]).length!==(ru.match(/»/g)||[]).length)no(k,'ёлочки do not close');
    if(/—/.test(en))no(k,'a long dash in English: '+en);
    if(r[0]&&!SN.has('name.'+r[0]))no(k,'nobody is called '+r[0]);
  }}

/* ---------- 2. nothing said twice (Oscar repeats others, that is his job; so do a few planned echoes) ---------- */
const ECHO=['Ко.','Cluck.','Даша.','Dasha.','Даша','Dasha','Снято!','Cut!','Мама.','Mama.','Я на минутку.','I’ll just sit down for a minute.','Виолетта','Барон','Дерево','The tree'],seen={ru:{},en:{}};
for(const k in D){if(/^(name|ui|say|chapter)\.|\.oscar$|^complaint\.100$|\.(name|title)$/.test(k))continue;
  for(const r of rows(k))for(const[l,s]of[['ru',r[1]],['en',r[2]]]){const t=s.toLowerCase();if(ECHO.includes(s))continue;if(seen[l][t])no(k,'already said in '+seen[l][t]+': '+s);else seen[l][t]=k}}

/* ---------- 3. what the story needs ---------- */
const FACE='smile joy o flat sad cry angry sly tired love sleep wink chew'.split(' ');
for(const d of DAYS){const n=d.slice(1);
  for(const p of['title','open','new','heart'])if(d!=='d20h'||p!=='heart')need(`day.${d}.${p}`,'the day card');
  need('news.'+d,'front page');need('elbow.'+n,'front page');need('tea.'+d,'evening card');
  const o=D[`day.${d}.open`]||[];if(o.length>3)no(d,'an opening is three lines at most');
  for(const r of o)if(r.length!==4||!FACE.includes(r[3]))no(`day.${d}.open`,'a line is [who,ru,en,face]');
  if(!W.help[d])no(d,'no help list');for(const h of W.help[d]||[])need('help.'+h,d);
  if(W.complaint[d])need('complaint.'+W.complaint[d],d)}
for(const d of SN.days)if(!DAYS.includes(d.id))no(d.id,'a day the story does not know');
const used=new Set(Object.values(W.help).flat());for(const k in D)if(k.startsWith('help.')&&!used.has(k.slice(5)))no(k,'no day shows it');
{let last=0;for(const d of DAYS){const c=W.complaint[d];if(c){if(c<=last)no('complaint.'+c,'numbers must grow');last=c}}}
let talk=0;
for(const s in W.panels){let t=0;for(let p=1;p<=W.panels[s];p++){const k=`scene.${s}.${p}`,mute=W.silent.includes(s+'.'+p);
    if(mute===SN.has(k))no(k,mute?'must stay silent':'missing');
    /* a page turn, then 15 letters a second */
    t+=1.5;if(!mute&&SN.has(k))for(const r of rows(k))t+=Math.max(len(r[1]),len(r[2]))/15}
  if(t>45)no('scene.'+s,'takes '+t.toFixed(0)+' s to read');talk=Math.max(talk,t);
  for(const k in D)if(k.startsWith(`scene.${s}.`)&&+k.split('.')[2]>W.panels[s])no(k,'beyond the last panel')}
for(let m=1;m<=6;m++)for(const p of['title',1,2,3])need(`mem.m${m}.${p}`,'memory');
for(const f of W.finds.flat())for(const p of['name','line'])need(`find.${f}.${p}`,'album');
if(W.finds.flat().length!==24)no('finds','24 of them');
for(const i of'palm light figurehead sail buoy wave hatstand scarecrow snowman floorlamp'.split(' '))for(const p of['name','line'])need(`disguise.${i}.${p}`,'album');
for(let i=1;i<=10;i++)need('news.bad'+i,'bad day');
for(let i=1;i<=12;i++){need(`photo.${i}.line`,'album');need(`photo.${i}.heart`,'album')}

/* ---------- 4. barks ---------- */
const TRIG='start idle chain8 sparkle fullhands burn vaseWarn vaseBreak vaseSaved feet bored tantrum tantrumEnd helper gull swell rain dark light disguise caught photo soaked guest tea hen jam robot cosy correct quietWarn woke treeFall bedtime lastAsleep faint'.split(' ');
const who={},trig={};let barks=0;
for(const k in D){const m=/^bark\.(\w+)\.(\w+)$/.exec(k);if(!m){if(k.startsWith('bark.'))no(k,'bark.<trigger>.<who>');continue}
  if(!Array.isArray(D[k][0]))no(k,'a list of [ru,en]');if(!SN.has('name.'+m[2]))no(k,'nobody is called '+m[2]);
  if(!TRIG.includes(m[1])&&!W.extra[m[1]])no(k,'nobody knows when');
  const n=D[k].length;barks+=n;who[m[2]]=(who[m[2]]||0)+n;trig[m[1]]=(trig[m[1]]||0)+n}
for(const t of[...TRIG,...Object.keys(W.extra)])if(!trig[t])no('bark.'+t,'nobody says anything');
for(const w of'dasha gloria rex max ruby tim violetta zoya captain raisa baron'.split(' '))if((who[w]||0)<5)no(w,'fewer than 5 barks');
if(barks<170)no('barks',barks+' of 170');

/* ---------- 5. the Baroness: her Russian lines must not say "he" or "she" about herself before the finale ---------- */
/* things, not the cat: breakfast, floor, chair, vase, rope, tree */
const OTHERS=/^(опоздал|уехал|ушёл|устало|стояла|стояло|была|был|разрешил|кресло|пол)$/;
for(const k in D)for(const r of rows(k))if((/\.baron$/.test(k)&&k.startsWith('bark.'))||r[0]==='baron')
  for(const w of r[1].toLowerCase().match(/[а-яё]+/g)||[])if(/[а-яё]{2}(л|ла|ло|лся|лась)$/.test(w)&&!OTHERS.test(w))no(k,'past tense with a gender: '+w);

/* ---------- 6. keys the code asks for, reasons of the engine included ---------- */
for(const w of'full wait nothing needclothes washfirst dryerbusy needbottle needfood needstove needwater needbear'.split(' '))need('say.'+w,'a refusal');
let asked=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
for(const f of walk(path.join(load.ROOT,'js'))){if(!f.endsWith('.js')||f.includes(path.sep+'text'+path.sep))continue;
  const src=fs.readFileSync(f,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
  for(const m of src.matchAll(/(?:\bSN\.(?:t|tn|lines)\(\s*|\btext:\s*)'([\w.]+)'(?!\s*\+)/g)){if(!m[1].includes('.'))continue;asked++;if(!SN.has(m[1]))no(m[1],'asked for in '+path.relative(load.ROOT,f))}}

if(bad.length){console.error('text: FAILED\n  '+bad.join('\n  '));process.exit(1)}
console.log(`text: ok, ${Object.keys(D).length} keys, ${lines} lines, ${barks} barks for ${Object.keys(trig).length} triggers, ${asked} keys asked for by the code, longest scene ${talk.toFixed(0)} s`);
console.log('  barks: '+Object.entries(who).sort((a,b)=>b[1]-a[1]).map(e=>e.join(' ')).join(', '));
