/* What comes by the timetable of a level: calls, leaks; the dog, the visitor at the door, the child that helps. DESIGN 7.14 to 7.20.
   A call wants her at one place: S.calls {id, kind, ref, t, sec (0: it waits for ever)}. Its numbers stand in SN.tune.calls, what it does in KINDS:
   come(S,place): brings it on its way, false if it cannot come yet; ok(S,c): she was there in time; late(S,c) -> refs of what is left lying.
   Signs: whatever wants something carries ask (an icon) and ring (0..1, -1 none). */
(function(SN){'use strict';
const T=SN.tune,C=T.calls,X=SN.sim._,Y=SN.family,N=SN.nav,fl=Math.floor;
const slow=S=>S.easy?T.easy:1,sign=(S,r)=>r.type==='f'?S.f[r.id]:X.person(S,r.id);
/* k several times on the floor near this cell, where it is seen; -> refs */
function strew(S,k,n,x,y,r){const l=[],ok=(a,b)=>N.clear(x+.5,y+.5,a+.5,b+.5);for(let i=0;i<n;i++){const c=Y.spot(S,x,y,r,ok)||Y.spot(S,x,y,r*2.5,ok)||Y.spot(S,x,y,r*2.5);if(c)l.push({type:'item',id:X.add(S,k,c[0],c[1]).id})}return l}
const door=S=>SN.house.byId.door,open=S=>{const f=S.f.door;f.state='open';f.t=0;f.sec=T.door};
/* outside of the front door, and the mat inside: cells */
const OUT=5,mat=()=>door().use[0];

/* ================= calls ================= */
function ring(S,kind,ref){const c={id:kind+(++S.nid),kind,ref,t:0,sec:C[kind].wait*slow(S)};S.calls.push(c);const s=sign(S,ref);s.ask=C[kind].icon;s.ring=c.sec?0:-1;SN.emit('call',{S,id:c.id,kind,ref,state:'on'})}
function close(S,c){S.calls.splice(S.calls.indexOf(c),1);const s=sign(S,c.ref);s.ask=null;s.ring=-1}
for(const kind in C)SN.job(kind,{sec:C[kind].sec,anim:C[kind].anim,any:1,done(S,ref){const c=X.call(S,ref),pts=C[kind].pts+(c.sec&&c.t<=c.sec/2?T.callExtra:0);close(S,c);S.stats.calls++;KINDS[kind].ok(S,c);SN.emit('call',{S,id:c.id,kind,ref,state:'ok',pts});return pts}});
function tick(S,c,dt){const j=S.n.job;if(!c.sec||j&&X.same(j.ref,c.ref)&&j.kind===c.kind)return;c.t+=dt;sign(S,c.ref).ring=Math.min(1,c.t/c.sec);if(c.t<c.sec)return;
  close(S,c);S.stats.late++;const l=KINDS[c.kind].late(S,c);X.swap(S,c.ref,...l);SN.emit('call',{S,id:c.id,kind:c.kind,ref:c.ref,state:'late'})}
const free=S=>!S.visitor&&!X.call(S,{type:'f',id:'door'})&&!S.pets.some(p=>/^(door|leave|in)$/.test(p.plan));
const KINDS={
  /* he runs to the door, sits down and looks at it; the ring begins when he is there */
  dog:{come(S){const p=S.pets[0];if(p.out||!free(S))return false;return send(S,p,door().use[2],'door',1)},
    ok(S){const p=S.pets[0];open(S);p.path=[mat(),[mat()[0]+OUT,mat()[1]]];p.fast=1;p.plan='leave'},
    late(S){roam(S,S.pets[0]);return strew(S,'puddle',1,...mat(),2)}},
  bell:{come(S){if(!free(S))return false;const f=SN.folk('courier'),[x,y]=mat();S.visitor={who:'courier',walk:f.walk,stride:f.stride,x:x+OUT+.5,y:y+1,a:Math.PI,ta:Math.PI,path:[[x+1,y+.5]],mv:0,ph:0,anim:'walk',seat:null,hold:{k:'parcel',n:1},go:'ring'};return true},
    ok(S){open(S);S.visitor.hold=null;bye(S)},late(S){S.visitor.hold=null;bye(S);return strew(S,'rubbish',2,...mat(),2)}},
  photo:{come(S,id){const f=S.f[id];if(f.state)return false;f.state='photo';f.t=0;f.sec=C.photo.wait*slow(S);ring(S,'photo',{type:'f',id});return true},
    ok(S,c){const f=S.f[c.ref.id];f.state='shut';f.t=0;f.sec=C.photo.shut},late(S,c){S.f[c.ref.id].state=null;X.penalty(S,C.photo.penalty,'photo');return[]}},
  tantrum:{come:(S,who)=>Y.sulk(S,X.person(S,who),()=>ring(S,'tantrum',{type:'who',id:who})),
    ok(S,c){Y.cheer(S,X.person(S,c.ref.id))},late(S,c){const p=X.person(S,c.ref.id);Y.rest(S,p);return strew(S,'toy',C.tantrum.toys,p.x-.5,p.y-.5,4)}},
  /* a child creeps into the piece; without one that has time it giggles all the same */
  seek:{come(S,id){const f=S.f[id];return!f.dirty&&!f.state&&Y.hide(S,id,()=>{f.giggle=1;ring(S,'seek',{type:'f',id})})},
    ok(S,c){S.f[c.ref.id].giggle=0;Y.found(S,c.ref.id)}}};
function bye(S){const v=S.visitor;v.go='off';v.wait=.9}
function visitor(S,dt){const v=S.visitor;if(v.wait>0){v.anim='wave';if((v.wait-=dt)<=0)v.path=[[mat()[0]+OUT,mat()[1]+.5]];return}
  if(v.path.length){v.anim='walk';if(!X.walk(v,v.walk,dt))return;if(v.go==='off'){S.visitor=null;return}v.go=null;v.ta=Math.PI;ring(S,'bell',{type:'f',id:'door'})}
  v.anim='idle';X.turn(v,dt,v.ta,8)}

/* ================= leaks: a puddle every so often until the source is shut ================= */
/* the source is a piece of furniture, or (roof) a spot on the floor that has its drops */
function burst(S,src){const d=SN.house.drips[src];let ref={type:'f',id:src};if(src==='roof'){const c=Y.spot(S,d.near[0],d.near[1],T.leaks.roof.r);if(!c)return false;ref={type:'item',id:X.add(S,'drip',c[0],c[1]).id};X.item(S,ref.id).ask='bucket'}else S.f[src].ask='drop';
  S.leaks[src]=1;S.leak++;S.drips[src]=S.t+T.leaks[src].every;SN.emit('leak',{S,src,state:'on',ref});return true}
const shut=(S,src)=>{S.leaks[src]=0;S.leak--;SN.emit('leak',{S,src,state:'fixed'});return T.leaks[src].pts};
SN.job('fix',{sec:(S,r)=>T.leaks[r.id].sec,anim:'work',done(S,r){S.f[r.id].ask=null;return shut(S,r.id)}});
SN.job('drip',{sec:T.floor.drip.sec,anim:'reach',tool:'bucket',done(S,r){const i=X.item(S,r.id);S.bucket={x:i.x,y:i.y};X.rid(S,r);return shut(S,'roof')}});
function drip(S,src){const l=T.leaks[src],d=SN.house.drips[src];S.drips[src]=S.t+l.every;let n=0;for(const i of S.items)if(i.leak===src)n++;if(n>=l.max)return;
  const c=Y.spot(S,d.near[0],d.near[1],l.r,(x,y)=>d.rooms.includes(N.room(x,y)));if(!c)return;const i=X.add(S,'puddle',c[0],c[1]);i.leak=src;SN.emit('leak',{S,src,state:'drip',ref:{type:'item',id:i.id}})}

/* ================= the dog. plan: door leave away in roam pal ================= */
const between=(S,r)=>r[0]+(r[1]-r[0])*S.rnd(),pick=(S,l)=>l[S.rnd()*l.length|0];
function send(S,p,c,plan,fast){const w=N.path([p.x,p.y],c);if(!w)return false;p.path=w;p.plan=plan;p.fast=fast||0;if(!w.length)there(S,p);return true}
/* to somebody who stands about and has a hand free, or to another place */
function roam(S,p){const q=S.ppl.filter(q=>!q.seat&&!q.path.length&&q.plan&&q.plan.k==='stand');if(q.length&&S.rnd()<.35){p.pal=pick(S,q);const c=[[1,0],[0,1],[1,1],[-1,0]].map(d=>[fl(p.pal.x)+d[0],fl(p.pal.y)+d[1]]).find(c=>N.free(...c));if(c&&send(S,p,c,'pal'))return}
  send(S,p,S.rnd()<.25?SN.house.pets[p.who].home:pick(S,SN.house.stroll),'roam')}
function there(S,p){const k=p.plan;p.mv=0;p.wait=between(S,T.pet.rest);p.anim=S.rnd()<.3?'sleep':S.rnd()<.4?'lie':S.rnd()<.6?'sit':'idle';
  if(k==='door'){p.anim='up';p.ta=0;ring(S,'dog',{type:'f',id:'door'})}
  else if(k==='leave'){p.out=1;p.plan='away';p.wait=T.pet.out;SN.emit('pet',{S,who:p.who,state:'out'})}
  else if(k==='in'){p.plan='roam';SN.emit('pet',{S,who:p.who,state:'in'});if(S.lv.mood==='rain'){p.anim='shake';p.wait=T.pet.shake;strew(S,'paws',T.pet.paws,...mat(),3);SN.emit('pet',{S,who:p.who,state:'shake'})}}
  else if(k==='pal'&&Y.pat(S,p.pal,p)){p.anim='up';p.wait=T.pet.pat;p.ta=Math.atan2(p.pal.y-p.y,p.pal.x-p.x)}}
function pet(S,p,dt){
  if(p.out){if((p.wait-=dt)>0)return;p.out=0;p.plan='in';p.fast=1;p.path=[mat()];open(S)}
  if(p.path.length){p.anim=p.fast?'run':'walk';if(X.walk(p,p.fast?p.run:p.walk,dt))there(S,p);return}
  p.ph+=dt*2;X.turn(p,dt,p.ta,8);if(p.plan!=='door'&&(p.wait-=dt)<=0)roam(S,p)}

/* ================= a child that helps: never the last one of its kind ================= */
const spare=(S,i)=>S.items.filter(q=>q.k===i.k).length>1,hers=(S,r)=>X.has(S,r)||S.n.job&&X.same(S.n.job.ref,r);
function help(S,who){const p=X.person(S,who),r=i=>({type:'item',id:i.id}),l=S.items.filter(i=>T.help.kinds.includes(i.k)&&spare(S,i)&&!hers(S,r(i)));if(!l.length)return false;const c=N.near([p.x,p.y],l.map(i=>[fl(i.x),fl(i.y)])),i=c&&l.find(i=>fl(i.x)===c[0]&&fl(i.y)===c[1]);
  return!!i&&Y.lend(S,p,c,T.help.sec,()=>{if(!X.item(S,i.id)||!spare(S,i)||hers(S,r(i)))return false;X.rid(S,i);SN.emit('help',{S,who,ref:r(i)});return true})}

/* ================= the timetable ================= */
function begin(S){const lv=S.lv;S.drips={};S.bucket=S.visitor=null;S.last=-9;S.lastAt=-1;S.helpAt=T.help.every;S.stats.calls=0;
  S.plan=[...lv.calls,...lv.leaks.map(([at,src])=>[at,'leak',src])].sort((a,b)=>a[0]-b[0]);
  S.pets=lv.pets.map(who=>{const f=SN.folk(who);return{who,walk:f.walk,run:f.run,stride:f.stride,x:f.home[0]+.5,y:f.home[1]+.5,a:Math.PI/4,ta:Math.PI/4,path:[],mv:0,ph:0,anim:'lie',plan:'roam',wait:between(S,T.pet.rest),fast:0,pal:null,out:0}})}
function step(S,dt){
  /* two of them never begin at once, except where the level gives them the same second */
  for(let i=0;i<S.plan.length&&S.t>=S.plan[i][0];i++){const[at,kind,place]=S.plan[i];if(S.t<S.last+T.callGap&&at!==S.lastAt)break;
    if(kind==='leak'?burst(S,place):KINDS[kind].come(S,place)){S.plan.splice(i--,1);S.last=S.t;S.lastAt=at}}
  for(let i=S.calls.length-1;i>=0;i--)tick(S,S.calls[i],dt);
  for(const id in S.f){const f=S.f[id];if(f.state==='photo'||f.state==='shut'||f.state==='open')if((f.t+=dt)>=f.sec&&f.state!=='photo')f.state=null}
  for(const src in S.leaks)if(S.leaks[src]&&S.t>=S.drips[src])drip(S,src);
  if(S.visitor)visitor(S,dt);for(const p of S.pets)pet(S,p,dt);
  if(S.lv.help.length&&S.t>=S.helpAt)S.helpAt=S.t+(S.lv.help.some(who=>help(S,who))?T.help.every:1)}
/* everybody is called to the table: whoever sulks comes along */
const hush=S=>{for(const c of S.calls.slice())if(c.ref.type==='who'){close(S,c);SN.emit('call',{S,id:c.id,kind:c.kind,ref:c.ref,state:'ok',pts:0})}};
SN.calls={begin,step,hush};
})(globalThis.SN=globalThis.SN||{});
