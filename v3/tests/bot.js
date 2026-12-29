/* Plays the levels without a picture and looks for anything that hangs, jumps, gets lost or is counted wrongly.
     node tests/bot.js                                   20 runs of each level at think .5 and 1.5, the times of DESIGN 9, 200 runs of random taps
     node tests/bot.js --think .3,.5,1 --runs 40 --level l3 [--easy] [--up shoes,mop:2] [--ahead 3] [--csv]     only the table
     node tests/bot.js --same [l4,l5]                    levels 1 to 40 give the games of golden40.json, seed for seed
     node tests/bot.js --same --bare                     the same without js/more/rules.js: an unused hook changes nothing
     node tests/bot.js --tune l4,l5                      proposes perfect and limit (of a house that is not out, too)
   The calm player of DESIGN 9: thinks 2.5 s before every tap, has bought what BOUGHT says, and gets the star in at least 80 of 100 games (relaxed
   levels: 95); at 3.5 s and with nothing bought nobody loses.
   --house penthouse: the whole check for the levels of one house, out or not.
   think: seconds she stands before the bot taps again; ahead: so many things in the queue at once (1).
   As a module: {play,check,table} for the tuning. */
'use strict';
const SN=require('./load.js').all(process.argv.includes('--bare')?4:8),T=SN.tune,N=SN.nav,DT=.05,arg=(k,d)=>{const i=process.argv.indexOf('--'+k);return i<0?d:process.argv[i+1]&&!process.argv[i+1].startsWith('--')?process.argv[i+1]:true};
const CALM=2.5,BOUGHT=id=>+id.slice(1)<11?{shoes:1,mop:1}:{shoes:1,mop:1,wash:1,coffee:1};
const fail=(S,t)=>{throw Error(`${S.id} seed ${S.seed} t ${S.t.toFixed(2)}: ${t}`)};

/* ---------- what must always be true ---------- */
function open(S){const h=S.n.hold&&S.n.hold.k,cl=S.items.some(i=>i.k==='clothes');let n=S.items.filter(i=>i.k!=='drip').length+S.calls.length+S.wishes.length+S.runs.length;for(const id in S.f)if(S.f[id].dirty)n++;for(const b of S.babies)if(b.need)n++;for(const s in S.leaks)n+=S.leaks[s];if(h==='bag'||h==='nappy'||h==='case')n++;
  /* houses 5 to 8: what follows her, each parcel and letter in her hands, a hare that has not been found, orders still open */
  n+=(S.tail||[]).length;if(h==='parcel')n+=S.n.hold.l.length-(S.n.hold.who?1:0);if(h==='letters')n+=S.n.hold.n;if(S.hunt&&!S.hunt.found)n++;if(S.aim&&S.aim.open)n++;
  /* washing, drying, folding; cooking, laying, washing up; the cake is laid and washed up after */
  n+=cl||h==='clothes'?3:h==='wet'||S.f.washer.state?2:h==='dry'||S.f.dryer.state?1:0;if(S.lv.dinner)n+=(S.lv.dinner===2?5:3)-(S.courses||0);return n}
