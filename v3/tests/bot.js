/* Plays the levels without a picture and looks for anything that hangs, jumps, gets lost or is counted wrongly.
     node tests/bot.js                                   20 runs of each level at think .5 and 1.5, then 200 runs of random taps
     node tests/bot.js --think .3,.5,1 --runs 40 --level l3 [--easy] [--up shoes,mop] [--ahead 3] [--csv]     only the table
   The full run also asks for the pace: the star at think 1.2 in 60% of 40 games, nobody loses at 2.5, and in level 3 the counter falls in every half minute.
   think: seconds she stands before the bot taps again; ahead: so many things in the queue at once (1).
   As a module: {play,check,table} for the tuning. */
'use strict';
const SN=require('./load.js')(),T=SN.tune,N=SN.nav,DT=.05,arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]&&!process.argv[i+1].startsWith('--')?process.argv[i+1]:true};
const fail=(S,t)=>{throw Error(`${S.id} seed ${S.seed} t ${S.t.toFixed(2)}: ${t}`)};

/* ---------- what must always be true ---------- */
function open(S){const h=S.n.hold&&S.n.hold.k,cl=S.items.some(i=>i.k==='clothes');let n=S.items.length;for(const id in S.f)if(S.f[id].dirty)n++;if(S.baby.need)n++;if(S.leak)n++;if(h==='bag'||h==='nappy')n++;
  /* washing, drying, folding; cooking, laying, washing up */
  n+=cl||h==='clothes'?3:h==='wet'||S.f.washer.state?2:h==='dry'||S.f.dryer.state?1:0;if(S.lv.dinner)n+=3-(S.courses||0);return n}
function watch(S){S.memo={stand:0,x:S.n.x,y:S.n.y,p:S.ppl.map(p=>({x:p.x,y:p.y,z:0,stuck:0,anim:p.anim})),flips:0}}
function check(S){const m=S.memo,n=S.n;
  if(S.phase==='play'&&S.left!==open(S))fail(S,`the counter says ${S.left}, open are ${open(S)}`);
  for(const v of[n.x,n.y,n.a,n.ph,S.clock,S.score])if(!Number.isFinite(v))fail(S,'a number is broken');
  if(!N.free(n.x,n.y))fail(S,`she stands in something at ${n.x},${n.y}`);
  if(Math.hypot(n.x-m.x,n.y-m.y)>T.speed*DT*T.up.shoes*T.coffee.walk+1e-6)fail(S,'she jumps');
  m.stand=S.q.length&&!n.job&&n.x===m.x&&n.y===m.y?m.stand+DT:0;if(m.stand>T.patient.warmer+.3)fail(S,'she stands before '+JSON.stringify(S.q[0]));m.x=n.x;m.y=n.y;
  if(S.q.length>T.queue+1)fail(S,'the queue is too long');for(let i=0;i<S.q.length;i++)for(let j=0;j<i;j++)if(S.q[i].id===S.q[j].id&&S.q[i].type===S.q[j].type)fail(S,'twice in the queue: '+S.q[i].id);
  if(S.t>=30*S.curve.length)S.curve.push(S.left);
  if(S.clock<0)fail(S,'clock below 0');if(S.ppl.filter(p=>p.plan&&p.plan.k==='mess').length>1)fail(S,'two ideas at once');
  if(S.phase==='play')S.ppl.forEach((p,i)=>{const o=m.p[i],d=Math.hypot(p.x-o.x,p.y-o.y),z=p.seat?p.seat.z:0;if(!Number.isFinite(p.x+p.y+p.a+p.ph))fail(S,p.who+': a number is broken');
    if(d>(p.seat||o.seat?.62:T.walk[p.who]*DT+1e-6)||Math.abs(z-o.z)>6)fail(S,`${p.who} jumps by ${d.toFixed(2)}, height ${o.z.toFixed(0)} -> ${z.toFixed(0)}`);
    if(!p.seat&&!N.free(p.x,p.y))fail(S,p.who+' stands in something');
    if(p.seat&&!p.hop&&!p.dust&&p.on&&S.f[p.on].dirty)fail(S,p.who+' sits on the dirty '+p.on);
    if(S.items.some(q=>!N.free(q.x,q.y)))fail(S,'a mess lies in the furniture');
    o.stuck=p.path.length&&d<1e-9&&!p.hop&&!p.dust?o.stuck+DT:0;if(o.stuck>1)fail(S,p.who+' is stuck');if(p.anim!==o.anim)m.flips++;o.x=p.x;o.y=p.y;o.z=z;o.seat=p.seat;o.anim=p.anim});
  if(S.phase==='won'){if(open(S))fail(S,'won with '+open(S)+' open');if(S.picked!==S.washed)fail(S,`${S.picked} clothes picked, ${S.washed} came home`)}}
