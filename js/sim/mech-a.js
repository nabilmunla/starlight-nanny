/* Mechanics one: photographers, the vase, disguises, the inspection, on air, the swell, Bosun, the line
   and the rain, helpers, darkness, decorations. DESIGN 7.7, 7.9, 7.11-7.16, 7.23, days 9, 12 and 16.
   (Pets and the parrot are in family.js.)

   HOW A DAY ASKS FOR THEM (all optional)
     paps:4                      photographers; in chapters 1 and 2 one of them is Tim
     vase:3                      how often the Baron tries. S.vase = patches; save it after the day
     disguise:'palm' | {id,at}   P.disguise[id] {x,y,room}; without that place any free spot will do
     inspect:3 | {n,rooms:['bath'],who:'editor'|'zoya',first,every}
     onair:1                     the cameraman walks about; pay is double where he stands
     gull:1                      at how many of the meals Bosun lands
     helpers:['max','ruby']      gloria rex max ruby tim violetta zoya captain; robot works unasked
     deco:5 | {n,room,peek:0}    garlands; Max comes peeking unless peek is 0
     frost:1                     washing comes in from the line stiff
     events:[{at,ev:'swell',every}, {at,ev:'rain'}, {at,ev:'dark'}, {at,ev:'dark',fuses:4}]
   A place with a `line` and no dryer dries on the line, whatever the day says.

   COUNTERS for hearts, in S.stats
     photo soaked | vase (broken) vaseSaved | disguise | inspect inspectBad | air | gull (stolen) shoo |
     wet (rained on) dry (taken in in time) | asked | lanterns (lit within 30 s) fuse (mistakes) | deco peek

   TO DRAW
     S.pops   k 'pap' {up,who,v,wet,ring}   k 'lantern' {lit}   k 'fuse'   k 'gift' = the box of garlands
              k 'garland' {ghost:1 = still to be hung}   k 'shirt' = frozen washing by the stove
              Violetta: {k:1 (items.pop passes it on as her size), icon:'disguise', who:'violetta', disguise:id, anim}.
              Beside her stands a hidden npc 'disguise', which is what the finger hits and the queue holds.
     S.m.inspect.card {room,who,t,d} or null    the card with the room's icon, t of d seconds left
     S.rooms[id].air 1    the red lamp          S.rooms[id].lit 1   has its light back in the dark
     S.m.swell.horizon -1..1   the horizon leans before the ship does; S.tilt follows 2 s later
     S.m.rain.state dry|cloud|rain              S.rain stays under .3 while the cloud is only coming
     line     state idle|run|done|wet|in; n on the line, in = taken in under the awning; bubble 'rain' = take it in
     helper   offer=1 and bubble 'hand': rested and has something to do; ring without a bubble: how rested

   FOR OTHER MECHANICS
     Wet washing is a carry {k:'basket',n,wet:1}: whoever fills it (a washtub), the line takes it.
     SN.item / SN.station with by:['rex'] is a helper's work too; to:['woodpile'] = where he carries it (take kinds).
     'swell' {dir,in} comes once, `in` seconds before the lean. 'stop' {on} on the train is a swell without warning.
   EXTRA EVENTS: onair{room|null}, gull state land|shoo|stole|gone, deco{n,left}, peek{ok,npc}, fuse{ok} */