function watch(S){S.memo={stand:0,x:S.n.x,y:S.n.y,p:S.ppl.map(p=>({x:p.x,y:p.y,z:0,stuck:0,anim:p.anim})),flips:0}}
function check(S){const m=S.memo,n=S.n;
  if(S.phase==='play'&&S.left!==open(S))fail(S,`the counter says ${S.left}, open are ${open(S)}`);
  for(const v of[n.x,n.y,n.a,n.ph,S.clock,S.score])if(!Number.isFinite(v))fail(S,'a number is broken');
  if(!N.free(n.x,n.y))fail(S,`she stands in something at ${n.x},${n.y}`);
  if(Math.hypot(n.x-m.x,n.y-m.y)>T.speed*DT*T.up.shoes.at(-1)*T.coffee.walk+1e-6)fail(S,'she jumps');
  /* at a closed gangway, and at the shed until the goat is there, she may wait */
  m.stand=S.q.length&&!n.job&&!n.wait&&!(S.n.bait&&S.q[0].id==='pen')&&n.x===m.x&&n.y===m.y?m.stand+DT:0;if(m.stand>Math.max(...Object.values(T.patient))+.3)fail(S,'she stands before '+JSON.stringify(S.q[0]));m.x=n.x;m.y=n.y;
  if(S.q.length>T.queue+1)fail(S,'the queue is too long');for(let i=0;i<S.q.length;i++)for(let j=0;j<i;j++)if(S.q[i].id===S.q[j].id&&S.q[i].type===S.q[j].type)fail(S,'twice in the queue: '+S.q[i].id);
  if(S.t>=30*S.curve.length)S.curve.push(S.left);if(S.t>=5*S.track.length)S.track.push(S.left);
  if(S.clock<0)fail(S,'clock below 0');if(S.ppl.filter(p=>p.plan&&p.plan.k==='mess').length>1)fail(S,'two ideas at once');
  if(S.phase==='play'){let l=0;for(const s in S.leaks)l+=S.leaks[s];if(l!==S.leak)fail(S,'leaks are counted wrongly');
    for(const c of S.calls){const s=c.ref.type==='f'?S.f[c.ref.id]:S.ppl.find(p=>p.who===c.ref.id);if(!s.ask||s.ring>1||!!c.sec!==s.ring>=0)fail(S,'a call without its sign: '+JSON.stringify(c))}
    for(const id in S.f)if(S.f[id].ask&&!S.calls.some(c=>c.ref.id===id)&&!S.wishes.some(w=>w.ref.id===id)&&!S.leaks[id]&&id!=='fridge'&&!(S.hunt&&S.hunt.places.includes(id)))fail(S,'a sign without a call: '+id);
    if(S.ppl.filter(p=>p.hid).length>S.calls.filter(c=>c.kind==='seek').length)fail(S,'somebody hides and nobody knows');
    for(const p of[...S.pets,...S.runs,...S.visitor?[S.visitor]:[],...S.robot?[S.robot]:[]])if(!Number.isFinite(p.x+p.y+p.a+p.ph)||!p.out&&p.x>0&&p.x<28&&!N.free(p.x,p.y))fail(S,p.who+' stands in something at '+p.x+','+p.y)}
  if(S.phase==='play')S.ppl.forEach((p,i)=>{const o=m.p[i]||(m.p[i]={x:p.x,y:p.y,z:0,stuck:0,anim:p.anim}),d=Math.hypot(p.x-o.x,p.y-o.y),z=p.seat?p.seat.z:0;if(!Number.isFinite(p.x+p.y+p.a+p.ph))fail(S,p.who+': a number is broken');
    if(d>(p.seat||o.seat?.62:p.walk*DT+1e-6)||Math.abs(z-o.z)>6)fail(S,`${p.who} jumps by ${d.toFixed(2)}, height ${o.z.toFixed(0)} -> ${z.toFixed(0)}`);
    if(!p.seat&&!N.free(p.x,p.y))fail(S,p.who+' stands in something');
    if(p.seat&&!p.hop&&!p.dust&&p.on&&S.f[p.on].dirty)fail(S,p.who+' sits on the dirty '+p.on);
    if(S.items.some(q=>!q.afloat&&!N.free(q.x,q.y)))fail(S,'a mess lies in the furniture');
    /* who is being handed something stops for it, also on the way to the table */
    o.stuck=p.path.length&&d<1e-9&&!p.hop&&!p.dust&&!(S.n.job&&S.n.job.ref.id===p.who)?o.stuck+DT:0;if(o.stuck>1)fail(S,p.who+' is stuck');if(p.anim!==o.anim)m.flips++;o.x=p.x;o.y=p.y;o.z=z;o.seat=p.seat;o.anim=p.anim});
  if(S.phase==='won'){if(open(S))fail(S,'won with '+open(S)+' open');if(S.picked!==S.washed)fail(S,`${S.picked} clothes picked, ${S.washed} came home`)}}
/* the books of the test, apart from those of the game */
SN.on('pick',d=>{const S=d.S;if(d.k==='clothes'){S.load=d.n;S.picked=(S.picked||0)+1}if(d.k==='dry')S.back=1});
SN.on('drop',d=>{const S=d.S;if(d.k==='dry')S.washed=(S.washed||0)+(S.load||0)});SN.on('meal',d=>{if(/^(cook|serve|cake|end)$/.test(d.state))d.S.courses=(d.S.courses||0)+1});

