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
  if(again&&mode!=='load'&&!moving)repaint()}
/* other pictures for another density: behind a card, with the old frame standing still meanwhile */
function repaint(){if(mode==='play')flow.pause();hold=true;return R.prepare().then(ok=>{if(ok){hold=false;dirty=true}return ok})}
addEventListener('resize',()=>{stale=true});if(typeof ResizeObserver!=='undefined'){const o=new ResizeObserver(()=>{stale=true});o.observe(stage);o.observe($('safe'),{box:'border-box'})}

/* ================= the picture ================= */
let fade=0,old=null,first=true,moving=false;
/* what was seen last is kept, at half the size */
function keep(){old=old||document.createElement('canvas');old.width=cv.width>>1;old.height=cv.height>>1;old.getContext('2d',{alpha:false}).drawImage(cv,0,0,old.width,old.height)}
/* between two houses there is nothing to draw: the last picture stays, or the colour of the sky */
function still(){x.setTransform(1,0,0,1,0,0);x.fillStyle='#38B4D4';x.fillRect(0,0,cv.width,cv.height);if(moving)x.drawImage(old,0,0,cv.width,cv.height)}
function draw(force){if(hold&&!force)return;if(moving||R.blank)return still();R.settle();R.frame(x,S,clock);touches();
  if(fade){const u=(performance.now()-fade)/380;if(u>=1){fade=0;old.width=old.height=1}else{x.setTransform(1,0,0,1,0,0);x.globalAlpha=SN.clamp(1-SN.ease.io(SN.clamp(u,0,1)),0,1);x.drawImage(old,0,0,cv.width,cv.height);x.globalAlpha=1}}}
/* one picture melts into the next inside the same canvas */
function melt(change){if(SN.calm||hold||first||mode==='still'){first=false;fade=0;change();draw();return}keep();change();fade=performance.now();draw()}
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
/* s: how far the picture had moved away under the finger */
function tapAt(X,Y,s){const a=SN.hud.aim(X,Y)||R.arrow(X,Y);SN.test.tap={x:X,y:Y,arrow:a};if(a){ring(X,Y,1);R.center(a[0],a[1],true);SN.audio.fx('tap');return}
  const ref=R.pick(S,X+s[0],Y+s[1]),r=ref&&SN.sim.tap(S,ref);ring(X,Y,r&&r.ok);SN.test.last=ref;if(!r||!r.ok)SN.audio.fx('tap',{v:.5})}
const SLIP=10;
cv.addEventListener('pointerdown',e=>{SN.audio.unlock();if(mode!=='play'||e.pointerType==='mouse'&&e.button)return;const[X,Y]=pt(e),s=R.free()||[0,0];rest=0;pvx=pvy=0;
  /* the first finger on the glass: whoever is still in the list has left without a word (the system took the touch) */
  if(e.isPrimary)fingers.clear();
  fingers.set(e.pointerId,{x:X,y:Y,x0:X,y0:Y,far:0,s});try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(fingers.size===2)pinch=null});
cv.addEventListener('pointermove',e=>{const f=fingers.get(e.pointerId);if(!f||mode!=='play')return;const[X,Y]=pt(e),dx=X-f.x,dy=Y-f.y,now=performance.now();
  if(fingers.size===1){f.x=X;f.y=Y;const was=f.far;f.far=Math.max(f.far,Math.hypot(X-f.x0,Y-f.y0));if(f.far<SLIP)return;if(was<SLIP){moved=now;return}
    R.pan(dx,dy);const t=Math.max(.004,(now-moved)/1000),u=Math.min(1,t/.04);pvx+=(dx/t-pvx)*u;pvy+=(dy/t-pvy)*u;moved=now;return}
  if(fingers.size===2){const[a,b]=[...fingers.values()];f.x=X;f.y=Y;f.far=Math.max(f.far,Math.hypot(X-f.x0,Y-f.y0));if(a.far<SLIP&&b.far<SLIP)return;a.far=b.far=99;
    const d=Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(pinch){R.pan(mx-pinch.x,my-pinch.y);R.zoom(d/pinch.d,mx,my)}pinch={d,x:mx,y:my}}});
