/* The game as one thing: sizes, the loop, the fingers, what comes after what, test hooks. What comes after what stands between the FLOW marks. */
(function(SN){'use strict';
const $=id=>document.getElementById(id),cv=$('g'),x=cv.getContext('2d',{alpha:false}),stage=$('stage'),ask=new URLSearchParams(location.search),T=SN.t,B=SN.screens,R=SN.render,V=SN.cam;
const quiet=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)');
/* mode: load | title | card (any card over a still house) | play | end (won, the wave runs) | pause | still (tests) | stopped */
let S=null,mode='load',clock=0,last=0,dirty=true,wait=0,cap=4.2e6,hold=true,rest=9,endT=0;
const D=()=>SN.save.d;

/* ================= size =================
   Nothing may flicker (ARCHITECTURE 8): setting the width or height of a canvas empties it. Only apply() does that, at the head of the one
   animation frame there is, and paints the whole picture before it returns. Safari's bar changes the height in every frame while it slides:
   the canvas has a size of its own (100lvh), the stage crops it, the layout is made for the smallest height (100svh), and a height counts
   only after standing still for 200 ms.
   V.vh: the height the picture is laid out for; V.ch: of the canvas; V.play: V.vh without the bar of the game; V.top, V.left, V.right: what the camera and the corners of the phone take. */
const ruler=h=>{const e=document.createElement('div');e.style.cssText='position:absolute;visibility:hidden;pointer-events:none;width:0;height:'+h;stage.append(e);return e},svh=ruler('100svh'),lvh=ruler('100lvh');
let stale=true,pend=0,since=0,settled=0,edge='';
/* what the phone takes at the top, right, bottom and left: it may change without a change of size, or a moment after it */
const insets=()=>{const c=getComputedStyle($('safe'));return[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].map(v=>parseFloat(v)||0)};
function tend(now){const vw=Math.max(1,stage.clientWidth),vh=Math.max(1,stage.clientHeight);
  if(vw!==V.vw||Math.abs(vh-settled)>120)return apply(vw,vh);
  if(vh!==pend){pend=vh;since=now;if(vh>V.ch){size(vw,vh+90);draw(true)}return}
  if(now-since<200)return;stale=false;if(vh!==settled||insets().join()!==edge)apply(vw,vh)}
function size(vw,ch){V.ch=ch;V.dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(cap/(vw*ch)));const w=Math.round(vw*V.dpr),h=Math.round(ch*V.dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}cv.style.width=vw+'px';cv.style.height=ch+'px'}
function apply(vw,vh){stale=false;pend=settled=vh;
  /* is the browser's bar what is sliding here? then 100svh and 100lvh differ, and the stage is as tall as the window */
  const s=svh.offsetHeight,l=lvh.offsetHeight,bar=s>200&&l>s&&l-s<=160&&vh>=s-1&&vh<=l+1&&Math.abs(vh-innerHeight)<2;
  V.vw=vw;V.vh=bar?s:vh;V.play=V.vh-SN.hud.height();const e=insets();edge=e.join();V.top=e[0];V.right=e[1];V.left=e[3];fade=0;size(vw,bar?l:vh);const again=R.fit();draw(true);
  if(again&&mode!=='load')repaint()}
/* other pictures for another density: behind a card, with the old frame standing still meanwhile */
function repaint(){if(mode==='play')flow.pause();hold=true;return R.prepare().then(ok=>{if(ok){hold=false;dirty=true}return ok})}
addEventListener('resize',()=>{stale=true});if(typeof ResizeObserver!=='undefined'){const o=new ResizeObserver(()=>{stale=true});o.observe(stage);o.observe($('safe'),{box:'border-box'})}

/* ================= the picture ================= */
let fade=0,old=null,first=true;
function draw(force){if(hold&&!force)return;R.settle();R.frame(x,S,clock);touches();
  if(fade){const u=(performance.now()-fade)/380;if(u>=1){fade=0;old.width=old.height=1}else{x.setTransform(1,0,0,1,0,0);x.globalAlpha=SN.clamp(1-SN.ease.io(SN.clamp(u,0,1)),0,1);x.drawImage(old,0,0,cv.width,cv.height);x.globalAlpha=1}}}
