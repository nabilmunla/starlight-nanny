/* Particles, floating words and the rewards.

   SN.fx.add(kind,X,Y,{n,k,delay})   one of KIND below; n = how many, k = size
   SN.fx.word(text,X,Y,col)      a floating word (numbers fly up, sentences stay a little longer)
   SN.fx.sweep(S,roomId)         the band of light over a shining room
   SN.fx.fly(sprite,X,Y,tx,ty,sec,k,delay)   one thing flying in a bow from here to there
   SN.fx.step(dt)  SN.fx.draw(x)  SN.fx.clear()   SN.fx.calm=true: hardly any movement (reduced motion does it by itself)

   SN.fx.lights=false            when the renderer wants to draw glowing finds and the rims in the dark itself

   How rewards should feel: like a warm room, not like a fruit machine. Everything rises slowly, leans a
   little in the air and melts; nothing flashes, nothing counts up in front of the player, no confetti rain
   for work. A chore gives a breath of sparks and one small note; the chain adds a colour to the note,
   not a bang; a finished lullaby lets all its notes drift out through the house.

   No memory is made while playing: a fixed pool of particles, sprites for everything, words painted once. */
(function(SN){'use strict';
const K=SN.kit,MAX=240,POOL=[],WORDS=[],WMAX=16,TAU=6.2832,sin=Math.sin,cos=Math.cos,min=Math.min,rnd=Math.random;   // only for looks: the simulation has its own
for(let i=0;i<MAX;i++)POOL.push({on:false,s:'',x:0,y:0,vx:0,vy:0,g:0,drag:0,sway:0,ph:0,rot:0,vr:0,t:0,life:1,k:1,grow:0,a:1,add:false,spin:0,tx:0,ty:0,fly:false,x0:0,y0:0});
let next=0,live=0;const H=Object.create(null),bands=[];
const calmQ=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>SN.fx.calm||!!(calmQ&&calmQ.matches);

/* ================= sprites, round 0,0 ================= */
const {rad,lin,path,el}=K,INK=K.INK,b=()=>SN.items.brush;
const disc=(x,r,...s)=>{x.fillStyle=rad(x,0,0,r,...s);x.fillRect(-r,-r,2*r,2*r)};
const petal=(x,c)=>path(x,'M0 -3.4Q3.2 -1.6 1.6 2.4Q.6 3 0 2.2Q-.6 3 -1.6 2.4Q-3.2 -1.6 0 -3.4z',lin(x,0,-3,0,3,[0,SN.lt(c,.5)],[1,c]),SN.dk(c,.35),.4);
const NOTE=['#F45F8A','#F07F5A','#F2B632','#5AA85C','#2FA9AE','#5B7FD0','#8A5CC0'];
const P={
  glim:[12,x=>{disc(x,5.4,[0,'rgba(255,244,200,.95)'],[.4,'rgba(255,226,150,.4)'],[1,'rgba(255,214,120,0)']);path(x,b().star(0,0,4.8,.2,4),'#FFFDF0')}],
  mote:[8,x=>disc(x,2.7,[0,'rgba(255,248,216,1)'],[.35,'rgba(255,232,168,.6)'],[1,'rgba(255,220,140,0)'])],
  star:[13,x=>path(x,b().star(0,0,5,.52),lin(x,0,-5,0,5,[0,'#FFF3B8'],[.5,'#FFD34E'],[1,'#F2AE30']),'#B9742A',.7)],
  coin:[13,x=>{el(x,0,0,4.8,4.8,rad(x,-1.4,-1.8,8,[0,'#FFF6CC'],[.45,'#FFD34E'],[1,'#E09A28']),INK,.9);path(x,b().star(0,.1,2.7,.5),'#FFF6D8')}],
  heart:[13,x=>{path(x,b().heart(0,0,4.6),rad(x,-1.6,-2,8,[0,'#FFC2D4'],[.5,'#F45F8A'],[1,'#D23C6E']),'#fff',1);path(x,'M-2.8 -1.6q.4 -1.4 1.6 -1.5',null,'rgba(255,255,255,.95)',.9)}],
  puff:[16,x=>disc(x,7.4,[0,'rgba(255,250,240,.9)'],[.5,'rgba(236,222,214,.5)'],[1,'rgba(220,204,204,0)'])],
  dust:[14,x=>disc(x,6.4,[0,'rgba(186,166,184,.9)'],[.5,'rgba(186,166,184,.45)'],[1,'rgba(186,166,184,0)'])],
  smoke:[18,x=>disc(x,8.4,[0,'rgba(88,76,102,.8)'],[.5,'rgba(88,76,102,.4)'],[1,'rgba(88,76,102,0)'])],
  steam:[18,x=>disc(x,8.4,[0,'rgba(255,255,255,.8)'],[.4,'rgba(255,255,255,.45)'],[.75,'rgba(236,230,246,.14)'],[1,'rgba(230,224,244,0)'])],
  drop:[8,x=>path(x,'M0 -3.4Q2.8 .4 0 2.6Q-2.8 .4 0 -3.4z',lin(x,-2,0,2,0,[0,'#D6F1FF'],[1,'#4DB0E6']),'#2C74A8',.6)],
  mud:[7,x=>el(x,0,0,2,1.6,'#8A5A3C',INK,.6)], crumb:[5,x=>el(x,0,0,1.2,1,'#D9A05A','#8E5A30',.4)],
  suds:[10,x=>{el(x,0,0,3.6,3.6,rad(x,-1,-1.2,5,[0,'rgba(255,255,255,.95)'],[.6,'rgba(205,238,250,.4)'],[1,'rgba(130,196,230,.8)']),'rgba(80,140,184,.7)',.5);el(x,-1.2,-1.3,.9,.9,'#fff')}],
  petal:[9,x=>petal(x,'#F7B6C8')], leaf:[12,x=>K.leaf(x,-4.6,0,9.2,5,{col:'#D9803A'})], green:[12,x=>K.leaf(x,-4.6,0,9.2,5,{col:'#6FB35C'})], feather:[14,x=>{x.rotate(.5);b().at(x,0,5,0,.62,SN.items.O.feather[4])}],
  snow:[8,x=>disc(x,3,[0,'#fff'],[.45,'rgba(255,255,255,.8)'],[1,'rgba(235,242,255,0)'])],
  zzz:[12,x=>{for(const[w,c]of[[2.8,'#4A4488'],[1.2,'#E6E9FF']])path(x,'M-2.6 -3H2.6L-2.6 3H2.6',null,c,w)}],
  gleam:[60,x=>disc(x,29,[0,'rgba(255,226,150,.5)'],[.35,'rgba(255,212,120,.2)'],[1,'rgba(255,200,110,0)'])],
  flash:[90,x=>disc(x,44,[0,'rgba(255,255,246,1)'],[.18,'rgba(255,252,230,.7)'],[.5,'rgba(255,246,214,.18)'],[1,'rgba(255,250,224,0)'])],
  ring:[30,x=>{for(const[w,a]of[[3.4,.2],[1.5,.9]])el(x,0,0,12,12,null,`rgba(255,244,206,${a})`,w)}],
  ripple:[34,x=>{for(const[w,a]of[[2.4,.25],[1,.85]])el(x,0,0,14,4.6,null,`rgba(214,242,255,${a})`,w)}],
  bang:[12,x=>{for(const[w,c]of[[3,INK],[1.4,'#FFC936']])for(const a of[-.7,0,.7])path(x,`M${sin(a)*2} ${2-cos(a)*2}L${sin(a)*5} ${2-cos(a)*6}`,null,c,w)}],
  scrib:[14,x=>path(x,'M-4 .6Q-5 -4 0 -4Q5 -4 4 0Q3 3.6 -.4 3Q-3 2.4 -2 -.2Q-.6 -2 1.4 -1',null,'#6B5A78',1.5)],
  tear:[8,x=>path(x,'M0 -3Q2.4 .2 0 2.2Q-2.4 .2 0 -3z','#8FD2F4','#2C74A8',.6)]};
NOTE.forEach((c,i)=>{P['note'+i]=[15,x=>{const two=i%2;for(const[w,k]of[[2.6,'#fff'],[1.3,SN.dk(c,.25)]])path(x,two?'M-1 3V-4.6L4 -5.6V1.6':'M1.4 3V-5Q4.4 -4 4 -1.4',null,k,w);for(const[X,Y]of two?[[-2.4,3.2],[2.6,1.8]]:[[-.2,3.2]])el(x,X,Y,2.4,1.9,rad(x,X-.7,Y-.7,3.4,[0,SN.lt(c,.6)],[.6,c],[1,SN.dk(c,.2)]),'#fff',.8)}]});
['#F58FB4','#FFD34E','#7CC0E8','#8ACB8A','#C3A0E8','#F6A06A'].forEach((c,i)=>P['conf'+i]=[6,x=>K.rr(x,-1.8,-1.2,3.6,2.4,.5,c)]);
['#F7A8C0','#FFE08A','#9BD0F2'].forEach((c,i)=>P['fire'+i]=[8,x=>disc(x,3.6,[0,SN.lt(c,.5)],[.3,SN.alpha(c,.8)],[1,SN.alpha(c,0)])]);
const spr=n=>H[n]||(H[n]=(p=>SN.spr('fx/'+n,p[0],p[0],p[0]/2,p[0]/2,p[1],p[0]>28?1:0))(P[n]));

/* ================= the pool ================= */
let last=POOL[0];
function one(s,X,Y,vx,vy,life,k){let p=null;for(let i=0;i<MAX;i++){next=(next+1)%MAX;if(!POOL[next].on){p=POOL[next];break}}if(!p){next=(next+1)%MAX;p=POOL[next]}
  if(!p.on)live++;p.on=true;p.s=s;p.x=p.x0=X;p.y=p.y0=Y;p.vx=vx;p.vy=vy;p.life=life;p.k=k==null?1:k;p.t=0;p.g=0;p.drag=0;p.sway=0;p.ph=rnd()*TAU;p.rot=0;p.vr=0;p.grow=0;p.a=1;p.add=false;p.fly=false;p.spin=0;return last=p}
const r=(a,c)=>a+rnd()*(c-a);
/* each kind: how many by default, and what one of them does */
const KIND={
  sparkle:[5,(X,Y,i,n,o)=>{const a=i/n*TAU+r(-.4,.4),v=r(14,26),p=one(i%2?'mote':'glim',X+cos(a)*4,Y-7+sin(a)*3,cos(a)*v,sin(a)*v*.6-9,r(.55,.95),r(.6,1.05)*(o.k||1));p.drag=2.6;p.g=-7;p.vr=r(-1.5,1.5);p.add=true}],
  glitter:[10,(X,Y,i,n,o)=>{const w=o.w||30,h=o.h||20,p=one(rnd()<.4?'glim':'mote',X+r(-w,w),Y+r(-h,h),0,r(-9,-3),r(.9,1.9),r(.4,.95));p.t=-r(0,.9);p.sway=5;p.add=true}],
  note:[1,(X,Y,i,n,o)=>{const p=one('note'+(((o.i==null?rnd()*7:o.i)%7+7)%7|0),X+(n>1?r(-8,8):0),Y-14,r(-4,4),-r(19,25),r(1.25,1.6),(o.k||1)*.95);p.sway=11;p.drag=.35;p.t=-i*.09}],
  coin:[1,(X,Y,i,n)=>{const p=one('coin',X+(i-(n-1)/2)*7,Y-12,(i-(n-1)/2)*7,-r(34,44),r(.75,.95),.95);p.g=62;p.t=-i*.07;p.spin=1}],
  heart:[1,(X,Y,i,n,o)=>{const p=one('heart',X+(n>1?r(-9,9):0),Y,r(-3,3),-r(15,23),r(1.2,1.7),r(.8,1.05)*(o.k||1));p.sway=8;p.t=-i*.12;p.grow=.12}],
  star:[3,(X,Y,i,n,o)=>{const a=-1.57+(i-(n-1)/2)*.7,p=one('star',X,Y-10,cos(a)*24,sin(a)*34,r(.9,1.2),(o.k||1)*r(.7,1));p.g=26;p.drag=.7;p.vr=r(-2,2)}],
  dust:[4,(X,Y,i,n,o)=>{const s=i%2?1:-1,p=one('dust',X+s*r(2,8),Y-r(0,3),s*r(8,20),-r(3,9),r(.45,.75),r(.5,.9)*(o.k||1));p.drag=2.4;p.grow=.9;p.a=.75}],
  puff:[5,(X,Y,i,n,o)=>{const a=i/n*TAU,p=one('puff',X+cos(a)*4,Y-5+sin(a)*2,cos(a)*r(12,22),sin(a)*9-5,r(.4,.7),r(.6,1)*(o.k||1));p.drag=2.6;p.grow=.8;p.a=.9}],
  smoke:[4,(X,Y,i)=>{const p=one('smoke',X+r(-4,4),Y,r(-4,4),-r(16,26),r(1,1.7),r(.6,.9));p.sway=6;p.grow=1;p.t=-i*.1;p.a=.85}],
  steam:[3,(X,Y,i)=>{const p=one('steam',X+r(-3,3),Y,r(-2,2),-r(12,18),r(.8,1.3),r(.5,.8));p.sway=5;p.grow=.8;p.t=-i*.12;p.a=.8}],
  splash:[7,(X,Y,i,n,o)=>{const a=-1.57+r(-1,1),v=r(28,52),p=one('drop',X+r(-5,5),Y-3,cos(a)*v,sin(a)*v,r(.4,.62),r(.6,1.05)*(o.k||1));p.g=150}],
  mud:[4,(X,Y)=>{const a=-1.57+r(-1,1),p=one('mud',X,Y-2,cos(a)*28,sin(a)*32,r(.3,.45),r(.7,1.1));p.g=150}],
  crumbs:[6,(X,Y)=>{const p=one('crumb',X+r(-6,6),Y,r(-16,16),-r(12,30),r(.4,.6),r(.7,1.2));p.g=130}],
  suds:[6,(X,Y,i,n,o)=>{const p=one('suds',X+r(-10,10),Y-r(4,12),r(-5,5),-r(8,17),r(1,1.9),r(.45,1.05)*(o.k||1));p.sway=7;p.t=-i*.05}],
  petal:[1,(X,Y)=>{const p=one('petal',X,Y,r(5,14),r(7,13),r(4,6),r(.8,1.2));p.sway=13;p.vr=r(-1.6,1.6)}],
  leaf:[1,(X,Y)=>{const p=one('leaf',X,Y,r(6,17),r(11,19),r(3.4,5),r(.8,1.2));p.sway=16;p.vr=r(-2,2)}],
  leaves:[6,(X,Y)=>{const a=r(-2.8,-.3),p=one('green',X+r(-8,8),Y-8,cos(a)*28,sin(a)*32,r(.7,1.1),r(.7,1.1));p.g=66;p.drag=1.2;p.vr=r(-5,5)}],
  feather:[3,(X,Y)=>{const p=one('feather',X+r(-5,5),Y-10,r(-14,14),-r(8,20),r(1.4,2.1),r(.6,.85));p.g=24;p.drag=1.6;p.sway=14;p.vr=r(-1.5,1.5)}],
  snow:[1,(X,Y)=>{const p=one('snow',X,Y,r(-4,4),r(13,22),r(5,8),r(.5,1.2));p.sway=8}],
  zzz:[1,(X,Y,i)=>{const p=one('zzz',X,Y,5,-9,2.1,.6);p.sway=4;p.grow=.55;p.t=-i*.55}],
  gleam:[1,(X,Y,i,n,o)=>{const p=one('gleam',X,Y,0,0,.8,o.k||1);p.grow=.3;p.a=.8;p.add=true}],
  ring:[1,(X,Y,i,n,o)=>{const p=one('ring',X,Y,0,0,.6,(o.k||1)*.45);p.grow=1.5;p.a=.85;p.add=true}],
  ripple:[2,(X,Y,i,n,o)=>{const p=one('ripple',X,Y,0,0,.8,(o.k||1)*.4);p.grow=1.6;p.t=-i*.18}],
  flash:[1,(X,Y)=>{const p=one('flash',X,Y,0,0,.42,1);p.grow=.25;p.add=true;p.a=calm()?.35:.85}],
  bang:[1,(X,Y)=>{const p=one('bang',X,Y,0,-5,.55,1.1);p.grow=.3}],
  scribble:[1,(X,Y)=>{const p=one('scrib',X,Y,0,-10,.9,.9);p.vr=2.5}],
  tear:[2,(X,Y,i)=>{const s=i%2?1:-1,p=one('tear',X+s*5,Y,s*16,-15,.55,.9);p.g=95}],
  confetti:[18,(X,Y)=>{const p=one('conf'+(rnd()*6|0),X+r(-10,10),Y,r(-32,32),-r(36,68),r(1.5,2.4),r(.8,1.3));p.g=50;p.drag=1.3;p.sway=11;p.vr=r(-6,6)}],
  firework:[22,(X,Y,i,n,o)=>{const a=i/n*TAU,v=o.v||r(34,42),p=one('fire'+((o.i||0)%3),X,Y,cos(a)*v,sin(a)*v,r(1,1.5),r(.8,1.2));p.drag=1.6;p.g=15;p.add=true}]};
const NONE={};
function add(kind,X,Y,o){o=o||NONE;const d=KIND[kind];if(!d)return;let n=o.n||d[0];if(calm())n=Math.max(1,Math.ceil(n*.35));if(SN.render&&SN.render.low>1&&n>3)n=Math.ceil(n*.6);
  for(let i=0;i<n;i++){d[1](X,Y,i,n,o);if(o.delay)last.t-=o.delay}}
/* one sprite flying in a bow to a place */
function fly(s,X,Y,tx,ty,sec,k,delay){if(!P[s])return;const p=one(s,X,Y,0,0,sec,k);p.fly=true;p.tx=tx;p.ty=ty;p.t=-(delay||0)}

/* ================= words ================= */
const wk=Object.create(null);let wn=0,pen=null;
function wordSprite(s,c){const key=c+s;let h=wk[key];if(h)return h;if(++wn>90){for(const w of WORDS)w.on=false;for(const k in wk)delete wk[k];SN.spr.free('word/');wn=1}
  const num=/^[+−-]?\d+$/.test(s),px=num?12:s.length>18?7.6:8.6;pen=pen||document.createElement('canvas').getContext('2d');pen.font=`900 ${px*10}px Rubik,sans-serif`;const w=pen.measureText(s).width/10,W=w+(num?10:14);
  return wk[key]={w,num,s:SN.spr('word/'+key,W,px+13,W/2,(px+13)/2,x=>{x.font=`900 ${px}px Rubik,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
    if(!num){K.rr(x,-w/2-5,-px*.5-3.4,w+10,px+6.8,5.4,'rgba(255,248,232,.96)',INK,1);x.fillStyle=c==='#fff'?INK:SN.dk(c,.35);x.fillText(s,0,.5);return}
    x.strokeStyle=INK;x.lineWidth=3.6;x.strokeText(s,0,.6);x.fillStyle=lin(x,0,-px*.5,0,px*.5,[0,SN.lt(c,.75)],[.55,c],[1,SN.dk(c,.12)]);x.fillText(s,0,.6)})}}
const E2=[0,400],edge=()=>{const V=SN.view;if(V&&V.k){E2[0]=Math.max(-40,-V.ox/V.k);E2[1]=min(440,(V.vw-V.ox)/V.k)}return E2};
function word(s,X,Y,c='#fff'){s=String(s);const h=wordSprite(s,c);let slot=null;
  if(!h.num)for(const w of WORDS)if(w.on&&w.h===h&&w.t<1.2){w.t=Math.min(w.t,.3);return}          // the same sentence is not said twice
  /* words never lie on one another: the newer one starts higher */
  for(const w of WORDS)if(w.on&&!w.gone&&Math.abs(w.x-X)<(w.h.w+h.w)/2+4&&Math.abs(w.y-w.up-Y)<12)Y=w.y-w.up-13;
  for(const w of WORDS)if(!w.on){slot=w;break}if(!slot){if(WORDS.length<WMAX)WORDS.push(slot={});else{slot=WORDS[0];for(const w of WORDS)if(w.t>slot.t)slot=w}}
  slot.on=true;slot.h=h;slot.t=0;slot.up=0;slot.gone=false;const e=edge(),half=h.w/2+7;slot.x=half*2>e[1]-e[0]?200:min(Math.max(X,e[0]+half),e[1]-half);slot.y=Math.max(Y,-20);slot.life=h.num?1.15:min(2.8,1.2+s.length*.035)}

/* ================= a shining room ================= */
const bandSpr=()=>H.band||(H.band=SN.spr('fx/band',70,10,35,5,x=>{x.fillStyle=lin(x,-35,0,35,0,[0,'rgba(255,214,130,0)'],[.36,'rgba(255,210,126,.2)'],[.5,'rgba(255,226,160,.5)'],[.64,'rgba(255,210,126,.2)'],[1,'rgba(255,214,130,0)']);x.fillRect(-35,-5,70,10)},1));
function sweep(S,id){const R=S.P.rooms.find(q=>q.id===id);if(!R)return;if(bands.length>5)bands.shift();bands.push({R,t:0});const n=calm()?4:15;
  for(let i=0;i<n;i++){const u=rnd(),p=one(i%3?'mote':'glim',R.x+8+u*(R.w-16),R.y+R.h*(.25+rnd()*.65),0,-r(4,10),r(1.2,2.1),r(.5,1));p.t=-(.15+u*.8);p.sway=6;p.add=true}}

/* ================= every frame ================= */
let cur=null,time=0;
function step(dt){time+=dt;if(live)for(let i=0;i<MAX;i++){const p=POOL[i];if(!p.on)continue;p.t+=dt;if(p.t<0)continue;if(p.t>=p.life){p.on=false;live--;continue}
    if(p.fly)continue;if(p.drag){const q=Math.exp(-p.drag*dt);p.vx*=q;p.vy*=q}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt}
  for(const w of WORDS)if(w.on){w.t+=dt;if(w.t>=w.life)w.on=false;else{w.up=(w.h.num?15:7)*SN.ease.out(min(1,w.t/w.life*1.4));w.gone=w.t>w.life*.7}}
  for(let i=bands.length-1;i>=0;i--)if((bands[i].t+=dt)>1.35)bands.splice(i,1)}
const o1={sx:1,sy:1,rot:0,a:1};
function pass(x,added){for(let i=0;i<MAX;i++){const p=POOL[i];if(!p.on||p.t<0||p.add!==added)continue;const u=p.t/p.life;let X=p.x,Y=p.y,k=p.k*(1+p.grow*u);
    if(p.fly){const e=SN.ease.io(u);X=p.x0+(p.tx-p.x0)*e+sin(u*9+p.ph)*4;Y=p.y0+(p.ty-p.y0)*e-sin(u*3.1416)*20;k*=1-.35*u}else if(p.sway)X+=sin(p.t*2.4+p.ph)*p.sway*min(1,p.t);
    const pop=p.t<.22?SN.ease.back(p.t/.22):1;o1.sx=k*pop*(p.spin?Math.abs(cos(p.t*7))*.8+.2:1);o1.sy=k*pop;o1.rot=p.rot;o1.a=p.a*min(1,p.t/.12)*min(1,(1-u)*2.6);SN.put(x,spr(p.s),X,Y,o1)}}
/* light that the night must not swallow: things that glow, and the warm edge of messes when the lights are out */
function lights(x,S){for(const t of S.pops)if(t.glow)SN.items.aura(x,t,time);if(!(S.dark>.15))return;const al=min(1,S.dark*1.3)*(.78+.12*sin(time*2.4));for(const t of S.items){ro.v=t.v;ro.a=over(S.n,t)||S.npc.some(p=>over(p,t))?al*.2:al;SN.items.rim(x,t.k,t.x,t.y,ro)}}
/* somebody stands in front of it */
const over=(p,t)=>!p.hidden&&p.y>t.y&&p.y-t.y<46&&Math.abs(p.x-t.x)<17;
const ro={v:0,a:1};
function draw(x){if(cur&&SN.fx.lights&&x.canvas.id==='g'&&cur.phase!=='over')lights(x,cur);
  if(bands.length||live){x.save();x.globalCompositeOperation='lighter';
    for(const b of bands){const R=b.R,u=b.t/1.35,e=SN.ease.io(u);x.save();x.beginPath();x.rect(R.x,R.y,R.w,R.h);x.clip();x.translate(R.x-40+(R.w+80)*e,R.y+R.h/2);x.transform(1,0,-.35,1,0,0);o1.sx=1.25;o1.sy=R.h/8;o1.rot=0;o1.a=.62*sin(u*3.1416);SN.put(x,bandSpr(),0,0,o1);x.restore()}
    pass(x,true);x.restore();pass(x,false)}
  for(const w of WORDS)if(w.on){const u=w.t/w.life,p=w.t<.24?SN.ease.back(w.t/.24):1;o1.sx=o1.sy=.4+.6*p;o1.rot=0;o1.a=min(1,(1-u)*3.6);SN.put(x,w.h.s,w.x,w.y-w.up,o1)}}
function clear(){for(const p of POOL)p.on=false;for(const w of WORDS)w.on=false;bands.length=0;live=0}

SN.fx={add,word,sweep,fly,step,draw,clear,calm:false,lights:true,kinds:Object.keys(KIND),get live(){return live}};

/* ================= what the game says, and what is seen of it ================= */
if(typeof document==='undefined')return;
const on=SN.on,H1=w=>SN.cast&&SN.cast.H?SN.cast.H(w):56;
const topOf=th=>{if(!th)return 0;if(th.type==='station'){const z=SN.stations.size[th.k];return min(46,(z?z[1]:30)*.75)}return th.who?H1(th.who)*.8:18};
const headX=S=>S.n.x,headY=S=>S.n.y-H1(S.who);
/* the traces of the work itself */
const WORK={puddle:['suds',5],sand:['dust',5],mud:['suds',4],dust:['puff',4],shards:['sparkle',4],tub:['suds',9],bed:['feather',2],vanity:['puff',5],washer:['suds',4],dish:['suds',7],sink:['suds',6],bowl:['crumbs',6],perch:['crumbs',6],bin:['dust',3],wardrobe:['puff',3],toys:['puff',3],ball:['puff',3]};
const wo={n:1},no={i:0,n:1,k:1},co={n:1};
on('begin',({S})=>{cur=S});
on('chore',({thing:t,coins,note,n})=>{if(!t)return;const y=t.y-topOf(t),w=WORK[t.k];
  if(w&&!t.who){wo.n=w[1];add(w[0],t.x,t.y-(t.type==='station'?topOf(t)*.5:2),wo)}
  add('sparkle',t.x,y+6);if(note!=null){no.i=note;no.k=1;add('note',t.x-(coins?8:0),y+2,no)}
  if(coins){word('+'+coins,t.x+7,y-4,'#FFC936');if(n>1){co.n=min(4,n);add('coin',t.x,y+4,co)}}});
on('pay',({S,n,thing})=>{const X=thing?thing.x:headX(S),Y=thing?thing.y-topOf(thing)-14:headY(S)-10;word(n>0?'+'+n:'−'+-n,X,Y,n>0?'#FFC936':'#F07F5A');if(n>0){co.n=min(5,1+(n>>1));add('coin',X,Y+16,co)}});
/* the chain: a wreath of notes, never a noise */
on('chain',({S,n})=>{if(n!==8&&n!==16)return;const X=headX(S),Y=headY(S),m=n===8?5:8;for(let i=0;i<m;i++){no.i=i;no.k=.9;add('note',X,Y+14,no);last.vx=(i-(m-1)/2)*9;last.t=-i*.07}add('gleam',X,Y+16)});
on('chainfull',({S})=>{const X=headX(S),Y=headY(S),m=calm()?8:33;add('gleam',X,Y+18,{k:1.8});for(let i=0;i<m;i++){const a=i/m*TAU;fly('note'+i%7,X+r(-12,12),Y+10,200+cos(a)*(110+i*2),Math.max(-30,Y-70-(i%5)*34),r(3,4.4),r(.9,1.2),i*.09)}add('heart',X,Y+4,{n:3})});
on('shine',({S,room})=>sweep(S,room));
on('soothed',({npc})=>npc&&add('heart',npc.x,npc.y-H1(npc.who),{n:2}));
on('tantrum',({npc})=>npc&&add('scribble',npc.x,npc.y-H1(npc.who)-6));
on('pick',({thing:t})=>t&&add('puff',t.x,t.y-(t.type==='station'?topOf(t)*.6:0),{n:3,k:.7}));
on('spawn',({thing:t})=>{if(!t||t.type!=='item')return;const k=t.k;if(k==='puddle')add('splash',t.x,t.y,{n:5});else if(k==='mud')add('mud',t.x,t.y);else add('dust',t.x,t.y+1,{n:4,k:.8})});
on('machine',({st,state})=>{if(!st)return;const y=st.y-topOf(st);if(state==='done'){add('ring',st.x,y);add('steam',st.x,y-6)}else if(state==='run'&&st.k==='washer')add('splash',st.x,st.y-20,{n:4,k:.7});else if(state==='smoke')add('smoke',st.x,y-8,{n:3})});
on('burn',({thing:t})=>t&&add('smoke',t.x,t.y-46,{n:9}));
on('serve',({S})=>{for(const id in S.st)if(S.st[id].k==='table')add('heart',S.st[id].x,S.st[id].y-40,{n:3})});
on('feet',({ok,npc})=>npc&&(ok?add('sparkle',npc.x,npc.y,{n:4}):add('mud',npc.x,npc.y,{n:7})));
on('knock',({S,npc})=>{const R=npc&&S.P.rooms.find(q=>q.id===npc.room);if(!R)return;for(let i=0;i<7;i++){const p=one('dust',R.x+r(20,R.w-20),R.y+4,0,r(4,10),r(.9,1.5),r(.35,.7));p.g=30;p.a=.8}});
on('pap',({state,thing:t})=>{if(!t)return;if(state==='flash'||state==='shot')add('flash',t.x,t.y-20);else if(state==='wet'||state==='soaked')add('splash',t.x,t.y-18,{n:12});else add('leaves',t.x,t.y-8,{n:4})});
on('vase',({S,state})=>{const v=S&&S.P.vase;if(!v)return;if(state==='broken')add('dust',v.x,S.P.stations.vaseshelf?S.P.stations.vaseshelf.y:v.y,{n:8});else if(state==='saved')add('sparkle',v.x,v.y-4)});
on('disguise',({state,thing:t})=>{if(!t)return;if(state==='sneeze'||state==='caught'){add('dust',t.x,t.y-30,{n:9});add('bang',t.x,t.y-60)}});
on('correct',({ok,thing:t})=>t&&ok!=null&&add(ok?'sparkle':'dust',t.x,t.y-30));
on('find',({thing:t})=>{if(!t)return;add('gleam',t.x,t.y-10);add('star',t.x,t.y,{n:3})});
on('hen',({home,npc,thing})=>{const t=npc||thing;if(t)add('feather',t.x,t.y,{n:home?2:3})});
on('goal',({S})=>{add('gleam',headX(S),headY(S)+8);add('heart',headX(S),headY(S),{n:1,k:1.5})});
on('asleep',({npc})=>{if(npc)add('zzz',npc.x+8,npc.y-44,{n:3})});
on('faint',({S})=>{const g=S.npc.find(p=>p.who==='gloria');if(g)add('star',g.x,g.y-50,{n:4,k:.8})});
/* chapters 2 to 6 */
const near=t=>t&&t.y-topOf(t);
on('fuse',({ok,thing:t})=>{if(!t)return;add(ok?'sparkle':'bang',t.x,near(t));if(ok)add('gleam',t.x,near(t))});
on('gull',({state,npc:p})=>{if(p&&(state==='shoo'||state==='stole'))add('puff',p.x,p.y-8,{n:6})});
on('robot',({ate,npc:p})=>p&&(ate?add('puff',p.x,p.y-6,{n:4}):add('heart',p.x,p.y-14)));
on('tree',({S,state})=>{const t=Object.values(S.st).find(q=>q.k==='tree');if(!t)return;if(state==='fall')add('leaves',t.x,t.y-20,{n:9});else if(state==='saved')add('sparkle',t.x,t.y-50)});
on('deco',({S,left})=>{if(left)return;for(const t of S.pops)if(t.k==='garland')add('confetti',t.x,t.y,{n:7})});
on('midnight',({S})=>{for(let i=0;i<7;i++)add('firework',50+(i*83)%310,-10+(i*37)%70,{i,delay:i*.35,n:16});for(const p of S.npc)if(!p.asleep&&!p.hidden)add('confetti',p.x,p.y-50,{n:6})});
on('shove',({thing:t})=>t&&add('puff',t.x,t.y,{n:4,k:.8}));
on('inspect',({ok,npc:p})=>{if(p&&ok)add('star',p.x,near(p))});
on('guest',({state,npc:p})=>{if(p&&(state==='tea'||state==='gossip'))add('heart',p.x,near(p))});
on('stir',({S,level})=>{if(level<100)return;const p=S.npc.find(q=>q.who==='dasha'&&q.asleep)||S.npc.find(q=>q.asleep);if(p)add('bang',p.x,p.y-H1(p.who)*.7)});
on('refuse',({S,why})=>word(SN.t('say.'+why),S.n.x,S.n.y-H1(S.who)-10));
})(globalThis.SN=globalThis.SN||{});
