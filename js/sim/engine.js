/* The rules without a screen: state, queue, phases, chain, shining rooms, trouble, results.
   ARCHITECTURE 4 is the contract; what follows is what it leaves open.

   READING S (render, fx, audio, interface)
   S.t       the day's clock; stands still from the last chore on. S.now never stops (except while held).
   S.st[id]  {state:'idle'|'run'|'done'|..., n, t, d, dirty, ring, bubble}
             washer  n inside, pile waiting on top      dryer n
             stove   have:['veg'] in the pot, recipe, foam (seconds left to stir), warn 0..1 smoke before burning
             table   state 'eat'|'candles'|'plates', recipe           coffee 'done' ready, 'run' refilling, 'off'
             bed, crib  dirty, who (id of the child lying in it)       bowl, perch  dirty = empty
   ring      0..1 round a mess or station: how far the work or the machine is; round a person: patience used up
   bubble    an icon name, and always a promise: tapping it now does something. Null when nobody can help yet
   npc       pose decides anim while standing; face; bed = id of the bed a child lies in; instant = tap works from afar;
             offer = may be queued although nothing is wrong
   S.n.job   {thing,sec,t,anim}; S.n.carry {k,n,list?,recipe?}; S.n.boost seconds of coffee left; S.n.spring after 16 in a chain
   S.rooms[id] {n since it last shone, day, shineAt, lamp 1|0}  lamp goes out when the last child in the room sleeps
   S.fast    above 1 while the player can do nothing but wait: machines and eaters hurry
   S.goal    {k,n,max,have,ok}: at least n, or with max (or n 0) at most n of S.stats[k]

   EXTRA EVENTS beside the list: spawn{thing,by}, wait{thing}, sweep{thing} (picked up in passing, after its chore or pick), pay{n,thing}, horn, knock{npc}, goal, find{id,thing}
   soon{ev} (somebody has bought the cuckoo clock: in T.soon seconds a shower, a swell, the dark, a stop, an inspection, a guest)
   Icons used in bubbles: wet basket bottle nappy cuddle boots bored tantrum plates candles stir sleep water story
   under bear scarf, and the name of the recipe.

   WRITING A MECHANIC. Besides on, init, step, left, tap, act, ready, chore, evening there are optional
     later(S)          the part of left() that has not begun yet
     hurry(S,last)     nothing to do in the house: begin the next thing now; true if something is on its way.
                       last = nobody else had anything, so a slow start is better than none
     busy(S)           true = something is about to happen: do not hurry the machines along
     event(S,e)        an entry of spec.events is due
     heeds(S,e,at)     false = that entry will be let pass, so do not warn of it
     pay(S,thing,c)    -> changed coins ("on air" doubles)
     work(S,dt)        true = the queue is mine this step (day 40)
     night(S)          false keeps the night from ending
   Mechanics registered later are asked first, so mech-a may override what is said here.
   act() must not change anything; only the function it returns may.
   Helpers: give a person its own list and call SN.sim.work(S,p,list,dt) every step, with p.own=1. */
