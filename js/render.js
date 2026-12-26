/* The frame: sky, base picture, live details, things sorted by their feet, front picture, light,
   and on top, never lit: rings, bubbles, queue marks, sparkles (DESIGN 10.3).

   SN.render.frame(x,S,clock)      x is already scaled to units
   SN.render.prepare(P,{slice:true},done)  paint the pictures of a place ahead of time; with slice:true
                                   in pieces, one per timer tick, so that a scene can go on playing
   SN.render.picture(id,{x,y,w,h},q,{tod,variant,S}) -> canvas: a lit piece of a place, q pixels per unit, for scenes
   SN.render.drop()                when leaving a place
   SN.render.low 0|1|2             set by itself on a slow phone: 1 = fewer live details (event 'slow' {level})

   What a painting may have besides ARCHITECTURE 3:
     parts:[fn(x,opt),...]         base in pieces, for prepare(); base() must do the same as all of them in order
     props:[{id,x,y,z?,w,h,ax,ay,paint(x,opt),when?(S)}]  scenery that people can walk behind; sorted by y or z
   Pictures reach from -125 to 745 upwards and downwards: a tall phone sees 124 units above and below the field. */
(function(SN){'use strict';
const K=SN.kit, TOP=-125, BOT=745;
const animal={biscuit:1,baron:1,oscar:1,bosun:1,robot:1,hen1:1,hen2:1,hen3:1,hen4:1,hen5:1,kitten1:1,kitten2:1,kitten3:1,kitten4:1,gull:1,fish:1};
let cur=null, sum=0, cnt=0, prev=0;
const artOf=P=>{if(!P.art&&P.base){P.art=SN.places[P.base]&&SN.places[P.base].art}return P.art};
const optOf=(P,area)=>({variant:P.variant||null,rnd:SN.rng(P.base||P.id),low:SN.render.low,area});   // area {x,y,w,h}: what will be seen, the rest need not be painted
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
const empty=f=>!f||String(f).replace(/\s/g,'').length<18;

/* the big pictures are painted at the exact scale of the screen: then they are copied, not resampled */
const scale=()=>Math.min(3,SN.view.k*SN.view.dpr);
function start(P){const A=artOf(P),q=scale(),a=area(),o=optOf(P,a),[bc,bx]=sized(a,q);
  const job={P,q,a,base:bc,props:{},front:null,tiles:null,low:o.low,steps:(A.parts||[A.base]).map(f=>()=>{bx.save();f.call(A,bx,o);bx.restore()})};
  job.steps.push(()=>{if(empty(A.front))return;const[fc,fx]=sized(a,q);A.front(fx,optOf(P,a));job.front=fc;job.tiles=tilesOf(fc,q)});
  return job}
const fits=(c,P)=>c&&c.P===P&&Math.abs(c.q/scale()-1)<.081&&(()=>{const a=area();return a.x>=c.a.x&&a.x+a.w<=c.a.x+c.a.w})();
const wipe=c=>{if(!c)return;c.base.width=0;for(const k in c.props)c.props[k].width=0;c.props={};if(c.front)c.front.width=0};
let job=null;
function ready(P){if(fits(cur,P))return cur;if(!fits(job,P)){wipe(job);job=start(P)}while(job.steps.length)job.steps.shift()();
  if(cur&&cur.P!==P)leave(cur.P);wipe(cur);cur=job;job=null;return cur}
function leave(P){SN.spr.free(P.id+'/');if(P.base)SN.spr.free(P.base+'/');SN.light.drop();const A=artOf(P);if(A&&A.drop)A.drop()}
function prepare(P,o={},done){if(typeof P==='string')P=SN.places[P];if(!o.slice){ready(P);done&&done();return}
  if(fits(cur,P)){done&&done();return}if(!fits(job,P)){wipe(job);job=start(P)}
  const me=job,go=()=>{if(job!==me)return done&&done();if(me.steps.length){me.steps.shift()();setTimeout(go,12)}else{ready(P);done&&done()}};setTimeout(go,0)}

/* a cached full picture, pixel on pixel when it can be: no smoothing, no blur */
function blit(x,c,img,tiles){const V=SN.view,s=V.k*V.dpr;if(Math.abs(c.q-s)<.002&&!c.tilted){
    x.save();x.setTransform(1,0,0,1,Math.round(V.ox*V.dpr+c.a.x*s),Math.round(V.oy*V.dpr+c.a.y*s));
    if(!tiles)x.drawImage(img,0,0);else for(let i=0;i<tiles.length;i+=4)x.drawImage(img,tiles[i],tiles[i+1],tiles[i+2],tiles[i+3],tiles[i],tiles[i+1],tiles[i+2],tiles[i+3]);x.restore()}
  else x.drawImage(img,c.a.x,c.a.y,c.a.w,c.a.h)}

/* ---------- things ---------- */
const list=[], zed=[];let n=0;
function push(t,z){let i=n++;while(i>0&&zed[i-1]>z){zed[i]=zed[i-1];list[i]=list[i-1];i--}zed[i]=z;list[i]=t}
const mood={},iopt={},bopt={},copt={},outfit={kerchief:'dots',hat:null,moustache:null,coat:null},look=[0,0];
const tools={mop:'mop',dust:'duster',wipe:'cloth',stir:'spoon',sweep:'broom'};
function person(x,S,t,clock){if(SN.stations.inBed&&SN.stations.inBed(S,t))return;const who=t.who||S.who,job=t.job,o=copt;o.k=1;o.dir=t.dir||1;o.anim=t.anim||'idle';o.ph=t.ph||0;o.clock=clock;
  o.p=job?Math.min(1,job.t/job.sec):t.p==null?0:t.p;o.face=t.face||'smile';o.look=null;
  const at=job?job.thing:t.to||(S.q[0]&&t===S.n?S.q[0]:null);if(at&&at.x!=null){const dx=at.x-t.x,dy=at.y-t.y-10,m=Math.hypot(dx,dy)||1;look[0]=dx/m;look[1]=dy/m;o.look=look}
  o.hold=t.carry||t.hold||null;o.tool=job&&tools[t.anim]||t.tool||null;o.shadow=true;o.lean=S.tilt||0;
  const f=t.outfit;outfit.kerchief=f&&f.kerchief||(SN.save&&SN.save.d&&SN.save.d.kerchief)||'dots';outfit.hat=t.hat||f&&f.hat||null;outfit.moustache=t.moustache||f&&f.moustache||null;outfit.coat=t.coat||f&&f.coat||null;o.outfit=outfit;
  if(animal[who]&&SN.animals&&SN.animals.draw){o.wear=t.wear||null;SN.animals.draw(x,who,t.x,t.y,o)}else SN.cast.draw(x,who,t.x,t.y,o)}
/* standing scenery is copied pixel on pixel too */
let direct=null;
function still(x,c,t){let p=c.props[t.id];const q=c.q;if(!p){const w=canvas(Math.ceil(t.w*q),Math.ceil(t.h*q)),g=w.getContext('2d');g.scale(q,q);g.translate(t.ax,t.ay);t.paint(g);p=c.props[t.id]=w}
  const V=SN.view;x.save();x.setTransform(1,0,0,1,Math.round(V.ox*V.dpr+(t.x-t.ax)*q),Math.round(V.oy*V.dpr+(t.y-t.ay)*q));x.drawImage(p,0,0);x.restore()}
function thing(x,S,t,clock,P){if(t.paint){if(direct){still(x,direct,t);if(t.live)t.live(x,S,clock);return}
    const s=SN.spr(P.id+'/prop/'+t.id,t.w,t.h,t.ax,t.ay,t.paint);SN.put(x,s,t.x,t.y);if(t.live)t.live(x,S,clock);return}
  switch(t.type){
    case'station':SN.stations.draw(x,S,t,clock);return;
    case'item':iopt.v=t.v;iopt.age=S.t-t.born;iopt.glint=t.glint||0;iopt.clock=clock;iopt.t=t;SN.items.mess(x,t.k,t.x,t.y,iopt);return;
    case'pop':if(SN.items.pop)SN.items.pop(x,S,t,clock);else if(t.who)person(x,S,t,clock);else{iopt.v=t.v;iopt.age=S.t-t.born;SN.items.mess(x,t.k,t.x,t.y,iopt)}return;
    default:person(x,S,t,clock)}}

/* ---------- never lit ---------- */
const PINK='#F45F8A',SUN='#FFC936';
const badge=(i,hot)=>SN.spr('render/q'+i+(hot?'h':''),18,18,9,9,x=>{K.contact(x,0,1.4,8,7,.4);K.el(x,0,0,6.4,6.4,K.rad(x,-2,-2.6,10,[0,hot?'#FFE9A0':'#FF9FB8'],[.55,hot?SUN:PINK],[1,hot?'#E89A1E':'#C9376B']),'#FFF6E6',1.4);K.el(x,0,0,7.2,7.2,null,'#4A1F3D',.7);
  x.fillStyle=hot?'#4A1F3D':'#fff';x.font='900 '+(i>9?7.5:9)+'px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(i,0,.6)});
const aim=()=>SN.spr('render/aim',44,20,22,10,x=>{for(const[w,c,a]of[[4.4,'#FFF6E6',.35],[2.2,SUN,1]]){x.globalAlpha=a;K.el(x,0,0,17,6.6,null,c,w)}});
function dial(x,X,Y,p){x.lineCap='round';x.beginPath();x.arc(X,Y,7.4,0,6.2832);x.fillStyle='rgba(74,31,61,.78)';x.fill();x.lineWidth=3;x.strokeStyle='rgba(255,246,230,.35)';x.beginPath();x.arc(X,Y,4.9,0,6.2832);x.stroke();
  x.strokeStyle=SUN;x.beginPath();x.arc(X,Y,4.9,-1.5708,-1.5708+6.2832*p);x.stroke()}
const H=who=>SN.cast.H(who);
/* where the bubble or mark of a thing goes */
const spot=[0,0];
function markAt(S,t){const P=S.P;if(t.type==='station'){const d=P.stations[t.id];spot[0]=t.x+d.hit[0]+(d.size?Math.min(16,d.size[0]*.42):12);spot[1]=t.y+d.hit[1]-Math.min(16,(d.size?d.size[1]:28)*.42)}
  else if(t.type==='npc'||t.who){spot[0]=t.x+13;spot[1]=t.y-H(t.who)*.86}else{spot[0]=t.x+11;spot[1]=t.y-17}}
function unlit(x,S,clock){const P=S.P,A=P.art,V=SN.view,l=Math.max(-40,-V.ox/V.k)+15,r=Math.min(440,(V.vw-V.ox)/V.k)-15;
  const f=S.q[0];if(f&&S.phase!=='over'){x.globalAlpha=.6+.25*Math.sin(clock*5);const d=f.type==='station'?P.stations[f.id]:null,k=1+.05*Math.sin(clock*5);SN.put(x,aim(),f.x,d&&d.z?d.z+2:f.y+1,{sx:k,sy:k});x.globalAlpha=1}
  if(A.over)A.over(x,S,clock);
  for(let i=0;i<n;i++){const t=list[i];if(t.paint||t===S.n)continue;
    if(t.bubble){const d=t.type==='station'?P.stations[t.id].bub:null,bx=SN.clamp(t.x+(d?d[0]:0),l,r),by=t.y+(d?d[1]:-H(t.who||'dasha')-15);bopt.ring=t.ring||0;bopt.col=t.ringCol||null;bopt.shape=t.shape||null;bopt.clock=clock;SN.items.bubble(x,bx,by,t.bubble,bopt)}
    else if(t.ring>0&&t.ring<1){if(t.type==='station'){const d=P.stations[t.id];dial(x,t.x+d.hit[0],t.y+d.hit[1]-(d.size?d.size[1]*.5:14)-8,t.ring)}else dial(x,t.x,t.y-(t.who?H(t.who)+10:26),t.ring)}}
  for(let i=S.q.length-1;i>=0;i--){const t=S.q[i];markAt(S,t);SN.put(x,badge(i+1,i===0),spot[0],spot[1]+(i?0:Math.sin(clock*4)*.8))}}

/* ---------- the frame ---------- */
function watch(){const now=performance.now(),d=now-prev;prev=now;if(d>250||d<=0){sum=cnt=0;return}sum+=d;cnt++;
  if(sum>2000){const a=sum/cnt;sum=cnt=0;if(a>20&&SN.render.low<2){SN.render.low++;SN.emit('slow',{level:SN.render.low,ms:a})}}}
function field(x,S,clock,P,A){n=0;
  for(const id in S.st){const st=S.st[id],d=P.stations[id];push(st,d&&d.z||st.y)}
  for(const t of S.items)push(t,t.z||t.y);for(const t of S.npc)if(!t.hidden)push(t,t.z||t.y+.1);for(const t of S.pops||[])push(t,t.z||t.y);if(!S.n.hidden)push(S.n,S.n.z||S.n.y+.15);
  if(A.props)for(const t of A.props)if(!t.when||t.when(S))push(t,t.z||t.y);
  for(let i=0;i<n;i++)thing(x,S,list[i],clock,P)}
/* The bars lie over the picture. Where there is air above the house, the picture moves up until the garden
   (y 612) clears the bottom bar; the first floor (y 52) never goes under the top bar. main.js sets
   SN.view.oy when the size changes and reads it for taps, so moving it here moves both. */
const BAR={top:48,bottom:52,garden:612,roof:52};
function settle(x){const V=SN.view;if(V.top!=null||V.settled===V.oy)return;   // V.top: main.js has already placed the picture between its bars
  const old=V.oy,want=V.vh-BAR.bottom-BAR.garden*V.k,low=BAR.top-BAR.roof*V.k;V.oy=Math.min(old,Math.max(want,low));V.settled=V.oy;if(V.oy!==old)x.translate(0,(V.oy-old)/V.k)}
function frame(x,S,clock=0){settle(x);const P=S.P,A=artOf(P),c=ready(P),L=SN.light.at(S.tod);if(!S.still)watch();
  SN.light.build(S,P,clock);
  const t=S.tilt||0;c.tilted=t;if(t){x.save();x.translate(200,310);x.rotate(t*(S.calm?.005:.028));x.scale(1+Math.abs(t)*.03,1+Math.abs(t)*.03);x.translate(-200,-310)}
  A.sky(x,S,L,clock);blit(x,c,c.base);if(A.live)A.live(x,S,clock);if(SN.home&&SN.home.travel)SN.home.travel(x,S,clock);
  direct=!t&&Math.abs(c.q-SN.view.k*SN.view.dpr)<.002?c:null;field(x,S,clock,P,A);direct=null;if(c.front)blit(x,c,c.front,c.tiles);
  SN.light.multiply(x,S,P);SN.light.glow(x,S,P,clock);unlit(x,S,clock);if(t)x.restore();SN.fx.draw(x)}

/* ---------- a piece of a place for a scene ---------- */
function blank(P,o){const st={};for(const id in P.stations){const d=P.stations[id];st[id]={id,type:'station',k:d.kind,x:d.x,y:d.y,room:d.room,state:'idle',n:0,t:0,d:0,dirty:0,ring:0,bubble:null}}
  const rooms={};for(const r of P.rooms)rooms[r.id]={n:0,shineAt:0,warm:o.warm||0};
  return Object.assign({id:'still',still:1,P,t:0,tod:o.tod||0,phase:'day',rnd:SN.rng(1),n:{x:-900,y:0,dir:1,hidden:1},who:'dasha',q:[],items:[],npc:[],pops:[],st,rooms,stats:{},m:{},dark:0,tilt:0,rain:0,spec:{x:{}},home:{},tools:{},vase:0},o.S||{})}
function picture(id,r,q,o={}){let P=SN.places[id];if(o.variant&&SN.places[id+'-'+o.variant])P=SN.places[id+'-'+o.variant];const A=artOf(P),S=blank(P,o),L=SN.light.at(S.tod),op=optOf(P,r);
  const mkc=()=>{const c=canvas(r.w*q,r.h*q),x=c.getContext('2d');x.scale(q,q);x.translate(-r.x,-r.y);return[c,x]},[out,x]=mkc(),[b,bx]=mkc();A.base(bx,op);
  const V=SN.view,old=V.q;if(o.sharp!==false&&q>old*1.15){SN.spr.free('');V.q=Math.min(q,5)}
  SN.light.build(S,P,0);A.sky(x,S,L,0);x.drawImage(b,r.x,r.y,r.w,r.h);b.width=0;if(A.live)A.live(x,S,0);field(x,S,0,P,A);
  if(!empty(A.front)){const[f,fx]=mkc();A.front(fx,optOf(P,r));x.drawImage(f,r.x,r.y,r.w,r.h);f.width=0}
  SN.light.multiply(x,S,P);SN.light.glow(x,S,P,0);if(V.q!==old){V.q=old;SN.spr.free('')}SN.light.drop();return out}

SN.stations.sleepers=true;
SN.render={BAR,frame,prepare,picture,low:0,
  drop(){if(cur)leave(cur.P);wipe(cur);wipe(job);cur=job=null},
  bytes(){let b=SN.light.bytes?SN.light.bytes():0;for(const c of[cur,job])if(c){b+=c.base.width*c.base.height*4;if(c.front)b+=c.front.width*c.front.height*4;for(const k in c.props)b+=c.props[k].width*c.props[k].height*4}const A=cur&&cur.P.art;return b+(A&&A.bytes?A.bytes():0)}};
})(globalThis.SN=globalThis.SN||{});