/* two thumbs: neither has moved: two taps, not a pinch */
cv.addEventListener('pointerup',e=>{const f=fingers.get(e.pointerId);if(!f)return;fingers.delete(e.pointerId);pinch=null;rest=0;if(mode!=='play')return;
  if(f.far<SLIP)tapAt(f.x0,f.y0,f.s);else if(!fingers.size&&performance.now()-moved<70)R.fling(SN.clamp(pvx,-2600,2600),SN.clamp(pvy,-2600,2600))});
for(const n of['pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{fingers.delete(e.pointerId);pinch=null});
cv.addEventListener('wheel',e=>{e.preventDefault();if(mode!=='play')return;rest=0;const[X,Y]=pt(e);R.free();R.zoom(Math.exp(-SN.clamp(e.deltaY*(e.deltaMode?18:1),-120,120)*(e.ctrlKey?.008:.0016)),X,Y)},{passive:false});
addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='play')flow.pause()});
/* no page zoom, no selection, no menus; the page never moves and never goes "back". Safari goes back when a finger slides in from an edge, and
   only a touchstart that is cancelled keeps it from that: always on the house, on the rest of the page near the edges, but not on what is to be pressed.
   Chrome goes back when a drag that begins on the broom is left to it */
for(const n of['gesturestart','gesturechange','dblclick','contextmenu','dragstart','selectstart'])document.addEventListener(n,e=>{const q=e.target.nodeType===3?e.target.parentElement:e.target;if(!(q&&q.closest&&q.closest('input,textarea,.code')))e.preventDefault()},{passive:false});
document.addEventListener('touchstart',e=>{const X=e.changedTouches[0].clientX;if(e.cancelable&&(e.target===cv||(X<24||X>innerWidth-24)&&!e.target.closest('button,a,input')))e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.target===cv||e.target.closest('#hud'))e.preventDefault()},{passive:false});

/* a call, another tab, a locked phone: the house waits */
const away=()=>{fingers.clear();pinch=null;if(mode==='end')flow.over(SN.sim.result(S));else flow.pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else{last=performance.now();dirty=stale=true}});addEventListener('pageshow',()=>{dirty=stale=true});addEventListener('pagehide',away);addEventListener('blur',()=>{fingers.clear();pinch=null});
let lock=null;const awake=on=>{try{if(on&&navigator.wakeLock&&!lock)navigator.wakeLock.request('screen').then(l=>{lock=l;l.addEventListener('release',()=>{lock=null})},()=>{});else if(!on&&lock)lock.release()}catch(_){}};

/* a level: the state, the camera on its place. seed: always the same game. The world of a house may have several stages: whoever only wants the house to
   be seen (title, the way) takes the one that is painted: o.as */
const staged=l=>SN.shell.stage===(l.stage||null)?l:Object.assign({},l,{stage:SN.shell.stage});
function begin(id,o={}){const d=D(),l=attended(id);S=SN.sim.begin(o.as?staged(l):l,{seed:o.seed==null?(Math.random()*1e9|0):o.seed,easy:o.easy==null?d.easy:o.easy,up:o.up||d.up,again:d.lv[id]?1:0});clock=0;rest=9;SN.fx.clear();R.center(...S.lv.cam);if(R.low>1&&!R.coarse){R.coarse=true;if(R.fit()&&mode!=='still')repaint()}R.level(S.lv);return S}

/* ==================================================== FLOW: from here on ====================================================
   May use: S, mode, begin(id), melt(fn), awake(on), dirty=true (draw once more), page() after a change of language.
   Title -> level card (before it, once, its story) -> play -> result -> shop -> story -> next level ... -> the last level of a house:
   closing cards -> present -> the next house, or "to be continued" -> the houses. Every way into a level leads through approach(). */
