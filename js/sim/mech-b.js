/* Mechanics two: chapters 3 to 6 and the three special days. DESIGN 7.17-7.22, 7.24, 7.25, 9.

   ================= FOR WHOEVER WRITES DAYS =================
   Everything is switched on in spec.x and nowhere else. A number means "how many", true means "as usual",
   an object changes single settings. Cast, start, spawn, meals... as on any other day.
     cosy:{n:12, before:0, things:[...], peace:30, crooked:1}   n = target (cut down to what the house can hold);
                 before = so many things stand there already; peace = seconds between two questions of the panel;
                 crooked = Violetta helps too straight, a finished thing can be nudged (+1). Robot: 'robot' in cast.
                 Toys that fall in such a house stay where they are: each is worth 1. Use them in start and spawn.
     robot:{wild:1}                     Quiet at 60 units a second (day 23)
     secret:true | {every:26}           Max and Ruby must not be seen by Violetta (day 21; all three in cast)
     (four fuses in the order they blink: mech-a, events:[{at:0,ev:'dark',fuses:4}])
     tea:7 | {n,first,every,who:[..]}   travellers on the seats ask for tea, n glasses in all (guest1..7 come by themselves)
     guests:5 | {n,first,every,who}     visitors at the door: open, tea, gossip
     stops:true | {run:40,stay:14,first:20}      the train
     errands:true | ['rubbish','pies','water','rex']   needs stops; 'rex' in cast
     moustaches:8                       so many fall off (gloria rex max ruby coco wear them)
     suitcases                          simply start:{suitcase:3}; they roll at every jolt (mech-a)
     quiet:true | {asleep:['rex',..]}   the moon that must not wake; asleep = who is dozing on a seat
     gloriaScarf:true                   at bedtime Gloria carries the scarf to Coco herself (day 29; bed.scarf:1)
     apples:12   hens:5   fire:true | {sec:40}   snow:true     (well, washtub and line work by themselves where there
                 is a washtub and no washer: just give the day clothes)
     dumplings:24    hunt:6 | {things:[..]}    pack:true | {rex:['hat','coat'],...}    jars:13    tree:12 | {n,climbs:2}
     midnight:true | {from:45, sec:250} the clock on the wall: minutes left, seconds until twelve
     cat:true      day 8h (whatever falls, Dasha comes to look): who:'baron', walk:170, tod:[1,1], bed:null, no baron and no dasha in cast
     heels:true    day 20h: who:'gloria', walk:95, need.coco:['bottle','nappy','cuddle'], meals porridge, bed:null, no dasha
     hour:true     day 40: tod:[.05,.3], bed:null, no star, no lim; cast without dasha and WITHOUT THE BARON (nobody asks
                   where he is); start about 18 messes (confetti plates glass trash toys ornament puddle beds); shoes,
                   apron, coat, blanket, kettle and mug are added here, 24 in all
   Counters for hearts (S.stats): placed warm(rooms finished) ate praised corrected seen teas gossip stops
     errandstops moustaches woke hens hens60 fireout dumplings hinted treefall midnight(1 = in time) knocked caught

   ================= FOR WHOEVER PAINTS PLACES =================
   All of this is optional; without it a sensible place is found from rooms, seats, dust and spots.
     cosy:[{id:'cushion2',x,y,room,v:'cushion'}]     where cosy things belong; feet of the thing at x,y (a picture: its lower
                     edge, on the wall). v or id without digits = rug lamp cushion flowers picture books book blanket applebowl
                     drawing candle mug kettle garland. 15 for the villa. Each becomes a station of kind 'slot',
                     state empty|full|crooked, id 'cosy_'+id. Stations of kind 'slot' with v:'lamp' work as well
     trees:[{x,y,room}]            foot of each apple tree; apples fall on free spots near it
     hunt:[{x,y,sx,sy,room}]       six or more places for a thing in plain sight
     bags:[{x,y,room}]             where the packed bags stand; two steps from the door
     crate:{x,y,room}              the box of ornaments / of jars
     shelves:[{x,y,sx,sy,room,k}]  ten small things a cat can push off; k = mug book picture flowers candle glass...
     nap:{x,y,room,dir}            the armchair of day 40, near the middle of the picture; around:[[x,y],..] = where the
                                   family gathers in the end; the first is Coco's, the second is Gloria's with the mug
   Stations used by kind: box panel dock fireplace kettle door seat sink bin kiosk platbin well washtub line coop woodpile fire
     tree sideboard shelf cupboard; the room 'platform' exists only while the train stands.

   ================= FOR RENDER, FX, INTERFACE =================
     S.cosy {have,need}   S.rooms[id].warm 0..1 (moves slowly)   S.noise 0..100   S.dark   S.rooms[id].lit
     S.snow 0..1   S.m.stops {on,t,slide 0..1 platform in view,speed 0..1}   S.m.fire {t,cold 0..1}
     S.m.quiet.freeze  seconds everybody still stands frozen   S.m.midnight.min  minutes to twelve
     S.m.hour.stage 'mess'|'kettle'|'mug'|'end'   npc.moustache 1..5, npc.hat, npc.hidden (behind a curtain)
     SN.sim.list(S)      [{icon,done}] for the bottom bar: errands, costumes, bags; or null
     SN.sim.finger(S,x,y) while a finger is down (also when it moves), SN.sim.finger(S) when it is lifted: day 40, the mug.
                         Without it single taps on Gloria work too: each is a few steps
   Extra events: whistle{in} (a stop, or the departure, in so many seconds) steps{room} seen{room} clock{min} midnight shove{thing} lamp{room} snow              */