/* one picture melts into the next inside the same canvas */
function melt(change){if(SN.calm||hold||first||mode==='still'){first=false;fade=0;change();draw();return}old=old||document.createElement('canvas');old.width=cv.width>>1;old.height=cv.height>>1;old.getContext('2d',{alpha:false}).drawImage(cv,0,0,old.width,old.height);change();fade=performance.now();draw()}
/* a slow phone: over 37 ms a frame for 3 s: no live details; still so later: coarser pictures from the next level on. A phone that saves power
   draws 30 pictures a second (33 ms) and is not slow */
let slowT=0,slowN=0;
function pace(dt){slowT+=dt;slowN++;if(slowT<3)return;if(slowT/slowN>.037&&R.low<2&&!SN.test.calmly)R.low++;slowT=slowN=0}
function loop(now){requestAnimationFrame(loop);const real=Math.max(0,(now-last)/1000||0),dt=Math.min(.1,real);last=now;
  try{if(stale)tend(performance.now());if(hold)return;
    if(mode==='play'||mode==='end'){clock+=dt;rest=fingers.size?0:rest+dt;if(mode==='play'){for(let r=dt;r>1e-6&&mode==='play';r-=.05)SN.sim.step(S,Math.min(.05,r));if(real<.5)pace(real)}
      SN.fx.step(dt);R.camera(S,dt,rest);SN.hud.update(S,dt);draw();if(mode==='end'&&(endT-=dt)<=0)flow.over(SN.sim.result(S));return}
    if(mode==='still'||mode==='stopped')return;
    clock+=dt;wait-=dt;if(mode==='title'&&!SN.calm&&wait<=0){wait=.03;flow.drift(clock);dirty=true}
    if(dirty||fade||rings.length){dirty=false;draw()}
  }catch(e){mode='stopped';SN.fail(e,'frame');SN.hud.show(false);flow.title()}}

/* ================= the fingers ================= */
const fingers=new Map(),rings=[];let pinch=null,pvx=0,pvy=0,moved=0;
const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
/* the answer to every touch, in the same frame and under the finger */
const ring=(X,Y,hit)=>{if(rings.length>6)rings.shift();rings.push([X,Y,performance.now(),hit])};
function touches(){if(!rings.length)return;const now=performance.now();x.setTransform(V.dpr,0,0,V.dpr,0,0);for(let i=rings.length-1;i>=0;i--){const r=rings[i],u=(now-r[2])/(r[3]?380:240);if(u>=1||u<0){rings.splice(i,1);continue}x.globalAlpha=(1-u)*(r[3]?1:.6);x.lineWidth=r[3]?4*(1-u)+1:2;x.strokeStyle=r[3]?'#FFE28A':'#FFFFFF';x.beginPath();x.arc(r[0],r[1],8+18*SN.ease.out(u),0,6.2832);x.stroke()}x.globalAlpha=1}
function tapAt(X,Y){const a=R.arrow(X,Y);if(a){ring(X,Y,1);R.center(a[0],a[1],true);SN.audio.fx('tap');return}
  const ref=R.pick(S,X,Y),r=ref&&SN.sim.tap(S,ref);ring(X,Y,r&&r.ok);SN.test.last=ref;if(!r||!r.ok)SN.audio.fx('tap',{v:.5})}
const SLIP=10;
cv.addEventListener('pointerdown',e=>{SN.audio.unlock();if(mode!=='play'||e.pointerType==='mouse'&&e.button)return;const[X,Y]=pt(e);R.free();rest=0;pvx=pvy=0;
  /* the first finger on the glass: whoever is still in the list has left without a word (the system took the touch) */
  if(e.isPrimary)fingers.clear();
  fingers.set(e.pointerId,{x:X,y:Y,x0:X,y0:Y,far:0});try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(fingers.size===2)pinch=null});
cv.addEventListener('pointermove',e=>{const f=fingers.get(e.pointerId);if(!f||mode!=='play')return;const[X,Y]=pt(e),dx=X-f.x,dy=Y-f.y,now=performance.now();
  if(fingers.size===1){f.x=X;f.y=Y;const was=f.far;f.far=Math.max(f.far,Math.hypot(X-f.x0,Y-f.y0));if(f.far<SLIP)return;if(was<SLIP){moved=now;return}
    R.pan(dx,dy);const t=Math.max(.004,(now-moved)/1000),u=Math.min(1,t/.04);pvx+=(dx/t-pvx)*u;pvy+=(dy/t-pvy)*u;moved=now;return}
  if(fingers.size===2){const[a,b]=[...fingers.values()];f.x=X;f.y=Y;f.far=Math.max(f.far,Math.hypot(X-f.x0,Y-f.y0));if(a.far<SLIP&&b.far<SLIP)return;a.far=b.far=99;
    const d=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(pinch){R.pan(mx-pinch.x,my-pinch.y);R.zoom(d/pinch.d,mx,my)}pinch={d,x:mx,y:my}}});
