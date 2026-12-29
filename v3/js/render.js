/* Camera, order, frame, what a finger means, arrows at the edge. DESIGN 3, ARCHITECTURE 5.
   Reads the state, never changes it. Three coordinate systems: cells (gx,gy), units of the house (X,Y), css px of the canvas.
   Inside a frame x stands on the transform of the house except for signs and words, which are drawn in css px. */
(function(SN){'use strict';
let H=null;const P=SN.P,clamp=SN.clamp,TAU=Math.PI*2;
const W0=-640,W1=820,T0=-230,T1=700,WW=W1-W0,WH=T1-T0;
/* x,y the centre of the play area in units; k css px per unit; base: k without the player's zoom z; css px=(X-x)*k+ox.
   vw, vh, play (without the bar), ch (height of the canvas), top, left, right (safe area), dpr come from main.js, everything else is worked out here.
   K, OX, OY: the same in device px, OX and OY whole: what the picture is really drawn with. on: a frame is being drawn */
const V=SN.cam={x:0,y:200,k:1,z:1,base:1,vw:390,vh:664,play:606,ch:664,top:0,left:0,right:0,dpr:1,ox:195,oy:303,K:1,OX:0,OY:0,on:false};
/* the world picture fills the whole canvas, also what the browser's bar covers. Behind the bar of the game it may end, but only while that bar
   is there. settle() (= set) is asked before each frame of the page, so that nobody has to think of it when the bar comes or goes.
   Nearer than that are the limits that follow the house, a diamond on the screen: sideways its two corners come just clear of the edge, and
   up and down the view runs from the back walls to the front hedge above and below the x it stands at. Where that is less than the view, 40 units are left */
const bar=()=>SN.hud&&SN.hud.on?V.vh-V.play:0,low=()=>Math.max(V.vw/WW,(V.ch-bar())/WH);
function set(){const k=V.k=clamp(V.base*V.z,Math.max(.62,low()),Math.max(1.5,low())),hw=V.vw/2/k,up=V.play/2/k,dn=(V.ch-V.play/2-bar())/k;V.z=k/V.base;V.ox=V.vw/2;V.oy=V.play/2;
  V.x=clamp(clamp(V.x,Math.min(-540-V.left/k+hw,84),Math.max(705+V.right/k-hw,84)),W0+hw,W1-hw);
  const x=V.x,top=Math.abs(x)/2-178,bot=(x<168?x/2+504:672-x/2)+60,mid=(top+bot)/2;V.y=clamp(clamp(V.y,Math.min(top+up,mid-40),Math.max(bot-up,mid+40)),T0+up,T1-dn);
  V.K=k*V.dpr;V.OX=Math.round((V.ox-V.x*k)*V.dpr);V.OY=Math.round((V.oy-V.y*k)*V.dpr)}
/* a new size. true: the pictures have to be painted again for it (prepare) */
function fit(){V.base=Math.max(clamp(Math.sqrt(V.vw*V.play)/660,.84,1.2),low());set();return!world.c||Math.abs(want()/world.want-1)>.08}
const want=()=>Math.min(V.base*V.dpr,R.coarse?2:2.6);

/* ================= the camera ================= */
let vx=0,vy=0,glide=null,follow=false,fx=0,fy=0;const lead={x:0,y:0,t:9};
/* the player takes over. If the camera had only just set out after the nanny, the finger was aimed at the picture before that: how far off it is, css px */
const free=()=>{const s=follow&&lead.t<.3?[(lead.x-V.x)*V.k,(lead.y-V.y)*V.k]:null;vx=vy=fx=fy=0;glide=null;follow=false;return s};
/* cells into the middle; glide: in half a second */
function center(gx,gy,soft){const X=(gx-gy)*24,Y=(gx+gy)*12;free();if(soft&&!SN.calm)glide={x:V.x,y:V.y,X,Y,t:0};else{V.x=X;V.y=Y;set()}}
const pan=(dx,dy)=>{V.x-=dx/V.k;V.y-=dy/V.k;set()},fling=(a,b)=>{vx=a;vy=b};
/* zoom by a factor; the point under the fingers stays where it is */
function zoom(f,cx,cy){const X=(cx-V.ox)/V.k+V.x,Y=(cy-V.oy)/V.k+V.y;V.z*=f;set();V.x=X-(cx-V.ox)/V.k;V.y=Y-(cy-V.oy)/V.k;set()}
const inside=(X,Y,m)=>{const a=(X-V.x)*V.k/V.vw,b=(Y-V.y)*V.k/V.play;return Math.abs(a)<m/2&&Math.abs(b)<m/2};
/* rest: seconds since the last touch */
function camera(S,dt,rest){
  if(glide){const g=glide;g.t+=dt;const u=SN.ease.io(Math.min(1,g.t/.5));V.x=SN.lerp(g.x,g.X,u);V.y=SN.lerp(g.y,g.Y,u);set();if(g.t>=.5)glide=null;return}
  if(vx||vy){pan(vx*dt,vy*dt);const f=Math.pow(.92,dt/.016);vx*=f;vy*=f;if(Math.hypot(vx,vy)<12)vx=vy=0;return}
  if(!S||S.phase!=='play'||rest<4){follow=false;fx=fy=0;return}
  const n=S.n,X=(n.x-n.y)*24,Y=(n.x+n.y)*12-35,r=n.job?n.job.ref:S.q[0];
  if(!follow&&r&&!inside(X,Y,.7)&&at(S,r,A)&&!inside(A[0],A[1],1)){follow=true;lead.x=V.x;lead.y=V.y;lead.t=0}
  if(follow){lead.t+=dt;const w=4,dx=X-V.x,dy=Y-V.y;fx+=(w*w*dx-2*w*fx)*dt;fy+=(w*w*dy-2*w*fy)*dt;const s=Math.hypot(fx,fy);if(s>520){fx*=520/s;fy*=520/s}const x=V.x,y=V.y;V.x+=fx*dt;V.y+=fy*dt;set();if(Math.hypot(dx,dy)<30||Math.hypot(V.x-x,V.y-y)<.01){follow=false;fx=fy=0}}}

/* ================= the fixed order ================= */
/* furniture and kerb runs are boxes. A stands behind B if it ends before B begins on one of the axes */
const E=.13,boxOf={};let boxes=[],order=[];
function arrange(){boxes=H.f.map(o=>({o,x:o.x,y:o.y,w:o.w,d:o.d,h:o.h,z:o.z||0}));
  /* the posts of a rope rail are higher than a kerb */
  for(const[a,l,p,q,k]of H.low.concat(H.front)){const h=k==='rope'?22:11;boxes.push(a==='x'?{wall:1,x:l-.12,y:p,w:.24,d:q-p,h,z:0}:{wall:1,x:p,y:l-.12,w:q-p,d:.24,h,z:0})}
  for(const b of boxes){const a=b.o?SN.furn.airOf(b.o):null,m=b.wall?1:0;b.X=(b.x-b.y)*24;b.Y=(b.x+b.y)*12;b.l=(b.x-b.y-b.d)*24-(m||a[0]);b.t=b.Y-b.h-(m||a[1]);b.r=(b.x+b.w-b.y)*24+(m||a[2]);b.b=(b.x+b.w+b.y+b.d)*12+(m||a[3]);b.g=null}
  const before=(a,b)=>a.x+a.w<=b.x+E||a.y+a.d<=b.y+E,hit=(a,b)=>a.l-12<b.r&&b.l-12<a.r&&a.t-12<b.b&&b.t-12<a.b,seen=new Set();order=[];
  const visit=b=>{if(seen.has(b))return;seen.add(b);for(const c of boxes)if(c!==b&&hit(b,c)&&before(c,b)&&!before(b,c))visit(c);order.push(b)};
  boxes.slice().sort((a,b)=>a.x+a.y-b.x-b.y).forEach(visit);
  for(const k in boxOf)delete boxOf[k];for(const b of boxes)if(b.o)boxOf[b.o.id]=b}
/* is somebody on x,y behind the box? */
const covers=(b,x,y)=>(x<=b.x||y<=b.y)&&!(x>=b.x+b.w||y>=b.y+b.d);

/* ================= where things are ================= */
const A=[0,0],B2=[0,0];
/* how high somebody's head is over what he stands or sits on; how high that is; where his sign floats */
const head=(id,p)=>tall(id)*(p.anim==='tantrum'?.62:1),perch=p=>p.seat?p.seat.z-22:p.z||0,above=(id,p)=>head(id,p)+6+perch(p);
/* the top middle of a thing, in units: where its sign, its number and its words go. Into out, or a new pair; null: it is gone */
function at(S,ref,out=[0,0],mid){let x,y,z;
  if(ref.type==='item'){let i=null;for(const q of S.items)if(q.id===ref.id)i=q;if(!i)return null;x=i.x;y=i.y;z=(mid?0:9)-(i.afloat?DEEP:0)}
  else if(ref.type==='cell'){const c=ref.id.split(',');x=+c[0]+.5;y=+c[1]+.5;z=0}
  else if(ref.type==='who'&&!cribs[ref.id]){const p=ref.id==='dasha'?S.n:one(S,ref.id);if(!p)return null;x=p.x;y=p.y;z=mid?head(ref.id,p)*.5+perch(p):above(ref.id,p)}
  else{const o=H.byId[ref.type==='who'?cribs[ref.id]:ref.id];if(!o)return null;x=o.x+o.w/2;y=o.y+o.d/2;z=ref.type==='who'?mid?22:40:mid?(o.h+(o.z||0))/2:(o.kind==='door'?DOOR:o.h)+4}
  out[0]=(x-y)*24;out[1]=(x+y)*12-z;return out}
/* cribs: baby -> its crib. tall: people and dogs. The mat of the front door is flat: its sign floats where a handle would be */
/* DEEP: how far under the floor the water lies on which things swim */
const DEEP=36,cribs={},tall=who=>SN.people.H[who]||SN.pets.H[who],DOOR=44;
/* a picture on a card has no dog, no visitor, nobody who runs about */
const NONE=[],flies=p=>p.z>2;
const one=(S,who)=>{for(const p of S.ppl)if(p.who===who)return p;for(const p of S.pets||NONE)if(p.who===who)return p;for(const p of S.runs||NONE)if(p.who===who)return p;if(S.robot&&S.robot.who===who)return S.robot;return S.visitor&&S.visitor.who===who?S.visitor:null};
const cssX=X=>(X-V.x)*V.k+V.ox,cssY=Y=>(Y-V.y)*V.k+V.oy;
/* what she has not seen yet in the fog, and what lies behind a gangway that is up: asked of the rules a few times a second */
const cut={S:null,t:0,m:new Map()},RC={type:'',id:''},hid=(S,type,id)=>{if(!S.veil)return false;RC.type=type;RC.id=id;return SN.sim.hidden(S,RC)};
const barred=(S,type,id)=>{if(!S.apart)return false;if(cut.S!==S||C<cut.t||C-cut.t>.15){cut.S=S;cut.t=C;cut.m.clear()}const k=type+id;let v=cut.m.get(k);if(v===undefined){RC.type=type;RC.id=id;cut.m.set(k,v=!!SN.sim.why(S,RC))}return v};
const queued=(S,type,id)=>{for(const r of S.q)if(r.type===type&&r.id===id)return true;const j=S.n.job;return!!j&&j.ref.type===type&&j.ref.id===id};

/* ================= the pictures ================= */
const world={c:null,q:1,want:0,stage:null},mini={c:null,q:0};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},done=c=>{if(c)c.width=c.height=1};
let run=0,busy=0;
/* another house: the old pictures go before new ones are painted */
SN.build(h=>{H=h;for(const k in cribs)delete cribs[k];for(const b of h.babies)cribs[b.id]=b.crib;arrange();for(const w of[world,mini]){done(w.c);w.c=null}done(world.next);world.next=null;world.want=0;run++});
/* the world picture, all sprites and red glows, in slices. What is there already in the right density stays */
function prepare(tell){const me=busy=++run,q=want(),jobs=[],fresh=world.want!==q||!world.c,old=fresh||world.stage!==SN.shell.stage;
  if(old){world.want=q;world.stage=SN.shell.stage;const wq=Math.min(q,2.57,Math.sqrt(9e6/(WW*WH)));let x;if(fresh)SN.spr.free('');SN.spr.q=q;
    jobs.push(()=>{done(world.c);done(world.next);const c=world.next=canvas(Math.ceil(WW*wq),Math.ceil(WH*wq));world.c=null;x=c.getContext('2d',{alpha:false});x.setTransform(wq,0,0,wq,-W0*wq,-T0*wq)});
    for(const f of SN.shell.steps)jobs.push(()=>{x.save();f(x);x.restore()});
    /* a small copy stays for the moment in which a new one is painted */
    jobs.push(()=>{world.c=world.next;world.q=wq;world.next=null;if(!mini.c){mini.c=canvas(WW/2,WH/2);mini.q=.5}const m=mini.c.getContext('2d',{alpha:false});m.imageSmoothingQuality='high';m.drawImage(world.c,0,0,WW/2,WH/2)})}
  for(const o of H.f)if(!o.open)for(const v of SN.furn.variants(o)){if(SN.furn.late[o.kind]&&v!=='clean'&&v!=='dirty')continue;jobs.push(()=>SN.furn.sprite(o,v));if(v==='dirty')jobs.push(()=>SN.glow(SN.furn.sprite(o,v),R.red))}
  for(const o of H.f)if(SN.furn.front[o.kind])jobs.push(()=>SN.furn.sprite(o,'front'));
  if(SN.items.prepare)jobs.push(...SN.items.prepare());
  return new Promise(ok=>{let i=0;const go=()=>{if(me!==run)return ok(false);const t=performance.now();
      while(i<jobs.length&&performance.now()-t<22)try{jobs[i++]()}catch(e){SN.fail(e,'prepare')}
      if(tell)tell(i/jobs.length);if(i<jobs.length)setTimeout(go,0);else{SN.glow.rest();busy=0;ok(true)}};go()})}
/* What a level never dirties needs no dirty picture and no red glow: they go, and what is missing for it is painted, both while its card is read.
   Whatever gets dirty all the same paints itself when it is seen */
function level(lv){if(busy)return;const own=new Set(lv.dirty.concat(...Object.values(lv.ideas),lv.songs?H.song:[])),jobs=[],me=++run;
  for(const o of H.f){if(o.open||!o.mess)continue;if(own.has(o.id))jobs.push(()=>SN.glow(SN.furn.sprite(o,'dirty'),R.red));else for(const k of['f/','g/f/'])SN.spr.free(k+o.id+'/dirty')}
  const go=()=>{if(me!==run)return;const t=performance.now();while(jobs.length&&performance.now()-t<12)jobs.pop()();if(jobs.length)setTimeout(go,16);else SN.glow.rest()};setTimeout(go,60)}

/* ================= the frame ================= */
let X=null,C=0,VL=0,VT=0,VR=0,VB=0,pulse=1;
const GOLD='#FFF3B8',NEXT='#FFD21E';
const units=()=>X.setTransform(V.K,0,0,V.K,V.OX,V.OY);
const live=(S,b)=>{X.save();X.translate(b.X,b.Y);SN.furn.move(X,b.o,S,C);X.restore()};
function drawBox(S,b,bare){if(b.wall){SN.shell.kerb(X,b);return}
  const o=b.o,f=S&&S.f[o.id],k=o.kind;if(o.open){if(S&&SN.furn.live[k])live(S,b);return}
  const s=SN.furn.sprite(o,SN.furn.variant(o,f));
  const v=popN&&!SN.calm?pops[o.id]:null,u=v?(C-v.t)/POP:1;if(v&&(u>=1||u<0))calm(o,v);else if(v)return snap(o,s,b,v,u,bare);
  const j=f&&f.giggle&&!SN.calm?giggle(b):0;
  if(!bare&&f){const col=queued(S,'f',o.id)?GOLD:f.dirty?hid(S,'f',o.id)?null:R.red:f.next?NEXT:null;if(col)SN.blit(X,SN.glow(s,col),b.X+j,b.Y,barred(S,'f',o.id)?pulse*.3:pulse)}
  SN.blit(X,s,b.X+j,b.Y);
  if(SN.furn.inside[k]&&S){X.save();X.translate(b.X,b.Y);SN.furn.lie(X,o,S,C);X.restore();SN.blit(X,SN.furn.sprite(o,'front'),b.X,b.Y)}
  if(SN.furn.live[k]&&!R.low&&S)live(S,b);
  if(f&&f.giggle){X.save();X.translate(b.X+j,b.Y);SN.furn.giggle(X,o,C);X.restore()}}
/* somebody hides in it: every now and then it shakes with laughter, in time with SN.furn.giggle. How far, in units */
function giggle(b){const u=(C*.55+b.x*.37)%1/.36;return u<1?Math.sin(u*Math.PI*9)*1.9*(1-u):0}
/* a piece that has just become clean snaps into place: a squash, a stretch, and its light goes out; one that has just been messed up shakes.
   Both only in the picture, over in a moment */
const pops={},born={};let popN=0;
const POP=.42,pop=(id,k)=>{pops[id]={t:C,k};popN++};
const S0={sx:1,sy:1,a:1};
function snap(o,s,b,v,u,bare){const e=(1-u)*(1-u),f=Math.sin(u*Math.PI*3.2+(v.k?-1.1:0))*e*(v.k?.13:.07);S0.sy=1+f;S0.sx=1-f*.55;S0.a=1;const X0=b.X+(o.w-o.d)*12*(1-S0.sx),Y0=b.Y+(o.w+o.d)*9*(1-S0.sy);
  SN.put(X,s,X0,Y0,S0);if(v.k&&!bare&&u<.7){S0.a=(1-u/.7)*.85;SN.put(X,SN.glow(o.mess?SN.furn.sprite(o,'dirty'):s,GOLD),X0,Y0,S0)}}
/* over; the golden light of this piece is not needed again soon */
function calm(o,v){delete pops[o.id];popN--;if(v.k&&o.mess)SN.spr.free('g/'+SN.furn.sprite(o,'dirty').key+'/w'+GOLD)}
/* all who walk about: the nanny, the family, the dog, whoever is at the door, whoever has broken loose. Who flies is over everything */
/* Whoever only stands, sits, eats or lies there is painted twenty times a second into a small picture of his own, everybody at another moment, and that
   is laid down in the frames between: people are the dearest thing in a frame. REST: his poses, BOX: how far he reaches from his feet, units */
const REST=/^(idle|sit|eat|lie|sleep)$/,BOX=[44,100,88,120],calms=new Map();let K0=0;
function rests(S,p){return S.phase==='play'&&p!==S.n&&V.K===K0&&!p.mv&&!p.hop&&!p.hold&&!p.dust&&REST.test(p.anim)}
function restful(S,p,px,py){let s=calms.get(p);if(!s){const c=canvas(1,1);calms.set(p,s={c,x:c.getContext('2d'),t:0,late:calms.size%3*.016,K:0,anim:'',z:0,face:''})}
  const ox=Math.round(BOX[0]*V.K),oy=Math.round(BOX[1]*V.K),u=C-s.t,size=s.K!==V.K;
  if(size||s.anim!==po.anim||s.z!==po.z||s.face!==po.face||u<0||u>.045){s.x.setTransform(1,0,0,1,0,0);if(size){s.c.width=Math.ceil(BOX[2]*V.K);s.c.height=Math.ceil(BOX[3]*V.K)}else s.x.clearRect(0,0,s.c.width,s.c.height);
    s.x.setTransform(V.K,0,0,V.K,ox,oy);body(s.x,S,p,0,0);s.t=size?C-s.late:C;s.K=V.K;s.anim=po.anim;s.z=po.z;s.face=po.face}
  X.setTransform(1,0,0,1,0,0);X.drawImage(s.c,Math.round(px*V.K+V.OX)-ox,Math.round(py*V.K+V.OY)-oy);units()}
function body(x,S,p,X,Y){const dog=SN.pets[p.k]||SN.pets[p.who];if(dog)dog(x,X,Y,po);else SN.people.draw(x,p===S.n?'dasha':p.who,X,Y,po)}
const forget=()=>{for(const s of calms.values())done(s.c);calms.clear()};
const po={a:0,anim:'idle',ph:0,p:0,hold:null,tool:null,z:0,face:null,clock:0,spray:null,v:0},line=[];
function drawPerson(S,p){const x=p.x,y=p.y,px=(x-y)*24,py=(x+y)*12,z=p.seat?p.seat.z:p.z||0;if(px<VL-40||px>VR+40||py<VT-20||py-z-100>VB)return;
  const nanny=p===S.n,j=nanny&&p.job;po.a=p.a;po.anim=p.anim;po.ph=p.ph;po.p=j?Math.min(1,j.t/j.sec):0;po.hold=p.hold||null;po.tool=j?j.tool:null;po.z=z;po.clock=C+(nanny?0:p.who.charCodeAt(0)*.37);po.spray=S.lv.mood==='rain'?'#9FE0F8':null;po.v=p.v;if(j&&j.far)SN.people.net=j.far;
  po.face=nanny?S.order<.33?'worried':'smile':p.dust?'cheeky':p.anim==='sorry'||p.anim==='tantrum'?'sad':'smile';
  if(rests(S,p))restful(S,p,px,py);else body(X,S,p,px,py);
  if(flies(p))return;
  /* what stands in front of him is drawn once more inside his rectangle, on whole device px and without its glow */
  const l=px-28,t=py-z-88,r=px+28,b=py+16;let clip=false;
  for(const q of order){if(q.l>r||q.r<l||q.t>b||q.b<t||!covers(q,x,y))continue;
    if(!clip){clip=true;X.save();X.setTransform(1,0,0,1,0,0);X.beginPath();const L=Math.round(l*V.K+V.OX),T=Math.round(t*V.K+V.OY);X.rect(L,T,Math.round(56*V.K),Math.round((104+z)*V.K));X.clip();units()}
    drawBox(S,q,true)}
  if(clip)X.restore()}

/* what swims is painted lower: the same picture, one and a half cells nearer */
const FL={},lay=(x,i,q,clock)=>{if(i.afloat){FL.id=i.id;FL.k=i.k;FL.v=i.v;FL.x=i.x+DEEP/24;FL.y=i.y+DEEP/24;SN.items.mess(x,FL,q,clock)}else SN.items.mess(x,i,q,clock)};
/* What only the houses 5 to 8 paint (js/more/stage.js), told in games that have their rules: floor(x,S,clock) on the floor, units; people(S,line,n) -> n: who else
   is about; air(x,S,clock) over the house, under the signs, units; signs(x,S,clock) in css px. lean(S) -> [X,Y]: how far the picture leans, units */
const extra=[],NIL=[],lean=[0,0];let more=NIL;
function frame(x,S,clock){more=S&&S.late?extra:NIL;const OX=V.OX,OY=V.OY;lean[0]=lean[1]=0;if(!SN.calm)for(const m of more)if(m.lean)m.lean(S,lean);
  if(lean[0]||lean[1]){/* never past the edge of the world picture */const cw=V.vw*V.dpr,ch=V.ch*V.dpr;V.OX=Math.round(clamp(OX+lean[0]*V.K,cw-W1*V.K,-W0*V.K));V.OY=Math.round(clamp(OY+lean[1]*V.K,Math.min(OY,ch-T1*V.K),-T0*V.K))}
  try{picture(x,S,clock)}finally{V.OX=OX;V.OY=OY}}
function picture(x,S,clock){X=x;C=clock;V.on=true;R.S=S;const cw=Math.round(V.vw*V.dpr),ch=Math.round(V.ch*V.dpr),w=world.c?world:mini;pulse=SN.calm?1:.91+.09*Math.sin(clock*TAU/1.6);
  VL=-V.OX/V.K;VT=-V.OY/V.K;VR=VL+cw/V.K;VB=VT+ch/V.K;x.globalAlpha=1;x.globalCompositeOperation='source-over';x.imageSmoothingEnabled=true;
  /* 1 the world */
  x.setTransform(1,0,0,1,0,0);const dx=Math.round(W0*V.K+V.OX),dy=Math.round(T0*V.K+V.OY);
  {const s=w.q/V.K,one=Math.abs(s-1)<.002,m=one?1:s;x.drawImage(w.c,-dx*m,-dy*m,Math.min(cw*m,w.c.width+dx*m),Math.min(ch*m,w.c.height+dy*m),0,0,Math.min(cw,w.c.width/m+dx),Math.min(ch,w.c.height/m+dy))}
  if(dy+w.c.height*V.K/w.q<ch-1){x.fillStyle='#7FBF4E';x.fillRect(0,dy+w.c.height*V.K/w.q|0,cw,ch)}   // never: a picture without a hole all the same
  units();if(S&&SN.shell.live&&!R.low)SN.shell.live(x,S,clock);if(S&&SN.shell.ways)SN.shell.ways(x,S,clock);
  if(S){/* 2 the floor */
    for(const i of S.items){const a=(i.x-i.y)*24,b=(i.x+i.y)*12+(i.afloat?DEEP:0);if(!(a>VL-30&&a<VR+30&&b>VT-30&&b<VB+30)||hid(S,'item',i.id))continue;const off=barred(S,'item',i.id);if(off)x.globalAlpha=.55;lay(x,i,queued(S,'item',i.id)||i.next===1,clock);if(off)x.globalAlpha=1}
    for(const m of more)if(m.floor)m.floor(x,S,clock);if(S.bucket)SN.items.bucket(x,(S.bucket.x-S.bucket.y)*24,(S.bucket.x+S.bucket.y)*12,clock);
    const n=S.n,a=(n.x-n.y)*24,b=(n.x+n.y)*12,g=SN.calm?0:Math.sin(clock*3)*.8;x.beginPath();x.ellipse(a,b,15+g,7+g*.5,0,0,TAU);x.fillStyle='rgba(255,255,255,.22)';x.fill();x.strokeStyle='rgba(25,167,190,.85)';x.lineWidth=5.4;x.stroke();x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=2.6;x.stroke()}
  /* 3 furniture and kerbs */
  for(const b of order)if(b.r>VL-14&&b.l<VR+14&&b.b>VT-14&&b.t<VB+14)drawBox(S,b);
  if(S){/* 4 people, back to front */
    let n=0;line[n++]=S.n;for(const p of S.ppl)if(!p.hid)line[n++]=p;for(const p of S.pets||NONE)if(!p.out)line[n++]=p;if(S.visitor)line[n++]=S.visitor;if(S.robot)line[n++]=S.robot;for(const p of S.runs||NONE)if(!flies(p))line[n++]=p;for(const p of S.tail||NONE)line[n++]=p;for(const m of more)if(m.people)n=m.people(S,line,n);line.length=n;for(let i=1;i<n;i++){const p=line[i],v=p.x+p.y;let j=i-1;while(j>=0&&line[j].x+line[j].y>v){line[j+1]=line[j];j--}line[j+1]=p}
    for(let i=0;i<n;i++)drawPerson(S,line[i]);for(const p of S.runs||NONE)if(flies(p))drawPerson(S,p);
    /* 5 clouds and sparks */
    for(const p of S.ppl)if(p.dust)SN.items.dust(x,(p.x-p.y)*24,(p.x+p.y)*12-tall(p.who)*.45,p.dust.t/p.dust.sec,clock);
    if(S.fight)SN.items.dust(x,(S.fight.x-S.fight.y)*24,(S.fight.x+S.fight.y)*12-24,S.fight.t/S.fight.sec,clock)}
  SN.fx.draw(x);if(S)light(x,S,cw,ch);units();for(const m of more)if(m.air)m.air(x,S,clock);
  /* 6 signs */
  x.setTransform(V.dpr,0,0,V.dpr,0,0);if(S&&!R.bare)signs(x,S,clock);SN.fx.words(x);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;V.on=false;K0=V.K}

/* ================= light and weather: DESIGN 7.21 =================
   one colour over the whole picture, under the signs */
const LIGHT={rain:'#C9D6E6',eve:'#FFD9BC'};
/* in the evening the lamps burn: over which kinds of furniture, how high (units), how wide */
const LAMPS={sidetable:[40,1.1],nightstand:[34,.9],vanity:[40,1],table:[50,1.15],console:[40,.8],planter:[16,.6],lampstand:[42,.95]};
const lamp=()=>SN.spr('lamp',150,150,75,75,x=>{const g=x.createRadialGradient(0,0,2,0,0,74);g.addColorStop(0,'rgba(255,196,96,.62)');g.addColorStop(.28,'rgba(255,170,80,.30)');g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.fillRect(-75,-75,150,150)},1);
function lamps(x){x.globalCompositeOperation='lighter';for(const o of H.f){const l=LAMPS[o.kind];if(l)SN.put(x,lamp(),(o.x+o.w/2-o.y-o.d/2)*24,(o.x+o.w/2+o.y+o.d/2)*12-l[0],{sx:l[1],sy:l[1]*.8})}x.globalCompositeOperation='source-over'}
/* A house may have hours of its own (SN.shell.light): then all the light there is goes into a small picture, and that is laid over the whole. What
   has to be found shines by itself: each outline throws its own colour, what lies on the floor and who lives here is lit, and Karina most of all.
   tone(S,d) -> the colour of the house, or null: broad day. paint(L,S,clock,d,spot); rim(L,S,d): what the outlines do not light, the snow outside; then bloom(x,S,clock,d,spot): lamps and flames over the picture.
   d: how dark it is because of the fuse, 0..1. spot(x,X,Y,r,col,a): a round soft light, units */
const LM=4,small={c:null,x:null,S:null,t:0,key:0};
const spot=(x,X,Y,r,col,a)=>{if(X+r<VL||X-r>VR||Y+r<VT||Y-r>VB)return;L0.a=a;L0.sx=L0.sy=r/32;SN.put(x,SN.spr('lit/'+col,64,64,32,32,y=>{const g=y.createRadialGradient(0,0,0,0,0,32),c=SN.iso.al;g.addColorStop(0,col);g.addColorStop(.35,c(col,.62));g.addColorStop(.7,c(col,.18));g.addColorStop(1,c(col,0));y.fillStyle=g;y.fillRect(-32,-32,64,64)},1),X,Y,L0)},L0={a:1,sx:1,sy:1};
let out=null;                                            // since when the fuse is out, or in again
/* it blinks once before it goes; in steps of a twentieth */
function dark(S){const u=out&&!SN.calm?C-out.t:9;if(u<0||u>.6)return S.dark?1:0;return Math.round(20*(S.dark?u<.1?.8:u<.28?.15:.15+(u-.28)*2.65:Math.max(0,1-u*3.3)))/20}
function hours(x,S,cw,ch,own){const d=dark(S),tone=own.tone(S,d);if(!tone)return;const w=Math.ceil(cw/LM)+1,h=Math.ceil(ch/LM)+1;
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';
  if(R.low){x.fillStyle=SN.iso.lt(tone,.3);x.fillRect(0,0,cw,ch)}
  else{if(!small.c){small.c=canvas(w,h);small.x=small.c.getContext('2d',{alpha:false})}if(small.c.width!==w||small.c.height!==h){small.c.width=w;small.c.height=h;small.S=null}
    /* twenty times a second is enough for light, unless the camera moves or the fuse blinks */
    const key=V.OX*7+V.OY*13+V.K+d*1e5;if(small.S!==S||small.key!==key||C<small.t||C-small.t>.045){small.S=S;small.key=key;small.t=C;
      const L=small.x,e=own.shine(S,d);V.on=false;L.setTransform(V.K/LM,0,0,V.K/LM,V.OX/LM,V.OY/LM);L.globalCompositeOperation='source-over';L.globalAlpha=1;own.paint(L,S,C,d,spot);L.globalCompositeOperation='lighter';shine(L,S,e);own.rim(L,S,d);L.globalCompositeOperation='lighter';people(L,S,e);V.on=true}
    /* on a phone its points are a third of a millimetre wide: laid over as they are, which costs a third of making them smooth */
    x.imageSmoothingEnabled=V.dpr<2.5;x.drawImage(small.c,0,0,w*LM,h*LM);x.imageSmoothingEnabled=true}
  x.globalCompositeOperation='lighter';units();if(!R.low)own.bloom(x,S,C,d,spot);x.globalCompositeOperation='source-over'}
/* e: how much what matters stands out. The outlines, then whoever is about */
function shine(L,S,e){L.globalAlpha=e;for(const i of S.items){const a=(i.x-i.y)*24,b=(i.x+i.y)*12;if(a>VL-30&&a<VR+30&&b>VT-30&&b<VB+30)SN.items.mess(L,i,false,0)}
  for(const b of order){const o=b.o,f=o&&!o.open&&S.f[o.id];if(!f)continue;const col=queued(S,'f',o.id)?GOLD:f.dirty?R.red:f.next?NEXT:null;if(col&&b.r>VL&&b.l<VR&&b.b>VT&&b.t<VB)SN.put(L,SN.glow(SN.furn.sprite(o,SN.furn.variant(o,f)),col),b.X,b.Y)}
  L.globalAlpha=1}
function people(L,S,e){const man=(p,r,a)=>spot(L,(p.x-p.y)*24,(p.x+p.y)*12-26-(p.seat?p.seat.z-22:0),r,'#FFE9CC',a*e);
  man(S.n,120,1);for(const p of S.ppl)if(!p.hid)man(p,p.dust?70:52,p.dust||p.ask?.8:.5);for(const p of S.pets||NONE)if(!p.out)man(p,44,.5);if(S.visitor)man(S.visitor,52,.6);if(S.fight)man(S.fight,74,.8);
  for(const o of H.f)if(S.f[o.id].ask)spot(L,(o.x+o.w/2-o.y-o.d/2)*24,(o.x+o.w/2+o.y+o.d/2)*12-(o.h+(o.z||0))/2,70,'#FFE9CC',.8*e)}
function light(x,S,cw,ch){if(SN.shell.light)return hours(x,S,cw,ch,SN.shell.light);const c=LIGHT[S.lv.mood];if(!c)return;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';x.fillStyle=c;x.fillRect(0,0,cw,ch);x.globalCompositeOperation='source-over';units();if(S.lv.mood==='eve')lamps(x);else if(!R.low&&!SN.calm)rain(x)}
/* strokes that fall round the house, and small rings where they land; never over the rooms: the house is a six-cornered shape, back walls included */
const indoors=(X,Y)=>X>-508&&X<676&&Y>Math.abs(X)/2-112&&Y<(X<168?X/2+508:676-X/2);
const LUCK=Float32Array.from({length:997},(_,i)=>{const v=Math.sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v)});
function rain(x){x.beginPath();for(let i=0;i<900;i++){const h=LUCK[i],Y=T0+(h*WH+C*(365+130*h))%WH,a=W0+LUCK[(i*7+3)%997]*WW-(Y-T0)*.12;if(a<VL||a>VR||Y<VT||Y>VB||indoors(a,Y))continue;x.moveTo(a+2.2,Y-18);x.lineTo(a,Y)}x.strokeStyle='rgba(244,250,255,.72)';x.lineWidth=1.2;x.stroke();
  x.beginPath();for(let i=0;i<260;i++){const t=C*1.6+LUCK[i],n=Math.floor(t),u=t-n;if(u>.5)continue;const a=W0+LUCK[(i*3+n*7)%997]*WW,Y=T0+LUCK[(i*5+n*11+400)%997]*WH;if(a<VL||a>VR||Y<VT||Y>VB||indoors(a,Y))continue;const r=1.5+u*9;x.moveTo(a+r,Y);x.ellipse(a,Y,r,r*.5,0,0,TAU)}x.strokeStyle='rgba(240,248,255,.5)';x.lineWidth=.9;x.stroke()}

/* ================= signs, in css px ================= */
const badges=[],JUST=34;let nb=0;                   // JUST: css px outside of the picture that count as inside: no arrow, half of the thing is seen
/* pictures of the signs: what a baby needs, what is ready, and for the arrow at the edge the next step of a wish */
const NEED={bottle:'bottle',nappy:'nappy',cuddle:'heart'},READY={washer:'shirt',dryer:'shirt',stove:'plate',warmer:'bottle',coffee:'coffee',table:'plate',dresser:'shirt',dishw:'plate',crib:'bottle',kettle:'tea',juicer:'juice'},STEP={wood:'log',hearth:'log',sack:'bowl',bowl:'bowl',decobox:'bauble',tree:'bauble',rail:'dress',iron:'dress',juicer:'juice',ward:'case',racka:'sun',rackb:'anchor',rackc:'leaf',mdesk:'letter',cab:'cabbage',pen:'goat',ramp:'duck',anchor:'chest',lamp1:'lamp',lamp2:'lamp',lamp3:'lamp',lamp4:'lamp',lamp5:'lamp'},LIES={parcel:'parcel',letter:'letter',duck:'duck'},VIOLET='#7A4FD0',TURQ='#19A7BE',GREY='#8C86A0';
/* where the menu pill ends, right and below, css px from the corner of the safe area (its size is in style.css) */
const TABX=100,TABY=46,tabs=()=>SN.hud&&SN.hud.strips||TABX;                // with a strip of orders beside it, it is wider
/* a sign of a thing that is in the picture, or as good as in it, is in the picture too: not under the menu pill, not behind the camera of the phone */
const near=(X,Y,m)=>X>-m&&X<V.vw+m&&Y>-m&&Y<V.play+m,upper=(X,h)=>V.top+h+(X-V.left<tabs()+24?TABY:2);
function badge(type,id,p,icon,ring,col){const b=badges[nb]||(badges[nb]={ref:{type:'',id:''},X:0,Y:0,icon:'',o:{ring:-1,col:'',hop:-1}});nb++;b.ref.type=type;b.ref.id=id;let X=cssX(p[0]),Y=cssY(p[1])-22;if(near(X,Y+22,JUST)){X=clamp(X,V.left+24,V.vw-V.right-24);Y=clamp(Y,upper(X,26),V.play-26)}b.X=X;b.Y=Y;b.o.hop=-1;b.icon=icon;b.o.ring=ring;b.o.col=col}
const RF={type:'f',id:''},RW={type:'who',id:''},RI={type:'item',id:''};
/* ask: a violet sign with this icon, ring: how much of the patience is gone, -1 without. render.js knows no kinds of calls */
function gather(S){nb=0;
  for(const b of S.babies)if(b.need){RW.id=b.id;badge('who',b.id,at(S,RW,A),NEED[b.need.kind]||'heart',b.need.t/b.need.sec,VIOLET)}
  for(const p of S.ppl){RW.id=p.who;if(p.dust)badge('who',p.who,at(S,RW,A),p.dust.song?'note':'dust',p.dust.t/p.dust.sec,p.dust.song?VIOLET:GREY);else if(p.ask)badge('who',p.who,at(S,RW,A),p.ask,p.ring,VIOLET)}
  for(const p of S.runs)if(p.ask){RW.id=p.who;badge('who',p.who,at(S,RW,A),p.ask,p.ring,VIOLET)}
  if(S.fight){A[0]=(S.fight.x-S.fight.y)*24;A[1]=(S.fight.x+S.fight.y)*12-56;badge('who',S.fight.who,A,'quarrel',S.fight.t/S.fight.sec,VIOLET)}
  for(const i of S.items)if(i.ask){RI.id=i.id;badge('item',i.id,at(S,RI,A),i.ask,-1,VIOLET)}
  for(const o of H.f){const f=S.f[o.id],s=f.state;if(!s&&!f.ask)continue;RF.id=o.id;
    if(f.ask)badge('f',o.id,at(S,RF,A),f.ask,f.ring,VIOLET);else if(s==='ready'||s==='dishes'||s==='full'&&READY[o.id])badge('f',o.id,at(S,RF,A),READY[o.id]||'clock',-1,TURQ);else if((s==='run'||s==='cook'||s==='warm')&&f.sec)badge('f',o.id,at(S,RF,A),'clock',f.t/f.sec,TURQ)}}
/* the badge that stands over a thing already, or null: one sign, not two */
const signOf=(type,id)=>{if(type==='f')for(const b in cribs)if(cribs[b]===id){type='who';id=b}for(let i=0;i<nb;i++){const b=badges[i];if(b.ref.type===type&&b.ref.id===id)return b}return null};
const seenAt=(X,Y,m)=>X>-m&&X<V.vw+m&&Y>-m&&Y<V.play+m;
function signs(x,S,clock){
  if(S.phase==='play'){gather(S);for(const m of more)if(m.signs)m.signs(x,S,clock);
    for(const o of H.f)if(S.f[o.id].next&&!barred(S,'f',o.id))beckon(x,S,'f',o.id,clock);for(const i of S.items)if(i.next===1)beckon(x,S,'item',i.id,clock);
    if(R.mark)beckon(x,S,R.mark.type,R.mark.id,clock);
    for(let i=0;i<nb;i++){const b=badges[i];if(seenAt(b.X,b.Y,24))SN.items.badge(x,b.X,b.Y,b.icon,b.o)}
    /* the job: a ring that fills over her head */
    const j=S.n.job;if(j){const X=cssX((S.n.x-S.n.y)*24),Y=cssY((S.n.x+S.n.y)*12-SN.people.H.dasha-6)-11;x.beginPath();x.arc(X,Y+1,12,0,TAU);x.fillStyle='rgba(30,14,44,.32)';x.fill();x.beginPath();x.arc(X,Y,11,0,TAU);x.fillStyle='#FFFFFF';x.fill();x.beginPath();x.arc(X,Y,8.6,0,TAU);x.fillStyle='#D8E8DC';x.fill();x.beginPath();x.moveTo(X,Y);x.arc(X,Y,8.6,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,j.t/j.sec));x.closePath();x.fillStyle='#2FB457';x.fill()}
    /* numbers: on the corner of a badge, if there is one; a new one jumps in */
    for(let i=0,m=0;i<S.q.length;i++){const r=S.q[i],p=at(S,r,A);if(!p||r.type==='cell')continue;m++;const b=signOf(r.type,r.id),X=b?b.X+14:cssX(p[0]),Y=b?b.Y-13:cssY(p[1])-6;if(!seenAt(X,Y,12))continue;
      const u=(clock-(born[r.type+r.id]||-9))/.24;SN.items.tick(x,X,b?Y:Math.max(Y,upper(X,14)),m,u>=0&&u<1&&!SN.calm?1.9-.9*SN.ease.back(u):1)}
    arrows(S);for(let i=0;i<na;i++){const a=arrow[i];SN.items.arrow(x,a.X,a.Y,a.ang,a.icon,a.col,a.n,a.s)}}}
