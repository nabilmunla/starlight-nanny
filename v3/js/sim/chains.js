/* What takes more than one step: bins, laundry, dinner, babies, coffee. DESIGN 7.1 and 7.6 to 7.10. What a house does not have is left out.
   Each piece is a station: wants(S,id): is a tap of use, now or in a plan; act(S,id): the job, '!why' or '~' (nearly done, she waits). */
(function(SN){'use strict';
const T=SN.tune,X=SN.sim._,{station,held,take,drop,lies,inq}=X,job=SN.job;
const L=T.laundry,D=T.dinner,B=T.baby,K=T.coffee;
const slow=S=>S.easy?T.easy:1,busy=(S,k)=>!!S.n.job&&S.n.job.kind===k;
/* without power the machines stand: there is nothing to wait for. no(): why one of them is not ready */
const soon=(S,id)=>!S.dark&&S.f[id].sec-S.f[id].t<=T.patient[id],no=(S,why)=>'!'+(S.dark?'dark':why),power=(S,dt)=>S.dark?0:dt;
const set=(f,state,sec)=>{f.state=state;f.t=0;f.sec=sec||0},mach=(S,id,state)=>SN.emit('machine',{S,id,state});

/* ================= bins ================= */
job('bin',{sec:T.binSec,anim:'reach',done(S){drop(S);return 0}});
station('bin',{wants:S=>held(S,'bag')||held(S,'nappy')||busy(S,'rubbish')||busy(S,'nappy')||S.q.some(r=>r.type==='item'&&r.id[0]==='r'||S.babies.some(b=>b.id===r.id&&b.need&&b.need.kind==='nappy')),act:S=>held(S,'bag')||held(S,'nappy')?'bin':'!nothing'});

/* ================= laundry: floor, washer, dryer, dresser ================= */
const dirt=S=>lies(S,'clothes');
const run=(S,id)=>{const f=S.f[id];set(f,'run',X.up(S,'wash'));mach(S,id,'run')},empty=(S,id)=>{set(S.f[id],null);mach(S,id,'empty')};
station('washer',{wants:S=>held(S,'clothes')||dirt(S)||!!S.f.washer.state||busy(S,'clothes'),
  act(S){const s=S.f.washer.state;if(s==='run')return soon(S,'washer')?'~':no(S,'run');if(held(S,'clothes'))return dirt(S)?'!clothes':s?'washswap':'wash';return s?'wet':dirt(S)?'!clothes':'!nothing'}});
station('dryer',{wants:S=>held(S,'wet')||!!S.f.dryer.state||!!S.f.washer.state||inq(S,'washer')||busy(S,'wash'),
  act(S){const s=S.f.dryer.state;if(s==='run')return soon(S,'dryer')?'~':no(S,'run');if(held(S,'wet'))return s?'dryswap':'dry';return s?'dryout':S.f.washer.state==='run'?'!run':dirt(S)?'!clothes':'!nothing'}});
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
const now=(S,id)=>S.f[id]?S.f[id].state:null,load=S=>dirt(S)||held(S,'clothes')?3:now(S,'washer')||held(S,'wet')?2:now(S,'dryer')||held(S,'dry')?1:0;

/* ================= dinner. stage: wait food cook ready dish eat dishes away done ================= */
/* what is still to do: cooking, laying the table, washing up. With a second course (dinner:2) the cake follows: cake (waits in the fridge) sweet (in her hands) eat dishes away done */
const COURSE={wait:3,food:3,cook:2,ready:2,dish:2,eat:1,dishes:1,away:1,cake:2,sweet:2,done:0},CAKE=2,more=S=>S.lv.dinner===2&&S.meal.course===1;
const meal=(S,state,o)=>SN.emit('meal',Object.assign({S,state},o)),at=(S,...l)=>!!S.meal&&l.includes(S.meal.stage);
station('fridge',{wants:S=>at(S,'wait','cake')||at(S,'away')&&more(S)&&(inq(S,'dishw')||busy(S,'load')),act:S=>at(S,'wait')?'food':at(S,'cake')?'cake':'!nothing'});
station('stove',{wants:S=>at(S,'wait','food','cook','ready'),act:S=>held(S,'food')?'cook':at(S,'ready')?'dish':at(S,'cook')?soon(S,'stove')?'~':no(S,'cook'):'!food'});
station('table',{wants:S=>at(S,'cook','ready','dish','dishes','cake','sweet')||at(S,'eat')&&S.f.table.sec-S.f.table.t<3||busy(S,'cook'),
  act:S=>held(S,'dish')?'serve':held(S,'cake')?'slice':at(S,'cake')?'!food':at(S,'dishes')?'clear':at(S,'eat')?soon(S,'table')?'~':'!nothing':at(S,'cook')?'!cook':'!nothing'});
station('dishw',{wants:S=>at(S,'away')||at(S,'dishes')&&(inq(S,'table')||busy(S,'clear')),act:S=>held(S,'dishes')?'load':'!nothing'});
job('food',{sec:D.fridge,anim:'reach',hands:1,done(S){S.meal.stage='food';S.f.fridge.ask=null;take(S,'food')}});
job('cook',{sec:D.stove,anim:'work',tool:'pot',with:'food',done(S){drop(S);S.meal.stage='cook';set(S.f.stove,'cook',X.up(S,'cook'));meal(S,'cook')}});
job('dish',{sec:D.take,anim:'reach',hands:1,done(S){S.meal.stage='dish';set(S.f.stove,null);take(S,'dish')}});
job('serve',{sec:D.table,anim:'work',tool:'plate',with:'dish',done(S){drop(S);S.meal.stage='eat';S.meal.t=0;S.meal.on=0;set(S.f.table,'eat',D.eat);meal(S,'serve',{crisp:S.meal.smoke});SN.family.dinner(S);return D.pts}});
job('cake',{sec:D.fridge,anim:'reach',hands:1,done(S){S.meal.stage='sweet';S.f.fridge.ask=null;take(S,'cake')}});
job('slice',{sec:D.table,anim:'work',tool:'cake',with:'cake',done(S){drop(S);Object.assign(S.meal,{stage:'eat',t:0,on:0});set(S.f.table,'cake',D.cakeEat);meal(S,'serve',{cake:1});SN.family.dinner(S);return D.cakePts}});
job('clear',{sec:D.dishes,anim:'work',tool:'plates',hands:1,done(S){S.meal.stage='away';set(S.f.table,null);take(S,'dishes')}});
job('load',{sec:D.dishw,anim:'work',tool:'plates',with:'dishes',done(S){drop(S);S.f.dishw.state='run';S.f.dishw.t=0;mach(S,'dishw','run');
  if(more(S)){S.meal.stage='cake';S.meal.course=2;S.f.fridge.ask='plate';meal(S,'cake')}else{S.meal.stage='done';meal(S,'end')}return D.pts2}});

/* ================= the babies ================= */
const asks=(S,kind)=>S.babies.some(b=>b.need&&b.need.kind===kind);
/* somebody is hungry for whom she has no bottle: twins who are hungry together get one each at the same go */
const mouths=S=>S.babies.filter(b=>b.need&&b.need.kind==='bottle').length,hungry=S=>mouths(S)>(held(S,'bottle')?S.n.hold.n:0);
function ok(S,ref){const b=X.baby(S,ref.id),n=b.need,pts=n.late?0:B.pts+(n.t<=n.sec/2?B.extra:0);b.need=null;b.mood='happy';b.joy=B.joy;S.nextNeed=S.t+B.gap;SN.emit('need',{S,who:b.id,kind:n.kind,state:'ok',pts});return pts}
station('warmer',{wants:S=>!!S.f.warmer.state||hungry(S),act(S){const s=S.f.warmer.state;return s==='ready'?'bottle':s?soon(S,'warmer')?'~':no(S,'warm'):hungry(S)?'warm':'!nothing'}});
/* asked with the id of the baby */
station('crib',{act(S,id){const n=X.baby(S,id).need;return!n?'!nothing':n.kind==='bottle'?held(S,'bottle')?'feed':'!bottle':n.kind}});
job('warm',{sec:B.warmer,anim:'work',tool:'bottle',done(S){set(S.f.warmer,'warm',X.up(S,'warm'));mach(S,'warmer','run')}});
job('bottle',{sec:B.take,anim:'reach',hands:1,done(S){set(S.f.warmer,null);mach(S,'warmer','empty');take(S,'bottle');S.n.hold.n=Math.max(1,mouths(S))}});
job('feed',{sec:B.bottle,anim:'work',tool:'bottle',with:'bottle',done(S,r){if(S.n.hold.n>1)S.n.hold.n--;else drop(S);return ok(S,r)}});
job('nappy',{sec:B.nappy,anim:'work',hands:1,done(S,r){const p=ok(S,r);take(S,'nappy');return p}});
job('cuddle',{sec:B.cuddle,anim:'reach',done:ok});

/* ================= coffee ================= */
station('coffee',{wants:S=>S.pot===1,act:S=>S.f.coffee.state==='full'?'coffee':soon(S,'coffee')?'~':no(S,'coffee')});
/* ================= tea and lemonade: kettle and press run while she does other things, like the bottle ================= */
const BOIL=Object.keys(T.wishes).filter(k=>T.wishes[k].boil);
for(const kind of BOIL){const k=T.wishes[kind],id=k.from;
  station(id,{wants:S=>S.wishes.some(w=>w.kind===kind&&w.stage==='on'),act(S){const s=S.f[id].state;return s==='ready'?k.take:s?soon(S,id)?'~':no(S,id):k.make}});
  job(k.make,{sec:k.sec[0],anim:'work',tool:k.tool,done(S){set(S.f[id],'warm',S.up.warm?X.up(S,'warm'):k.boil);mach(S,id,'run')}})}

/* ================= suitcases: one at a time into the wardrobe ================= */
station('ward',{wants:S=>held(S,'case')||busy(S,'case')||S.q.some(r=>r.type==='item'&&S.items.some(i=>i.id===r.id&&i.k==='case')),act:S=>held(S,'case')?'stow':'!case'});
job('stow',{sec:T.stow.sec,anim:'reach',with:'case',done(S,r){drop(S);S.f[r.id].state='t'+(++S.cases);let left=0;for(const i of S.items)if(i.k==='case')left++;SN.emit('stow',{S,ref:r,n:S.cases,left});return T.stow.pts}});
job('coffee',{sec:K.sec,anim:'drink',done(S){set(S.f.coffee,null,K.again);S.n.boost=X.up(S,'coffee');SN.emit('coffee',{S,state:'drink'})}});

/* ================= what the counter adds: DESIGN 7.3 ================= */
const open=[S=>held(S,'bag')||held(S,'nappy')||held(S,'case')?1:0,load,S=>S.meal?COURSE[S.meal.stage]+(more(S)?CAKE:0):0];

function begin(S){const lv=S.lv;S.needs=lv.needs.slice();S.nextNeed=0;S.meal=lv.dinner?{stage:'wait',course:1,t:0,on:0,smoke:0}:null;S.pot=lv.n>=K.from&&S.f.coffee?1:0;if(S.pot)set(S.f.coffee,null,K.first);marks(S)}
function step(S,dt){const f=S.f;
  for(const id of['washer','dryer','warmer','kettle','juicer']){const m=f[id];if(m&&(m.state==='run'||m.state==='warm')&&(m.t+=power(S,dt))>=m.sec){m.state='ready';m.t=0;mach(S,id,'ready')}}
  if(f.dishw&&f.dishw.state&&(f.dishw.t+=dt)>D.rinse){set(f.dishw,null);mach(S,'dishw','empty')}
  if(S.pot){const c=f.coffee;if(!c.state&&(c.t+=power(S,dt))>=c.sec){set(c,'full');SN.emit('coffee',{S,state:'full'})}}
  if(S.meal&&S.meal.stage!=='done')dinner(S,dt);needs(S);for(const b of S.babies)baby(S,b,dt);marks(S)}
function dinner(S,dt){const m=S.meal,f=S.f,s=f.stove;
  if(m.stage==='wait'){if(S.t>=D.ask)f.fridge.ask='plate'}
  else if(m.stage==='cook'){if((s.t+=power(S,dt))>=s.sec){m.stage='ready';set(s,'ready',D.smoke*slow(S));meal(S,'ready')}}
  else if(m.stage==='ready'){s.t+=power(S,dt);if(!m.smoke&&s.t>s.sec&&!busy(S,'dish')){m.smoke=1;X.penalty(S,D.penalty,'smoke');meal(S,'smoke')}}
  else if(m.stage==='eat'){m.t+=dt;if(!m.on){if(SN.family.seated(S)||m.t>D.call){m.on=1;meal(S,'eat')}}
    else if((f.table.t+=dt)>=f.table.sec){m.stage='dishes';set(f.table,'dishes');SN.family.leave(S);meal(S,'dishes')}}}
/* needs come at their time, one after the other; one without a name is for the first baby. A twin who has one holds up only his own */
function needs(S){if(S.t<S.nextNeed)return;const of=n=>n.who?X.baby(S,n.who):S.baby,i=S.needs.findIndex(n=>S.t>=n.at&&!of(n).need);if(i<0)return;const n=S.needs[i],b=of(n);
  S.needs.splice(i,1);b.need={kind:n.kind,t:0,sec:S.lv.patience*slow(S),late:0};b.mood='call';b.joy=b.nap=0;SN.emit('need',{S,who:b.id,kind:n.kind,state:'on'})}
/* patience stands still while she is being looked after */
function baby(S,b,dt){
  if(b.joy>0){if((b.joy-=dt)<=0){b.joy=0;b.mood='sit';b.nap=B.nap}}else if(b.nap>0&&!b.need&&(b.nap-=dt)<=0){b.nap=0;b.mood='sleep'}
  const n=b.need;if(!n||n.late||S.n.job&&S.n.job.ref.id===b.id)return;n.t=Math.min(n.sec,n.t+dt);
  if(b.mood==='call'&&n.t>n.sec*B.cry){b.mood='cry';SN.emit('need',{S,who:b.id,kind:n.kind,state:'cry'})}
  if(n.t>=n.sec){n.late=1;S.stats.late++;X.penalty(S,B.penalty,'late');SN.emit('need',{S,who:b.id,kind:n.kind,state:'late'})}}
/* the next steps, yellow */
function marks(S){const f=S.f,h=S.n.hold,free=X.light(h),d=dirt(S),m=S.meal?S.meal.stage:'',is=(id,v)=>{if(f[id])f[id].next=v?1:0},st=id=>now(S,id);
  is('washer',held(S,'clothes')&&!d&&st('washer')!=='run'||st('washer')==='ready'&&free);is('dryer',held(S,'wet')&&st('dryer')!=='run'||st('dryer')==='ready'&&free);is('dresser',held(S,'dry'));
  is('stove',m==='food'||m==='ready'&&free);is('fridge',m==='cake'&&free);is('table',m==='dish'||m==='sweet'||m==='dishes'&&free);is('dishw',m==='away');
  /* of a wish: the source, then the place that makes it ready, or the piece it is brought to */
  for(const kind in T.wishes){const k=T.wishes[kind],w=S.wishes.find(w=>w.kind===kind);is(k.from,w&&w.stage==='on'&&free&&st(k.from)!=='warm');is(k.via,w&&w.stage==='take'&&h);is(k.to,held(S,k.hold))}
  is('ward',held(S,'case'));is('warmer',st('warmer')==='ready'&&free||asks(S,'bottle')&&!st('warmer')&&free);for(const b of S.babies)is(b.crib,held(S,'bottle')&&b.need&&b.need.kind==='bottle')}
SN.chains={begin,step,open};
})(globalThis.SN=globalThis.SN||{});