/* two thumbs: neither has moved: two taps, not a pinch */
cv.addEventListener('pointerup',e=>{const f=fingers.get(e.pointerId);if(!f)return;fingers.delete(e.pointerId);pinch=null;rest=0;if(mode!=='play')return;
  if(f.far<SLIP)tapAt(f.x0,f.y0);else if(!fingers.size&&performance.now()-moved<70)R.fling(SN.clamp(pvx,-2600,2600),SN.clamp(pvy,-2600,2600))});
for(const n of['pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{fingers.delete(e.pointerId);pinch=null});
cv.addEventListener('wheel',e=>{e.preventDefault();if(mode!=='play')return;rest=0;const[X,Y]=pt(e);R.free();R.zoom(Math.exp(-SN.clamp(e.deltaY*(e.deltaMode?18:1),-120,120)*(e.ctrlKey?.008:.0016)),X,Y)},{passive:false});
addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='play')flow.pause()});
/* no page zoom, no selection, no menus; the page never moves and never goes "back". Safari goes back when a finger slides in from an edge, and
   only a touchstart that is cancelled keeps it from that: always on the house, on the rest of the page near the edges, but not on what is to be pressed */
for(const n of['gesturestart','gesturechange','dblclick','contextmenu','dragstart','selectstart'])document.addEventListener(n,e=>{if(e.target.tagName!=='INPUT')e.preventDefault()},{passive:false});
document.addEventListener('touchstart',e=>{const X=e.changedTouches[0].clientX;if(e.cancelable&&(e.target===cv||(X<24||X>innerWidth-24)&&!e.target.closest('button,a,input')))e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.target===cv)e.preventDefault()},{passive:false});

/* a call, another tab, a locked phone: the house waits */
const away=()=>{fingers.clear();pinch=null;flow.pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else{last=performance.now();dirty=stale=true}});addEventListener('pageshow',()=>{dirty=stale=true});addEventListener('pagehide',away);addEventListener('blur',()=>{fingers.clear();pinch=null});
let lock=null;const awake=on=>{try{if(on&&navigator.wakeLock&&!lock)navigator.wakeLock.request('screen').then(l=>{lock=l;l.addEventListener('release',()=>{lock=null})},()=>{});else if(!on&&lock)lock.release()}catch(_){}};

/* a level: the state, the camera on its place. seed: always the same game */
function begin(id,o={}){const d=D();S=SN.sim.begin(id,{seed:o.seed==null?(Math.random()*1e9|0):o.seed,easy:o.easy==null?d.easy:o.easy,up:o.up||d.up});clock=0;rest=9;SN.fx.clear();R.center(...S.lv.cam);if(R.low>1&&!R.coarse){R.coarse=true;if(R.fit()&&mode!=='still')repaint()}return S}

/* ==================================================== FLOW: from here on ====================================================
   May use: S, mode, begin(id), melt(fn), awake(on), dirty=true (draw once more), page() after a change of language.
   Title -> opening (once) -> level card -> play -> result -> shop -> story -> next level ... -> end -> dedication -> title. */