/* "this one next": the badge hops in gold, or, where there is none, the yellow arrow bounces */
function beckon(x,S,type,id,clock){if(queued(S,type,id))return;const b=signOf(type,id);if(b){b.o.hop=clock;return}RB.type=type;RB.id=id;const p=at(S,RB,A);if(!p)return;const X=cssX(p[0]),Y=cssY(p[1])-4;SN.items.next(x,X,near(X,Y,JUST)?Math.max(Y,upper(X,44)):Y,clock)}
const RB={type:'',id:''};

/* ---------- arrows at the edge ---------- */
const arrow=[0,1,2,3].map(()=>({X:0,Y:0,ang:0,icon:'',col:'',n:0,s:1,gx:0,gy:0})),side=[0,1,2,3].map(()=>({c:9,d:0,n:0,X:0,Y:0,icon:'',gx:0,gy:0}));let na=0;
/* small ones, so that they hide little; what is only just outside gets none. Whatever calls is measured where its sign stands: where the sign ends the
   arrow begins, never neither. 0 left, 1 right, 2 up, 3 down; -1 on screen */
function off(X,Y){const l=-X,r=X-V.vw,u=-Y,d=Y-V.play,m=Math.max(l,r,u,d);return m<=JUST?-1:m===l?0:m===r?1:m===u?2:3}
function far(gx,gy,z,c,icon){const X=cssX((gx-gy)*24),Y=cssY((gx+gy)*12-z),s=off(X,Y);if(s<0)return;const q=side[s],d=Math.hypot(X-V.ox,Y-V.oy);if(c===2)q.n++;if(c<q.c||c===q.c&&d<q.d){q.c=c;q.d=d;q.X=X;q.Y=Y;q.icon=icon;q.gx=gx;q.gy=gy}}
const c0=col=>col==='#E02A32'?.72:.84;                      // people and next steps before mere rubbish
function put(X,Y,icon,col,n,gx,gy){if(na>3)return;const a=arrow[na],m=21,t=m+V.top,l=m+V.left,r=V.vw-m-V.right,cx=V.ox,cy=V.oy,dx=X-cx,dy=Y-cy,k=Math.min(dx?(dx>0?r-cx:cx-l)/Math.abs(dx):1e9,dy?(dy>0?V.play-m-cy:cy-t)/Math.abs(dy):1e9);
  a.X=cx+dx*k;a.Y=cy+dy*k;
  if(a.X<l+tabs()&&a.Y<t+TABY)a.Y=t+TABY;                // the menu pill
  if(a.X>r-103&&a.Y>V.play-60)a.Y=V.play-60;             // the gauge
  if(a.X<l+55&&a.Y>V.play-76)a.Y=V.play-76;              // the broom
  for(let i=0;i<na;i++)if(Math.hypot(arrow[i].X-a.X,arrow[i].Y-a.Y)<37){if(a.X<l+4||a.X>r-4)a.Y+=a.Y<cy?38:-38;else a.X+=a.X<cx?38:-38}
  a.ang=Math.atan2(Y-a.Y,X-a.X);a.icon=icon;a.col=col;a.n=n;a.s=icon==='nanny'?.88:c0(col);a.gx=gx;a.gy=gy;na++}
