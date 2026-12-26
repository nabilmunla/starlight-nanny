/* Loop, sizes, input, flow, test hooks. A small working version by A1; C3 replaces it.
   Whoever replaces it keeps SN.view and every SN.test call: tests/shots.py lives on them. */
(function(SN){'use strict';
const $=id=>document.getElementById(id), cv=$('g'), x=cv.getContext('2d'), stage=$('stage');
const T=SN.t, ask=new URLSearchParams(location.search);
let S=null, mode='title', clock=0, last=0, dirty=true;

/* ---------- size ---------- */
SN.view={vw:0,vh:0,k:1,dpr:1,q:2,ox:0,oy:0};
function size(){const r=stage.getBoundingClientRect(),V=SN.view,vw=Math.max(1,r.width),vh=Math.max(1,r.height);
  const dpr=Math.min(devicePixelRatio||1,Math.sqrt(2.6e6/(vw*vh))),k=Math.min(vw/SN.W,vh/SN.H);
  V.vw=vw;V.vh=vh;V.k=k;V.dpr=dpr;V.ox=(vw-SN.W*k)/2;V.oy=(vh-SN.H*k)/2;
  const q=Math.min(2.75,k*dpr);if(Math.abs(q/V.q-1)>.08){V.q=q;SN.spr.free('')}
  const w=Math.round(vw*dpr),h=Math.round(vh*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}dirty=true}
addEventListener('resize',size);

/* ---------- frame ---------- */
function draw(){const V=SN.view,s=V.k*V.dpr;x.setTransform(1,0,0,1,0,0);
  const L=SN.light.at(S?S.tod:0);x.fillStyle=L.sky[0];x.fillRect(0,0,cv.width,cv.height/2);x.fillStyle=L.sky[2];x.fillRect(0,cv.height/2,cv.width,cv.height/2);
  x.setTransform(s,0,0,s,V.ox*V.dpr,V.oy*V.dpr);if(S)SN.render.frame(x,S,clock)}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000||0);last=now;
  try{if(mode==='play'){clock+=dt;for(let r=dt;r>0;r-=.05)SN.sim.step(S,Math.min(.05,r));SN.fx.step(dt);SN.hud.update(S);draw()}
    else if(dirty)draw();dirty=false}
  catch(e){mode='stopped';SN.fail(e,'frame')}}

/* ---------- flow ---------- */
const start=(id,o={})=>{const d=SN.save.d;S=SN.sim.begin(SN.day.get(id)||SN.days[0],{seed:o.seed==null?(Math.random()*1e9|0):o.seed,relaxed:o.relaxed==null?!!d.relaxed:o.relaxed,tools:d.tools,home:d.home,vase:d.vase});SN.fx.clear&&SN.fx.clear();return S};
const flow=SN.flow={
  get mode(){return mode}, get S(){return S},
  title(){mode='title';SN.hud.show(false);start('d1',{seed:1});SN.screens.card(T('ui.name'),'',[[T('ui.play'),()=>{SN.audio.unlock();flow.card(next())},'bPlay']]);dirty=true},
  card(id){mode='card';start(id);dirty=true;const s=S.spec;
    SN.screens.card(SN.has('day.'+id+'.title')?T('day.'+id+'.title'):T('ui.day',{n:s.n}),SN.has('day.'+id+'.open')?SN.lines('day.'+id+'.open')[0].text:'',[[T('ui.go'),()=>flow.play(),'bGo']])},
  play(){const go=()=>{SN.screens.hide();SN.hud.show(true);mode='play'};S.spec.scene&&S.spec.scene.pre?SN.scene.play(S.spec.scene.pre,go):go()},
  pause(){if(mode!=='play')return;mode='pause';SN.screens.card(T('ui.pause'),'',[[T('ui.resume'),()=>{SN.screens.hide();mode='play'},'bResume'],[T('ui.quit'),()=>flow.title(),'bQuit']])},
  evening(r){mode='evening';dirty=true;const id=S.id,d=SN.save.d,o=d.days[id]||{s:0,m:0,h:0,t:0,n:0};
    d.days[id]={s:o.s||r.star,m:o.m||r.moon,h:o.h||r.heart,t:o.t?Math.min(o.t,Math.round(r.time)):Math.round(r.time),n:o.n+1};
    if(S.spec.n>=1&&S.spec.n<=40)d.done=Math.max(d.done,S.spec.n);d.coins+=r.coins+r.bonus;SN.save.write();
    SN.hud.show(false);SN.screens.card(r.star||r.moon?'★':T('ui.day',{n:S.spec.n}),T('ui.sleep')+' '+T('ui.time',{t:Math.round(r.time)})+'. +'+(r.coins+r.bonus)+' '+SN.tn('ui.coins',r.coins+r.bonus),[[T('ui.next'),()=>flow.title(),'bNext']])}};