(function(SN){'use strict';
const T=SN.tune, G=SN.sim, W=SN.world, hyp=Math.hypot, E=(n,S,d)=>SN.emit(n,Object.assign({S},d));

/* balance; days may override most of it in spec.x */
const B=T.b=Object.assign({
  place:.8, thing:2, fire:3, kettle:2, smell:[3,30], nudge:.4,        // cosiness
  peace:{warn:8, most:6}, robot:{sp:30, wild:60, sniff:1.4, calm:16, ride:20},
  secret:{first:12, every:26, warn:4.5, look:3},
  tea:{first:4, every:10, patience:35, glass:14, drink:8, pour:.5, give:.4, full:4, late:1},
  guest:{first:5, every:24, ring:22, talk:10},
  stop:{run:40, stay:14, first:20, warn:6, bin:5},
  mous:{first:8, every:13},
  /* DESIGN 7.22 has the proportions; k makes a chore every few seconds matter: plates one after the other wake
     anybody, picking up socks between them does not. all = the same with a whole family about */
  quiet:{k:2, all:4, drain:4, back:40, freeze:3, coffee:6, warn:70, helper:1, pet:[16,24], hush:6, call:20},
  apple:{first:2, every:5, most:9}, hen:{run:130, sp:15, claps:3}, wood:40, scrub:2,
  dough:{sec:3, each:5, helper:1.5, stay:15, rest:12, boil:8, eat:9}, hunt:40,
  tree:{hang:.4, warn:8, loose:5, rest:10}, midnight:{from:45},
  cat:{sec:60, push:.5, cushion:4, dasha:34, comes:66}, hour:{tip:62, mug:36, step:1.5}
},T.b);
T.cap.tea=T.cap.tea||[2,1];T.cap.glass=T.cap.glass||[4,1];T.cap.apple=T.cap.apple||[4,2];T.cap.jam=T.cap.jam||[2,1];T.cap.ornament=T.cap.ornament||[3,1];
G.loads.glass=G.loads.ornament=G.loads.moustache=1;                  // still to do while they are carried

/* ---------- small helpers ---------- */
/* at bedtime there is nothing left to do with kettles and boxes; only day 20½ goes on */
const mech=(name,def)=>{const f=def.act;if(f&&!def.nights)def.act=(S,who,th)=>S.phase==='day'?f(S,who,th):undefined;SN.mech(name,def)};
const cfg=(S,k,d)=>{const v=(S.spec.x||{})[k];return Object.assign({},d,typeof v==='number'&&d&&d.n!=null?{n:v}:Array.isArray(v)?{list:v}:typeof v==='object'?v:null)};
const uses=(...k)=>spec=>!!spec.x&&k.some(n=>spec.x[n]);
const inc=(S,k,n=1)=>S.stats[k]=(S.stats[k]||0)+n;
const first=(S,...ks)=>{for(const k of ks){const s=G.st(S,k);if(s)return s}return null};
const all=(S,...ks)=>Object.values(S.st).filter(s=>ks.includes(s.k)&&W.open(S,s.room));
const hand=(S,who)=>G.who2body(S,who), holds=(b,k)=>!!b.carry&&b.carry.k===k;
const take=(S,b,th,c)=>{b.carry=Object.assign({n:1,list:[]},c);E('pick',S,{carry:b.carry,thing:th})};
const drop=(S,b,th)=>{const c=b.carry;b.carry=null;E('drop',S,{carry:c,thing:th});return c};
const pop=(S,k,p,o)=>{const t=Object.assign({id:'b'+(++S.uid),type:'pop',k,x:p.x,y:p.y,room:p.room||W.room(S.P,p.x,p.y),v:0,born:S.now,need:null,ring:0,bubble:null},p.sx!=null?{sx:p.sx,sy:p.sy}:null,o);S.pops.push(t);return t};
const gone=(S,t)=>{const i=S.pops.indexOf(t);if(i>=0)S.pops.splice(i,1)};
const item=(S,k,o)=>G.spawn(S,k,Object.assign({force:1},o));
const spotBy=(S,p,room)=>W.spot(S,p,room,true)||Object.assign(W.floor(S.P,p.x,p.y),{room:W.room(S.P,p.x,p.y)});
const indoors=S=>S.P.rooms.filter(r=>!r.out&&r.id!=='platform'&&W.open(S,r.id));
const levels=(S,k)=>G.level(S,k);
const frozen=S=>!!S.m.quiet&&S.m.quiet.freeze>0;
const bubble=(th,b)=>{th.bubble=b};
/* a count that may rise when somebody spoils something: the rise is written down as extra (ARCHITECTURE 4) */
const honest=(S,m,n)=>{if(m.was!=null&&n>m.was)S.extra+=n-m.was;m.was=n;return n};
/* somewhere a person can sit: benches of the train first, then chairs */
function seats(S){const l=[];for(const s of all(S,'seat'))for(const d of[-13,13])l.push({x:s.x+d,y:s.y+2,room:s.room,dir:-Math.sign(d)});
  for(const s of S.P.seats||[]){const r=W.def(S.P,s.room);if(r&&!r.out&&W.open(S,s.room))l.push(s)}
  return l.filter(s=>!S.npc.some(p=>p.sits===s||hyp(p.x-s.x,p.y-s.y)<12))}
/* places on the wall with a place to stand below, one room after the other */
function walls(S,own,n){if(own&&own.length>=n)return G.shuffle(S,own.slice());
  const by={},l=[];for(const d of own||[])l.push(d);
  for(const d of S.P.dust||[])if(W.open(S,d.room))(by[d.room]=by[d.room]||[]).push(d);
  for(const id in S.st){const s=S.st[id],z=S.P.stations[id];if(!/^(vanity|sideboard|vaseshelf|shelf|coffee|warmer|dish|fridge|table|activity|wardrobe|stove|jars|sugar|bed|crib)$/.test(s.k)||!W.open(S,s.room))continue;
    (by[s.room]=by[s.room]||[]).push({x:s.x,y:s.y-(z.size?z.size[1]*.8:26),sx:s.x+z.stand[0],sy:s.y+z.stand[1],room:s.room})}
  const rooms=G.shuffle(S,Object.keys(by));for(let i=0;l.length<n&&i<9;i++)for(const r of rooms)if(by[r][i]&&l.length<n&&!l.some(o=>hyp(o.x-by[r][i].x,o.y-by[r][i].y)<26))l.push(by[r][i]);
  for(let i=0;l.length<n&&i<40;i++){const p=W.spot(S,null,null,true);if(p&&!l.some(o=>hyp(o.x-p.x,o.y-p.y)<20))l.push(p)}
  return l}

/* kinds of furniture that live through the mechanics here; whatever another file knows better stays */
for(const k of['box','panel','dock','fuse','door','seat','kiosk','platbin','well','coop','woodpile','bench','fire','tree','washtub','fireplace'])if(!SN.stationKinds[k])SN.station(k,{});
if(!SN.stationKinds.kettle)SN.station('kettle',{patient:1});
SN.station('slot',{init(S,s){const d=S.P.stations[s.id];s.v=d.v||'cushion';s.state='full'}});
/* messes of chapters 3 to 6 */
const thing=(k,d)=>{if(!SN.itemKinds[k])SN.item(k,d)};
thing('apple',{take:'food',sec:.3,anim:'kneel',noise:3});thing('egg',{take:'food',sec:.3,anim:'kneel',noise:1});
/* by, to: whose work it is when a helper is asked (mech-a) */
thing('glass',{take:'glass',sec:.3,anim:'kneel',noise:6,by:['violetta','gloria','zoya'],to:['sink','dish']});thing('plates',{sec:1,anim:'wipe',pay:3,noise:12,by:['gloria','zoya']});thing('confetti',{sec:1,anim:'sweep',noise:3,by:['ruby','zoya','captain']});
thing('suitcase',{sec:.9,anim:'kneel',noise:7,by:['rex','captain']});thing('moustache',{take:'moustache',sec:.3,anim:'kneel',noise:1});thing('ornament',{take:'ornament',sec:.3,anim:'kneel',noise:3,by:['ruby','violetta'],to:['tree']});
thing('thing',{take:'thing',sec:.3,anim:'kneel',noise:3});

/* ================= 7.17 COSINESS =================
   The counter is turned over: S.cosy.have grows to need. Things come out of the box in the gallery; an outline
   shows where each belongs. A tap on an outline with empty hands is enough: she goes past the box first. */
const THINGS=['rug','cushion','lamp','flowers','picture','books','blanket','applebowl','drawing','cushion','lamp','flowers','cushion','books','picture'];
const done1=new WeakSet();
/* once per place: P.cosy becomes stations; a place that has none yet gets fifteen on its walls */
function outlines(P){if(done1.has(P))return;done1.add(P);let l=(P.cosy||[]).slice();
  if(!l.length&&!Object.values(P.stations).some(s=>s.kind==='slot')){const rooms=P.rooms.filter(r=>!r.out),taken=Object.values(P.stations).map(s=>[s.x+s.hit[0],s.y+s.hit[1]]).concat(P.spots.map(s=>[s[0],s[1]-6]));
    for(let k=0;k<12&&l.length<15;k++)for(const r of rooms){if(l.length>=15)break;let best=null,bd=20;
        for(const y of[r.floor[0]-30,r.floor[0]-52,r.floor[0]+4])for(let x=r.x+22;x<=r.x+r.w-22;x+=11){if(y<r.y+24)continue;const d=Math.min(...taken.map(t=>hyp(t[0]-x,t[1]-(y-10))));if(d>bd){bd=d;best=[x,y]}}
        if(best){taken.push([best[0],best[1]-10]);l.push({id:'auto'+l.length,v:THINGS[l.length%THINGS.length],x:best[0],y:best[1],room:r.id})}}}
  for(const e of l){const id='cosy_'+e.id,r=P.rooms.find(q=>q.id===e.room);if(P.stations[id]||!r)continue;
    const sy=SN.clamp(e.y+9,r.floor[0]+2,r.floor[1]),sx=SN.clamp(e.x,r.x+10,r.x+r.w-10);
    P.stations[id]={kind:'slot',room:e.room,x:e.x,y:e.y,v:e.v||String(e.id).replace(/[\d_-]+$/,''),stand:e.stand||[sx-e.x,sy-e.y],hit:e.hit||[0,-10,15],bub:e.bub||[0,-38]}}}
const isToy=th=>th.type==='item'&&(th.k==='toys'||th.k==='ball');
const shown=(S,m)=>{const v=value(S,m);return S.cosy.need?Math.min(v,S.cosy.need):v};   // the counter never reads 30 of 14
const cosyLeft=(S,m)=>Math.max(0,S.cosy.need-value(S,m));
function value(S,m){let n=(m.fire?B.fire:0)+(m.kettle?B.kettle:0)+(m.smell>0?B.smell[0]:0);
  for(const s of m.slots)n+=s.state==='empty'?0:B.thing+(s.state==='crooked'?1:0);
  for(const i of S.items)if(i.free&&isToy(i))n++;return n}
/* what can be put into the hands now: first what the queue asks for, then its neighbours */
function handOut(S,m,b,s,n){const mine=b===S.n,l=mine?[...new Set(S.q.filter(t=>t.k==='slot'&&m.stock.includes(t.id)).map(t=>t.id))]:[];   // twice in the queue is still one thing
  const c=b.carry,room=c?S.st[c.to[0]].room:null;
  for(const id of m.stock.slice().sort((a,z)=>(S.st[a].room===room?0:1)-(S.st[z].room===room?0:1)))if(!l.includes(id))l.push(id);
  const got=l.slice(0,n);m.stock=m.stock.filter(id=>!got.includes(id));
  const C=c||{k:S.st[got[0]].v,n:0,list:[],to:[],cosy:1};for(const id of got){C.list.push(S.st[id].v);C.to.push(id);C.n++}
  b.carry=C;E('pick',S,{carry:C,thing:s})}
const armful=S=>1+levels(S,'arms');
function place(S,m,b,s,who){const c=b.carry;let i=c.to.indexOf(s.id);
  if(i<0){i=c.list.indexOf(s.v);if(i<0)return;const j=m.stock.indexOf(s.id);if(j>=0)m.stock.splice(j,1,c.to[i]);else for(const o of[S.n,...S.npc])if(o!==b&&o.carry&&o.carry.cosy&&o.carry.to.includes(s.id))o.carry.to[o.carry.to.indexOf(s.id)]=c.to[i]}
  c.list.splice(i,1);c.to.splice(i,1);if(--c.n<=0)b.carry=null;else c.k=c.list[0];
  s.state='full';s.bubble=null;s.by=who;if(who===S.who)inc(S,'placed');
  if(s.v==='candle'&&S.dark>0)S.rooms[s.room].lit=1;
  if(S.findNext){S.got.find=S.findNext;S.findNext=null;E('find',S,{id:S.got.find,thing:s})}
  G.chore(S,s,{who,pay:2});S.cosy.have=shown(S,m);E('cosy',S,{have:S.cosy.have,thing:s});G.bark(S,'cosy')}
const canPlace=(c,s)=>!!c&&!!c.cosy&&(c.to.includes(s.id)||c.list.includes(s.v));

mech('cosy',{on:uses('cosy'),
  init(S){const c=cfg(S,'cosy',{n:12,before:0,peace:0,crooked:0}),P=S.P;outlines(P);
    for(const id in P.stations){const d=P.stations[id];if(d.kind==='slot'&&!S.st[id])S.st[id]={id,type:'station',k:'slot',x:d.x,y:d.y,room:d.room,state:'full',n:0,t:0,d:0,dirty:0,ring:0,bubble:null,def:SN.stationKinds.slot,v:d.v}}
    const slots=G.shuffle(S,all(S,'slot')),box=first(S,'box'),m=S.m.cosy={c,slots,box,stock:[],smell:0,fire:0,kettle:0,pt:c.peace||0,asked:0,ask:null,help:14};
    if(c.things)slots.forEach((s,i)=>{if(i<c.things.length)s.v=c.things[i]});
    slots.forEach((s,i)=>{s.state=i<c.before?'full':'empty';if(i>=c.before)m.stock.push(s.id)});
    if(!box)for(const s of slots)s.state='full',m.stock=[];
    const f=first(S,'fireplace');if(f)f.state='idle';
    const most=box?slots.length*(B.thing+(c.crooked?1:0))+(f?B.fire:0)+(first(S,'kettle')?B.kettle:0):0;
    S.cosy={have:0,need:box?Math.min(c.n,most):0};S.cosy.have=shown(S,m);if(box)box.n=m.stock.length},
  left(S){const m=S.m.cosy;return honest(S,m,cosyLeft(S,m))-(m.box?m.box.n:0)},          // the engine counts what lies in any station
  step(S,dt){const m=S.m.cosy,day=S.phase==='day',me=S.n,C=me.carry;
    const st=first(S,'stove');if(m.smell>0)m.smell-=dt;if(st&&st.state==='run'&&S.m.cook)m.smell=B.smell[1];
    S.cosy.have=shown(S,m);if(m.box){m.box.n=m.stock.length;m.box.bubble=day&&m.stock.length&&!C?S.st[m.stock[0]].v:null}
    for(const s of m.slots)if(!(m.ask&&m.ask.s===s))s.bubble=day&&s.state==='empty'&&canPlace(C,s)?s.v:null;
    if(!m.byRoom){m.byRoom={};for(const s of m.slots)(m.byRoom[s.room]=m.byRoom[s.room]||[]).push(s)}
    const whole=S.cosy.need?Math.min(1,S.cosy.have/S.cosy.need):1;let warm=0;
    for(const id in S.rooms){const r=S.rooms[id],l=m.byRoom[id];let w=whole;if(l){let n=0;for(const s of l)if(s.state!=='empty')n++;w=n/l.length;if(n===l.length)warm++}
      r.warm+=SN.clamp(w-r.warm,-dt*.35,dt*.35)}
    S.stats.warm=warm;
    if(!day)return;if(m.c.peace)question(S,m,dt);if(m.c.crooked)violetta(S,m,dt)},
  evening(S){const m=S.m.cosy;calm(m,first(S,'panel'));if(m.box)m.box.bubble=null;for(const s of m.slots)s.bubble=null;const v=m.vio;if(v){v.busy=null;v.carry=null;m.vio=null}},
  /* the outline alone is enough of an order */
  tap(S,th){const m=S.m.cosy;
    if(m.ask&&(th===m.ask.s||th===m.ask.p)){no(S,m);return true}
    if(th.k!=='slot'||th.state!=='empty'||S.q.includes(th)||!m.stock.includes(th.id))return;const C=S.n.carry;if(C&&(!C.cosy||canPlace(C,th)))return;
    const i=S.q.lastIndexOf(m.box),after=S.q.slice(i+1).filter(t=>t.k==='slot').length;
    if(i>=0&&after<armful(S)){G.queue(S,th);return true}
    if(S.q.length>T.queue-2||(C&&!S.q.length))return;G.queue(S,m.box);G.queue(S,th);return true},
  act(S,who,th){const m=S.m.cosy,b=hand(S,who),C=b.carry;
    if(isToy(th)&&th.free)return'nothing';                                                 // "This one's fine."
    if(th===m.box){if(C&&!C.cosy)return'full';if(!m.stock.length)return C?'full':'nothing';const n=armful(S)-(C?C.n:0);if(n<=0)return'full';
      return[.4,()=>{if(m.stock.length&&(!b.carry||b.carry.cosy))handOut(S,m,b,th,n)},'kneel']}
    if(th.k==='slot'){
      if(th.state==='empty')return canPlace(C,th)?[B.place,()=>{if(th.state==='empty'&&canPlace(b.carry,th))place(S,m,b,th,who)},'wipe']:C?C.cosy?'notmine':'full':'box';
      if(m.c.crooked&&th.state==='full'&&who===S.who)return[B.nudge,()=>{if(th.state!=='full')return;th.state='crooked';G.chore(S,th,{who,pay:1});E('cosy',S,{have:value(S,m),thing:th});G.bark(S,'cosy','violetta')},'wipe'];
      return null}
    if(th.k==='fireplace')return m.fire?'nothing':C?'full':[1.2,()=>{m.fire=1;th.state='lit';th.lit=1;if(S.dark>0)S.rooms[th.room].lit=1;G.chore(S,th,{who,pay:3});E('cosy',S,{have:value(S,m),thing:th})},'kneel'];
    if(th.k==='kettle'&&!m.kettle)return C?'full':[.6,()=>{m.kettle=1;G.run(S,th,4);G.chore(S,th,{who,pay:2});E('cosy',S,{have:value(S,m),thing:th})},'pour'];
    if(th.k==='kettle'&&!S.m.tea)return'nothing'}});
SN.on('spawn',({S,thing})=>{const m=S&&S.m.cosy;if(!m||!isToy(thing))return;thing.free=1;if(thing.find){S.findNext=thing.find;thing.find=null}});

/* Peace, the house: "Cushion crooked. Correct?" The panel asks, and so does the thing itself: either may be tapped */
function question(S,m,dt){const p=first(S,'panel'),a=m.ask;
  if(a){a.t+=dt;a.s.ring=Math.min(1,a.t/a.d);if(p)p.ring=a.s.ring;
    if(a.t>=a.d){const s=a.s;calm(m,p);s.state='empty';m.stock.push(s.id);inc(S,'corrected');E('correct',S,{ok:false,thing:s});G.bark(S,'corrected','peace',true);m.pt=m.c.peace}
    return}
  if((m.pt-=dt)>0)return;m.pt=2;const l=m.slots.filter(s=>s.state!=='empty'&&!S.q.includes(s));if(!l.length||m.asked>=B.peace.most)return;
  const s=G.pick(S,l);m.asked++;m.ask={s,p,t:0,d:B.peace.warn*S.slow};for(const q of[s,p])if(q){q.bubble='panel';q.instant=1;q.ring=0}
  if(p)p.state='blink';E('correct',S,{ok:null,thing:p||s});G.bark(S,'correct','peace',true)}
function calm(m,p){const a=m.ask;if(!a)return;m.ask=null;for(const q of[a.s,p])if(q){q.bubble=null;q.instant=0;q.ring=0}if(p)p.state='idle'}
function no(S,m){const s=m.ask.s;calm(m,first(S,'panel'));m.pt=m.c.peace;inc(S,'declined');G.pay(S,1,s);E('correct',S,{ok:true,thing:s});G.bark(S,'correct',S.who,true)}
/* Violetta helps, with a ruler */
function violetta(S,m,dt){let v=m.vio;
  if(!v){if((m.help-=dt)>0)return;m.help=3;v=G.npc(S,'violetta');if(!v||!G.isFree(v)||m.stock.length<2||!m.box)return;
    m.vio=v;v.busy='helps';v.pose=null;v.task=0;G.send(S,v,G.stand(S,v,m.box),60);return}
  if(v.path.length)return;
  if(!v.task){if(!m.stock.length){v.busy=null;m.vio=null;return}const id=m.stock.pop();v.carry={k:S.st[id].v,n:1,list:[S.st[id].v],to:[id],cosy:1};v.task=1;v.t=0;G.send(S,v,G.stand(S,v,S.st[id]),44);return}
  v.pose='wipe';if((v.t+=dt)<1.6)return;const s=S.st[v.carry.to[0]];if(s.state==='empty')place(S,m,v,s,'violetta');else m.stock.push(...v.carry.to);
  v.carry=null;v.pose=null;v.busy=null;m.vio=null;m.help=16}

/* ---------- Quiet, the vacuum cleaner ---------- creeps about; a toy on its way is swallowed, unless somebody is nice to it */
mech('robot',{on:spec=>!!spec.x&&!!(spec.x.cosy||spec.x.robot)&&(spec.cast||[]).includes('robot'),
  init(S){const p=G.npc(S,'robot'),d=first(S,'dock');p.own=1;if(d){p.x=d.x;p.y=d.y+6;p.room=d.room}
    S.m.robot={p,calm:5,toy:null,sniff:0,eat:0,ride:0,rest:8,wild:!!cfg(S,'robot').wild}},
  tap(S,th){const m=S.m.robot;if(th!==m.p||!m.toy)return;shy(S,m);inc(S,'praised');G.pay(S,1,th);G.bark(S,'robotShy',S.who,true);return true},
  evening(S){const m=S.m.robot,d=first(S,'dock');off(m);if(m.ride>0)alight(S,m);m.p.path=d?W.route(S.P,m.p,{x:d.x,y:d.y+6}):[]},
  step(S,dt){const m=S.m.robot,p=m.p,b=G.npc(S,'baron');if(frozen(S))return;const sp=m.wild&&S.phase==='day'?B.robot.wild:B.robot.sp;
    m.calm-=dt;m.rest-=dt;p.face=m.calm>B.robot.calm-3?'love':'smile';
    if(S.phase!=='day'){G.walk(p,40,dt);p.anim=p.mv?'walk':'sleep';p.room=W.room(S.P,p.x,p.y);return}
    if(m.eat>0){m.eat-=dt;p.anim='idle';return}
    /* his lordship boards */
    if(m.ride>0){if((m.ride-=dt)<=0||!b)alight(S,m)}
    else if(b&&m.rest<=0&&G.isFree(b)&&hyp(b.x-p.x,b.y-p.y)<34){m.ride=B.robot.ride;off(m);b.own=1;b.path=[];b.seat=null;b.pose=null;G.bark(S,'robot','baron')}
    if(m.toy&&!S.items.includes(m.toy))off(m);
    if(!m.toy&&m.calm<=0&&m.ride<=0&&p.room!=='hall'){let best=null,bd=Infinity;for(const i of S.items)if(isToy(i)){const d=W.dist(S.P,p,i);if(d<bd){bd=d;best=i}}
      if(best){m.toy=best;m.way=Math.max(30,bd);m.sniff=(bd<50?2.6:B.robot.sniff)*S.slow;p.path=[];p.instant=1;p.bubble='toys';p.ring=0}}
    if(m.sniff>0){m.sniff-=dt;p.anim=m.wild?'angry':'idle';if(m.sniff<=0)p.path=W.route(S.P,p,m.toy);return}
    G.walk(p,sp*p.pace/(m.toy?S.slow:1),dt);p.room=W.room(S.P,p.x,p.y);p.anim=m.wild?'angry':p.mv?'walk':'idle';
    if(m.toy){p.ring=SN.clamp(1-hyp(p.x-m.toy.x,p.y-m.toy.y)/m.way,0,1);
      if(!p.path.length){const i=S.items.indexOf(m.toy),t=m.toy;off(m);if(i>=0)S.items.splice(i,1);m.eat=.8;m.calm=6;inc(S,'ate');E('robot',S,{ate:1,thing:t,npc:p});G.bark(S,'robot',null,true)}}
    else if(!p.path.length){const r=G.pick(S,indoors(S));if(r)p.path=W.route(S.P,p,W.anywhere(S,r.id))}
    if(m.ride>0&&b){b.x=p.x;b.y=p.y;b.z=p.y+.2;b.dir=p.dir;b.room=p.room;b.anim='ride';b.mv=0}}});
function off(m){m.toy=null;m.sniff=0;m.p.instant=0;m.p.bubble=null;m.p.ring=0}
function shy(S,m){off(m);m.calm=B.robot.calm;const p=m.p,l=indoors(S).filter(r=>r.id!==p.room);p.path=l.length?W.route(S.P,p,W.anywhere(S,G.pick(S,l).id)):[];E('robot',S,{ate:0,npc:p})}
function alight(S,m){const b=G.npc(S,'baron');m.ride=0;m.rest=25;if(b){b.own=0;b.z=0;b.wait=2;b.y=m.p.y+2}}

/* ---------- children in secret ---------- heels, then Violetta. One tap hides everybody in the room */
mech('secret',{on:spec=>uses('secret')(spec)&&(spec.cast||[]).includes('violetta'),
  init(S){S.m.secret={every:cfg(S,'secret',{every:B.secret.every}).every,t:B.secret.first,st:'calm',kids:[]}},
  ready(S){return S.m.secret.st==='calm'},
  evening(S){out(S,S.m.secret)},
  tap(S,th){const m=S.m.secret;if(m.st!=='steps'||!m.kids.includes(th))return;m.hid=1;
    for(const p of m.kids){p.instant=0;p.bubble=null;p.ring=0;p.pose=null;p.mood='joy';const l=(S.P.hides||[]).filter(h=>h.room===p.room).sort((a,b)=>hyp(a.x-p.x,a.y-p.y)-hyp(b.x-p.x,b.y-p.y));
      p.den=l[m.kids.indexOf(p)%Math.max(1,l.length)]||null;if(p.den)G.send(S,p,W.floor(S.P,p.den.x,p.den.y),170)}
    G.chore(S,th,{pay:2});return true},
  step(S,dt){const m=S.m.secret,v=G.npc(S,'violetta');if(S.phase!=='day'||frozen(S))return;m.t-=dt;
    if(m.st==='calm'){if(m.t>0)return;m.t=2;const k=S.npc.filter(p=>(p.who==='max'||p.who==='ruby')&&(G.isFree(p)||p.busy==='play')&&W.def(S.P,p.room));
      if(!v||!k.length||!G.isFree(v))return;const r=G.pick(S,k).room;m.kids=k.filter(p=>p.room===r);m.room=r;m.st='steps';m.hid=0;m.t=m.d=B.secret.warn*S.slow;
      for(const p of m.kids){p.path=[];p.seat=null;p.busy='secret';p.play=0;p.pose='shiver';p.mood='o';p.instant=1;p.bubble='eye';p.ring=0}
      const q=W.def(S.P,r),d=S.P.doors.find(o=>o.room===r),to=d?W.floor(S.P,d.at[0],d.at[1]):{x:q.x+q.w/2,y:q.floor[1]};v.busy='round';G.send(S,v,to,Math.max(44,W.dist(S.P,v,to)/m.d));
      E('steps',S,{room:r,npc:v});G.bark(S,'steps',m.kids[0].who,true);return}
    if(m.st==='steps'){for(const p of m.kids){if(!m.hid)p.ring=SN.clamp(1-m.t/m.d,0,1);else if(!p.path.length){if(p.den)p.hidden=1;else p.pose='freeze'}}
      if(m.t>0)return;m.st='in';m.t=B.secret.look;v.path=[];v.pose='think';
      for(const p of m.kids){p.instant=0;p.bubble=null;p.ring=0;if(!m.hid)p.pose='freeze';else if(p.den){p.path=[];p.hidden=1}}
      if(!m.hid){inc(S,'seen');E('seen',S,{room:m.room});G.bark(S,'seen','violetta',true)}return}
    if(m.t<=0)out(S,m)}});
function out(S,m){const v=G.npc(S,'violetta');if(m.st==='calm')return;m.st='calm';m.t=m.every;if(v){v.busy=null;v.pose=null}
  for(const p of m.kids){p.hidden=0;p.busy=null;p.pose=null;p.mood=null;p.instant=0;p.bubble=null;p.ring=0;p.wait=.5}m.kids=[]}

/* ================= 7.19 TEA =================
   Every glass is two things to do: bring it, wash it. A tap on a thirsty person with empty hands sends her past the kettle. */
const thirsty=S=>S.npc.filter(p=>p.need==='tea');
const sink=S=>first(S,'sink','dish','washtub');
function want(S,m,p){G.need(S,p,'tea','tea');p.pose='sit';p.late=0;p.hands=0}
function sitDown(S,p,s){p.sits=s;p.busy='guest';p.look=s.dir||1;G.send(S,p,s,p.x===s.x&&p.y===s.y?0:52)}
mech('tea',{on:(spec,S)=>uses('tea','guests')(spec)&&!!S&&!!G.st(S,'kettle'),
  init(S){const x=S.spec.x,m=S.m.tea={ask:0,glass:[],vis:[],come:[],pt:0,door:null};
    if(x.tea){const c=cfg(S,'tea',{n:7,first:B.tea.first,every:B.tea.every}),who=c.who||[1,2,3,4,5,6,7].map(i=>'guest'+i);m.c=c;m.t=c.first;m.riders=[];
      for(const w of who){const s=G.pick(S,seats(S));if(!s)break;const p=G.npc(S,w)||G.person(S,w,s);p.x=s.x;p.y=s.y;p.room=s.room;p.dir=s.dir||1;sitDown(S,p,s);p.path=[];p.pose='sit';m.riders.push(p)}
      m.ask=m.riders.length?c.n:0}
    if(x.guests){const c=cfg(S,'guests',{n:5,first:B.guest.first,every:B.guest.every});m.g=c;m.gt=c.first;m.come=(c.who||Array.from({length:c.n},(_,i)=>'guest'+(i%7+1))).slice(0,c.n)}},
  left(S){const m=S.m.tea;let n=m.ask*2+m.glass.length+m.come.length*3;for(const p of S.npc){if(p.need==='tea')n+=2;if(p.gs==='door'||p.gs==='walk')n+=3;if(p.gs==='in')n+=2}return n},
  later:S=>S.m.tea.ask*2+S.m.tea.come.length*3,
  ready:S=>!S.npc.some(p=>p.gs==='talk'),
  hurry(S){const m=S.m.tea;if(m.glass.length){m.glass[0].t=Math.min(m.glass[0].t,.1);return true}
    if(m.ask&&ask(S,m))return true;if(m.come.length&&!S.npc.some(p=>p.gs)){m.gt=0;return true}return S.npc.some(p=>p.gs)},
  evening(S){const m=S.m.tea;for(const p of S.npc)if(p.gs){p.instant=0;p.bubble=null;p.ring=0;leave(S,p)}if(m.door){m.door.bubble=null;m.door.ring=0;m.door.open=0}},
  tap(S,th){const m=S.m.tea;
    if(th.gs==='talk'&&th.instant){inc(S,'gossip');G.pay(S,3,th);E('guest',S,{state:'gossip',npc:th});gossip(S,th);leave(S,th);return true}
    if(th.need!=='tea'||S.q.includes(th))return;const C=S.n.carry,k=G.st(S,'kettle'),i=S.q.lastIndexOf(k),out=S.q.slice(i+1).filter(p=>p.need==='tea').length;
    if(i<0?C&&C.k==='tea'&&out<C.n:out<G.cap(S,'tea')){G.queue(S,th);return true}
    if(S.q.length>T.queue-2||(C&&!S.q.length&&C.k!=='tea'))return;G.queue(S,k);G.queue(S,th);return true},
  act(S,who,th){const m=S.m.tea,b=hand(S,who),C=b.carry;
    if(th.k==='kettle'&&th.type==='station'){if(C&&C.k!=='tea')return C.k==='bucket'?undefined:'full';const w=thirsty(S).length,have=C?C.n:0,n=Math.min(G.cap(S,'tea')-have,w-have);
      if(C&&!w)return[.3,()=>{b.carry=null},'pour'];if(n<=0)return C?'full':'notea';
      return[B.tea.pour*n,()=>{const c=b.carry&&b.carry.k==='tea'?b.carry:null;if(c)c.n+=n;else take(S,b,th,{k:'tea',n})},'pour']}
    if(th.need==='tea')return holds(b,'tea')?[B.tea.give,()=>{if(!holds(b,'tea'))return;if(--b.carry.n<=0)b.carry=null;const late=th.late;G.soothe(S,th);th.busy='guest';th.pose='sit';th.mood=late?null:'joy';if(!late)inc(S,'teas');
      G.chore(S,th,{who,pay:late?B.tea.late:B.tea.full});E('guest',S,{state:'tea',npc:th});if(th.gs)th.gs='drink';m.glass.push({t:th.gs?B.tea.drink:B.tea.glass,p:th,x:th.x,y:th.y});G.bark(S,'tea')},'pour']:C?'full':'needwater';
    if(th.k==='glass'&&th.type==='item'&&!sink(S))return G.clean(S,who,th,.6,'wipe',2);
    if(C&&C.k==='glass'&&th===sink(S))return[.5,()=>{const c=drop(S,b,th);if(c)G.chore(S,th,{who,n:c.n,pay:2*c.n})},'wipe'];
    if(m.door&&th===m.door&&S.npc.some(p=>p.gs==='door'))return[.4,()=>{const p=S.npc.find(p=>p.gs==='door');if(p){G.chore(S,th,{who,pay:2});enter(S,m,p)}},'wave'];
    if(th.k==='door')return'nothing'},
  step(S,dt){const m=S.m.tea;
    for(const p of S.npc){if(p.sits&&!p.path.length&&!p.need&&p.busy==='guest'&&p.gs!=='door'){p.pose='sit';p.dir=p.look}
      if(p.need==='tea'&&!S.relaxed&&!p.late){p.ring=Math.min(1,(S.now-p.since)/B.tea.patience);if(p.ring>=1){p.late=1;p.ring=0;p.mood='sad'}}}
    for(let i=S.npc.length-1;i>=0;i--){const p=S.npc[i];if(p.gs==='bye'&&!p.path.length)S.npc.splice(i,1)}
    if(S.phase!=='day')return;
    for(let i=m.glass.length-1;i>=0;i--){const g=m.glass[i];if((g.t-=dt)>0)continue;if(!item(S,'glass',{near:g,by:g.p}))continue;m.glass.splice(i,1);if(g.p.gs==='drink'){g.p.gs='talk';g.p.instant=1;g.p.bubble='letter';g.p.tt=0;g.p.mood='sly'}}
    if(m.ask&&(m.t-=dt)<=0)m.t=ask(S,m)?m.c.every*(.8+S.rnd()*.4):1;
    /* the door */
    if(m.come.length)G.soon(S,'guest',m.gt,m.gt-dt);
    if(m.come.length&&(m.gt-=dt)<=0&&!S.npc.some(p=>p.gs==='door'||p.gs==='walk')&&S.npc.filter(p=>p.gs==='in'||p.need==='tea').length<2){m.gt=m.g.every;let w=m.come.shift();if(G.npc(S,w))w=[1,2,3,4,5,6,7].map(i=>'guest'+i).find(g=>!G.npc(S,g))||w;const e=S.P.entry,p=G.person(S,w,{x:e[0],y:e[1]}),d=first(S,'door','doormat');
      p.gs='walk';p.busy='guest';if(d)G.send(S,p,G.stand(S,p,d),70);m.door=d}
    for(const p of S.npc){
      if(p.gs==='walk'&&!p.path.length){p.gs='door';p.tt=0;p.pose='wave';E('guest',S,{state:'ring',npc:p});if(!m.door)enter(S,m,p);else m.door.bubble='doorbell'}
      else if(p.gs==='door'){p.tt+=dt;if(!S.relaxed){m.door.ring=Math.min(1,p.tt/B.guest.ring);if(p.tt>=B.guest.ring)enter(S,m,p)}}           // "Don't get up!"
      else if(p.gs==='in'&&!p.path.length&&G.mayNeed(S)){want(S,m,p);p.gs='want'}
      else if(p.gs==='talk'){p.tt+=dt;p.ring=Math.min(1,p.tt/(B.guest.talk*S.slow));if(p.ring>=1){G.pay(S,3,p);E('guest',S,{state:'left',npc:p});gossip(S,p);leave(S,p)}}}
    if(m.door&&m.door.open>0&&(m.door.open-=dt)<=0)m.door.open=0}});
/* a guest on his way counts for three from the first minute; gs: walk door in want drink talk bye */
function ask(S,m){if(!G.mayNeed(S))return false;const l=m.riders.filter(p=>!p.need&&!m.glass.some(g=>g.p===p)&&(p!==m.last||m.riders.length<2));const p=l.length?G.pick(S,l):null;if(!p)return false;m.last=p;m.ask--;want(S,m,p);return true}
function enter(S,m,p){const d=m.door;if(d){d.bubble=null;d.ring=0;d.open=1.4}p.gs='in';p.pose=null;const s=G.pick(S,seats(S).filter(s=>!/bed|nurs|loft/.test(s.room)))||seats(S)[0],t=first(S,'table');
  E('guest',S,{state:'in',npc:p});G.bark(S,'guest',p.who);if(s)sitDown(S,p,s);else{p.busy='guest';p.sits=spotBy(S,t||S.n);G.send(S,p,p.sits,52)}}
/* nobody goes without having told something; what has been heard least comes first, over all the days of this visit */
const told={};
function gossip(S,p){const l=[];for(let i=1;SN.has('gossip.'+i);i++)l.push('gossip.'+i);if(!l.length)return;const least=Math.min(...l.map(k=>told[k]||0)),few=l.filter(k=>(told[k]||0)===least),key=few[Math.floor(S.talk()*few.length)];
  told[key]=least+1;S.said=S.now;S.spoke=p.who;S.idle=0;E('bark',S,{who:p.who,key,i:0,npc:p,room:p.room})}
function leave(S,p){p.instant=0;p.bubble=null;p.ring=0;p.gs='bye';p.need=null;p.pose=null;p.sits=null;p.busy='guest';G.send(S,p,{x:S.P.entry[0],y:S.P.entry[1]},72)}

/* ================= 7.20 STOPS =================
   40 s on the way, 14 s at a station. The platform is only there while the train stands; nobody is left behind. */
const seatsOut=S=>first(S,'door');
const bigBin=s=>s.k==='platbin'||(s.k==='bin'&&s.room==='platform'), bins=S=>S.m.stops.far?all(S,'bin').filter(s=>!bigBin(s)):[];   // only where there is a big one to empty them into
mech('stops',{on:uses('stops'),
  init(S){const c=cfg(S,'stops',{run:B.stop.run,stay:B.stop.stay,first:B.stop.first}),base=S.only;
    S.m.stops={c,on:0,t:c.first,slide:0,speed:1,count:0,far:Object.values(S.st).some(bigBin)};S.only=(base||S.P.rooms.map(r=>r.id)).filter(r=>r!=='platform')},
  left(S){let n=0;for(const s of bins(S))n-=s.n||0;return n},                                              // what is in the bin is done
  hurry(S){const m=S.m.stops;if(m.on||!waiting(S))return false;m.t=Math.min(m.t,B.stop.warn+.05);return true},
  step(S,dt){const m=S.m.stops;m.slide=SN.clamp(m.slide+(m.on?dt:-dt)/1.2,0,1);m.speed=SN.clamp(m.speed+(m.on?-dt:dt)/1.6,0,1);
    if(S.phase!=='day')return;const C=S.n.carry;
    if(!m.on&&C&&(C.k==='trash'||C.k==='bag')&&bins(S).length&&bins(S).every(s=>s.n>=B.stop.bin))m.t=Math.min(m.t,8);        // no hands stay tied for long
    const was=m.t;m.t-=m.on?dt:dt*S.fast;
    if(!m.on){G.soon(S,'stop',was,m.t);if(was>B.stop.warn&&m.t<=B.stop.warn){E('whistle',S,{in:B.stop.warn});G.bark(S,'stop','raisa')}
      if(m.t<=0){m.on=1;m.t=m.c.stay;m.count++;inc(S,'stops');E('stop',S,{on:true});loosen(S)}return}
    if(was>4&&m.t<=4)E('whistle',S,{in:4});
    if(m.t>0)return;
    /* time to go: whoever is outside is waited for */
    const n=S.n,outside=W.room(S.P,n.x,n.y)==='platform';
    if(outside){if(n.job)return;for(let i=S.q.length-1;i>=0;i--)if(S.q[i].room==='platform')G.unqueue(S,i);
      if(!S.q.length&&!n.path.length){const d=seatsOut(S);n.path=W.route(S.P,n,d?G.stand(S,n,d):{x:S.P.start[0],y:S.P.start[1]})}return}
    m.on=0;m.t=m.c.run;E('stop',S,{on:false});loosen(S)},
  act(S,who,th){const m=S.m.stops,b=hand(S,who),C=b.carry,cap=B.stop.bin;
    if(th.type!=='station')return;
    if(th.k==='bin'&&m.far&&!bigBin(th)){const n=th.n||0;
      if(C&&C.k==='trash')return n>=cap?'binfull':[.3,()=>{const c=b.carry;if(!c)return;const k=Math.min(c.n,cap-th.n);if(k<=0)return;th.n+=k;c.n-=k;if(!c.n)drop(S,b,th);else c.list.length=c.n;G.chore(S,th,{who,n:k,pay:2*k})},'kneel'];
      if(C&&C.k==='bag')return m.on?'full':[.3,()=>{const c=drop(S,b,th);th.n=Math.min(cap,(th.n||0)+c.n)},'kneel'];
      if(C)return'full';if(!n)return'nothing';if(!m.on&&m.t>B.stop.warn+2)return'station';          // the bag may be ready when the train stops
      return n>=3||wantBag(S)?[.4,()=>{if(!th.n)return;const k=th.n;th.n=0;take(S,b,th,{k:'bag',n:k})},'kneel']:'nothing'}
    if(bigBin(th)){if(!m.on)return'station';if(!C)return'nothing';if(C.k!=='trash'&&C.k!=='bag')return'full';
      return[.3,()=>{const c=drop(S,b,th);if(!c)return;const bag=c.k==='bag';if(S.m.errands)tick(S,'rubbish');G.chore(S,th,{who,n:bag?1:c.n,pay:bag?4:2*c.n})},'kneel']}
    if(th.k==='kiosk'&&!m.on)return'station'}});
const wantBag=S=>!!S.m.errands&&S.m.errands.l.some(e=>e.k==='rubbish'&&!e.done);
const waiting=S=>(S.m.errands&&S.m.errands.l.some(e=>!e.done))||bins(S).some(s=>s.n>=B.stop.bin);
/* mech-a hears 'stop' and makes the jolt of it; here only the moustaches come loose */
const loosen=S=>{if(S.m.moustaches)S.m.moustaches.loose=.6};

/* ---------- errands at the station ---------- the last of them is Rex */
const ERR={rubbish:'trash',pies:'pies',water:'bucket',rex:'train'};
const tick=(S,k)=>{const e=S.m.errands.l.find(e=>e.k===k);if(e)e.done=1};
const errand=(S,k)=>S.m.errands.l.find(e=>e.k===k&&!e.done);
mech('errands',{on:(spec,S)=>uses('errands')(spec)&&uses('stops')(spec)&&!!SN.mechs.stops&&!!S&&!!G.st(S,'kiosk'),
  init(S){const c=cfg(S,'errands',{list:['rubbish','pies','water','rex']}),can={rubbish:bins(S).length&&Object.values(S.st).some(bigBin),pies:1,water:G.st(S,'kettle'),rex:G.npc(S,'rex')};
    S.m.errands={l:c.list.filter(k=>can[k]).map(k=>({k,done:0})),miss:0,seen:0,rex:null};if(errand(S,'rubbish'))bins(S)[0].n=4},
  left:S=>S.m.errands.l.filter(e=>!e.done).length,
  evening(S){const r=S.m.errands.rex;if(r){r.need=null;r.bubble=null;r.busy=null}},
  step(S,dt){const m=S.m.errands,t=S.m.stops;if(!t||S.phase!=='day')return;
    if(t.count!==m.seen){m.seen=t.count;if(m.l.some(e=>!e.done))inc(S,'errandstops')}
    if(!errand(S,'rex'))return;const p=G.npc(S,'rex'),k=G.st(S,'kiosk');if(!p){tick(S,'rex');return}
    if(!m.rex){if(t.on&&t.t>6&&m.l.every(e=>e.done||e.got||e.k==='rex')&&(G.isFree(p)||p.busy==='play')){m.rex=p;p.busy='errand';G.send(S,p,{x:k.x+34,y:k.y+7},120);G.bark(S,'stop','rex',true)}return}
    if(!t.on){                                                    // it left without him; he caught it. He always does
      m.rex=null;m.miss++;p.need=null;p.bubble=null;const d=seatsOut(S)||S.n;const q=G.stand(S,p,d);p.x=q.x;p.y=q.y;p.room=d.room;p.path=[];p.busy=null;p.pose='cheer';p.wait=2;if(m.miss>1)tick(S,'rex');return}
    if(!p.need&&!p.path.length){G.need(S,p,'rex','train');p.pose='talk'}},
  act(S,who,th){const m=S.m.errands,b=hand(S,who),C=b.carry;
    if(th.k==='kiosk'){if(!S.m.stops.on)return'station';const p=errand(S,'pies'),w=errand(S,'water'),k=p&&!p.got?p:w&&!w.got?w:null;if(!k)return C?'full':'nothing';if(C)return'full';
      return[.7,()=>{k.got=1;take(S,b,th,k.k==='pies'?{k:'pies',n:4}:{k:'bucket',n:1})},'wave']}
    if(C&&C.k==='pies'&&th===(first(S,'table')||G.st(S,'kettle')))return[.5,()=>{drop(S,b,th);tick(S,'pies');G.chore(S,th,{who,pay:5})},'wipe'];
    if(C&&C.k==='bucket'&&th.k==='kettle')return[.6,()=>{drop(S,b,th);tick(S,'water');G.chore(S,th,{who,pay:4})},'pour'];
    if(th.need==='rex')return[.5,()=>{tick(S,'rex');G.soothe(S,th);th.mood='o';m.rex=null;const d=seatsOut(S);G.send(S,th,d?G.stand(S,th,d):S.n,140);G.chore(S,th,{who,pay:5})},'hug']}});

/* ================= 7.21 MOUSTACHES ================= five shapes; the bare lip shows the shape it misses */
const WEAR=['gloria','rex','max','ruby','coco'];
mech('moustaches',{on:spec=>uses('moustaches')(spec)&&WEAR.some(w=>(spec.cast||[]).includes(w)),
  init(S){WEAR.forEach((w,i)=>{const p=G.npc(S,w);if(p)p.moustache=i+1});S.m.moustaches={n:cfg(S,'moustaches',{n:8}).n,t:B.mous.first,loose:0}},
  left:S=>S.m.moustaches.n, later:S=>S.m.moustaches.n,
  hurry(S){const m=S.m.moustaches;return m.n>0&&fall(S,m)},
  evening(S){WEAR.forEach((w,i)=>{const p=G.npc(S,w);if(p){p.moustache=i+1;if(p.need==='moustache')G.soothe(S,p)}})},
  step(S,dt){const m=S.m.moustaches;if(S.phase!=='day'||m.n<=0)return;
    if(m.loose>0){if((m.loose-=dt)<=0)fall(S,m)}
    if(S.m.stops&&!S.npc.some(p=>p.who==='coco'))return;if((m.t-=dt)<=0)m.t=fall(S,m,S.m.stops?'coco':null)?B.mous.every*(S.m.stops?2:1):2},     // Coco's never holds
  tap(S,th){if(th.need!=='moustache'||S.n.carry||S.q.length||!th.lost||!S.items.includes(th.lost))return;G.queue(S,th.lost);G.queue(S,th);return true},
  act(S,who,th){const b=hand(S,who),C=b.carry;
    if(th.type==='item'&&th.k==='moustache')return C?'full':[.3,()=>{G.drop(S,th);take(S,b,th,{k:'moustache',v:th.v,list:['moustache']})},'kneel'];
    if(th.need!=='moustache')return;const mine=C&&C.k==='moustache'&&C.v===th.lost.v;
    return mine?[.4,()=>{b.carry=null;th.moustache=C.v+1;th.lost=null;G.soothe(S,th);inc(S,'moustaches');G.chore(S,th,{who,pay:3})},'hug']:C&&C.k!=='moustache'?'full':'notmine'}});
function fall(S,m,who){const l=S.npc.filter(p=>p.moustache&&WEAR.includes(p.who)&&(!who||p.who===who)&&(G.isFree(p)||p.busy==='play'));if(!l.length||!m.n)return false;
  const p=G.pick(S,l),i=item(S,'moustache',{near:p,by:p,v:p.moustache-1});if(!i)return false;m.n--;p.lost=i;p.play=0;G.need(S,p,'moustache','mous'+p.moustache);p.moustache=0;p.pose='think';p.mood='o';G.bark(S,'moustache');return true}

/* ================= 7.22 QUIET =================
   S.noise 0..100. At 100 the sleeper stirs, and everybody is a piece of furniture for three seconds. */
const LOUD={dish:12,sink:12,table:12,stove:6,kiosk:3,bin:5,platbin:5,washtub:6,woodpile:7,fire:6};
const loud=(th)=>th.noise!=null?th.noise:th.type==='item'?th.k==='toys'&&th.v===0?7:(SN.itemKinds[th.k]||{}).noise||3:th.type==='station'?LOUD[th.k]||3:2;
mech('quiet',{on:uses('quiet','hour'),
  init(S){const c=cfg(S,'quiet'),m=S.m.quiet={freeze:0,warned:0,t:B.quiet.pet[0],pet:null,n:0};S.noise=0;
    S.on.push({name:'still',step(S){if(frozen(S))for(const p of S.npc)if(p.fz){p.anim='freeze';p.mv=0;p.face='o'}}});     // asked last: whatever others made of them
    for(const w of c.asleep||[]){const p=G.npc(S,w),s=p&&G.pick(S,seats(S));if(!s)continue;p.asleep=1;p.own=1;p.x=s.x;p.y=s.y;p.room=s.room;p.dir=s.dir||1;p.sits=s;p.path=[];p.anim='doze';p.face='sleep';m.sleepers=(m.sleepers||[]).concat(p)}},
  chore(S,th,o){const m=S.m.quiet;if(S.phase==='day'&&!m.freeze)S.noise+=(loud(th)+(o.who!==S.who?B.quiet.helper:0))*(S.m.hour?B.quiet.all:B.quiet.k)},
  evening(S){const m=S.m.quiet;if(m.freeze>0)thaw(S,m);S.noise=0;hushed(m);for(const p of m.sleepers||[]){p.asleep=0;p.own=0;p.sits=null;p.anim='sit'}},
  tap(S,th){const m=S.m.quiet;if(!m.pet||th!==m.pet)return;hushed(m);S.noise=Math.max(0,S.noise-12);G.pay(S,1,th);E('soothed',S,{npc:th});G.bark(S,'quietWarn',S.who,true);return true},
  work:S=>frozen(S)||undefined,
  step(S,dt){const m=S.m.quiet;if(S.phase!=='day')return;
    if(m.freeze>0){m.freeze-=dt;S.chain.gap=Math.max(0,S.chain.gap-dt);                                       // the tune waits with them
      if(m.freeze<=0)thaw(S,m);return}
    if(S.n.boost>0&&S.n.mv)S.noise+=B.quiet.coffee*dt;
    if(!m.hold)S.noise=Math.max(0,S.noise-B.quiet.drain*dt);
    if(m.pet){const p=m.pet;p.ring+=dt/(B.quiet.hush*S.slow);if(p.ring>=1||p.need){if(!p.need)S.noise+=B.quiet.call;hushed(m);p.anim='talk'}}
    else if(!m.mute&&(m.t-=dt)<=0){m.t=G.between(S,B.quiet.pet);const l=S.npc.filter(p=>(p.who==='oscar'||p.who==='biscuit')&&!p.need&&!p.busy&&!p.instant&&!p.asleep&&!p.task);
      if(l.length){const p=m.pet=G.pick(S,l);p.instant=1;p.bubble='shh';p.ring=0;p.pose=p.who==='biscuit'?'wag':'talk'}}
    if(S.noise>=100)stir(S,m);
    else if(S.noise>=B.quiet.warn&&!m.warned){m.warned=1;E('stir',S,{level:B.quiet.warn});G.bark(S,'quietWarn')}
    else if(S.noise<50)m.warned=0}});
function hushed(m){const p=m.pet;if(!p)return;m.pet=null;p.instant=0;p.bubble=null;p.ring=0;p.pose=null}
function stir(S,m){m.freeze=B.quiet.freeze;m.n++;S.noise=100;inc(S,'woke');hushed(m);
  for(const p of S.npc)if(!p.asleep&&!p.hidden){p.fz={own:p.own||0,anim:p.anim,pace:p.pace,face:p.face};p.own=1;p.pace=0;p.anim='freeze';p.mv=0;p.face='o'}
  const n=S.n;n.fz={anim:n.anim,pace:n.pace};n.pace=0;n.anim='freeze';n.mv=0;
  E('stir',S,{level:100});G.bark(S,'woke',S.m.hour&&m.n===1?'dasha':null,true)}
function thaw(S,m){m.freeze=0;S.noise=B.quiet.back;m.warned=0;for(const p of[...S.npc,S.n])if(p.fz){p.anim=p.fz.anim;p.pace=p.fz.pace;if(p!==S.n){p.own=p.fz.own;p.face=p.fz.face;p.wait=Math.max(p.wait,.6)}p.fz=null}}

/* ---------- day 29 ---------- Gloria takes the scarf to Coco herself. Nobody has to tap anything */
mech('gloriascarf',{on:uses('gloriaScarf'),
  init(S){S.m.gscarf={st:0,t:0}},
  step(S,dt){const m=S.m.gscarf,g=G.npc(S,'gloria'),c=G.npc(S,'coco');if(S.phase!=='bed'||!g||!c||m.st>3)return;
    if(!m.st){if(c.wish!=='scarf')return;const t=S.pops.find(p=>p.k==='scarf');if(!t)return;m.st=1;m.t=1.2;m.th=t;g.need=null;g.bubble=null;g.busy='scarf';g.pose=null;g.seat=null;g.path=[];return}
    if(m.st===1){if((m.t-=dt)>0)return;m.st=2;G.send(S,g,G.stand(S,g,m.th),58);return}
    if(g.path.length)return;
    if(m.st===2){if(!S.pops.includes(m.th)){m.st=4;g.busy=null;return}gone(S,m.th);take(S,g,m.th,{k:'scarf'});m.st=3;m.t=1.4;G.send(S,g,G.stand(S,g,c),40);return}
    g.pose='hug';if((m.t-=dt)>0)return;m.st=4;g.carry=null;g.pose=null;g.busy=null;if(c.wish!=='scarf')return;
    /* bedtime.js knows how a wish comes true: Dasha's hands are borrowed for a moment */
    const n=S.n,was=n.carry;n.carry={k:'scarf',n:1,list:[]};const a=G.act(S,S.who,c);if(Array.isArray(a))a[1]();n.carry=was}});

/* ================= 7.24 THE YARD ================= */
/* ---------- apples ---------- fall under the trees; to the stove when jam is wanted, otherwise into the kitchen */
const pantry=S=>first(S,'basket','fridge','sugar','jars','stove');
const onlyFruit=C=>!!C&&C.k==='food'&&C.list.length>0&&C.list.every(k=>k==='apple'||k==='egg');
const recipeWants=S=>{const r=G.recipe&&S.m.cook&&G.recipe(S);return r&&r.state==='need'?r.need.filter(n=>n.got<2).map(n=>n.k):[]};
mech('apples',{on:uses('apples','hens'),
  init(S){const n=(S.spec.x||{}).apples?cfg(S,'apples',{n:12}).n:0,y=S.P.rooms.find(r=>r.out&&r.id!=='platform');
    S.m.apples={n,t:B.apple.first,trees:S.P.trees||(y?[.2,.5,.8].map(k=>({x:y.x+y.w*k,y:y.floor[0],room:y.id})):[{x:S.n.x,y:S.n.y}])};
    for(let i=0;i<Math.min(4,n);i++)windfall(S,S.m.apples)},
  left:S=>S.m.apples.n, later:S=>S.m.apples.n,
  hurry(S){return S.m.apples.n>0&&windfall(S,S.m.apples)},
  step(S,dt){const m=S.m.apples;if(S.phase!=='day'||!m.n||(m.t-=dt)>0)return;let k=0;for(const i of S.items)if(i.k==='apple')k++;m.t=k<B.apple.most&&windfall(S,m)?B.apple.every*(.7+S.rnd()*.6):1},
  act(S,who,th){const b=hand(S,who),C=b.carry;
    if(th.type==='item'&&th.k==='apple'){if(C&&(C.k!=='food'||C.n>=(onlyFruit(C)?G.cap(S,'apple'):G.cap(S,'food'))))return'full';
      return[.3,()=>{const c=b.carry||(b.carry={k:'food',n:0,list:[]});c.n++;c.list.push('apple');G.drop(S,th);G.credit(S,th.room,1);E('pick',S,{carry:c,thing:th})},'kneel']}
    if(onlyFruit(C)&&th===pantry(S)){const w=recipeWants(S);if(C.list.some(k=>w.includes(k)))return th.k==='stove'?undefined:'needstove';
      return[.5,()=>{const c=drop(S,b,th);if(c)G.chore(S,th,{who,n:c.n,pay:2*c.n})},'pour']}}});
function windfall(S,m){const t=G.pick(S,m.trees),i=item(S,'apple',{near:t,room:t.room});if(!i)return false;m.n--;i.fell=S.now;return true}

/* ---------- hens ---------- wander wherever they like; each clap sends one a good way home. need 'bed' = it belongs elsewhere */
mech('hens',{on:(spec,S)=>uses('hens')(spec)&&!!S&&!!G.st(S,'coop'),
  init(S){const n=Math.min(5,cfg(S,'hens',{n:5}).n),l=indoors(S),m=S.m.hens={n,home:0,l:[]};
    for(let i=0;i<n;i++){const p=G.npc(S,'hen'+(i+1))||G.person(S,'hen'+(i+1),W.anywhere(S,l[i%l.length].id));p.own=1;p.need='bed';p.claps=0;p.wait=S.rnd()*4;p.hen=1;m.l.push(p)}},
  left(S){const m=S.m.hens;return m.l.length*2-(G.st(S,'coop').n||0)},
  step(S,dt){const m=S.m.hens,c=G.st(S,'coop');if(frozen(S)||S.phase!=='day')return;
    for(const p of m.l.slice()){const held=S.n.job&&S.n.job.thing===p;if(held){p.path=[];p.anim='idle';p.mv=0;continue}
      G.walk(p,(p.run||B.hen.sp)*p.pace,dt);p.room=W.room(S.P,p.x,p.y);p.anim=p.mv?p.run?'run':'walk':p.perched?'sit':'eat';
      if(p.path.length)continue;
      if(p.run){p.run=0;p.wait=4+S.rnd()*3;
        if(hyp(p.x-c.x,p.y-c.y)<40){m.l.splice(m.l.indexOf(p),1);S.npc.splice(S.npc.indexOf(p),1);for(let i=S.q.length-1;i>=0;i--)if(S.q[i]===p)G.unqueue(S,i);m.home++;c.n=m.home;inc(S,'hens');if(S.t<=60)inc(S,'hens60');
          E('hen',S,{home:true,npc:p});item(S,'egg',{near:c,room:c.room});continue}}
      if((p.wait-=dt)>0)continue;p.wait=3+S.rnd()*5;p.perched=0;
      /* a hen likes a chair, and a bed best of all */
      const l=[...(S.P.seats||[]),...all(S,'bed').map(b=>({x:b.x,y:b.y+4,room:b.room}))].filter(s=>W.open(S,s.room));
      if(l.length&&S.rnd()<.3){const s=G.pick(S,l);p.perched=1;p.path=W.route(S.P,p,s)}
      else{const r=S.rnd()<.6&&W.def(S.P,p.room)?{id:p.room}:G.pick(S,S.P.rooms.filter(r=>W.open(S,r.id)));p.path=W.route(S.P,p,W.anywhere(S,r.id))}}},
  act(S,who,th){if(!th.hen)return;const c=G.st(S,'coop');
    return[.35,()=>{th.claps++;th.perched=0;let way=W.route(S.P,th,{x:c.x+(S.rnd()-.5)*16,y:c.y+10});
      if(th.claps<B.hen.claps){let d=B.hen.run,x=th.x,y=th.y;const l=[];for(const q of way){const k=hyp(q.x-x,q.y-y);if(k>=d){if(d>4)l.push({x:x+(q.x-x)*d/k,y:y+(q.y-y)*d/k,link:q.link});break}l.push(q);d-=k;x=q.x;y=q.y}way=l}
      th.path=way;th.run=150;G.pay(S,1,th);E('hen',S,{home:false,npc:th});G.bark(S,'hen',th.claps===1?null:S.who)},'clap']}});

/* ---------- well and washtub ---------- where there is a washtub and no washing machine. The wet basket goes to mech-a's line */
const dirtyClothes=(S,tub)=>tub.n>0||S.items.some(i=>i.k==='clothes')||[S.n,...S.npc].some(p=>holds(p,'clothes'));
mech('washtub',{on:(spec,S)=>!!S&&!!G.st(S,'washtub')&&!G.st(S,'washer'),
  init(S){const s=G.st(S,'washtub');s.water=0;s.n=0;S.m.washtub={}},
  step(S){const s=G.st(S,'washtub'),w=G.st(S,'well');if(S.phase!=='day'){s.bubble=null;if(w)w.bubble=null;return}
    if(!S.m.tea||s!==sink(S))s.bubble=s.n&&s.water&&!S.n.carry?'wet':null;if(w)w.bubble=s.n&&!s.water&&!S.n.carry?'bucket':null},
  evening(S){const s=G.st(S,'washtub'),w=G.st(S,'well');s.bubble=null;if(w)w.bubble=null},
  act(S,who,th){const b=hand(S,who),C=b.carry,tub=G.st(S,'washtub'),well=G.st(S,'well');
    if(th===well){if(C)return C.k==='bucket'&&tub.water?[.3,()=>{drop(S,b,th)},'pour']:'full';return tub.water?'nothing':dirtyClothes(S,tub)?[.8,()=>take(S,b,th,{k:'bucket'}),'pour']:'nothing'}
    if(th===tub){
      if(C&&C.k==='clothes')return[.5,()=>{const c=drop(S,b,th);if(c)tub.n+=c.n},'kneel'];
      if(C&&C.k==='bucket')return tub.water?'nothing':[.5,()=>{drop(S,b,th);tub.water=1},'pour'];
      if(C)return C.k==='glass'?undefined:'full';if(!tub.n)return'needclothes';if(well&&!tub.water)return'needwater';
      return[B.scrub*(1-T.wash*levels(S,'wash')),()=>{const n=Math.min(6,tub.n);tub.n-=n;if(!tub.n)tub.water=0;take(S,b,th,{k:'basket',n,wet:S.on.some(m=>m.name==='line')?1:0})},'wipe']}}});

/* ---------- the fire ---------- forty seconds an armful. Out: frost on the windows, and everybody puts on a hat */
/* where Rex helps, one tap on him is an armful: he goes for it himself */
function lumber(S,m,dt,s){const p=G.npc(S,'rex'),w=G.st(S,'woodpile');if(!p||!(S.spec.helpers||[]).includes('rex'))return;
  if(p.busy==='wood'){if(p.path.length)return;p.pose='kneel';if((p.tw-=dt)>0)return;p.pose=null;if(!p.carry){take(S,p,w,{k:'wood'});p.tw=.5;G.send(S,p,G.stand(S,p,s),80);return}
    drop(S,p,s);m.t=m.d;s.state='lit';p.busy=null;p.wait=1;G.chore(S,s,{who:'rex'});return}
  const on=S.phase==='day'&&m.t/m.d<.45&&(G.isFree(p)||p.busy==='play')&&(p.log||!p.instant&&(!p.bubble||p.bubble==='hand'));if(on){p.log=1;p.instant=1;p.offer=0;p.bubble='wood'}else if(p.log)unlog(p)}
const unlog=p=>{p.log=0;p.instant=0;if(p.bubble==='wood')p.bubble=null};
const HATS=['knit','ushanka','cone','chef','crown','beanie','santa'];
mech('fire',{on:(spec,S)=>uses('fire')(spec)&&!!S&&!!G.st(S,'fire')&&!!G.st(S,'woodpile'),
  init(S){const d=cfg(S,'fire',{sec:B.wood}).sec*S.slow,s=G.st(S,'fire');S.m.fire={d,t:d,cold:0,hats:0};s.state='lit';s.burn=1;S.stats.fireout=0},
  step(S,dt){const m=S.m.fire,s=G.st(S,'fire'),day=S.phase==='day';if(day&&m.t>0){m.t=Math.max(0,m.t-dt);if(!m.t){s.state='out';m.hats=1;inc(S,'fireout');E('burn',S,{thing:s,fire:1});
        S.npc.forEach((p,i)=>{if(!p.hat&&!p.hen&&!/^(baron|biscuit|oscar|robot)$/.test(p.who)){p.hat=HATS[i%HATS.length];if(G.isFree(p)&&!p.path.length){p.pose='shiver';p.wait=3}}});S.n.hat=S.n.hat||'knit';G.bark(S,'cold',null,true)}}
    s.burn=m.t/m.d;m.cold=SN.clamp(m.cold+(m.t?-dt:dt)*.4,0,1);s.bubble=day&&s.burn<.3?'wood':null;lumber(S,m,dt,s)},
  tap(S,th){if(!th.log)return;unlog(th);th.busy='wood';th.tw=.5;th.seat=null;const w=G.st(S,'woodpile');G.send(S,th,G.stand(S,th,w),80);inc(S,'asked');E('helper',S,{who:'rex',state:'go',npc:th});G.bark(S,'helper','rex',true);return true},
  evening(S){const p=G.npc(S,'rex');if(p&&(p.log||p.busy==='wood')){unlog(p);p.busy=null;p.carry=null;p.pose=null}},
  act(S,who,th){const m=S.m.fire,b=hand(S,who),C=b.carry;
    if(th.k==='woodpile')return C?'full':m.t/m.d<.6?[.5,()=>take(S,b,th,{k:'wood'}),'kneel']:'later';
    if(th.k==='fire')return C&&C.k==='wood'?[.5,()=>{drop(S,b,th);m.t=m.d;th.state='lit';G.chore(S,th,{who,pay:3});},'kneel']:C?C.stiff?undefined:'full':m.t/m.d<.6?'needwood':'nothing'}});
mech('snow',{on:uses('snow'),init(S){S.snow=0;S.m.snow={on:0}},
  step(S,dt){const m=S.m.snow;if(!m.on&&S.total&&S.left<=S.total*.55){m.on=1;E('snow',S);G.bark(S,'snow',null,true)}if(m.on)S.snow=Math.min(1,S.snow+dt/50)}});

/* ================= 7.18 MANY HANDS AT ONE TABLE =================
   need -> make (24 parts) -> tray -> stove -> table -> plates. While they make, one tap on anybody calls him to the table. */
const COOKS=['gloria','rex','max','ruby','tim','violetta','zoya','captain'];
mech('dumplings',{on:(spec,S)=>uses('dumplings')(spec)&&!!S&&!!G.st(S,'table')&&!!G.st(S,'stove'),
  init(S){S.m.dumplings={st:'need',parts:cfg(S,'dumplings',{n:24}).n,got:[],row:[]};G.st(S,'table').bubble='flour'},
  left(S){const m=S.m.dumplings,i=['need','make','tray','carry','boil','serve','eat','plates','wash','done'].indexOf(m.st);return i>8?0:(i<1?1:0)+(i<2?m.parts:0)+(i<6?1:0)+1},
  evening(S){for(const p of S.npc)if(p.busy==='table'||p.busy==='feast'){p.busy=null;p.pose=null}free1(S)},
  tap(S,th){const m=S.m.dumplings;if(m.st!=='make'||!th.call)return;
    const t=G.st(S,'table'),l=S.P.stations[t.id].eat||[[-34,1,1],[34,1,-1],[-17,-3,1],[17,-3,-1],[-48,3,1],[48,3,-1]],e=l.find(e=>!S.npc.some(p=>p.busy==='table'&&p.chair===e))||l[0];
    uncall(th);th.offer=0;th.busy='table';th.chair=e;th.tt=B.dough.stay;th.tp=B.dough.helper;th.pose=null;th.seat=null;G.send(S,th,{x:t.x+e[0],y:t.y+e[1]},100);
    E('helper',S,{who:th.who,state:'go'});G.bark(S,'dumpling',th.who,true);return true},
  step(S,dt){const m=S.m.dumplings,t=G.st(S,'table'),s=G.st(S,'stove');if(S.phase!=='day')return;
    if(m.st==='make'){
      for(const p of S.npc){if(!COOKS.includes(p.who))continue;p.lazy=Math.max(0,(p.lazy||0)-dt);
        if(p.busy==='table'){if(p.path.length)continue;p.pose='stir';p.dir=p.chair[2]||1;p.tt-=dt;if((p.tp-=dt)<=0&&m.parts>0){p.tp=B.dough.helper;part(S,m,t,p.who,1)}if(p.tt<=0||!m.parts){p.busy=null;p.pose=null;p.lazy=B.dough.rest}}
        else{const can=m.st==='make'&&!p.lazy&&(G.isFree(p)||p.busy==='play');if(can&&(p.call||!p.instant&&(!p.bubble||p.bubble==='hand'))){p.call=1;p.instant=1;p.offer=0;p.bubble='dumpling'}else if(p.call)uncall(p)}}
      t.ring=0;if(m.parts<=0){m.st='tray';free1(S)}}
    else if(m.st==='boil'&&s.state==='done'&&!s.bubble)s.bubble='dumplings';
    else if(m.st==='eat'){for(const p of S.npc)if(p.busy==='feast'&&!p.path.length){p.pose='sit';p.mood='chew'}
      if((m.t-=dt*S.fast)<=0){m.st='plates';t.state='plates';for(const p of S.npc)if(p.busy==='feast'){p.busy=null;p.pose=null;p.mood=null}}}
    const B1={need:'flour',make:'dumpling',tray:'dumplings',plates:'plates'}[m.st];if(B1||!(S.m.cook&&S.m.cook.cur))t.bubble=S.n.carry&&S.n.carry.k==='dinner'?'dumplings':B1||null},
  act(S,who,th){const m=S.m.dumplings,b=hand(S,who),C=b.carry,t=G.st(S,'table'),s=G.st(S,'stove'),d=first(S,'dish','sink');if(th.type!=='station'||m.st==='done'||(C&&/^(pies|jar)$/.test(C.k)))return;
    /* another meal of the day has the table or the hands: the kitchen goes first */
    if(C&&(C.k==='dinner'&&C.recipe!=='dumplings'||C.k==='plates'&&!C.big)||th===t&&!(m.st==='need'&&C&&C.k==='food'&&C.list.some(k=>k==='flour'||k==='filling'))&&S.m.cook&&S.m.cook.cur&&!/^(eat|plates)$/.test(m.st)&&/^(eat|candles|plates)$/.test(t.state))return;
    if(th===t&&C&&C.k==='dumplings'&&s.state!=='idle')return[.3,()=>{drop(S,b,th);m.st='tray'},'pour'];
    if(m.st==='need'){const from={flour:first(S,'cupboard','sideboard','sugar','fridge')||s,filling:first(S,'fridge','cellar','cupboard')||s},miss=['flour','filling'].filter(k=>!m.got.includes(k)&&!(C&&C.list&&C.list.includes(k)));
      if(th===t){const has=C&&C.k==='food'&&C.list.filter(k=>from[k]);return has&&has.length?[.5,()=>{const c=drop(S,b,th);for(const k of c.list)if(from[k]&&!m.got.includes(k))m.got.push(k);if(m.got.length>1){m.st='make';E('machine',S,{st:t,state:'run'})}},'pour']:C?'full':'needfood'}
      if(th===s&&C&&C.k==='food'&&C.list.some(k=>from[k])&&!C.list.some(k=>recipeWants(S).includes(k)))return'later';   // the stove would only throw it away
      const l=miss.filter(k=>from[k]===th);if(l.length)return C&&C.k!=='food'?'full':[.5,()=>{const c=b.carry||(b.carry={k:'food',n:0,list:[]});c.list.push(...l);c.n+=l.length;E('pick',S,{carry:c,thing:th})},'kneel'];return}
    if(th===t&&m.st==='make')return C?'full':m.parts>0?[B.dough.sec,()=>part(S,m,t,who,B.dough.each),'stir']:'wait';
    if(th===t&&m.st==='tray')return C?'full':s.state!=='idle'||S.m.cook&&S.m.cook.cur&&S.m.cook.cur.state==='cook'?'busy':[.4,()=>{m.st='carry';take(S,b,th,{k:'dumplings'})},'kneel'];
    if(th===s&&C&&C.k==='dumplings')return s.state!=='idle'?'busy':[.5,()=>{drop(S,b,th);m.st='boil';s.recipe='dumplings';G.run(S,s,B.dough.boil*(1-T.cook*levels(S,'cook')))},'pour'];
    if(th===s&&m.st==='boil')return s.state==='run'?'wait':C?C.k==='food'?[.3,()=>{drop(S,b,th)},'pour']:'full':[.3,()=>{s.state='idle';s.bubble=null;m.st='serve';take(S,b,th,{k:'dinner',recipe:'dumplings'})},'kneel'];
    if(th===t&&m.st==='serve'&&C&&C.recipe==='dumplings')return[.6,()=>{drop(S,b,th);m.st='eat';m.t=B.dough.eat;t.state='eat';t.recipe='dumplings';E('serve',S,{recipe:'dumplings'});G.chore(S,t,{who,pay:5});feast(S,t)},'pour'];
    if(th===t&&m.st==='eat')return'later';
    if(th===t&&m.st==='plates')return C?'full':[.5,()=>{t.state='idle';t.bubble=null;m.st='wash';if(d)take(S,b,th,{k:'plates',big:1});else{m.st='done';G.chore(S,t,{who,pay:5})}},'kneel'];
    if(th===d&&C&&C.big)return[.5,()=>{drop(S,b,th);m.st='done';G.chore(S,th,{who,pay:5})},'wipe']}});
function part(S,m,t,who,k){k=Math.min(k,m.parts);if(k<=0)return;m.parts-=k;inc(S,'dumplings',k*(who===S.who?2:3));for(let i=0;i<k;i++)m.row.push(who);G.chore(S,t,{who,n:k,pay:k});if(S.rnd()<.4)G.bark(S,'dumpling')}
function uncall(p){p.call=0;p.instant=0;if(p.bubble==='dumpling')p.bubble=null}
function free1(S){for(const p of S.npc)if(p.call)uncall(p)}
function feast(S,t){const l=S.P.stations[t.id].eat||[[-34,1,1],[34,1,-1],[-17,-3,1],[17,-3,-1],[-48,3,1],[48,3,-1]];let i=0;E('eat',S);for(const p of S.npc)if(COOKS.includes(p.who)&&(G.isFree(p)||p.busy==='play'||p.busy==='table')&&i<l.length){const e=l[i++];p.busy='feast';G.send(S,p,{x:t.x+e[0],y:t.y+e[1]},100)}G.bark(S,'eat')}

/* ================= DAY 35: THINGS IN PLAIN SIGHT ================= after 40 s without a find, one of them glows */
mech('hunt',{on:uses('hunt'),
  init(S){const c=cfg(S,'hunt',{n:6}),l=c.things||c.list||['crown','branch','curtain','bell','lantern','wings'],n=Math.min(c.n,l.length)||l.length,m=S.m.hunt={l:[],t:0};
    walls(S,S.P.hunt,n).slice(0,n).forEach((p,i)=>m.l.push(pop(S,l[i],p,{hunt:1,z:p.sy!=null?p.sy-9:undefined})))},
  left:S=>S.m.hunt.l.filter(t=>!t.found).length,
  step(S,dt){const m=S.m.hunt;if(S.phase!=='day')return;m.t+=dt;if(m.t>B.hunt&&!m.l.some(t=>t.glow&&!t.found)){const l=m.l.filter(t=>!t.found);if(l.length){G.pick(S,l).glow=1;inc(S,'hinted')}}},
  act(S,who,th){if(!th.hunt)return;return[.4,()=>{if(th.found)return;th.found=1;S.m.hunt.t=0;gone(S,th);E('pick',S,{carry:{k:th.k,n:1,list:[]},thing:th});G.chore(S,th,{who,pay:4});G.bark(S,'hunt')},'wave']}});

/* ================= DAY 36: PACKING ================= two of their own things in every bag */
const OWN={rex:['hat','coat'],gloria:['gown','flowers'],max:['car','shoe'],ruby:['books','drawing'],coco:['bear','duck'],violetta:['lamp','branch'],tim:['picture','book']};
mech('pack',{on:uses('pack'),
  init(S){const v=S.spec.x.pack,own=typeof v==='object'?v:OWN,who=Object.keys(own).filter(w=>typeof v==='object'||G.npc(S,w)),m=S.m.pack={bags:[]},d=first(S,'door')||S.n,r=W.def(S.P,d.room)||indoors(S)[0];
    who.forEach((w,i)=>{const p=(S.P.bags||[])[i]||{x:SN.clamp(r.x+26+i*34%(r.w-52),r.x+16,r.x+r.w-16),y:r.floor[1]-2,room:r.id};m.bags.push(pop(S,'suitcase',p,{own:w,n:0,max:own[w].length}))});
    for(const w of who)for(const k of own[w]){const i=item(S,'thing',{v:k});if(i)i.own=w;else m.bags.find(b=>b.own===w).max--}},
  left:S=>[S.n,...S.npc].filter(p=>p.carry&&p.carry.own).length,
  evening(S){for(const b of S.m.pack.bags)b.bubble=null},
  step(S){const C=S.n.carry;for(const b of S.m.pack.bags){b.free=b.n>=b.max?1:0;b.bubble=S.phase==='day'&&C&&C.own===b.own?C.k:null}},
  act(S,who,th){const b=hand(S,who),C=b.carry;
    if(th.type==='item'&&th.k==='thing'&&th.own)return C?'full':[.3,()=>{G.drop(S,th);take(S,b,th,{k:th.v,own:th.own,list:[th.v]})},'kneel'];
    if(th.k!=='suitcase'||!th.own)return;return C&&C.own===th.own?[.4,()=>{drop(S,b,th);th.n++;G.chore(S,th,{who,pay:3})},'kneel']:C&&C.own?'notmine':C?'full':'nothing'}});

/* ================= DAY 38: THIRTEEN JARS ================= twelve find a shelf. The thirteenth goes to the dressing table: it is a cream now */
mech('jars',{on:uses('jars'),
  init(S){const n=cfg(S,'jars',{n:13}).n,l=all(S,'sideboard','shelf','cupboard','jars','vaseshelf','fridge').slice(0,4),odd=first(S,'vanity','tub'),p=S.P.crate||spotBy(S,first(S,'doormat','door')||S.n,(indoors(S).find(r=>/dining|kitchen/.test(r.id))||{}).id);
    const m=S.m.jars={left:n,l,cap:{}};if(!l.length){m.left=0;return}const main=odd&&n>1?n-1:n;l.forEach((s,i)=>m.cap[s.id]=Math.floor(main/l.length)+(i<main%l.length?1:0));if(odd&&n>1){m.cap[odd.id]=1;m.odd=odd}
    m.crate=pop(S,'jam',p,{jars:1})},
  left(S){let n=S.m.jars.left;for(const p of[S.n,...S.npc])if(p.carry&&p.carry.shelf)n+=p.carry.n;return n},
  evening(S){for(const id in S.m.jars.cap)S.st[id].bubble=null},
  step(S){const m=S.m.jars,c=S.n.carry,on=S.phase==='day'&&c&&c.shelf;for(const id in m.cap){const s=S.st[id];if(on&&m.cap[id]>0)s.bubble='jam';else if(s.bubble==='jam')s.bubble=null}},
  act(S,who,th){const m=S.m.jars,b=hand(S,who),C=b.carry;
    if(th===m.crate){const have=C&&C.shelf?C.n:0,n=Math.min(G.cap(S,'jam')-have,m.left);if(C&&!C.shelf)return'full';return n>0?[.4,()=>{const k=Math.min(n,m.left);if(k<=0)return;m.left-=k;if(b.carry)b.carry.n+=k;else take(S,b,th,{k:'jam',n:k,shelf:1});if(!m.left)gone(S,th)},'kneel']:'full'}
    if(C&&C.shelf&&m.cap[th.id]!=null)return m.cap[th.id]>0?[.5,()=>{const k=Math.min(b.carry.n,m.cap[th.id]);m.cap[th.id]-=k;th.jars=(th.jars||0)+k;b.carry.n-=k;if(!b.carry.n)drop(S,b,th);G.chore(S,th,{who,n:k,pay:2*k})},'wipe']:'later'}});

/* ================= 7.25 THE TREE ================= twelve ornaments, one cat */
mech('tree',{on:(spec,S)=>uses('tree')(spec)&&!!S&&!!G.st(S,'tree'),
  init(S){const c=cfg(S,'tree',{n:12,climbs:2}),t=G.st(S,'tree'),r=W.def(S.P,t.room),p=S.P.crate&&S.P.crate.room===t.room?S.P.crate:spotBy(S,{x:t.x-60,y:t.y},r&&r.id);
    S.m.tree={n:c.n,box:c.n,hung:0,climbs:Array.from({length:c.climbs},(_,i)=>Math.round(c.n*(i+1)/(c.climbs+1))+(i?1:0)),st:'up',crate:pop(S,'gift',p,{orn:1})};S.stats.treefall=0},
  left(S){const m=S.m.tree;return m.box+(m.st==='down'?1:0)-(G.st(S,'tree').n||0)},
  ready:S=>S.m.tree.st==='up',
  evening(S){const m=S.m.tree;if(m.cat)down(S,m)},
  tap(S,th){const m=S.m.tree;if(m.st!=='sway'||(th!==m.cat&&th.k!=='tree'))return;m.st='up';down(S,m);G.pay(S,2,G.st(S,'tree'));inc(S,'treesaved');E('tree',S,{state:'saved'});G.bark(S,'vaseSaved','baron',true);return true},
  step(S,dt){const m=S.m.tree,t=G.st(S,'tree');if(S.phase!=='day'||frozen(S))return;
    t.bubble=m.st==='down'?'tree':m.st!=='up'?null:S.n.carry&&S.n.carry.k==='ornament'?'ornament':null;m.crate.bubble=m.box>0&&!S.n.carry&&m.st!=='down'?'ornament':null;m.crate.free=m.box?0:1;
    m.rest=Math.max(0,(m.rest||0)-dt);
    if(m.st==='up'&&!m.rest&&m.climbs.length&&m.hung>=m.climbs[0]){const p=G.npc(S,'baron');if(!p){m.climbs.shift();return}if(!G.isFree(p))return;m.climbs.shift();m.cat=p;m.st='come';p.busy='tree';p.pose=null;p.seat=null;G.send(S,p,G.stand(S,p,t),130);G.bark(S,'treeWarn','baron',true)}
    else if(m.st==='come'&&!m.cat.path.length){const p=m.cat;m.st='sway';m.t=0;p.own=1;p.x=t.x;p.y=t.y;p.z=t.y+.4;p.anim='climb';p.instant=1;p.bubble='cat';t.instant=1;E('tree',S,{state:'sway'});G.bark(S,'treeWarn',S.who,true)}
    else if(m.st==='sway'){const p=m.cat,d=B.tree.warn*S.slow;m.t+=dt;const k=m.t/d;t.sway=.4+k*.8;p.ring=t.ring=Math.min(1,k);p.y=t.y-46*Math.min(1,k*1.5);p.anim='climb';
      if(k>=1){m.st='fall';m.t=0;down(S,m);inc(S,'treefall');E('tree',S,{state:'fall'});G.bark(S,'treeFall',null,true)}}
    else if(m.st==='fall'){m.t+=dt;t.fallen=SN.ease.io(SN.clamp(m.t/1.6,0,1));                              // slowly, and with dignity
      if(m.t>=1.6){m.st='down';S.extra++;const n=Math.min(B.tree.loose,m.hung);for(let i=0;i<n;i++)if(item(S,'ornament',{near:t,v:i})){m.hung--;S.extra++}t.n=m.hung}}
    else if(m.st==='rise'){t.fallen=Math.max(0,t.fallen-dt*2);if(!t.fallen)m.st='up'}},
  act(S,who,th){const m=S.m.tree,b=hand(S,who),C=b.carry;
    if(th===m.crate){if(!m.box)return'nothing';if(C&&C.k!=='ornament')return'full';const n=Math.min(m.box,G.cap(S,'ornament')-(C?C.n:0));return n>0?[.4,()=>{const k=Math.min(n,m.box);if(k<=0)return;m.box-=k;if(b.carry){b.carry.n+=k}else take(S,b,th,{k:'ornament',n:k})},'kneel']:'full'}
    if(th.k!=='tree')return;
    if(m.st==='down')return[1.1,()=>{if(m.st!=='down')return;m.st='rise';G.chore(S,th,{who,pay:3})},'hug'];
    if(m.st==='fall'||m.st==='rise')return'busy';
    return C&&C.k==='ornament'?[B.tree.hang*C.n,()=>{const c=b.carry;if(!c||m.st==='down'||m.st==='fall')return;drop(S,b,th);m.hung+=c.n;th.n=m.hung;E('tree',S,{state:'hang'});G.chore(S,th,{who,n:c.n,pay:2*c.n})},'hang']:C?'full':m.box?'box':'nothing'}});
function down(S,m){const p=m.cat,t=G.st(S,'tree');m.cat=null;m.rest=B.tree.rest;t.instant=0;t.sway=0;t.ring=0;t.bubble=null;if(!p)return;if(p.own){const q=G.stand(S,p,t);p.x=q.x;p.y=q.y;p.own=0}
  p.z=0;p.instant=0;p.bubble=null;p.ring=0;p.busy=null;p.pose=null;p.mood='flat';p.wait=.1;const l=indoors(S).filter(r=>r.id!==t.room);if(l.length)G.send(S,p,W.anywhere(S,G.pick(S,l).id),90)}

/* ================= DAY 39: THE CLOCK ON THE WALL ================= at twelve it is New Year, ready or not */
mech('midnight',{on:uses('midnight'),
  init(S){const c=cfg(S,'midnight',{from:B.midnight.from,sec:Math.round((S.spec.star||240)*1.1)});S.m.midnight={c,min:c.from,whole:c.from,told:0,struck:0};S.stats.midnight=0},
  ready(S){const m=S.m.midnight;if(!m.struck)S.stats.midnight=1;return true},
  evening(S){S.m.midnight.min=0},
  step(S,dt){const m=S.m.midnight,c=m.c;if(S.phase!=='day'||m.struck)return;
    m.min=S.relaxed?Math.min(m.min,Math.max(.6,c.from*(S.total?S.left/S.total:1))):Math.max(0,c.from*(1-S.t/c.sec));      // without the clock it waits for the last spoon
    const w=Math.ceil(m.min);if(w<m.whole){m.whole=w;E('clock',S,{min:w})}
    if(m.min<=10&&!m.told){m.told=1;if(!G.bark(S,'midnight','rex',true))G.bark(S,'midnight',null,true)}
    else if(m.min<=4&&m.told===1){m.told=2;G.bark(S,'midnight',G.pick(S,['zoya','captain','raisa','gloria'].filter(w=>G.npc(S,w)).concat('rex')),true)}
    if(m.min<=0){m.struck=1;E('midnight',S);for(const p of S.npc)if(G.isFree(p)&&!p.hen){p.busy='listen';p.listen=4;p.path=[];p.seat=null;p.pose='cheer';p.mood='joy'}}}});

/* ================= DAY 8½: YOU ARE THE CAT ================= */
const KNICK=['mug','book','picture','flowers','candle','glass','hat','applebowl','books','lamp'];
mech('cat',{on:uses('cat'),
  init(S){const c=cfg(S,'cat',{sec:B.cat.sec,n:10}),m=S.m.cat={c,l:[],cushion:0,stay:2,i:0};S.who='baron';for(const w of['baron','dasha'])if(G.npc(S,w))S.npc.splice(S.npc.indexOf(G.npc(S,w)),1);
    walls(S,S.P.shelves,c.n).slice(0,c.n).forEach((p,i)=>{const s=p.sx!=null?p:Object.assign({},p,{sx:p.x,sy:p.y,y:p.y-26});m.l.push(pop(S,s.k||KNICK[i%KNICK.length],s,{shelf:1,z:s.sy-8}))});
    /* she starts her round at the far end */
    const l=indoors(S).sort((a,b)=>W.dist(S.P,S.n,mid(b))-W.dist(S.P,S.n,mid(a)));m.round=l.map(mid);const d=m.d=G.person(S,'dasha',m.round[0]);d.own=1;d.hat='nightcap';d.tool='candle';d.face='tired'},
  left:S=>S.m.cat.l.length,
  act(S,who,th){if(who!=='baron')return;if(!th.shelf)return null;
    return[B.cat.push,()=>{const m=S.m.cat,i=m.l.indexOf(th);if(i<0)return;m.l.splice(i,1);gone(S,th);
      S.items.push({id:'i'+(++S.uid),type:'item',k:'thing',v:th.k,x:th.sx+(S.rnd()<.5?-9:9),y:th.sy+5,room:th.room,born:S.t,need:null,ring:0,bubble:null,free:1});
      inc(S,'knocked');E('shove',S,{thing:th});G.chore(S,th,{who,pay:2});const d=m.d;
      if(d.room===th.room&&W.def(S.P,d.room)){m.cushion=B.cat.cushion;d.path=[];d.dir=S.n.x>d.x?1:-1;d.pose='hips';m.stay=B.cat.cushion;inc(S,'caught');G.bark(S,'nightCaught','dasha',true);m.reply=1.6}
      else{G.bark(S,'night','baron');if(W.def(S.P,th.room)){d.path=W.route(S.P,d,{x:th.sx+(d.x>th.sx?22:-22),y:th.sy+4});d.pose=null;d.hurry=1;m.stay=0;m.look=2.4}}},'push']},
  work(S){if(!(S.m.cat.cushion>0))return;S.n.anim='sit';S.n.mv=0;return true},
  evening(S){const m=S.m.cat,e=S.P.entry;m.cushion=0;S.n.carry={k:'sock',n:1,list:['sock']};S.n.path=W.route(S.P,S.n,{x:e[0],y:e[1]});m.d.path=W.route(S.P,m.d,m.round[0])},
  night(S){const n=S.n;if(n.path.length)return false;n.hidden=1;return undefined},                                    // one sock, out of the picture
  step(S,dt){const m=S.m.cat,d=m.d;if(m.cushion>0)m.cushion-=dt;if(m.reply>0&&(m.reply-=dt)<=0)G.bark(S,'nightCaught','baron',true);
    if(!(S.phase==='day'&&m.stay>0&&(m.stay-=dt)>0)){G.walk(d,d.hurry?B.cat.comes:B.cat.dasha,dt);if(!d.path.length&&S.phase==='day'){if(d.hurry){d.hurry=0;d.pose='think';m.stay=m.look}else{m.i=(m.i+1)%m.round.length;m.stay=1.5;d.path=W.route(S.P,d,m.round[m.i]);d.pose=null}}}else d.mv=0;
    d.room=W.room(S.P,d.x,d.y);d.anim=d.mv?'walk':d.pose||'idle';
    if(S.phase==='day'&&!S.relaxed&&S.t>=m.c.sec&&m.l.length&&!S.n.job){for(const t of m.l)gone(S,t);m.l=[]}}});                  // dawn
const mid=r=>({x:r.x+r.w/2,y:(r.floor[0]+r.floor[1])/2+6,room:r.id});

/* ================= DAY 20½: YOU ARE GLORIA ================= a remark for every chore; the porridge; the scarf */
const REMARK={mud:0,sand:0,confetti:0,puddle:1,tub:1,clothes:2,washer:2,toys:3,ball:3,cable:3,dust:3,vanity:3,bed:4,stove:5,trash:6,bin:6,dish:7,table:7,fridge:7};
const say=(S,key,i)=>{S.said=S.now;S.spoke=S.who;S.idle=0;E('bark',S,{who:S.who,key,i,npc:S.n,room:W.room(S.P,S.n.x,S.n.y)})};
mech('heels',{on:uses('heels'),nights:1,
  init(S){const m=S.m.heels={said:-9,used:{},burnt:0,again:0,tries:0,scarf:0,done:0};S.who='gloria';for(const w of['gloria','dasha'])if(G.npc(S,w))S.npc.splice(S.npc.indexOf(G.npc(S,w)),1);
    const l=(S.P.seats||[]).filter(s=>W.open(S,s.room)&&(W.def(S.P,s.room)||{}).out===false),s=l.find(s=>/nurs|kids/.test(s.room))||l.find(s=>/bed/.test(s.room))||l[0],r=s&&W.def(S.P,s.room);
    const p=s?{x:s.x,y:s.y-13,room:s.room,sx:s.x,sy:SN.clamp(s.y+8,r.floor[0],r.floor[1])}:spotBy(S,S.n);m.th=pop(S,'scarf',p,{glow:1,free:1,shawl:1,z:s?s.y+.3:undefined})},
  act(S,who,th){const m=S.m.heels,b=hand(S,who),C=b.carry;
    if(th.shawl)return[.5,()=>{gone(S,th);m.scarf=1;S.n.scarf=1;G.bark(S,'scarfFound','gloria',true);const c=G.npc(S,'coco');if(c&&G.isFree(c)){c.path=[];c.pose='cry';c.mood='cry';c.wait=4;E('need',S,{npc:c,kind:'scarf'})}},'hug'];
    if(m.again&&th.k==='fridge')return C?'full':[.5,()=>take(S,b,th,{k:'food',list:['milk']}),'kneel'];
    if(m.again&&th.k==='stove')return holds(b,'food')?[.5,()=>{drop(S,b,th);m.again=0;th.bubble=null;const f=first(S,'fridge');if(f)f.bubble=null;G.run(S,th,6)},'pour']:C?'full':'needfood';
    if(m.end&&th===m.end&&th.need)return C?'full':[1,()=>tryAgain(S,m),'hug']},
  bedtime(S){const c=G.npc(S,'coco'),m=S.m.heels;if(!c){m.done=1;return}m.end=c;c.busy=null;const s=first(S,'crib');if(s){c.x=s.x;c.y=s.y+6;c.room=s.room}c.path=[];c.instant=0;m.wait=0;crying(S,m)},
  night:S=>S.m.heels.done?undefined:false,
  step(S,dt){const m=S.m.heels,s=G.st(S,'stove');
    /* it burns once, whatever you do */
    if(!m.burnt&&s&&s.state==='run'&&s.recipe==='porridge'&&s.t<.7&&S.phase==='day'){m.burnt=m.again=1;s.state='idle';s.t=0;s.ring=0;s.bubble='milk';const f=first(S,'fridge');if(f)f.bubble='milk';inc(S,'burn');E('burn',S,{thing:s});G.bark(S,'burn','gloria',true)}
    if(m.end&&!m.done){if(m.rest>0){if((m.rest-=dt)<=0)crying(S,m)}else if(!S.n.job&&!S.q.length&&(m.wait+=dt)>10)tryAgain(S,m)}}});
const SOOTHE=['bottle','nappy','cuddle'];
function crying(S,m){const c=m.end;if(m.tries>=3){m.done=1;c.need=null;c.bubble=null;c.busy='cry';c.pose='cry';c.mood='cry';S.q.length=0;S.n.path=[];S.n.pose='sit';say(S,'bark.heelsCall.gloria',0);return}
  m.wait=0;G.need(S,c,'wish',SOOTHE[m.tries]);E('need',S,{npc:c,kind:SOOTHE[m.tries]});c.wish='none';c.pose='cry';c.mood='cry'}
function tryAgain(S,m){const c=m.end;if(!c.need)return;m.tries++;m.rest=1.3;c.need=null;c.bubble=null;c.pose='sit';c.mood='o';c.busy='cry';if(m.tries===2)say(S,'bark.heelsNappy.gloria',0)}
SN.on('start',({S,thing:th,who})=>{const m=S&&S.m.heels;if(!m||who!==S.who||S.now-m.said<4.2)return;
  if(th.need==='nappy'){m.said=S.now;say(S,'bark.heelsNappy.gloria',0);return}const i=REMARK[th.k];if(i==null||m.used[i]>1||!SN.lines('bark.heels.gloria')[i])return;m.used[i]=(m.used[i]||0)+1;m.said=S.now;say(S,'bark.heels.gloria',i)});

/* ================= DAY 40: QUIET HOUR =================
   Dasha sleeps in the armchair. You are all the others: tap a thing, and whoever is nearest and good at it goes on
   tiptoe. The queue is everybody's; one tap is the whole errand, there and back. The chores still play the lullaby,
   this time over her head, and it does not break off. Then the kettle, and Gloria with the chipped mug, as slowly as
   you like: her steps play the rest of it, and the thirty-third note is the tea.
   (Those steps are 'chore' events with n:0, step:1: a note, nothing done.) */
/*        sec  pose     noise  where to         who likes it */
const JOB={toys:[.9,'kneel',4,null,['max','biscuit','ruby']],ball:[.7,'kneel',3,null,['biscuit','max']],confetti:[1,'sweep',3,null,['zoya','ruby','captain']],puddle:[1.4,'mop',5,null,['tim','gloria']],mud:[1.4,'mop',5,null,['rex']],sand:[1.3,'mop',5],dust:[1,'dust',3,null,['violetta','gloria']],
  cable:[1,'wind',3,null,['tim']],shards:[1.1,'sweep',7,null,['zoya','tim']],suitcase:[1,'kneel',7,null,['rex']],trash:[.4,'kneel',5,['bin'],['rex','captain']],plates:[.5,'kneel',12,['dish','sink'],['gloria','zoya']],glass:[.4,'kneel',8,['dish','sink'],['violetta','gloria']],
  clothes:[.4,'kneel',3,['wardrobe'],['ruby']],ornament:[.4,'kneel',3,['tree'],['violetta','ruby']],thing:[.6,'kneel',3],bed:[1.2,'shake',4,null,['ruby','max']],bunk:[1.2,'shake',4],vanity:[1.1,'dust',3,null,['gloria']],tub:[1.6,'wipe',5,null,['captain','rex']],bowl:[.8,'pour',3,null,['biscuit','max']],perch:[.8,'pour',3,null,['tim']],
  /* the personal ones. He who never wiped his feet polishes her shoes */
  shoes:[2.4,'brush',3,null,['rex']],apron:[1.4,'hang',1,null,['ruby']],coat:[2.6,'write',1,null,['violetta','zoya']],blanket:[1.6,'hug',0,null,['max','ruby']],kettle:[1,'pour',0,null,['gloria','zoya']]};
const PERSONAL=[['shoes',.35],['apron',.55],['coat',.72],['blanket',.9]];
const IDLERS={coco:1,oscar:1,baron:1,robot:1,dasha:1};
const jobOf=(th,m)=>m&&m.stage==='kettle'&&th===m.k?JOB.kettle:JOB[th.k]||[1,'wipe',3];
mech('hour',{on:uses('hour'),
  init(S){const P=S.P,seat=(P.seats||[]).find(s=>s.id==='armchair')||(P.seats||[]).find(s=>s.room==='living')||{x:P.rug[0],y:P.rug[1],dir:1},nap=P.nap||seat;
    S.who='family';const n=S.n;n.x=nap.x;n.y=nap.y;n.hidden=1;
    let d=G.npc(S,'dasha');if(!d)d=G.person(S,'dasha',{x:nap.x,y:nap.y});d.x=nap.x;d.y=nap.y;d.room=nap.room||W.room(P,nap.x,nap.y);d.dir=nap.dir||1;d.own=d.asleep=1;d.offer=1;d.anim='doze';d.face='sleep';d.path=[];
    const m=S.m.hour={stage:'mess',d,nap,later:PERSONAL.map(p=>p[0]),done:0,k:first(S,'kettle','stove','coffee'),step:0,hold:0,wait:0,crew:S.npc.filter(p=>!IDLERS[p.who])};
    if(!m.crew.length)m.crew.push(G.person(S,'gloria'));
    for(const p of m.crew){p.own=1;p.task=null;p.anim='idle';p.rest=0}
    const b=G.npc(S,'coco');if(b){b.own=1;const s=around(S,m,0);b.x=s.x;b.y=s.y;b.room=d.room;b.anim='sit'}
    /* Rex comes in from the snow, and wipes his feet. Nobody has said a word */
    const r=m.crew.find(p=>p.who==='rex'),mat=first(S,'doormat','door');if(r&&mat){r.x=P.entry[0];r.y=P.entry[1];m.rex=2;r.busy='mat';r.path=W.route(P,r,G.stand(S,r,mat))}},
  left(S){const m=S.m.hour;let n=m.later.length+(m.stage==='mess'||m.stage==='kettle'?2:m.stage==='mug'?1:0);for(const p of m.crew)if(p.carry&&p.task&&!G.loads[p.carry.k])n+=p.carry.n;for(const t of S.pops)if(t.dear)n++;return n-(S.st.tree&&!S.m.tree?S.st.tree.n||0:0)},
  ready:()=>false,                                                   // this day does not end like the others: see finish()
  tap(S,th){const m=S.m.hour;
    if(th===m.d){E('soothed',S,{npc:th});G.bark(S,'quietWarn',null,true);return true}                                          // "Shh."
    if(m.stage==='mug'){if(th===m.g){m.step=B.hour.step;m.wait=0}return true}
    const i=S.q.indexOf(th);if(i>=0){if(S.now-th.tapAt>T.doubleTap)G.unqueue(S,i);return true}
    if(m.crew.some(p=>p.task&&p.task.th===th))return true;
    if(!Array.isArray(G.act(S,S.who,th)))return;if(!G.queue(S,th))G.refuse(S,'many',th);return true},
  /* asked by the queue and the pointing hand: can this be done at all? The doing is in crew() */
  act(S,who,th){const m=S.m.hour,j=jobOf(th,m),fn=()=>{};if(who!==S.who)return;
    if(m.stage==='mess'){if(th.type==='item'?S.items.includes(th)&&!th.free:th.type==='pop'?th.dear:th.type==='station'&&th.dirty)return[j[0],fn,j[1]]}
    if(m.stage==='kettle'&&th===m.k&&(!m.g||S.q.includes(th)))return[j[0],fn,'pour'];if(m.stage==='mug'&&th===m.g)return[B.hour.step,fn,'carry'];
    return th.type==='npc'||th.type==='pop'?null:'nothing'},
  work(S,dt){const n=S.n;n.path=[];n.job=null;n.mv=0;if(!frozen(S)&&S.phase==='day')crew(S,S.m.hour,dt);return true},
  step(S,dt){const m=S.m.hour,d=m.d;d.anim='doze';d.face=frozen(S)?'tired':S.m.quiet&&S.noise>70?'flat':'sleep';if(S.phase!=='day')return;S.chain.gap=0;                                       // today nobody lets the tune break off
    if(m.stage==='mug'||m.stage==='end')S.said=S.now;                    // and now nobody says a word
    if(frozen(S))return;const total=S.total||24,did=1-S.left/total,open=S.items.some(i=>!i.free)||S.pops.some(t=>t.dear)||Object.values(S.st).some(s=>s.dirty)||m.crew.some(p=>p.task)||S.toSpawn||S.wait.length;
    if(m.stage==='mess'&&m.later.length&&(did>=(PERSONAL.find(p=>p[0]===m.later[0])||[0,0])[1]||!open)){const k=m.later.shift(),p=spotBy(S,m.nap,d.room);pop(S,k,p,{dear:1,glow:1})}
    else if(m.stage==='mess'&&!m.later.length&&!open){m.stage='kettle';m.k.bubble='kettle';gather(S,m);if(S.m.quiet){hushed(S.m.quiet);S.m.quiet.mute=1}}
    if(m.stage==='mug')mug(S,m,dt);
    if(m.stage==='end'&&(m.t-=dt)<=0)finish(S,m)}});
/* places round the chair, the nearest first; nobody stands on anybody, nobody stands before her. 0 is Coco's, 1 is for the mug */
function ring(S,m){const a=S.P.around,r=W.def(S.P,m.d.room),n=m.nap,l=[];if(a&&a.length)return a.map(p=>({x:p[0],y:p[1]}));if(!r)return[{x:n.x-26,y:n.y+4},{x:n.x+26,y:n.y+4}];
  const all=[],lo=r.floor[0]+4,hi=r.floor[1];for(const y of[SN.clamp(n.y+5,lo,hi),SN.clamp(n.y+27,lo,hi),hi])for(let x=r.x+14;x<=r.x+r.w-14;x+=4){const dx=Math.abs(x-n.x);if(dx<26&&y<n.y+58)continue;all.push({x,y,c:Math.max(0,dx-26)+Math.abs(y-n.y-5)*1.3})}
  all.sort((p,q)=>p.c-q.c);const d=S.P.doors.find(o=>o.room===r.id),side=d&&d.at[0]<n.x?-1:1,front=(q,p)=>Math.abs(q.x-p.x)<24&&p.y>q.y&&p.y<q.y+(q===l[0]?34:58);
  /* the mug comes from the side of the door; nobody hides it, or Coco */
  const by=s=>all.find(p=>(p.x-n.x)*s>0&&p.y<n.y+12),mug=by(side)||by(-side)||all[0];l.push(by(side===(mug.x>n.x?1:-1)?-side:side)||all[1]||mug,mug);
  for(const gap of[25,19,13])for(const p of all)if(l.length<12&&!l.some((q,i)=>Math.abs(q.x-p.x)<gap&&Math.abs(q.y-p.y)<17||i<2&&front(q,p)))l.push(p);
  return l}
const around=(S,m,i)=>{const l=m.ring||(m.ring=ring(S,m));return l[i%l.length]};
function gather(S,m){let i=2;for(const p of m.crew)if(!p.task&&p!==m.g&&p.busy!=='mat'){const s=around(S,m,i++);p.path=W.route(S.P,p,s);p.near=1}}
const tiptoe=(S,p,dt)=>{G.walk(p,(p.busy==='mat'?70:B.hour.tip)*p.pace,dt);p.room=W.room(S.P,p.x,p.y);p.anim=p.mv?p.busy==='mat'?'walk':'tiptoe':'idle'};
const face=(p,at)=>{if(Math.abs(at.x-p.x)>3)p.dir=at.x>p.x?1:-1};
function crew(S,m,dt){
  if(m.stage!=='mug')for(let i=S.q.length-1;i>=0;i--){const t=S.q[i];if(!G.alive(S,t)||!Array.isArray(G.act(S,S.who,t)))S.q.splice(i,1)}
  /* the queue is shared: each thing goes to the nearest free person, and rather to one who likes it */
  if(m.stage!=='mug'&&m.stage!=='end')for(const th of S.q){if(m.crew.some(p=>p.task&&p.task.th===th))continue;const j=jobOf(th,m);let best=null,bd=Infinity;
    /* the shoes are Rex's, the kettle is Gloria's: for these the queue waits until that very person is free */
    const own=th.dear||th===m.k?(j[4]||[]).map(w=>m.crew.find(p=>p.who===w)).find(Boolean):null;
    for(const p of m.crew){if((own&&p!==own)||p.task||p.busy==='mat'||p.instant)continue;if(p.who==='biscuit'&&!(j[4]||[]).includes('biscuit'))continue;
      const d=(W.dist(S.P,p,G.stand(S,p,th))+30)*((j[4]||[]).includes(p.who)?1:2.4);if(d<bd){bd=d;best=p}}
    if(!best){if(own)continue;break}best.task={th,st:'go',t:0};best.near=0;best.pose=null;best.path=W.route(S.P,best,beside(S,m,best,th));E('helper',S,{who:best.who,state:'tiptoe'});if(m.stage==='kettle')m.g=best}
  for(const p of m.crew){const k=p.task;
    if(p.busy==='mat'){tiptoe(S,p,dt);if(!p.path.length){p.anim='wipe';if((m.rex-=dt)<=0){p.busy=null;E('feet',S,{ok:true,npc:p,self:1});G.bark(S,'feetSelf','rex',true)}}continue}
    if(m.stage==='mug'&&p===m.g)continue;
    tiptoe(S,p,dt);
    if(!k){if(!p.mv){face(p,m.d);p.face=hyp(p.x-m.d.x,p.y-m.d.y)<90?'love':'smile';if(p.near)p.anim='idle'}continue}
    const th=k.th,j=jobOf(th,m);p.face='smile';
    if(k.st==='go'&&!S.q.includes(th)){p.task=null;p.path=[];if(m.g===p&&m.stage==='kettle')m.g=null;continue}                           // called back
    if(p.path.length)continue;
    if(k.st==='go'){k.st='do';k.t=0;E('start',S,{thing:th,sec:j[0],who:p.who})}
    face(p,k.st==='put'?k.to:th);p.anim=k.st==='put'?'wipe':j[1];k.t+=dt;const sec=k.st==='put'?.5:m.stage==='kettle'?3.4:j[0];
    if(th===m.k&&m.stage==='kettle'){boil(S,m,p,k,sec);continue}
    if(th.type!=='npc'&&k.st==='do')th.ring=SN.clamp(k.t/sec,0,1);if(k.t<sec)continue;
    if(k.st==='do'){th.ring=0;const q=S.q.indexOf(th);if(q>=0)S.q.splice(q,1);
      if(th.type==='item')G.drop(S,th);else if(th.type==='station')th.dirty=0;else{gone(S,th);m.d[th.k]=1}
      const to=j[3]&&first(S,...j[3]);if(to){take(S,p,th,{k:th.k,n:1,v:th.v,list:[th.k]});k.st='put';k.to=to;k.t=0;p.path=W.route(S.P,p,beside(S,m,p,to));continue}
      credit(S,m,p,th,j)}
    else{drop(S,p,k.to);if(k.to.k==='tree')k.to.n=(k.to.n||0)+1;credit(S,m,p,{type:'station',k:th.k,x:k.to.x,y:k.to.y,room:k.to.room,def:{}},j)}}}
/* two at one table stand side by side */
function beside(S,m,p,th){const q=G.stand(S,p,th),i=m.crew.filter(o=>o!==p&&o.task&&(o.task.to===th||o.task.th===th)).length;if(i&&th.type==='station')q.x=SN.clamp(q.x+(i%2?14:-14),12,SN.W-12);return q}
function credit(S,m,p,th,j){p.task=null;p.rest=0;m.done++;th.noise=j[2];p.mood='joy';G.chore(S,th,{pay:2});if(m.done%6===1)G.bark(S,'helper',p.who)}
/* the kettle: it begins to sing, everybody holds his breath, and she takes it off in time. She always does */
function boil(S,m,p,k,sec){const q=S.m.quiet;if(q){q.hold=1;S.noise=Math.max(S.noise*.9,SN.clamp(k.t/sec,0,1)*96)}m.k.bubble=null;
  if(k.t>sec*.6)for(const o of m.crew)if(o!==p&&!o.path.length)o.anim='freeze';if(k.t<sec)return;
  if(q)q.hold=0;S.noise=20;const i=S.q.indexOf(m.k);if(i>=0)S.q.splice(i,1);p.task=null;m.g=p;take(S,p,m.k,{k:'mug',chipped:1});G.chore(S,{type:'station',k:'kettle',x:m.k.x,y:m.k.y,room:m.k.room,def:{},noise:0},{pay:3});
  m.stage='mug';m.wait=0;m.step=0;m.hold=0;p.instant=1;p.need='mug';gather(S,m);const s=around(S,m,1);p.path=W.route(S.P,p,s);
  /* what is left of the lullaby lies along her way, a note every few steps; the last one is the mug on the table */
  m.way=Math.max(1,W.dist(S.P,p,s));m.gone=0;m.from=S.chain.n;m.notes=Math.max(0,32-S.chain.n);m.sung=0}
/* a finger on her keeps her going; it need not follow her. Lifted, she waits, and nothing is spilt */
function mug(S,m,dt){const g=m.g,f=S.finger;if(S.m.quiet)S.noise=0;
  if(!f)m.hold=0;else if(!m.hold&&(hyp(f.x-g.x,f.y-(g.y-28))<46||hyp(f.x-g.x,f.y-(g.y-76))<24))m.hold=1;
  if(S.q.length){S.q.length=0;m.step=B.hour.step}m.step=Math.max(0,m.step-dt);const go=m.hold||m.step>0;m.wait=go?0:m.wait+dt;g.instant=1;g.bubble=m.wait>.7?'finger':null;
  if(go){G.walk(g,B.hour.mug,dt);g.room=W.room(S.P,g.x,g.y);m.gone+=B.hour.mug*dt;
    if(m.sung<m.notes&&m.gone>=m.way*(m.sung+.5)/m.notes){m.sung++;S.chain.n=m.from+m.sung;E('chore',S,{thing:g,coins:0,note:S.chain.n-1,n:0,who:S.who,step:1})}}else g.mv=0;g.anim='carry';g.face=go?'flat':'smile';
  for(const p of m.crew)if(p!==g&&!p.path.length){face(p,g);p.face=hyp(p.x-g.x,p.y-g.y)<60?'o':'love'}
  if(g.path.length)return;g.instant=0;g.need=null;g.bubble=null;g.mv=0;face(g,m.d);g.face='love';m.stage='end';m.t=2.6;S.finger=null;if(S.chain.n<32||m.notes)S.chain.n=32;G.chore(S,{type:'station',k:'mug',x:m.d.x,y:m.d.y,room:m.d.room,def:{},noise:0},{pay:5});for(const p of m.crew){face(p,m.d);p.face='love'}}
/* the engine's evening would draw the curtains, and it is ten in the morning: straight to the two seconds of nothing */
function finish(S,m){m.stage='over';S.star=1;for(const o of S.on)if(o.evening&&o.name!=='hour'&&o.name!=='bed')o.evening(S);if(S.spec.bed)for(const p of S.npc)if(G.isKid(p))p.asleep=1;S.q.length=0;S.phase='bed';S.still=0}
G.finger=(S,x,y)=>{S.finger=x==null?null:{x,y}};

/* ================= VILLA: LIGHTS OUT ================= nobody to put to bed. She goes round and turns off the lamps herself */
mech('lampsout',{on:spec=>spec.place==='villa'&&!spec.bed&&!(spec.x&&(spec.x.cat||spec.x.hour||spec.x.heels)),
  bedtime(S){const l=indoors(S).map(mid),o=[];let at=S.n;while(l.length){l.sort((a,b)=>W.dist(S.P,at,a)-W.dist(S.P,at,b));at=l.shift();o.push(at)}S.m.lampsout={l:o,t:0}},
  night:S=>S.m.lampsout&&S.m.lampsout.l.length?false:undefined,
  work(S,dt){const m=S.m.lampsout,n=S.n;if(!m||S.phase!=='bed'||!m.l.length)return;const to=m.l[0];S.q.length=0;
    if(!m.go){m.go=1;n.path=W.route(S.P,n,to)}G.walk(n,T.walk*.9,dt);n.anim=G.pose(n);if(n.path.length)return true;
    n.anim='wave';if((m.t+=dt)<.35)return true;m.t=0;m.go=0;m.l.shift();S.rooms[to.room].lamp=0;E('lamp',S,{room:to.room});n.anim='idle';return true}});

/* what the bottom bar shows when a day is a list of things */
G.list=S=>{const m=S.m;if(m.errands)return m.errands.l.map(e=>({icon:ERR[e.k],done:!!e.done}));if(m.hunt)return m.hunt.l.map(t=>({icon:t.k,done:!!t.found}));
  if(m.pack)return m.pack.bags.map(b=>({icon:b.own,who:b.own,done:b.n>=b.max,n:b.n,max:b.max}));return null};
})(globalThis.SN=globalThis.SN||{});