(function(SN){'use strict';
const T=SN.tune, W=SN.world, hyp=Math.hypot;
const E=(name,S,d)=>SN.emit(name,Object.assign({S},d));
const ask=(S,hook,...a)=>{for(const m of S.on)if(m[hook]){const r=m[hook](S,...a);if(r!==undefined)return r}};
const tell=(S,hook,...a)=>{for(const m of S.on)if(m[hook])m[hook](S,...a)};
const sum=(S,hook)=>{let n=0;for(const m of S.on)if(m[hook])n+=m[hook](S)||0;return n};
const between=(S,r)=>r[0]+S.rnd()*(r[1]-r[0]);
const pick=(S,a)=>a[Math.floor(S.rnd()*a.length)];
const shuffle=(S,a)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(S.rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const level=(S,k)=>S.tools[k]||0;
const cap=(S,k)=>{const c=T.cap[k];return c?c[0]+c[1]*level(S,'arms'):1};
/* washing and rubbish are still "to do" while somebody carries them */
const loads={clothes:1,basket:1,trash:1};

/* ---------- begin ---------- */
function begin(spec,o={}){
  const P=SN.places[spec.place],seed=o.seed==null?1:o.seed;
  const S={id:spec.id,spec,P,t:0,now:0,tod:spec.tod?spec.tod[0]:0,phase:'day',held:0,
    rnd:SN.rng(seed),talk:SN.rng(seed+'talk'),relaxed:!!o.relaxed,slow:o.relaxed?T.slow:1,tools:o.tools||{},home:o.home||{},who:spec.who||'dasha',
    n:body({x:P.start[0],y:P.start[1]}),
    q:[],items:[],npc:[],st:{},pops:[],wait:[],left:0,total:0,extra:0,coins:0,scan:0,
    chain:{n:0,gap:0,best:0,full:0},rooms:{},stats:{chores:0},got:{},
    goal:Object.assign({k:null,n:0},spec.heart,{have:0,ok:false}),
    dark:0,tilt:0,rain:0,noise:null,cosy:null,vase:o.vase||0,m:{},on:[],only:spec.rooms||null,
    toSpawn:spec.spawn?spec.spawn.n:0,nextSpawn:spec.spawn?spec.spawn.every*.6:0,
    events:(spec.events||[]).map(e=>({e,at:e.at})),lull:0,fast:1,tick:0,eve:0,uid:0,fainted:0,star:0,said:-99,spoke:null,idle:0};
  for(const r of P.rooms)S.rooms[r.id]={n:0,day:0,shineAt:-99,shines:0,warm:0,lamp:1};
  for(const id in P.stations){const d=P.stations[id],s=S.st[id]={id,type:'station',k:d.kind,x:d.x,y:d.y,room:d.room,state:'idle',n:0,t:0,d:0,dirty:0,ring:0,bubble:null};
    s.def=SN.stationKinds[d.kind]||{}}
  /* today's busy rooms are neighbours, and tomorrow's are others */
  const mid=r=>({x:r.x+r.w/2,y:r.floor[1]-4}),l=shuffle(S,P.rooms.filter(r=>!r.out&&W.open(S,r.id)));
  const a=l[0];S.busy=l.map(r=>[r===a?-1:W.dist(P,mid(a),mid(r)),r.id]).sort((p,q)=>p[0]-q[0]).slice(0,T.busy.rooms).map(e=>e[1]);
  S.on=Object.values(SN.mechs).filter(m=>!m.on||m.on(spec,S)).reverse();
  for(const who of spec.cast||[])person(S,who);
  for(const id in S.st)if(S.st[id].def.init)S.st[id].def.init(S,S.st[id]);
  for(const m of S.on.slice().reverse())if(m.init)m.init(S);
  start(S);
  if(spec.find){const l=S.items.filter(i=>!i.free);if(l.length)pick(S,l).find=spec.find;else S.findNext=spec.find}
  S.total=S.left=count(S);goal(S);E('begin',S);bark(S,'start');return S}

function body(o){return Object.assign({x:0,y:0,path:[],dir:1,mv:0,ph:0,carry:null,job:null,cur:null,anim:'idle',boost:0,spring:0,pace:1},o)}
/* somebody appears; at: a point, or nothing for a free place on the floor */
function person(S,who,at){
  let p=at;if(!p){const l=S.P.rooms.filter(r=>W.open(S,r.id)&&(!r.out||S.P.rooms.length<2));
    for(let i=0;i<8;i++){p=W.anywhere(S,pick(S,l).id);if(!S.npc.some(o=>hyp(o.x-p.x,o.y-p.y)<30)&&hyp(p.x-S.n.x,p.y-S.n.y)>24)break}}
  const o=body({id:who,who,type:'npc',k:who,x:p.x,y:p.y,room:W.room(S.P,p.x,p.y),dir:S.rnd()<.5?-1:1,face:'smile',mood:null,pose:null,need:null,ring:0,bubble:null,busy:null,asleep:0,wait:1+S.rnd()*4,sp:T.sp[who]||32});
  S.npc.push(o);return o}
const npc=(S,who)=>S.npc.find(p=>p.who===who)||null;
const st=(S,kind)=>{for(const id in S.st)if(S.st[id].k===kind)return S.st[id];return null};

/* start:{toys:4, clothes:{n:5,room:'bedroom'}, puddle:[{n:1,room:'bath'},2], beds:2, bedR:1, tub:1} */
function start(S){const s=S.spec.start||{};
  for(const k in s)for(const e of Array.isArray(s[k])?s[k]:[s[k]]){let n=typeof e==='object'?e.n||1:e;const o=typeof e==='object'?{room:e.room,v:e.v}:{};
    if(k==='beds'){const l=shuffle(S,Object.values(S.st).filter(b=>b.k==='bed'&&!b.dirty&&W.open(S,b.room)));while(n-->0&&l.length)l.pop().dirty=1}
    else if(S.st[k]){if(n)S.st[k].dirty=1}
    else while(n-->0)trouble(S,k,o)}}

/* ---------- trouble ---------- */
const soils=k=>k==='bed'||(SN.stationKinds[k]&&SN.stationKinds[k].dirt);
/* a mess appears now, or null when there is no room for it */
function spawn(S,k,o={}){let i;
  if(soils(k)){const l=Object.values(S.st).filter(s=>s.k===k&&!s.dirty&&!s.who&&(!o.room||s.room===o.room)&&W.open(S,s.room)&&(o.force||!W.calm(S,s.room)));
    if(!l.length)return null;i=pick(S,l);i.dirty=1;E('spawn',S,{thing:i,by:o.by||null});return i}
  let p=null;
  if(k==='dust'){const l=(S.P.dust||[]).filter(d=>(o.room?d.room===o.room:W.open(S,d.room))&&!S.items.some(i=>i.x===d.x&&i.y===d.y)&&(o.force||!W.calm(S,d.room)));if(l.length)p=pick(S,l)}
  else p=o.at||W.spot(S,o.near,o.room,o.force);
  if(!p&&o.force){p=W.spot(S,null,null,true);
    for(let t=0;!p&&t<20;t++){const q=W.anywhere(S,pick(S,S.P.rooms.filter(r=>W.open(S,r.id))).id);if(t===19||!S.items.some(i=>hyp(i.x-q.x,i.y-q.y)<20))p=q}}
  if(!p)return null;
  i={id:'i'+(++S.uid),type:'item',k,x:p.x,y:p.y,room:p.room||W.room(S.P,p.x,p.y),v:o.v==null?Math.floor(S.rnd()*4):o.v,born:S.t,need:null,ring:0,bubble:null};
  if(p.sx!=null){i.sx=p.sx;i.sy=p.sy}
  if(S.findNext){i.find=S.findNext;S.findNext=null}
  S.items.push(i);E('spawn',S,{thing:i,by:o.by||null});return i}
/* the same, but nothing is ever lost: what does not fit waits its turn and is already counted in left */
function trouble(S,k,o={}){if(S.phase==='day'&&S.now>0&&open(S)>=T.mess){S.wait.push({k,o});return null}
  const i=spawn(S,k,o);if(!i)S.wait.push({k,o});return i}
const open=S=>{let n=0;for(const i of S.items)if(!i.free)n++;for(const id in S.st)if(S.st[id].dirty)n++;return n};

/* one of the day's scheduled messes: made by somebody who makes such things, near him */
function mess(S,force){let l=S.spec.spawn.kinds.slice();const rm=S.tail&&S.tail!=='hall'?S.tail:undefined;
  /* washing takes half a minute to go round: never let it be the last thing of the day */
  if(S.toSpawn<=T.lateWash&&l.some(k=>k!=='clothes'))l=l.filter(k=>k!=='clothes');
  for(const here of rm?[rm,undefined]:[undefined])for(const k of shuffle(S,l)){
    const by=(T.makes[k]||[]).map(w=>npc(S,w)).filter(p=>p&&!p.need&&!p.busy&&!p.asleep&&(force||!W.calm(S,p.room))),p=!by.length?null:S.rnd()<T.busy.close?by.reduce((a,b)=>hyp(a.x-S.n.x,a.y-S.n.y)<hyp(b.x-S.n.x,b.y-S.n.y)?a:b):pick(S,by);
    const i=spawn(S,k,{near:here?null:p,room:here,by:p,force});
    if(i){S.toSpawn--;if(p){p.wait=Math.max(p.wait,.8);p.oops=.9}
      const kid=S.npc.find(o=>isKid(o)&&!o.need&&hyp(o.x-i.x,o.y-i.y)<60);if(kid&&S.now-(S.blamed||-99)>T.bark.blame&&bark(S,'notme',kid.who))S.blamed=S.now;return true}}
  if(force&&spawn(S,'toys',{force:1})){S.toSpawn--;return true}
  return false}

/* is there anything the player could do this second? */
function actionable(S){if(S.n.job||(S.q.length&&!S.n.idle)||(S.n.carry&&!S.n.idle))return true;
  for(const i of S.items)if(!i.free)return true;
  for(const p of S.npc)if(p.need||p.instant||p.tied)return true;
  for(const p of S.pops)if(!p.free)return true;
  for(const m of S.on)if(m.busy&&m.busy(S))return true;
  for(const id in S.st)if(S.st[id].dirty||S.st[id].bubble)return true;
  return false}
/* the cuckoo clock: something that was more than five seconds away no longer is */
const soon=(S,ev,was,left)=>{if(S.home.cuckoo&&was>T.soon&&left<=T.soon)E('soon',S,{ev})};
function director(S,dt){
  /* the last handful: is there anything it should be kept for? */
  if(S.toSpawn>0&&S.toSpawn<=T.flow.last&&!S.tail&&S.left-S.toSpawn-open(S)<=0)S.tail=S.n.room||W.room(S.P,S.n.x,S.n.y);
  if(S.toSpawn>0&&(S.tail||open(S)<(S.toSpawn>T.flow.last?T.flow.keep:1)))S.nextSpawn=Math.min(S.nextSpawn,S.tail?T.flow.tail:T.flow.soon);     // a quick pair of hands is never left without work
  if(S.toSpawn>0&&(S.nextSpawn-=dt)<=0)S.nextSpawn=open(S)<T.mess&&mess(S)?S.spec.spawn.every*(.8+S.rnd()*.4):1;
  if(S.wait.length&&(S.waitT=(S.waitT||0)-dt)<=0){S.waitT=.5;if(open(S)<T.mess){const w=S.wait.shift();if(!spawn(S,w.k,w.o))S.wait.push(w)}}
  for(const e of S.events)if(ask(S,'heeds',e.e,e.at)!==false)soon(S,e.e.ev,e.at-S.t+dt,e.at-S.t);
  for(const e of S.events)if(S.t>=e.at){tell(S,'event',e.e);e.at=e.e.every?S.t+e.e.every:Infinity}
  if(!S.left||actionable(S)){S.lull=0;S.fast=1;return}
  if((S.lull+=dt)<T.lull)return;
  if(hurry(S)){S.lull=-1;S.fast=1}else{S.lull=T.lull;S.fast=T.fast}}
function hurry(S){
  if(S.wait.length){const w=S.wait.shift();if(!spawn(S,w.k,Object.assign({},w.o,{force:1})))spawn(S,'toys',{force:1});return true}
  const l=shuffle(S,S.on.filter(m=>m.hurry));if(S.toSpawn>0)l.splice(Math.floor(S.rnd()*(l.length+1)),0,null);
  for(const last of[false,true])for(const m of l)if(m?m.hurry(S,last):mess(S,true))return true;
  return false}

/* everything still to do today */
function count(S){let n=S.toSpawn+S.wait.length;
  for(const i of S.items)if(!i.free)n++;
  for(const id in S.st){const s=S.st[id];n+=(s.dirty?1:0)+(s.n||0)+(s.pile||0)}
  const c=S.n.carry;if(c&&loads[c.k])n+=c.n;
  for(const p of S.npc)if(p.carry&&loads[p.carry.k])n+=p.carry.n;
  return n+sum(S,'left')}

/* ---------- people's needs, for every mechanic ---------- */
const mayNeed=S=>{let n=0;for(const p of S.npc)if(p.need&&p.need!=='bed')n++;return n<T.needs[S.spec.ch>1?1:0]};
function need(S,p,kind,bubble){p.need=kind;p.bubble=bubble===undefined?kind:bubble;p.ring=0;p.path=[];p.busy=null;p.pose=null;p.seat=null;p.since=S.now;if(kind!=='bed'&&kind!=='wish')E('need',S,{npc:p,kind})}
function soothe(S,p){p.need=null;p.bubble=null;p.ring=0;p.pose=null;p.mood=null;p.wait=1.5+S.rnd()*2;E('soothed',S,{npc:p})}
const free=p=>!p.need&&!p.busy&&!p.asleep&&!p.own;
function send(S,p,to,sp){p.path=W.route(S.P,p,to);p.run=sp||0;p.seat=null;p.pose=null}

/* ---------- rewards ---------- */
function pay(S,n,thing){if(!n)return;S.coins=Math.max(0,S.coins+n);E('pay',S,{n,thing:thing||null})}
/* something is finished. o: pay, n (how many things at once), who */
function chore(S,th,o={}){const who=o.who||S.who,mine=who===S.who,c=S.chain,n=o.n||1,d=SN.itemKinds[th.k]||th.def||{};
  const price=o.pay!=null?o.pay:d.pay||2;let coins=mine&&price>0?Math.max(1,Math.round(price*T.wage)):0;
  for(const m of S.on)if(m.pay&&coins)coins=m.pay(S,th,coins);
  S.coins+=coins;S.stats.chores+=n;if(!mine)S.stats.helped=(S.stats.helped||0)+n;
  if(mine){c.n=c.n&&c.gap<=gap(S)?c.n+1:1;c.gap=0;c.best=Math.max(c.best,c.n);S.stats.chain=c.best}
  credit(S,th.room,n);tell(S,'chore',th,{who,coins,n});
  E('chore',S,{thing:th,coins,note:mine?(c.n-1)%33:null,n,who});
  if(!mine)return;
  E('chain',S,{n:c.n});const r=T.chain.at[c.n];
  if(c.n===33){if(!c.full){c.full=1;pay(S,r);E('chainfull',S);
      for(const p of S.npc)if(isKid(p)&&free(p)){p.path=[];p.pose='idle';p.mood='love';p.busy='listen';p.listen=T.chain.hush}}}
  else if(r){pay(S,r);if(c.n===8)bark(S,'chain8');if(c.n===16)S.n.spring=T.chain.spring}}
const gap=S=>T.chain.gap+(S.home.garland?T.chain.garland:0);
function credit(S,id,n){const r=S.rooms[id];if(r){r.n+=n;r.day+=n}}
/* a room where work was done and nothing is left lights up */
function shining(S){for(const id in S.rooms){const r=S.rooms[id];if(r.n<(r.shines?T.shine.again:T.shine.need)||W.calm(S,id))continue;
    if(S.items.some(i=>i.room===id&&!i.free))continue;
    let dirty=false;for(const k in S.st)if(S.st[k].room===id&&S.st[k].dirty)dirty=true;if(dirty)continue;
    const c=Math.min(T.shine.max,r.n)+(S.home.geran?T.shine.geran:0);
    r.n=0;r.shineAt=S.now;r.shines++;S.stats.shine=(S.stats.shine||0)+1;pay(S,c);E('shine',S,{room:id,coins:c});bark(S,'sparkle')}}

/* ---------- what happens when somebody gets there ---------- */
const who2body=(S,who)=>who===S.who?S.n:npc(S,who)||S.n;
const drop=(S,th)=>{const i=S.items.indexOf(th);if(i>=0)S.items.splice(i,1);if(th.find){S.got.find=th.find;E('find',S,{id:th.find,thing:th})}};
/* tools only shorten Dasha's own work */
const quick=(S,who)=>who===S.who?1-T.mop*level(S,'mop'):1;
function clean(S,who,th,sec,anim,payment){return who2body(S,who).carry?'full':[sec*quick(S,who),()=>{if(th.type==='item')drop(S,th);else if(th.dirty)th.dirty=0;else return;chore(S,th,{who,pay:payment})},anim]}
function act(S,who,th){const m=ask(S,'act',who,th);if(m!==undefined)return m;
  if(th.type==='item'){const d=SN.itemKinds[th.k];if(!d)return[1,()=>{drop(S,th);chore(S,th,{who})},'kneel'];
    if(!d.take)return clean(S,who,th,d.sec,d.anim,d.pay);
    const b=who2body(S,who),C=b.carry;if(C&&(C.k!==d.take||C.n>=cap(S,d.take)))return'full';
    return[d.sec,()=>{const c=b.carry||(b.carry={k:d.take,n:0,list:[]});c.n++;c.list.push(th.k);drop(S,th);credit(S,th.room,1);
      if(b===S.n)S.stats['carry_'+c.k]=Math.max(S.stats['carry_'+c.k]||0,c.n);E('pick',S,{carry:c,thing:th})},d.anim]}
  if(th.type==='station'&&th.def.act)return th.def.act(S,who,th);
  return null}

/* ---------- walking and working: Dasha, helpers, everybody on day 40 ---------- */
const WIDE=14;
function stand(S,b,th){
  if(th.type==='station'){const d=S.P.stations[th.id].stand;return{x:th.x+d[0],y:th.y+d[1]}}
  if(th.sx!=null)return{x:th.sx,y:th.sy};
  const r=W.def(S.P,th.room),lo=r?r.x+8:8,hi=r?r.x+r.w-8:SN.W-8;let s=b.x<th.x?-1:1;
  if(th.x+s*WIDE<lo||th.x+s*WIDE>hi)s=-s;
  return{x:th.x+s*WIDE,y:th.y+1}}
const alive=(S,th)=>th.type==='item'?S.items.includes(th):th.type==='npc'?S.npc.includes(th)&&!!(th.need||th.offer):th.type==='pop'?S.pops.includes(th):true;
/* she walks from toy to toy, and runs when the way is long or the list is */
const hurries=(S,b)=>b.path.length>0&&!S.spec.walk&&(S.q.length>=T.run.queue||b.far>T.run.far);
const speed=(S,b)=>b===S.n?Math.min(T.run.top,((S.spec.walk||T.walk)+T.shoes*level(S,'shoes'))*(b.hurry?T.run.k:1)*(b.boost>0?T.coffee.k:1)*(b.spring>0?T.chain.springK:1))*b.pace:(b.run||b.sp)*b.pace;
function walk(b,sp,dt){let d=sp*dt,went=0;b.climb=0;
  while(d>1e-9&&b.path.length){const q=b.path[0],k=q.link==='ladder'?T.ladder:q.link==='hall'?T.hall:1,dx=q.x-b.x,dy=q.y-b.y,m=hyp(dx,dy),can=d*k;if(Math.abs(dx)>1)b.dir=dx>0?1:-1;if(q.link==='ladder')b.climb=1;
    if(m<=can){b.x=q.x;b.y=q.y;b.path.shift();d-=m/k;went+=m}else{b.x+=dx/m*can;b.y+=dy/m*can;went+=can;d=0}}
  b.mv=b.path.length||went>.01?1:0;b.ph+=went/(b.hurry?11:7)}

/* a mess that can be done with empty hands and leaves them empty */
const plain=th=>th.type==='item'?!(SN.itemKinds[th.k]||{}).take:th.type==='station'?!!th.dirty:th.type==='npc'?!th.hands&&th.need!=='bed':false;
/* seconds until a machine is ready */
const ready=th=>th.type==='station'&&th.state==='run'&&th.def.patient?th.t:Infinity;
/* the first thing in the list is a machine still running: do something useful meanwhile and come back.
   Commands are never lost, and nobody stands in front of a washing machine while the floor is wet */
function meanwhile(S,b,q){const t=ready(q[0]);if(t===Infinity||q.length<2||act(S,b.who||S.who,q[0])!=='wait')return false;
  const eta=b.cur?0:W.dist(S.P,b,stand(S,b,q[0]))/speed(S,b);if(t-eta<T.waitFor)return false;
  for(let i=1;i<q.length;i++)if(plain(q[i])&&alive(S,q[i])&&Array.isArray(act(S,b.who||S.who,q[i]))){q.unshift(q.splice(i,1)[0]);return true}
  if(t-eta>3&&q[1]!==q[0]&&alive(S,q[1])&&Array.isArray(act(S,b.who||S.who,q[1]))){q.push(q.shift());return true}
  return false}

/* ---------- a generous pair of hands: walking is not the game ----------
   stretch   she stops as soon as she can reach, not when her toes touch the mark
   neighbour one tap does the mess and up to two of the same kind beside it, in one stop
   sweep     what lies on her way is picked up without stopping: more of what she carries, and with
             empty hands anything a foot can push together. Not where somebody sleeps: there every noise is chosen */
const hush=S=>!!S.m.quiet;
function stretch(S,b,th){let d=0,x=b.x,y=b.y;for(const p of b.path){d+=hyp(p.x-x,p.y-y);x=p.x;y=p.y}b.far=d;
  const l=b.path,e=l[l.length-1],o=l[l.length-2]||b,m=e?hyp(e.x-o.x,e.y-o.y):0,r=th.type==='item'?T.reach[0]:T.reach[1];if(!e||e.link||m<1)return;
  if(m<=r){if(l.length<2){l.length=0}return}e.x-=(e.x-o.x)/m*r;e.y-=(e.y-o.y)/m*r}
const loose=(S,i)=>!i.free&&!i.roll&&!(i.type!=='item')&&!S.npc.some(p=>p.job&&p.job.thing===i);
function neighbour(S,th,q){if(hush(S)||q.length>=T.queue||(q[0]&&q[0].type==='npc'))return null;const n=th.by===S.n?th.turn+1:1;if(n>T.near.most)return null;
  const d=SN.itemKinds[th.k]||{},from=n>1?th.from:th;if(!d.near&&!d.take)return null;
  if(d.take){if(!cap(S,d.take))return null;let k=(S.n.carry?S.n.carry.n:0)+1;for(const o of q)if(o.type==='item'&&(SN.itemKinds[o.k]||{}).take===d.take)k++;if(k>=cap(S,d.take))return null}
  let best=null,bd=T.near.r;for(const i of S.items){if(i===th||i.k!==th.k||i.room!==th.room||!loose(S,i)||q.includes(i))continue;const e=hyp(i.x-from.x,i.y-from.y);if(e<bd){bd=e;best=i}}
  if(best){best.by=S.n;best.turn=n;best.from=from;best.tapAt=-9}return best}
function sweep(S,b,to){if(hush(S)||S.phase!=='day'||S.who!=='dasha')return;const C=b.carry;let kept=0;                       // room for what is in the list is not given away
  if(C)for(const o of S.q)if(o.type==='item'&&(SN.itemKinds[o.k]||{}).take===C.k)kept++;
  for(const i of S.items){if(i===to||Math.abs(i.x-b.x)>T.sweep||Math.abs(i.y-b.y)>T.sweep||!loose(S,i))continue;const d=SN.itemKinds[i.k]||{};
    if(C?!(d.take===C.k&&C.n+kept-(S.q.includes(i)?1:0)<cap(S,C.k)):!d.pass)continue;const a=act(S,S.who,i);if(!Array.isArray(a))continue;a[1]();E('sweep',S,{thing:i});return}}

/* one step of body b with its list q */
function work(S,b,q,dt){const me=b===S.n,who=b.who||S.who;
  if(b.job){const j=b.job,th=j.thing;j.t+=dt;if(th.type!=='npc')th.ring=SN.clamp(j.t/j.sec,0,1);
    if(j.t<j.sec)return;
    b.job=null;b.cur=null;b.anim='idle';if(th.type!=='npc')th.ring=0;q.shift();
    if(alive(S,th)){const near=me&&th.type==='item'?neighbour(S,th,q):null;j.fn();if(me&&S.chain.n)S.chain.gap=Math.min(S.chain.gap,Math.max(0,gap(S)-T.chain.keep));if(near&&!alive(S,th))q.unshift(near)}
    return}
  while(q.length&&!alive(S,q[0])){q.shift();b.cur=null;b.path=[]}
  const th=q[0];
  if(!th){b.cur=null;walk(b,speed(S,b),dt);b.anim=pose(b);return}
  if(b.cur!==th||hyp(b.cx-th.x,b.cy-th.y)>6){
    if(meanwhile(S,b,q)){b.cur=null;return work(S,b,q,dt)}
    b.cur=th;b.cx=th.x;b.cy=th.y;b.idle=0;b.path=W.route(S.P,b,stand(S,b,th));if(me)stretch(S,b,th)}
  if(me)b.hurry=hurries(S,b);
  walk(b,speed(S,b),dt);b.anim=pose(b);if(me&&b.path.length)sweep(S,b,th);
  if(b.path.length)return;
  const a=act(S,who,th);
  if(Array.isArray(a)){b.idle=0;b.job={thing:th,sec:a[0]/(b.hand||1)*(me&&th.by===S.n?T.near.k:1),t:0,fn:a[1],anim:a[2]||'kneel'};b.anim=b.job.anim;b.mv=0;
    if(Math.abs(th.x-b.x)>2)b.dir=th.x>b.x?1:-1;E('start',S,{thing:th,sec:b.job.sec,who});return}
  if(a==='wait'&&ready(th)<Infinity){if(!b.idle){b.idle=1;E('wait',S,{thing:th})}
    if((b.look=(b.look||0)-dt)<=0){b.look=.25;if(meanwhile(S,b,q)){b.cur=null;b.idle=0}}
    return}
  q.shift();b.cur=null;if(a&&me)refuse(S,a,th)}
const pose=b=>b.mv?b.climb?'climb':b.carry?'carry':b.run>70||b.hurry?'run':'walk':b.pose||'idle';
/* say.<why>; until the words have a line of their own for it, the nearest one that exists */
const LIKE={washfirst:'full',needstove:'full',many:'busy',needbear:'later',needfood:'nofood',nothungry:'nofood'};
function refuse(S,why,th){while(why&&!SN.has('say.'+why))why=LIKE[why]||(why==='nothing'?null:'nothing');why=why||'nothing';E('refuse',S,{why,thing:th});if(why==='full')bark(S,'fullhands')}

/* ---------- touch ---------- */
/* where a thing can be hit: a circle on the body and one of 16 on the bubble */
function hit(S,th){
  if(th.type==='station'){const d=S.P.stations[th.id];return{x:th.x+d.hit[0],y:th.y+d.hit[1],r:d.hit[2],bx:th.x+d.bub[0],by:th.y+d.bub[1]}}
  if(th.type==='npc'){const h=SN.cast&&SN.cast.H?SN.cast.H(th.who):T.H[th.who]||56,lie=th.asleep||th.bed||th.need==='tantrum';
    return{x:th.x,y:th.y-(lie?10:h*.42),r:lie?14:SN.clamp(h*.3,11,18),bx:SN.clamp(th.x,14,SN.W-14),by:th.y-h-14}}
  return{x:th.x,y:th.y-(th.sx!=null?0:6),r:th.r||12,bx:th.x,by:th.y-34}}
const rank=th=>th.instant?0:th.type==='npc'||th.type==='pop'?1:th.type==='item'||th.dirty?2:3;
function at(S,x,y,rad=14){let best=null,bs=Infinity;
  const look=th=>{const h=hit(S,th);let d=hyp(h.x-x,h.y-y)-h.r;if(th.bubble)d=Math.min(d,hyp(h.bx-x,h.by-y)-16);
    if(d>rad)return;const s=d+rank(th)*1.5;if(s<bs){bs=s;best=th}};
  for(const p of S.npc)if(p.need||p.instant||p.offer)look(p);
  for(const p of S.pops)look(p);
  if(S.phase==='day')for(const i of S.items)look(i);
  for(const id in S.st){const s=S.st[id];if(s.instant||s.bubble||(S.phase==='day'&&act(S,S.who,s)!==null))look(s)}
  return best}

/* will this be refused for certain? Then say so now, not after a walk through the whole house */
function foresee(S,th){
  if(!S.q.length){const a=act(S,S.who,th);return typeof a==='string'&&!(a==='wait'&&ready(th)<Infinity)?a:null}
  const C=handsAfter(S);if(!C)return null;const k=C.k,n=C.n;
  if(th.type==='item'){const t=(SN.itemKinds[th.k]||{}).take;return k!==t||n>=cap(S,t)?'full':null}
  return th.type==='station'&&th.dirty?'full':null}
function queue(S,th){if(S.q.length>=T.queue)return false;S.q.push(th);th.tapAt=S.now;E('queue',S,{thing:th});return true}

function tap(S,x,y,rad){if(S.held||S.phase==='over'||S.phase==='evening')return null;
  const th=at(S,x,y,rad);
  if(!th){if(!S.q.length&&!S.n.job&&y>-20&&y<SN.H+20)S.n.path=W.route(S.P,S.n,W.floor(S.P,x,y));return null}
  if(ask(S,'tap',th)===true)return th;
  const i=S.q.lastIndexOf(th),again=th.type==='station'&&!th.dirty;
  if(i>=0&&S.now-th.tapAt<T.doubleTap)return th;
  /* a mess: tapped again means "no". A station: "once more", unless it was the last word */
  if(i>=0&&(!again||(i===S.q.length-1&&!(i===0&&S.n.job)))){unqueue(S,i);return th}
  if(S.q.length>=T.queue){refuse(S,'many',th);return th}
  const why=foresee(S,th);if(why)refuse(S,why,th);else queue(S,th);
  return th}
/* the finger slides over messes; x0,y0 = where it was a moment ago, so that a quick swipe skips nothing */
function swipe(S,x,y,x0,y0){if(S.held||S.phase!=='day')return null;let last=null;
  const n=x0==null?1:Math.min(12,Math.max(1,Math.ceil(hyp(x-x0,y-y0)/10)));
  for(let i=1;i<=n;i++){const px=n===1?x:SN.lerp(x0,x,i/n),py=n===1?y:SN.lerp(y0,y,i/n);let best=null,bd=6;
    const look=th=>{const h=hit(S,th),d=hyp(h.x-px,h.y-py)-h.r;if(d<bd){bd=d;best=th}};
    for(const o of S.items)look(o);for(const id in S.st)if(S.st[id].dirty)look(S.st[id]);
    if(best&&!S.q.includes(best)&&S.q.length<T.queue&&!foresee(S,best)){queue(S,best);last=best}}
  return last}
function unqueue(S,i){const th=S.q[i];if(!th)return;S.q.splice(i,1);
  if(i===0){const n=S.n;if(th.type!=='npc')th.ring=0;n.job=null;n.cur=null;n.path=[];n.mv=0;n.idle=0;n.anim='idle'}
  E('unqueue',S,{thing:th})}
const clear=S=>{while(S.q.length)unqueue(S,S.q.length-1)};

/* ---------- machines ---------- */
function run(S,s,sec){s.state='run';s.t=s.d=sec;s.ring=0;s.bubble=null;E('machine',S,{st:s,state:'run'})}
function machines(S,dt){for(const id in S.st){const s=S.st[id];
    if(s.state==='run'){s.t-=s.def.patient?dt*S.fast:dt;const busy=S.n.job&&S.n.job.thing===s;if(!busy)s.ring=SN.clamp(1-s.t/s.d,0,1);
      if(s.t<=0){s.t=0;s.ring=0;s.state='done';if(s.def.done)s.def.done(S,s);E('machine',S,{st:s,state:'done'})}}
    if(s.def.step)s.def.step(S,s,dt)}}

/* ---------- the step ---------- */
const isKid=p=>p.who==='max'||p.who==='ruby'||p.who==='coco';
function step(S,dt){if(S.held||S.phase==='over')return;if(dt>.05)dt=.05;
  const n=S.n,day=S.phase==='day',c=S.chain;S.now+=dt;
  if(day){S.t+=dt;c.gap+=dt;if(c.n&&c.gap>gap(S)){c.n=0;E('chain',S,{n:0})}}
  if(n.boost>0)n.boost-=dt;if(n.spring>0)n.spring-=dt;
  let own=false;for(const m of S.on)if(m.work&&m.work(S,dt)===true){own=true;break}
  if(!own)work(S,n,S.q,dt);
  if(S.held)return;
  machines(S,dt);if(S.held)return;
  for(const m of S.on)if(m.step){m.step(S,dt);if(S.held)return}
  if(day)today(S,dt);else if(S.phase==='evening')dusk(S,dt);else night(S,dt);
  /* small talk is for the day; when the lamps go out, only what belongs to going to bed is said */
  if((S.idle=n.job||S.q.length?0:S.idle+dt)>T.bark.idle||S.now-S.said>T.bark.idle)if(day)bark(S,'idle')}

function today(S,dt){
  director(S,dt);
  if((S.tick-=dt)<=0){S.tick=.2;shining(S);goal(S)}
  S.left=count(S);const sp=S.spec,done=S.total?SN.clamp(1-S.left/S.total,0,1):1,r=sp.tod||[0,0];
  /* the sun follows the work more than the clock, and never goes back */
  const want=SN.lerp(r[0],r[1],S.relaxed||!sp.star?done:.6*done+.4*SN.clamp(S.t/sp.star,0,1));
  S.tod+=SN.clamp(want-S.tod,0,dt*.06);
  /* 's18' or {id,at}: a string has a method called at, so ask what it is first */
  const mid=sp.scene&&sp.scene.mid,own=typeof mid==='object';if(mid&&!S.mid&&done>=(own&&mid.at!=null?mid.at:.5)&&!S.n.job){S.mid=1;show(S,'scene',own?mid.id:mid);return}
  if(sp.lim&&!S.relaxed&&!S.fainted&&S.t>sp.lim){S.fainted=1;E('faint',S);bark(S,'faint')}
  if(S.left>0||S.n.job)return;
  for(const m of S.on)if(m.ready&&m.ready(S)===false)return;
  evening(S)}

/* the last chore is done: the clock stops for good, the star is decided */
function evening(S){const sp=S.spec;goal(S,1);
  S.star=!S.fainted&&(!sp.star||S.relaxed||S.t<=sp.star)?1:0;
  S.phase='evening';S.eve=0;S.dusk=S.tod;S.q.length=0;S.n.cur=null;S.n.path=[];S.n.idle=0;if(S.n.carry){E('drop',S,{carry:S.n.carry});S.n.carry=null}
  S.n.boost=0;S.chain.gap=0;
  for(const p of S.npc)if(p.busy==='listen'){p.busy=null;p.pose=null;p.mood=null}
  tell(S,'evening');E('evening',S);
  if(sp.mini)show(S,'mini',sp.mini.id||sp.mini,r=>{S.stats.mini=r&&r.score;if((sp.mini.id||sp.mini)==='seek')pay(S,Math.round((r&&r.score||0)*8))},sp.mini.opts)}
function dusk(S,dt){S.eve+=dt;S.tod=Math.max(S.tod,SN.lerp(S.dusk,1,SN.ease.io(SN.clamp(S.eve/T.bed.dusk,0,1))));
  if(S.eve>=T.bed.dusk){S.tod=1;S.phase='bed';S.still=0;tell(S,'bedtime');bark(S,'bedtime')}}
/* the night ends when every mechanic lets it, after two seconds of nothing */
function night(S,dt){for(const m of S.on)if(m.night&&m.night(S)===false){S.still=0;return}
  if((S.still+=dt)>=T.bed.still){S.phase='over';E('over',S,{result:result(S)})}}

/* stop the world and show something. With nobody to show it, it is over at once with an average result */
function show(S,ev,id,done,opts){S.held++;let over=false;const fin=r=>{if(over)return;over=true;S.held=Math.max(0,S.held-1);if(done)done(r||{score:.6})};
  if(SN.heard(ev))E(ev,S,{id,opts:opts||{},done:fin});else fin({score:.6})}

/* ---------- the day's small goal and the result ---------- */
function goal(S,end){const g=S.goal;if(!g.k)return;g.have=S.stats[g.k]||0;const max=g.max||g.n===0,ok=max?g.have<=g.n:g.have>=g.n;
  if(ok&&!g.ok&&!max)E('goal',S);g.ok=ok;if(end)g.end=1}
/* the heart of a lullaby is won after dark, so the goal is looked at once more */
function result(S){goal(S,1);const star=!S.relaxed&&S.star?1:0,moon=S.relaxed&&S.star?1:0,heart=S.goal.k&&S.goal.ok?1:0;
  return{star,moon,heart,time:S.t,coins:S.coins,bonus:(S.fainted?0:T.day)+(star||moon?T.star:0)+(heart?T.heart:0),scan:S.scan,tree:S.got.tree||0,disguise:S.got.disguise||null,find:S.got.find||null,stats:S.stats,fainted:S.fainted}}

/* ---------- talk ----------
   bark.<trigger>.<who> in js/text; at most one at a time. Uses its own random numbers, so that new
   lines never change how a day goes. The listener shows SN.lines(key)[i] over npc. */
const WHERE={'mansion-winter':'winter'};
/* one of them has two names and one voice */
const VOICE={arkasha:'robot'};
/* small talk is about nothing, or about the place; and Coco, once she has a word, says it */
const topics=(S,on)=>on!=='idle'?[on]:['idle',WHERE[S.P.id]||S.P.id,...(S.spec.n>=25?['mama']:[])];
const heard={};
function bark(S,on,who,force){if(S.held||(!force&&S.now-S.said<T.bark.gap))return null;
  if(on==='idle'&&S.now-S.said<T.bark.idle)return null;
  const about=topics(S,on),keys=w=>about.map(t=>'bark.'+t+'.'+(VOICE[w]||w)).filter(SN.has);
  let l=[];if(who)l=[who];else{l.push(S.who);for(const p of S.npc)if(!p.asleep||on==='lastAsleep')l.push(p.who)}
  l=l.filter(w=>keys(w).length);if(on==='idle'&&!l.length){S.said=S.now-T.bark.gap;return null}
  if(l.length>1)l=l.filter(w=>w!==S.spoke);if(!l.length)return null;
  const w=l[Math.floor(S.talk()*l.length)],all=[];for(const k of keys(w))SN.lines(k).forEach((_,i)=>all.push([k,i]));
  /* what was heard least comes first, over all the days of this visit: a joke is told again only when all the others are */
  const least=Math.min(...all.map(([k,j])=>heard[k+j]||0)),was=S.barked=S.barked||{},few=all.filter(([k,j])=>(heard[k+j]||0)===least),fresh=few.filter(([k,j])=>was[w]!==k+j),from=fresh.length?fresh:few,[key,i]=from[Math.floor(S.talk()*from.length)];was[w]=key+i;heard[key+i]=(heard[key+i]||0)+1;
  S.said=S.now;S.spoke=w;S.idle=0;const p=w===S.who?S.n:npc(S,w);E('bark',S,{who:VOICE[w]||w,key,i,npc:p,room:p?W.room(S.P,p.x,p.y):null});return key}

/* ---------- a sensible next step ----------
   For the pointing hand of the first days, for the test player and for posed pictures.
   With something queued already it thinks on from the end of the list: what will be in her hands then? */
function handsAfter(S){let H=S.n.carry,poured=0;const Z=undefined;
  for(const o of S.q){const k=H?H.k:null,d=o.type==='item'?SN.itemKinds[o.k]||{}:null;
    if(d&&d.take){if(k&&k!==d.take)return Z;H={k:d.take,n:(H?H.n:0)+1,list:(H&&H.list||[]).concat(o.k)}}
    else if(d||o.type==='station'&&o.dirty)continue;
    else if(o.type==='pop'){if(/^(gift|jam|bear|scarf|suitcase|garland|shirt)$/.test(o.k)||k&&o.k!=='lantern')return Z;continue}
    else if(o.type==='npc'){if(o.tied||o.hen)continue;if(o.need==='tea'&&k==='tea'){H=H.n>1?{k:'tea',n:H.n-1,list:[]}:null;continue}
      if(o.need==='bored'||o.need==='cuddle'||o.need==='tantrum'||o.need==='dark'||o.need==='bed')continue;
      if(o.need==='bottle'&&k==='bottle')H=null;else if(o.need==='nappy'&&!k)H={k:'trash',n:1,list:['nappy']};else return Z}
    else if(o.type!=='station')return Z;
    else if(o.k==='coffee')continue;
    else if(o.k==='kettle'&&!k&&S.m.tea){const w=S.npc.filter(p=>p.need==='tea').length;if(!w)return Z;H={k:'tea',n:Math.min(w,cap(S,'tea')),list:[]}}
    else if(k==='clothes'&&(o.k==='washer'||o.k==='washtub')||k==='trash'&&o.k==='bin'||k==='basket'&&!H.wet&&!H.stiff&&o.k==='wardrobe'||k==='glass'&&(o.k==='sink'||o.k==='dish')||k==='food'&&o.k==='stove'||k==='plates'&&o.k==='dish'||k==='dinner'&&o.k==='table')H=null;
    else if(!k&&o.k==='dryer'&&o.state==='done')H={k:'basket',n:o.n,list:[]};
    else if(!k&&o.k==='washer'&&o.state==='done'&&!st(S,'line'))continue;
    else if(!k&&o.k==='warmer'){if(o.state==='idle'&&!poured++)continue;H={k:'bottle',n:1,list:[]}}
    else return Z}
  return H}
const wash=th=>th.k==='washer'||th.k==='dryer'||th.k==='line';
function hint(S,skip){if(S.held||S.phase==='evening'||S.phase==='over')return null;
  const own=S.n.carry,C=S.q.length?handsAfter(S):own;if(C===undefined)return null;
  S.n.carry=C;try{return choose(S,skip,C)}finally{S.n.carry=own}}
function choose(S,skip,C){const last=S.q[S.q.length-1],from=last||S.n;let best=null,bs=Infinity;
  const urgent=!C&&S.npc.some(p=>p.need&&p.hands);  // a hungry baby needs free hands, not a pile of shirts
  const more=k=>C&&C.k===k&&C.n<cap(S,k)&&S.items.some(i=>i.k===k&&!S.q.includes(i));
  const try1=th=>{if(S.q.includes(th)||(skip&&skip.includes(th))||wash(th)&&!C&&S.q.some(wash))return;
    if(th.wish==='scarf'&&!(C&&C.k==='scarf')||!Array.isArray(act(S,S.who,th)))return;
    let d=W.dist(S.P,from,stand(S,from,th));
    if(th.type==='npc'||th.type==='pop')d*=.5-.3*th.ring;
    /* full hands close the room to everything else: first what can be done with empty ones */
    if(th.type==='item'&&!C&&!plain(th)&&S.items.some(i=>i.room===th.room&&plain(i)&&!i.free&&!S.q.includes(i)))d+=70;
    if(urgent&&th.type==='item'&&!plain(th))d+=150;
    if(th.type==='station'){if(th.k==='coffee'){if(S.n.boost>0||S.left<6||C)return;d+=30}
      else if(((th.k==='washer'||th.k==='washtub')&&more('clothes'))||(th.k==='bin'&&more('trash'))||(th.k==='stove'&&C&&C.k==='food'&&S.items.some(i=>(SN.itemKinds[i.k]||{}).take==='food'&&!S.q.includes(i)&&Array.isArray(act(S,S.who,i)))))d+=250;
      else if(th.k==='stove'&&th.state==='done'&&!C)d=d*.3-60;                    // what is ready comes before what could be begun
      else if(th.warn||th.k==='warmer')d*=.3;else if(C&&!th.dirty)d*=.6}
    if(d<bs){bs=d;best=th}};
  for(const p of S.npc)if(p.need||p.tied)try1(p);for(const p of S.pops)try1(p);
  if(S.phase==='day')for(const i of S.items)if(!i.free)try1(i);
  for(const id in S.st)try1(S.st[id]);
  return best}

/* how much was carried in one go, for the hearts */
SN.on('pick',({S,carry:c})=>{if(S&&c&&S.n.carry===c)S.stats['carry_'+c.k]=Math.max(S.stats['carry_'+c.k]||0,c.n||1)});

SN.sim={begin,step,tap,swipe,at,hit,unqueue,clear,act,spawn,trouble,pay,chore,result,hint,
  hold(S){S.held++},free(S){S.held=Math.max(0,S.held-1)},
  /* for mechanics */
  soon,body,person,npc,st,send,need,soothe,mayNeed,isFree:free,isKid,work,walk,pose,stand,alive,queue,after:handsAfter,run,show,bark,refuse,clean,drop,credit,count,actionable,
  cap,level,loads,between,pick,shuffle,who2body};
})(globalThis.SN=globalThis.SN||{});
