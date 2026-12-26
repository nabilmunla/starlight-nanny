/* Time of day, the light map, sun shafts and lamps.

   SN.light.at(tod)          the table of DESIGN 10.3, interpolated; cached, do not change the result
   SN.light.build(S,P,clock) once a frame, before drawing: lamp levels, light map (at most 4 times a second; between two of
                             them one melts into the next, so that the light never moves in steps)
   SN.light.floor(x,S,P)     sun on the floor, before things are drawn on it
   SN.light.on(S,X,Y)        where the light on a person comes from {dx,a,sun,col}
   SN.light.multiply(x,S,P)  one draw over the field; people carry a little light of their own in it
   SN.light.glow(x,S,P,clock) dust in the sun, lamps, fire, lantern, a shining room
   SN.light.un(col,map)      the colour that looks like col after being multiplied by map (for skies)
   SN.light.drop()           when leaving a place

   What a place may say (all optional):
     rooms[].amb '#9FC8E0'   the room's ambient is multiplied by this (under water)
     windows[].shaft 0..1    strength of the sun through it (0 = no sun), windows[].win colour of its light
     lamps[].col, .low       colour of the glow; low:true = no glow sprite, only a pool of light
     fire {x,y,room}         a fire that always burns, or art.fireOn(S) -> 0..1
     spill [[l,r,top,bottom,lean]]  lit windows lying on the ground at night; halls + doors: light falls on the stairs
     art.amb(room,S,L)       -> colour that replaces the ambient of a room, or null
     art.glow(x,S,L,clock)   extra light drawn with 'screen' (street lamps passing a train)
   Read from the state: S.tod, S.dark (S.rooms[id].lit = 1 gives one room its lamps back), S.rain,
   S.rooms[id].shineAt (S.now when it began to shine), S.rooms[id].lamp (0 = the children there sleep), S.phase. */