function arrows(S){na=0;for(const q of side){q.c=9;q.n=0}const n=S.n;
  let X=cssX((n.x-n.y)*24),Y=cssY((n.x+n.y)*12-35);if(off(X,Y)>=0)put(X,Y,'nanny',TURQ,0,n.x,n.y);
  for(const b of S.babies)if(b.need){const o=H.byId[b.crib];far(o.x+o.w/2,o.y+o.d/2,40,0,NEED[b.need.kind]||'heart')}
  for(const p of S.ppl)if(p.dust)far(p.x,p.y,above(p.who,p),p.dust.song?0:1,p.dust.song?'note':'dust');else if(p.ask)far(p.x,p.y,above(p.who,p),0,p.ask);for(const p of S.runs)if(p.ask)far(p.x,p.y,above(p.who,p),0,p.ask);if(S.fight)far(S.fight.x,S.fight.y,56,0,'quarrel');
  for(const i of S.items){if(hid(S,'item',i.id)||barred(S,'item',i.id))continue;if(i.ask)far(i.x,i.y,9,0,i.ask);else if(i.next===1)far(i.x,i.y,9,1.5,'parcel');else far(i.x,i.y,i.afloat?-DEEP:0,2,LIES[i.k]||'mess')}
  for(const o of H.f){const f=S.f[o.id],z=(o.kind==='door'?DOOR:o.h)+4;if(barred(S,'f',o.id)&&!(f.ring>=0))continue;if(f.dirty&&!hid(S,'f',o.id))far(o.x+o.w/2,o.y+o.d/2,o.h/2,2,'mess');if(f.ask&&(f.ring>=0||S.leaks[o.id]||f.giggle))far(o.x+o.w/2,o.y+o.d/2,z,0,f.ask);else if(f.ask||!f.dirty&&(f.next||f.state==='ready'))far(o.x+o.w/2,o.y+o.d/2,z,1.5,f.ask||READY[o.id]||STEP[o.id]||'broom')}
  for(let c=0;c<=2;c+=.5)for(const q of side)if(q.c===c)put(q.X,q.Y,q.icon,c===0?VIOLET:c===1?GREY:c===2?'#E02A32':'#D99A00',c===2?q.n:0,q.gx,q.gy)}