let level='l1',strolled=0,given=0;
const seen=k=>!!D().seen[k],mark=k=>{D().seen[k]=1;SN.save.write()};
/* the story that stands before a level, told once: [name in the save, its cards] */
const story=id=>{const n=+id.slice(1);return n===1?['open',['open.1','open.2','open.3']]:n<4?['mid'+n,['mid'+n+'.1']]:n%10===1?opening(SN.houses.of(id)):['s'+n,['s'+n]]};
const houseOf=id=>SN.houses.list.find(h=>h.id===id),stageOf=id=>SN.houses.of(id)===SN.house.id&&SN.levels[id]&&SN.levels[id].stage||null,opening=id=>{const k='o'+houseOf(id).n;return[k,[k+'.1',k+'.2',k+'.3']]},fresh=id=>id!=='villa'&&!seen(opening(id)[0]);
/* Guests of a level who live in another house (level 40): their looks are fetched, for a few seconds at most, behind the card that is there. Whoever does
   not arrive is not missed: attended() */
const LATE=6000,known=who=>who in SN.people.LOOK,homeOf=who=>SN.houses.list.find(h=>SN.houses.byId[h.id]&&SN.houses.byId[h.id].family[who]).id,
  invited=id=>(SN.levels[id].guests||[]).filter(who=>!known(who)),
  gather=ids=>ids.length?Promise.race([SN.need.cast(ids),new Promise(ok=>setTimeout(ok,LATE))]):Promise.resolve(),
  hosts=id=>gather([...new Set(invited(id).map(homeOf))]);
/* a level without the guests who did not come: nobody rings for them, nobody waits for their lemonade */
function attended(id){const l=SN.levels[id],off=invited(id);if(!off.length)return l;const guests=l.guests.filter(known);let n=guests.length;
  return Object.assign({},l,{guests,wishes:(l.wishes||[]).filter(w=>!off.includes(w[2])),calls:l.calls.filter(c=>c[1]!=='bell'||n-->0)})}
function approach(id){const h=SN.houses.of(id),go=()=>approach(id);if(h!==SN.house.id)return fresh(h)?(mode='card',SN.hud.show(false),SN.need(h),B.invite(h,()=>travel(h,go,id),flow.title)):travel(h,go,id);
  const[k,ids]=story(id),coming=hosts(id),on=()=>coming.then(()=>flow.start(id));if(seen(k))return on();mode='card';flow.story(ids,()=>{mark(k);on()})}
/* From one house into another: first its files come, then the old pictures go and the new ones are painted, so that never two houses lie in the memory.
   Until its files are there she can turn back, and if they do not come nothing has changed. The first time a button leads on, later it goes by itself */
async function travel(id,then,level){mode='card';SN.hud.show(false);awake(false);let off=false;const card=B.travel(id,{go:fresh(id)?then:null,back(){off=true;flow.title()},again:()=>travel(id,then,level)});
  const here=await SN.need(id,u=>card.tell(u*.4));if(off)return;if(!here)return card.lost();
  card.packed();await move(id,u=>card.tell(.4+u*.6),level);fade=SN.calm?0:performance.now();draw();card.ready();if(!fresh(id))then()}
/* the pictures of a house whose files are there. Ends with the house behind the card. One move after the other: two at once would each stop the painting
   of the other and begin again, for ever */
