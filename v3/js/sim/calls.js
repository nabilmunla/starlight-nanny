/* What comes by the timetable of a level: calls, wishes, runners, leaks; the dog, the visitor at the door, the child that helps, the robot of the shop;
   snow that melts, plants that wilt again in the heat. DESIGN 7.14 to 7.20.
   A call wants her at one place: S.calls {id, kind, ref, t, sec (0: it waits for ever)}. Its numbers stand in SN.tune.calls, what it does in KINDS:
   come(S,place): brings it on its way, false if it cannot come yet; ok(S,c): she was there in time; late(S,c) -> refs of what is left lying.
   A wish wants a thing brought: S.wishes {id, kind, ref: who or what piece waits, stage 'on' | 'take': in her hands, not ready | 'carry', t, sec (0: it
   waits for ever), late}. SN.tune.wishes.
   A runner is out until she catches it: S.runs, moved like a person. SN.tune.runners.
   Signs: whatever wants something carries ask (an icon) and ring (0..1, -1 none). */
(function(SN){'use strict';
const T=SN.tune,C=T.calls,W=T.wishes,R=T.runners,X=SN.sim._,Y=SN.family,N=SN.nav,fl=Math.floor;
const slow=S=>S.easy?T.easy:1,sign=(S,r)=>r.type==='f'?S.f[r.id]:X.person(S,r.id);
/* k several times on the floor near this cell, where it is seen; -> refs. As near as there is room: the circle grows step by step. Nothing lands behind a
   wall: the spot lies in a straight clear line from the cell, or two steps away round the corner of a piece */
function strew(S,k,n,x,y,r){const l=[],ok=(a,b)=>N.clear(x+.5,y+.5,a+.5,b+.5)||N.dist([x,y],[a,b])<2.5,near=f=>{for(let q=r;q<r*2.5+1.5;q+=1.5){const c=Y.spot(S,x,y,q,f);if(c)return c}};
  for(let i=0;i<n;i++){const c=near(ok)||near();if(c)l.push({type:'item',id:X.add(S,k,c[0],c[1]).id})}return l}
const door=S=>SN.house.byId.door,open=S=>{const f=S.f.door;f.state='open';f.t=0;f.sec=T.door};
/* the mat inside of the front door, and how far outside of it one is gone: cells; the door is in the left wall or the right one */
const OUT=5,mat=()=>door().use[0],away=()=>door().x?OUT:-OUT;
/* the dog that wants in: he lives in the house and goes out by himself before he is due */
const wantsIn=p=>SN.house.pets[p.who].in;
function comeIn(S,p,snow){p.out=0;p.plan='in';p.fast=1;p.snow=snow;p.path=[mat()];open(S)}

/* ================= calls ================= */
function ring(S,kind,ref){const c={id:kind+(++S.nid),kind,ref,t:0,sec:C[kind].wait*slow(S)};S.calls.push(c);const s=sign(S,ref);s.ask=C[kind].icon;s.ring=c.sec?0:-1;SN.emit('call',{S,id:c.id,kind,ref,state:'on'})}
function close(S,c){S.calls.splice(S.calls.indexOf(c),1);const s=sign(S,c.ref);s.ask=null;s.ring=-1}
/* a kind of call: its row in tune.calls, what it does in KINDS. Those of the houses 5 to 8 are added with add() */
const answers=kind=>SN.job(kind,{sec:C[kind].sec,anim:C[kind].anim,tool:C[kind].tool||null,any:1,done(S,ref){const c=X.call(S,ref),pts=C[kind].pts+(c.sec&&c.t<=c.sec/2?T.callExtra:0);close(S,c);S.stats.calls++;KINDS[kind].ok(S,c);SN.emit('call',{S,id:c.id,kind,ref,state:'ok',pts,find:c.find});return pts}});
for(const kind in C)answers(kind);
function tick(S,c,dt){const j=S.n.job;if(!c.sec||j&&X.same(j.ref,c.ref)&&j.kind===c.kind)return;c.t+=dt;sign(S,c.ref).ring=Math.min(1,c.t/c.sec);if(c.t<c.sec)return;
  close(S,c);S.stats.late++;const l=KINDS[c.kind].late(S,c);X.swap(S,c.ref,...l);SN.emit('call',{S,id:c.id,kind:c.kind,ref:c.ref,state:'late'})}
const free=S=>!S.visitor&&!X.call(S,{type:'f',id:'door'})&&!S.pets.some(p=>/^(door|out|leave|in)$/.test(p.plan));
const KINDS={
  /* who is inside runs to the door, sits down and looks at it, the ring begins when he is there, and out he goes. Who wants in is outside already; in
     he brings snow, and more of it if he had to wait */
  dog:{come(S){const p=S.pets[0];if(wantsIn(p)){if(p.plan!=='outside')return false;ring(S,'dog',{type:'f',id:'door'});return true}
      if(p.out||!free(S))return false;return send(S,p,door().use[2],'door',1)},
    ok(S,c){const p=S.pets[0];if(wantsIn(p)){comeIn(S,p,T.pet.snow[c.t>c.sec/2?1:0]);return}open(S);p.path=[mat(),[mat()[0]+away(),mat()[1]]];p.fast=1;p.plan='leave'},
    late(S){const p=S.pets[0];if(wantsIn(p)){X.penalty(S,T.pet.push,'dog');comeIn(S,p,T.pet.snow[1]);return[]}roam(S,p);return strew(S,'puddle',1,...mat(),2)}},
  bell:{come(S){if(!free(S))return false;if(S.guests.length){ring(S,'bell',{type:'f',id:'door'});return true}const f=SN.folk('courier'),[x,y]=mat();S.visitor={who:'courier',walk:f.walk,stride:f.stride,x:x+OUT+.5,y:y+1,a:Math.PI,ta:Math.PI,path:[[x+1,y+.5]],mv:0,ph:0,anim:'walk',seat:null,hold:{k:'parcel',n:1},go:'ring'};return true},
    ok(S){open(S);answer(S)},late(S){if(!S.visitor)open(S);answer(S);return strew(S,'rubbish',2,...mat(),2)}},
  /* Margo answers, and leaves something beside the telephone */
  phone:{come(S,id){const f=S.f[id];if(f.state)return false;f.state='ring';ring(S,'phone',{type:'f',id});return true},
    ok(S,c){S.f[c.ref.id].state=null},late(S,c){S.f[c.ref.id].state=null;return strew(S,'rubbish',1,...SN.house.byId[c.ref.id].use[0],3)}},
  photo:{come(S,id){const f=S.f[id];if(f.state)return false;f.state='photo';f.t=0;f.sec=C.photo.wait*slow(S);ring(S,'photo',{type:'f',id});return true},
    ok(S,c){const f=S.f[c.ref.id];f.state='shut';f.t=0;f.sec=C.photo.shut},late(S,c){S.f[c.ref.id].state=null;X.penalty(S,C.photo.penalty,'photo');return[]}},
  tantrum:{come:(S,who)=>Y.sulk(S,X.person(S,who),()=>ring(S,'tantrum',{type:'who',id:who})),
    ok(S,c){Y.cheer(S,X.person(S,c.ref.id))},late(S,c){const p=X.person(S,c.ref.id);Y.rest(S,p);return strew(S,'toy',C.tantrum.toys,p.x-.5,p.y-.5,4)}},
  /* a child creeps into the piece; without one that has time it giggles all the same. In a search (ring) it glints, and what is found there goes by
     the order she looks in: the ring is always the last */
  seek:{come(S,id){const f=S.f[id],begin=()=>{f.giggle=1;ring(S,'seek',{type:'f',id})};if(f.dirty||f.state)return false;if(!S.lv.ring)return Y.hide(S,id,begin);begin();return true},
    ok(S,c){S.f[c.ref.id].giggle=0;if(S.lv.ring)c.find=T.finds[S.finds++];else Y.found(S,c.ref.id)}},
  /* the fuse is gone: the machines stand until she has pushed the lever up */
  fuse:{come(S,id){if(S.dark)return false;S.dark=1;S.f[id].state='off';ring(S,'fuse',{type:'f',id});return true},ok(S,c){S.dark=0;S.f[c.ref.id].state=null}}};
const add=(kind,row,def)=>{C[kind]=row;KINDS[kind]=def;answers(kind)};
/* the courier hands over and goes; guests come in */
function answer(S){const v=S.visitor;if(!v){Y.admit(S,S.plan.filter(p=>p[1]==='bell').length);return}v.hold=null;v.go='off';v.wait=.9}
function visitor(S,dt){const v=S.visitor;if(v.wait>0){v.anim='wave';if((v.wait-=dt)<=0)v.path=[[mat()[0]+OUT,mat()[1]+.5]];return}
  if(v.path.length){v.anim='walk';if(!X.walk(v,v.walk,dt))return;if(v.go==='off'){S.visitor=null;return}v.go=null;v.ta=Math.PI;ring(S,'bell',{type:'f',id:'door'})}
  v.anim='idle';X.turn(v,dt,v.ta,8)}

/* ================= leaks: a puddle every so often until the source is shut ================= */
/* the source is a piece of furniture, or (roof) a spot on the floor that has its drops */
function burst(S,src){if(S.leaks[src])return false;const d=SN.house.drips[src];let ref={type:'f',id:src};if(src==='roof'){const c=Y.spot(S,d.near[0],d.near[1],T.leaks.roof.r);if(!c)return false;ref={type:'item',id:X.add(S,'drip',c[0],c[1]).id};X.item(S,ref.id).ask='bucket'}else S.f[src].ask='drop';
  S.leaks[src]=1;S.leak++;S.drips[src]=S.t+T.leaks[src].every;SN.emit('leak',{S,src,state:'on',ref});return true}
const shut=(S,src)=>{S.leaks[src]=0;S.leak--;SN.emit('leak',{S,src,state:'fixed'});return T.leaks[src].pts};
/* a leak that does not wait until her hands are free has a job of its own */
for(const[k,any]of[['fix',0],['valve',1]])SN.job(k,{sec:(S,r)=>T.leaks[r.id].sec,anim:'work',any,done(S,r){S.f[r.id].ask=null;return shut(S,r.id)}});
SN.job('drip',{sec:T.floor.drip.sec,anim:'reach',tool:'bucket',done(S,r){const i=X.item(S,r.id);S.bucket={x:i.x,y:i.y};X.rid(S,r);return shut(S,'roof')}});
function drip(S,src){const l=T.leaks[src],d=SN.house.drips[src];S.drips[src]=S.t+l.every;let n=0;for(const i of S.items)if(i.leak===src)n++;if(n>=l.max)return;
  const c=Y.spot(S,d.near[0],d.near[1],l.r,(x,y)=>d.rooms.includes(N.room(x,y)));if(!c)return;const i=X.add(S,l.drop||'puddle',c[0],c[1]);i.leak=src;SN.emit('leak',{S,src,state:'drip',ref:{type:'item',id:i.id}})}

/* ================= wishes: take it, make it ready, bring it. A tap on who waits goes to the next of these ================= */
const show=(S,w)=>{const s=sign(S,w.ref);s.ask=w.icon||W[w.kind].icon;s.ring=w.sec?Math.min(1,w.t/w.sec):-1};
/* a guest who has not rung yet wishes for nothing */
function wished(S,[kind,id,v]){const k=W[kind],piece=!!SN.house.byId[id],p=!piece&&X.person(S,id);if(!piece&&!p||X.wish(S,id)||p&&!Y.ready(S,p))return false;
  const w={id:kind+(++S.nid),kind,ref:{type:piece?'f':'who',id},stage:'on',t:0,sec:k.wait*slow(S),late:0};
  if(k.begin)k.begin(S,w,v);
  S.wishes.push(w);if(p)Y.rest(S,p);else if('wants' in k)S.f[id].state=k.wants;show(S,w);SN.emit('wish',{S,id:w.id,kind,ref:w.ref,state:'on'});return true}
function wait(S,w,dt){const j=S.n.job;if(j&&X.same(j.ref,w.ref))return;w.t+=dt;show(S,w);if(w.late||!w.sec||w.t<w.sec)return;
  w.late=1;S.stats.late++;X.penalty(S,W[w.kind].penalty,'wish');SN.emit('wish',{S,id:w.id,kind:w.kind,ref:w.ref,state:'late'})}
/* the wish of which this piece is the source (from) or the place that makes the thing ready (via); one of the kind whose thing is still to be taken */
const wishAt=(S,key,id)=>S.wishes.find(w=>W[w.kind][key]===id),waiting=(S,kind)=>S.wishes.find(w=>w.kind===kind&&w.stage==='on'),busy=(S,k)=>!!S.n.job&&S.n.job.kind===k;
/* how far the wish will be when what is queued is done. The kettle is tapped twice: to boil and to pour */
function ahead(S,w){const k=W[w.kind];let s=w.stage;if(s==='on'&&(busy(S,k.take)||X.inq(S,k.from)))s=k.via?'take':'carry';if(s==='take'&&(X.inq(S,k.via)||busy(S,'iron')))s='carry';return s}
function source(S,ref){const w=X.wish(S,ref.id);if(!w)return ref;if(W[w.kind].source)return W[w.kind].source(S,w,ref);const s=ahead(S,w),k=W[w.kind];return s==='carry'||!k.via&&X.held(S,k.hold)?ref:{type:'f',id:s==='on'?k.from:k.via}}
function taken(S,w){w.stage=W[w.kind].via?'take':'carry';X.take(S,W[w.kind].hold||w.kind);SN.emit('wish',{S,id:w.id,kind:w.kind,ref:w.ref,state:'take'})}
/* she brings it: the wish is over, -> points */
function fulfil(S,w){const pts=W[w.kind].pts+(w.sec&&w.t<=w.sec/2?T.callExtra:0),s=sign(S,w.ref),o={S,id:w.id,kind:w.kind,ref:w.ref,state:'ok',pts};
  if(!W[w.kind].paid)X.drop(S);S.wishes.splice(S.wishes.indexOf(w),1);s.ask=null;s.ring=-1;
  if(w.ref.type==='who'){if(s.seat)Y.rest(S,s);else Y.cheer(S,s)}else if(w.kind==='trim')S.f[w.ref.id].state='t'+(o.n=++S.trims);else s.state=w.kind==='bowl'?'full':null;
  if(w.kind==='bowl'){const p=S.pets[0];if(p&&!p.out&&/^(roam|pal)$/.test(p.plan))feed(S,p)}
  SN.emit('wish',o);return pts}
/* the dress, which is ironed on the way */
X.station('rail',{wants:(S,id)=>!!wishAt(S,'from',id)&&wishAt(S,'from',id).stage==='on',act:()=>'gown'});
X.station('iron',{wants(S,id){const w=wishAt(S,'via',id);return!!w&&w.stage!=='carry'&&ahead(S,w)!=='on'},act:(S,id)=>wishAt(S,'via',id).stage==='take'?'iron':'!dress'});
SN.job('gown',{sec:W.dress.sec[0],anim:'reach',hands:1,done(S,r){taken(S,wishAt(S,'from',r.id))}});
/* she lays it on the board, and takes it up again when it is smooth */
SN.job('iron',{sec:W.dress.sec[1],anim:'work',tool:'iron',with:'dress',start(S,r){S.f[r.id].state=wishAt(S,'via',r.id).kind;S.n.hold=null},
  done(S,r){const w=wishAt(S,'via',r.id);S.f[r.id].state=null;w.stage='carry';X.take(S,w.kind);SN.emit('wish',{S,id:w.id,kind:w.kind,ref:w.ref,state:'ready'})}});
SN.job('give',{sec:W.dress.sec[2],anim:'reach',with:'dress',still:1,done:(S,r)=>fulfil(S,X.wish(S,r.id))});
/* the others are taken and brought. The source of tea is the kettle, a station of chains.js. A kind with a way of its own (source, meant, paid) brings its jobs along */
function brought(kind){const k=W[kind];if(k.via||k.source)return;
  if(!k.boil)X.station(k.from,{wants:S=>!!waiting(S,kind),act:()=>k.take});
  if(k.to)X.station(k.to,{wants:(S,id)=>!!X.wish(S,id),act:(S,id)=>meant(S,id)});
  SN.job(k.take,{sec:k.sec.at(k.to?0:-2),anim:'reach',hands:1,done(S){if(k.boil){const f=S.f[k.from];f.state=null;f.t=0;SN.emit('machine',{S,id:k.from,state:'empty'})}
      taken(S,waiting(S,kind));if(kind==='trim')S.n.hold.n=S.trims+1}});
  /* one cup is as good as another: who gets it, his wish is the one she carries */
  SN.job(k.give,{sec:k.sec.at(-1),anim:k.to?'work':'reach',with:k.hold,still:k.to?0:1,done(S,r){const w=X.wish(S,r.id);if(w.stage!=='carry'){const o=S.wishes.find(o=>o.kind===kind&&o.stage==='carry');if(o)o.stage='on'}return fulfil(S,w)}})}
for(const kind in W)brought(kind);
const wishKind=(kind,row)=>{W[kind]=row;if(row.boil)SN.chains.boils(kind);brought(kind)};
/* the trees of a level that asks for fewer than four things are trimmed in part already */
function decorated(S){const n=(S.lv.wishes||[]).filter(w=>w[1]==='trim').length;S.trims=n?4-n:0;if(S.trims)S.f[W.trim.to].state='t'+S.trims}

/* ================= runners: from stroll cell to stroll cell, away from her, dropping things on the way ================= */
/* go, stop, caught: the parrot flies and sits; the others say in their rows what they do */
const runner=(S,who)=>S.runs.find(p=>p.who===who);
function flyOff(S,p){const r=R[p.who],n=S.n,l=SN.house.stroll.filter(c=>Math.hypot(c[0]+.5-n.x,c[1]+.5-n.y)>=r.keep&&Math.hypot(c[0]+.5-p.x,c[1]+.5-p.y)>=4);p.path=l.length&&N.path([p.x,p.y],pick(S,l))||[];p.wait=between(S,r.rest)}
function flyOut(S,who){if(runner(S,who)||S.tail.some(p=>p.who===who))return false;const r=R[who],o=SN.house.byId[r.home],c=o.use[0],p={who,x:c[0]+.5,y:c[1]+.5,z:r.z,a:Math.PI/2,ta:Math.PI/2,path:[],mv:0,ph:0,anim:r.go||'fly',walk:r.speed,stride:r.stride,wait:0,t:r.first?r.every-r.first:0,n:0,ask:r.icon,ring:-1};
  S.runs.push(p);S.f[r.home].state='empty';flyOff(S,p);SN.emit('run',{S,who,kind:who,state:'out',ref:{type:'who',id:who}});return true}
function run(S,p,dt){const r=R[p.who],j=S.n.job;if(r.step&&r.step(S,p,dt))return;p.t+=dt;if(j&&j.kind===p.who){p.mv=0;if(r.caught)p.anim=r.caught;return}
  if(p.path.length){p.anim=r.go||'fly';X.walk(p,p.walk,dt)}else{p.anim=r.stop||'sit';p.mv=0;X.turn(p,dt,p.ta,8);if((p.wait-=dt)<=0)flyOff(S,p)}
  p.z+=((p.path.length?r.z:0)-p.z)*Math.min(1,dt*6);
  if(p.n<r.max&&p.t>=r.every){const c=Y.spot(S,p.x-.5,p.y-.5,3,null,p);if(!c)return;const i=X.add(S,r.drop,c[0],c[1]);i.by=p.who;p.n++;p.t=0;SN.emit('run',{S,who:p.who,kind:p.who,state:'drop',ref:{type:'item',id:i.id}})}}
const caught=who=>SN.job(who,{sec:R[who].sec,anim:R[who].anim||'reach',any:1,done(S,ref){S.runs.splice(S.runs.indexOf(runner(S,who)),1);S.f[R[who].home].state=null;SN.emit('run',{S,who,kind:who,state:'home',ref,pts:R[who].pts});return R[who].pts}});
for(const who in R)caught(who);
/* step(S,p,dt) in a row: true if it moves him itself this time; meant(S,p): the job a tap on him means */
const runnerKind=(who,row)=>{R[who]=row;caught(who)};
/* the job a tap on somebody means, when he is neither in a cloud nor calls */
function meant(S,id){const p=runner(S,id);if(p)return R[id].meant?R[id].meant(S,p):id;const w=X.wish(S,id);if(!w)return'!nothing';const k=W[w.kind];if(k.meant)return k.meant(S,w);
  return!k.via?X.held(S,k.hold)?k.give:'!'+k.hold:w.stage==='carry'?'give':w.stage==='take'?'!iron':'!dress'}

/* ================= the dog. plan: door leave away in roam pal; who wants in: out leave outside in; feed: at his bowl ================= */
const between=(S,r)=>r[0]+(r[1]-r[0])*S.rnd(),pick=(S,l)=>l[S.rnd()*l.length|0];
function send(S,p,c,plan,fast){const w=N.path([p.x,p.y],c);if(!w)return false;p.path=w;p.plan=plan;p.fast=fast||0;if(!w.length)there(S,p);return true}
const feed=(S,p)=>{const f=S.f.bowl;return!!f&&f.state==='full'&&send(S,p,SN.house.byId.bowl.use[0],'feed',1)};
/* to his bowl if there is something in it, else to somebody who stands about and has a hand free, or to another place */
function roam(S,p){if(feed(S,p))return;const q=S.ppl.filter(q=>!q.seat&&!q.path.length&&q.plan&&q.plan.k==='stand');if(q.length&&S.rnd()<.35){p.pal=pick(S,q);const c=[[1,0],[0,1],[1,1],[-1,0]].map(d=>[fl(p.pal.x)+d[0],fl(p.pal.y)+d[1]]).find(c=>N.free(...c));if(c&&send(S,p,c,'pal'))return}
  send(S,p,S.rnd()<.25?SN.house.pets[p.who].home:pick(S,SN.house.stroll),'roam')}
function there(S,p){const k=p.plan;p.mv=0;p.wait=between(S,T.pet.rest);p.anim=S.rnd()<.3?'sleep':S.rnd()<.4?'lie':S.rnd()<.6?'sit':'idle';
  if(k==='door'){p.anim='up';p.ta=0;ring(S,'dog',{type:'f',id:'door'})}
  else if(k==='out'){open(S);p.path=[[mat()[0]+away(),mat()[1]]];p.plan='leave'}
  else if(k==='leave'){p.out=1;p.plan=wantsIn(p)?'outside':'away';p.wait=wantsIn(p)?1e9:T.pet.out;SN.emit('pet',{S,who:p.who,state:'out'})}
  else if(k==='in'){p.plan='roam';SN.emit('pet',{S,who:p.who,state:'in'});const rain=S.lv.mood==='rain';if(rain||p.snow){p.anim='shake';p.wait=T.pet.shake;
      if(rain)strew(S,'paws',T.pet.paws,...mat(),3);else strew(S,'snow',p.snow,...mat(),3);p.snow=0;SN.emit('pet',{S,who:p.who,state:'shake'})}}
  else if(k==='feed'){const o=SN.house.byId.bowl;p.anim='eat';p.wait=T.pet.eat;p.ta=Math.atan2(o.y+.5-p.y,o.x+.5-p.x);SN.emit('pet',{S,who:p.who,state:'eat'})}
  else if(k==='pal'&&Y.pat(S,p.pal,p)){p.anim='up';p.wait=T.pet.pat;p.ta=Math.atan2(p.pal.y-p.y,p.pal.x-p.x)}}
function pet(S,p,dt){
  if(p.out){if((p.wait-=dt)>0)return;p.out=0;p.plan='in';p.fast=1;p.path=[mat()];open(S)}
  if(wantsIn(p)&&/^(roam|pal|feed)$/.test(p.plan)&&S.plan.some(q=>q[1]==='dog'&&q[0]-S.t<=T.pet.lead)&&free(S)&&send(S,p,mat(),'out'))return;
  if(p.path.length){p.anim=p.fast?'run':'walk';if(X.walk(p,p.fast?p.run:p.walk,dt))there(S,p);return}
  p.ph+=dt*2;X.turn(p,dt,p.ta,8);if(p.plan!=='door'&&(p.wait-=dt)<=0){if(p.plan==='feed')S.f.bowl.state=null;roam(S,p)}}

/* ================= a child that helps: never the last one of its kind ================= */
const spare=(S,i)=>S.items.filter(q=>q.k===i.k).length>1,hers=(S,r)=>X.has(S,r)||S.n.job&&X.same(S.n.job.ref,r);
function help(S,who){const p=X.person(S,who),r=i=>({type:'item',id:i.id}),l=S.items.filter(i=>T.help.kinds.includes(i.k)&&spare(S,i)&&!hers(S,r(i)));if(!l.length)return false;const c=N.near([p.x,p.y],l.map(i=>[fl(i.x),fl(i.y)])),i=c&&l.find(i=>fl(i.x)===c[0]&&fl(i.y)===c[1]);
  return!!i&&Y.lend(S,p,c,T.help.sec,()=>{if(!X.item(S,i.id)||!spare(S,i)||hers(S,r(i)))return false;X.rid(S,i);SN.emit('help',{S,who,ref:r(i)});return true})}

/* ================= Beetle, the robot of the shop: out of its dock every so often for one thing, never the last of its kind ================= */
function beetle(S,r,dt){const b=T.robot;r.t+=dt;
  if(r.path.length){r.anim='walk';X.walk(r,b.speed,dt);return}
  r.mv=0;
  if(r.item){const i=X.item(S,r.item);if(r.anim!=='eat'){r.anim='eat';r.wait=b.sec}if((r.wait-=dt)>0)return;const ref={type:'item',id:r.item};r.item=null;r.anim='idle';r.path=N.path([r.x,r.y],r.dock)||[];
    if(i&&spare(S,i)&&!hers(S,ref)){X.rid(S,ref);SN.emit('robot',{S,ref})}return}
  r.anim='idle';X.turn(r,dt,r.ta,8);if(r.t<X.up(S,'robot'))return;
  const l=S.items.filter(i=>b.kinds.includes(i.k)&&spare(S,i)&&!hers(S,{type:'item',id:i.id}));if(!l.length)return;
  const c=N.near([r.x,r.y],l.map(i=>[fl(i.x),fl(i.y)])),i=c&&l.find(i=>fl(i.x)===c[0]&&fl(i.y)===c[1]),way=i&&N.path([r.x,r.y],c);if(way){r.path=way;r.item=i.id;r.t=0}}
const robot=S=>{const d=SN.house.dock||SN.house.stroll[0];return X.up(S,'robot')?{who:'beetle',dock:d,x:d[0]+.5,y:d[1]+.5,a:Math.PI/4,ta:Math.PI/4,path:[],mv:0,ph:0,stride:.8,anim:'idle',item:null,wait:0,t:0}:null};

/* ================= snow melts where it lies ================= */
function melt(S){const j=S.n.job;for(const i of S.items)if(i.k==='snow'&&S.t-i.born>=T.floor.snow.melt&&!(j&&j.ref.id===i.id)){i.k='puddle';i.born=S.t;SN.emit('melt',{S,ref:{type:'item',id:i.id}})}}

/* ================= heat: every so often one of the watered plants hangs its leaves again ================= */
function wilt(S){const w=S.lv.wilt,l=S.lv.dirty.filter(id=>SN.house.byId[id].mess.group==='water'&&!S.f[id].dirty&&!hers(S,{type:'f',id}));
  if(!l.length){S.wiltAt=S.t+1;return}const id=pick(S,l);S.f[id].dirty=1;S.wiltAt=++S.wilted<w.max?S.t+w.every:1e9;SN.emit('wilt',{S,ref:{type:'f',id}})}

/* ================= the timetable ================= */
function begin(S){const lv=S.lv;S.finds=S.wilted=0;S.wiltAt=lv.wilt?lv.wilt.every:1e9;S.drips={};S.bucket=S.visitor=null;S.last=-9;S.lastAt=-1;S.helpAt=T.help.every;S.stats.calls=0;
  S.plan=[...lv.calls,...lv.leaks.map(([at,src])=>[at,'leak',src]),...(lv.wishes||[]).map(([at,kind,w,v])=>[at,'wish',[kind,w,v]]),...(lv.runs||[]).map(([at,w])=>[at,'run',w])].sort((a,b)=>a[0]-b[0]);
  /* a pet whose home is a thing (the cage) stays in it and is drawn with it; what runs about then is a runner */
  S.pets=lv.pets.filter(who=>Array.isArray(SN.folk(who).home)).map(who=>{const f=SN.folk(who);return{who,walk:f.walk,run:f.run,stride:f.stride,x:f.home[0]+.5,y:f.home[1]+.5,a:Math.PI/4,ta:Math.PI/4,path:[],mv:0,ph:0,anim:'lie',plan:'roam',wait:between(S,T.pet.rest),fast:0,pal:null,out:0,snow:0}});
  S.robot=robot(S);decorated(S)}
function step(S,dt){
  /* two of them never begin at once, except where the level gives them the same second */
  for(let i=0;i<S.plan.length&&S.t>=S.plan[i][0];i++){const[at,kind,place]=S.plan[i];if(S.t<S.last+T.callGap&&at!==S.lastAt)break;
    if((kind==='leak'?burst:kind==='wish'?wished:kind==='run'?flyOut:KINDS[kind].come)(S,place)){S.plan.splice(i--,1);S.last=S.t;S.lastAt=at}}
  for(let i=S.calls.length-1;i>=0;i--)tick(S,S.calls[i],dt);
  for(const w of S.wishes)wait(S,w,dt);for(const p of S.runs)run(S,p,dt);
  for(const id in S.f){const f=S.f[id];if(f.state==='photo'||f.state==='shut'||f.state==='open')if((f.t+=dt)>=f.sec&&f.state!=='photo')f.state=null}
  for(const src in S.leaks)if(S.leaks[src]&&S.t>=S.drips[src])drip(S,src);
  if(S.visitor)visitor(S,dt);for(const p of S.pets)pet(S,p,dt);if(S.robot)beetle(S,S.robot,dt);melt(S);if(S.t>=S.wiltAt)wilt(S);
  if(S.lv.help.length&&S.t>=S.helpAt)S.helpAt=S.t+(S.lv.help.some(who=>help(S,who))?T.help.every:1)}
/* everybody is called to the table: whoever sulks comes along */
const hush=S=>{for(const c of S.calls.slice())if(c.ref.type==='who'){close(S,c);SN.emit('call',{S,id:c.id,kind:c.kind,ref:c.ref,state:'ok',pts:0})}};
SN.calls={begin,step,hush,who:meant,source,add,wish:wishKind,runner:runnerKind,ring,fulfil};
})(globalThis.SN=globalThis.SN||{});
