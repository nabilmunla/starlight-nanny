/* Sparks, bubbles, words in the house, the win wave; listens to the events by itself (ARCHITECTURE 4).
   Positions are units of the house. draw(x) stands on the transform of the house, words(x) on css px. */
(function(SN){'use strict';
const TAU=Math.PI*2,R=Math.random,sin=Math.sin,cos=Math.cos;

/* ================= sparks =================
   kind: n how many, sec life, v speed, up first push upwards, g weight, s size, drag */
const KIND={
  star:{n:7,sec:.62,v:46,up:16,g:30,s:1},glint:{n:1,sec:.5,v:0,up:0,g:0,s:1},puff:{n:8,sec:.6,v:44,up:8,g:-14,s:1},bubble:{n:5,sec:.95,v:20,up:20,g:-16,s:1},drop:{n:5,sec:.5,v:42,up:44,g:210,s:1},
  heart:{n:5,sec:1.15,v:22,up:30,g:-6,s:1},bolt:{n:2,sec:.4,v:26,up:14,g:0,s:1},feather:{n:3,sec:1.1,v:30,up:26,g:34,s:1},conf:{n:10,sec:1.9,v:70,up:110,g:130,s:1},ring:{n:1,sec:.42,v:0,up:0,g:0,s:1},leaf:{n:4,sec:.9,v:26,up:26,g:50,s:1},
  /* grain: sand that jumps into the hose; flash: the light of a camera */
  grain:{n:5,sec:.34,v:24,up:26,g:30,s:1},flash:{n:1,sec:.42,v:0,up:0,g:0,s:6},note:{n:1,sec:1.5,v:16,up:34,g:-8,s:1},flake:{n:6,sec:1.1,v:46,up:34,g:46,s:1},
  petal:{n:6,sec:1.5,v:34,up:30,g:26,s:1},juice:{n:5,sec:.5,v:44,up:40,g:200,s:1}};
const PETALS=['#E8557F','#FF9AB6','#F7A9BE','#FF8A5A'],COLS=['#FF5C86','#FFD02E','#3FA7F2','#4DC56A','#FF8A3C','#9A6BE0'];
const SIGN={
  star:c=>SN.spr('p/star'+c,26,26,13,13,x=>{/* a soft light and a sharp four-pointed star */const g=x.createRadialGradient(0,0,0,0,0,11);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.35,SN.iso.al(c,.42));g.addColorStop(1,SN.iso.al(c,0));x.fillStyle=g;x.fillRect(-12,-12,24,24);SN.iso.path('M0 -11Q1.2 -1.2 11 0Q1.2 1.2 0 11Q-1.2 1.2 -11 0Q-1.2 -1.2 0 -11z')(x);x.fillStyle=SN.iso.lt(c,.55);x.fill();x.beginPath();x.arc(0,0,2.6,0,TAU);x.fillStyle='#FFFFFF';x.fill()}),
  puff:c=>SN.spr('p/puff'+c,26,26,13,13,x=>{for(const[a,b,r]of[[0,0,7.4],[-4.4,-1,5],[4.4,-2,5.2],[2,4,5]]){x.beginPath();x.arc(a,b,r+.8,0,TAU);x.fillStyle='rgba(110,100,140,.55)';x.fill()}for(const[a,b,r]of[[0,0,7.4],[-4.4,-1,5],[4.4,-2,5.2],[2,4,5]]){x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=c;x.fill()}}),
  bubble:()=>SN.spr('p/bubble',18,18,9,9,x=>{const g=x.createRadialGradient(-2,-2,1,0,0,7.4);g.addColorStop(0,'rgba(255,255,255,.30)');g.addColorStop(.7,'rgba(170,225,255,.32)');g.addColorStop(1,'rgba(120,190,255,.75)');x.beginPath();x.arc(0,0,7,0,TAU);x.fillStyle=g;x.fill();x.strokeStyle='#FFFFFF';x.lineWidth=1.1;x.stroke();x.beginPath();x.ellipse(-2.8,-3,1.9,1.2,-.7,0,TAU);x.fillStyle='#FFFFFF';x.fill();x.beginPath();x.arc(3,3.2,.8,0,TAU);x.fill()}),
  drop:()=>SN.spr('p/drop',12,14,6,7,x=>{SN.iso.path('M0 -5.6Q3.8 0 3.6 2Q3 5 0 5Q-3 5 -3.6 2Q-3.8 0 0 -5.6z')(x);x.fillStyle='#4FC6F8';x.fill();x.strokeStyle='#1680B8';x.lineWidth=.9;x.stroke();x.beginPath();x.arc(-1.2,1.6,1,0,TAU);x.fillStyle='#FFFFFF';x.fill()}),
  heart:()=>SN.spr('p/heart',22,20,11,10,x=>{SN.iso.path('M0 8C-10 1 -8.6 -7 -4.2 -7C-1.8 -7 -.6 -5.6 0 -4C.6 -5.6 1.8 -7 4.2 -7C8.6 -7 10 1 0 8z')(x);x.fillStyle='#FF5C86';x.fill();x.strokeStyle='#A81E4A';x.lineWidth=1.2;x.stroke();x.beginPath();x.ellipse(-4.2,-3,1.7,1.2,-.7,0,TAU);x.fillStyle='#FFFFFF';x.fill()}),
  bolt:()=>SN.spr('p/bolt',16,20,8,10,x=>{SN.iso.path('M1.6 -8L-4.6 .6L-1 .6L-2.4 8L4.8 -1.8L1 -1.8L4 -8z')(x);x.fillStyle='#FFE04A';x.fill();x.strokeStyle='#A86A08';x.lineWidth=1.1;x.stroke()}),
  feather:()=>SN.spr('p/feather',20,16,10,8,x=>{SN.iso.path('M-7 4Q-4 -5 6.6 -6Q6 3 -4 4.4z')(x);x.fillStyle='#FFFFFF';x.fill();x.strokeStyle='#8C86A0';x.lineWidth=.9;x.stroke();x.beginPath();x.moveTo(-7.6,5.4);x.quadraticCurveTo(-2,0,4,-4);x.stroke()}),
  leaf:()=>SN.spr('p/leaf',16,12,8,6,x=>{SN.iso.path('M-6 2Q-2 -5 6 -3Q3 4 -6 2z')(x);x.fillStyle='#6CCB57';x.fill();x.strokeStyle='#2C6A34';x.lineWidth=.9;x.stroke()})};
SIGN.note=c=>SN.spr('p/note'+c,22,24,11,12,x=>{SN.iso.path('M-2 -8.6L7.4 -10L7.4 3.4Q7.2 6.4 4 6.4Q1.2 6 2 3.6Q3 1.8 5.2 2.2L5.2 -5.6L.2 -4.8L.2 6.4Q0 9.4 -3.2 9.4Q-6 9 -5.2 6.6Q-4.2 4.8 -2 5.2z')(x);x.lineJoin='round';x.strokeStyle='#FFFFFF';x.lineWidth=3.6;x.stroke();x.strokeStyle=SN.iso.dk(c,.55);x.lineWidth=1.6;x.stroke();x.fillStyle=c;x.fill()});
SIGN.flake=()=>SN.spr('p/flake',16,16,8,8,x=>{x.lineCap='round';for(const[c,w]of[['#6E98CF',3.2],['#FFFFFF',1.7]]){x.beginPath();for(let i=0;i<3;i++){const a=i*TAU/6+.2;x.moveTo(-cos(a)*5.4,-sin(a)*5.4);x.lineTo(cos(a)*5.4,sin(a)*5.4)}x.strokeStyle=c;x.lineWidth=w;x.stroke()}});
SIGN.petal=c=>SN.spr('p/petal'+c,14,14,7,7,x=>{SN.iso.path('M0 5.4Q-5.4 1 -3.4 -3Q-2 -5.4 0 -3.6Q2 -5.4 3.4 -3Q5.4 1 0 5.4z')(x);x.fillStyle=c;x.fill();x.strokeStyle=SN.iso.dk(c,.45);x.lineWidth=.9;x.stroke();x.beginPath();x.moveTo(-1.6,-1.6);x.quadraticCurveTo(-2,1,-.4,3);x.strokeStyle='rgba(255,255,255,.7)';x.stroke()});
SIGN.juice=()=>SN.spr('p/juice',12,14,6,7,x=>{SN.iso.path('M0 -5.6Q3.8 0 3.6 2Q3 5 0 5Q-3 5 -3.6 2Q-3.8 0 0 -5.6z')(x);x.fillStyle='#FFE14A';x.fill();x.strokeStyle='#A8760A';x.lineWidth=.9;x.stroke();x.beginPath();x.arc(-1.2,1.6,1,0,TAU);x.fillStyle='#FFFFFF';x.fill()});
SIGN.glint=SIGN.star;SIGN.grain=c=>SN.spr('p/grain'+c,8,8,4,4,x=>{x.beginPath();x.ellipse(0,0,2.3,1.7,.4,0,TAU);x.fillStyle=c;x.fill();x.strokeStyle='#A8763A';x.lineWidth=.7;x.stroke()});
const MAX=300,parts=[],spare=[];
/* o: n, col, s size, spread (units round the point), delay, v speed */
function add(kind,X,Y,o){o=o||{};const k=KIND[kind]||KIND.star,n=o.n||k.n;for(let i=0;i<n;i++){if(parts.length>=MAX)return;const p=spare.pop()||{},a=R()*TAU,e=(o.v||k.v)*(.35+R()*.8),w=o.spread||0;
  p.kind=kind;p.X=X+(R()-.5)*w*2;p.Y=Y+(R()-.5)*w;p.vx=cos(a)*e;p.vy=sin(a)*e*.6-k.up*(.6+R()*.7);p.g=k.g;p.t=-(o.delay||0)-(o.over?R()*o.over:0);p.sec=k.sec*(.75+R()*.5);p.s=k.s*(o.s||1)*(kind==='ring'?1:.7+R()*.55);p.col=o.col||(kind==='puff'?'#EFEBF5':kind==='petal'?PETALS[R()*4|0]:kind==='conf'?COLS[R()*COLS.length|0]:'#FFD84A');p.r=R()*TAU;parts.push(p)}}
function put(x,s,X,Y,k,a){OP.a=a;OP.sx=OP.sy=k;SN.put(x,s,X,Y,OP)}const OP={a:1,sx:1,sy:1};
/* rises out of the piece, stands there, and is gone */
let find=null;
function drawFind(x){const u=find.t/1.7,k=SN.calm?1:SN.ease.back(Math.min(1,u*4)),a=u>.8?(1-u)*5:1;x.save();x.globalAlpha=SN.clamp(a,0,1);x.translate(find.X,find.Y-20*Math.min(1,u*3));for(let i=0;i<10;i++){x.rotate(TAU/10);x.beginPath();x.moveTo(0,0);x.lineTo(-4.4,-27*k);x.lineTo(4.4,-27*k);x.closePath();x.fillStyle='rgba(255,246,196,.55)';x.fill()}x.beginPath();x.arc(0,0,15*k,0,TAU);x.fillStyle='rgba(255,253,238,.92)';x.fill();SN.kit.find(x,0,0,find.k,1.5*k);x.restore()}
function draw(x){if(wave)drawWave(x);for(let i=0;i<parts.length;i++){const p=parts[i];if(p.t<0)continue;const u=p.t/p.sec,k=p.kind;
    if(k==='ring'){x.globalAlpha=(1-u)*.9;x.strokeStyle=p.col;x.lineWidth=3.4*(1-u)+.6;x.beginPath();const r=p.s*(.35+.75*SN.ease.out(u));x.ellipse(p.X,p.Y,r,r*.56,0,0,TAU);x.stroke();x.globalAlpha=1;continue}
    if(k==='conf'){const c=cos(p.r+p.t*9);x.globalAlpha=u>.75?(1-u)*4:1;x.fillStyle=c>0?p.col:SN.iso.dk(p.col,.22);x.save();x.translate(p.X,p.Y);x.rotate(p.r+p.t*2.4);x.fillRect(-3*p.s,-2.2*p.s*Math.abs(c),6*p.s,4.4*p.s*Math.abs(c)+.4);x.restore();x.globalAlpha=1;continue}
    if(k==='flash'){put(x,SIGN.star('#FFFFFF'),p.X,p.Y,KIND.flash.s*(.5+.7*SN.ease.out(u)),(1-u)*.95);continue}
    if(k==='star'||k==='glint')put(x,SIGN.star(p.col),p.X,p.Y,p.s*Math.max(.05,sin(Math.min(1,u*1.05)*Math.PI))*.95,1);
    else if(k==='puff')put(x,SIGN.puff(p.col),p.X,p.Y,p.s*(.45+.75*SN.ease.out(u)),u<.3?1:(1-u)/.7);
    else if(k==='bubble')put(x,SIGN.bubble(),p.X+sin(p.r+p.t*7)*1.6,p.Y,p.s*(.4+.5*Math.min(1,u*4))*(u>.92?1.35:1),u>.92?.5:1);
    else put(x,SIGN[k](p.col),p.X+(k==='feather'||k==='heart'||k==='leaf'||k==='note'||k==='flake'||k==='petal'?sin(p.r+p.t*5)*3:0),p.Y,p.s*(k==='heart'?.55+.35*Math.min(1,u*5):.75),u>.65?(1-u)/.35:1)}if(find)drawFind(x)}

/* ================= words =================
   Rubik 900 italic with a hard gloss line, own dark edge, a little askew. o: col, big, pts (small points), say (a speech bubble),
   icon (a sign before it), line (the letters hang on a washing line and swing), keep (never outside the picture), delay */
const words=[];let ruler=null;
const wide=(t,f)=>{ruler=ruler||document.createElement('canvas').getContext('2d');ruler.font=f;return ruler.measureText(t).width};
const font=w=>w.say?'700 14px Rubik,sans-serif':'italic 900 '+(w.big===2?44:w.big?30:w.pts?17:21)+'px Rubik,sans-serif';
function word(text,X,Y,o){if(words.length>9)words.shift();const w=Object.assign({text:String(text),X,Y,t:0,col:'#FFC21E',big:0,sec:0},o);w.t=-(w.delay||0);w.sec=w.sec||(w.say?2:w.big===2?1.9:w.big?1.45:w.pts?.9:1.25);w.w=wide(w.text,font(w))+(w.icon?26:0);
  /* two at the same place: the new one goes below, the old ones make room */if(!w.pts)for(const q of words)if(!q.pts&&q.t<.75&&Math.abs(q.X-X)<70&&Math.abs(q.Y-w.Y)<(w.big||q.big?30:22))q.Y-=(w.big||q.big?31:23)/Math.max(.62,SN.cam.k||1);words.push(w)}
/* a washing line, W wide, that sags: rope(X) is its height there */
const rope=(W,X)=>{const u=2*X/W;return -14-9*u*u};
const peg=(x,X,Y)=>{x.save();x.translate(X,Y);x.rotate(X*.0012);x.beginPath();x.roundRect(-2.7,-6,5.4,15,1.7);x.fillStyle='#E9B26A';x.strokeStyle='#6B3E16';x.lineWidth=1.5;x.stroke();x.fill();x.beginPath();x.moveTo(0,3);x.lineTo(0,9);x.lineWidth=1.1;x.stroke();x.fillStyle='#9AA7B4';x.fillRect(-2.7,-1.2,5.4,2);x.restore()};
function washing(x,W){x.beginPath();for(let X=-W/2+3;X<=W/2-3;X+=6)x[X>-W/2+3?'lineTo':'moveTo'](X,rope(W,X));x.lineCap='round';x.strokeStyle='#5A4636';x.lineWidth=4;x.stroke();x.strokeStyle='#FFF6E0';x.lineWidth=2;x.stroke();
  const a=W/2-20,y=rope(W,a);SN.kit.sock(x,-a-1,y+13,'#4FC9F0',.12,1.9);
  x.save();x.translate(a,y+3);x.rotate(-.08);SN.iso.path('M-7 0Q0 5 7 0L15 6L11 13L8 11L8.5 26L-8.5 26L-8 11L-11 13L-15 6z')(x);x.fillStyle='#FFD34E';x.fill();x.strokeStyle='#8A5206';x.lineWidth=1.4;x.lineJoin='round';x.stroke();x.fillStyle='#FFFFFF';x.fillRect(-7.6,14,15.4,3);x.restore();
  peg(x,-a-1,y+1);peg(x,a-6,y+2);peg(x,a+6,y+1)}
/* the pictures of words: only the last ones are kept */
const kept=[];
const pic=w=>{const I=SN.iso,big=w.big,h=w.say?30:big===2?78:w.line?72:big?56:40,W=w.w+(w.say?26:w.line?112:big?60:30);return SN.spr('w/'+w.text+'/'+w.col+big+(w.say?'s':'')+(w.pts?'p':'')+(w.line?'l':''),W,h+(w.say?10:0),W/2,h/2,(x,me)=>{if(!kept.includes(me.key))kept.push(me.key);if(kept.length>12)SN.spr.free(kept.shift());x.font=font(w);x.textAlign='left';x.textBaseline='middle';x.lineJoin='round';
    if(w.say){x.beginPath();x.roundRect(-W/2+2,-h/2+2,W-4,h-5,10);x.moveTo(7,h/2-4);x.lineTo(0,h/2+6);x.lineTo(-6,h/2-4);x.closePath();x.fillStyle='#FFFFFF';x.strokeStyle='#4A3350';x.lineWidth=2.4;x.stroke();x.fill();x.fillStyle='#3B2A33';x.fillText(w.text,-w.w/2,0);return}
    const a=-w.w/2+(w.icon?26:0),r=big===2?22:big?15:w.pts?8.5:10.5,e=I.dk(w.col,.70),lw=big===2?10:big?8:w.pts?5:6.4;
    if(w.icon)SN.items.icon(x,w.icon,-w.w/2+10,0,24);
    /* one piece, or on the line every letter for itself: [text, left end, X, Y, how askew] */
    let at=a;const bits=w.line?[...w.text].map((c,i)=>{const b=x.measureText(c).width,X=at+b/2;at+=b;return[c,-b/2,X,rope(W,X)+16,i%2?.05:-.05]}):[[w.text,a,0,0,0]],each=f=>{for(const[t,l,X,Y,o]of bits){x.save();x.translate(X,Y);x.rotate(o);f(t,l);x.restore()}};if(w.line)washing(x,W);
    x.strokeStyle='rgba(30,14,44,.32)';x.lineWidth=lw;each((t,l)=>x.strokeText(t,l,2));x.strokeStyle='#FFFFFF';x.lineWidth=lw+2.4;if(big)each((t,l)=>x.strokeText(t,l,0));x.strokeStyle=e;x.lineWidth=lw;each((t,l)=>x.strokeText(t,l,0));
    x.fillStyle=I.grad(x,[0,-r*.8],[0,r*.8],[0,I.lt(w.col,.86)],[.47,I.lt(w.col,.40)],[.49,w.col],[1,I.dk(w.col,.12)]);each((t,l)=>x.fillText(t,l,0));
    if(w.line)for(let i=0;i<4;i++){const b=bits[Math.round(i*(bits.length-1)/3)];peg(x,b[2],b[3]-14)}},Math.min(3,Math.max(2,SN.cam.dpr||2)))};
function drawWords(x){const V=SN.cam;for(let i=0;i<words.length;i++){const w=words[i];if(w.t<0)continue;const u=w.t/w.sec,s=pic(w),h=s.w/2+4;let X=(w.X-V.x)*V.k+V.ox,Y=(w.Y-V.y)*V.k+V.oy;
    if(!w.keep&&(X<-70||X>V.vw+70||Y<-50||Y>V.play+80))continue;
    Y-=(w.say?6:26)*SN.ease.out(Math.min(1,u*1.2));X=s.w>V.vw-8?V.vw/2:SN.clamp(X,h,V.vw-h);Y=SN.clamp(Y,(V.top||0)+s.ay+(w.big?34:6),V.play-24);
    let k=SN.calm?1:w.t<.2?.35+.65*SN.ease.back(w.t/.2):1;if(s.w>V.vw-8)k*=(V.vw-8)/s.w;x.save();x.translate(X+(w.shake&&!SN.calm&&w.t<.4?sin(w.t*50)*3*(1-w.t/.4):0),Y);if(!w.say)x.rotate(-.055+(w.line&&!SN.calm?sin(w.t*8)*.06*(1-u):0));put(x,s,0,0,Math.max(.01,k),u<.76?1:(1-u)/.24);x.restore()}}

/* ================= the win =================
   a ring of light runs from the nanny through the house in .9 s; whatever it passes sparkles */
let wave=null;
function drawWave(x){const u=wave.t/1.05;if(u>=1)return;const r=1150*u;x.save();for(let i=0;i<4;i++){const q=r-i*20;if(q<4)continue;x.beginPath();x.ellipse(wave.X,wave.Y,q,q*.5,0,0,TAU);x.strokeStyle='rgba(255,'+(250-i*8)+','+(215-i*32)+','+((.62-i*.13)*(1-u*.7))+')';x.lineWidth=30-i*4;x.stroke()}x.restore()}
function win(X,Y){word(SN.t('fx.clean'),X,Y-84,{big:2,col:'#4FD46E',keep:1});if(SN.calm){add('star',X,Y-40,{n:14,spread:50});return}
  wave={X,Y,t:0};for(const o of SN.house.f){const a=(o.x+o.w/2-o.y-o.d/2)*24,b=(o.x+o.w/2+o.y+o.d/2)*12-o.h*.7,d=Math.hypot(a-X,(b-Y)*2)/1150*1.05;add('glint',a,b,{n:2+(o.w*o.d>3?2:0),spread:o.w*o.d>3?26:12,delay:d,over:.45,s:1.35,col:R()<.6?'#FFD84A':'#FFFFFF'})}
  const V=SN.cam;for(let i=0;i<7;i++)add('conf',V.x+(i/6-.5)*V.vw/V.k*.9,V.y-V.play/V.k*.30,{n:9,delay:.12+R()*.5,over:.3,s:1.15});add('ring',X,Y,{s:46,col:'#FFFFFF'});add('star',X,Y-40,{n:12,spread:22,s:1.2})}

/* ================= what the work and the coffee throw about ================= */
let beat=0,heel=0,song=0,rim=0;const TUNE=['#FF5C86','#FFB81E','#3FA7F2','#9A6BE0'],WORK={mop:['drop','bubble'],scrub:['bubble','bubble'],wipe:['bubble','glint'],dust:['puff','glint'],fluff:['feather','puff'],water:['leaf','glint'],tidy:['glint','puff'],vac:['grain','puff']};
function work(dt){const S=SN.render&&SN.render.S;if(!S||!S.n||S.phase!=='play'||SN.calm||S.house!==SN.house.id)return;const n=S.n,j=n.job,a=n.a||0;
  if(j&&WORK[j.group]){beat-=dt;if(beat<=0){beat=.13+R()*.08;const l=.62,X=(n.x+cos(a)*l-n.y-sin(a)*l)*24,Y=(n.x+cos(a)*l+n.y+sin(a)*l)*12,m=/^(mop|vac)$/.test(j.group)?2:30,k=WORK[j.group][R()<.65?0:1];add(k,X,Y-m,{n:k==='grain'?3:1,spread:7,s:k==='puff'?.6:k==='bubble'?.75:k==='grain'?1:.8,col:k==='grain'?'#F6D58E':null})}}
  /* steam over the ironing board; the high note that comes out of the cloud */
  if(j&&j.kind==='iron'){beat-=dt;if(beat<=0){beat=.16;const p=SN.render.at(S,j.ref);add('puff',p[0],p[1]+4,{n:1,spread:10,s:.7,v:12,col:'#FFFFFF'})}}
  /* lemons under the lever; what the fountain spills over its rim */
  if(j&&j.kind==='press'){beat-=dt;if(beat<=0){beat=.09;const p=SN.render.at(S,j.ref);add('juice',p[0],p[1]+6,{n:1,spread:8,s:.9})}}
  if(S.leaks.fount){rim-=dt;if(rim<=0){rim=.12;const p=SN.render.at(S,FOUNT),a=R()*TAU;add('drop',p[0]+cos(a)*34,p[1]+26+sin(a)*17,{n:1,s:.8})}}
  for(const p of S.ppl)if(p.dust&&p.dust.song){song-=dt;if(song<=0){song=.24;add('note',(p.x-p.y)*24,(p.x+p.y)*12-54,{spread:20,s:1.25,col:TUNE[R()*4|0]})}}
  if(n.boost>0&&(n.anim==='walk'||n.anim==='carry')){heel-=dt;if(heel<=0){heel=.085;const X=(n.x-n.y)*24,Y=(n.x+n.y)*12;add(R()<.45?'bolt':'puff',X-(cos(a)-sin(a))*9,Y-4,{n:1,spread:5,s:.62,col:'#FFFFFF'})}}}

const FOUNT={type:'f',id:'fount'};
SN.fx={add,word,win,
  step(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t<0)continue;if(p.t>=p.sec){spare.push(p);parts[i]=parts[parts.length-1];parts.pop();continue}p.X+=p.vx*dt;p.Y+=p.vy*dt;p.vy+=p.g*dt;p.vx*=1-1.6*dt}
    for(let i=words.length-1;i>=0;i--)if((words[i].t+=dt)>words[i].sec)words.splice(i,1);if(wave&&(wave.t+=dt)>1.05)wave=null;if(find&&(find.t+=dt)>1.7)find=null;work(dt)},
  draw,words:drawWords,
  clear(){while(parts.length)spare.push(parts.pop());words.length=0;wave=find=null;kept.length=0;SN.spr.free('w/')},live:()=>parts.length+words.length};