/* the cell an arrow under the finger leads to */
const arrowAt=(X,Y)=>{for(let i=0;i<na;i++)if(Math.hypot(arrow[i].X-X,arrow[i].Y-Y)<21)return[arrow[i].gx,arrow[i].gy];return null};

/* ================= what was meant: DESIGN 3.3 ================= */
const hex=b=>SN.iso.face.sil(b.x,b.y,b.z,b.w,b.d,b.h-b.z).map(p=>[cssX(p[0]),cssY(p[1])]);
const inCrib=id=>{for(const b in cribs)if(cribs[b]===id)return b;return null};
/* distance to a convex outline, 0 inside. A window is flat: two of its corners fall together */
function gap(pts,X,Y){let d=1e9,s=0,n=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ex=b[0]-a[0],ey=b[1]-a[1],px=X-a[0],py=Y-a[1],l=ex*ex+ey*ey;if(l<1e-6)continue;n++;const u=clamp((px*ex+py*ey)/l,0,1);d=Math.min(d,Math.hypot(px-u*ex,py-u*ey));if(ex*py-ey*px>0)s++}return s===0||s===n?0:d}
/* signs, people in the dust and floor messes compete by distance: a badge counts 10 px nearer than it is, a person 8. A piece of furniture right
   under the finger beats a floor mess that is more than 13 px away, and a badge of which only the air is touched */
