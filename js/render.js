/* The frame: sky, base picture, live details, things sorted by their feet, front picture, light,
   and on top, never lit: rings, bubbles, queue marks, sparkles (DESIGN 10.3).

   SN.render.frame(x,S,clock)      x is already scaled to units
   SN.render.prepare(P,{slice:true},done)  paint the pictures of a place ahead of time; with slice:true
                                   in pieces, one per timer tick, so that a scene can go on playing
   SN.render.drop()                when leaving a place
   SN.render.edges 4               how many people, the player's included, get an edge of light; 1 is the cheapest
   SN.render.low 0|1|2             set by itself on a slow phone: 1 = fewer live details (event 'slow' {level}).
                                   Never while somebody plays: only behind a day card or the pause card. Nothing else about
                                   the picture may change in play either, or it flickers (tests/flicker.py steady)

   What a painting may have besides ARCHITECTURE 3:
     parts:[fn(x,opt),...]         base in pieces, for prepare(); base() must do the same as all of them in order
     props:[{id,x,y,z?,w,h,ax,ay,paint(x,opt),when?(S),fade?(S)->0..1}]  scenery that people can walk behind; sorted by y or z
     warm:true                     the base is painted twice, the second time with opt.variant 'warm', and every room
                                   (also P.halls) crossfades by S.rooms[id].warm 0..1; halls and what lies outside the
                                   rooms by the mean of all rooms. Window holes must be the same in both. Things in front()
                                   that differ belong into props with fade: S=>S.rooms.living.warm (or 1- that).
                                   art.amb(room,S,L) gives a room its own ambient; the light map follows warmth by itself.
     baseTiles(cache) -> [x,y,w,h,...]  only these pixels of the base picture need copying, live() covers the rest
     item(x,S,t,clock) -> true     a mess that looks different here; tied(x,S,npc,clock): the rope round a prisoner
   Pictures reach from -125 to 745 upwards and downwards: a tall phone sees 124 units above and below the field. */
