/* The last act of every day: small wishes, the scarf, lights out. DESIGN 7.26. No clock, no hurry, no
   way to do it wrong. spec.bed = {wishes, lullaby, scarf} or null when there is nobody to put to bed. */
(function(SN){'use strict';
const T=SN.tune, G=SN.sim, W=SN.world, E=(n,S,d)=>SN.emit(n,Object.assign({S},d));
const kids=S=>S.npc.filter(G.isKid);
/* a glass of water comes from the kitchen, whatever stands there */
const water=S=>['sink','fridge','samovar','kettle','dish'].map(k=>G.st(S,k)).find(Boolean)||null;
const wants=(S,w)=>S.npc.some(p=>p.wish===w);

/* everyone has a bed of their own: by name, else any free one of the right kind */
const NAME={max:['bedM','bunkM'],ruby:['bedR','bunkR'],coco:['crib','cot']};
function bedOf(S,p){const taken=s=>S.npc.some(o=>o!==p&&o.cot===s.id);
  for(const id of NAME[p.who]||[])if(S.st[id]&&!taken(S.st[id]))return S.st[id];
  const l=Object.values(S.st).filter(s=>!taken(s)),k=p.who==='coco'?['crib','bed','bunk']:['bed','bunk','crib'];
  for(const q of k){const s=l.find(s=>s.k===q);if(s)return s}
  return null}

function plan(S){const b=S.spec.bed||{},l=kids(S),m=S.m.bed;let n=b.lullaby?0:(b.wishes||0);if(n&&S.home.lamp)n--;
  const older=l.filter(p=>p.who!=='coco'),all=G.shuffle(S,['story','under','bear',...(water(S)?['water']:[])]);
  for(const p of l){p.list=[];const s=bedOf(S,p);p.cot=s?s.id:null}
  if(older.length){G.shuffle(S,older);for(let i=0;i<n;i++)older[i%older.length].list.push(all[i%all.length])}
  const baby=l.find(p=>p.who==='coco');if(b.scarf&&baby)baby.list.push('scarf');
  m.lullaby=!!b.lullaby&&l.length>0}

/* bear and scarf lie somewhere in the house and glow */
function lay(S,k){let p=null;
  if(k==='scarf'){const v=G.st(S,'vanity');p=S.spec.bed.at?{x:S.spec.bed.at[0],y:S.spec.bed.at[1]}:v?{x:v.x+20,y:v.y+S.P.stations[v.id].stand[1]+4}:null;
    const r=p&&W.def(S.P,W.room(S.P,p.x,p.y));if(v&&r&&p.x>r.x+r.w-14)p.x=v.x-20}
  if(!p)p=W.spot(S,null,null,true)||W.floor(S.P,S.n.x+30,S.n.y);
  S.pops.push({id:'p'+(++S.uid),type:'pop',k,x:p.x,y:p.y,room:p.room||W.room(S.P,p.x,p.y),v:0,born:S.now,glow:1,ring:0,bubble:null})}
const lies=(S,k)=>S.pops.some(p=>p.k===k), held=(S,k)=>!!S.n.carry&&S.n.carry.k===k;

/* the child lies down; the next wish, or sleep */
function next(S,p){const w=p.list.shift();if(!w){p.wish=null;p.need=null;p.bubble=null;p.ready=1;if(!S.m.bed.lullaby)sleep(S,p);return}
  p.wish=w;G.need(S,p,'wish',w==='scarf'?null:w);p.pose='sit';p.mood=w==='scarf'?'sad':'smile';p.hint=T.bed.hint;
  if(w==='bear'||w==='scarf')if(!lies(S,w)&&!held(S,w))lay(S,w);
  E('wish',S,{npc:p,kind:w});if(SAY[w])G.bark(S,SAY[w],p.who,true)}
const SAY={water:'wishWater',story:'wishStory',bear:'wishBear',under:'wishBed'};
function sleep(S,p){p.need=null;p.bubble=null;p.wish=null;p.asleep=1;p.pose=null;p.path=[];const s=S.st[p.cot],l=kids(S).filter(k=>!k.asleep);
  const id=s?s.room:p.room,r=S.rooms[id];if(r&&!l.some(k=>(k.cot&&S.st[k.cot].room)===id))r.lamp=0;
  E('asleep',S,{npc:p,left:l.length});if(!l.length)G.bark(S,'lastAsleep',null,true)}

SN.mech('bed',{
  init(S){S.m.bed={on:0,lullaby:false}},
  evening(S){for(const p of kids(S)){p.busy=null;p.need=null;p.bubble=null;p.instant=0;p.pose=null;p.mood='tired';p.seat=null}},
  bedtime(S){const m=S.m.bed;m.on=1;if(!S.spec.bed)return;plan(S);for(const p of kids(S)){G.need(S,p,'bed','sleep');p.path=[]}},
  step(S,dt){const m=S.m.bed;if(!m.on||!S.spec.bed)return;const src=water(S);
    if(src)src.bubble=wants(S,'water')&&!held(S,'water')?'water':null;
    for(const p of kids(S)){
      if(p.going&&!p.path.length){const s=S.st[p.cot];p.going=0;p.lies=1;p.bed=p.cot;if(s){p.x=s.x;p.y=s.y;p.room=s.room;s.who=p.id}p.busy='bed';p.pose='sit';p.t=.5}
      else if(p.lies&&p.t>0&&(p.t-=dt)<=0)next(S,p);
      if(p.wish==='scarf'&&!p.bubble&&(p.hint-=dt)<=0)p.bubble='scarf'}       // only if nobody noticed it
    if(m.lullaby&&kids(S).every(p=>p.ready)){m.lullaby=false;m.sing=1;G.show(S,'mini','lullaby',r=>{S.stats.lullaby=r&&r.score;S.stats.sung=r&&r.score>=.5?1:0;m.sing=.4},{notes:16})}
    else if(m.sing>0&&(m.sing-=dt)<=0){const p=kids(S).find(p=>p.ready&&!p.asleep);if(p){sleep(S,p);m.sing=.9}}},
  /* asked for water: she goes for it by herself and comes back */
  tap(S,th){if(S.phase!=='bed')return;
    /* found the bear, or the scarf: she takes it to whoever is waiting for it */
    const w=th.type==='pop'?th.k:th.bubble==='scarf'?'scarf':null;
    if(w==='bear'||w==='scarf'){const o=S.pops.find(p=>p.k===w),p=S.npc.find(p=>p.wish===w);if(!o||!p||S.n.carry||S.q.includes(o)||S.q.includes(p)||S.q.length>T.queue-2)return;G.queue(S,o);G.queue(S,p);return true}
    if(th.wish!=='water'||held(S,'water')||S.n.carry||S.q.includes(th))return;const s=water(S);
    if(S.q.includes(s)||S.q.length>T.queue-2)return;G.queue(S,s);G.queue(S,th);return true},
  act(S,who,th){if(S.phase!=='bed')return;const b=G.who2body(S,who),C=b.carry;
    if(th===water(S))return C?'full':wants(S,'water')?[.5,()=>{b.carry={k:'water',n:1,list:[]};E('pick',S,{carry:b.carry,thing:th})},'pour']:null;
    if(th.type==='pop'&&(th.k==='bear'||th.k==='scarf'))return C?'full':[.4,()=>{S.pops.splice(S.pops.indexOf(th),1);b.carry={k:th.k,n:1,list:[]};E('pick',S,{carry:b.carry,thing:th})},'kneel'];
    if(th.type!=='npc')return null;
    if(th.need==='bed')return[.5,()=>{th.need=null;th.bubble=null;th.busy='bed';th.going=1;th.mood='tired';const s=S.st[th.cot];if(s)G.send(S,th,G.stand(S,th,s),95)},'hug'];
    if(th.need!=='wish')return null;
    const w=th.wish,ok=()=>{th.need=null;th.bubble=null;th.wish=null;th.mood='love';th.busy='bed';th.t=.7;E('wish',S,{npc:th,kind:w,done:1})};
    if(w==='story')return[1.5,ok,'sit'];
    if(w==='under')return[.8,()=>{S.stats.socks=(S.stats.socks||0)+1;ok();G.bark(S,'wishBed',who,true)},'kneel'];
    if(held(S,w))return[.5,()=>{b.carry=null;ok()},'hug'];
    if(w==='water')return C?'full':'needwater';
    if(w==='bear')return'needbear';
    return[1,()=>{th.bubble='scarf'},'hug']},                                 // Coco: a hug is not what she means
  night(S){return!S.spec.bed||kids(S).every(p=>p.asleep)}});
SN.station('crib',{});SN.station('bunk',{dirt:1,pay:2,act:(S,who,s)=>s.dirty?G.clean(S,who,s,1.1,'shake',2):null});
})(globalThis.SN=globalThis.SN||{});