function pick(S,X,Y){const all=SN.sim.useful(S).concat(S.q),has=(t,i)=>all.some(r=>r.type===t&&r.id===i),give=r=>({type:r.type,id:r.id});let best=null,bd=1e9,air=null;
  const near=(r,d,max,less)=>{if(d<=max&&d-less<bd){bd=d-less;best=r}},dist=(r,mid)=>{const p=at(S,r,B2,mid);return p?Math.hypot(cssX(p[0])-X,cssY(p[1])-Y):1e9};
  gather(S);for(let i=0;i<nb;i++){const b=badges[i];if(has(b.ref.type,b.ref.id)){const d=Math.hypot(b.X-X,b.Y-Y),was=best;near(b.ref,d,24,10);if(best!==was)air=d>17?best:null}}
  for(const r of all)if(r.type==='cell')continue;else if(r.type==='who')near(r,dist(r,1),26,8);else if(r.type==='item')near(r,dist(r,1),24,0);
  /* whoever waits at the door means the door: the dog, the visitor */
  for(const c of S.calls)if(c.ref.id==='door'){const who=c.kind==='dog'?S.pets[0].who:S.visitor&&S.visitor.who;if(who)near(c.ref,dist({type:'who',id:who},1),26,8)}
  if(best&&best!==air&&(best.type!=='item'||bd<=13))return give(best);
  /* under the finger, the front one first; else the nearest outline within 8 px */
  let f=null,fd=8.01;for(let i=order.length-1;i>=0;i--){const b=order[i];if(!b.o)continue;const w=inCrib(b.o.id),r=w&&has('who',w)?{type:'who',id:w}:has('f',b.o.id)?{type:'f',id:b.o.id}:null;if(!r)continue;const d=gap(hex(b),X,Y);if(d<fd){fd=d;f=r}if(!d)break}
  if(f&&(!best||fd===0))return f;if(best)return give(best);
  for(const r of all){if(r.type==='cell')continue;const b=r.type==='item'?null:boxOf[r.type==='f'?r.id:cribs[r.id]];near(r,b?Math.min(gap(hex(b),X,Y),dist(r,1)):dist(r,1),28,0)}
  if(best)return give(best);
  /* in the fog: a tap on the bare floor means "go there" */
  if(S.veil){const g=SN.G((X-V.ox)/V.k+V.x,(Y-V.oy)/V.k+V.y),a=Math.floor(g[0]),b=Math.floor(g[1]);if(SN.nav.free(a,b))return{type:'cell',id:a+','+b}}
  return null}