let going=Promise.resolve();
const move=(id,tell,level)=>going=going.then(()=>paint(id,tell,level));
async function paint(id,tell,level){mode='card';keep();hold=moving=true;fade=0;S=null;SN.fx.clear();SN.at(id);if(level)SN.shell.stage=stageOf(level);while(!await R.prepare(tell)||R.fit());hold=moving=false;begin(SN.house.title.level,{seed:1,as:1});R.bare=true;R.center(...SN.house.title.at)}
/* behind the title the family strolls about. Only the pictures move: the rules are not stepped, nothing is heard */
function amble(dt){for(const p of[S.n,...S.ppl]){
    if(p.path.length){let left=(p.walk||1.7)*dt;p.anim='walk';p.mv=1;
      while(left>1e-6&&p.path.length){const c=p.path[0],dx=c[0]+.5-p.x,dy=c[1]+.5-p.y,d=Math.hypot(dx,dy);if(d>1e-6)p.a=Math.atan2(dy,dx);
        const go=Math.min(d,left);if(d>1e-6){p.x+=dx/d*go;p.y+=dy/d*go}p.ph+=go/p.stride*6.2832;left-=go;if(go>=d)p.path.shift()}
      if(!p.path.length){p.mv=0;p.anim=Math.random()<.4?'wave':'idle';p.rest=1+Math.random()*3}}
    else{p.ph+=dt*2;p.rest=(p.rest==null?Math.random()*1.5:p.rest)-dt;if(p.rest<=0){const l=SN.house.stroll;p.path=SN.nav.path([p.x,p.y],l[Math.random()*l.length|0])||[];p.rest=1}}}}