(function(SN){'use strict';
const K=SN.kit, lerp=SN.lerp, clamp=SN.clamp;
/* tod, ambient, window light, its strength, sun, lamps, sky top / middle / horizon, slant of the sun, reach */
/* The gold hour (.5 to .8): the sky goes from violet through coral to gold, but the light in the rooms stays nearly white, a
   little rose in the shade and gold where it falls in: a brown light would turn whites beige and greens to mud. */
const T=[
 [0,  '#E3EBF6','#FFF8E6',1,.85,0,  ['#9FD8EA','#DFF3EE','#FDEEC8'],.22,.62],
 [.35,'#EEF1F6','#FFFBEF',.90,.35,0,  ['#8FD0EE','#CDECF4','#F4F6E6'],.10,.50],
 [.52,'#F1E2DF','#FFE9BE',.92,.78,.08,['#86B6E4','#F1D2C4','#FFE3A4'],.48,.78],
 [.70,'#DCC0C8','#FFD69A',.92,.95,.35,['#7480C6','#F39A90','#FFD07C'],.78,1],
 [.90,'#9A84AE','#EDACB6',.55,.15,.85,['#3E4894','#A56EAE','#F79C82'],1.0,1],
 [1,  '#6A66A6','#9DB4EA',.35,.20,1,  ['#27306B','#4A4F94','#7A6FAE'],.42,.80]];
const memo=new Map();
function at(t){t=Math.round(clamp(t||0,0,1)*200)/200;let L=memo.get(t);if(L)return L;
  let i=0;while(i<T.length-2&&t>T[i+1][0])i++;const a=T[i],b=T[i+1],k=clamp((t-a[0])/(b[0]-a[0]),0,1),m=n=>SN.mix(a[n],b[n],k),l=n=>lerp(a[n],b[n],k);
  L={t,amb:m(1),win:m(2),winA:l(3),sun:l(4),lamp:l(5),sky:a[6].map((c,j)=>SN.mix(c,b[6][j],k)),slant:l(7),reach:l(8)};
  /* out of doors there is no wall to keep the light away */
  L.out=SN.mix(L.amb,SN.mix(L.win,'#ffffff',.55),lerp(.72,.2,L.lamp));
  memo.set(t,L);return L}

const hexs=(c,a)=>SN.alpha(c,a);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
/* a round light into the map; the middle is flat so that a pool looks like a pool */
function pool(x,X,Y,r,col,a){if(a<=.004)return;x.globalAlpha=a;x.fillStyle=K.rad(x,X,Y,r,[0,col],[.42,hexs(col,.55)],[.72,hexs(col,.18)],[1,hexs(col,0)]);x.fillRect(X-r,Y-r,2*r,2*r);x.globalAlpha=1}

/* ---------- state of the current picture ---------- */
const AREA={x:-40,y:-125,w:480,h:870}, Q=.5;
let cur=null,map=null,old=null,near=null,melt=false,key='',mapAt=-9,last=0,lv=[],shafts=[],shaftKey='',room={};
const byId=(P,id)=>{for(const r of P.rooms)if(r.id===id)return r;return null};
/* the rectangle a lamp or window lights; the hall and the attic are what is left */
function box(P,o){const r=byId(P,o.room);return r?r:o.clip||(P.halls&&P.halls[o.room])||{x:o.x-64,y:o.y-60,w:128,h:166}}
function reset(S,P){cur=S;key='';mapAt=-9;shaftKey='';lv=P.lamps.map(()=>-1);room={};for(const o of P.lamps.concat(P.windows))room[o.room]=box(P,o)}

/* is this lamp allowed to burn */
function lampOn(S,o){if(o.room==='attic')return S.phase==='bed'||S.phase==='over'?1:.9*(1-(S.dark||0)*.85);
  const r=S.rooms[o.room];let a=1;if(S.dark&&!(r&&r.lit))a=1-S.dark;
  if(S.phase==='over')return 0;
  if(r&&r.lamp===0)a=0;
  return a}

function paintMap(S,P,L){
  const x=map.getContext('2d'),dark=S.dark||0,rain=S.rain||0;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;
  x.setTransform(Q,0,0,Q,-AREA.x*Q,-AREA.y*Q);
  let out=L.out;if(rain)out=SN.mix(out,'#8f97b4',rain*.5);if(dark)out=SN.mix(out,'#4E4C86',dark*.85);x.fillStyle=out;x.fillRect(AREA.x,AREA.y,AREA.w,AREA.h);
  let amb=L.amb;if(rain)amb=SN.mix(amb,'#8f97b4',rain*.4);if(dark)amb=SN.mix(amb,'#575694',dark*.9);
  const list=P.rooms.concat(P.halls?Object.values(P.halls):[]);
  for(const r of list){if(r.out)continue;const s=S.rooms[r.id];
    x.save();x.beginPath();x.rect(r.x-2,r.y-2,r.w+4,r.h+4);x.clip();x.globalCompositeOperation='source-over';
    let a=P.art&&P.art.amb&&P.art.amb(r,S,L)||(dark&&s&&s.lit?L.amb:amb);x.fillStyle=a;x.fillRect(r.x-2,r.y-2,r.w+4,r.h+4);
    if(r.amb){x.globalCompositeOperation='multiply';x.fillStyle=r.amb;x.fillRect(r.x-2,r.y-2,r.w+4,r.h+4)}
    /* corners first, so that a lamp in a corner still wins */
    x.globalCompositeOperation='multiply';const ca=lerp(.18,.15,L.lamp),cr=Math.min(78,r.w*.45),cc=L.t<.5?'96,104,150':'112,88,146';
    for(const X of[r.x,r.x+r.w])for(const Y of[r.y,r.y+r.h]){x.fillStyle=K.rad(x,X,Y,cr,[0,`rgba(${cc},${ca})`],[1,`rgba(${cc},0)`]);x.fillRect(r.x-2,r.y-2,r.w+4,r.h+4)}
    x.globalCompositeOperation='screen';const fl=r.line||r.floor&&r.floor[0]-8||r.y+r.h*.46;
    for(const w of P.windows){if(w.room!==r.id)continue;const c=w.win||L.win,p=L.winA*(1-rain*.4)*(1-dark*.6),cx=w.x+w.w/2;
      pool(x,cx,w.y+w.h*.55,72,c,p);pool(x,cx+L.slant*46,fl+44,72,c,p*.85);pool(x,cx+L.slant*20,fl,150,c,p*.5)}
    if(!r.floor)pool(x,r.x+r.w/2,r.y+r.h/2,Math.max(r.w,r.h)*.75,L.win,L.winA*.6*(1-L.lamp)*(1-dark));
    /* lamplight replaces the blue of the evening, it is not added to it: that is what makes it gold */
    x.globalCompositeOperation='source-over';P.lamps.forEach((o,i)=>{if(o.room!==r.id)return;const p=lv[i],q=(o.r||96)/96;pool(x,o.x,o.y+30*q,150*q,'#F2B27E',p*.62);pool(x,o.floor[0],o.floor[1],92*q,'#FFC384',p*.85);pool(x,o.x,o.y,96*q,'#FFCB8C',p*.9)});
    x.globalCompositeOperation='screen';P.lamps.forEach((o,i)=>{if(o.room===r.id)pool(x,o.x,o.y,50,'#FFDCA8',lv[i]*.9)});
    if(P.fire&&P.fire.room===r.id){const f=fireOn(S,P)*lerp(.3,.9,Math.max(L.lamp,dark));pool(x,P.fire.x,P.fire.y,54,'#FF9A52',f);pool(x,P.fire.x,P.fire.y+34,60,'#FF9A52',f*.7)}
    x.restore()}
  /* the glow from doors and windows on the garden when it is dark outside */
  if(P.porch){x.globalCompositeOperation='screen';for(const o of P.porch)pool(x,o[0],o[1],o[2],'#FFB876',L.lamp*(S.phase==='over'?.25:.75)*(1-dark))}
  /* lamplight falls out of the open rooms onto the stairs */
  if(P.halls&&L.lamp>.05)for(const d of P.doors){const r=byId(P,d.room);if(!r||r.out)continue;let v=0;P.lamps.forEach((o,i)=>{if(o.room===r.id)v=Math.max(v,lv[i])});if(v<.05)continue;const s=d.at[0]>r.x+r.w/2?1:-1,e=s>0?r.x+r.w:r.x;
    for(const h of Object.values(P.halls)){if(d.at[1]<h.y||d.at[1]>h.y+h.h||Math.abs((s>0?h.x:h.x+h.w)-e)>9)continue;x.save();x.beginPath();x.rect(h.x-4,d.at[1]-64,h.w+8,90);x.clip();x.globalCompositeOperation='source-over';x.translate(e+s*2,d.at[1]-14);x.scale(1,1.5);pool(x,0,0,27,'#FFC98E',v*.8);x.restore()}}
  /* and through the windows onto the grass: P.spill [[left,right,top,bottom,lean]] */
  if(P.spill&&L.lamp>.05&&S.phase!=='over'){x.globalCompositeOperation='source-over';x.fillStyle='#FFC08C';for(const[a,b,t,u,k]of P.spill)for(let i=0;i<2;i++)for(let j=0;j<2;j++){const w=(b-a)/2,h=(u-t)/2,y0=t+j*h+1.4,y1=y0+h-2.8,X=(q,y)=>q+(y-t)*k+((q-(a+b)/2)*(y-t)*.012);
      for(const e of[-1,.4,1.8]){x.globalAlpha=L.lamp*(1-dark)*.2;x.beginPath();x.moveTo(X(a+i*w+.8-e,y0),y0-e*.5);x.lineTo(X(a+i*w+w-.8+e,y0),y0-e*.5);x.lineTo(X(a+i*w+w-.8+e,y1),y1+e*.5);x.lineTo(X(a+i*w+.8-e,y1),y1+e*.5);x.closePath();x.fill()}}x.globalAlpha=1}
  x.globalCompositeOperation='source-over'}
const fireOn=(S,P)=>P.art&&P.art.fireOn?P.art.fireOn(S):1;

/* ---------- sun ---------- */
/* Each window has two small pictures of light: four panes on the floor, which lie under everybody (floor()),
   and a faint beam in the air above it, which ends before it reaches the things on the floor. */
function paintShaft(s,P,L){const w=s.w,r=s.r,fl=r.line||r.floor&&r.floor[0]-8||r.y+r.h*.46,c=s.c,x=c.getContext('2d'),R=L.reach,sl=L.slant;
  const n=2,pw=(w.w-1.8)/n,Y0=fl+lerp(12,20,R),ph=lerp(9,15,R),Y1=Y0+ph*2+3,dx=y=>sl*(y-w.y-w.h*.4)*.62,kx=y=>1+(y-fl)*.0022;
  const X=(i,y)=>w.x+w.w/2+(i-.5)*(pw+1.8)*kx(y)+dx(y);           // i: 0 or 1 = middle of a pane
  /* only as much canvas as the light covers */
  s.x=Math.max(r.x,Math.floor(Math.min(X(0,w.y),X(0,Y1))-pw*.7-1));s.W=Math.min(r.x+r.w,Math.ceil(Math.max(X(1,w.y),X(1,Y1))+pw*.7+1))-s.x;s.h=Math.min(r.y+r.h,Math.ceil(Y0+3))-s.y;
  s.sl=sl;s.Y0=Y0;s.Y1=Y1;s.la=X(0,w.y)-pw*.55-1;s.lb=X(0,Y1)-pw*.55-1;s.ra=X(1,w.y)+pw*.55+1;s.rb=X(1,Y1)+pw*.55+1;blankTo(c,x,s.W,s.h);x.translate(-s.x,-s.y);
  /* beam */
  const g=x.createLinearGradient(0,w.y,0,Y0+2);g.addColorStop(0,hexs(L.win,.02));g.addColorStop(.25,hexs(L.win,.34));g.addColorStop(.62,hexs(L.win,.17));g.addColorStop(1,hexs(L.win,0));x.fillStyle=g;
  for(let i=0;i<n;i++)for(const e of[1,.82]){const a=X(i,w.y),b=X(i,Y1),q=pw/2*e;x.globalAlpha=.55;x.beginPath();x.moveTo(a-q,w.y);x.lineTo(a+q,w.y);x.lineTo(b+q*1.1,Y1);x.lineTo(b-q*1.1,Y1);x.closePath();x.fill()}
  /* panes, with the shadow of the bars between them */
  const f=s.f.getContext('2d');s.fy=Math.floor(Y0-3);s.fh=Math.max(1,Math.min(r.y+r.h,Math.ceil(Y1+3))-s.fy);blankTo(s.f,f,s.W,s.fh);f.translate(-s.x,-s.fy);
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){const y0=Y0+j*(ph+2.4),y1=y0+ph,a=X(i,y0),b=X(i,y1);
    for(const e of[1.1,1,.9]){const q=pw/2*e,o=(e-1)*6;f.globalAlpha=.3;f.fillStyle=L.win;f.beginPath();f.moveTo(a-q,y0-o);f.lineTo(a+q,y0-o);f.lineTo(b+q,y1+o);f.lineTo(b-q,y1+o);f.closePath();f.fill()}}
  x.globalAlpha=1}
/* an empty canvas of at least this size: a new one only when it has to grow, new ones cost a phone memory and time */
function blankTo(c,x,w,h){x.setTransform(1,0,0,1,0,0);if(c.width<w||c.height<h){c.width=Math.max(c.width,Math.ceil(w/16)*16);c.height=Math.max(c.height,Math.ceil(h/16)*16)}else{x.globalAlpha=1;x.clearRect(0,0,c.width,c.height)}}
/* A beam leans, so its picture is mostly empty: it is drawn in a few flat bands, each only as wide as the light is there.
   The cuts lie on whole pixels of the screen, so they cannot be seen. A leaning ship gets it in one piece. */
function bands(x,S,s,c,top,h){const V=SN.view,lean=Math.abs(s.lb-s.la);if(S.still||S.tilt||!V.k||lean<8){x.drawImage(c,0,0,s.W,h,s.x,top,s.W,h);return}
  const n=h<50?2:Math.min(5,2+(lean/14|0)),q=V.k*V.dpr,o=V.oy*V.dpr,H=s.Y1-s.w.y,e=s.x+s.W;let y=top;
  for(let i=1;i<=n;i++){const z=i<n?(Math.round(o+(top+h*i/n)*q)-o)/q:top+h,u=(y-s.w.y)/H,v=(z-s.w.y)/H,l=Math.max(s.x,Math.floor(Math.min(lerp(s.la,s.lb,u),lerp(s.la,s.lb,v)))),r=Math.min(e,Math.ceil(Math.max(lerp(s.ra,s.rb,u),lerp(s.ra,s.rb,v))));
    if(r>l&&z>y)x.drawImage(c,l-s.x,y-top,r-l,z-y,l,y,r-l,z-y);y=z}}
function buildShafts(S,P,L,force){const k=Math.round(S.tod*50);if(k!==shaftKey){shaftKey=k;for(const s of shafts)s.old=1}
  if(!shafts.length||shafts.P!==P){for(const s of shafts)s.c.width=s.f.width=0;shafts=[];shafts.P=P;
    for(const w of P.windows){const r=room[w.room];if(w.shaft!==0&&r)shafts.push({w,r,x:w.x,y:w.y,W:1,h:1,c:mk(1,1),f:mk(1,1),fy:0,fh:1,sl:0,Y0:0,Y1:0,old:1})}force=1}
  for(const s of shafts)if(s.old){paintShaft(s,P,L);s.old=0;if(!force)break}}

/* ---------- once a frame ---------- */
/* the light as it is seen at this moment, somewhere between the last map and the new one; whole = nothing of g is left */
function shown(g,clock,whole){const u=melt?clamp((clock-mapAt)/.25,0,1):1;g.setTransform(1,0,0,1,0,0);if(whole||u===1){g.globalAlpha=1;g.globalCompositeOperation='copy';g.drawImage(u<1?old:map,0,0)}g.globalCompositeOperation='source-over';if(u<1){g.globalAlpha=u;g.drawImage(map,0,0);g.globalAlpha=1}}
function build(S,P,clock=0){const first=cur!==S;if(first)reset(S,P);const L=at(S.tod),dt=first?9:clamp(clock-last,0,.2);last=clock;let k='';const due=first||clock-mapAt>.24||clock<mapAt;
  for(let i=0;i<lv.length;i++){const o=P.lamps[i],v=lampOn(S,o)*L.lamp;lv[i]=lv[i]<0||first?v:lv[i]+(v-lv[i])*Math.min(1,dt*2.4);if(due)k+=(lv[i]*20|0)+','}
  if(due){const dark=S.dark||0;k+=Math.round(S.tod*100)+'/'+(dark*20|0)+'/'+((S.rain||0)*10|0);
  if(P.art&&P.art.lightKey)k+=P.art.lightKey(S);for(const id in S.rooms)if(S.rooms[id].lit)k+=id;
  if(P.art&&P.art.warm)for(const id in S.rooms)k+=(S.rooms[id].warm*20|0)+'.';
  if(!map){map=mk(AREA.w*Q,AREA.h*Q);old=mk(AREA.w*Q,AREA.h*Q);near=mk(AREA.w*Q,AREA.h*Q);key=''}
  if(first||k!==key||clock<mapAt){const m=!first&&!!key&&clock>=mapAt;if(m)shown(old.getContext('2d'),clock,false);melt=m;key=k;mapAt=clock;paintMap(S,P,L)}}
  buildShafts(S,P,L,first)}
/* the sun: panes on the floor and the beam in the air, after the base picture and before anybody stands there. The beam lies on
   walls and floor only: over a face it is a grey veil. Whoever stands in it is lit by on() and people() instead */
function floor(x,S,P){const a=at(S.tod).sun*(1-(S.rain||0))*(1-(S.dark||0));if(a<.02)return;x.globalCompositeOperation='screen';x.globalAlpha=Math.min(1,a);for(const s of shafts){bands(x,S,s,s.f,s.fy,s.fh);bands(x,S,s,s.c,s.y,s.h)}x.globalAlpha=1;x.globalCompositeOperation='source-over'}
/* where the light on somebody at X,Y comes from: {dx -1 left..1 right, a strength, sun 0..1 in a sunbeam, col} (one object, reused) */
const hit={dx:0,a:0,sun:0,col:'#FFFFFF'};
function on(S,X,Y){const P=S.P,L=at(S.tod),day=(1-(S.dark||0))*(1-(S.rain||0));let r=null,best=0,src=X;for(const q of P.rooms)if(X>=q.x&&X<=q.x+q.w&&Y>=q.y&&Y<=q.y+q.h){r=q;break}
  hit.sun=0;hit.col=L.win;if(!r||r.out){if(r){best=.55*day*(1-L.lamp*.6);src=X-60+L.t*150}}
  else for(const w of P.windows)if(w.room===r.id){const v=L.winA*day*(1-L.lamp*.75)*(w.shaft===0?.6:.8);if(v>best){best=v;src=w.x+w.w/2}}
  for(const s of shafts)if(s.r===r){const w=s.w,c=w.x+w.w/2+s.sl*(Y-w.y-w.h*.4)*.62,u=clamp(1-(Math.abs(X-c)-w.w*.42)/9,0,1)*clamp((Y-s.Y0+13)/9,0,1)*clamp((s.Y1+15-Y)/9,0,1)*L.sun*day;if(u>hit.sun)hit.sun=u}
  for(let i=0;i<lv.length;i++){const o=P.lamps[i];if(lv[i]<.05)continue;if(r?o.room!==r.id:Math.abs(o.x-X)>24||o.y>Y||o.y<Y-150)continue;const v=lv[i]*.85*clamp(1.35-Math.hypot(o.x-X,(o.y-Y+30)*.7)/150,.25,1);if(v>best){best=v;src=o.x;hit.col='#FFD9A0'}}
  hit.dx=clamp((src-X)/24,-1,1);hit.a=Math.min(1,best+hit.sun*.5);return hit}
/* a light that goes with somebody: into the map, so it lifts colours and never greys an outline */
function lift(x,X,Y,r,col,a){if(a<.02)return;x.globalAlpha=Math.min(1,a);SN.put(x,K.glow(r,col),X,Y)}
function people(x,S){const L=at(S.tod),dark=S.dark||0,night=Math.max(L.lamp,dark*.8),H=SN.cast&&SN.cast.H;
  for(const t of S.npc){if(t.hidden||t.asleep)continue;const h=H?H(t.who):50,s=on(S,t.x,t.y);lift(x,t.x,t.y-h*.66,34,'#F4DCCB',night*.5);if(s.sun>.03)lift(x,t.x,t.y-h*.5,38,L.win,s.sun*.7)}
  const n=S.n;if(!n.hidden){const s=on(S,n.x,n.y);lift(x,n.x,n.y-28,62,'#FFF0DA',.3+night*.45);lift(x,n.x,n.y-38,36,'#FFF6E8',.35+night*.35);if(s.sun>.03)lift(x,n.x,n.y-30,42,L.win,s.sun*.7);
    if(dark>.02){lift(x,n.x,n.y-22,110,'#FFD9A0',dark*.95);lift(x,n.x,n.y-22,60,'#FFE7BE',dark*.8)}}
  const f=S.q[0];if(f&&f.x!=null)lift(x,f.x,f.y-6,30,'#FFF0DA',.2+night*.4)}
function multiply(x,S,P){if(cur!==S||!map)build(S,P,last);const g=near.getContext('2d');shown(g,last,true);g.setTransform(Q,0,0,Q,-AREA.x*Q,-AREA.y*Q);people(g,S);
  x.globalCompositeOperation='multiply';x.imageSmoothingEnabled=true;x.drawImage(near,AREA.x,AREA.y,AREA.w,AREA.h);x.globalCompositeOperation='source-over'}

const mote=()=>SN.spr('glow/mote',4,4,2,2,x=>{x.fillStyle=K.rad(x,0,0,2,[0,'#FFFDF0'],[.35,'rgba(255,248,220,.75)'],[1,'rgba(255,246,214,0)']);x.fillRect(-2,-2,4,4)},4);
const fract=v=>v-Math.floor(v);
/* a glow that ends at the walls */
const within=(x,s,X,Y,r)=>SN.putIn(x,s,X,Y,r.x-2,r.y-1,r.x+r.w+2,r.y+r.h+1);
function glow(x,S,P,clock=0){const L=at(S.tod),dark=S.dark||0,rain=S.rain||0,sun=L.sun*(1-rain)*(1-dark);x.globalCompositeOperation='screen';
  if(sun>.02){
    /* dust in the light: a few motes per beam, slow, twinkling */
    if(L.lamp<.8&&!SN.render.low){const m=mote();for(let j=0;j<shafts.length;j++){const s=shafts[j],w=s.w;for(let i=0;i<5;i++){const u=fract(i*.381+j*.17+clock*.011*(1+i%3*.4)),h=fract(i*.618+j*.29),Y=w.y+w.h*.4+u*96,X=w.x+w.w*(.1+h*.8)+L.slant*(Y-w.y-w.h*.4)*.62+Math.sin(clock*.5+i*2+j)*3;
      x.globalAlpha=sun*(.35+.35*Math.sin(clock*1.3+i*1.7+j))*Math.sin(u*3.14);SN.put(x,m,X,Y)}}}
    x.globalAlpha=1}
  for(let i=0;i<P.lamps.length;i++){const o=P.lamps[i],v=lv[i]*(1+.03*Math.sin(clock*7.1+i*2)*Math.sin(clock*3.3+i));if(v<.02||o.low)continue;const r=room[o.room];
    x.globalAlpha=Math.min(1,.52*v);within(x,K.glow(o.g||48,o.col||'#FF9A45'),o.x,o.y,r);x.globalAlpha=Math.min(1,.85*v);within(x,K.glow(o.g?o.g*.3:16,'#FFF0C8'),o.x,o.y,r)}
  if(P.fire){const f=fireOn(S,P)*(.8+.12*Math.sin(clock*9)+.08*Math.sin(clock*14.3))*lerp(.35,.85,Math.max(L.lamp,dark));if(f>.02){x.globalAlpha=f*.6;SN.put(x,K.glow(44,'#FF8A3C'),P.fire.x,P.fire.y);x.globalAlpha=f*.7;SN.put(x,K.glow(16,'#FFE0A0'),P.fire.x,P.fire.y+1)}}
  if(dark>.02){x.globalAlpha=dark*.45;SN.put(x,K.glow(58,'#FF9A45'),S.n.x+6*S.n.dir,S.n.y-20);x.globalAlpha=dark*.8;SN.put(x,K.glow(15,'#FFF0C8'),S.n.x+9*S.n.dir,S.n.y-18);}   // the warm rim of messes in the dark is drawn by fx.js
  /* a shining room grows lighter for a moment; the band that crosses it belongs to fx.js. Never let the strength fall below 0:
     a canvas does not take such a globalAlpha and keeps the last one, 1. That was a room gone white for one frame */
  for(const r of P.rooms){const s=S.rooms[r.id];if(!s)continue;const a=(S.now==null?S.t:S.now)-s.shineAt;if(a<0||a>=1.6)continue;const e=Math.sin(a/1.6*Math.PI);
    x.save();x.beginPath();x.rect(r.x,r.y,r.w,r.h);x.clip();x.globalAlpha=e*.14;x.fillStyle='#FFF0C0';x.fillRect(r.x,r.y,r.w,r.h);x.restore()}
  x.globalAlpha=1;if(P.art&&P.art.glow)P.art.glow(x,S,L,clock);
  x.globalAlpha=1;x.globalCompositeOperation='source-over'}

/* what the map does to a colour is undone for things that must keep it (the sky) */
const h2=v=>(v<16?'0':'')+v.toString(16),chan=(c,i)=>parseInt(c.slice(i,i+2),16);
const un=(c,m)=>'#'+[1,3,5].map(i=>h2(Math.min(255,Math.round(chan(c,i)*255/Math.max(1,chan(m,i)))))).join('');
SN.light={at,build,floor,on,multiply,glow,un,level:i=>lv[i]||0,
  /* leaving a place */
  drop(){cur=null;for(const s of shafts)s.c.width=s.f.width=0;shafts=[];if(map)map.width=old.width=near.width=0;map=old=near=null},
  bytes(){let b=map?map.width*map.height*4:0;for(const s of shafts)b+=(s.c.width*s.c.height+s.f.width*s.f.height)*4;if(near)b+=near.width*near.height*8;return b}};
})(globalThis.SN=globalThis.SN||{});
