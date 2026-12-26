/* The test player: plays days like a sensible, unhurried person and compares the times with par.
     node tests/bot.js                      every day, 6 runs, with the clock; then without
     node tests/bot.js d5 --think .8 --runs 20 --tools 6 --relaxed --v
     node tests/bot.js --all [--write]      the whole table of docs/BASELINE.md: 1.2 s, .8 s, 2 s, no clock, endless
   think = seconds between two decisions. It plans at most three things ahead, taps reflex moments a
   little later than it sees them, and misses some; it asks helpers now and then, and needs a while to
   notice that a palm has eyes. tools = levels bought so far (default: DESIGN 12's for the chapter).
   Fails when a day does not finish, or left rises without a reason.
   Also a module: require('./bot.js').play(SN,spec,opts) -> numbers.
   Columns: time median (best-worst), par, star %, walk / wait / work as shares of the day,
   lull = the longest moment with nothing at all to do, needs = most people wanting something at once. */
'use strict';
const DT=.05, ORDER=['shoes','wash','mop','arms','cook','beans'], LEVELS=[0,0,3,5,6,9,11];
const tools=n=>{const t={};for(const k of ORDER)t[k]=0;for(let i=0;i<n;i++)t[ORDER[i%6]]++;return t};
/* how small games usually end */
const skill={seek:(R,o)=>{const n=o.n||4,f=R()<.6?n:n-1;return{score:f/n,found:f,n}},flip:R=>({score:R()<.45?1:2/3}),lullaby:R=>({score:.55+R()*.4}),photo:R=>({score:R()})};

/* the same player one step at a time, so that it can also sit at the real page (tests/soak.py): o.S = a day already
   begun, o.hands=false = the page shows the small games itself. tick() is one DT of thought and of the world */
function player(SN,spec,o={}){const G=SN.sim,T=SN.tune,think=o.think||1.2,seed=o.seed==null?1:o.seed,R=SN.rng('bot'+seed);let S=null;
  const r={id:spec.id,walk:0,wait:0,work:0,thinks:0,rises:0,refused:0,lull:0,needs:0},
    offs=[SN.on('refuse',d=>{if(d.S===S)r.refused++}),SN.on('mini',d=>{if(d.S===S&&o.hands!==false)d.done(skill[d.id]?skill[d.id](R,d.opts||{}):{score:.6})})];
  S=o.S||G.begin(spec,{seed,relaxed:!!o.relaxed,tools:tools(o.tools==null?LEVELS[spec.ch]||0:o.tools),home:o.home||{}});
  const touch=th=>{const h=G.hit(S,th),n=S.q.length;const t=G.tap(S,h.x,h.y,14);return t===th||S.q.length>n};
  /* somebody has raised a hand; a plant blinks */
  let palm=null;const people=()=>{
    if(S.m.helpers&&S.phase==='day'){const p=S.npc.find(p=>p.offer&&p.bubble==='hand'&&S.m.helpers.l.some(h=>h.p===p&&h.state==='ready'));if(p&&R()<.7&&touch(p))return.5}
    if(S.m.disguise&&S.m.disguise.state==='here'){if(palm==null)palm=S.now+3+R()*13;if(S.now>palm&&!S.q.includes(S.m.disguise.npc)&&S.q.length<3){palm=S.now+4;return touch(S.m.disguise.npc)?1:0}}
    return 0};
  const near=l=>{const a=S.q[S.q.length-1]||S.n;return l.length?l.reduce((x,y)=>Math.hypot(y.x-a.x,y.y-a.y)<Math.hypot(x.x-a.x,x.y-a.y)?y:x):null};
  const quiet=th=>{if(!S.m.quiet||S.m.hour)return true;const d=th.type==='item'?(SN.itemKinds[th.k]||{}).noise||3:th.k==='dish'||th.k==='sink'?12:4;return S.noise+d*T.b.quiet.k<76||S.noise<20};
  const decide=()=>{const p=people();if(p)return p;const h=G.hint(S);if(!h||!quiet(h))return false;
    /* one tap on an outline, or on a thirsty man, is the whole errand */
    if(S.phase==='day'&&!S.n.carry&&S.m.cosy&&h===S.m.cosy.box){const l=S.m.cosy.slots.filter(s=>s.state==='empty'&&S.m.cosy.stock.includes(s.id)&&!S.q.includes(s)),t=near(l);if(t&&touch(t))return true}
    if(S.phase==='day'&&!S.n.carry&&S.m.tea&&h.k==='kettle'){const t=near(S.npc.filter(p=>p.need==='tea'&&!S.q.includes(p)));if(t&&touch(t))return true}
    if(!G.queue(S,h))return 0;
    /* a finger that is down already often slides on to the next mess in the same room */
    if(h.type==='item'&&S.phase==='day'&&R()<.6){const l=S.items.filter(i=>i!==h&&!i.free&&i.room===h.room&&!S.q.includes(i)&&Math.hypot(i.x-h.x,i.y-h.y)<80),t=near(l),n=t&&(SN.itemKinds[t.k]||{}).take,m=(SN.itemKinds[h.k]||{}).take;if(t&&n===m)G.swipe(S,t.x,t.y-6)}
    return 1};
  let idea=think,seen=new Map(),left=S.left,extra=S.extra,still=0;
  let t=0;
  const tick=()=>{
    /* moments that need a quick thumb: noticed after .6 to 1.6 s, one in twelve not at all */
    for(const p of[...S.npc,...S.pops,...Object.values(S.st)])if(p.instant){if(!seen.has(p))seen.set(p,R()<1/12&&!o.sharp?1e9:t+.6+R());else if(t>=seen.get(p)){const h=G.hit(S,p);G.tap(S,h.x,h.y,14);seen.delete(p)}}else seen.delete(p);
    if((idea-=DT)<=0&&S.q.length<3){const k=decide();if(k)idea=think*(.8+R()*.4)*(k===.5?.5:1)}   // a raised hand needs no planning
    if(S.phase==='day'){const n=S.n,own=S.m.hour;if(own)r.work+=DT;else if(n.job)r.work+=DT;else if(n.mv)r.walk+=DT;else{r.wait+=DT;if(!S.q.length&&G.hint(S))r.thinks+=DT}
      still=G.actionable(S)||!S.left?0:still+DT;r.lull=Math.max(r.lull,still);let w=0;for(const p of S.npc)if(p.need&&p.need!=='bed')w++;r.needs=Math.max(r.needs,w)}
    G.step(S,DT);
    if(S.phase==='day'){if(S.left-S.extra>left-extra)r.rises++;left=S.left;extra=S.extra}
    t+=DT};
  const done=()=>{
  for(const f of offs)f();const e=G.result(S),d=S.t||1;
  return Object.assign(r,{over:S.phase==='over',time:S.t,all:S.now,star:e.star||e.moon,heart:e.heart,coins:e.coins,bonus:e.bonus,chain:S.chain.best,shines:S.stats.shine||0,total:S.total,fainted:!!S.fainted,walk:r.walk/d,wait:r.wait/d,work:r.work/d,thinks:r.thinks/d,left:S.left,stats:S.stats,stuck:S.phase==='over'?null:{phase:S.phase,carry:S.n.carry,q:S.q.map(t=>t.id),items:S.items.length}})};
  return{S,tick,done,get t(){return t}}}