let level='l1',strolled=0,gift=null;
const seen=k=>!!D().seen[k],mark=k=>{D().seen[k]=1;SN.save.write()};
/* the earlier game is read once, when its words are first wanted; nothing is ever written there */
const theGift=()=>gift||(gift=SN.save.gift());
/* the words of the dedication: those written here (title: hold the star for 3 s), else those of the earlier game */
const dedWords=()=>D().ded||theGift().ded;
/* the story that stands before each level, told once */
const BEFORE={l1:['open',['open.1','open.2','open.3']],l2:['mid2',['mid2.1']],l3:['mid3',['mid3.1']]};
function approach(id){const[k,ids]=BEFORE[id];if(seen(k))return flow.start(id);mode='card';flow.story(ids,()=>{mark(k);flow.start(id)})}
/* behind the title the family strolls about. Only the pictures move: the rules are not stepped, nothing is heard */
function amble(dt){for(const p of[S.n,...S.ppl]){
    if(p.path.length){let left=(p===S.n||/mark|lina/.test(p.who)?1.7:2.2)*dt;p.anim='walk';p.mv=1;
      while(left>1e-6&&p.path.length){const c=p.path[0],dx=c[0]+.5-p.x,dy=c[1]+.5-p.y,d=Math.hypot(dx,dy);if(d>1e-6)p.a=Math.atan2(dy,dx);
        const go=Math.min(d,left);if(d>1e-6){p.x+=dx/d*go;p.y+=dy/d*go}p.ph+=go/1.55*6.2832;left-=go;if(go>=d)p.path.shift()}
      if(!p.path.length){p.mv=0;p.anim=Math.random()<.4?'wave':'idle';p.rest=1+Math.random()*3}}
    else{p.ph+=dt*2;p.rest=(p.rest==null?Math.random()*1.5:p.rest)-dt;if(p.rest<=0){const l=SN.house.stroll;p.path=SN.nav.path([p.x,p.y],l[Math.random()*l.length|0])||[];p.rest=1}}}}
const flow=SN.flow={
  get mode(){return mode},get S(){return S},
  title(){awake(false);SN.hud.show(false);melt(()=>{begin('l3',{seed:1});mode='title';R.bare=true;strolled=clock;flow.drift(clock)});SN.audio.track('title');
    B.title({play:flow.enter,levels:Object.keys(D().lv).length?flow.levels:null,settings:()=>B.settings(flow.title,true),lang(){SN.lang=D().lang=SN.lang==='ru'?'en':'ru';SN.save.write();page();flow.title()},
      star(){B.write({text:D().ded,earlier:theGift().ded},t=>{D().ded=SN.save.words(t);SN.save.write();flow.title()})}})},
  /* the villa behind the title: slowly from side to side, and alive */
  drift(c){if(SN.calm)return R.center(12,9);const a=c*.05,dt=SN.clamp(c-strolled,0,.1);strolled=c;if(dt&&mode==='title')amble(dt);R.center(12+5*Math.sin(a),8-4*Math.sin(a*.8))},
  /* "Play": the first level not yet won; when all are won, the list of them */
  enter(){const next=SN.levels.order.find(id=>!D().lv[id]);next?approach(next):flow.levels()},
  levels(){B.levels(flow.title,approach,D().lv.l3?{text:T(dedWords()?'ded.head':'ded.foot'),go:flow.end}:null)},
  story(ids,done){SN.hud.show(false);B.story(ids,done)},
  start(id,o){level=id;melt(()=>{mode='card';R.bare=true;begin(id,o)});SN.hud.show(false);B.level(id,flow.play)},
  play(){B.hide();R.bare=false;mode='play';if(S.t===0)R.center(...S.lv.cam);SN.hud.show(true);SN.hud.start(S);SN.hud.update(S,0);SN.audio.track('sunny');awake(true);last=performance.now()},
  pause(){if(mode!=='play')return;mode='pause';dirty=true;awake(false);B.pause({resume(){B.hide();mode='play';awake(true);last=performance.now()},restart:()=>flow.start(level),home:flow.title})},
  over(r){mode='card';awake(false);SN.hud.show(false);dirty=true;const d=D();if(!r.won){B.over({again:()=>flow.start(level),easy(){d.easy=1;SN.save.write();flow.start(level)}});return}
    const l=d.lv[level];d.lv[level]={t:l?Math.min(l.t,r.clock):r.clock,star:l&&l.star||r.star,n:(l?l.n:0)+1};d.coins+=r.coins;SN.save.write();
    const i=SN.levels.order.indexOf(level),nx=SN.levels.order[i+1],on=nx?()=>approach(nx):()=>seen('end')?flow.levels():flow.end();
    B.result(Object.assign({},r,{best:l?d.lv[level].t:null}),{next:nx?()=>B.shop(on):on,again:()=>flow.start(level),shop:()=>B.shop(on)})},
  end(){mode='card';SN.audio.track('tender');flow.story(['end.1','end.2'],()=>{B.dedication(dedWords(),flow.title);mark('end')})}
};
SN.on('over',d=>{if(d.S!==S||mode!=='play')return;mode='end';endT=d.won?1.6:.4;SN.hud.hint(null)});
SN.on('setting',d=>{if(S&&d.k==='easy')S.easy=D().easy;dirty=true});
/* ==================================================== FLOW: up to here ==================================================== */

