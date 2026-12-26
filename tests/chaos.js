/* A child with ten fingers, then a sensible player: does every day still end, and do her hands come free?
     node tests/chaos.js [--seeds 4] [d19 | villa ...]
   All forty days and both half-days with every seed, thirty Tuesdays in each place with a quarter of them.
   The child taps, swipes, cancels and drags for a while; odd seeds tap all over the house, even ones come back
   to the same three things again and again ("did it hear me?"). In between, and at the end, whoever has something in
   her hands must be able to get rid of it, and after the last of it tests/bot.js plays the day out. Checked at every step:
   the count and the coins are whole numbers, she is somewhere, nothing but a station is in the queue twice, and every
   empty outline of the villa has exactly one thing, in the box or in somebody's hands. */
'use strict';
const SN=require('./load.js')(),bot=require('./bot.js'),G=SN.sim,a=process.argv.slice(2),si=a.indexOf('--seeds');
const seeds=si<0?4:+a[si+1],only=a.filter((v,i)=>v[0]!=='-'&&(si<0||i!==si+1)),DAY=900,HANDS=120;
const list=SN.days.map(d=>[d,seeds]);for(const p of['mansion','yacht','villa','train','granny'])for(let n=1;n<=30;n++)list.push([SN.day.endless(p,n,SN.rng(p+n)),Math.max(1,seeds>>2)]);
/* once for each day and kind of trouble */
let runs=0,longest=0,held=0;
const bad={},note=(k,w)=>{const l=bad[k]=bad[k]||[];if(l.run!==runs){l.run=runs;l.push(w)}};
const chosen=list.filter(([d])=>!only.length||only.includes(d.id)||only.includes(d.place));
if(!chosen.length){console.error('chaos: no such day or place: '+only);process.exit(1)}

for(const[spec,times]of chosen)for(let seed=1;seed<=times;seed++){runs++;
  /* the thirty Tuesdays share their few seeds out among the two kinds of child */
  const no=seed+(spec.n?0:+spec.id.slice(1)),R=SN.rng(spec.id+spec.place+'/'+seed),again=no%2===0,lv=no%4,relaxed=no%3===0;let S,t=0,fav=[],fx=200,fy=300;
  const where=()=>`${spec.id}${spec.n?'':'@'+spec.place+' '+spec.mods} seed ${seed}${relaxed?' no clock':''}: ${S.t.toFixed(0)} s, ${S.phase}, left ${S.left}, queue [${S.q.map(t=>t.id)}], hands ${JSON.stringify(S.n.carry)}, hint ${(h=>h&&h.id)(G.hint(S))}`;
  const off=[SN.on('mini',d=>d.done(R()<.2?{}:{score:R(),found:Math.floor(R()*5),n:4})),SN.on('scene',d=>d.done()),SN.on('refuse',d=>{if(!SN.has('say.'+d.why))note('no words for the refusal '+d.why,where())})];SN.errors.length=0;
  S=G.begin(spec,{seed:seed*77+1,relaxed,tools:{shoes:lv,mop:lv,wash:lv,cook:lv,arms:lv,beans:lv},home:no%3===1?{lamp:1,catbed:1,books:1,garland:1,rocker:1,geran:1,cuckoo:1}:{}});
  const check=()=>{const day=S.phase==='day';
    if(!Number.isInteger(S.left)||S.left<0)note('the count is '+S.left,where());
    if(!Number.isInteger(S.coins)||S.coins<0)note('the coins are '+S.coins,where());
    if(!isFinite(S.n.x+S.n.y))note('she is nowhere',where());
    if(S.q.some((t,i)=>t.type!=='station'&&S.q.indexOf(t)!==i))note('twice in the queue',where());
    if(day&&S.m.cosy){const have=S.m.cosy.stock.slice();for(const b of[S.n,...S.npc])if(b.carry&&b.carry.cosy)have.push(...b.carry.to);
      if(have.sort().join()!==S.m.cosy.slots.filter(s=>s.state==='empty').map(s=>s.id).sort().join())note('outlines and things do not match',where())}};
  /* a finger comes down on a thing or on its bubble */
  const press=th=>{const h=G.hit(S,th);if(R()<.5)G.tap(S,h.x,h.y,14);else G.tap(S,h.bx,h.by,14)};
  const any=()=>{const l=[...S.items,...S.npc,...S.pops,...Object.values(S.st)];return l[Math.floor(R()*l.length)]};
  const child=()=>{const k=R();
    if(k<.10){if(again){if(!fav.length||R()<.06)fav=[any(),any(),any()].filter(Boolean);const th=fav[Math.floor(R()*fav.length)];if(th)press(th)}else{const th=any();if(th)press(th)}}
    else if(k<.13)G.tap(S,R()*SN.W,R()*SN.H,24);
    else if(k<.16){const x=R()*SN.W,y=R()*SN.H;G.swipe(S,x,y,fx,fy);fx=x;fy=y}
    else if(k<.175)G.unqueue(S,Math.floor(R()*S.q.length));
    else if(k<.177)G.clear(S);
    else if(k<.19)if(R()<.5)G.finger(S,R()*SN.W,R()*SN.H);else G.finger(S)};
  /* somebody sensible takes the phone: until fn, for so many seconds at most */
  const sensible=(fn,sec)=>{G.finger(S);const p=bot.player(SN,spec,{S,seed,think:1,hands:false});while(p.t<sec&&!fn()){p.tick();check()}p.done();return p.t};
  const over=()=>S.phase==='over',empty=()=>S.phase!=='day'||!S.n.carry;
  const T0=20+R()*(spec.star||120)*1.3;
  for(let part=1;part<=3&&!over();part++){
    for(;t<T0*part/3&&!over();t+=.05){child();G.step(S,.05);check()}
    held=Math.max(held,sensible(empty,HANDS));if(!empty()){note('HER HANDS NEVER COME FREE',where());break}}
  sensible(over,DAY);if(!over())note('NEVER ENDS',where());
  for(const f of off)f();longest=Math.max(longest,S.now);
  for(const e of new Set(SN.errors))note('error '+e,where())}

const say=`${runs} days, the longest ${longest.toFixed(0)} s, hands free after ${held.toFixed(0)} s at most`;
if(Object.keys(bad).length){console.error('chaos: FAILED, '+say);for(const k in bad)console.error(`  ${k} (${bad[k].length})\n    `+bad[k].slice(0,4).join('\n    '));process.exit(1)}
console.log('chaos: ok, '+say);