function play(SN,spec,o={}){const p=player(SN,spec,o);while(p.t<(o.max||1500)&&p.S.phase!=='over')p.tick();return p.done()}
if(typeof module!=='undefined')module.exports={play,player,tools,LEVELS};

if(typeof require==='function'&&require.main===module){
  const SN=require('./load.js')(),a=process.argv.slice(2),opt=(k,d)=>{const i=a.indexOf('--'+k);return i<0?d:a[i+1]},has=k=>a.includes('--'+k);
  const ids=a.filter((v,i)=>/^[de]\d/.test(v)&&!/^--/.test(a[i-1]||'')),runs=+opt('runs',6),think=+opt('think',1.2),lv=opt('tools',null),out=[];
  const days=SN.days.filter(d=>!ids.length||ids.includes(d.id)),mid=l=>l.slice().sort((x,y)=>x-y)[l.length>>1],pc=v=>Math.round(v*100)+'%';
  const missing=ids.filter(i=>!SN.day.get(i));if(missing.length){console.error('no such day: '+missing);process.exit(1)}
  const bad=[],soft=[],say=s=>{console.log(s);out.push(s)};
  const cols=['day','time','from-to','par','off','star','heart','walk','wait','work','chain','shines','jobs','coins','all coins','lull','needs'];
  /* one table; returns what the summary needs */
  const table=(list,o)=>{const rows=[],sum={coins:0,star:0,heart:0,n:0,chain:[],off:0,walk:[],wait:[]};
    for(const d of list){const l=[];for(let i=1;i<=(o.runs||runs);i++)l.push(play(SN,d,{think:o.think,seed:i,relaxed:o.relaxed,tools:lv==null?null:+lv}));
      for(const[i,r]of l.entries()){if(!r.over)bad.push(`${d.id} seed ${i+1}${o.relaxed?' no clock':''}: not finished ${JSON.stringify(r.stuck)}`);if(r.rises)bad.push(`${d.id} seed ${i+1}: left rose ${r.rises} times`);if(o.slow&&r.fainted)bad.push(`${d.id} seed ${i+1}: over the limit at ${o.think} s`)}
      const m=k=>mid(l.map(r=>r[k])),t=l.map(r=>r.time),avg=k=>l.reduce((s,r)=>s+r[k],0)/l.length,off=d.star?m('time')/d.star-1:0;
      sum.n++;sum.coins+=avg('coins')+avg('bonus');sum.heart+=avg('heart');if(d.star)sum.star+=avg('star');if(!d.x.hour){sum.walk.push(m('walk'));sum.wait.push(m('wait'))}sum.chain.push(m('chain'));
      if(d.star&&Math.abs(off)>.155)sum.off++;
      rows.push([d.id,m('time').toFixed(0),Math.min(...t).toFixed(0)+'-'+Math.max(...t).toFixed(0),d.star||'',d.star?pc(off):'',pc(avg('star')),pc(avg('heart')),pc(m('walk')),pc(m('wait')),pc(m('work')),m('chain'),m('shines'),m('total'),Math.round(avg('coins')),Math.round(avg('coins')+avg('bonus')),m('lull').toFixed(1),m('needs')])}
    if(!o.brief){say('');say(`${o.title||(o.relaxed?'Without':'With')+' the clock'}, think ${o.think} s, ${o.runs||runs} runs`);say('');say('| '+cols.join(' | ')+' |');say('|'+cols.map(()=>'---').join('|')+'|');for(const r of rows)say('| '+r.join(' | ')+' |')}
    return sum};
  const line=s=>`stars ${pc(s.star/s.n)}, hearts ${pc(s.heart/s.n)}, walking ${pc(mid(s.walk))} (worst ${pc(Math.max(...s.walk))}), waiting ${pc(mid(s.wait))} (worst ${pc(Math.max(...s.wait))}), longest chain ${mid(s.chain)}, coins ${Math.round(s.coins)}, off par by more than 15%: ${s.off} of ${s.n}`;
  if(has('all')){
    say('# Test player, version 2');say('');say('`node tests/bot.js --all`. Tools as DESIGN 12 expects them for each chapter; nothing for the room bought.');
    const A=table(days,{think:1.2});say('');say('Sum: '+line(A));
    const f=table(days,{think:.8,brief:1}),s=table(days,{think:2,brief:1,slow:1}),g=table(days,{think:1.2,relaxed:1,brief:1}),z=table(days,{think:1.7,brief:1});
    say('');say(`At .8 s: ${line(f)}`);say('');say(`At 1.7 s (a relaxed adult): ${line(z)}`);say('');say(`At 2 s: ${line(s)}; every day before its limit: ${bad.some(b=>/limit/.test(b))?'NO':'yes'}`);say('');say(`Without the clock: ${line(g)}`);
    let e=[];for(const p of['mansion','yacht','villa','train','granny'])for(let n=1;n<=30;n++){const d=SN.day.endless(p,n,SN.rng(p+n)),r=play(SN,d,{seed:n});if(!r.over)bad.push(`endless ${p} ${n} (${JSON.stringify(d.x)}): not finished ${JSON.stringify(r.stuck)}`);if(r.rises)bad.push(`endless ${p} ${n}: left rose`);e.push([p,r.time,r.star])}
    say('');say('Endless, 30 days in each place: '+['mansion','yacht','villa','train','granny'].map(p=>{const l=e.filter(q=>q[0]===p);return`${p} ${mid(l.map(q=>q[1])).toFixed(0)} s, stars ${pc(l.reduce((s,q)=>s+q[2],0)/l.length)}`}).join('; ')+'. '+(bad.some(b=>/^endless/.test(b))?'NOT ALL FINISHED':'All finished.'));
    if(has('write')){const fs=require('fs'),f=require('path').join(__dirname,'../docs/BASELINE.md'),old=fs.readFileSync(f,'utf8').split('\n# Test player, version 2')[0].trimEnd();fs.writeFileSync(f,old+'\n\n'+out.join('\n').trim()+'\n')}}
  else{if(!has('relaxed')){const s=table(days,{think});console.log(line(s))}
    if(has('relaxed')||!ids.length)console.log('no clock: '+line(table(days,{think,relaxed:1,brief:!has('relaxed'),runs:has('relaxed')?runs:2})))}
  if(SN.errors.length)bad.push(...SN.errors);
  if(bad.length){console.error('bot: FAILED\n  '+bad.slice(0,20).join('\n  '));process.exit(1)}
  console.log('bot: ok')}