/* ================= test hooks (ARCHITECTURE 9) ================= */
addEventListener('error',e=>{if(e.message)SN.errors.push(String(e.message))});
addEventListener('unhandledrejection',e=>SN.errors.push(String(e.reason)));
/* plays a state to second t, or to its end; think: seconds between two taps when there is nothing to do */
function bot(S,o,t){let w=0;const seen={};while(S.phase==='play'&&S.t<t){SN.sim.step(S,.05);if(o.fx){SN.fx.step(.05);clock+=.05}if(!S.q.length&&!S.n.job){w+=.05;if(w>=(o.think==null?.5:o.think)){w=0;const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}}return S}
SN.test={errors:SN.errors,ready:null,last:null,calmly:false,
  level(id,o){mode='card';level=id;begin(id,o);flow.play();return S},
  still(id,o={}){if(o.lang){SN.lang=o.lang;page()}mode='still';fade=0;rings.length=0;B.hide();V.z=o.z||1;R.fit();begin(id,Object.assign({seed:1,easy:0,up:{}},o));R.bare=false;if(o.hud!==0){SN.hud.show(true)}else SN.hud.show(false);bot(S,Object.assign({fx:1},o),o.t==null?20:o.t);if(o.cam)R.center(...o.cam);SN.hud.update(S,0);draw(true);return{t:S.t,left:S.left,phase:S.phase,items:S.items.length}},
  sim(id,o={}){const S=bot(SN.sim.begin(id,Object.assign({seed:1},o)),o,2000);return SN.sim.result(S)},
  screen(n,o={}){if(o.lang){SN.lang=o.lang;page()}const id=o.level||'l1',res=Object.assign({won:true,clock:66,perfect:70,star:1,score:1685,bonus:985,coins:112,stats:{}},o.result);
    if(n==='title')flow.title();else if(n==='open')flow.story(o.ids||['open.1','open.2','open.3'],flow.title);else if(n==='level')flow.start(id,{seed:1});
    else if(n==='pause'){SN.test.level(id,{seed:1});flow.pause()}
    else{SN.test.still(id,{t:o.t||20,hud:0});mode='card';level=id;if(n==='result')B.result(res,{next:flow.title,again:flow.title,shop:flow.title});else if(n==='over')B.over({again:flow.title,easy:flow.title});else if(n==='ded')B.dedication(o.text==null?dedWords():o.text,flow.title);else if(n==='write')B.write({text:o.text||'',earlier:''},flow.title);else if(n==='levels')B.levels(flow.title,flow.start);else B[n](flow.title)}return n},
  view(cx,cy,k){if(k){V.z=k/V.base}R.center(cx,cy);draw(true)},
  sheet,edges,bytes:R.bytes};
/* drawings on a floor-coloured sheet, two device px per unit times s */
function sheet(name,s=1){const c=document.createElement('canvas'),lay=(w,h,col='#DDB47E')=>{const q=SN.spr.q;c.width=w*q*s;c.height=h*q*s;const y=c.getContext('2d');y.scale(q*s,q*s);y.fillStyle=col;y.fillRect(0,0,w,h);return y};
  if(name==='people'){const y=lay(1120,680),who=['dasha','mark','lina','theo','sonya'];who.forEach((w,r)=>{for(let i=0;i<8;i++)SN.people.draw(y,w,40+i*46,100+r*110,{a:i*Math.PI/4,anim:'walk',ph:i*.8,clock:1});SN.people.POSES.forEach((p,i)=>SN.people.draw(y,w,420+i*50,100+r*110-(p==='jump'?0:0),{a:i%2?Math.PI/2:0,anim:p,ph:1,p:.5,clock:1,z:/sit|eat/.test(p)?19:0,hold:p==='carry'?{k:'clothes',n:3}:null}))});
    ['sleep','sit','call','cry','happy'].forEach((m,i)=>SN.people.draw(y,'button',40+i*46,640,{anim:m,clock:1}))}
  else if(name==='furn'||name==='dirty'){const l=SN.house.f.filter(o=>name==='furn'?SN.house.f.find(q=>q.kind===o.kind&&(q.kind!=='kidbed'||q===o))===o:o.mess),y=lay(1180,Math.ceil(l.length/6)*150+30);l.forEach((o,i)=>{const p=SN.furn.sprite(o,name==='dirty'?'dirty':'clean'),X=20+i%6*195+o.d*24+10,Y=(i/6|0)*150+80;if(name==='dirty')SN.put(y,SN.glow(p,R.red),X,Y);SN.put(y,p,X,Y);if(name==='furn')for(const[j,v]of SN.furn.variants(o).slice(2).entries())SN.put(y,SN.furn.sprite(o,v),X+70+j*60,Y);y.fillStyle='#3B2A33';y.font='9px Rubik,sans-serif';y.fillText(o.id,X-20,Y+68)})}
  else if(name==='items'){const y=lay(320,200);['rubbish','puddle','clothes','toy'].forEach((k,r)=>{for(let v=0;v<4;v++){y.save();y.translate(35+v*50,30+r*42);SN.items.mess(y,{k,v,x:0,y:0});y.restore()}y.save();y.translate(265,30+r*42);SN.items.mess(y,{k,v:0,x:0,y:0},true);y.restore()})}
  else if(name==='icons'){const l=SN.items.ICONS,y=lay(l.length*42+20,170);l.forEach((n,i)=>{SN.items.badge(y,35+i*42,30,n,{ring:i/l.length,col:'#7A4FD0'});y.fillStyle='#19A7BE';y.fillRect(20+i*42,70,30,30);SN.items.icon(y,n,35+i*42,85,24)});for(let i=0;i<8;i++){SN.items.arrow(y,40+i*60,135,i*Math.PI/4,'mess','#E02A32',i);SN.items.tick(y,560+i*28,135,i+1)}}
  return c}
/* sprites whose drawing comes too near the edge of their canvas: widen SN.furn.air. The air for the glow comes with the glow */
function edges(){const bad=[];for(const o of SN.house.f)for(const v of SN.furn.variants(o)){const s=SN.furn.sprite(o,v),c=s.c,w=c.width,h=c.height,m=Math.max(1,Math.floor(.4*s.q)),d=c.getContext('2d').getImageData(0,0,w,h).data;let l=w,r=0,t=h,b=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>20){if(i<l)l=i;if(i>r)r=i;if(j<t)t=j;if(j>b)b=j}
  const q=k=>Math.ceil(k/s.q);if(l<m)bad.push(o.id+' '+v+': left +'+q(m-l));if(t<m)bad.push(o.id+' '+v+': top +'+q(m-t));if(w-r<m)bad.push(o.id+' '+v+': right +'+q(m-w+r));if(h-b<m)bad.push(o.id+' '+v+': bottom +'+q(m-h+b))}return bad}