/* ================= what is said and thrown where ================= */
const at=(d,ref)=>ref&&SN.render.at(d.S,ref)||SN.P(d.S.n.x,d.S.n.y,60),head=(d,z)=>SN.P(d.S.n.x,d.S.n.y,z||88),on=(e,f)=>SN.on(e,d=>{if(d&&SN.render&&SN.render.S===d.S)f(d)});
/* clean: small stars over the whole piece one after the other, and a ring on the floor */
function shine(d,ref){const o=ref.type==='f'&&SN.house.byId[ref.id];if(o){const X=(o.x+o.w/2-o.y-o.d/2)*24,Y=(o.x+o.w/2+o.y+o.d/2)*12,w=Math.min(46,(o.w+o.d)*9);add('ring',X,Y-o.h*.35,{s:w*1.5,col:'#FFF3B0'});add('glint',X,Y-o.h*.8,{n:Math.min(9,4+o.w*o.d),spread:w,over:.35,s:1.25});add('glint',X,Y-o.h*.6,{n:3,spread:w,over:.35,s:.9,col:'#FFFFFF'})}
  else{const p=at(d,ref);add('ring',p[0],p[1]+8,{s:24,col:'#FFF3B0'});add('star',p[0],p[1]+4,{n:5,s:.9});add('glint',p[0],p[1]+4,{n:2,spread:12,over:.15,s:1.1,col:'#FFFFFF'})}}