function begin(id,o){const S=SN.sim.begin(id,o);S.seed=o.seed;S.picked=S.washed=0;S.curve=[];S.track=[];watch(S);return S}
/* a careful player: as many taps ahead as told, then thinks for a moment */
function play(id,o){const S=begin(id,Object.assign({seed:1},o)),ahead=+o.ahead||1;let w=0,taps=0;while(S.phase==='play'){SN.sim.step(S,DT);check(S);if(S.t>2500)fail(S,'does not end, '+S.left+' left, '+JSON.stringify([S.n.hold,S.q,S.meal]));
    if(S.phase!=='play')break;const busy=S.q.filter(r=>!r.auto).length+(S.n.job?1:0);if(busy<ahead&&(w+=DT)>=o.think){w=0;for(let i=busy;i<ahead;i++){const h=SN.sim.hint(S);if(!h)break;taps++;if(!SN.sim.tap(S,h).ok)fail(S,'its own hint is refused: '+JSON.stringify(h))}}}
  const r=SN.sim.result(S);r.taps=taps;r.t=S.t;r.S=S;return r}
/* a cat on the screen: a tap every .2 s on anything, then the careful player tidies up */
function cat(id,seed){const S=begin(id,{seed,easy:1}),R=SN.rng('cat'+seed),ids=Object.keys(S.f);for(let t=0;t<90&&S.phase==='play';t+=.2){for(let i=0;i<4&&S.phase==='play';i++){SN.sim.step(S,DT);check(S)}if(S.phase!=='play')break;
    const u=SN.sim.useful(S),k=R();if(k<.02)SN.sim.clear(S);else if(k<.75&&u.length)SN.sim.tap(S,u[R()*u.length|0]);else if(k<.9)SN.sim.tap(S,{type:'f',id:ids[R()*ids.length|0]});else{const l=[...S.ppl.map(p=>p.who),...S.babies.map(b=>b.id),...S.lv.pets,...S.guests,'dasha','courier'];if(S.veil&&R()<.6)SN.sim.tap(S,{type:'cell',id:(R()*28|0)+','+(R()*21|0)});else SN.sim.tap(S,{type:'who',id:l[R()*l.length|0]})}}
  let w=0;while(S.phase==='play'){SN.sim.step(S,DT);check(S);if(S.t>1500)fail(S,'does not end after the cat, '+S.left+' left, '+JSON.stringify([S.n.hold,S.q,S.meal]));if(!S.q.length&&!S.n.job&&(w+=DT)>.4){w=0;const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}
  if(S.phase!=='won')fail(S,'lost without a clock');return S}
const mid=l=>{l=l.slice().sort((a,b)=>a-b);return l[l.length>>1]},avg=l=>l.reduce((a,b)=>a+b,0)/l.length;
const pct=(l,p)=>l.slice().sort((a,b)=>a-b)[Math.ceil(l.length*p)-1];
/* nine calm games of ten, a twentieth more, up to the next ten seconds, and ten more in a relaxed level; from level 11 on, more generous: nineteen of
   twenty, a sixth more, up to the next quarter minute; from level 41 on four of five who think 3.5 s get it as well (with the four things). The limit is
   twice that, up to the next half minute */
function tune(id){const L=SN.levels[id],c=[],l=[];for(let seed=1;seed<=40;seed++){const r=play(id,{seed,think:CALM,up:BOUGHT(id)});c.push(r.clock);l.push(r.S.track)}
  const still=Math.max(...l[0].map((_,i)=>{let n=0;const f=j=>avg(l.map(c=>c[j]||0));while(f(i+n+1)>f(i)-1&&f(i)>1)n++;return n*5})),late=[];
  if(L.n>40)for(let seed=1;seed<=40;seed++)late.push(play(id,{seed,think:3.5,up:BOUGHT(id)}).clock);
  const perfect=L.n>10?Math.ceil(Math.max(pct(c,.95)*1.15,late.length?pct(late,.8):0)/15)*15:Math.ceil((pct(c,.9)*1.05+(L.relax?10:0))/10)*10,slow=[];
  for(let seed=1;seed<=20;seed++)slow.push(play(id,{seed,think:3.5}).clock);
  return{level:id,middle:mid(c),nine:pct(c,.9),star:Math.round(avg(c.map(v=>v<=L.perfect?100:0))),...late.length?{long:mid(late),star35:Math.round(avg(late.map(v=>v<=L.perfect?100:0)))}:{},perfect,limit:Math.ceil(perfect*2/30)*30,now:L.perfect+'/'+L.limit,slowest:Math.max(...slow),still}}
function table(levels,thinks,runs,o={}){const rows=[];for(const id of levels)for(const think of thinks){const l=[];for(let s=1;s<=runs;s++)l.push(play(id,Object.assign({seed:s,think},o)));const f=k=>avg(l.map(k)),c=l.map(r=>r.clock);
    rows.push({level:id,think,runs,clock:mid(c),min:Math.min(...c),max:Math.max(...c),star:Math.round(f(r=>r.star)*100),lost:Math.round(f(r=>r.won?0:1)*100),chains:+f(r=>r.stats.chains+r.stats.all).toFixed(1),made:+f(r=>r.S.made).toFixed(1),caught:+f(r=>r.stats.caught).toFixed(1),late:+f(r=>r.stats.late).toFixed(1),
      walk:Math.round(f(r=>r.stats.walk/r.t)*100),idle:Math.round(f(r=>r.stats.idle/r.t)*100),taps:Math.round(f(r=>r.taps)),score:Math.round(f(r=>r.score)),left:[0,1,2,3,4,5].map(i=>avg(l.map(r=>r.S.curve[i]||0)).toFixed(0)).join('>'),coins:Math.round(f(r=>r.coins))})}return rows}
/* what golden.json holds: levels 1 to 3 as they were in the first release, 40 games each at two paces. Every rebuilding has to give the same ones:
   clock, score, seconds played, chains, groups gone, caught, made, settled, and where everybody stands in the end */
function golden(){const out={};for(const id of['l1','l2','l3'])for(const[name,o]of[['quick',{think:1.2}],['calm',{think:2.5,up:{shoes:1,mop:1}}]]){const l=out[id+' '+name]=[];
    for(let seed=1;seed<=40;seed++){const r=play(id,Object.assign({seed},o)),S=r.S;l.push([r.clock.toFixed(4),r.score,r.t.toFixed(2),r.stats.chains,r.stats.all,r.stats.caught,S.made,r.stats.settled,SN.hash([S.n,...S.ppl].map(p=>p.x.toFixed(4)+','+p.y.toFixed(4)).join())].join(' '))}}return out}
/* the same for levels 1 to 40, written before the engine of the houses 5 to 8 was built (golden40.json): three seeds each of the quick player with nothing,
   the calm one with his four things, and one who owns the whole shop of house 4. `whole` is a hash of every event with its hour, of everybody's place each second, and of the end */
const EVENTS='queue unqueue clear refuse start done pick drop lastcloth chain all bonus penalty dust settle catch fight need machine meal coffee leak left over call pet help wish run song guest melt sleep robot stow wilt'.split(' ');
const RICH={shoes:3,mop:3,wash:2,coffee:2,vac:2,hands:3,cook:1,warm:1,bag:1,cookies:1,robot:1};
function golden40(only,runs=3){const out={};let S=null,h=0;const mix=s=>{h=SN.hash(h+s)};
  for(const e of EVENTS)SN.on(e,d=>{if(d.S===S)mix(e+d.S.t.toFixed(2)+[d.ref&&d.ref.id,d.state,d.kind,d.pts,d.n,d.sec,d.why,d.who].join())});SN.on('begin',d=>{S=d.S;h=0});
  for(let n=1;n<=40;n++){const id='l'+n;if(only&&!only.includes(id))continue;
    for(const[name,o]of[['quick',{think:1.2}],['calm',{think:CALM,up:BOUGHT(id)}],['rich',{think:.8,ahead:3,up:RICH}]]){const l=out[id+' '+name]=[];
      for(let seed=1;seed<=runs;seed++){const r=play(id,Object.assign({seed},o)),Q=r.S;Q.track.forEach(v=>mix(v));for(const p of[Q.n,...Q.ppl,...Q.pets,...Q.runs])mix(p.x.toFixed(4)+','+p.y.toFixed(4));l.push([r.clock.toFixed(3),r.score,Q.made,h.toString(36)].join(' '))}}}
  return out}
/* which games of golden40.json come out another way: [] */
function same(only,runs){const was=require('./golden40.json'),now=golden40(only,runs),bad=[];for(const k in now)now[k].forEach((r,i)=>{if(was[k][i]!==r)bad.push(`${k}, seed ${i+1}: ${r} instead of ${was[k][i]}`)});return bad}
const show=rows=>{const k=Object.keys(rows[0]),f=v=>typeof v==='number'&&!Number.isInteger(v)?v.toFixed(1):String(v),all=[k,...rows.map(r=>k.map(c=>f(r[c])))],w=k.map((_,i)=>Math.max(...all.map(r=>r[i].length)));for(const r of all)console.log(r.map((v,i)=>v.padStart(w[i])).join('  '))};
module.exports={tune,SN,play,check,cat,table,begin,open,golden,golden40,same};

if(require.main===module&&process.argv.includes('--golden'))console.log(JSON.stringify(golden()).replace(/,"/g,',\n"'));
else if(require.main===module&&process.argv.includes('--golden40'))console.log(JSON.stringify(golden40()).replace(/,"l/g,',\n"l'));
else if(require.main===module&&process.argv.includes('--same')){const l=arg('same'),bad=same(l===true?null:String(l).split(','));if(bad.length){console.error('levels 1 to 40: CHANGED '+bad.length+'\n  '+bad.slice(0,12).join('\n  '));process.exit(1)}console.log('levels 1 to 40: the same, seed for seed')}
else if(require.main===module&&process.argv.includes('--tune'))show((arg('tune')===true?SN.levels.order:String(arg('tune')).split(',')).map(tune));
else if(require.main===module){const own=['think','runs','level'].some(k=>process.argv.includes('--'+k)),house=arg('house'),levels=arg('level')?String(arg('level')).split(','):house?Object.keys(SN.levels).filter(id=>SN.levels[id].house===house):SN.levels.order,thinks=String(arg('think','.5,1.5')).split(',').map(Number),runs=+arg('runs',20),o={easy:arg('easy')?1:0,ahead:arg('ahead',1),up:Object.fromEntries(String(arg('up','')).split(',').filter(Boolean).map(k=>{const[a,n]=k.split(':');return[a,+(n||1)]}))};
  try{const rows=table(levels,thinks,runs,o),k=Object.keys(rows[0]);if(arg('csv'))console.log([k.join(),...rows.map(r=>k.map(c=>r[c]).join())].join('\n'));
      else show(rows);
    if(!own){for(const id of levels){const r=tune(id),L=SN.levels[id];if(r.star<(L.relax||L.n>10?95:80))throw Error(`${id}: the calm player gets the star only in ${r.star}% of the games`);if(r.star35<80)throw Error(`${id}: who thinks 3.5 s gets the star only in ${r.star35}% of the games`);if(L.limit<L.perfect*2)throw Error(id+': the limit is too near');
        if(r.slowest>L.limit)throw Error(`${id}: who thinks long loses: ${r.slowest.toFixed(0)} s`);if(id!=='l1'&&(L.n>10?r.middle<135||r.middle>(L.n%10?300:330):r.middle<130||r.middle>315))throw Error(`${id}: a game takes ${r.middle.toFixed(0)} s`);if(r.still>75)throw Error(`${id}: the counter stands still for ${r.still} s`)}
      const l3=rows.find(r=>r.level==='l3'&&r.think===1.5),c=l3?l3.left.split('>'):[];for(let i=1;i<c.length;i++)if(+c[i]>=c[i-1])throw Error('the counter of level 3 stands still: '+c.join('>'));
      let flips=0,sec=0,most=0,ppl=0;const t=process.hrtime.bigint();for(let s=1;s<=200;s++){const S=cat(levels[s%levels.length],s);flips+=S.memo.flips;ppl+=S.t*S.ppl.length;sec+=S.t;most=Math.max(most,S.t)}
      const per=flips/ppl*60;console.log(`200 cats on the screen: all tidied up, ${(sec/200).toFixed(0)} s on average, ${most.toFixed(0)} at most; somebody of the family changes his pose ${per.toFixed(0)} times a minute`);
      /* time of one step, without the checks */
      const S=SN.sim.begin('l3',{seed:1,easy:1});let n=0,a=0,top=0;while(S.phase==='play'&&S.t<300){const b=process.hrtime.bigint();SN.sim.step(S,1/60);const d=Number(process.hrtime.bigint()-b)/1e6;n++;a+=d;top=Math.max(top,d);if(!S.q.length&&!S.n.job&&n%12===0){const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}
      console.log(`a step of level 3 takes ${(a/n).toFixed(4)} ms on average, ${top.toFixed(1)} at most`);if(a/n>.3)throw Error('the steps are too slow')}
    if(SN.errors.length)throw Error(SN.errors.join('\n'));console.log('bot: ok')
  }catch(e){console.error('bot: FAILED\n  '+(e.stack||e));process.exit(1)}}