(function(SN){'use strict';
const T=SN.tune, G=SN.sim, W=SN.world, hyp=Math.hypot, clamp=SN.clamp, E=(n,S,d)=>SN.emit(n,Object.assign({S},d));
/* balance, in seconds, units and coins */
const A=SN.tuneA={
  pap:{first:12, every:[16,23], ring:14, tim:18, sec:.6, pay:3, fine:5},
  vase:{first:14, every:[22,32], ring:9, catbed:1.4, pay:2},
  disguise:{first:[18,28], stay:25, nervous:5, sec:.8, pay:10},
  inspect:{first:18, every:35, notice:12, look:2.5, fresh:3, pay:6},
  air:{stay:[15,22]},
  swell:{warn:2, lean:2.5},
  gull:{ring:8, pay:2},
  line:{max:6, dry:12, hang:.5, take:.4, thaw:6, saved:2},
  rain:{warn:6, fall:14, soak:1.2, gap:26},
  helper:{jobs:3, rest:35, rocker:5, sp:90, hand:.8, robot:6},
  dark:{flick:1.4, self:45, fuse:1.4, one:.7, lantern:.6, quick:30, n:4},
  deco:{carry:3, first:14, every:[22,28], ring:6, errand:25}};

/* ---------- shared ---------- */
const inc=(S,k,n=1)=>S.stats[k]=(S.stats[k]||0)+n;
const has=(spec,ev)=>(spec.events||[]).some(e=>e.ev===ev);
const cut=(l,o)=>{const i=l.indexOf(o);if(i>=0)l.splice(i,1)};
const inner=S=>S.P.rooms.filter(r=>!r.out&&W.open(S,r.id));
const pop=(S,o)=>{const p=Object.assign({id:'p'+(++S.uid),type:'pop',v:0,born:S.t,need:null,ring:0,bubble:null},o);if(!p.room)p.room=W.room(S.P,p.x,p.y);S.pops.push(p);return p};
const place=(S,id)=>{const p=W.spot(S,null,id,true)||W.anywhere(S,id);return{x:p.x,y:p.y,room:id}};
const messes=(S,id)=>{let n=0;for(const i of S.items)if(i.room===id&&!i.free)n++;for(const k in S.st)if(S.st[k].room===id&&S.st[k].dirty)n++;return n};
/* somebody of the house has something to do for a moment, and is let go again */
const seize=(p,why)=>{p.busy=why;p.pose=null;p.seat=null;p.mood=null;p.path=[];p.play=0};
const release=p=>{p.busy=null;p.pose=null;p.mood=null;p.instant=0;p.bubble=null;p.ring=0;p.wait=1};
/* a line from somebody who is not one of the household (a face in the hedge, a palm) */
function say(S,on,who,at){const key='bark.'+on+'.'+who;if(S.held||!SN.has(key))return;S.said=S.now;S.spoke=who;
  E('bark',S,{who,key,i:Math.floor(S.talk()*SN.lines(key).length),npc:at,room:at.room})}
/* the words may get a line of their own for this later */
const why=(own,other)=>SN.has('say.'+own)?own:other;

/* ---------- photographers ---------- */
SN.mech('pap',{on:(spec,S)=>spec.paps>0&&!!(S.P.hedge&&S.P.hedge.length),
  init(S){const n=S.spec.paps;S.m.pap={n,i:0,t:A.pap.first,tim:S.spec.ch===1||S.spec.ch===2?Math.floor(S.rnd()*n):-1}},
  left(S){let n=S.m.pap.n;for(const p of S.pops)if(p.k==='pap'&&!p.done)n++;return n},
  later:S=>S.m.pap.n,
  hurry:S=>S.m.pap.n>0&&rise(S),
  evening(S){for(const p of S.pops)if(p.k==='pap')duck(p,0)},
  step(S,dt){const m=S.m.pap,day=S.phase==='day';
    if(day&&m.n>0&&(m.t-=dt)<=0&&(S.pops.filter(p=>p.k==='pap').length>1||!rise(S)))m.t=1;
    for(const p of S.pops.slice()){if(p.k!=='pap')continue;
      if(p.done){if((p.wait-=dt)<=0&&(p.up-=dt*2.2)<=0)cut(S.pops,p);continue}
      p.up=Math.min(1,p.up+dt*2);if(S.n.job&&S.n.job.thing===p)continue;
      p.ring+=dt/((p.who?A.pap.tim:A.pap.ring)*S.slow);
      if(S.q[0]===p)p.ring=Math.min(p.ring,.97);           // he can hear her coming and cannot focus
      if(p.ring>=1){duck(p,.8);S.scan++;inc(S,'photo');G.pay(S,-Math.min(A.pap.fine,S.coins),p);E('pap',S,{state:'flash',thing:p});
        if(p.who)say(S,'photo','tim',p);else G.bark(S,'photo',null,true)}}},
  tap(S,th){if(th.k==='pap'&&th.done)return true},
  act(S,who,th){if(th.k!=='pap')return;if(th.done)return null;
    return[A.pap.sec,()=>{duck(th,1.3);th.wet=1;inc(S,'soaked');E('pap',S,{state:'soaked',thing:th});G.chore(S,th,{who,pay:A.pap.pay});
      if(th.who)say(S,'soaked','tim',th);else G.bark(S,'soaked')},'hose']}});
const duck=(p,wait)=>{p.done=p.free=1;p.wait=wait;p.bubble=null;p.ring=0};
function rise(S){const m=S.m.pap,l=S.P.hedge.filter(h=>!S.pops.some(p=>p.k==='pap'&&hyp(p.x-h.x,p.y-h.y)<20));if(!l.length)return false;
  const h=G.pick(S,l),p=pop(S,{k:'pap',x:h.x,y:h.y,sx:h.sx,sy:h.sy,room:W.room(S.P,h.sx,h.sy),r:20,v:Math.floor(S.rnd()*3),up:0,bubble:'camera'});
  if(m.i++===m.tim)p.who='tim';m.n--;m.t=G.between(S,A.pap.every);E('pap',S,{state:'rise',thing:p});return true}

/* ---------- the Baron and the vase ---------- */
const shelf=S=>G.st(S,'vaseshelf');
const active=m=>m.state==='come'||m.state==='push';
SN.mech('vase',{on:(spec,S)=>spec.vase>0&&!!shelf(S),
  init(S){const s=shelf(S),v=S.P.vase,c=v&&v.cat;s.state='idle';s.push=0;
    S.m.vase={n:S.spec.vase,t:A.vase.first,state:'away',p:0,k:0,tries:0,cat:G.npc(S,'baron')||G.person(S,'baron'),
      at:c?{x:c[0],y:c[1]}:{x:s.x+(s.x>SN.W/2?-22:22),y:s.y+2},x:v?v.x:s.x}},
  left:S=>S.m.vase.n+(active(S.m.vase)?1:0), later:S=>S.m.vase.n,
  hurry(S,last){const m=S.m.vase;if(m.state==='come')return true;if(!m.n||m.state!=='away')return false;
    if(prowl(S))return true;if(last&&++m.tries>8){m.n--;m.tries=0;return true}return false}, // he is taken today; the vase may live
  evening(S){const m=S.m.vase;if(m.state!=='away'){release(m.cat);m.state='away';shelf(S).push=0}},
  step(S,dt){const m=S.m.vase,b=m.cat,s=shelf(S);if(S.phase!=='day')return;
    if(m.state==='away'){if(m.n>0&&(m.t-=dt)<=0&&!prowl(S))m.t=1}
    else if(m.state==='come'){if(b.path.length)return;m.state='push';m.p=m.k=0;b.instant=1;b.bubble='vase';b.pose='sit';b.mood='sly';b.dir=m.x>b.x?1:-1;
      E('vase',S,{state:'warn',n:0,npc:b});G.bark(S,'vaseWarn',null,true)}
    else if(m.state==='push'){m.p+=dt/(A.vase.ring*S.slow*(S.home.catbed?A.vase.catbed:1));b.ring=Math.min(1,m.p);
      if(m.paw>0&&(m.paw-=dt)<=0)b.pose='sit';
      const k=Math.min(3,Math.floor(m.p*4));if(k>m.k){m.k=s.push=k;m.paw=.7;b.pose='push';E('vase',S,{state:'warn',n:k,npc:b})}
      if(m.p>=1){release(b);b.busy='vase';b.pose='sit';b.mood='sly';m.state='look';m.t=1.8;m.n=0;s.state='broken';s.push=0;S.vase=Math.min(9,S.vase+1);inc(S,'vase');
        G.spawn(S,'shards',{at:{x:s.x,y:s.y+13,room:s.room},force:1});E('vase',S,{state:'broken',npc:b});G.bark(S,'vaseBreak',null,true)}}
    else if(m.state==='look'){if((m.t-=dt)<=0)stalk(S,34)}
    else if(m.state==='go'&&!b.path.length){release(b);m.state='away';m.t=G.between(S,A.vase.every)}},
  tap(S,th){const m=S.m.vase;if(th!==m.cat||m.state!=='push')return;const b=m.cat;
    release(b);shelf(S).push=0;inc(S,'vaseSaved');E('vase',S,{state:'saved',npc:b});G.chore(S,b,{pay:A.vase.pay});G.bark(S,'vaseSaved',null,true);stalk(S,58);return true}});
function prowl(S){const m=S.m.vase,b=m.cat;if(!G.isFree(b)||shelf(S).state==='broken')return false;seize(b,'vase');G.send(S,b,m.at,64);m.state='come';m.n--;return true}
/* off, insulted, to another room */
function stalk(S,sp){const m=S.m.vase,b=m.cat,l=inner(S).filter(r=>r.id!==b.room);b.busy='vase';b.mood='flat';m.state='go';if(l.length)G.send(S,b,W.anywhere(S,G.pick(S,l).id),sp);b.mood='flat'}

/* ---------- bad disguises ---------- */
SN.item('kiss',{sec:.9,anim:'dust',pay:2,noise:3});
SN.mech('disguise',{on:spec=>!!spec.disguise,
  init(S){const o=S.spec.disguise,d=typeof o==='object'?o:{id:o},id=d.id,P=S.P.disguise&&S.P.disguise[id];S.m.disguise={id,at:P||null,state:'soon',t:d.at==null?G.between(S,A.disguise.first):d.at,shy:0,pop:null,npc:null,left:0,talk:0}},
  left:S=>S.m.disguise.state==='soon'||S.m.disguise.state==='here'?1:0,
  later:S=>S.m.disguise.state==='soon'?1:0,
  hurry(S){const m=S.m.disguise;if(m.state==='soon'){appear(S);return true}
    if(m.state==='here'&&!m.nervous){m.nervous=1;m.left=Math.min(m.left,A.disguise.nervous*S.slow);G.bark(S,'disguise',null,true)}
    return m.state==='here'},                                 // an empty, tidy house: everybody looks at the palm
  evening(S){const m=S.m.disguise;if(m.state==='here')flee(S,90)},
  step(S,dt){const m=S.m.disguise,p=m.pop;
    if(m.state==='soon'){if(S.phase!=='day'||(m.t-=dt)>0)return;
      if(m.at&&m.shy<10&&W.room(S.P,S.n.x,S.n.y)===m.at.room){m.shy+=dt;return} // never while she is looking
      appear(S)}
    else if(m.state==='here'){
      if((m.talk-=dt)<=0){m.talk=11;G.bark(S,'disguise')}
      if(S.q.includes(m.npc))return;                          // once found, she holds her breath
      if((m.left-=dt)<=0){E('disguise',S,{id:m.id,state:'missed',thing:p});kiss(S,p);flee(S,84)}}
    else if(m.state==='sneeze'){p.p=Math.min(1,p.p+dt/.95);if(p.p>=1)flee(S,150)}
    else if(m.state==='flee'){G.walk(p,m.sp,dt);if(!p.path.length){cut(S.pops,p);m.state='gone'}}},
  tap(S,th){const m=S.m.disguise;if(!m.pop||th!==m.pop)return;if(m.state==='here'&&!S.q.includes(m.npc)&&S.q.length<T.queue)G.queue(S,m.npc);return true},
  act(S,who,th){const m=S.m.disguise;if(!m.npc||th!==m.npc)return;
    return[A.disguise.sec,()=>{const p=m.pop;cut(S.npc,m.npc);m.state='sneeze';p.anim='sneeze';p.p=0;S.got.disguise=m.id;inc(S,'disguise');
      E('disguise',S,{id:m.id,state:'caught',thing:p});G.chore(S,m.npc,{who,pay:A.disguise.pay});say(S,'caught','violetta',p)},'dust']}});
function appear(S){const m=S.m.disguise,at=m.at||place(S,G.pick(S,inner(S)).id),o={x:at.x,y:at.y,room:at.room};
  m.pop=pop(S,Object.assign({k:1,icon:'disguise',who:'violetta',disguise:m.id,free:1,r:.01,dir:at.x>SN.W/2?-1:1,anim:'idle',path:[],ph:0},o));
  m.npc=G.body(Object.assign({id:'disguise',who:'disguise',type:'npc',k:'disguise',own:1,hidden:1,offer:1,ring:0,bubble:null,need:null,busy:'pose',asleep:0,face:'sly'},o));S.npc.push(m.npc);
  m.state='here';m.left=A.disguise.stay*S.slow;m.talk=4;E('disguise',S,{id:m.id,state:'here',thing:m.pop})}
function flee(S,sp){const m=S.m.disguise,p=m.pop;cut(S.npc,m.npc);m.state='flee';m.sp=sp;p.anim=sp>100?'run':'walk';p.p=null;p.path=W.route(S.P,p,{x:S.P.entry[0],y:S.P.entry[1]})}
/* lipstick on the wall, where one can reach it */
function kiss(S,p){const r=W.def(S.P,p.room),d=(S.P.dust||[]).find(d=>d.room===p.room&&!S.items.some(i=>hyp(i.x-d.x,i.y-d.y)<14));
  G.spawn(S,'kiss',{force:1,at:d?{x:d.x,y:d.y,sx:d.sx,sy:d.sy,room:d.room}:r&&!r.out?{x:p.x,y:r.floor[0]-24,sx:p.x,sy:r.floor[0]+10,room:p.room}:{x:p.x,y:p.y,room:p.room}})}

/* ---------- the inspection ---------- */
const tidy=(S,id)=>!S.items.some(i=>i.room===id&&!i.free&&S.t-i.born>A.inspect.fresh)&&!Object.values(S.st).some(s=>s.room===id&&s.dirty);
SN.mech('inspect',{on:spec=>!!spec.inspect,
  init(S){const o=typeof S.spec.inspect==='object'?S.spec.inspect:{n:+S.spec.inspect},l=o.rooms?o.rooms.filter(id=>W.def(S.P,id)):null;
    S.m.inspect={list:l,n:l?l.length:Math.min(o.n||3,inner(S).length),who:o.who||(S.spec.ch===6?'zoya':'editor'),t:o.first==null?A.inspect.first:o.first,every:o.every||A.inspect.every,
      state:'wait',card:null,seen:[],p:null,mine:0,sent:0,quick:0,rest:0}},
  left:S=>S.m.inspect.n+(S.m.inspect.card?1:0), later:S=>S.m.inspect.n,
  /* nothing to do and the house clean: in she comes, and it will be a good day for both */
  hurry(S){const m=S.m.inspect;if(m.state==='wait'&&m.n>0){m.quick=1;m.t=0;return true}
    if(m.state==='card'){m.card.t=Math.min(m.card.t,2);if(m.p&&m.p.path.length)m.p.run=Math.max(m.p.run||0,130)}
    return!!m.card},
  evening(S){const m=S.m.inspect;if(m.p&&m.p.busy==='inspect')bye(S)},
  step(S,dt){const m=S.m.inspect,p=m.p,c=m.card;
    if(m.rest>0&&(m.rest-=dt)<=0&&p&&p.busy==='inspect'&&!c){if(m.n)release(p);else bye(S)}
    if(m.out){if(!p.path.length){cut(S.npc,p);m.out=0;m.p=null}return}
    if(S.phase!=='day')return;
    if(m.state==='wait'){if(m.n>0){G.soon(S,'inspect',m.t,m.t-dt);if((m.t-=dt)<=0)announce(S)}return}
    if(m.state==='card'){c.t-=dt;
      if(!m.sent){if(G.isFree(p)||p.busy==='inspect'||p.busy==='play'){const r=W.def(S.P,c.room),to={x:r.x+r.w*.5,y:SN.lerp(r.floor[0],r.floor[1],.4)};seize(p,'inspect');m.rest=0;
          G.send(S,p,to,clamp(W.dist(S.P,p,to)/Math.max(1.2,c.t-.6),26,130));m.sent=1}}
      else if(!p.path.length&&c.t>0)p.pose='hips';
      if(c.t<=0&&(m.sent&&!p.path.length||c.t<-12)){m.state='look';m.t=0;p.pose='write'}
      return}
    m.t+=dt;const ok=tidy(S,c.room),j=S.n.job;
    if(ok?m.t>.8:m.t>A.inspect.look*S.slow+(j&&j.thing.room===c.room?2:0))verdict(S,ok)}});
function announce(S){const m=S.m.inspect,open=inner(S).filter(r=>!m.seen.includes(r.id)),some=open.filter(r=>{const n=messes(S,r.id);return n>0&&n<4});
  const room=m.list?m.list[m.seen.length]:G.pick(S,some.length?some:open.length?open:inner(S)).id,d=m.quick?3:A.inspect.notice*S.slow;
  m.p=G.npc(S,m.who);if(!m.p){m.p=G.person(S,m.who,{x:S.P.entry[0],y:S.P.entry[1]});m.mine=1}
  m.n--;m.seen.push(room);m.sent=m.quick=0;m.state='card';m.card={room,who:m.who,t:d,d};E('inspect',S,{room,ok:null,in:d,npc:m.p})}
function verdict(S,ok){const m=S.m.inspect,p=m.p,room=m.card.room;m.card=null;m.state='wait';m.t=Math.max(4,m.every-A.inspect.notice);m.rest=2;p.pose=ok?'clap':'think';p.mood=ok?'love':'o';
  E('inspect',S,{room,ok,npc:p});if(ok){inc(S,'inspect');G.pay(S,A.inspect.pay,p)}else inc(S,'inspectBad');
  G.bark(S,ok?'inspectOk':'inspectBad',m.who,true)}
function bye(S){const m=S.m.inspect,p=m.p;release(p);if(!m.mine)return;p.busy='inspect';m.out=1;G.send(S,p,{x:S.P.entry[0],y:S.P.entry[1]},52)}

/* ---------- on air ---------- */
const lampOff=S=>{const m=S.m.air;if(m.room&&S.rooms[m.room])S.rooms[m.room].air=0;m.room=null;E('onair',S,{room:null,npc:m.p})};
SN.mech('air',{on:spec=>!!spec.onair,
  init(S){S.m.air={p:G.npc(S,'cameraman')||G.person(S,'cameraman'),room:null,next:null,t:3}},
  evening(S){const m=S.m.air;if(m.room)lampOff(S);if(m.p.busy==='film')release(m.p)},
  step(S,dt){const m=S.m.air,p=m.p;if(S.phase!=='day')return;
    if(m.next){if(p.busy!=='film'){m.next=null;return}if(p.path.length)return;
      m.room=m.next;m.next=null;m.t=G.between(S,A.air.stay);S.rooms[m.room].air=1;p.pose='photo';E('onair',S,{room:m.room,npc:p});G.bark(S,'onair');return}
    if((m.t-=dt)>0)return;
    if(!G.isFree(p)&&p.busy!=='film'){m.t=1;return}
    /* he goes where something is going on */
    const old=m.room;if(old)lampOff(S);let l=[];for(const r of inner(S))if(r.id!==old)for(let i=Math.min(4,messes(S,r.id))*2;i>=0;i--)l.push(r);
    if(!l.length)l=inner(S);const r=G.pick(S,l);seize(p,'film');m.next=r.id;G.send(S,p,{x:r.x+r.w*(S.rnd()<.5?.22:.78),y:r.floor[1]-6},56)},
  pay(S,th,c){return S.m.air.room&&th.room===S.m.air.room?c*2:c},
  chore(S,th,o){if(o.who===S.who&&S.m.air.room&&th.room===S.m.air.room)inc(S,'air',o.n)}});

/* ---------- the swell ---------- */
const ROUND={toys:1,ball:1,apple:1,apples:1,suitcase:1,ornament:1};
SN.mech('swell',{on:(spec,S)=>has(spec,'swell')||S.P.id==='train',
  init(S){S.m.swell={state:'calm',t:0,dir:S.rnd()<.5?1:-1,horizon:0,k:1}},
  event(S,e){if(e.ev==='swell')swell(S,A.swell.warn)},
  evening(S){const m=S.m.swell;if(m.state==='warn')m.state='calm';for(const i of S.items)i.roll=null},
  step(S,dt){const m=S.m.swell;
    if(m.state==='warn'){m.horizon=m.dir*Math.min(1,1-m.t/A.swell.warn+.1);if((m.t-=dt)<=0){m.state='lean';m.t=0;roll(S,m.dir)}}
    else if(m.state==='lean'){const u=Math.min(1,(m.t+=dt)/A.swell.lean);S.tilt=m.dir*m.k*SN.ease.io(Math.min(1,u/.3,(1-u)/.35));m.horizon=m.dir*Math.max(Math.abs(S.tilt),1-u);
      if(u>=1){m.state='calm';S.tilt=m.horizon=0}}
    else if(S.tilt)S.tilt=0;else m.horizon=0;
    for(const i of S.items){const r=i.roll;if(!r)continue;
      if(held(S,i)){i.roll=null;i.room=W.room(S.P,i.x,i.y);continue}      // caught!
      r.t=Math.min(1,r.t+dt/r.d);const u=r.t<.5?2*r.t*r.t:1-Math.pow(2-2*r.t,2)/2;i.x=SN.lerp(r.x0,r.x1,u);i.y=SN.lerp(r.y0,r.y1,u);if(r.t>=1)i.roll=null}}});
const held=(S,i)=>!!(S.n.job&&S.n.job.thing===i)||S.npc.some(p=>p.job&&p.job.thing===i);
function swell(S,warn,dir,k){const m=S.m.swell;if(m.state!=='calm'||S.phase!=='day')return;m.dir=dir||-m.dir;m.k=k||1;m.state='warn';m.t=warn;E('swell',S,{dir:m.dir,in:warn});if(warn)G.bark(S,'swell')}
SN.on('stop',({S,on})=>{if(S&&S.m&&S.m.swell)swell(S,0,on?1:-1,.6)});
/* the next room on the same deck that way, or null: there is only a wall */
function beside(S,r,dir){let best=null,bd=Infinity;const c=r.x+r.w/2;
  for(const o of S.P.rooms)if(o!==r&&W.open(S,o.id)&&Math.abs(o.floor[1]-r.floor[1])<14&&!W.calm(S,o.id)){const d=(o.x+o.w/2-c)*dir;if(d>0&&d<bd){bd=d;best=o}}
  return best}
function roll(S,dir){const go=S.items.filter(i=>(ROUND[i.k]||(SN.itemKinds[i.k]||{}).roll)&&!held(S,i)&&W.def(S.P,i.room)),used=S.items.filter(i=>!go.includes(i)).map(i=>[i.x,i.y]);
  const free=s=>!used.some(u=>Math.abs(u[0]-s[0])<18&&Math.abs(u[1]-s[1])<18);
  for(const i of go){const r=W.def(S.P,i.room),o=beside(S,r,dir);let l=o?S.P.spots.filter(s=>s[2]===o.id&&free(s)):[],to=null;
    if(l.length)to=G.pick(S,l);else{l=S.P.spots.filter(s=>s[2]===r.id&&(s[0]-i.x)*dir>20&&free(s));if(l.length)to=l.reduce((a,b)=>b[0]*dir>a[0]*dir?b:a)}
    if(!to){used.push([i.x,i.y]);continue}
    used.push(to);i.room=to[2];i.roll={x0:i.x,y0:i.y,x1:to[0],y1:to[1],t:0,d:1.1+hyp(to[0]-i.x,to[1]-i.y)/260}}}

/* ---------- Bosun ----------
   He robs the plate, so he has to put the meal back a step: the one place where this file writes
   into the kitchen's state (S.m.cook.cur). Without a kitchen he only sits on his mast. */
const toServe=S=>{const c=S.m.cook;return c?c.next.filter(e=>!e.r.to).length+(c.cur&&!c.cur.r.to&&/need|cook|serve|candles/.test(c.cur.state)?1:0):0};
SN.mech('gull',{on:spec=>!!spec.gull||(spec.cast||[]).includes('bosun'),
  init(S){const h=S.P.mast||[SN.W*.5,-46],p=G.npc(S,'bosun')||G.person(S,'bosun',{x:h[0],y:h[1]});p.own=1;p.x=h[0];p.y=h[1];p.hidden=S.P.mast?0:1;p.anim='idle';p.dir=1;
    S.m.gull={n:Math.min(+S.spec.gull||0,toServe(S)),p,home:h,state:'away',t:0,cur:0}},
  left:S=>S.m.gull.n+S.m.gull.cur, later:S=>S.m.gull.n, busy:S=>S.m.gull.cur>0,
  evening(S){const m=S.m.gull;if(m.state!=='away')off(S,'gone')},
  step(S,dt){const m=S.m.gull,p=m.p,t=G.st(S,'table');
    if(m.state==='away'){m.n=Math.min(m.n,toServe(S));return}
    if(m.state==='wait'){if((m.t-=dt)>0)return;m.state='fly';m.t=0;p.hidden=0;p.anim='fly';m.from=[p.x,p.y];
      const z=S.P.stations[t.id].size;/* on the front rim at one end, below the faces: where the chair is free, otherwise the end that Dasha is not hiding */
      const w=z?z[0]*.5:44,sat=d=>S.npc.some(o=>o!==p&&o.busy==='eat'&&Math.abs((o.path.length?o.path[o.path.length-1]:o).x-t.x-d*w)<12),a=sat(-1),b=sat(1);
      m.to=[t.x+(a!==b?a?1:-1:S.n.x>t.x||S.n.x===t.x&&t.x>SN.W/2?-1:1)*(z?z[0]*.39:30),t.y-(z?z[1]*.34:14)];p.z=t.y+6;p.dir=m.to[0]>p.x?1:-1;E('gull',S,{state:'land',npc:p});return}
    if(m.state==='fly'||m.state==='off'){m.t=Math.min(1,m.t+dt/.6);const u=SN.ease.out(m.t);p.x=SN.lerp(m.from[0],m.to[0],u);p.y=SN.lerp(m.from[1],m.to[1],u);if(m.t<1)return;
      if(m.state==='off'){m.state='away';p.anim='idle';p.z=null;p.hidden=S.P.mast?0:1;return}
      m.state='sit';p.anim='idle';p.dir=t.x>p.x?1:-1;p.instant=1;p.bubble='gull';p.ring=0;G.bark(S,'gull');return}
    p.ring=Math.min(1,p.ring+dt/(A.gull.ring*S.slow));p.anim=p.ring>.6?'eat':'idle';
    if(t.state!=='eat')off(S,'gone');                          // they were quicker
    else if(p.ring>=1){const c=S.m.cook.cur,s=G.st(S,'stove');inc(S,'gull');
      if(c&&s){c.state='cook';c.hot=c.stir=0;s.state='done';s.warn=s.ring=0;s.bubble=null;t.state='idle';t.ring=0;t.bubble=null;if(c.r.candles)S.extra++}
      for(const o of S.npc)if(o.busy==='eat'){o.busy=null;o.pose=null;o.mood=null;o.oops=1.6;o.wait=1.6}
      off(S,'stole');G.bark(S,'gull','bosun',true)}},
  tap(S,th){const m=S.m.gull;if(th!==m.p||m.state!=='sit')return;const p=m.p;inc(S,'shoo');off(S,'shoo');G.chore(S,p,{pay:A.gull.pay});G.bark(S,'gull',S.who,true);return true}});
function off(S,state){const m=S.m.gull,p=m.p;p.instant=0;p.bubble=null;p.ring=0;m.cur=0;m.state='off';m.t=0;m.from=[p.x,p.y];m.to=m.home;p.anim='fly';p.hidden=0;p.dir=m.to[0]>p.x?1:-1;E('gull',S,{state,npc:p})}
SN.on('eat',({S})=>{const m=S&&S.m&&S.m.gull;if(m&&m.n>0&&m.state==='away'){m.n--;m.cur=1;m.state='wait';m.t=.1}});

/* ---------- rain ---------- */
SN.mech('rain',{on:spec=>has(spec,'rain'),
  init(S){S.m.rain={state:'dry',t:0,rest:0,wet:0}},
  /* a shower needs a pause before it, or the washing would never dry */
  heeds:(S,e,at)=>e.ev==='rain'?S.m.rain.state==='dry'&&at>=S.m.rain.rest:undefined,
  event(S,e){const m=S.m.rain;if(e.ev!=='rain'||m.state!=='dry'||S.t<m.rest)return;m.state='cloud';m.t=A.rain.warn*S.slow;m.d=m.t;E('rain',S,{on:true,in:m.t});G.bark(S,'rain',null,true)},
  evening(S){const m=S.m.rain;if(m.state!=='dry'){m.state='dry';E('rain',S,{on:false})}},
  step(S,dt){const m=S.m.rain;
    if(m.state==='cloud'){S.rain=.28*(1-m.t/m.d);if((m.t-=dt)<=0){m.state='rain';m.t=A.rain.fall;m.wet=0}}
    else if(m.state==='rain'){m.wet+=dt;S.rain=Math.min(1,S.rain+dt);if((m.t-=dt*S.fast)<=0){m.state='dry';m.rest=S.t+A.rain.gap;E('rain',S,{on:false})}}
    else if(S.rain>0)S.rain=Math.max(0,S.rain-dt/2)}});
const cloud=S=>!!S.m.rain&&(S.m.rain.state==='cloud'||(S.m.rain.state==='rain'&&S.m.rain.wet<A.rain.soak));
const pours=S=>!!S.m.rain&&S.m.rain.state==='rain';

/* ---------- the clothesline ----------
   washer (or washtub) -> wet basket -> line -> dry basket -> wardrobe. In a shower the washing gets
   wet and starts again; taken in while the cloud is coming, it goes back up by itself. */
const line=S=>G.st(S,'line'), drying=S=>A.line.dry*(1-T.wash*G.level(S,'wash'));
const room4=s=>s.state==='done'?A.line.max:A.line.max-s.n-s.in; // dry washing is taken down in exchange
SN.station('line',{patient:1,init(S,s){s.in=0}});
SN.mech('line',{on:(spec,S)=>!!line(S)&&!G.st(S,'dryer'),
  init(S){line(S).in=0;S.m.line={fire:S.spec.frost||(S.spec.x&&S.spec.x.frost)?['fire','stove','fireplace'].map(k=>G.st(S,k)).find(Boolean)||null:null}},
  left(S){let n=line(S).in;for(const p of S.pops)if(p.stiff)n+=p.stiff;return n},
  hurry:()=>false,
  step(S,dt){const s=line(S),w=G.st(S,'washer'),on=s.state==='run'||s.state==='done',near=S.q[0]===s||(S.n.job&&S.n.job.thing===s);
    if(pours(S)&&on&&S.m.rain.wet>A.rain.soak+(near?3:0)){inc(S,'wet',s.n);s.state='wet';s.t=0;s.ring=0;E('machine',S,{st:s,state:'wet'})}
    else if(S.m.rain&&S.m.rain.state==='dry'){
      if(s.state==='wet')G.run(S,s,drying(S));
      else if(s.state==='in'){s.n=s.in;s.in=0;if(s.was==='done'){s.state='done'}else{const t=s.t;G.run(S,s,drying(S));s.t=Math.min(s.d,Math.max(.5,t))}}}
    s.bubble=s.state==='done'?'basket':s.state==='run'&&cloud(S)?'rain':null;
    if(w&&w.state==='done'&&room4(s)<=0)w.bubble=null;
    for(const p of S.pops)if(p.stiff&&!p.bubble){p.ring=Math.min(1,p.ring+dt*S.fast/A.line.thaw);if(p.ring>=1){p.ring=0;p.free=0;p.bubble='basket'}}},
  act(S,who,th){if(th.type!=='station'&&!th.stiff)return;const b=G.who2body(S,who),C=b.carry;
    if(th.stiff)return!th.bubble?why('thaw','wait'):C?'full':[.4,()=>{cut(S.pops,th);basket(S,b,th,th.stiff)},'kneel'];
    if(th.k==='line')return hang(S,b,th,C);
    if(th.k==='washer'){if(th.state!=='done'||C)return;const n=Math.min(th.n,room4(line(S)));if(n<=0)return why('linebusy','dryerbusy');
      return[.4,()=>{const k=Math.min(th.n,n);th.n-=k;if(!th.n){th.state='idle';th.bubble=null}E('machine',S,{st:th,state:'take'});basket(S,b,th,k).wet=1},'kneel']}
    if(C&&C.stiff&&th===S.m.line.fire)return[.4,()=>{b.carry=null;E('drop',S,{carry:C,thing:th});const i=S.pops.filter(p=>p.stiff).length,x=th.x+(th.x>SN.W/2?-1:1)*(26+i*15),r=W.def(S.P,th.room);
        pop(S,{k:'shirt',v:1,free:1,stiff:C.n,room:th.room,r:13,x:r?clamp(x,r.x+14,r.x+r.w-14):x,y:G.stand(S,b,th).y+4})},'kneel'];
    if(th.k==='wardrobe'&&C&&C.k==='basket'&&(C.wet||C.stiff))return C.wet?why('linefirst','wait'):why('thaw','wait')}});
const basket=(S,b,th,n)=>{b.carry={k:'basket',n,list:[]};E('pick',S,{carry:b.carry,thing:th});return b.carry};
function hang(S,b,s,C){const sec=A.line;
  if(C&&C.wet){                                               // up it goes; what is dry comes down in exchange
    if(s.state!=='done'&&s.n+s.in&&C.n>room4(s))return s.state==='run'?'wait':'later';
    return[sec.hang,()=>{const dry=s.state==='done'?s.n:0,n=C.n;if(dry){s.n=0;s.state='idle'}b.carry=null;E('drop',S,{carry:C,thing:s});
      if(pours(S)){if(s.state==='wet')s.n+=n;else{if(s.state==='run'){s.in=s.n;s.n=0;s.was='run'}else if(s.state==='idle'){s.was='run';s.t=drying(S)}else if(s.was==='done'){s.was='run';s.t=drying(S)}s.in+=n;s.state='in'}}
      else if(s.state==='in'){s.in+=n;s.was='run';s.t=drying(S)}
      else if(s.n){const t=(s.t*s.n+drying(S)*n)/(s.n+n);s.n+=n;s.t=t;s.d=drying(S)}
      else{s.n=n;G.run(S,s,drying(S))}
      if(dry)down(S,b,s,dry)},'hang']}
  if(s.state==='done'&&!C)return[sec.take,()=>{const n=s.n;s.n=0;s.state='idle';s.bubble=null;E('machine',S,{st:s,state:'take'});down(S,b,s,n)},'hang'];
  if((s.state==='run'||s.state==='done')&&cloud(S))return[sec.hang,()=>{if(s.state!=='run'&&s.state!=='done')return;s.was=s.state;s.in=s.n;s.n=0;s.state='in';s.ring=0;s.bubble=null;inc(S,'dry',s.in);G.chore(S,s,{pay:sec.saved,who:b.who||S.who})},'hang'];
  if(C)return'full';
  return s.state==='run'?'wait':s.state==='idle'?why('nowash','needclothes'):'later'}
function down(S,b,s,n){const c=basket(S,b,s,n);if(S.m.line.fire){c.stiff=1;G.bark(S,'frost')}}

/* ---------- helpers ----------
   Dasha asks; they salute and do up to three things of their own kind, then rest. */
const DOES={max:['toys','ball','cable','apple'],ruby:['bed','bunk','clothes'],rex:['trash'],gloria:['dust','kiss','vanity'],violetta:['dust','kiss'],captain:['puddle','sand'],tim:[],zoya:[],robot:['puddle','mud','sand'],arkasha:['puddle','mud','sand']};
const TO={clothes:['washer','washtub'],trash:['bin'],food:['stove']}, AUTO={robot:1,arkasha:1};
const target=(S,k)=>{const d=SN.itemKinds[k]||{};for(const t of d.to||TO[d.take]||[]){const s=G.st(S,t);if(s)return s}return null};
const does=(who,k,d)=>(DOES[who]||[]).includes(k)||!!(d&&d.by&&d.by.includes(who));
const ready=(S,who,th)=>!!th&&Array.isArray(G.act(S,who,th));
/* everything this person could begin now: lists of things, the first decides how near it is */
function jobs(S,who){const m=S.m.helpers,out=[],busy=th=>S.q.includes(th)||m.l.some(h=>h.list.includes(th)),at=k=>G.st(S,k);
  for(const i of S.items){const d=SN.itemKinds[i.k];if(!d||i.free||i.roll||!does(who,i.k,d)||busy(i))continue;
    if(d.take==='food'&&!d.to){const r=G.recipe&&G.recipe(S);if(!r||r.state!=='need'||!r.need.some(n=>n.k===i.k&&!n.got))continue}
    if(!d.take)out.push([i]);else if(target(S,i.k))out.push([i,target(S,i.k)])}
  for(const id in S.st){const s=S.st[id];if(s.dirty&&does(who,s.k,s.def)&&!busy(s)&&ready(S,who,s))out.push([s])}
  if(who==='gloria'&&S.spec.n>=29){const c=G.npc(S,'coco');if(c&&c.need==='cuddle'&&!busy(c))out.push([c])}
  if(who==='zoya'){const s=at('stove'),t=at('table'),d=at('dish')||at('sink');
    if(s&&s.foam>0&&!busy(s))out.push([s]);else if(s&&t&&s.state==='done'&&!busy(s)&&ready(S,who,s)&&S.m.cook&&S.m.cook.cur&&!S.m.cook.cur.r.to)out.push([s,t]);
    if(t&&d&&t.state==='plates'&&!busy(t))out.push([t,d])}
  if(who==='tim'){const f=at('fuse'),s=at('line'),w=at('wardrobe');if(f&&f.bubble&&!busy(f)&&ready(S,who,f))out.push([f]);
    if(s&&w&&!busy(s)&&S.m.line&&(s.state==='done'&&!S.m.line.fire||s.bubble==='rain'))out.push(s.state==='done'?[s,w]:[s])}
  return out}
function errand(S,p,l){const d=(a,j)=>W.dist(S.P,a,{x:j[0].x,y:j[0].y}),near=a=>l.reduce((x,y)=>d(a,y)<d(a,x)?y:x),first=near(p),out=[],to=first[0].type==='item'?first[1]:null;
  if(first.length>1&&!to)return first.slice();
  const cap=to?Math.min(A.helper.jobs,G.cap(S,SN.itemKinds[first[0].k].take)||1):A.helper.jobs,kind=j=>to?j[1]===to&&SN.itemKinds[j[0].k].take===SN.itemKinds[first[0].k].take:j.length===1;
  l=l.filter(kind);let a=p;while(l.length&&out.length<cap){const j=near(a);cut(l,j);out.push(j[0]);a=j[0]}
  if(to)out.push(to);return out}
function ask(S,h,l){const p=h.p;h.list=errand(S,p,l);h.t=AUTO[h.who]?.01:.7;h.state='salute';h.work=0;seize(p,'help');p.own=1;p.offer=0;p.bubble=null;p.ring=0;p.mv=0;p.cur=null;p.job=null;p.face='joy';p.anim=AUTO[h.who]?'idle':'salute';
  E('helper',S,{who:h.who,state:'salute',npc:p,n:h.list.length})}
function free(S,h){const p=h.p;h.list.length=0;p.job=p.cur=null;p.own=p.offer=0;p.run=0;p.path=[];if(p.busy==='help')p.busy=null;if(p.bubble==='hand')p.bubble=null;p.pose=null;p.anim='idle';p.wait=1}
/* hands full and nowhere to put it: back on the floor, nothing is ever lost */
function putDown(S,p){const c=p.carry;if(!c)return;p.carry=null;const l=c.list&&c.list.length?c.list:Array.from({length:c.n||0},()=>c.k==='trash'?'trash':'clothes');
  l.forEach((k,i)=>G.spawn(S,k,{force:1,at:W.spot(S,p,null,true)||{x:p.x+(i-1)*12,y:p.y+3,room:p.room}}))}
SN.mech('helpers',{on:spec=>!!(spec.helpers&&spec.helpers.length),
  init(S){S.m.helpers={l:S.spec.helpers.map(who=>({who,p:G.npc(S,who)||null,state:'rest',t:AUTO[who]?4:0,list:[],look:0,any:null,work:0}))}},
  evening(S){for(const h of S.m.helpers.l)if(h.p){if(h.p.carry)h.p.carry=null;if(h.p.own)free(S,h);h.p.offer=0;if(h.p.bubble==='hand')h.p.bubble=null;if(h.state==='rest')h.p.ring=0;h.state='rest';h.t=1e9}},
  step(S,dt){if(S.phase!=='day')return;const rest=A.helper.rest-(S.home.rocker?A.helper.rocker:0);
    for(const h of S.m.helpers.l){const p=h.p=G.npc(S,h.who);if(!p)continue;const auto=AUTO[h.who];
      if(h.state==='salute'){if((h.t-=dt)<=0){h.state='work';p.run=auto?46:A.helper.sp;p.hand=A.helper.hand;if(!auto)G.bark(S,'helper',h.who,true)}continue}
      if(h.state==='work'){h.work+=dt;const l=h.list;
        for(let i=l.length-1;i>0;i--)if(l[i].type==='item'&&S.q.includes(l[i]))l.splice(i,1); // she will do that one herself
        const q=S.n.job&&S.n.job.thing;
        if(q&&q===l[0]&&q.type==='station'){p.job=p.cur=null;p.path=[];p.mv=0;p.anim='idle';continue} // two at one stove make two dinners: she waits, then looks again
        G.work(S,p,l,dt);p.room=W.room(S.P,p.x,p.y);p.face=p.job?'smile':'joy';
        const c=p.carry,meal=c&&(c.k==='dinner'||c.k==='plates'||c.k==='jar');if(h.work>40&&!meal){l.length=0;p.job=null}
        if(l.length||p.job)continue;
        if(meal){const t=(c.to||(c.k==='dinner'?['table']:['dish','sink'])).map(k=>G.st(S,k)).find(Boolean);if(t){l.push(t);continue}}
        putDown(S,p);free(S,h);h.state='rest';h.t=auto?A.helper.robot:rest;E('helper',S,{who:h.who,state:'done',npc:p});continue}
      const idle=G.isFree(p)||p.busy==='play';
      if(h.state==='rest'){
        if((h.t-=dt)<=0){h.state='ready';h.look=0;if(!p.need&&!p.instant)p.ring=0;E('helper',S,{who:h.who,state:'rested',npc:p})}
        else if(!auto&&idle&&!p.bubble&&!p.instant)p.ring=clamp(1-h.t/rest,.02,.98)}
      if((h.look-=dt)<=0){h.look=.4;const s=G.st(S,'stove');h.any=idle?jobs(S,h.who):[];
        /* with Granny in the kitchen nothing burns, rested or not */
        if(h.who==='zoya'&&idle&&s&&s.warn>0){const l=h.any.filter(j=>j[0]===s);if(l.length){if(p.bubble==='hand')p.bubble=null;ask(S,h,l);continue}}}
      if(h.state!=='ready')continue;
      if(auto){if(idle&&h.any.length&&!p.path.length)ask(S,h,h.any);continue}
      const on=idle&&h.any.length&&!p.need&&(!p.bubble||p.bubble==='hand');p.offer=on?1:0;if(on)p.bubble='hand';else if(p.bubble==='hand')p.bubble=null}},
  tap(S,th){const h=th.type==='npc'&&th.offer&&!th.need&&S.m.helpers.l.find(h=>h.p===th);if(!h||h.state!=='ready')return;
    const l=jobs(S,h.who);if(!l.length){th.offer=0;th.bubble=null;return true}inc(S,'asked');ask(S,h,l);return true}});

/* ---------- darkness ---------- */
const due=S=>S.events.filter(o=>o.e.ev==='dark'&&!o.e.every&&o.at<Infinity);
const KID=['ruby','max','coco'], scare=S=>(S.spec.cast||[]).some(w=>KID.includes(w))?1:0;
const isDark=m=>m.state==='flick'||m.state==='on';
SN.mech('dark',{on:spec=>has(spec,'dark'),
  init(S){S.m.dark={state:'light',t:0,things:[],fuses:null,i:0,n:0,kid:null,asked:0}},
  left(S){const m=S.m.dark,k=scare(S);return due(S).length*(1+k)+(isDark(m)?1+(m.asked?0:k):0)+(m.kid&&m.kid.need==='dark'?1:0)},
  later:S=>due(S).length*(1+scare(S)),
  hurry(S){const m=S.m.dark,l=due(S);if(m.state!=='light')return true;if(!l.length)return false;l[0].at=S.t;return true},
  heeds:(S,e)=>e.ev==='dark'?S.m.dark.state==='light':undefined,
  event(S,e){const m=S.m.dark;if(e.ev!=='dark'||m.state!=='light')return;if(e.every)S.extra+=1+scare(S);m.state='flick';m.t=0;m.want=e.fuses||0;m.asked=0;m.kid=null},
  evening(S){const m=S.m.dark;if(m.state==='light')return;S.dark=0;clearDark(S);m.state='light'},
  step(S,dt){const m=S.m.dark;
    if(m.state==='light')return;m.t+=dt;
    if(m.state==='flick'){S.dark=Math.sin(m.t*17)>.1?.5:.1;if(m.t>=A.dark.flick)lightsOut(S);return}
    if(m.state==='back'){S.dark=Math.max(0,S.dark-dt/.8);if(S.dark<=0){clearDark(S);m.state='light'}return}
    S.dark=Math.min(1,S.dark+dt/.5);S.n.tool='lantern';
    if(m.fuses){const u=(m.t*1.7)%(m.fuses.length-m.i+2.5);m.fuses.forEach((f,j)=>{const on=j>=m.i&&Math.floor(u)===j-m.i;f.bubble=on?'fuse':null;if(f.type==='station')f.state=j<m.i?'done':on?'blink':'off';else f.glow=j<m.i||on?1:0})}
    if(!m.asked&&m.t>3){if(!scare(S)||m.t>20)m.asked=1;else{const k=S.npc.find(p=>KID.includes(p.who)&&G.isFree(p));if(k&&G.mayNeed(S)){m.asked=1;m.kid=k;G.need(S,k,'dark','cuddle');k.pose='shiver';k.mood='sad'}}}
    if(m.t>A.dark.self*S.slow&&!m.things.some(t=>S.q.includes(t)))lightsOn(S,null)},   // somebody has kicked the box
  tap(S,th){const m=S.m.dark;if(m.state!=='on')return;if(th.lit)return true;if(!m.fuses||!m.fuses.includes(th)||S.q.includes(th))return;
    const j=m.fuses.indexOf(th);if(j<m.i)return true;
    if(j===m.i+m.fuses.filter(f=>S.q.includes(f)).length)return;
    inc(S,'fuse');E('fuse',S,{ok:false,thing:th});G.refuse(S,'later',th);return true},
  act(S,who,th){const m=S.m.dark;
    if(th.need==='dark')return[1,()=>{G.soothe(S,th);G.chore(S,th,{who,pay:3})},'hug'];
    if(!m.things.includes(th))return;if(m.state!=='on'||th.lit)return null;
    if(th.k==='lantern')return[A.dark.lantern,()=>{th.lit=th.free=1;th.r=.01;m.n++;light(S,th.room);G.chore(S,th,{who,pay:2});if(m.t<=A.dark.quick*S.slow)S.stats.lanterns=Math.max(S.stats.lanterns||0,m.n);
      if(m.things.every(t=>t.k!=='lantern'||t.lit))lightsOn(S,who)},'kneel'];
    if(!m.fuses)return[A.dark.fuse,()=>{G.chore(S,th,{who,pay:3});lightsOn(S,who)},'wipe'];
    const j=m.fuses.indexOf(th);if(j!==m.i)return j<m.i?null:'later';
    return[A.dark.one,()=>{m.i++;th.lit=th.free=1;const l=inner(S);l.forEach((r,q)=>{if(q*m.fuses.length<m.i*l.length)light(S,r.id)});E('fuse',S,{ok:true,thing:th});G.chore(S,th,{who,pay:2});if(m.i>=m.fuses.length)lightsOn(S,who)},'wipe']}});
const light=(S,id)=>{if(S.rooms[id])S.rooms[id].lit=1};
function lightsOut(S){const m=S.m.dark,l=G.shuffle(S,inner(S).map(r=>r.id)),boxes=Object.values(S.st).filter(s=>s.k==='fuse');m.state='on';m.t=0;m.n=m.i=0;m.fuses=null;m.things=[];
  const n=m.want||(boxes.length>1?boxes.length:0);
  if(n){m.fuses=boxes.length>=n?G.shuffle(S,boxes).slice(0,n):Array.from({length:n},(_,i)=>pop(S,Object.assign({k:'fuse',r:13},place(S,l[i%l.length]))));m.things=m.fuses.slice()}
  else{m.things=l.slice(0,A.dark.n).map(id=>pop(S,Object.assign({k:'lantern',r:13,glow:1},place(S,id))));if(boxes[0]){boxes[0].bubble='fuse';m.things.push(boxes[0])}}
  E('dark',S,{on:true});G.bark(S,'dark',null,true)}
function clearDark(S){const m=S.m.dark;for(const r in S.rooms)S.rooms[r].lit=0;for(const t of m.things){t.bubble=null;if(t.type==='station'){t.state='idle';t.lit=t.free=0}else cut(S.pops,t)}m.things=[];m.fuses=null;if(S.n.tool==='lantern')S.n.tool=null}
function lightsOn(S,who){const m=S.m.dark;m.state='back';m.asked=1;for(const t of m.things){t.bubble=null;t.lit=t.free=1}
  if(m.kid&&m.kid.need==='dark'&&!(S.n.job&&S.n.job.thing===m.kid))G.soothe(S,m.kid);
  E('dark',S,{on:false,who});G.bark(S,'light',null,true)}

/* ---------- decorations, and Max who must not see them ---------- */
const unhung=m=>m.at.filter(p=>p.ghost).length;
const toFetch=(S,m)=>{let n=unhung(m);for(const b of[S.n,...S.npc])if(b.carry&&b.carry.k==='garland')n-=b.carry.n;return n};
SN.mech('deco',{on:spec=>!!spec.deco,
  init(S){const o=typeof S.spec.deco==='object'?S.spec.deco:{n:+S.spec.deco},l=inner(S),r=W.def(S.P,o.room)||['saloon','living','dining'].map(id=>l.find(r=>r.id===id)).find(Boolean)||l[0],n=o.n||5;
    const own=(S.P.deco||[]).filter(d=>!d.room||d.room===r.id),at=[];
    for(let i=0;i<n;i++){const x=r.x+14+(r.w-28)*(i+.5)/n,d=own[i]||{x,y:r.floor[0]-34,sx:x,sy:r.floor[0]+8};at.push(pop(S,{k:'garland',x:d.x,y:d.y,sx:d.sx==null?d.x:d.sx,sy:d.sy==null?r.floor[0]+8:d.sy,room:r.id,r:13,ghost:1,glow:1}))}
    const far=l.filter(q=>q!==r),box=G.st(S,'box')||pop(S,Object.assign({k:'gift',r:14},place(S,(far.length?G.pick(S,far):r).id)));
    const d=S.P.doors.find(d=>d.room===r.id);
    S.m.deco={room:r.id,at,box,door:d?{x:d.at[0],y:d.at[1]}:{x:r.x+r.w/2,y:r.floor[1]},state:o.peek===0?'off':'away',t:A.deco.first,p:null}},
  left:S=>unhung(S.m.deco),
  evening(S){const m=S.m.deco;if(m.p&&/peek|errand/.test(m.p.busy||''))release(m.p);m.state='off'},
  step(S,dt){const m=S.m.deco,p=m.p;if(S.phase!=='day')return;
    const C=S.n.carry;m.box.bubble=toFetch(S,m)>0&&!(C&&C.k==='garland')?'garland':null;m.box.free=m.box.bubble?0:1;if(!S.q.includes(m.box))m.back=0;
    if(m.state==='off')return;
    if(m.state==='away'){if((m.t-=dt)>0)return;m.t=1;
      const secret=unhung(m)||S.m.cook&&(S.m.cook.cur||S.m.cook.next.length),k=G.npc(S,'max');if(!secret||!k||!G.isFree(k))return;
      m.p=k;seize(k,'peek');G.send(S,k,m.door,54);m.state='come'}
    else if(m.state==='come'){if(p.path.length)return;m.state='peek';p.instant=1;p.bubble='eye';p.ring=0;p.pose='tiptoe';p.mood='sly'}
    else if(m.state==='peek'){p.ring=Math.min(1,p.ring+dt/(A.deco.ring*S.slow));if(p.ring<1)return;
      release(p);p.busy='peek';p.mood='joy';const r=W.def(S.P,m.room);G.send(S,p,{x:r.x+r.w/2,y:(r.floor[0]+r.floor[1])/2},60);inc(S,'peek');E('peek',S,{ok:false,npc:p});G.bark(S,'peek','max',true);m.state='in';m.t=4}
    else if(m.state==='in'||m.state==='errand'){if(p.path.length)return;p.pose=m.state==='in'?'cheer':'point';if((m.t-=dt)<=0){release(p);m.state='away';m.t=G.between(S,A.deco.every)}}},
  tap(S,th){const m=S.m.deco;if(th.k==='garland'&&th.type==='pop'&&!th.ghost)return true;
    if(th===m.box&&S.n.carry&&S.n.carry.k==='garland')m.back=1;if(th!==m.p||m.state!=='peek')return;
    const p=m.p;release(p);p.busy='errand';p.mood='joy';E('peek',S,{ok:true,npc:p});G.chore(S,p,{pay:2});G.bark(S,'errand',S.who,true);
    /* as far away as the place allows */
    let best=null,bd=-1;for(const r of S.P.rooms){if(!W.open(S,r.id)||r.id===m.room)continue;const to={x:r.x+r.w*.5,y:r.floor[1]-4},d=W.dist(S.P,p,to);if(d>bd){bd=d;best=to}}
    if(best)G.send(S,p,best,72);m.state='errand';m.t=Math.max(3,A.deco.errand-bd/72);return true},
  act(S,who,th){const m=S.m.deco,b=G.who2body(S,who),C=b.carry,mine=C&&C.k==='garland';
    if(th===m.box){const n=toFetch(S,m);if(mine)return n>0&&C.n<A.deco.carry+G.level(S,'arms')?grab(S,b,th,C):m.back?[.3,()=>{b.carry=null;E('drop',S,{carry:C,thing:th})},'kneel']:'full';
      if(n<=0)return th.type==='pop'?null:undefined;return C?'full':grab(S,b,th,null)}
    if(th.type!=='pop'||th.k!=='garland'||!m.at.includes(th))return;if(!th.ghost)return null;
    if(!mine)return C?'full':'box';
    return[.5,()=>{th.free=1;th.ghost=0;th.glow=0;th.r=.01;if(!--C.n)b.carry=null;else C.list.pop();inc(S,'deco');G.chore(S,th,{who,pay:2});const n=unhung(m);E('deco',S,{n:m.at.length-n,left:n});if(!n&&m.box.type==='pop')cut(S.pops,m.box)},'hang']}});
function grab(S,b,th,C){return[.4,()=>{const m=S.m.deco,c=C||{k:'garland',n:0,list:[]},k=Math.min(toFetch(S,m),A.deco.carry+G.level(S,'arms')-c.n);if(k<=0)return;b.carry=c;c.n+=k;for(let i=0;i<k;i++)c.list.push('garland');E('pick',S,{carry:c,thing:th})},'kneel']}
})(globalThis.SN=globalThis.SN||{});