const next=()=>{const n=SN.save.d.done+1;return(SN.days.find(d=>d.n===n)||SN.days[0]).id};
SN.on('over',d=>{if(d.S===S&&mode==='play')flow.evening(d.result)});

/* ---------- touch ---------- */
const pt=e=>{const r=cv.getBoundingClientRect(),V=SN.view;return[(e.clientX-r.left-V.ox)/V.k,(e.clientY-r.top-V.oy)/V.k]};
let down=null;
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;down={x:e.clientX,y:e.clientY,moved:false}});
cv.addEventListener('pointermove',e=>{if(!down||mode!=='play')return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>14)down.moved=true;if(down.moved)SN.sim.swipe(S,...pt(e))});
cv.addEventListener('pointerup',e=>{if(down&&!down.moved&&mode==='play')SN.sim.tap(S,...pt(e),24/SN.view.k);down=null});
cv.addEventListener('pointercancel',()=>{down=null});
for(const n of['gesturestart','dblclick','contextmenu'])document.addEventListener(n,e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)flow.pause()});
$('bPause').onclick=()=>flow.pause();

/* ---------- test hooks (ARCHITECTURE 10) ---------- */
addEventListener('error',e=>SN.errors.push(String(e.message)));
addEventListener('unhandledrejection',e=>SN.errors.push(String(e.reason)));
const bare=()=>{mode='still';SN.hud.show(false);SN.screens.hide()};
SN.test={errors:SN.errors,
  still(id,o={}){if(o.lang)SN.lang=o.lang;bare();start(id,{seed:o.seed==null?1:o.seed,relaxed:!!o.relaxed});let w=0;
    for(const end=o.t==null?20:o.t;S.t<end&&S.phase!=='over';){SN.sim.step(S,.05);SN.fx.step(.05);clock+=.05;
      if(!S.q.length&&!S.n.job&&(w+=.05)>=(o.think||.8)){w=0;const l=[...S.npc.filter(p=>p.need),...S.items,...Object.values(S.st).filter(s=>s.dirty)];
        l.sort((a,b)=>SN.world.dist(S.P,S.n,a)-SN.world.dist(S.P,S.n,b));if(l[0])SN.sim.tap(S,l[0].x,l[0].y-6,20)}
      if(S.phase!=='day'&&S.phase!=='bed'&&S.t>=end)break}
    if(o.tod!=null)S.tod=o.tod;if(o.hud){SN.hud.show(true);SN.hud.update(S)}draw();return{t:S.t,left:S.left,phase:S.phase,items:S.items.length}},
  screen(n){if(n==='pause'){start('d1',{seed:1});mode='play';flow.pause()}else if(n==='card')flow.card('d1');else if(n==='evening'){start('d1',{seed:1});flow.evening(SN.sim.result(S))}else flow.title();draw();return n},
  scene(id,panel){bare();SN.scene.play(id,()=>{},{panel})}, mini(id){bare();SN.mini.open(id,{},()=>{})},
  unlockAll(){const d=SN.save.d;d.done=40;d.coins=9999;for(const s of SN.days)d.days[s.id]={s:1,m:0,h:1,t:99,n:1}},
  bytes(){return SN.spr.bytes()}};

/* ---------- go ---------- */
SN.save.load();
SN.lang=ask.get('lang')||SN.save.d.lang||(/^(ru|be|uk|kk)/i.test(navigator.language||'')?'ru':'en');document.documentElement.lang=SN.lang;
size();if(ask.get('day'))flow.card(ask.get('day'));else flow.title();
requestAnimationFrame(loop);
})(globalThis.SN=globalThis.SN||{});
