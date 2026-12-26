/* The people of the house: wandering, sitting down, making room for each other; and what they want:
   Coco, Rex and the doormat, boredom and tantrums, the dog and the parrot. DESIGN 7.4, 7.5, 7.8, 7.10. */
(function(SN){'use strict';
const T=SN.tune, G=SN.sim, W=SN.world, hyp=Math.hypot, E=(n,S,d)=>SN.emit(n,Object.assign({S},d));
const inc=(S,k,n=1)=>S.stats[k]=(S.stats[k]||0)+n;

/* ---------- everybody ----------
   A mechanic that wants a person sets p.busy (they stop wandering, but still walk along p.path)
   or p.own=1 (hands off altogether). */
const HOME={oscar:'perch'};
/* out of time: Gloria comes to see, and faints on the nearest rug. From then on she is scenery */
function faint(S){let p=G.npc(S,'gloria');if(!p){if(S.who==='gloria'||!['mansion','yacht','_test'].includes(S.P.id))return;p=G.person(S,'gloria',{x:S.P.entry[0],y:S.P.entry[1]})}
  if(p.need||p.own)return;const r=S.P.rug;p.busy='faint';p.mood='o';p.pose=null;p.seat=null;p.look=1;G.send(S,p,{x:r[0],y:r[1]},120)}
SN.mech('family',{
  init(S){for(const p of S.npc){const k=HOME[p.who],s=k&&G.st(S,k);if(s){p.x=s.x;p.y=s.y;p.room=s.room;p.own=1;p.pose='idle'}}},
  step(S,dt){
    if(S.fainted===1&&S.phase==='day'){S.fainted=2;faint(S)}
    for(const p of S.npc){if(p.own)continue;
      if(p.oops>0)p.oops-=dt;
      p.face=p.mood||(p.oops>0?'o':'smile');
      if(p.asleep){p.mv=0;p.anim=p.bed?'inbed':'sleep';p.face='sleep';continue}
      G.walk(p,(p.run||p.sp)*p.pace,dt);p.room=W.room(S.P,p.x,p.y);
      if(!p.path.length)p.run=0;
      if(p.busy==='faint'&&!p.path.length&&p.pose!=='faint'){p.pose='faint';p.mood='sleep'}
      if(p.listen>0&&(p.listen-=dt)<=0){p.busy=null;p.pose=null;p.mood=null}
      if(G.isFree(p)&&!p.path.length&&S.phase!=='over')stroll(S,p,dt);
      p.anim=G.pose(p)}
    apart(S,dt)}});

/* somewhere to go: mostly near, now and then a chair, sometimes another room */
function stroll(S,p,dt){
  if(p.seat){p.pose='sit';p.dir=p.seat.dir||p.dir}
  if((p.wait-=dt)>0&&(p.seat||p.room!=='hall'))return;   // nobody lingers on the stairs
  p.seat=null;p.pose=null;p.wait=2+S.rnd()*4.5;
  const pet=p.who==='biscuit'||p.who==='baron',baby=p.who==='coco',rooms=S.P.rooms.filter(r=>W.open(S,r.id)&&!(baby&&r.out));
  const here=rooms.find(r=>r.id===p.room),stay=here&&S.rnd()<(baby?.85:.55),r=stay||rooms.length<2?here||rooms[0]:G.pick(S,rooms);if(!r)return;
  if(!pet&&!baby&&S.rnd()<.4){const l=(S.P.seats||[]).filter(s=>s.room===r.id&&!S.npc.some(o=>o!==p&&hyp(o.x-s.x,o.y-s.y)<16));
    if(l.length){const s=G.pick(S,l);G.send(S,p,s);p.seat=s;p.wait=5+S.rnd()*7;return}}
  /* nobody stops in front of a mess: what is hidden cannot be tapped */
  let to=null;for(let i=0;i<8;i++){to=W.anywhere(S,r.id);if(!S.npc.some(o=>o!==p&&hyp(o.x-to.x,o.y-to.y)<22)&&!S.items.some(m=>Math.abs(m.x-to.x)<18&&m.y<=to.y+2&&m.y>to.y-46))break}
  G.send(S,p,to)}

/* two people never stand in one another: whoever has nothing to do steps aside */
function apart(S,dt){const l=S.npc,n=S.n;
  for(let i=0;i<l.length;i++){const p=l[i];if(p.mv||!G.isFree(p)||p.seat||p.own)continue;let push=0;
    for(let j=-1;j<l.length;j++){const o=j<0?n:l[j];if(o===p||o.mv||o.asleep&&o.bed)continue;const dx=p.x-o.x,dy=p.y-o.y;
      if(dx>-14&&dx<14&&dy>-7&&dy<7)push+=dx>0||(dx===0&&i>j)?1:-1}
    if(push){const r=W.def(S.P,p.room),lo=r?r.x+10:10,hi=r?r.x+r.w-10:SN.W-10,x=p.x+Math.sign(push)*18*dt;
      if(x<=lo||x>=hi)p.wait=Math.min(p.wait,.2);else p.x=x}}}

/* ---------- Coco ---------- need.coco: a number, or the exact list ['cuddle','bottle'] ---------- */
const worth={nappy:2};                       // a nappy is changed, then carried out
const free=p=>p&&G.isFree(p)||p&&p.busy==='play';
const next=S=>{const m=S.m.coco;return m.list[m.i]};
function cry(S){const m=S.m.coco,p=G.npc(S,'coco');if(!p||!free(p))return false;
  G.need(S,p,next(S));p.hands=p.need!=='cuddle';p.pose='cry';p.mood='cry';p.told=0;m.i++;m.t=G.between(S,T.coco.every);m.knock=0;return true}
SN.mech('coco',{on:spec=>!!(spec.need&&spec.need.coco)&&(spec.cast||[]).includes('coco'),
  init(S){const n=S.spec.need.coco,all=T.coco.kinds;let l=Array.isArray(n)?n.slice():Array.from({length:n},(_,i)=>all[i%all.length]);
    if(!G.st(S,'warmer'))l=l.map(k=>k==='bottle'?'cuddle':k);if(!G.st(S,'bin'))l=l.map(k=>k==='nappy'?'cuddle':k);
    S.m.coco={list:l,i:0,t:T.coco.first,knock:0}},
  left(S){const m=S.m.coco,p=G.npc(S,'coco');let n=0;for(let i=m.i;i<m.list.length;i++)n+=worth[m.list[i]]||1;
    return n+(p&&baby(p)?worth[p.need]||1:0)},
  later(S){const m=S.m.coco;let n=0;for(let i=m.i;i<m.list.length;i++)n+=worth[m.list[i]]||1;return n},
  hurry(S){return S.m.coco.i<S.m.coco.list.length&&cry(S)},
  step(S,dt){const m=S.m.coco,p=G.npc(S,'coco');if(!p||S.phase!=='day')return;
    if(baby(p)){const s=S.now-p.since;S.stats.cry=Math.max(S.stats.cry||0,s);
      if(s>12&&!p.told){p.told=1;G.bark(S,'cry')}
      if(S.relaxed)return;p.ring=Math.min(1,s/T.coco.ring);
      if(p.ring>=1&&(m.knock-=dt)<=0){m.knock=T.coco.knock;E('knock',S,{npc:p})}} // the neighbour and her broom
    else if(m.i<m.list.length&&(m.t-=dt)<=0&&!(G.mayNeed(S)&&cry(S)))m.t=1},
  /* one tap on a hungry baby, or on the warmer, is the whole errand: warm it, take it, give it */
  tap(S,th){const p=G.npc(S,'coco'),w=G.st(S,'warmer');if(!p||p.need!=='bottle'||!w||(th!==p&&th!==w)||S.phase!=='day')return;
    if(S.q.includes(p))return th===w||undefined;const H=G.after(S);if(H||H===undefined)return;
    const n=(w.state==='idle'?2:1)-S.q.filter(o=>o===w).length;if(S.q.length+n>=T.queue)return;
    for(let i=0;i<n;i++)G.queue(S,w);G.queue(S,p);return true},
  act(S,who,th){
    if(th.type==='station'&&th.k==='warmer')return warmer(S,who,th);
    if(th.who!=='coco'||!baby(th))return;
    const b=G.who2body(S,who),C=b.carry,done=pay=>{G.soothe(S,th);G.chore(S,th,{who,pay})};
    if(th.need==='bottle')return C&&C.k==='bottle'?[1.2,()=>{b.carry=null;done(4)},'hug']:C?'full':'needbottle';
    if(C)return'full';
    if(th.need==='nappy')return[1.2,()=>{done(3);b.carry={k:'trash',n:1,list:['nappy']};E('pick',S,{carry:b.carry,thing:th})},'kneel'];
    return[1,()=>done(3),'hug']}});
const baby=p=>p.need==='bottle'||p.need==='nappy'||p.need==='cuddle';
function warmer(S,who,s){const p=G.npc(S,'coco'),b=G.who2body(S,who),C=b.carry,hungry=p&&p.need==='bottle';
  if(s.state==='run')return'wait';
  if(s.state==='done')return C?'full':[.3,()=>{s.state='idle';s.bubble=null;b.carry={k:'bottle',n:1,list:[]};E('pick',S,{carry:b.carry,thing:s})},'kneel'];
  if(!hungry)return'nothungry';if(C&&C.k==='bottle')return'nothing';
  return[.3,()=>G.run(S,s,T.warmer*(1-T.cook*G.level(S,'cook'))),'pour']}   // full hands are fine: it is one button
SN.station('warmer',{patient:1,done(S,s){s.bubble='bottle'},act(){return'nothing'}});

/* ---------- Rex and the doormat ---------- need.feet: how often he comes home today ----------
   Every return counts as two things to do: two prints that can still be prevented. While he is out
   he is not in S.npc at all. From chapter 5 on he wipes them himself, and nothing is counted. */
const mat=S=>{const m=G.st(S,'doormat');return m?G.stand(S,S.n,m):{x:S.P.entry[0],y:S.P.entry[1]}};
const gone=(S,f)=>{const i=S.npc.indexOf(f.rex);if(i>=0)S.npc.splice(i,1);f.st='out'};
SN.mech('feet',{on:spec=>!!(spec.need&&spec.need.feet)&&(spec.cast||[]).includes('rex'),
  init(S){const f=S.m.feet={self:S.spec.ch>=5&&S.spec.n!==0,left:S.spec.need.feet,drops:0,t:T.feet.first,st:'out',rex:G.npc(S,'rex')};gone(S,f)},
  left(S){const f=S.m.feet;return f.self?0:f.left*2+f.drops},
  later(S){const f=S.m.feet;return f.self?0:f.st==='door'?(f.left-1)*2:f.left*2},
  hurry(S,last){const f=S.m.feet;if(!f.left||f.self)return false;
    if(f.st==='out'){f.t=Math.min(f.t,.2);return true}
    if(last&&f.st==='in'&&G.isFree(f.rex)){leave(S,f,130);return true}
    return last&&f.st==='leave'},
  evening(S){const f=S.m.feet;f.rex.instant=0;f.rex.bubble=null;f.rex.ring=0;f.rex.busy=null;f.rex.pose=null;
    if(f.st==='out')home(S,f);f.st='in'},
  step(S,dt){const f=S.m.feet,p=f.rex;if(S.phase!=='day')return;
    if(f.st==='out'){if(!f.left)return;if((f.t-=dt)<=0&&!f.horn){f.horn=1;f.t=.9;E('horn',S)}else if(f.horn&&f.t<=0){f.horn=0;home(S,f)}}
    else if(f.st==='come'){if(!p.path.length&&f.self){f.left--;f.st='wipe';f.t=1.3;p.pose='wipe';p.mood='joy';E('feet',S,{ok:true,npc:p,self:1});G.bark(S,'feetSelf')}
      else if(!p.path.length){f.st='door';p.instant=1;p.bubble='boots';p.pose='wave';p.ring=0;f.t=0}}
    else if(f.st==='door'){f.t+=dt;p.ring=Math.min(1,f.t/(T.feet.ring*S.slow));if(p.ring>=1)through(S,f,false)}
    else if(f.st==='wipe'){if((f.t-=dt)<=0){
        if(f.left&&!f.self&&S.left<=f.left*2)leave(S,f,110);             // the house is clean: he has forgotten the script
        else{p.busy=null;p.pose=null;p.mood=null;f.st='in';f.t=G.between(S,T.feet.stay)}}}
    else if(f.st==='mud'){if((f.t-=dt)<=0&&f.drops){f.t=.8;f.drops--;G.trouble(S,'mud',{near:p,by:p})}
      if(!f.drops&&!p.path.length){p.busy=null;f.st='in';f.t=G.between(S,T.feet.stay)}}
    else if(f.st==='in'){if(f.left&&(f.t-=dt)<=0&&G.isFree(p))leave(S,f,60)}
    else if(f.st==='leave'&&!p.path.length){gone(S,f);f.t=!f.self&&S.left<=f.left*2?.2:G.between(S,T.feet.away)}},
  tap(S,th){const f=S.m.feet;if(th!==f.rex||f.st!=='door')return;through(S,f,true);return true}});
function home(S,f){const p=f.rex;p.x=S.P.entry[0];p.y=S.P.entry[1];p.asleep=0;if(!S.npc.includes(p))S.npc.push(p);G.send(S,p,mat(S),80);if(S.phase==='day'){p.busy='door';f.st='come'}}
function leave(S,f,sp){const p=f.rex;p.mood=null;G.send(S,p,{x:S.P.entry[0],y:S.P.entry[1]},sp);p.busy='door';f.st='leave'}
function through(S,f,ok){const p=f.rex;p.instant=0;p.bubble=null;p.ring=0;f.left--;E('feet',S,{ok,npc:p});
  if(ok){inc(S,'feet');G.bark(S,'feet',S.who,true);p.pose='wipe';p.mood='flat';f.st='wipe';f.t=1.3;G.chore(S,p,{pay:2})}
  else{f.drops=2;f.t=.7;f.st='mud';p.pose=null;const l=S.P.rooms.filter(r=>!r.out&&W.open(S,r.id)),r=G.pick(S,l);G.send(S,p,W.anywhere(S,r.id),70)}}

/* ---------- boredom and tantrums ---------- need.bored: how many times today ---------- */
const KIDS=['max','ruby'];
function bore(S,force){const m=S.m.bored;let l=S.npc.filter(p=>KIDS.includes(p.who)&&G.isFree(p));
  if(!l.length&&force)l=S.npc.filter(p=>KIDS.includes(p.who)&&free(p));
  if(l.length>1)l=l.filter(p=>p.who!==m.last);if(!l.length)return false;
  const p=G.pick(S,l);m.last=p.who;m.n--;m.t=G.between(S,T.bored.every);G.need(S,p,'bored');p.mood='flat';G.bark(S,'bored',p.who);return true}
SN.mech('bored',{on:spec=>!!(spec.need&&spec.need.bored)&&(spec.cast||[]).some(w=>KIDS.includes(w)),
  init(S){S.m.bored={n:S.spec.need.bored,t:T.bored.first,last:null}},
  left(S){let n=S.m.bored.n;for(const p of S.npc)if(p.need==='bored'||p.need==='tantrum')n++;return n},
  later:S=>S.m.bored.n,
  hurry(S){return S.m.bored.n>0&&bore(S,true)},
  evening(S){for(const p of S.npc)if(p.busy==='play'){p.busy=null;p.pose=null}},
  step(S,dt){const m=S.m.bored;
    for(const p of S.npc){
      if(p.busy==='play'){if(!p.path.length&&!p.play){p.play=T.bored.play;p.pose=p.who==='ruby'?'sit':'kneel';p.mood='joy'}
        if(p.play&&(p.play-=dt)<=0){p.play=0;p.busy=null;p.pose=null;p.mood=null}}
      if(S.phase!=='day')continue;
      if(p.need==='bored'&&!S.relaxed){p.ring=Math.min(1,p.ring+dt/(T.bored.ring+(S.home.books?T.bored.books:0)));
        if(p.ring>=1&&!(S.n.job&&S.n.job.thing===p)){G.need(S,p,'tantrum');p.ring=0;p.pose='tantrum';p.mood='angry';p.toys=0;p.tt=2;inc(S,'tantrum');E('tantrum',S,{npc:p});G.bark(S,'tantrum',p.who)}}
      else if(p.need==='tantrum'&&p.toys<T.bored.toys&&(p.tt-=dt)<=0){p.tt=T.bored.toy;p.toys++;S.extra++;G.trouble(S,'toys',{near:p,by:p})}}
    if(S.phase==='day'&&m.n>0&&(m.t-=dt)<=0&&!(G.mayNeed(S)&&bore(S)))m.t=1},
  /* a good question, or a talk: neither needs hands */
  act(S,who,p){if(p.need!=='bored'&&p.need!=='tantrum')return;const bad=p.need==='tantrum';
    return[bad?1.1:.7,()=>{G.soothe(S,p);G.chore(S,p,{who,pay:bad?3:2});if(bad)G.bark(S,'tantrumEnd',p.who);else G.bark(S,'ask',who);
      const a=G.st(S,'activity'),r=W.def(S.P,p.room);p.busy='play';p.play=0;
      G.send(S,p,a?G.stand(S,p,a):r&&S.P.seats&&S.P.seats.find(s=>s.room===p.room)||{x:p.x,y:p.y},70)},bad?'kneel':'idle']}});

/* ---------- pets ---------- need.pets: prints, a puddle, an empty bowl, an empty perch ---------- */
function pet(S,force){const m=S.m.pets,dog=G.npc(S,'biscuit'),bowl=G.st(S,'bowl'),perch=G.st(S,'perch');
  const can={bowl:dog&&bowl&&!bowl.dirty,mud:!!dog,perch:perch&&!perch.dirty&&(S.spec.cast||[]).includes('oscar'),puddle:!!dog};
  for(let i=0;i<4;i++){const k=['bowl','mud','perch','puddle'][(m.i+i)%4];if(!can[k])continue;
    if(!G.spawn(S,k,{near:dog,by:dog,force}))continue;m.i=(m.i+i+1)%4;m.n--;m.t=G.between(S,T.pets.every);return true}
  if(force)m.n--;                            // nothing the animals could do here: strike it off, never wait for it
  return false}
SN.mech('pets',{on:spec=>!!(spec.need&&spec.need.pets)&&(spec.cast||[]).some(w=>w==='biscuit'||w==='oscar'),
  init(S){S.m.pets={n:S.spec.need.pets,i:0,t:T.pets.first}},
  left:S=>S.m.pets.n, later:S=>S.m.pets.n,
  hurry(S){return S.m.pets.n>0&&pet(S,true)},
  step(S,dt){const m=S.m.pets;if(S.phase==='day'&&m.n>0&&(m.t-=dt)<=0&&!pet(S))m.t=1}});

/* the parrot says again, three seconds later, what was said in his room */
SN.mech('parrot',{on:spec=>(spec.cast||[]).includes('oscar'),
  init(S){S.m.parrot={rest:0,t:0,line:null}},
  step(S,dt){const m=S.m.parrot;m.rest-=dt;if(m.line&&(m.t-=dt)<=0){const l=m.line,p=G.npc(S,'oscar');m.line=null;
      if(p){m.rest=T.pets.repeat;S.said=S.now;E('bark',S,{who:'oscar',key:l.key,i:l.i,npc:p,room:p.room,echo:1})}}}});
SN.on('bark',({S,who,key,i,room,echo})=>{const m=S&&S.m.parrot;if(!m||echo||who==='oscar'||m.rest>0||m.line)return;
  const p=G.npc(S,'oscar');if(p&&p.room===room)m.line={key,i},m.t=3});
})(globalThis.SN=globalThis.SN||{});