/* ================= go ================= */
SN.calm=!!(quiet&&quiet.matches);if(quiet&&quiet.addEventListener)quiet.addEventListener('change',()=>{SN.calm=quiet.matches});
function page(){document.documentElement.lang=SN.lang;document.title=T('ui.name');cv.setAttribute('aria-label',T('ui.aria.game'))}
SN.save.load();
/* the perfect times were made longer once: a level already cleaned that fast has its star now */
for(const id in SN.save.d.lv){const l=SN.save.d.lv[id];if(l.n&&l.t<=SN.levels[id].perfect)l.star=1}
const wish=ask.get('lang'),pick=l=>l==='ru'||l==='en'?l:null;
SN.lang=pick(wish)||D().lang||SN.save.gift().lang||(/^(ru|be|uk|kk)/i.test(navigator.language||'')?'ru':'en');
SN.audio.set({music:D().music,fx:D().fx});page();$('wait').textContent=T('ui.loading');$('name').removeAttribute('id');
apply(Math.max(1,stage.clientWidth),Math.max(1,stage.clientHeight));
/* letters painted on canvases need their fonts, which may come late or never */
const fonts=document.fonts&&document.fonts.load?Promise.race([Promise.all(['900 12px Rubik','italic 900 12px Rubik','700 12px Rubik','500 12px Rubik','600 30px Caveat'].map(f=>document.fonts.load(f,'Да1').catch(()=>0))),new Promise(ok=>setTimeout(ok,2500))]):Promise.resolve();
SN.test.ready=Promise.all([R.prepare(),fonts]).then(()=>{hold=false;mode='card';$('load').remove();last=performance.now();const l=ask.get('level');if(l&&SN.levels[l])SN.test.level(l,{seed:ask.has('seed')?+ask.get('seed'):null});else flow.title();return true});
requestAnimationFrame(t=>{last=t;loop(t)});
})(globalThis.SN=globalThis.SN||{});