on('done',d=>{const p=d.ref&&d.ref.type==='item'?d.at?SN.P(d.at[0],d.at[1],9):SN.P(d.S.n.x+cos(d.S.n.a)*.5,d.S.n.y+sin(d.S.n.a)*.5,9):at(d,d.ref);
  if(!d.ref)return;if(d.ref.type==='item'){add('ring',p[0],p[1]+8,{s:24,col:'#FFF3B0'});add('star',p[0],p[1],{n:6,s:.9});add('glint',p[0],p[1],{n:2,spread:12,over:.15,s:1.1,col:'#FFFFFF'});if(d.group==='mop')add(d.kind==='snow'?'flake':'bubble',p[0],p[1],{n:4,spread:12,s:.8})}
  else if(d.ref.type==='f'&&(d.pts||d.group))shine(d,d.ref);
  else if(d.kind==='bin')add('glint',p[0],p[1]+6,{n:3,spread:8,over:.2});if(d.group==='fluff')add('feather',p[0],p[1]+8,{n:5,spread:18});if(d.group==='water')add('leaf',p[0],p[1]+10,{n:4,spread:10});
  if(d.pts)word('+'+d.pts,p[0],p[1]-12,{pts:1,col:d.pts>=100?'#FF9A2E':'#FFD02E'})});
