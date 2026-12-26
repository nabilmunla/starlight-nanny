/* SN.ui: small tools for the page (used by screens.js too), and SN.hud: everything seen during play that
   is not the picture itself.

   SN.ui.el(tag,class,parent,text)      SN.ui.btn(label,fn,{cls,id,icon,small,say})
   SN.ui.icon(name,px) -> <canvas>      painted at full sharpness, never through a data address
   SN.ui.canvas(w,h,parent) -> [canvas,context] in CSS pixels
   SN.ui.skin(host,kind,opt)            paints paper, plank, tag, pocket, news... behind the words of `host`
                                        and again when its size changes; it goes with the host
   SN.hud.show(on)  update(S,dt)  reset(S)
   SN.hud.note({icon,text,sec,key})     a slip of paper that nobody has to close
   SN.hud.busy(S)                       true while the first tap of the game is being waited for

   What a mechanic can put on the bars without knowing this file:
     S.card={icon,items:[{icon,got:0|1|2,n}]}   an errand or recipe card at the lower right (null = none).
                                                got 2 done, 1 in hand, 0 to do. SN.sim.recipe is asked by itself
     SN.sim.list(S)                             the same place: [{icon,done}]
     S.cosy={have,need}, S.noise=0..100, S.m.inspect.card   a gauge in the bottom bar, beside the goal:
                                                nothing hangs over the house, the highest rooms begin right under the bar
   Tips (help.<id>) come up when what they are about is on screen: see WHEN. */
(function(SN){'use strict';
const $=id=>document.getElementById(id),K=SN.kit,{lin,rad,path,rr,el:oval,soft,grain,inside}=K,al=SN.alpha,dk=SN.dk,lt=SN.lt,T=SN.t,clamp=SN.clamp;
const INK='#4A1F3D';
const dpr=()=>Math.min(2.5,Math.max(1.5,devicePixelRatio||1));

/* ================= the page ================= */
const el=(tag,cls,parent,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(parent)parent.append(e);return e};
function canvas(w,h,parent,cls){const c=el('canvas',cls||'',parent),q=dpr();c.width=Math.max(1,Math.round(w*q));c.height=Math.max(1,Math.round(h*q));const x=c.getContext('2d');x.scale(q,q);return[c,x]}
/* an icon at any size: painted, not scaled up from the small sprite of the field */
function drawIcon(x,name,X,Y,s){const M=SN.items;if(!M)return;const B=M.brush,f=M.ICONS[name],o=M.O[name];
  if(f){x.save();x.translate(X,Y);x.scale(s/22,s/22);B.ink(1.35);f(x);x.restore()}
  else if(o){const[a,b,w,h]=o,k=Math.min(20.6/w,20.6/h);x.save();x.translate(X,Y);x.scale(s/22,s/22);B.ink(1.35);B.at(x,-(a+w/2)*k,-(b+h/2)*k,0,k,o[4]);x.restore()}
  else M.icon(x,name,X,Y,s*.92)}
function icon(name,px,cls){const[c,x]=canvas(px,px,null,'ic'+(cls?' '+cls:''));c.style.width=c.style.height=px+'px';drawIcon(x,name,px/2,px/2,px*.98);return c}
function btn(label,fn,o={}){const b=el('button','btn'+(o.cls?' '+o.cls:''));b.type='button';if(o.id)b.id=o.id;if(o.icon)b.append(icon(o.icon,o.px||26));if(label)el('span','',b,label);if(o.small)el('small','',b,o.small);if(o.say)b.setAttribute('aria-label',o.say);
  let last=-1e9;b.addEventListener('click',e=>{const n=performance.now();if(n-last<260)return;last=n;SN.audio.unlock();SN.audio.fx(o.fx||'button');fn(b,e)});return b}

/* ---------- surfaces ---------- */
/* a sheet cut with scissors by somebody in a hurry */
function torn(w,h,r,R,a){const p=[],step=26,put=(x,y)=>p.push([x+(R()-.5)*a,y+(R()-.5)*a]);
  const side=(x0,y0,x1,y1)=>{const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/step));for(let i=0;i<=n;i++)put(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n)};
  side(r,0,w-r,0);side(w,r,w,h-r);side(w-r,h,r,h);side(0,h-r,0,r);
  let d='';for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;d+=i?`Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`:`M${mx.toFixed(1)} ${my.toFixed(1)}`}
  const b=p[0],c=p[1];return d+`Q${b[0].toFixed(1)} ${b[1].toFixed(1)} ${((b[0]+c[0])/2).toFixed(1)} ${((b[1]+c[1])/2).toFixed(1)}z`}
const shade=(x,d,y,w,a)=>{x.save();x.translate(0,y);soft(x,d,'#2B1030',w,a);path(x,d,`rgba(43,16,48,${a})`);x.restore()};
function sheet(x,w,h,o){const R=SN.rng(o.seed||Math.round(w*7+h)),c=o.col||'#FBF0DC',d=torn(w,h,o.r==null?13:o.r,R,o.cut==null?2.2:o.cut);
  shade(x,d,o.lift==null?5:o.lift,o.lift===0?3:9,.24);
  path(x,d,lin(x,0,0,w*.12,h,[0,lt(c,.6)],[.4,c],[1,SN.mix(c,'#D9A878',.3)]));
  inside(x,d,()=>{x.fillStyle=rad(x,w*.36,h*.12,Math.max(w,h)*.8,[0,'rgba(255,255,250,.75)'],[1,'rgba(255,255,250,0)']);x.fillRect(0,0,w,h);
    for(let i=0;i<w*h/2600;i++){const a=R()*w,b=R()*h,l=6+R()*13,t=R()*6;path(x,`M${a} ${b}q${Math.cos(t)*l*.5+R()*3} ${Math.sin(t)*l*.5} ${Math.cos(t)*l} ${Math.sin(t)*l}`,null,R()<.6?'rgba(150,96,60,.12)':'rgba(255,255,255,.6)',.8)}
    soft(x,d,'#B9764A',Math.min(11,h*.07),.2);x.save();x.scale(2,2);grain(x,-2,-2,w/2+4,h/2+4,.5);x.restore()});
  x.save();x.translate(0,1);inside(x,d,()=>path(x,d,null,'rgba(255,255,255,.95)',2.2));x.restore();
  path(x,d,null,al('#8A5038',.62),1.1);
  if(o.stitch!==0){const q=o.stitch||7;x.save();x.setLineDash([7,5.5]);path(x,K.rd(q,q,w-2*q,h-2*q,9),null,'rgba(58,18,56,.13)',2.2);x.translate(0,-.8);path(x,K.rd(q,q,w-2*q,h-2*q,9),null,o.thread||'rgba(244,95,138,.72)',1.7);x.restore()}
  return d}