/* the books of the test, apart from those of the game */
SN.on('pick',d=>{const S=d.S;if(d.k==='clothes'){S.load=d.n;S.picked=(S.picked||0)+1}if(d.k==='dry')S.back=1});
SN.on('drop',d=>{const S=d.S;if(d.k==='dry')S.washed=(S.washed||0)+(S.load||0)});SN.on('meal',d=>{if(/^(cook|serve|end)$/.test(d.state))d.S.courses=(d.S.courses||0)+1});

function begin(id,o){const S=SN.sim.begin(id,o);S.seed=o.seed;S.picked=S.washed=0;S.curve=[];watch(S);return S}
/* a careful player: as many taps ahead as told, then thinks for a moment */
function play(id,o){const S=begin(id,Object.assign({seed:1},o)),ahead=+o.ahead||1;let w=0,taps=0;while(S.phase==='play'){SN.sim.step(S,DT);check(S);if(S.t>2500)fail(S,'does not end, '+S.left+' left, '+JSON.stringify([S.n.hold,S.q,S.meal]));
    if(S.phase!=='play')break;const busy=S.q.filter(r=>!r.auto).length+(S.n.job?1:0);if(busy<ahead&&(w+=DT)>=o.think){w=0;for(let i=busy;i<ahead;i++){const h=SN.sim.hint(S);if(!h)break;taps++;if(!SN.sim.tap(S,h).ok)fail(S,'its own hint is refused: '+JSON.stringify(h))}}}
  const r=SN.sim.result(S);r.taps=taps;r.t=S.t;r.S=S;return r}