(function(SN){'use strict';
const K=SN.kit, TOP=-125, BOT=745;
let cur=null;const animal=who=>SN.animals.is(who);
const artOf=P=>{if(!P.art&&P.base){P.art=SN.places[P.base]&&SN.places[P.base].art}return P.art};
const optOf=(P,area,v)=>({variant:v||P.variant||null,rnd:SN.rng(P.base||P.id),low:SN.render.low,area});   // area {x,y,w,h}: what will be seen, the rest need not be painted
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};

/* the piece of the world that can be seen: exact in width, generous in height (Safari's bar slides) */
function area(){const V=SN.view,l=Math.max(-40,Math.floor(-V.ox/V.k)-2),r=Math.min(440,Math.ceil((V.vw-V.ox)/V.k)+2);return{x:l,y:TOP,w:Math.max(8,r-l),h:BOT-TOP}}
const sized=(a,q)=>{const c=canvas(a.w*q,a.h*q),x=c.getContext('2d');x.scale(q,q);x.translate(-a.x,-a.y);return[c,x]};
/* which parts of the front picture are not empty */
function tilesOf(c,q){const n=24*q,W=Math.ceil(c.width/n),H=Math.ceil(c.height/n),s=canvas(W*4,H*4),x=s.getContext('2d',{willReadFrequently:true}),out=[];
  x.drawImage(c,0,0,c.width/n*4,c.height/n*4);const d=x.getImageData(0,0,W*4,H*4).data;
  for(let j=0;j<H;j++){let from=-1;for(let i=0;i<=W;i++){let on=false;if(i<W)for(let k=0;k<16&&!on;k++)on=d[((j*4+(k>>2))*W*4+i*4+(k&3))*4+3]>0;
    if(on&&from<0)from=i;if(!on&&from>=0){out.push(Math.round(from*n),Math.round(j*n),Math.min(c.width,Math.round(i*n))-Math.round(from*n),Math.min(c.height,Math.round((j+1)*n))-Math.round(j*n));from=-1}}}
  s.width=0;return out}

/* the big pictures are painted at the exact scale of the screen: then they are copied, not resampled */
const scale=()=>Math.min(3,SN.view.k*SN.view.dpr);
function start(P){const A=artOf(P),q=scale(),a=area(),o=optOf(P,a),[bc,bx]=sized(a,q);
  const job={P,q,a,base:bc,twin:null,props:{},front:null,tiles:null,low:o.low,steps:(A.parts||[A.base]).map(f=>()=>{bx.save();f.call(A,bx,o);bx.restore()})};
  if(A.warm){const[wc,wx]=sized(a,q),w=optOf(P,a,'warm');job.twin=wc;for(const f of A.parts||[A.base])job.steps.push(()=>{wx.save();f.call(A,wx,w);wx.restore()})}
  job.steps.push(()=>{if(!A.front)return;const[fc,fx]=sized(a,q);A.front(fx,optOf(P,a));job.front=fc;job.tiles=tilesOf(fc,q)});
  return job}
const fits=(c,P)=>c&&c.P===P&&Math.abs(c.q/scale()-1)<.081&&(()=>{const a=area();return a.x>=c.a.x&&a.x+a.w<=c.a.x+c.a.w})();
const wipe=c=>{if(!c)return;c.base.width=0;if(c.twin)c.twin.width=0;for(const k in c.props)c.props[k].width=0;c.props={};if(c.front)c.front.width=0};
let job=null;
function ready(P){if(fits(cur,P))return cur;if(!fits(job,P)){wipe(job);job=start(P)}while(job.steps.length)job.steps.shift()();
  if(cur&&cur.P!==P)leave(cur.P);wipe(cur);cur=job;job=null;return cur}
function leave(P){SN.spr.free(P.id+'/');if(P.base)SN.spr.free(P.base+'/');SN.light.drop();const A=artOf(P);if(A&&A.drop)A.drop()}
function prepare(P,o={},done){relieve();if(typeof P==='string')P=SN.places[P];if(!o.slice){ready(P);done&&done();return}
  if(fits(cur,P)){done&&done();return}if(!fits(job,P)){wipe(job);job=start(P)}
  const me=job,go=()=>{if(job!==me)return done&&done();if(!fits(me,P))return prepare(P,o,done);if(me.steps.length){me.steps.shift()();setTimeout(go,12)}else{ready(P);done&&done()}};setTimeout(go,0)}

/* a cached full picture, pixel on pixel when it can be: no smoothing, no blur */
function blit(x,c,img,tiles){const V=SN.view,s=V.k*V.dpr;if(Math.abs(c.q-s)<.002&&!c.tilted){
    x.save();x.setTransform(1,0,0,1,Math.round(V.ox*V.dpr+c.a.x*s),Math.round(V.oy*V.dpr+c.a.y*s));
    if(!tiles)x.drawImage(img,0,0);else for(let i=0;i<tiles.length;i+=4)x.drawImage(img,tiles[i],tiles[i+1],tiles[i+2],tiles[i+3],tiles[i],tiles[i+1],tiles[i+2],tiles[i+3]);x.restore()}
  else x.drawImage(img,c.a.x,c.a.y,c.a.w,c.a.h)}

/* the warm twin over the cold base, room by room; what is left over goes first, at the mean */
function warmth(S){let a=0,m=0;for(const r of S.P.rooms)if(!r.out){a+=S.rooms[r.id].warm||0;m++}return m?a/m:0}
function twin(x,c,S){const P=S.P,V=SN.view,s=V.k*V.dpr,q=c.q,e=Math.abs(q-s)<.002&&!c.tilted,m=warmth(S),part=(r,w)=>{if(w<.005)return;x.globalAlpha=Math.min(1,w);
    const X=Math.max(0,Math.round((r.x-c.a.x)*q)),Y=Math.max(0,Math.round((r.y-c.a.y)*q)),W=Math.min(c.twin.width,Math.round((r.x+r.w-c.a.x)*q))-X,H=Math.min(c.twin.height,Math.round((r.y+r.h-c.a.y)*q))-Y;if(W<1||H<1)return;
    if(e){x.save();x.setTransform(1,0,0,1,Math.round(V.ox*V.dpr+c.a.x*s),Math.round(V.oy*V.dpr+c.a.y*s));x.drawImage(c.twin,X,Y,W,H,X,Y,W,H);x.restore()}else x.drawImage(c.twin,X,Y,W,H,c.a.x+X/q,c.a.y+Y/q,W/q,H/q)};
  if(m>.005){x.save();x.beginPath();x.rect(c.a.x,c.a.y,c.a.w,c.a.h);for(const r of P.rooms)if(!r.out)x.rect(r.x,r.y,r.w,r.h);x.clip('evenodd');part(c.a,m);x.restore()}
  for(const r of P.rooms)if(!r.out)part(r,S.rooms[r.id].warm||0);x.globalAlpha=1}

/* ---------- things ---------- */
const list=[], zed=[];let n=0;
function push(t,z){let i=n++;while(i>0&&zed[i-1]>z){zed[i]=zed[i-1];list[i]=list[i-1];i--}zed[i]=z;list[i]=t}
let res=0;   // pixels per unit of the canvas that is being drawn on
const iopt={},bopt={},copt={},outfit={kerchief:'dots',hat:null,moustache:null,coat:null},look=[0,0];
const tools={mop:'mop',dust:'duster',wipe:'cloth',stir:'spoon',sweep:'broom'};
/* everything cast.js wants to know about somebody, in one reused object; returns the name */
function ask(S,t,clock){const who=t.who||S.who,job=t.job,o=copt;o.k=1;o.dir=t.dir||1;o.anim=t.anim||'idle';o.ph=t.ph||0;o.clock=clock;
  o.p=job?Math.min(1,job.t/job.sec):t.p==null?0:t.p;o.face=t.face||'smile';o.look=null;
  const at=job?job.thing:t.to||(S.q[0]&&t===S.n?S.q[0]:null);if(at&&at.x!=null){const dx=at.x-t.x,dy=at.y-t.y-10,m=Math.hypot(dx,dy)||1;look[0]=dx/m;look[1]=dy/m;o.look=look}
  o.hold=t.carry||t.hold||null;o.tool=job&&tools[t.anim]||t.tool||null;o.shadow=true;o.lean=S.tilt||0;
  const f=t.outfit;outfit.kerchief=f&&f.kerchief||(SN.save&&SN.save.d&&SN.save.d.kerchief)||'dots';outfit.hat=t.hat||f&&f.hat||null;outfit.moustache=t.moustache||f&&f.moustache||null;outfit.coat=t.coat||f&&f.coat||null;o.outfit=outfit;
  o.wear=t.wear||null;o.res=res;return who}
/* a place may show somebody elsewhere: art.lift(t) -> {y,k size}|null */
const high=(S,t)=>S.P.art&&S.P.art.lift?S.P.art.lift(t):null;
let footY=0,size=1;const foot=(S,t)=>{const u=high(S,t);footY=u?u.y:t.y;return size=u?u.k:1};
const inBed=(S,t)=>SN.stations.inBed&&SN.stations.inBed(S,t);
function person(x,S,t,clock){if(inBed(S,t))return;const who=ask(S,t,clock);if(foot(S,t)<.05)return;copt.k*=size;puppet(x,who,t.x,footY,copt)}
function puppet(x,who,X,Y,o){if(animal(who))SN.animals.draw(x,who,X,Y,o);else SN.cast.draw(x,who,X,Y,o)}
/* Somebody with light on the side the light comes from, and round the one the player leads a thin cream line.
   A small sheet, half as fine as the screen, takes the silhouettes of these people, a cell each; the outline, moved aside
   and cut out of itself, leaves the lit edge. Only the one the player leads has a full picture of his own, for his line.
   All cells are painted first and read afterwards: a canvas that is painted and read in turns is copied every time. */
const LIE={sleep:1,faint:1,tantrum:1,inbed:1},BX={l:42,r:42,t:92,b:13},COLS=2;
let sheet=null,edge=null,lead=null,rim=null,CW=0,CH=0,used=0;const slot=[],PX=[],PY=[],DX=[],GO1=[],LA=[],SB=[],COL=[],CX=[],CY=[],CW1=[],CH1=[];
/* How much of its cell somebody really fills (measured over all people and poses): copying empty paper costs time in
   every frame. Whoever carries something, wears a hat, holds a tool or is an animal gets the whole cell. */
const NARROW={idle:1,sit:1,tea:1,read:1,write:1,think:1,cry:1,giggle:1,stir:1,feet:1,hips:1,shiver:1},UPRIGHT={idle:1,walk:1,run:1,tiptoe:1,talk:1,wave:1,shout:1,sit:1,tea:1,read:1,think:1,cry:1,giggle:1,stir:1,cheer:1,clap:1,point:1};
function crop(k,who,o,q){const own=!animal(who)&&!o.hold&&!o.tool&&!o.outfit.hat,s=own&&NARROW[o.anim]?36:BX.l,t=own?Math.min(BX.t,H(who)+22):BX.t,b=own&&UPRIGHT[o.anim]?10:BX.b;
  CX[k]=Math.floor((BX.l-s)*q/2)*2;CY[k]=Math.floor((BX.t-t)*q/2)*2;CW1[k]=Math.min(CW-CX[k],Math.ceil(2*s*q/2+1)*2);CH1[k]=Math.min(CH-CY[k],Math.ceil((t+b)*q/2+1)*2)}
const shade=()=>SN.spr('render/shade',44,16,22,8,x=>K.contact(x,0,0,20,6.6,.5));
/* Who gets an edge: those in the most light. But nothing about it may jump from one frame to the next: it comes and goes in a
   third of a second, whoever has one gives it up only for somebody in clearly more light, and it turns to a new lamp slowly. */
const lit=new WeakMap(),LT=[],stands=[];let seen=0;
function actors(x,S,clock){used=0;const M=x.getTransform(),q=Math.hypot(M.a,M.b),lean=Math.abs(S.tilt||0)*.03,dt=SN.clamp(clock-seen,0,.1),near=Math.min(1,dt*5);seen=clock;res=q/(1+lean);
  let most=SN.render.low>0?0:SN.render.edges-1,want=0,have=0;
  for(let i=0;i<n;i++){const t=list[i],me=t===S.n;slot[i]=-1;LT[i]=null;stands[i]=!t.paint&&(me||t.type==='npc')&&!LIE[t.anim]&&!inBed(S,t)&&foot(S,t)>.05;if(!stands[i]){const o=lit.get(t);if(o)o.w=0;continue}
    const L=SN.light.on(S,t.x,t.y);let o=lit.get(t);if(!o){o={w:-1,on:true,rank:0,a:L.a,dx:L.dx,sun:L.sun,col:''};lit.set(t,o)}
    o.a+=(L.a-o.a)*near;o.dx+=(L.dx-o.dx)*near;o.sun+=(L.sun-o.sun)*near;o.col=o.sun>.3?'#FFF6D8':L.col;if(me){o.w=1;slot[i]=used++;LT[used-1]=o;continue}
    if(!most){o.w=0;continue}o.rank=L.a+(o.w>0?.15:0);o.on=true;want++;if(o.w>0)have++}
  for(;want>most;want--){let w=null;for(let i=0;i<n;i++){const o=stands[i]&&list[i]!==S.n&&lit.get(list[i]);if(o&&o.on&&(!w||o.rank<w.rank))w=o}w.on=false}
  /* a cell is free only when the last one has gone out in it; somebody never seen before has his edge at once */
  if(most)for(let i=0;i<n;i++){if(!stands[i]||list[i]===S.n)continue;const o=lit.get(list[i]);if(o.w>0)o.w=SN.clamp(o.w+(o.on?dt:-dt)*3,0,1);else if(o.on&&have<most){have++;o.w=o.w<0?1:.01}else o.w=0;if(o.w>0){slot[i]=used;LT[used++]=o}}
  if(!used)return;const rows=Math.ceil(used/COLS),wide=q=>Math.ceil((BX.l+BX.r)*q/2)*2,tall=q=>Math.ceil((BX.t+BX.b)*q/2)*2;
  if(!sheet){sheet=canvas(1,1);edge=canvas(1,1);lead=canvas(1,1);rim=canvas(1,1)}
  /* a ship that leans is drawn a little larger: the cells are made for the most it can be, once, not anew in every frame */
  if(CW<wide(q)||CH<tall(q)||CW>wide(q)*1.1||sheet.height<rows*CH/2){const W=CW=wide(lean?res*1.03:q),h=CH=tall(lean?res*1.03:q),r=Math.max(2,rows);sheet.width=edge.width=W*COLS/2;sheet.height=edge.height=h*r/2;lead.width=rim.width=W;lead.height=rim.height=h}
  const W=CW,h=CH,g=sheet.getContext('2d'),e=edge.getContext('2d'),d=q/2;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,sheet.width,rows*h/2);
  for(let i=0;i<n;i++){const k=slot[i];if(k<0)continue;const t=list[i],cx=k%COLS*W/2,cy=(k/COLS|0)*h/2;foot(S,t);const Y=footY;PX[k]=Math.round(M.a*t.x+M.c*Y+M.e-BX.l*q);PY[k]=Math.round(M.b*t.x+M.d*Y+M.f-BX.t*q);
    const who=ask(S,t,clock);copt.k*=size;copt.shadow=false;crop(k,who,copt,q);
    if(t===S.n){const f=lead.getContext('2d'),r=rim.getContext('2d'),a=CX[k],b=CY[k],w1=CW1[k],h1=CH1[k];f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,W,h);f.setTransform(M.a,M.b,M.c,M.d,M.e-PX[k],M.f-PY[k]);puppet(f,who,t.x,Y,copt);
      r.globalCompositeOperation='copy';r.drawImage(lead,a,b,w1,h1,a,b,w1,h1);r.globalCompositeOperation='source-in';r.fillStyle='#FFF6E0';r.fillRect(a,b,w1,h1);GO1[0]=1.15*q;
      g.setTransform(1,0,0,1,0,0);g.drawImage(lead,a,b,w1,h1,cx+a/2,cy+b/2,w1/2,h1/2)}
    else{g.setTransform(M.a/2,M.b/2,M.c/2,M.d/2,(M.e-PX[k])/2+cx,(M.f-PY[k])/2+cy);puppet(g,who,t.x,Y,copt)}
    const o=LT[k];DX[k]=o.dx;LA[k]=Math.min(.95,o.a*.72)*o.w;SB[k]=o.sun;COL[k]=o.col}
  e.setTransform(1,0,0,1,0,0);e.globalCompositeOperation='source-over';e.clearRect(0,0,edge.width,rows*h/2);
  for(let i=0;i<n;i++){const k=slot[i];if(k<0)continue;const w1=CW1[k]/2,h1=CH1[k]/2,cx=(k%COLS*W+CX[k])/2,cy=((k/COLS|0)*h+CY[k])/2;e.globalCompositeOperation='source-over';e.drawImage(sheet,cx,cy,w1,h1,cx,cy,w1,h1);e.globalCompositeOperation='source-atop';e.fillStyle=COL[k];e.fillRect(cx,cy,w1,h1);
    e.globalCompositeOperation='destination-out';e.drawImage(sheet,cx,cy,w1,h1,cx-DX[k]*(1.5+SB[k]*1.3)*d,cy+(1.1+SB[k]*.5)*d,w1,h1)}}