on('chain',d=>{const p=head(d);word(SN.t('fx.chain'),p[0],p[1],{big:1,line:1,col:'#FF7FB0'});add('star',p[0],p[1]-6,{n:8,spread:36,s:.9})});
on('all',d=>{const p=head(d);word(SN.t('fx.all'),p[0],p[1],{big:1,col:'#4FC9F0'});add('star',p[0],p[1]-6,{n:12,spread:46,col:'#BDF0FF'})});
on('bonus',d=>{const p=head(d,72);word(SN.t('fx.bonus',{n:d.sec}),p[0],p[1],{icon:'clock',col:'#4FD46E',keep:1,delay:.12,sec:1.5})});
on('penalty',d=>{const p=d.why==='smoke'?at(d,{type:'f',id:'stove'}):d.why==='late'?at(d,{type:'who',id:d.S.babies.find(b=>b.need&&b.need.late).id}):head(d);word(SN.t('fx.penalty',{n:d.sec}),p[0],p[1]-10,{icon:'clock',col:'#FF5A44',keep:1,shake:1,sec:1.6})});
/* who walks in his sleep is not to be woken: he gets no words but the lullaby (sleep) */
on('catch',d=>{const p=at(d,{type:'who',id:d.who});if(d.S.ppl.some(q=>q.who===d.who&&q.sleep))return;add('puff',p[0],p[1]+30,{n:9,spread:12});add('star',p[0],p[1]+10,{n:6});word(SN.t('fx.catch'),p[0],p[1]-18,{big:1,col:'#FFB81E'});word(SN.t('fx.sorry'),p[0],p[1]-2,{say:1,delay:.75,sec:1.4})});
on('settle',d=>{const p=at(d,{type:'who',id:d.who});add('puff',p[0],p[1]+34,{n:14,spread:16,s:1.35});word(SN.t('fx.mess'),p[0],p[1]-6,{col:'#FF7A5A'})});
on('fight',d=>{const a=d.at||(d.S.fight?[d.S.fight.x,d.S.fight.y]:null),p=Array.isArray(a)?SN.P(a[0],a[1],40):a&&a.x!=null?SN.P(a.x,a.y,40):head(d);if(d.state==='peace'){add('heart',p[0],p[1],{n:8,spread:18});word(SN.t('fx.peace'),p[0],p[1]-26,{big:1,col:'#FF7FB0'})}else if(d.state==='lost'){add('puff',p[0],p[1]+14,{n:12,spread:18});word(SN.t('fx.mess'),p[0],p[1]-20,{col:'#FF7A5A'})}});
on('leak',d=>{if(d.state!=='fixed')return;const b=d.S.bucket,roof=d.src==='roof',foam=d.src==='washer',p=roof?SN.P(b.x,b.y,34):at(d,{type:'f',id:d.src});word(SN.t({roof:'fx.bucket',washer:'fx.foam',fount:'fx.fount'}[d.src]||'fx.fixed'),p[0],p[1]-10,{big:foam,col:'#4FC9F0'});if(foam)add('bubble',p[0],p[1]+12,{n:14,spread:22,over:.5,s:1.1})});
/* what a search turns up: the thing itself, held up for a moment */
const FIND={sock:'fx.sock',ring:'fx.ring'};
/* who waits. ok: a word where it happens; late: what comes of it lies there already; the fourth: nothing comes of it */
const CALM={dog:['fx.walk','#FFB81E','star'],fuse:['fx.light','#FFD23A','bolt'],photo:['fx.photo','#4FC9F0','puff'],tantrum:['fx.calm','#FF7FB0','heart'],seek:['fx.found','#4FD46E','conf'],bell:['fx.thanks','#FFB81E','star'],phone:['fx.phone','#FFB81E','note']};
on('call',d=>{const p=at(d,d.ref);if(d.state==='on'){add('ring',p[0],p[1]+6,{s:34,col:'#C9A8FF'});if(d.kind==='fuse'){const q=head(d);word(SN.t('fx.dark'),q[0],q[1],{big:1,col:'#9FB2FF',keep:1,delay:.3})}return}
  if(d.state==='late'){if(d.kind==='photo'){const f=SN.house.byId[d.ref.id],q=SN.P(f.x+f.w/2,f.y+f.d/2,(f.h+f.z)/2);add('flash',q[0],q[1]);word(SN.t('fx.flash'),q[0],q[1]-26,{big:1,col:'#FFFFFF'})}else if(!CALM[d.kind][3])word(SN.t('fx.mess'),p[0],p[1]-6,{col:'#FF7A5A'});return}
  if(d.find){const ring=d.find==='ring';find={k:d.find,X:p[0],Y:p[1]-36,t:0};add(ring?'conf':'glint',p[0],p[1],{n:ring?26:6,spread:ring?30:16,over:.4});if(ring)add('glint',p[0],p[1]-36,{n:14,spread:40,over:1.2,s:1.4});word(SN.t(FIND[d.find]||'fx.not'),p[0],p[1]-84,{big:d.find in FIND,col:ring?'#FFD23A':'#4FD46E'});return}
  const c=CALM[d.kind],w=d.kind==='dog'&&SN.house.pets[d.S.pets[0].who].in?'fx.home':c[0];add(c[2],p[0],p[1]+12,{n:9,spread:18,over:.15});word(SN.t(w),p[0],p[1]-46,{big:d.kind!=='bell',col:c[1]})});
