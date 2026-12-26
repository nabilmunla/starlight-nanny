/* The test player: plays days like a sensible, unhurried person and compares the times with par.
     node tests/bot.js                      every day, 6 runs, with the clock; then without
     node tests/bot.js d5 --think .8 --runs 20 --tools 6 --relaxed --v
   think = seconds between two decisions. It plans at most three things ahead, taps reflex moments a
   little later than it sees them, and misses some. tools = levels bought so far (default: DESIGN 12's
   for the chapter). Fails when a day does not finish, or left rises without a reason.
   Also a module: require('./bot.js').play(SN,spec,opts) -> numbers.
   Columns: time median (best-worst), par, star %, walk / wait / work as shares of the day. */
'use strict';
const DT=.05, ORDER=['shoes','wash','mop','arms','cook','beans'], LEVELS=[0,0,3,5,6,9,11];
const tools=n=>{const t={};for(const k of ORDER)t[k]=0;for(let i=0;i<n;i++)t[ORDER[i%6]]++;return t};

function play(SN,spec,o={}){const G=SN.sim,think=o.think||1.2,seed=o.seed==null?1:o.seed,R=SN.rng('bot'+seed);
  const S=G.begin(spec,{seed,relaxed:!!o.relaxed,tools:tools(o.tools==null?LEVELS[spec.ch]||0:o.tools),home:o.home||{}});
  const r={id:spec.id,walk:0,wait:0,work:0,wq:0,wm:0,wl:0,rises:0,refused:0,lull:0},off=SN.on('refuse',d=>{if(d.S===S)r.refused++});
  let idea=think,seen=new Map(),left=S.left,extra=S.extra,still=0;
  for(let t=0;t<(o.max||1500)&&S.phase!=='over';t+=DT){
    /* moments that need a quick thumb: noticed after .6 to 1.6 s, one in twelve not at all */
    for(const p of[...S.npc,...S.pops,...Object.values(S.st)])if(p.instant){if(!seen.has(p))seen.set(p,R()<1/12&&!o.sharp?1e9:t+.6+R());else if(t>=seen.get(p)){const h=G.hit(S,p);G.tap(S,h.x,h.y,14);seen.delete(p)}}else seen.delete(p);
    if((idea-=DT)<=0&&S.q.length<3){const h=G.hint(S);if(h){G.queue(S,h);idea=think*(.8+R()*.4)}}
    if(S.phase==='day'){const n=S.n;if(n.job)r.work+=DT;else if(n.mv)r.walk+=DT;else{r.wait+=DT;if(S.q.length)r.wm+=DT;else if(G.hint(S))r.wq+=DT;else r.wl+=DT}
      still=G.actionable(S)||!S.left?0:still+DT;r.lull=Math.max(r.lull,still)}
    G.step(S,DT);
    if(S.phase==='day'){if(S.left-S.extra>left-extra)r.rises++;left=S.left;extra=S.extra}}
  off();const e=G.result(S),d=S.t||1;
  return Object.assign(r,{over:S.phase==='over',time:S.t,all:S.now,star:e.star||e.moon,heart:e.heart,coins:e.coins,bonus:e.bonus,chain:S.chain.best,shines:S.stats.shine||0,fainted:!!S.fainted,walk:r.walk/d,wait:r.wait/d,work:r.work/d,left:S.left,stuck:S.phase==='over'?null:{phase:S.phase,carry:S.n.carry,q:S.q.map(t=>t.id),items:S.items.length}})}
module.exports={play,tools,LEVELS};

if(require.main===module){
  const SN=require('./load.js')(),a=process.argv.slice(2),opt=(k,d)=>{const i=a.indexOf('--'+k);return i<0?d:a[i+1]},has=k=>a.includes('--'+k);
  const ids=a.filter((v,i)=>/^[de]\d/.test(v)&&!/^--/.test(a[i-1]||'')),runs=+opt('runs',6),think=+opt('think',1.2),lv=opt('tools',null);
  const days=SN.days.filter(d=>!ids.length||ids.includes(d.id)),mid=l=>l.slice().sort((x,y)=>x-y)[l.length>>1],pc=v=>Math.round(v*100)+'%';
  const missing=ids.filter(i=>!SN.day.get(i));if(missing.length){console.error('no such day: '+missing);process.exit(1)}
  let bad=[];
  const table=relaxed=>{const rows=[];
    for(const d of days){const l=[];for(let i=1;i<=runs;i++)l.push(play(SN,d,{think,seed:i,relaxed,tools:lv==null?null:+lv}));
      for(const[i,r]of l.entries()){if(!r.over)bad.push(`${d.id} seed ${i+1}${relaxed?' no clock':''}: not finished ${JSON.stringify(r.stuck)}`);if(r.rises)bad.push(`${d.id} seed ${i+1}: left rose ${r.rises} times`)}
      const m=k=>mid(l.map(r=>r[k])),t=l.map(r=>r.time),avg=k=>l.reduce((s,r)=>s+r[k],0)/l.length;
      rows.push({day:d.id,time:m('time').toFixed(0),from:Math.min(...t).toFixed(0),to:Math.max(...t).toFixed(0),par:d.star,off:pc(m('time')/d.star-1),star:pc(avg('star')),heart:pc(avg('heart')),walk:pc(m('walk')),wait:pc(m('wait')),work:pc(m('work')),wmc:[m('wm').toFixed(1),m('wq').toFixed(1),m('wl').toFixed(1)].join(' '),chain:m('chain'),shines:m('shines'),coins:m('coins'),bonus:m('bonus'),lull:m('lull').toFixed(1),faint:pc(avg('fainted'))})}
    console.log((relaxed?'Without':'With')+` the clock, think ${think} s, ${runs} runs`);console.table?console.table(rows):0};
  if(!has('relaxed'))table(false);if(has('relaxed')||!ids.length)table(true);
  if(SN.errors.length)bad.push(...SN.errors);
  if(bad.length){console.error('bot: FAILED\n  '+bad.slice(0,20).join('\n  '));process.exit(1)}
  console.log('bot: ok')}