const zoom={sx:1,sy:1};
function actor(x,S,t,k,clock){const who=t.who||S.who;foot(S,t);const y=footY;zoom.sx=zoom.sy=(animal(who)?.8:H(who)<30?.62:.92)*size;SN.put(x,shade(),t.x,y,zoom);
  if(t!==S.n){ask(S,t,clock);copt.k*=size;copt.shadow=false;puppet(x,who,t.x,y,copt);if(k<0||LA[k]<=.01)return}
  const a=CX[k],b=CY[k],W=CW1[k],h=CH1[k],X=PX[k]+a,Y=PY[k]+b;x.save();x.setTransform(1,0,0,1,0,0);if(t===S.n){for(let i=0;i<8;i++)x.drawImage(rim,a,b,W,h,X+Math.cos(i*.7854)*GO1[0],Y+Math.sin(i*.7854)*GO1[0],W,h);x.drawImage(lead,a,b,W,h,X,Y,W,h)}
  if(LA[k]>.01){x.globalAlpha=LA[k];x.drawImage(edge,(k%COLS*CW+a)/2,((k/COLS|0)*CH+b)/2,W/2,h/2,X,Y,W,h)}x.restore()}
/* standing scenery is copied pixel on pixel too */
let straight=false;
function still(x,c,t){let p=c.props[t.id];const q=c.q;if(!p){const w=canvas(Math.ceil(t.w*q),Math.ceil(t.h*q)),g=w.getContext('2d');g.scale(q,q);g.translate(t.ax,t.ay);t.paint(g);p=c.props[t.id]=w}
  const V=SN.view,ga=x.globalAlpha;if(t.fade)x.globalAlpha=ga*t.a;
  if(straight){x.save();x.setTransform(1,0,0,1,Math.round(V.ox*V.dpr+(t.x-t.ax)*q),Math.round(V.oy*V.dpr+(t.y-t.ay)*q));x.drawImage(p,0,0);x.restore()}else x.drawImage(p,t.x-t.ax,t.y-t.ay,p.width/q,p.height/q);x.globalAlpha=ga}