/* somebody or something has waited, and now it has come: [sparks, colour of the word] */
const WISH={dress:['glint','#FF7FB0'],log:['star','#FF9A2E'],bowl:['grain','#59B8F6'],tea:['glint','#FFB81E'],trim:['conf','#4FD46E'],juice:['juice','#FFD23A']};
on('wish',d=>{const p=at(d,d.ref);if(d.state==='on')add('ring',p[0],p[1]+6,{s:34,col:'#C9A8FF'});else if(d.state==='ready'){const q=head(d);add('glint',q[0],q[1]+30,{n:7,spread:16,over:.4})}
  else if(d.state==='ok'){const[k,c]=WISH[d.kind],last=d.n===4;if(d.ref.type==='who')add('heart',p[0],p[1]+16,{n:8,spread:18,over:.3});add(k,p[0],p[1]+(d.kind==='trim'?34:20),{n:last?26:9,spread:last?34:18,over:.6,s:1.2,col:k==='star'?'#FFB04A':null});if(last)add('glint',p[0],p[1]+50,{n:16,spread:44,over:1.2,s:1.4});word(SN.t('fx.'+d.kind),p[0],p[1]-46,{big:1,col:c})}});
on('stow',d=>{const p=at(d,d.ref);add('puff',p[0],p[1]+6,{n:7,spread:16,s:.8});word(d.left?SN.t('fx.case',{n:d.left}):SN.t('fx.ready'),p[0],p[1]-46,{big:!d.left,col:'#FFB81E'})});
on('wilt',d=>{const p=at(d,d.ref);add('leaf',p[0],p[1]+14,{n:5,spread:14,over:.6})});
on('melt',d=>{const p=at(d,d.ref);add('drop',p[0],p[1]+4,{n:4,spread:10,s:.8})});
on('sleep',d=>{if(d.state==='bed'){const p=at(d,{type:'who',id:d.who});add('note',p[0],p[1]+10,{n:3,spread:16,over:.5,col:'#9A6BE0'});word(SN.t('fx.sleep'),p[0],p[1]-46,{big:1,col:'#B9A8FF'})}});
on('robot',d=>{const r=d.S.robot,p=SN.P(r.x,r.y,8);add('puff',p[0],p[1],{n:5,spread:8,s:.7});add('star',p[0],p[1]-6,{n:4,s:.8,col:'#8CF0B4'})});
/* what flies wherever the parrot, the peacock and the robot go: [sparks, their colour, of the word] */
const TRAIL={bird:['feather',null,'#FFB81E'],peacock:['petal',null,'#FF7FB0'],robot:['puff','#B9B0CC','#4FC9F0']};
on('run',d=>{const p=at(d,d.ref),[k,col,c]=TRAIL[d.kind];if(d.state==='home'){const q=head(d);add(k,q[0],q[1]+20,{n:10,spread:20,col});add('star',q[0],q[1]+10,{n:6,spread:14});word(SN.t('fx.'+d.kind),q[0],q[1]-8,{big:1,col:c})}else add(k,p[0],p[1],{n:d.state==='out'?9:5,spread:12,col})});
on('song',d=>{const p=at(d,{type:'who',id:d.who});if(d.state==='lost')for(const id of SN.house.song){const q=at(d,{type:'f',id});add('puff',q[0],q[1]+20,{n:7,spread:14})}else if(d.state==='stop'){add('note',p[0],p[1]+20,{n:6,spread:22});word(SN.t('fx.song'),p[0],p[1]-22,{big:1,col:'#9A6BE0',delay:.4})}});
on('start',d=>{if(d.kind==='bell'){const p=head(d,84);word(SN.t('fx.bell'),p[0],p[1],{say:1})}});
on('pet',d=>{if(d.state==='shake'){const p=at(d,{type:'who',id:d.who});add(SN.house.pets[d.who].in?'flake':'drop',p[0],p[1]+14,{n:14,spread:14,over:.7,v:70})}else if(d.state==='eat'){const p=at(d,{type:'f',id:'bowl'});add('grain',p[0],p[1]+4,{n:12,spread:9,over:2.6,s:1.3,col:'#D29A58'})}});
on('help',d=>{const q=at(d,{type:'who',id:d.who});add('star',q[0],q[1]+24,{n:5,s:.8});const own='fx.help.'+d.who;word(SN.t(SN.has(own)?own:'fx.help'),q[0],q[1]+2,{say:1})});
on('coffee',d=>{if(d.state==='drink'){const p=head(d);add('bolt',p[0],p[1]+30,{n:7,spread:16});add('star',p[0],p[1]+20,{n:6});word(SN.t('fx.coffee'),p[0],p[1],{big:1,col:'#FF9A3C'})}});
on('meal',d=>{const f=id=>at(d,{type:'f',id});if(d.state==='ready'){const p=f('stove');word(SN.t('fx.ready'),p[0],p[1]-6,{col:'#FFB81E'})}else if(d.state==='smoke'){const p=f('stove');add('puff',p[0],p[1],{n:14,spread:12,over:.5,col:'#8C86A0'})}else if(d.state==='serve'&&d.cake){const p=f('table');add('conf',p[0],p[1]-10,{n:16,spread:30});word(SN.t('fx.cake'),p[0],p[1]-34,{big:1,col:'#FF7FB0'})}else if(d.state==='cake'){const p=f('fridge');add('glint',p[0],p[1]+10,{n:6,spread:14,over:.4})}else if(d.state==='serve'&&d.crisp){const p=f('table');word(SN.t('fx.crisp'),p[0],p[1]-14,{col:'#FF9A3C',delay:.3})}else if(d.state==='eat'){const p=f('table');add('heart',p[0],p[1]-14,{n:6,spread:34});word(SN.t('fx.yum'),p[0],p[1]-34,{big:1,col:'#FF7FB0'})}});
on('machine',d=>{if(d.state==='ready'){const p=at(d,{type:'f',id:d.id});add('glint',p[0],p[1]+8,{n:4,spread:16,over:.3});word(SN.t('fx.ready'),p[0],p[1]-6,{col:'#4FC9F0'})}});
on('lastcloth',d=>{const p=head(d);word(SN.t('fx.fold'),p[0],p[1],{col:'#FF9A3C',keep:1,sec:1.9})});
on('need',d=>{if(d.state==='ok'){const p=at(d,{type:'who',id:d.who});add('heart',p[0],p[1]+4,{n:7,spread:12,over:.3})}});
const HELD={clothes:'.wash',wet:'.wash',dry:'.wash',food:'.meal',dish:'.meal',dishes:'.meal',bottle:'.bottle'};   // what fills her hands, so what comes first
on('refuse',d=>{const k='say.'+d.why+(d.why==='hands'&&HELD[d.k]||'');if(SN.has(k)){const p=head(d,84);word(SN.t(k),p[0],p[1],{say:1})}});
/* the houses 5 to 8 bring rows of their own (js/more/stage.js) */
Object.assign(SN.fx,{CALM,WISH,TRAIL,at,head,on});
on('over',d=>{if(d.won){const p=SN.P(d.S.n.x,d.S.n.y);win(p[0],p[1])}});
})(globalThis.SN=globalThis.SN||{});