/* two bits of wood and a spring */
function peg(x,X,Y,k=1,rot=0){x.save();x.translate(X,Y);x.rotate(rot);x.scale(k,k);K.contact(x,2,6,11,13,.3);
  for(const s of[-1,1])K.shape(x,s<0?'M-6.4 -15Q-6.6 -17 -4.6 -17H-.5V15Q-.6 17 -2.6 17Q-5 17 -5.2 14z':'M6.4 -15Q6.6 -17 4.6 -17H.5V15Q.6 17 2.6 17Q5 17 5.2 14z',s<0?-6.6:.5,-17,6.1,34,{col:s<0?'#DDA565':'#C98A4C',side:true,line:'#6E3F2A',lw:1.1});
  K.metal(x,-7.6,-3.6,15.2,5.4,{r:2,lw:.8});path(x,'M-3 -3.4v5M0 -3.4v5M3 -3.4v5',null,'rgba(60,50,80,.5)',.7);x.restore()}
const cord=(x,x0,x1,y,sag,c='#F3DDB5')=>{const d=`M${x0} ${y}Q${(x0+x1)/2} ${y+sag} ${x1} ${y}`;x.save();x.translate(0,2);path(x,d,null,'rgba(43,16,48,.35)',3);x.restore();path(x,d,null,dk(c,.4),3);path(x,d,null,c,1.7)};
const SKIN={
  /* a card hangs from a cord by two pegs */
  card(x,w,h,o){cord(x,-60,w+60,-1,10);sheet(x,w,h,o);for(const s of[.17,.83])peg(x,w*s,2,.92,(s-.5)*.16)},
  sheet:(x,w,h,o)=>sheet(x,w,h,o),
  slip(x,w,h,o){sheet(x,w,h,{r:8,cut:1.6,lift:3,stitch:0,...o})},
  /* the little labels of the top bar: a string goes through the eye */
  tag(x,w,h,o){const c=o.col||'#FFF3DD',d=K.rd(0,0,w,h,[13,9,9,13]);shade(x,d,3,5,.3);path(x,d,lin(x,0,0,0,h,[0,lt(c,.6)],[.55,c],[1,SN.mix(c,'#D9A070',.42)]));inside(x,d,()=>{x.save();x.scale(2,2);grain(x,0,0,w/2,h/2,.5);x.restore();path(x,K.rd(1,1.3,w-2,h-2,10),null,'rgba(255,255,255,.95)',1.6)});path(x,d,null,INK,1.5);
    x.save();x.setLineDash([4.5,3.5]);path(x,K.rd(4,4,w-8,h-8.6,7),null,'rgba(194,48,95,.42)',1.2);x.restore()},
  /* a shelf: three boards, the front edge worn bright */
  plank(x,w,h,o){const c=o.col||'#C98350',r=o.r==null?16:o.r,d=K.rd(0,0,w,h,o.flat?[r,r,0,0]:r);shade(x,d,3,8,.34);path(x,d,c);inside(x,d,()=>{x.save();x.scale(1.7,1.7);K.boards(x,-2,-1,w/1.7+4,h/1.7+4,{flat:'h',n:Math.max(2,Math.round(h/24)),col:c,rnd:SN.rng(o.seed||5)});x.restore();
      x.fillStyle=lin(x,0,0,0,h,[0,'rgba(255,240,205,.5)'],[.1,'rgba(255,240,205,.06)'],[.75,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.3)']);x.fillRect(0,0,w,h);path(x,K.rd(1,1.6,w-2,h+20,r),null,'rgba(255,238,200,.75)',1.6)});path(x,d,null,'#5E3324',1.5)},
  /* her apron pocket */
  pocket(x,w,h){const d=`M1 7Q${w/2} 11 ${w-1} 7V${h-15}Q${w-1} ${h-1} ${w-15} ${h-1}H15Q1 ${h-1} 1 ${h-15}z`;shade(x,d,2,5,.28);K.shape(x,d,0,6,w,h-6,{col:'#FFF3E6',line:INK,lw:1.5,dark:.12});inside(x,d,()=>{for(let i=-h;i<w;i+=9)path(x,`M${i} ${h}L${i+h} 0`,null,'rgba(244,95,138,.13)',4)});path(x,`M1.5 8Q${w/2} 12 ${w-1.5} 8v5.6Q${w/2} 17.6 1.5 13.6z`,lin(x,0,8,0,17,[0,'#FF9DB8'],[1,'#E9628C']),INK,1);x.save();x.setLineDash([3.4,3]);path(x,K.rd(5,19,w-10,h-24.5,9),null,'rgba(194,48,95,.6)',1.2);x.restore()},
  knob(x,w,h){const d=K.rd(0,0,w,h,15);shade(x,d,3,5,.34);path(x,d,'#C98350');inside(x,d,()=>{x.save();x.scale(1.7,1.7);K.boards(x,-1,-1,w/1.7+3,h/1.7+3,{flat:'h',n:2,col:'#D6935C',rnd:SN.rng(3)});x.restore();x.fillStyle=lin(x,0,0,0,h,[0,'rgba(255,240,205,.5)'],[.4,'rgba(255,240,205,0)'],[1,'rgba(58,18,56,.3)']);x.fillRect(0,0,w,h);path(x,K.rd(1.4,1.8,w-2.8,h-1,13),null,'rgba(255,238,200,.8)',1.6)});path(x,d,null,INK,1.7);
    for(const s of[-1,1]){const X=w/2+s*6.6-3.6;K.shape(x,K.rd(X,h/2-10,7.2,20,2.6),X,h/2-10,7.2,20,{col:'#FFF3DD',line:INK,lw:1.5,dark:.14})}},
  news(x,w,h,o){const R=SN.rng(o.seed||9),d=torn(w,h,3,R,1.7);x.save();x.translate(w/2,h/2);x.rotate(.012);x.translate(-w/2,-h/2);shade(x,d,3,6,.2);path(x,d,'#E2D6C2',al('#6E4A4A',.6),1);x.restore();sheet(x,w,h,{col:'#F4ECDC',r:3,cut:1.7,stitch:0,seed:o.seed||9,lift:5});x.fillStyle='rgba(74,31,61,.07)';x.fillRect(w/2-.6,0,1.2,h);x.fillRect(0,h/2,w,1)},
  /* a page from an exercise book, held by a pin */
  note(x,w,h,o){const d=torn(w,h,3,SN.rng(4),1.8);shade(x,d,4,7,.26);path(x,d,lin(x,0,0,0,h,[0,'#FFFFF8'],[1,'#EEF3F6']),al('#5B7088',.6),1);inside(x,d,()=>{for(let y=16;y<h;y+=17){x.fillStyle='rgba(90,140,200,.25)';x.fillRect(0,y,w,1)}x.fillStyle='rgba(233,66,94,.45)';x.fillRect(w-18,0,1.2,h);x.save();x.scale(2,2);grain(x,0,0,w/2,h/2,.4);x.restore()});K.contact(x,w/2+2,5,8,6,.4);oval(x,w/2,1,6,6,rad(x,w/2-2,-1.5,9,[0,'#FFB3C6'],[.5,'#F45F8A'],[1,'#A82A56']),INK,1.2);oval(x,w/2-1.8,-1,1.7,1.4,'#fff')},
  photo(x,w,h,o){const d=torn(w,h,3,SN.rng(o.seed||2),.8);shade(x,d,3,6,.32);path(x,d,lin(x,0,0,w*.3,h,[0,'#FFFFFC'],[1,'#EFE6DA']),al('#6E4A4A',.6),.8)},
  /* walls and tables of whole screens */
  wall(x,w,h,o){x.save();x.scale(2.3,2.3);K.wall(x,0,0,w/2.3,h/2.3,{motif:o.motif||'star',col:o.col||'#8FB9C4',rail:0,skirt:0,rnd:SN.rng(2)});x.restore();x.fillStyle=rad(x,w/2,h*.36,h*.85,[0,'rgba(255,236,190,.34)'],[.5,'rgba(255,236,190,0)'],[1,'rgba(43,16,48,.5)']);x.fillRect(0,0,w,h)},
  table(x,w,h,o){x.save();x.scale(2.1,2.1);K.boards(x,-1,-1,w/2.1+2,h/2.1+2,{flat:'v',n:8,col:o.col||'#A9683E',rnd:SN.rng(6)});x.restore();x.fillStyle=rad(x,w/2,h*.36,h*.85,[0,'rgba(255,226,170,.4)'],[.5,'rgba(255,226,170,0)'],[1,'rgba(43,16,48,.55)']);x.fillRect(0,0,w,h)},
  cover(x,w,h){x.fillStyle='#6E3A4E';x.fillRect(0,0,w,h);const R=SN.rng(8);for(let i=0;i<h;i+=3){x.fillStyle=`rgba(${R()<.5?'255,220,210':'30,8,30'},${.03+R()*.05})`;x.fillRect(0,i,w,1.4)}for(let i=0;i<w;i+=3){x.fillStyle=`rgba(${R()<.5?'255,220,210':'30,8,30'},${.03+R()*.05})`;x.fillRect(i,0,1.4,h)}x.save();x.scale(2,2);grain(x,0,0,w/2,h/2,.6);x.restore();x.fillStyle=rad(x,w/2,h*.36,h*.85,[0,'rgba(255,200,180,.26)'],[.5,'rgba(255,200,180,0)'],[1,'rgba(43,16,48,.6)']);x.fillRect(0,0,w,h)}
};
const PAD=26,worn=new Map(),ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(l=>{for(const e of l)paint(e.target)}):null;
/* sizes come from layout, not from the rectangle on the screen: a card may be swinging just now */
function paint(host){const s=worn.get(host);if(!s)return;const w=host.offsetWidth,h=host.offsetHeight;if(!w||!h||(s.w===w&&s.h===h))return;s.w=w;s.h=h;
  const p=s.pad,q=s.flat?1.5:dpr(),c=s.c;c.width=Math.round((w+2*p)*q);c.height=Math.round((h+2*p)*q);c.style.left=c.style.top=-p+'px';c.style.width=w+2*p+'px';c.style.height=h+2*p+'px';
  const x=c.getContext('2d');x.scale(q,q);x.translate(p,p);SKIN[s.kind](x,w,h,s.o)}
function skin(host,kind,o={}){strip(host);const c=el('canvas','skin'),flat=kind==='wall'||kind==='table'||kind==='cover';host.prepend(c);worn.set(host,{c,kind,o,flat,pad:flat?0:PAD,w:0,h:0});if(ro)ro.observe(host);if(host.isConnected)paint(host);else requestAnimationFrame(()=>paint(host));return host}
function strip(host){const s=worn.get(host);if(!s)return;if(ro)ro.unobserve(host);s.c.width=0;s.c.remove();worn.delete(host)}
/* throw a piece of the page away together with its paint */
function bin(node){if(!node)return;for(const h of[...worn.keys()])if(node===h||node.contains(h))strip(h);for(const c of node.querySelectorAll('canvas'))c.width=0;node.remove()}
const time=t=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
SN.ui={el,canvas,icon,drawIcon,btn,skin,strip,bin,paint,sheet,peg,cord,torn,time,SKIN,worn,dpr,
  repaint(){for(const[h,s]of worn){s.w=0;paint(h)}}};

/* ================= the bars ================= */
let S0=null,on=false,F={};                         // F: what is on the page now, so that nothing is written twice
const top=$('top'),bottom=$('bottom'),over=$('over');
const set=(k,v)=>F[k]===v?false:(F[k]=v,true);
const left=el('div','tag',top),sun=el('div','',top),purse=el('div','tag',top),pause=$('bPause');left.id='hLeft';sun.id='hSun';purse.id='hCoins';top.append(pause);
const broom=el('span','',left),leftN=el('b','',left);purse.append(icon('coin',24));const coinN=el('b','',purse);
let sunC=null,sunX=null,sunW=0;
const hand=el('div','',bottom),queue=el('div','',bottom),goal=el('button','',bottom);hand.id='hHand';queue.id='hQueue';goal.id='hGoal';goal.type='button';
const[handC,handX]=canvas(50,50,hand,'c'),handN=el('b','',hand);handN.hidden=true;
skin(left,'tag');skin(purse,'tag');skin(pause,'knob');skin(bottom,'plank');skin(hand,'pocket');skin(goal,'slip',{r:7});
const gauge=el('div','');gauge.id='gauge';gauge.hidden=true;bottom.insertBefore(gauge,goal);skin(gauge,'slip',{r:7});
/* how many jobs fit between the pocket and the slips. The slips come, go and grow: then it is counted again */
let crowd=true;const count=()=>{crowd=false;const n=clamp(Math.floor((queue.clientWidth-6)/47),2,10);if(n!==room){room=n;F.more=-1}};
const bump=e=>{e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')};

/* the sky of the day: the sun rolls along a thread towards the star, and then towards the moon */
const STAR=.6,arcX=(w,p)=>17+(w-36)*p,arcY=(h,p)=>h*.68-Math.sin(p*Math.PI)*h*.4;
function sky(S){const w=sun.clientWidth,h=46;if(w<40)return;if(w!==sunW){sunW=w;if(sunC)sunC.remove();[sunC,sunX]=canvas(w,h,sun);F.sky=null}
  const sp=S.spec,clock=sp.star&&!S.relaxed,day=S.phase==='day';let p;
  if(!clock)p=S.phase==='day'?clamp(1-S.left/Math.max(1,S.total),0,1)*.94:1;else{const lim=sp.lim||sp.star*2.3;p=S.t<=sp.star?STAR*S.t/sp.star:STAR+(1-STAR)*clamp((S.t-sp.star)/(lim-sp.star),0,1)}
  const late=clock&&S.t>sp.star,won=!day&&S.star;if(!set('sky',Math.round(p*w)+'/'+Math.round(S.tod*30)+late+day+won))return;
  const x=sunX,L=SN.light.at(S.tod).sky,d=K.rd(1,1,w-2,h-4,15);x.clearRect(0,0,w,h);shade(x,d,2,4,.25);path(x,d,lin(x,0,0,0,h,[0,L[0]],[.6,L[1]],[1,L[2]]));
  inside(x,d,()=>{const n=clamp((S.tod-.75)*4,0,1);if(n>0){const R=SN.rng(3);x.fillStyle=`rgba(255,250,220,${n})`;for(let i=0;i<w/6;i++){x.beginPath();x.arc(R()*w,R()*h*.6,.5+R()*.7,0,7);x.fill()}}
    const g=SN.mix('#8DBE74','#3E4A86',clamp(S.tod*1.15-.35,0,.92));for(const[a,b,c]of[[.18,h*1.02,.42],[.8,h*1.05,.5]]){oval(x,w*a,b,w*c,h*.26,c<.45?g:dk(g,.16))}x.save();x.scale(2,2);grain(x,0,0,w/2,h/2,.4);x.restore();path(x,K.rd(2,2.4,w-4,h-6,13),null,'rgba(255,255,255,.6)',1.4)});
  path(x,d,null,INK,1.6);
  x.save();x.setLineDash([2,4.5]);x.lineCap='round';x.lineWidth=1.8;x.strokeStyle='rgba(74,31,61,.55)';x.beginPath();for(let i=0;i<=24;i++)x.lineTo(arcX(w,i/24),arcY(h,i/24));x.stroke();x.restore();
  drawIcon(x,'moon',arcX(w,1),arcY(h,1)-1,clock?19:22);
  if(clock)drawIcon(x,late&&!won?'starOff':'star',arcX(w,STAR),arcY(h,STAR)-2,won?30:24);
  if(day){const X=arcX(w,p),Y=arcY(h,p);x.fillStyle=rad(x,X,Y,17,[0,'rgba(255,240,170,.95)'],[1,'rgba(255,220,120,0)']);x.fillRect(X-17,Y-17,34,34);oval(x,X,Y,7.4,7.4,rad(x,X-2.4,Y-2.6,11,[0,'#FFF9D0'],[.5,'#FFD34E'],[1,'#F29A2E']),INK,1.5)}}

/* what a thing in the list looks like */
function face(t){if(t.type==='item'){const l=SN.items.kinds&&SN.items.kinds[t.k];return l?t.k==='puddle'&&t.v===9?'jamspill':typeof t.v==='number'?l[t.v%l.length]:l[0]:t.k}
  if(t.type==='npc'){const b=t.need==='bed'?'sleep':t.need==='tantrum'?'angry':t.need==='bored'?'bored':t.bubble||t.need;return b||'person'}
  if(t.type==='pop'&&(t.k==='pap'||t.k==='photographer'))return'photographer';return t.k}
const slots=[];let room=4;
for(let i=0;i<10;i++){const b=el('button','ticket',queue);b.type='button';b.hidden=true;b.addEventListener('click',()=>{const s=slots[i],n=S0?S0.q.indexOf(s.t):-1;if(n>=0&&!S0.held)SN.sim.unqueue(S0,n)});slots.push({b,t:null,k:'',c:null})}
const more=el('div','ticket more',queue);more.hidden=true;
function tickets(S){const q=S.q,n=q.length,fit=n>room?room-1:n;
  for(let i=0;i<10;i++){const s=slots[i],t=i<fit?q[i]:null;
    if(!t){if(s.t){s.t=null;s.k='';s.b.hidden=true}continue}
    const k=face(t),first=i===0;
    if(s.t!==t||s.k!==k){const fresh=s.t!==t&&!slots.some((o,j)=>j!==i&&o.was===t);s.t=t;s.k=k;if(s.c)s.c.remove();s.c=icon(k,first?38:33);s.b.prepend(s.c);s.b.hidden=false;s.b.setAttribute('aria-label',T('ui.aria.off'));s.b.style.animation=fresh?'':'none'}
    if(s.first!==first){s.first=first;s.b.classList.toggle('first',first)}}
  for(const s of slots)s.was=s.t;
  if(set('more',n-fit)){more.hidden=n<=fit;more.textContent='+'+(n-fit)}}

function carry(S){const c=S.n.carry,k=c?c.k+c.n+(c.recipe||'')+(c.list||[]).map(f=>f.k||f).join():'';if(!set('carry',k))return;
  handX.clearRect(0,0,50,50);handN.hidden=!c||c.n<2;if(!c)return;handN.textContent=c.n;handX.save();handX.translate(25,28);handX.scale(1.3,1.3);SN.items.held(handX,c,0,0);handX.restore();hand.classList.remove('pop');void hand.offsetWidth;hand.classList.add('pop')}

const clean=e=>e.replaceChildren(...e.querySelectorAll('.skin'));   // everything but the paper
function ing(name,got,px=24){const d=el('div','ing'+(got?'':' no'));d.append(icon(name,px));if(got===2)d.append(icon('check',15));return d}
function aim(S){const was=F.aim;aims(S);if(F.aim!==was)crowd=true}
function aims(S){let card=S.card;const todo=!card&&S.phase==='day'&&SN.sim.list&&SN.sim.list(S);
  /* errands, costumes, bags: what to look for, with ticks; two rows when there are many */
  if(todo&&todo.length){const k='l'+todo.map(i=>i.icon+(i.done?1:0)).join();if(!set('aim',k))return;clean(goal);goal.hidden=false;goal.classList.toggle('two',todo.length>3);const l=todo.length>6?todo.filter(i=>!i.done).concat(todo.filter(i=>i.done)).slice(0,6):todo;for(const i of l){const d=ing(i.icon,i.done?2:1,todo.length>3?21:25);if(i.done)d.classList.add('ok');goal.append(d)}return}
  goal.classList.remove('two');const g=S.goal,r=!card&&S.phase==='day'&&SN.sim.recipe&&SN.sim.recipe(S);if(r)card={icon:r.id,items:r.state==='need'?r.need.map(n=>({icon:n.k,got:n.got})):[],r:r.state};
  if(card){const k='c'+card.icon+(card.r||'')+(card.items||[]).map(i=>i.icon+(i.got|0)+(i.n||'')).join();if(!set('aim',k))return;clean(goal);goal.append(icon(card.icon||'letter',30));for(const i of(card.items||[]).slice(0,3))goal.append(ing(i.icon,i.got|0,card.items.length>2?21:24));return}
  if(!g.k){if(set('aim','-'))goal.hidden=true;return}
  const max=g.max||g.n===0,have=Math.floor(g.have||0),txt=max?g.n&&g.ok?have+'/'+g.n:'':Math.min(have,g.n)+'/'+g.n;if(!set('aim',g.k+txt+g.ok))return;
  goal.hidden=false;clean(goal);goal.append(icon(max&&!g.ok?'heartOff':'heart',30));if(max?g.ok&&!g.n:g.ok)goal.append(icon('check',22));else if(txt)el('span','',goal,txt)}
goal.addEventListener('click',()=>{const k=S0&&'day.'+S0.id+'.heart';if(k&&SN.has(k))note({icon:'heart',text:T('ui.goal.is',{x:T(k)}),sec:3.4})});

/* what a gauge shows: pictures (and a number) over a bar */
function dial(kind,pics,px,num){if(!set('gkind',kind))return;clean(gauge);const r=el('div','',gauge);for(const p of pics)r.append(icon(p,px));gauge.num=num?el('span','',gauge):null;gauge.bar=el('i','',gauge)}
function gauges(S){const v=S.m.inspect&&S.m.inspect.card,loud=!v&&S.noise!=null,c=!v&&!loud&&S.cosy;
  if(!v&&!loud&&!c){if(set('gauge','')&&!gauge.hidden){gauge.hidden=true;crowd=true}return}
  /* an inspection says who is coming, to which room, and how soon */
  const p=v?v.t/v.d:loud?S.noise/100:c.have/Math.max(1,c.need);if(!set('gauge',(v?'v'+v.room:loud?'n':'c'+c.have+'/'+c.need)+Math.ceil(p*50)))return;
  if(v)dial('v'+v.room,['inspect','room:'+v.room],28);else if(loud)dial('n',['shh'],31);else{dial('c',['cushion'],23,1);gauge.num.textContent=c.have+'/'+c.need}
  if(gauge.hidden){gauge.hidden=false;gauge.classList.remove('pop');void gauge.offsetWidth;gauge.classList.add('pop')}crowd=true;
  gauge.bar.style.setProperty('--p',clamp(p,0,1).toFixed(2));gauge.classList.toggle('loud',v?v.t<4:loud&&p>.7)}

/* ================= words in the field ================= */
const V=()=>SN.view,sx=x=>V().ox+x*V().k,sy=y=>V().oy+y*V().k;
const H=w=>SN.cast.rig&&SN.cast.rig[w]?SN.cast.H(w):SN.tune.H[w]||SN.cast.H(w);
const PET={baron:1,biscuit:1,oscar:1,bosun:1,peace:1,robot:1};
const bubble=id=>{const o=el('div','fly',over);o.id=id;o.hidden=true;const d=el('div','',o);return{o,d,t:0,w:0,h:0,X:0,Y:0,npc:null}};
const bark=bubble('bark'),no=bubble('refuse');
function talk(b,text,sec){b.d.textContent=text;b.o.classList.remove('bye');b.o.hidden=false;b.d.style.animation='none';void b.d.offsetWidth;b.d.style.animation='';b.w=b.d.offsetWidth;b.h=b.d.offsetHeight;b.t=sec;b.last=''}
function place(b,X,Y){const v=V(),half=b.w/2,x=clamp(X,half+8,Math.max(half+8,v.vw-half-8)),y=Math.max(Y-b.h-9,v.top+4),k=Math.round(x-half)+','+Math.round(y);b.L=x-half;b.T=y;if(k===b.last)return;b.last=k;b.o.style.transform=`translate(${Math.round(x-half)}px,${Math.round(y)}px)`;b.d.style.setProperty('--tail',Math.round(clamp(X-x,-half+16,half-16))+'px')}
function speak(b,dt){if(b.t<=0)return;b.t-=dt;if(b.t<=0){b.o.hidden=true;return}if(b.t<.22&&!b.o.classList.contains('bye'))b.o.classList.add('bye');
  const p=b.npc;if(p)place(b,sx(p.x),sy(p.y-(p.asleep||p.bed?26:H(p.who||S0.who))-(p.bubble?34:3))-(p===S0.n&&!chain.hidden?27:0));else place(b,sx(b.X),sy(b.Y))}

let lean=0;const chain=el('div','fly',over);chain.id='chain';chain.hidden=true;const chainD=el('div','',chain);chainD.append(icon('note',17));const chainN=el('span','',chainD);
function ribbon(S){const n=S.chain.n;if(n<3||S.phase!=='day'||S.m.hour){if(set('chain',0))chain.hidden=true;return}
  if(set('chain',n)){chain.hidden=false;chainN.textContent=n;chain.classList.toggle('big',n>=16);chainD.classList.remove('pop');void chainD.offsetWidth;chainD.classList.add('pop')}
  /* over her head, never beside her: what she is working on lies there. It leans away from that thing, and further if the thing hangs high */
  const v=V(),w=chain.offsetWidth||46,t=S.n.job?S.n.job.thing:S.q[0],h=t&&t.x!=null?SN.sim.hit(S,t):null,X=sx(S.n.x),top=Math.max(v.top+3,sy(S.n.y-H(S.who))-29),d=h?h.x-S.n.x:0;
  if(h&&Math.abs(d)>5)lean=d>0?-1:1;else if(!h)lean=0;else if(!lean)lean=S.n.x<SN.W/2?1:-1;
  let x=X-w/2+lean*w*.3;if(h&&lean)for(const[a,b,r]of t.bubble?[[h.x,h.y,h.r],[h.bx,h.by,15]]:[[h.x,h.y,h.r]]){const Y=sy(b),R=r*v.k+3;if(Y+R>top&&Y-R<top+26)x=lean<0?Math.min(x,sx(a)-R-w):Math.max(x,sx(a)+R)}
  if(x<8||x>v.vw-w-8)x=clamp(X-w/2,8,v.vw-w-8);const k=Math.round(x)+'px,'+Math.round(top)+'px';if(k!==chain.at){chain.at=k;chain.style.transform=`translate(${k})`}
  const over1=b=>b.t>0&&b.npc!==S.n&&x+w>b.L&&x<b.L+b.w&&top+28>b.T&&top<b.T+b.h,dim=over1(bark)||over1(no);if(dim!==chain.dim){chain.dim=dim;chain.style.opacity=dim?0:''}}

/* ================= the pointing hand ================= */
const finger=el('div','fly',over);finger.id='hand';finger.hidden=true;finger.append(icon('finger',58));
const G={mode:null,to:null,path:null,t:0};
function where(S,t){const h=SN.sim.hit(S,t);return t.bubble?[h.bx,h.by]:[h.x,h.y]}
function guide(S,dt){const now=S.now;let to=null,drag=null;
  if(G.path){drag=G.path.filter(t=>S.items.includes(t)&&!S.q.includes(t));if(drag.length<2||(G.t+=dt)>9){G.path=null;drag=null}}
  if(!drag&&!S.n.job){if(G.point||S.idle>calm(S))to=S.npc.find(p=>p.instant)||SN.sim.hint(S);else if(slip&&slip.about&&!S.q.length&&!S.n.carry)to=slip.about}
  if(!drag&&!to){if(!finger.hidden)finger.hidden=true;G.to=null;return}
  finger.hidden=false;finger.classList.toggle('drag',!!drag);let X,Y;
  if(drag){const n=drag.length-1,u=(G.t%2.1)/1.7,p=SN.ease.io(clamp(u,0,1))*n,i=Math.min(n-1,Math.floor(p)),a=where(S,drag[i]),b=where(S,drag[i+1]);X=SN.lerp(a[0],b[0],p-i);Y=SN.lerp(a[1],b[1],p-i);finger.style.opacity=u>1.08?0:1}
  else{[X,Y]=where(S,to);finger.style.opacity=1;G.to=to}
  finger.style.transform=`translate(${Math.round(sx(X))}px,${Math.round(sy(Y))}px)`;G.y=sy(Y)}
/* how long somebody may stand and think before the hand comes: the first evening of day 1 sooner than day 30 */
const calm=S=>{const n=S.spec.n||99;return S.phase==='bed'?n<3?2.5:7:n===1?3:n<6?6:n<11?11:20};

/* ================= slips of paper ================= */
let slip=null,slipT=0;const later=[];
function note(o){if(slip&&o.key&&slip.key===o.key)return;if(slip&&!o.now&&!slip.toast){later.push(o);return}hush();show(o)}
function show(o){const n=el('div','',$('stage'));n.id='note';const low=o.low!=null?o.low:lower();n.className=low?'lo':'hi';skin(n,'slip',{r:10,stitch:5});if(o.icon)n.append(icon(o.icon,38));el('span','',n,o.text);n.key=o.key;n.toast=o.toast;slip=n;slipT=o.sec||2.4+o.text.length*.055;SN.audio.fx('paper',{v:.5})}
/* where a slip covers less of what has to be tapped */
function lower(){if(!S0)return false;const h=V().vh,a=V().top+88,b=h-160;let up=0,dn=0;const see=(t,w)=>{if(!t)return;const y=sy(where(S0,t)[1]);if(y<a)up+=w;else if(y>b)dn+=w};for(const i of S0.items)see(i,1);for(const p of S0.npc)if(p.need||p.instant)see(p,3);see(SN.sim.hint(S0),6);if(G.path)for(const t of G.path)see(t,6);return up>dn}
function hush(){if(!slip)return;const n=slip;slip=null;n.removeAttribute('id');n.classList.add('bye');n.style.display='none';bin(n)}
function slips(dt){if(slip&&(slipT-=dt)<=0){hush();if(!later.length)return}if(!slip&&later.length)show(later.shift())}

/* ---------- when each tip is worth reading ---------- */
const has=(S,k)=>S.items.some(i=>i.k===k),need=(S,k)=>S.npc.some(p=>p.need===k),st=(S,k)=>{for(const id in S.st)if(S.st[id].k===k)return S.st[id];return null},dirty=(S,k)=>{const s=st(S,k);return!!s&&!!s.dirty};
const WHEN={
  tap:S=>true, queue:S=>S.q.length>0, swipe:S=>S.stats.chores>1&&!!(G.path=G.swiped?null:row(S)), unqueue:S=>S.q.length>2&&S.stats.chores>3, bedtime:S=>S.phase==='bed',
  laundry:S=>has(S,'clothes'), chain:S=>S.chain.n>2, shine:S=>S.stats.shine>0, coco:S=>need(S,'bottle')||need(S,'nappy')||need(S,'cuddle'), feet:S=>S.npc.some(p=>p.who==='rex'&&p.instant),
  trash:S=>S.t>9&&has(S,'trash'), coffee:S=>S.t>20&&(st(S,'coffee')||{}).state==='done', dinner:S=>!!(st(S,'table')||{}).bubble, burn:S=>(st(S,'stove')||{}).state==='done',
  pap:S=>S.pops.some(p=>p.k==='pap'), bored:S=>need(S,'bored'), tantrum:S=>need(S,'tantrum'), bowl:S=>dirty(S,'bowl'), perch:S=>dirty(S,'perch'), vase:S=>S.npc.some(p=>p.who==='baron'&&p.instant),
  dust:S=>has(S,'dust')||dirty(S,'vanity')||dirty(S,'tub'), rain:S=>S.rain>0, dark:S=>S.dark>.3, lantern:S=>S.dark>.3, lullaby:()=>false, flip:()=>false, seek:()=>false, cosy:S=>!!S.cosy, quiet:S=>S.noise!=null,
  gull:S=>S.npc.some(p=>p.who==='bosun'), robot:S=>S.npc.some(p=>p.who==='robot'), hen:S=>S.npc.some(p=>/^hen/.test(p.who)), mug:S=>!!S.m.hour&&S.m.hour.stage==='mug', quiethour:S=>!!S.m.hour, inspect:S=>!!(S.m.inspect&&S.m.inspect.card), helper:S=>S.npc.some(p=>p.offer), swell:S=>Math.abs(S.tilt)>.2 };
const SIGN={tap:'finger',queue:'blocks',swipe:'hand',unqueue:'question',bedtime:'sleep',laundry:'washer',chain:'note',shine:'star',coco:'baby',lullaby:'moon',feet:'doormat',trash:'bin',coffee:'coffee',dinner:'soup',burn:'burnt',pap:'photographer',bored:'bored',tantrum:'angry',bowl:'bowl',vase:'vase',night:'cat',dust:'duster',perch:'parrot',inspect:'inspect',disguise:'disguise',onair:'onair',ladder:'arrow',swell:'swell',gull:'gull',line:'line',rain:'rain',helper:'hand',seek:'eye',cake:'cake',deco:'garland',peek:'eye',dark:'candle',lantern:'lantern',cosy:'cushion',robot:'robot',peace:'panel',gloria:'crown',hide:'curtain',flip:'pancakes',crooked:'cushion',fuse:'fuse',party:'lamp',tea:'tea',stop:'whistle',moustache:'mous2',quiet:'shh',errand:'pies',apple:'apple',jam:'jam',hen:'hen',washtub:'washtub',frost:'cold',door:'doorbell',table:'dumpling',hunt:'crown',fire:'fire',pack:'suitcase',tree:'tree',jars:'jars',salad:'salad',midnight:'clock',quiethour:'shh',mug:'mug'};
/* three things lying close enough for one stroke of the finger */
function row(S){let best=null,bs=1e9;const l=S.items.filter(i=>!S.q.includes(i));for(const a of l){const near=l.filter(b=>b.room===a.room).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y)).slice(0,3);if(near.length<2)continue;
    near.sort((p,q)=>p.x-q.x);let d=near.length<3?60:0;for(let i=1;i<near.length;i++)d+=Math.hypot(near[i].x-near[i-1].x,near[i].y-near[i-1].y);if(d<bs){bs=d;best=near}}return best}
let tips=[],tipT=0,rest=0;
/* what a slip is about: it lies at the other end of the house, and the hand points there (not at a washing line: nothing hangs on it yet) */
const whose=(S,f)=>S.npc.find(f),ABOUT={bowl:S=>st(S,'bowl'),perch:S=>st(S,'perch'),line:S=>st(S,'line'),coffee:S=>st(S,'coffee'),dinner:S=>st(S,'table'),burn:S=>st(S,'stove'),feet:S=>whose(S,p=>p.who==='rex'&&p.instant),pap:S=>S.pops.find(p=>p.k==='pap'),
  bored:S=>whose(S,p=>p.need==='bored'),tantrum:S=>whose(S,p=>p.need==='tantrum'),coco:S=>whose(S,p=>p.who==='coco'&&p.need),helper:S=>whose(S,p=>p.offer),vase:S=>whose(S,p=>p.who==='baron'),gull:S=>whose(S,p=>p.who==='bosun'),shine:S=>null};
/* these cannot wait; all the others leave six quiet seconds after the last slip */
const NOW={tap:1,queue:1,bedtime:1,feet:1,pap:1,bored:1,tantrum:1,vase:1,gull:1,peek:1,rain:1,coco:1,dinner:1};
function advise(S,dt){if(!slip)rest-=dt;if((tipT-=dt)>0||slip||S.phase==='over')return;tipT=.4;
  for(let i=0;i<tips.length;i++){const id=tips[i],w=WHEN[id];G.t=0;if(w?!w(S):S.now<3+i*8)continue;if(rest>0&&!NOW[id])continue;rest=6;
    tips.splice(i,1);SN.save.d.seen['h-'+id]=1;G.point=id==='queue'||id==='bedtime'||id==='tap';tipT=1.6;
    const about=ABOUT[id]&&ABOUT[id](S);show({icon:SIGN[id]||'star',text:T('help.'+id),key:id,low:id==='unqueue'?false:about?sy(where(S,about)[1])<V().top+130:undefined});slip.about=id==='line'?null:about;return}}

/* ================= listening ================= */
const mine=d=>on&&d.S===S0;
SN.on('bark',d=>{if(!mine(d)||!SN.has(d.key))return;const l=SN.lines(d.key)[d.i||0];if(!l)return;bark.o.classList.toggle('pet',!!PET[d.who]);bark.npc=d.npc||S0.n;talk(bark,l.text,SN.tune.bark.show)});
SN.on('refuse',d=>{if(!mine(d)||!SN.has('say.'+d.why))return;const t=d.thing;if(t&&t.x!=null){const h=SN.sim.hit(S0,t);no.X=h.x;no.Y=Math.min(h.y-h.r,t.bubble?h.by-14:1e9)}else{no.X=S0.n.x;no.Y=S0.n.y-60}no.npc=null;if(bark.t>.3)bark.t=.2;talk(no,T('say.'+d.why),1.9)});
SN.on('find',d=>{if(mine(d)&&SN.has('find.'+d.id+'.name'))note({icon:'star',text:T('ui.eve.find',{x:T('find.'+d.id+'.name')}),toast:1,sec:3})});
SN.on('goal',d=>{if(mine(d)&&SN.has('day.'+S0.id+'.heart')){bump(goal);note({icon:'heart',text:T('ui.goal.done',{x:T('day.'+S0.id+'.heart')}),toast:1,sec:2.6})}});
SN.on('faint',d=>{if(!mine(d))return;const p=S0.P.id==='mansion-winter'?'winter':S0.P.id;if(SN.has('faint.'+p))note({icon:p==='villa'?'panel':'star',text:T('faint.'+p),toast:1,sec:5})});
SN.on('chore',d=>{if(!mine(d))return;G.point=false;if(slip&&(slip.key==='tap'||slip.key==='queue')&&slipT>1.4)slipT=1.4});
SN.on('asleep',d=>{if(mine(d)){G.point=false;if(slip&&slip.key==='bedtime')slipT=Math.min(slipT,.6)}});

/* ================= the calls ================= */
SN.hud={sign:SIGN,
  /* a new day: which tips it brings; those already read stay away */
  reset(S){S0=S;F={};G.point=false;G.path=null;G.to=null;G.y=0;later.length=0;hush();const l=(SN.words.help&&SN.words.help[S.id])||[],seen=SN.save.d.seen;tips=l.filter(h=>!seen['h-'+h]&&SN.has('help.'+h));tipT=.35;rest=0;
    this.first=S.spec.n===1&&tips[0]==='tap';for(const b of[bark,no]){b.t=0;b.o.hidden=true}chain.hidden=finger.hidden=true;gauge.hidden=true;goal.hidden=false;
    for(const s of slots){s.t=s.was=null;s.k='';s.b.hidden=true}more.hidden=true},
  show(v){on=v;top.hidden=bottom.hidden=over.hidden=!v;if(!v){hush();later.length=0;gauge.hidden=true;F.gauge=null}else{F.sky=null;this.fit()}},
  fit(){if(!on)return;count();F.more=-1;F.sky=null},
  /* the world stands still until the very first tap: nobody is in a hurry to learn */
  waiting:S=>SN.hud.first&&S.phase==='day'&&S.now>.7&&!S.q.length&&S.stats.chores===0,
  touched(swept){this.first=false;if(swept){G.swiped=true;G.path=null;if(slip&&slip.key==='swipe')slipT=Math.min(slipT,.8)}},
  note,
  update(S,dt=0){if(!on)return;if(S!==S0)this.reset(S);
    const bed=(S.phase==='bed'||S.phase==='evening')&&!!S.spec.bed,kids=bed?S.npc.filter(p=>SN.sim.isKid(p)&&!p.asleep).length:S.left;
    if(set('mode',bed)){broom.replaceChildren(icon(bed?'sleep':'broom',30))}
    if(set('left',kids)){leftN.textContent=kids;bump(left)}
    if(set('coins',S.coins)){coinN.textContent=S.coins;bump(purse)}
    sky(S);aim(S);gauges(S);if(crowd)count();tickets(S);carry(S);ribbon(S);
    speak(bark,dt);speak(no,dt);advise(S,dt);guide(S,dt);slips(dt)}};
})(globalThis.SN=globalThis.SN||{});