/* the present house in front of another world: the picture stands still meanwhile */
const staging=()=>{keep();hold=true;return going=going.then(repaint).then(ok=>{fade=SN.calm||!ok?0:performance.now();return ok})};
/* the house with the feast at the end */
const FEAST='court';
const flow=SN.flow={
  get mode(){return mode},get S(){return S},
  title(){awake(false);SN.hud.show(false);melt(()=>{begin(SN.house.title.level,{seed:1,as:1});mode='title';R.bare=true;strolled=clock;flow.drift(clock)});overture();
    const won=Object.keys(D().lv).length,stars=given;given=0;
    B.title({play:flow.enter,map:won?flow.map:null,move:won?null:()=>B.move({back:flow.title,first:true,home:flow.title}),next:flow.next(),house:flow.news(),stars,settings:()=>B.settings(flow.title,true),
      lang(){SN.lang=D().lang=SN.lang==='ru'?'en':'ru';SN.save.write();page();flow.title()},
      star(){B.write({text:D().ded},t=>{D().ded=SN.save.words(t);SN.save.write();flow.title()})}})},
  /* the house behind the title: slowly from side to side, and alive */
  drift(c){const[x,y]=SN.house.title.at;if(SN.calm)return R.center(x,y);const a=c*.05,dt=SN.clamp(c-strolled,0,.1);strolled=c;if(dt&&mode==='title')amble(dt);R.center(x+5*Math.sin(a),y-4*Math.sin(a*.8))},
  /* "Play": a present that is still waiting (she left between the last level and its cards); the first level not yet won; when all are won, the houses */
  /* the house of the next level, if she has never been there */
  news(){const id=flow.next(),h=id&&SN.houses.of(id);return h&&h!==SN.house.id&&fresh(h)?h:null},
  next:()=>SN.levels.order.find(id=>!D().lv[id])||null,
  enter(){const h=SN.houses.list.find(h=>h.out&&D().lv['l'+h.to]&&!seen('gift-'+h.id)),id=flow.next();h?flow.closing(h.id):seen('gift-'+FEAST)&&!seen('fin')?flow.finale():id?approach(id):flow.map()},
  /* the dedication belongs to the end of the game; whoever has seen it finds it at the foot of the houses. Before the finale that is the old end of the villa,
     with nothing on it that is not known already */
  map(){mode='card';SN.hud.show(false);SN.need.cards();const fin=seen('fin');B.map(flow.title,approach,fin||seen('end')?{text:T(fin||D().ded?'ded.head':'ded.foot'),go:fin?flow.finale:flow.end}:null)},
  story(ids,done){SN.hud.show(false);B.story(ids,done)},
  start(id,o){level=D().last=id;SN.save.write();SN.shell.stage=stageOf(id);const paint=R.stale?staging():null;melt(()=>{mode='card';R.bare=true;begin(id,o)});SN.hud.show(false);
    /* another stage of the world: it is painted behind the card, and the button waits for it */B.level(id,flow.play,paint)},
  play(){B.hide();R.bare=false;mode='play';if(S.t===0)R.center(...S.lv.cam);SN.hud.show(true);SN.hud.start(S);SN.hud.update(S,0);SN.audio.track(SN.house.music);awake(true);last=performance.now()},
  pause(){if(mode!=='play')return;mode='pause';dirty=true;awake(false);B.pause({resume(){B.hide();mode='play';awake(true);last=performance.now()},restart:()=>flow.start(level),home:flow.title})},
  over(r){mode='card';awake(false);SN.hud.show(false);dirty=true;const d=D();if(!r.won){B.over({again:()=>flow.start(level),easy(){d.easy=1;SN.save.write();flow.start(level)}});return}
    const l=d.lv[level],first=r.star&&!(l&&l.star)?1:0;d.lv[level]={t:l?Math.min(l.t,r.clock):r.clock,star:l&&l.star||r.star,n:(l?l.n:0)+1};d.coins+=r.coins;SN.save.write();
    const o=SN.levels.order,nx=o[o.indexOf(level)+1],far=o[o.indexOf(level)+2],here=S.house,end=!nx||SN.houses.of(nx)!==here,on=!end?()=>approach(nx):seen('gift-'+here)?flow.map:()=>flow.closing(here);
    /* the next house is near: its pictures come quietly in advance */
    if(far&&SN.houses.of(far)!==here)SN.need(SN.houses.of(far));for(const q of[nx,far])if(q&&SN.houses.of(q)===here)hosts(q);
    B.result(Object.assign({},r,{best:l?d.lv[level].t:null,first}),{next:end&&!seen('gift-'+here)?on:()=>B.shop(on),again:()=>flow.start(level),shop:()=>B.shop(on)})},
  /* a house is finished for the first time: two cards, the present, what comes next. In the last one the present comes first: she wears it at the finale */
  closing(id){if(SN.house.id!==id)return travel(id,()=>flow.closing(id));mode='card';const{n}=houseOf(id),on=SN.houses.list.find(h=>h.n===n+1&&h.out),
    present=then=>{const d=D();if(!seen('gift-'+id)){d.coins+=SN.tune.gift;mark('gift-'+id)}B.gift(id,then)};
    if(id===FEAST)return present(flow.finale);flow.story(['c'+n+'.1','c'+n+'.2'],()=>present(on?()=>approach(flow.next()||'l'+on.from):()=>B.soon(flow.map)))},
  /* The end of the forty levels, for which everybody comes: played by houses/court/scenes.js. The first time the invitation of the next house follows (or, if none is
     open, a look ahead), later the houses */
  finale(){if(SN.house.id!==FEAST)return travel(FEAST,flow.finale);mode='card';SN.hud.show(false);const first=!seen('fin');
    gather(SN.houses.list.filter(h=>h.n<houseOf(FEAST).n).map(h=>h.id)).then(()=>SN.finale(SN.save.last,()=>{mark('fin');overture();const id=flow.next();!first?flow.map():id?approach(id):B.soon(flow.map)}))},
  /* the old end belongs to the villa */
  end(){if(SN.house.id!=='villa')return travel('villa',flow.end);mode='card';SN.audio.track('tender');flow.story(['end.1','end.2'],()=>{B.dedication(D().ded,()=>{overture();flow.map()});mark('end')})}
};
/* behind the title: the tune of the house, slower */
const overture=()=>SN.house.id==='villa'?SN.audio.track('title'):SN.audio.track(SN.house.music,{slow:1});
SN.on('over',d=>{if(d.S!==S||mode!=='play')return;mode='end';endT=d.won?1.6:.4;SN.hud.hint(null)});
/* 'game': another game has come in by a code */
const dress=()=>{SN.people.outfit=Object.assign({},D().wear)};
SN.on('setting',d=>{if(S&&(d.k==='easy'||d.k==='game'))S.easy=D().easy;if(d.k==='wear'||d.k==='game')dress();dirty=true});
/* ==================================================== FLOW: up to here ==================================================== */