function thing(x,S,t,clock,P){if(t.paint){if(t.fade&&(t.a=SN.clamp(t.fade(S),0,1))<.01)return;still(x,cur,t);if(t.live)t.live(x,S,clock);return}
  switch(t.type){
    case'station':SN.stations.draw(x,S,t,clock);return;
    case'item':if(P.art.item&&P.art.item(x,S,t,clock))return;iopt.v=t.v;iopt.age=S.t-t.born;iopt.glint=t.glint||0;iopt.clock=clock;iopt.t=t;SN.items.mess(x,t.k,t.x,t.y,iopt);return;
    case'pop':SN.items.pop(x,S,t,clock);return;
    default:person(x,S,t,clock)}}

/* ---------- never lit ---------- */
const PINK='#F45F8A',SUN='#FFC936';
const badge=(i,hot)=>SN.spr('render/q'+i+(hot?'h':''),18,18,9,9,x=>{K.contact(x,0,1.4,8,7,.4);K.el(x,0,0,6.4,6.4,K.rad(x,-2,-2.6,10,[0,hot?'#FFE9A0':'#FF9FB8'],[.55,hot?SUN:PINK],[1,hot?'#E89A1E':'#C9376B']),'#FFF6E6',1.4);K.el(x,0,0,7.2,7.2,null,'#4A1F3D',.7);
  x.fillStyle=hot?'#4A1F3D':'#fff';x.font='900 '+(i>9?7.5:9)+'px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(i,0,.6)});
const aim=()=>SN.spr('render/aim',44,20,22,10,x=>{for(const[w,c,a]of[[4.4,'#FFF6E6',.35],[2.2,SUN,1]]){x.globalAlpha=a;K.el(x,0,0,17,6.6,null,c,w)}});
/* on air: a red lamp comes down from the ceiling of the room that is being filmed, and goes up again */
const onair=()=>SN.spr('render/onair',26,44,13,28,x=>{x.strokeStyle='#4A1F3D';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-28);x.lineTo(0,-6);x.stroke();K.contact(x,0,2,9,7,.3);K.rr(x,-4.4,-8.4,8.8,4,1.6,K.lin(x,-4,0,4,0,[0,'#8E96AC'],[.4,'#D7DEE6'],[1,'#6E7690']),'#4A1F3D',1.1);
  K.path(x,'M-6 -4.6H6Q8.4 6.6 0 6.8Q-8.4 6.6 -6 -4.6z',K.rad(x,-2,-1.6,10,[0,'#FFD9C4'],[.35,'#FF5A4E'],[1,'#B3122E']),'#4A1F3D',1.2);for(const a of[-3,0,3])K.path(x,`M${a} -4.4Q${a*1.5} 2 ${a*.7} 6.2`,null,'rgba(74,31,61,.55)',.7);K.path(x,'M-4 -2.4Q-4.6 .6 -3.2 3',null,'rgba(255,255,255,.8)',1.1)});
/* where on the ceiling: away from windows and lamps */
const places=new WeakMap();
function hook(P,r){let m=places.get(P);if(!m)places.set(P,m={});if(m[r.id])return m[r.id];let b=0,v=-1;for(let X=r.x+16;X<=r.x+r.w-16;X+=6){let d=36;for(const w of P.windows)if(w.room===r.id)d=Math.min(d,Math.max(w.x-X,X-w.x-w.w));for(const l of P.lamps)if(l.room===r.id)d=Math.min(d,Math.abs(l.x-X));d-=Math.abs(X-r.x-r.w/2)*.04;if(d>v){v=d;b=X}}return m[r.id]=b}
const film={S:null,at:0,v:{}},FILM={a:1};
function filming(x,S,clock){if(!S.m.air)return;const fresh=film.S!==S;if(fresh){film.S=S;film.v={}}const dt=fresh?9:SN.clamp(clock-film.at,0,.1);film.at=clock;
  for(const r of S.P.rooms){const on=S.rooms[r.id].air,v=film.v[r.id]=SN.clamp((film.v[r.id]||0)+(on?dt:-dt)*1.6,0,1);if(!v)continue;
    /* it glows more while it moves, then breathes */
    const e=SN.ease.out(v),X=hook(S.P,r),Y=r.y-10+27*e,hot=1+1.2*(1-v)+.1*Math.sin(clock*2.6);x.save();x.beginPath();x.rect(r.x,r.y,r.w,r.h);x.clip();
    x.globalCompositeOperation='screen';FILM.a=Math.min(1,.6*e*hot);SN.put(x,K.glow(44,'#FF3B3B'),X,Y+1,FILM);x.globalCompositeOperation='source-over';SN.put(x,onair(),X,Y);
    x.globalCompositeOperation='screen';FILM.a=Math.min(1,.45*e*hot);SN.put(x,K.glow(13,'#FFB08A'),X,Y+1,FILM);x.restore()}}
/* how far a machine is: a cream face and one clear wedge, like a kitchen timer */
const face=()=>SN.spr('render/dial',20,20,10,10,x=>{K.contact(x,0,1.6,9,8,.35);K.el(x,0,0,7.4,7.4,K.rad(x,-2,-2.4,12,[0,'#FFFFFF'],[1,'#F3E4CC']),'#4A1F3D',1.2)});
function dial(x,X,Y,p){SN.put(x,face(),X,Y);x.fillStyle='#2FA9AE';x.beginPath();x.moveTo(X,Y);x.arc(X,Y,5.6,-1.5708,-1.5708+6.2832*Math.max(.02,p));x.closePath();x.fill();x.fillStyle='#4A1F3D';x.beginPath();x.arc(X,Y,1.1,0,6.2832);x.fill()}
const H=who=>SN.cast.H(who);
/* who works at this? The dial then stands over that head: never on a face, and one always knows whose it is */
function worker(S,t){if(S.n.job&&S.n.job.thing===t&&!S.n.hidden)return S.n;for(const p of S.npc)if(p.job&&p.job.thing===t)return p;return null}
function clockFor(x,S,t,X,Y){const w=worker(S,t);if(w){X=w.x;Y=Math.max(roof(),w.y-H(w.who||S.who)-12)}find(UPS,X,Y,8.5,null);dial(x,X+best[0],Y+best[1],t.ring)}
/* where the bubble or mark of a thing goes */
const spot=[0,0];
function markAt(S,t){const P=S.P;if(t.type==='station'){const d=P.stations[t.id];spot[0]=t.x+d.hit[0]+(d.size?Math.min(16,d.size[0]*.42):12);spot[1]=t.y+d.hit[1]-Math.min(16,(d.size?d.size[1]:28)*.42)}
  else if(t.type==='npc'||t.who){spot[0]=t.x+13;spot[1]=t.y-H(t.who)*.86}else{spot[0]=t.x+11;spot[1]=t.y-17}}
/* Bubbles and dials keep off every face, and bubbles off each other. Each has a few places it may move to; the nearest free
   one wins, or the one that covers least. A bubble never goes further than a finger's width, so a tap on it still finds its
   owner, and it changes places only when that is clearly better: otherwise it would jump about in a crowd. */
const BK=.85,GO=24,off=[0,0],best=[0,0],away=new WeakMap(),FX=[],FY=[],FR=[],BX1=[],BY1=[];let nf=0,nb=0;
const roof=()=>(-SN.view.oy+(SN.view.top||0))/SN.view.k+10;
const SIDES=[0,0, 0,-5, 0,-10, 0,-15, 0,-GO, 9,-3, -9,-3, 13,-11, -13,-11, 18,0, -18,0, 19,-14, -19,-14, GO,0, -GO,0, 20,12, -20,12, 0,14];
const UPS=[];for(let i=0;i<=72;i+=3)UPS.push(0,-i);for(const d of[10,18,26])for(let i=0;i<=48;i+=8)UPS.push(d,-i,-d,-i);
function faces(S){nf=nb=0;for(let i=-1;i<S.npc.length;i++){const t=i<0?S.n:S.npc[i];if(t.hidden||t.asleep||LIE[t.anim]||inBed(S,t))continue;const h=H(t.who||S.who);FX[nf]=t.x;FY[nf]=t.y-h*.7;FR[nf++]=animal(t.who)?h*.3:h*.2+3}
  for(const t of S.pops)if(t.k==='pap'){FX[nf]=t.x;FY[nf]=t.y-24;FR[nf++]=11}}
/* what a disc of radius r would cover at X,Y */
function covers(X,Y,r){let c=Math.max(0,roof()-Y)*3;for(let i=0;i<nf;i++){const d=FR[i]+r-Math.hypot(FX[i]-X,FY[i]-Y);if(d>0)c+=4+d*2}for(let i=0;i<nb;i++){const d=r+9.5-Math.hypot(BX1[i]-X,BY1[i]-Y);if(d>0)c+=1+d}return c}
const price=(l,i,X,Y,r)=>covers(X+l[i],Y+l[i+1],r)+Math.abs(l[i])*.14+Math.abs(l[i+1])*.1;
function find(l,X,Y,r,o){let b=0,v=1e9;for(let i=0;i<l.length&&v>.01;i+=2){const p=price(l,i,X,Y,r);if(p<v-.01){v=p;b=i}}
  if(o){if(o[2]>=0&&o[2]<l.length&&price(l,o[2],X,Y,r)<v+4)b=o[2];o[2]=b}best[0]=l[b];best[1]=l[b+1]}
function dodge(S,t,X,Y){let o=away.get(t);const fresh=!o;if(!o)away.set(t,o=[0,0,-1]);find(SIDES,X,Y,10.5,o);const k=S.still||fresh?1:.16;o[0]+=(best[0]-o[0])*k;o[1]+=(best[1]-o[1])*k;off[0]=o[0];off[1]=o[1];BX1[nb]=X+best[0];BY1[nb++]=Y+best[1]}
/* three or more people round one table who want the same: one bubble over the table speaks for all */
const crowd={};
function table(S,t){if(!t.bubble)return null;for(const id in S.st){const s=S.st[id];if(s.k!=='table')continue;if(s===t)return s;if(t.type==='npc'&&t.room===s.room&&Math.abs(t.x-s.x)<92&&Math.abs(t.y-s.y)<46)return s}return null}
function together(S){for(const k in crowd)crowd[k].n=0;for(let i=0;i<n;i++){const t=list[i];if(t.paint||t===S.n)continue;const s=table(S,t);if(!s)continue;const c=crowd[s.id+t.bubble]||(crowd[s.id+t.bubble]={n:0,at:s,ring:0,top:0,col:null,shape:null});
    if(!c.n){c.at=s;c.ring=0;c.top=1e9;c.col=c.shape=null}c.n++;if((t.ring||0)>=c.ring){c.ring=t.ring||0;c.col=t.ringCol||null;c.shape=t.shape||null}if(t.type==='npc')c.top=Math.min(c.top,t.y-H(t.who))}}
const shared=(S,t)=>{const s=table(S,t);return!!s&&crowd[s.id+t.bubble].n>2};
/* the ring round what comes next lies on the floor, under everybody */
function ring(x,S,clock){const f=S.q[0];if(!f||S.phase==='over')return;x.globalAlpha=.7+.25*Math.sin(clock*5);const d=f.type==='station'?S.P.stations[f.id]:null,k=1+.05*Math.sin(clock*5);SN.put(x,aim(),f.x,d&&d.z?d.z+2:f.y+1,{sx:k,sy:k});x.globalAlpha=1}
function unlit(x,S,clock){const P=S.P,A=P.art,V=SN.view,l=Math.max(-40,-V.ox/V.k)+15,r=Math.min(440,(V.vw-V.ox)/V.k)-15;
  if(A.over)A.over(x,S,clock);filming(x,S,clock);
  faces(S);together(S);
  for(const t of S.items)if(flat(t)&&t.ring>0&&t.ring<1)clockFor(x,S,t,t.x,t.y-26);
  for(const k in crowd){const c=crowd[k];if(c.n<3)continue;const y=Math.max(roof()+4,c.top-15);bopt.ring=c.ring;bopt.col=c.col;bopt.shape=c.shape;bopt.clock=clock;dodge(S,c,c.at.x,y);x.save();x.translate(SN.clamp(c.at.x+off[0],l,r),y+off[1]);SN.items.bubble(x,0,0,k.slice(c.at.id.length),bopt);x.restore()}
  for(let i=0;i<n;i++){const t=list[i];if(t.paint||t===S.n)continue;
    if(t.bubble){if(shared(S,t))continue;const d=t.type==='station'?P.stations[t.id].bub:null,bx=SN.clamp(t.x+(d?d[0]:0),l,r),by=t.y+(d?d[1]:t.type==='pop'?(t.k==='pap'?-60:t.who?-46:-34):-H(t.who||'dasha')-15)+(t.type==='npc'&&high(S,t)?high(S,t).y-t.y:0);bopt.ring=t.ring||0;bopt.col=t.ringCol||null;bopt.shape=t.shape||null;bopt.clock=clock;dodge(S,t,bx,by);x.save();x.translate(SN.clamp(bx+off[0],l,r),by+off[1]);x.scale(BK,BK);SN.items.bubble(x,0,0,t.bubble,bopt);x.restore()}
    else if(t.ring>0&&t.ring<1){if(t.type==='station'){const d=P.stations[t.id];clockFor(x,S,t,t.x+d.hit[0],t.y+d.hit[1]-(d.size?d.size[1]*.5:14)-8)}else clockFor(x,S,t,t.x,t.y-(t.type==='pop'?44:t.who?H(t.who)+10:26))}}
  for(let i=S.q.length-1;i>=0;i--){const t=S.q[i];if(!i&&S.n.job&&S.n.job.thing===t)continue;markAt(S,t);   // at work the dial says it
    SN.put(x,badge(i+1,i===0),spot[0],spot[1]+(i?0:Math.sin(clock*4)*.8))}}

/* ---------- the frame ---------- */
/* Is this phone too slow? The time between two frames alone does not say so: 30 a second and not one more is what an iPhone
   gives in Low Power Mode. Slow is one that comes in time now and then and mostly does not, or that cannot do 28. Two such
   stretches of 2 s one after the other count; what follows from it waits until nobody plays. */
let sum=0,cnt=0,quick=0,prev=0,bad=0;const mode=()=>SN.flow?SN.flow.mode:'';
function watch(){const now=performance.now(),d=now-prev;prev=now;if(d>250||d<=0){sum=cnt=quick=0;return}sum+=d;cnt++;if(d<25)quick++;
  if(sum>2000){const a=sum/cnt;bad=a>36||a>20&&quick>cnt*.1?bad+1:bad>1?bad:0;sum=cnt=quick=0}}
function relieve(){const m=mode();if(bad>1&&(m==='pause'||m==='card')){bad=0;if(SN.render.low<2){SN.render.low++;SN.emit('slow',{level:SN.render.low})}}}
/* what is only a stain has no height: it lies under everybody's feet (or SN.item(k,{flat:1})) */
const FLAT={mud:1,puddle:1,prints:1};
const flat=t=>FLAT[t.k]||SN.itemKinds[t.k]&&SN.itemKinds[t.k].flat;
/* whoever works at something stands before it, however low the bin: arms reach round it, a face behind it says nothing */
function before(t,z){const s=t.job&&t.job.thing;return s&&s.y!=null&&s!==t?Math.max(z,(s.z||deep(s)||s.y)+.12):z}
let here=null;const deep=s=>{const d=s.type==='station'&&here?here.stations[s.id]:null;return d&&d.z||0};
function field(x,S,clock,P,A){here=P;n=0;for(const t of S.items)if(flat(t))thing(x,S,t,clock,P);
  for(const id in S.st){const st=S.st[id],d=P.stations[id];push(st,d&&d.z||st.y)}
  for(const t of S.items)if(!flat(t))push(t,t.z||t.y);for(const t of S.npc)if(!t.hidden)push(t,before(t,t.z||t.y+.1));for(const t of S.pops||[])push(t,t.z||t.y);if(!S.n.hidden)push(S.n,before(S.n,S.n.z||S.n.y+.15));
  if(A.props)for(const t of A.props)if(!t.when||t.when(S))push(t,t.z||t.y);
  actors(x,S,clock);for(let i=0;i<n;i++)if(stands[i]){actor(x,S,list[i],slot[i],clock);if(list[i].tied&&A.tied)A.tied(x,S,list[i],clock)}else thing(x,S,list[i],clock,P),list[i].tied&&A.tied&&A.tied(x,S,list[i],clock)}
function frame(x,S,clock=0){if(mode()==='play')watch();else relieve();const P=S.P,A=artOf(P),c=ready(P),L=SN.light.at(S.tod);
  SN.light.build(S,P,clock);
  const t=S.tilt||0;c.tilted=t;if(t){x.save();x.translate(200,310);x.rotate(t*(SN.calm?.005:.028));x.scale(1+Math.abs(t)*.03,1+Math.abs(t)*.03);x.translate(-200,-310)}
  A.sky(x,S,L,clock);blit(x,c,c.base,!t&&A.baseTiles?A.baseTiles(c):null);if(c.twin)twin(x,c,S);if(A.live)A.live(x,S,clock);SN.light.floor(x,S,P);SN.home.travel(x,S,clock);ring(x,S,clock);
  straight=!t&&Math.abs(c.q-SN.view.k*SN.view.dpr)<.002;field(x,S,clock,P,A);if(c.front)blit(x,c,c.front,c.tiles);
  SN.light.multiply(x,S,P);SN.light.glow(x,S,P,clock);unlit(x,S,clock);if(t)x.restore();SN.fx.draw(x)}

SN.render={frame,prepare,low:0,edges:4,
  drop(){if(cur)leave(cur.P);wipe(cur);wipe(job);cur=job=null},
  bytes(){let b=SN.light.bytes();if(sheet)b+=(sheet.width*sheet.height*2+lead.width*lead.height*2)*4;for(const c of[cur,job])if(c){b+=c.base.width*c.base.height*4;if(c.twin)b+=c.twin.width*c.twin.height*4;if(c.front)b+=c.front.width*c.front.height*4;for(const k in c.props)b+=c.props[k].width*c.props[k].height*4}const A=cur&&cur.P.art;return b+(A&&A.bytes?A.bytes():0)}};
})(globalThis.SN=globalThis.SN||{});