/* a cat on the screen: a tap every .2 s on anything, then the careful player tidies up */
function cat(id,seed){const S=begin(id,{seed,easy:1}),R=SN.rng('cat'+seed),ids=Object.keys(S.f);for(let t=0;t<90&&S.phase==='play';t+=.2){for(let i=0;i<4&&S.phase==='play';i++){SN.sim.step(S,DT);check(S)}if(S.phase!=='play')break;
    const u=SN.sim.useful(S),k=R();if(k<.02)SN.sim.clear(S);else if(k<.75&&u.length)SN.sim.tap(S,u[R()*u.length|0]);else if(k<.9)SN.sim.tap(S,{type:'f',id:ids[R()*ids.length|0]});else SN.sim.tap(S,{type:'who',id:['mark','lina','theo','sonya','button','dasha'][R()*6|0]})}
  let w=0;while(S.phase==='play'){SN.sim.step(S,DT);check(S);if(S.t>1500)fail(S,'does not end after the cat, '+S.left+' left, '+JSON.stringify([S.n.hold,S.q,S.meal]));if(!S.q.length&&!S.n.job&&(w+=DT)>.4){w=0;const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}
  if(S.phase!=='won')fail(S,'lost without a clock');return S}
const mid=l=>{l=l.slice().sort((a,b)=>a-b);return l[l.length>>1]},avg=l=>l.reduce((a,b)=>a+b,0)/l.length;
function table(levels,thinks,runs,o={}){const rows=[];for(const id of levels)for(const think of thinks){const l=[];for(let s=1;s<=runs;s++)l.push(play(id,Object.assign({seed:s,think},o)));const f=k=>avg(l.map(k)),c=l.map(r=>r.clock);
    rows.push({level:id,think,runs,clock:mid(c),min:Math.min(...c),max:Math.max(...c),star:Math.round(f(r=>r.star)*100),lost:Math.round(f(r=>r.won?0:1)*100),chains:+f(r=>r.stats.chains+r.stats.all).toFixed(1),made:+f(r=>r.S.made).toFixed(1),caught:+f(r=>r.stats.caught).toFixed(1),late:+f(r=>r.stats.late).toFixed(1),
      walk:Math.round(f(r=>r.stats.walk/r.t)*100),idle:Math.round(f(r=>r.stats.idle/r.t)*100),taps:Math.round(f(r=>r.taps)),score:Math.round(f(r=>r.score)),left:[0,1,2,3,4,5].map(i=>avg(l.map(r=>r.S.curve[i]||0)).toFixed(0)).join('>'),coins:Math.round(f(r=>r.coins))})}return rows}
module.exports={SN,play,check,cat,table,begin,open};

if(require.main===module){const own=['think','runs','level'].some(k=>process.argv.includes('--'+k)),levels=arg('level')?String(arg('level')).split(','):SN.levels.order,thinks=String(arg('think','.5,1.5')).split(',').map(Number),runs=+arg('runs',20),o={easy:arg('easy')?1:0,ahead:arg('ahead',1),up:Object.fromEntries(String(arg('up','')).split(',').filter(Boolean).map(k=>[k,1]))};
  try{const rows=table(levels,thinks,runs,o),k=Object.keys(rows[0]);if(arg('csv'))console.log([k.join(),...rows.map(r=>k.map(c=>r[c]).join())].join('\n'));
      else{const f=v=>typeof v==='number'&&!Number.isInteger(v)?v.toFixed(1):String(v),all=[k,...rows.map(r=>k.map(c=>f(r[c])))],w=k.map((_,i)=>Math.max(...all.map(r=>r[i].length)));for(const r of all)console.log(r.map((v,i)=>v.padStart(w[i])).join('  '))}
    if(!own){for(const r of table(levels,[1.2,2.5],40)){if(r.think===1.2&&r.star<60)throw Error(`${r.level}: the star only in ${r.star}% of the games at think 1.2`);if(r.lost)throw Error(`${r.level}: ${r.lost}% lost at think ${r.think}`)}
      const c=rows.find(r=>r.level==='l3'&&r.think===1.5).left.split('>');for(let i=1;i<c.length;i++)if(+c[i]>=c[i-1])throw Error('the counter of level 3 stands still: '+c.join('>'));
      let flips=0,sec=0,most=0,ppl=0;const t=process.hrtime.bigint();for(let s=1;s<=200;s++){const S=cat(SN.levels.order[s%3],s);flips+=S.memo.flips;ppl+=S.t*S.ppl.length;sec+=S.t;most=Math.max(most,S.t)}
      const per=flips/ppl*60;console.log(`200 cats on the screen: all tidied up, ${(sec/200).toFixed(0)} s on average, ${most.toFixed(0)} at most; somebody of the family changes his pose ${per.toFixed(0)} times a minute`);
      /* time of one step, without the checks */
      const S=SN.sim.begin('l3',{seed:1,easy:1});let n=0,a=0,top=0;while(S.phase==='play'&&S.t<300){const b=process.hrtime.bigint();SN.sim.step(S,1/60);const d=Number(process.hrtime.bigint()-b)/1e6;n++;a+=d;top=Math.max(top,d);if(!S.q.length&&!S.n.job&&n%12===0){const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}
      console.log(`a step of level 3 takes ${(a/n).toFixed(4)} ms on average, ${top.toFixed(1)} at most`);if(a/n>.3)throw Error('the steps are too slow')}
    if(SN.errors.length)throw Error(SN.errors.join('\n'));console.log('bot: ok')
  }catch(e){console.error('bot: FAILED\n  '+(e.stack||e));process.exit(1)}}