/* ================= test hooks (ARCHITECTURE 9) ================= */
addEventListener('error',e=>{if(e.message)SN.errors.push(String(e.message))});
addEventListener('unhandledrejection',e=>SN.errors.push(String(e.reason)));
/* plays a state to second t, or to its end; think: seconds between two taps when there is nothing to do */
function bot(S,o,t){let w=0;const seen={};while(S.phase==='play'&&S.t<t){SN.sim.step(S,.05);if(o.fx){SN.fx.step(.05);clock+=.05}if(!S.q.length&&!S.n.job){w+=.05;if(w>=(o.think==null?.5:o.think)){w=0;const h=SN.sim.hint(S);if(h)SN.sim.tap(S,h)}}}return S}
/* another house, also one that is not out: its pictures are fetched, the old ones go */
async function house(id,level){if(SN.house.id===id)return true;const ok=await SN.need(id);if(ok)await move(id,null,level);return ok}
/* now, or once the house of the level and its guests are there */
const inside=(id,fn)=>{const h=SN.houses.of(id);if(moving)return going.then(()=>inside(id,fn));if(h!==SN.house.id)return house(h,id).then(ok=>ok&&inside(id,fn));SN.shell.stage=stageOf(id);if(R.stale)return staging().then(()=>inside(id,fn));return invited(id).length?hosts(id).then(fn):fn()};
SN.test={errors:SN.errors,ready:null,last:null,tap:null,calmly:false,house,
  level:(id,o)=>inside(id,()=>{mode='card';level=id;begin(id,o);flow.play();return S}),
  still:(id,o={})=>inside(id,()=>{if(o.lang){SN.lang=o.lang;page()}mode='still';fade=0;rings.length=0;B.hide();V.z=o.z||1;R.fit();begin(id,Object.assign({seed:1,easy:0,up:{}},o));R.bare=false;if(o.hud!==0){SN.hud.show(true)}else SN.hud.show(false);bot(S,Object.assign({fx:1},o),o.t==null?20:o.t);if(o.cam)R.center(...o.cam);SN.hud.update(S,0);draw(true);return{t:S.t,left:S.left,phase:S.phase,items:S.items.length}}),
  sim(id,o={}){const S=bot(SN.sim.begin(id,Object.assign({seed:1},o)),o,2000);return SN.sim.result(S)},
  screen(n,o={}){if(o.lang){SN.lang=o.lang;page()}const id=o.level||'l1',home=flow.title,res=Object.assign({won:true,clock:66,perfect:70,star:1,score:1685,bonus:985,coins:112,stats:{}},o.result);
    if(n==='title')home();else if(n==='level')flow.start(id,{seed:1});else if(n==='pause'){SN.test.level(id,{seed:1});flow.pause()}
    else{SN.test.still(id,{t:o.t||20,hud:0});mode='card';level=id;
      ({map:()=>B.map(home,flow.start,null),invite:()=>B.invite(o.house||'penthouse',home,home),way:()=>B.travel(o.house||'penthouse',{go:home,back:home,again:home}).tell(.6),open:()=>B.story(o.ids||['open.1','open.2','open.3'],home),story:()=>B.story(o.ids||['s4'],home),result:()=>B.result(res,{next:home,again:home,shop:home}),over:()=>B.over({again:home,easy:home}),
        shop:()=>B.shop(home),look:()=>B.shop(home,'look'),settings:()=>B.settings(home,true),move:()=>B.move({back:home,home}),gift:()=>B.gift(SN.house.id,home),soon:()=>B.soon(home),
        ded:()=>B.dedication(o.text||'',home),fin:()=>SN.finale(()=>o.text||'',home),write:()=>B.write({text:o.text||''},home)})[n]()}return n},
  view(cx,cy,k){if(k){V.z=k/V.base}R.center(cx,cy);draw(true)},
  sheet,edges,bytes:R.bytes};
