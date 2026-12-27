/* What takes more than one step: bins, laundry, dinner, baby, coffee, leak. DESIGN 7.1 and 7.6 to 7.10.
   Each piece is a station: wants(S): is a tap of use, now or in a plan; act(S): the job, '!why' or '~' (nearly done, she waits). */
(function(SN){'use strict';
const T=SN.tune,X=SN.sim._,{station,held,take,drop,lies,inq}=X,job=SN.job;
const L=T.laundry,D=T.dinner,B=T.baby,K=T.coffee,TL='kbin bbin hbin'.split(' ');
const slow=S=>S.easy?T.easy:1,busy=(S,k)=>!!S.n.job&&S.n.job.kind===k,soon=(S,id)=>S.f[id].sec-S.f[id].t<=T.patient[id];
const set=(f,state,sec)=>{f.state=state;f.t=0;f.sec=sec||0},mach=(S,id,state)=>SN.emit('machine',{S,id,state});

/* ================= bins ================= */
job('bin',{sec:T.binSec,anim:'reach',done(S){drop(S);return 0}});
for(const id of TL)station(id,{wants:S=>held(S,'bag')||held(S,'nappy')||busy(S,'rubbish')||busy(S,'nappy')||S.q.some(r=>r.type==='item'&&r.id[0]==='r'||r.id==='button'&&S.baby.need&&S.baby.need.kind==='nappy'),act:S=>held(S,'bag')||held(S,'nappy')?'bin':'!nothing'});

/* ================= laundry: floor, washer, dryer, dresser ================= */
const dirt=S=>lies(S,'clothes');
const run=(S,id)=>{const f=S.f[id];set(f,'run',S.up.wash?T.up.wash:L.run);mach(S,id,'run')},empty=(S,id)=>{set(S.f[id],null);mach(S,id,'empty')};
station('washer',{wants:S=>held(S,'clothes')||dirt(S)||!!S.f.washer.state||busy(S,'clothes'),
  act(S){const s=S.f.washer.state;if(s==='run')return soon(S,'washer')?'~':'!run';if(held(S,'clothes'))return dirt(S)?'!clothes':s?'washswap':'wash';return s?'wet':dirt(S)?'!clothes':'!nothing'}});
station('dryer',{wants:S=>held(S,'wet')||!!S.f.dryer.state||!!S.f.washer.state||inq(S,'washer')||busy(S,'wash'),
  act(S){const s=S.f.dryer.state;if(s==='run')return soon(S,'dryer')?'~':'!run';if(held(S,'wet'))return s?'dryswap':'dry';return s?'dryout':S.f.washer.state==='run'?'!run':dirt(S)?'!clothes':'!nothing'}});
station('dresser',{wants:S=>held(S,'dry')||!!S.f.dryer.state||inq(S,'dryer')||busy(S,'dry'),act:S=>held(S,'dry')?'fold':S.f.dryer.state==='run'?'!run':'!nothing'});
job('wash',{sec:L.washer,anim:'work',tool:'basket',with:'clothes',done(S){drop(S);run(S,'washer')}});
job('wet',{sec:L.take,anim:'reach',hands:1,done(S){empty(S,'washer');take(S,'wet')}});
job('dry',{sec:L.dryer,anim:'work',tool:'basket',with:'wet',done(S){drop(S);run(S,'dryer')}});
job('dryout',{sec:L.take,anim:'reach',hands:1,done(S){empty(S,'dryer');take(S,'dry')}});
/* a second load meets the first one: out with the one, in with the other */
job('washswap',{sec:L.washer+L.take,anim:'work',tool:'basket',with:'clothes',done(S){drop(S);run(S,'washer');take(S,'wet')}});
job('dryswap',{sec:L.dryer+L.take,anim:'work',tool:'basket',with:'wet',done(S){drop(S);run(S,'dryer');take(S,'dry')}});
job('fold',{sec:L.dresser,anim:'work',with:'dry',done(S){drop(S);return L.pts}});
/* what is still to do: washing, drying, folding */
const load=S=>dirt(S)||held(S,'clothes')?3:S.f.washer.state||held(S,'wet')?2:S.f.dryer.state||held(S,'dry')?1:0;

/* ================= dinner. stage: wait food cook ready dish eat dishes away done ================= */
/* cooking, laying the table, washing up */
const COURSE={wait:3,food:3,cook:2,ready:2,dish:2,eat:1,dishes:1,away:1,done:0};
const meal=(S,state,o)=>SN.emit('meal',Object.assign({S,state},o)),at=(S,...l)=>!!S.meal&&l.includes(S.meal.stage);
station('fridge',{wants:S=>at(S,'wait'),act:()=>'food'});
station('stove',{wants:S=>at(S,'wait','food','cook','ready'),act:S=>held(S,'food')?'cook':at(S,'ready')?'dish':at(S,'cook')?soon(S,'stove')?'~':'!cook':'!food'});
station('table',{wants:S=>at(S,'cook','ready','dish','dishes')||at(S,'eat')&&S.f.table.sec-S.f.table.t<3||busy(S,'cook'),
  act:S=>held(S,'dish')?'serve':at(S,'dishes')?'clear':at(S,'eat')?soon(S,'table')?'~':'!nothing':at(S,'cook')?'!cook':'!nothing'});
station('dishw',{wants:S=>at(S,'away')||at(S,'dishes')&&(inq(S,'table')||busy(S,'clear')),act:S=>held(S,'dishes')?'load':'!nothing'});
job('food',{sec:D.fridge,anim:'reach',hands:1,done(S){S.meal.stage='food';S.f.fridge.ask=null;take(S,'food')}});
job('cook',{sec:D.stove,anim:'work',tool:'pot',with:'food',done(S){drop(S);S.meal.stage='cook';set(S.f.stove,'cook',D.cook);meal(S,'cook')}});
job('dish',{sec:D.take,anim:'reach',hands:1,done(S){S.meal.stage='dish';set(S.f.stove,null);take(S,'dish')}});
job('serve',{sec:D.table,anim:'work',tool:'plate',with:'dish',done(S){drop(S);S.meal.stage='eat';S.meal.t=0;S.meal.on=0;set(S.f.table,'eat',D.eat);meal(S,'serve',{crisp:S.meal.smoke});SN.family.dinner(S);return D.pts}});
job('clear',{sec:D.dishes,anim:'work',tool:'plates',hands:1,done(S){S.meal.stage='away';set(S.f.table,null);take(S,'dishes')}});
job('load',{sec:D.dishw,anim:'work',tool:'plates',with:'dishes',done(S){drop(S);S.meal.stage='done';S.f.dishw.state='run';S.f.dishw.t=0;mach(S,'dishw','run');meal(S,'end');return D.pts2}});

/* ================= the baby ================= */
const need=S=>S.baby.need,ok=S=>{const b=S.baby,n=b.need,pts=n.late?0:B.pts+(n.t<=n.sec/2?B.extra:0);b.need=null;b.mood='happy';b.joy=B.joy;S.nextNeed=S.t+B.gap;SN.emit('need',{S,kind:n.kind,state:'ok',pts});return pts};
station('warmer',{wants:S=>!!S.f.warmer.state||!!need(S)&&need(S).kind==='bottle'&&!held(S,'bottle'),act(S){const s=S.f.warmer.state;return s==='ready'?'bottle':s?soon(S,'warmer')?'~':'!warm':need(S)&&need(S).kind==='bottle'&&!held(S,'bottle')?'warm':'!nothing'}});
station('button',{wants:S=>!!need(S),act:S=>!need(S)?'!nothing':need(S).kind==='bottle'?held(S,'bottle')?'feed':'!bottle':need(S).kind});
job('warm',{sec:B.warmer,anim:'work',tool:'bottle',done(S){set(S.f.warmer,'warm',B.warm);mach(S,'warmer','run')}});
job('bottle',{sec:B.take,anim:'reach',hands:1,done(S){set(S.f.warmer,null);mach(S,'warmer','empty');take(S,'bottle')}});
job('feed',{sec:B.bottle,anim:'work',tool:'bottle',with:'bottle',done(S){drop(S);return ok(S)}});
job('nappy',{sec:B.nappy,anim:'work',hands:1,done(S){const p=ok(S);take(S,'nappy');return p}});
job('cuddle',{sec:B.cuddle,anim:'reach',done:ok});

/* ================= coffee and the tap ================= */
station('coffee',{wants:S=>S.pot===1,act:S=>S.f.coffee.state==='full'?'coffee':soon(S,'coffee')?'~':'!coffee'});
job('coffee',{sec:K.sec,anim:'drink',done(S){set(S.f.coffee,null,K.again);S.n.boost=S.up.coffee?K.boostUp:K.boost;SN.emit('coffee',{S,state:'drink'})}});
station('basin',{wants:S=>S.leak===1,act:()=>'fix'});
job('fix',{sec:T.leak.sec,anim:'work',done(S){S.leak=0;SN.emit('leak',{S,state:'fixed'});return T.leak.pts}});

/* ================= what the counter adds: DESIGN 7.3 ================= */
const open=[S=>held(S,'bag')||held(S,'nappy')?1:0,load,S=>S.meal?COURSE[S.meal.stage]:0];

function begin(S){const lv=S.lv;S.needs=lv.needs.slice();S.nextNeed=0;S.meal=lv.dinner?{stage:'wait',t:0,on:0,smoke:0}:null;S.pot=lv.n>=K.from?1:0;set(S.f.coffee,null,K.first);S.drip=null;marks(S)}
function step(S,dt){const f=S.f;
  for(const id of['washer','dryer','warmer']){const m=f[id];if((m.state==='run'||m.state==='warm')&&(m.t+=dt)>=m.sec){m.state='ready';m.t=0;mach(S,id,'ready')}}
  if(f.dishw.state&&(f.dishw.t+=dt)>D.rinse){set(f.dishw,null);mach(S,'dishw','empty')}
  if(S.pot){const c=f.coffee;if(!c.state&&(c.t+=dt)>=c.sec){set(c,'full');SN.emit('coffee',{S,state:'full'})}}
  if(S.meal&&S.meal.stage!=='done')dinner(S,dt);baby(S,dt);if(S.lv.leak)leak(S);marks(S)}
function dinner(S,dt){const m=S.meal,f=S.f,s=f.stove;
  if(m.stage==='wait'){if(S.t>=D.ask)f.fridge.ask='plate'}
  else if(m.stage==='cook'){if((s.t+=dt)>=s.sec){m.stage='ready';set(s,'ready',D.smoke*slow(S));meal(S,'ready')}}
  else if(m.stage==='ready'){s.t+=dt;if(!m.smoke&&s.t>s.sec&&!busy(S,'dish')){m.smoke=1;X.penalty(S,D.penalty,'smoke');meal(S,'smoke')}}
  else if(m.stage==='eat'){m.t+=dt;if(!m.on){if(SN.family.seated(S)||m.t>D.call){m.on=1;meal(S,'eat')}}
    else if((f.table.t+=dt)>=f.table.sec){m.stage='dishes';set(f.table,'dishes');SN.family.leave(S);meal(S,'dishes')}}}
/* needs come at their time, one after the other; patience stands still while she is being looked after */
function baby(S,dt){const b=S.baby;
  if(b.joy>0){if((b.joy-=dt)<=0){b.joy=0;b.mood='sit';b.nap=B.nap}}else if(b.nap>0&&!b.need&&(b.nap-=dt)<=0){b.nap=0;b.mood='sleep'}
  if(S.needs.length&&!b.need&&S.t>=S.needs[0].at&&S.t>=S.nextNeed){const n=S.needs.shift();b.need={kind:n.kind,t:0,sec:S.lv.patience*slow(S),late:0};b.mood='call';b.joy=b.nap=0;SN.emit('need',{S,kind:n.kind,state:'on'})}
  const n=b.need;if(!n||n.late||S.n.job&&S.n.job.ref.id==='button')return;n.t=Math.min(n.sec,n.t+dt);
  if(b.mood==='call'&&n.t>n.sec*B.cry){b.mood='cry';SN.emit('need',{S,kind:n.kind,state:'cry'})}
  if(n.t>=n.sec){n.late=1;S.stats.late++;X.penalty(S,B.penalty,'late');SN.emit('need',{S,kind:n.kind,state:'late'})}}
function leak(S){const l=S.lv.leak;if(S.drip===null){if(S.t>=l.at){S.leak=1;S.drip=S.t+l.every;SN.emit('leak',{S,state:'on'})}return}
  if(!S.leak||S.t<S.drip)return;S.drip=S.t+l.every;let n=0;for(const i of S.items)if(i.leak)n++;if(n>=l.max)return;
  const c=SN.family.spot(S,l.near[0],l.near[1],T.leak.r,(x,y)=>SN.nav.room(x,y)==='bath');if(!c)return;const i=X.add(S,'puddle',c[0],c[1]);i.leak=1;SN.emit('leak',{S,state:'drip',ref:{type:'item',id:i.id}})}
/* the next steps, yellow */
function marks(S){const f=S.f,h=S.n.hold,free=X.light(h),d=dirt(S),m=S.meal?S.meal.stage:'',n=need(S),is=(id,v)=>{f[id].next=v?1:0};
  is('washer',held(S,'clothes')&&!d&&f.washer.state!=='run'||f.washer.state==='ready'&&free);is('dryer',held(S,'wet')&&f.dryer.state!=='run'||f.dryer.state==='ready'&&free);is('dresser',held(S,'dry'));
  is('stove',m==='food'||m==='ready'&&free);is('table',m==='dish'||m==='dishes'&&free);is('dishw',m==='away');
  is('warmer',f.warmer.state==='ready'&&free||!!n&&n.kind==='bottle'&&!f.warmer.state&&free);is('crib',held(S,'bottle'))}
SN.chains={begin,step,open};
})(globalThis.SN=globalThis.SN||{});