const R=SN.render={fit,settle:set,center,pan,fling,zoom,free,camera,prepare,level,frame,pick,arrow:arrowAt,
  /* top middle of a thing in units, for words and sparks: [X,Y] or null */
  at:(S,ref)=>at(S,ref),inside,covers,
  /* for js/more/stage.js */add(m){extra.push(m)},box:(S,id,bare)=>drawBox(S,boxOf[id],bare),lay,cssX,cssY,unseen:hid,barred,units,
  /* the world picture shows another stage than the one that is wanted: prepare() has to paint */
  get stale(){return!!world.c&&world.stage!==SN.shell.stage},get order(){return order},
  /* the ref over which the yellow arrow bounces (hints) */
  mark:null,
  /* the state drawn last; bare: no signs; card: a still picture for a card, people are painted with care; low: 1 no live details, 2 the next level gets coarser pictures (slow phone);
     coarse: it has got them. Only main.js begin() sets it: asked for in mid-play, new pictures would stop the game */
  S:null,bare:false,card:false,low:0,coarse:false,
  /* no picture of this house yet: there is nothing to draw */
  get blank(){return!world.c&&!mini.c},
  /* the pictures are being painted */
  get busy(){return!!busy},
  get red(){return SN.save.d.glow==='blue'?'#1450FF':'#F0141E'},
  bytes:()=>(small.c?small.c.width*small.c.height*4:0)+(world.c?world.c.width*world.c.height*4:0)+(mini.c?mini.c.width*mini.c.height*4:0)+R.resting()+SN.spr.bytes()+SN.people.pictures(),
  /* of these: the small pictures of whoever rests */
  resting:()=>[...calms.values()].reduce((n,s)=>n+s.c.width*s.c.height*4,0)};
/* what the picture itself remembers for a moment */
const mine=d=>d&&d.S===R.S;
SN.on('begin',()=>{for(const k in pops)delete pops[k];for(const k in born)delete born[k];popN=0;C=0;out=null;forget()});
SN.on('call',d=>{if(mine(d)&&d.kind==='fuse'&&d.state!=='late')out={t:C}});
SN.on('queue',d=>{if(mine(d))born[d.ref.type+d.ref.id]=C});
SN.on('done',d=>{if(mine(d)&&d.ref&&d.ref.type==='f'&&!pops[d.ref.id]&&(d.pts||d.group))pop(d.ref.id,1)});
SN.on('settle',d=>{if(mine(d)&&d.ref&&d.ref.type==='f'&&!pops[d.ref.id])pop(d.ref.id,0)});
})(globalThis.SN=globalThis.SN||{});