/* drawings on a floor-coloured sheet, two device px per unit times s */
function sheet(name,s=1){const c=document.createElement('canvas'),lay=(w,h,col='#DDB47E')=>{const q=SN.spr.q;c.width=w*q*s;c.height=h*q*s;const y=c.getContext('2d');y.scale(q*s,q*s);y.fillStyle=col;y.fillRect(0,0,w,h);return y};
  if(name==='people'){const P=SN.people,who=Object.keys(P.LOOK),dogs=Object.keys(SN.pets.H),y=lay(430+P.POSES.length*50,who.length*110+70+dogs.length*60);who.forEach((w,r)=>{for(let i=0;i<8;i++)P.draw(y,w,40+i*46,100+r*110,{a:i*Math.PI/4,anim:'walk',ph:i*.8,clock:1});P.POSES.forEach((p,i)=>P.draw(y,w,420+i*50,100+r*110,{a:i%2?Math.PI/2:0,anim:p,ph:1,p:.5,clock:1,z:/sit|eat/.test(p)?19:0,hold:p==='carry'?{k:'clothes',n:3}:null}))});
    const b=who.length*110;['sleep','sit','call','cry','happy'].forEach((m,i)=>P.draw(y,'button',40+i*46,b+50,{anim:m,clock:1}));dogs.forEach((d,r)=>{for(let i=0;i<8;i++)SN.pets[d](y,40+i*46,b+100+r*60,{a:i*Math.PI/4,anim:'walk',ph:i*.8,clock:1});['stand','run','sit','up','lie','sleep','shake'].forEach((p,i)=>SN.pets[d](y,430+i*56,b+100+r*60,{a:Math.PI/4,anim:p,ph:1,clock:1}))})}
  else if(name==='furn'||name==='dirty'){const l=SN.house.f.filter(o=>o.open?false:name==='furn'?SN.house.f.find(q=>q.kind===o.kind&&(q.kind!=='kidbed'||q===o))===o:o.mess),y=lay(1180,Math.ceil(l.length/6)*150+30);l.forEach((o,i)=>{const p=SN.furn.sprite(o,name==='dirty'?'dirty':'clean'),X=20+i%6*195+o.d*24+10,Y=(i/6|0)*150+80;if(name==='dirty')SN.put(y,SN.glow(p,R.red),X,Y);SN.put(y,p,X,Y);if(name==='furn')for(const[j,v]of SN.furn.variants(o).slice(2).entries())SN.put(y,SN.furn.sprite(o,v),X+70+j*60,Y);y.fillStyle='#3B2A33';y.font='9px Rubik,sans-serif';y.fillText(o.id,X-20,Y+68)})}
  else if(name==='items'){const l=Object.keys(SN.tune.floor).filter(k=>k in SN.items.COL),y=lay(370,30+l.length*42);l.forEach((k,r)=>{for(let v=0;v<6;v++){y.save();y.translate(35+v*50+(v>4?15:0),30+r*42);SN.items.mess(y,{k,v,x:0,y:0},v>4);y.restore()}})}
  else if(name==='icons'){const l=SN.items.ICONS,y=lay(l.length*42+20,170);l.forEach((n,i)=>{SN.items.badge(y,35+i*42,30,n,{ring:i/l.length,col:'#7A4FD0'});y.fillStyle='#19A7BE';y.fillRect(20+i*42,70,30,30);SN.items.icon(y,n,35+i*42,85,24)});for(let i=0;i<8;i++){SN.items.arrow(y,40+i*60,135,i*Math.PI/4,'mess','#E02A32',i);SN.items.tick(y,560+i*28,135,i+1)}}
  return c}
/* sprites whose drawing comes too near the edge of their canvas: widen SN.furn.air. The air for the glow comes with the glow */
function edges(){const bad=[];for(const o of SN.house.f)if(!o.open)for(const v of SN.furn.variants(o)){const s=SN.furn.sprite(o,v),c=s.c,w=c.width,h=c.height,m=Math.max(1,Math.floor(.4*s.q)),d=c.getContext('2d').getImageData(0,0,w,h).data;let l=w,r=0,t=h,b=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>20){if(i<l)l=i;if(i>r)r=i;if(j<t)t=j;if(j>b)b=j}
  const q=k=>Math.ceil(k/s.q);if(l<m)bad.push(o.id+' '+v+': left +'+q(m-l));if(t<m)bad.push(o.id+' '+v+': top +'+q(m-t));if(w-r<m)bad.push(o.id+' '+v+': right +'+q(m-w+r));if(h-b<m)bad.push(o.id+' '+v+': bottom +'+q(m-h+b))}return bad}

/* ================= go ================= */
SN.calm=!!(quiet&&quiet.matches);if(quiet&&quiet.addEventListener)quiet.addEventListener('change',()=>{SN.calm=quiet.matches});
function page(){document.documentElement.lang=SN.lang;document.title=T('ui.name');cv.setAttribute('aria-label',T('ui.aria.game'))}
SN.save.load();
/* the perfect times were made longer once: a level already cleaned that fast has its star now */
given=SN.levels.stars(SN.save.d.lv);if(given)SN.save.write();dress();
/* the levels of the houses 5 to 8 come late: the same for them, and the title tells of it the next time */
SN.on('levels',d=>{if(d.given){given+=d.given;SN.save.write()}});
const wish=ask.get('lang'),pick=l=>l==='ru'||l==='en'?l:null;
SN.lang=pick(wish)||D().lang||SN.save.earlier()||(/^(ru|be|uk|kk)/i.test(navigator.language||'')?'ru':'en');
SN.audio.set({music:D().music,fx:D().fx});page();$('wait').textContent=T('ui.loading');$('name').removeAttribute('id');
apply(Math.max(1,stage.clientWidth),Math.max(1,stage.clientHeight));
/* letters painted on canvases need their fonts, which may come late or never */
const fonts=document.fonts&&document.fonts.load?Promise.race([Promise.all(['900 12px Rubik','italic 900 12px Rubik','700 12px Rubik','500 12px Rubik','600 30px Caveat'].map(f=>document.fonts.load(f,'Да1').catch(()=>0))),new Promise(ok=>setTimeout(ok,2500))]):Promise.resolve();
/* she wakes up in the house she was in; if its files do not come within 12 s, in the villa; what comes later is there when she presses "Play" */
const asleep=SN.houses.of(D().last||'l1'),there=SN.levels.order.includes(D().last)&&asleep!=='villa'?Promise.race([SN.need(asleep),new Promise(ok=>setTimeout(ok,12000,false))]).then(ok=>{if(ok){SN.at(asleep);SN.shell.stage=stageOf(D().last);R.fit()}}):Promise.resolve();
SN.test.ready=Promise.all([there.then(()=>R.prepare()),fonts]).then(()=>{hold=false;mode='card';$('load').remove();SN.need.cards();last=performance.now();const l=ask.get('level');if(l&&SN.houses.of(l)&&(SN.levels.order.includes(l)||ask.has('all')))SN.test.level(l,{seed:ask.has('seed')?+ask.get('seed'):null});else flow.title();return true});
requestAnimationFrame(t=>{last=t;loop(t)});
})(globalThis.SN=globalThis.SN||{});
