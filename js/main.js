/* The game as one thing: sizes, the loop, touch, and what comes after what.

   Flow. Title -> (somebody from version 1: welcome card) -> (once: with or without the clock) -> room ->
   scene before the day, once -> day card -> play -> evening paper -> scene after it, once -> room.
   Day 1 goes straight from the two questions to the prologue: the room is where the prologue ends.
   A scene before a day comes before its card, because the card is the first line of the day itself.
   Day 40 ends the other way round: s27, the credits, and only then the paper with "Tea: hot."
   Once after a finished day: storage is asked to stay; in Safari on an iPhone, how to put the game on the Home Screen.

   SN.view {vw,vh,lay,ch,k,ox,oy,dpr,q,top,st,sb}: css px of the stage (vh, lay, ch: see apply()); st, sb the safe areas; k css px per unit; the field starts at ox,oy.
   The field is fitted for every place anew: everything that can be tapped lies between the bars, and
   the painting (from -40 to 440 and from -125 to 745) covers the rest.

   What a day may ask for in its spec: scene {pre,mid,post}, mini, find, photo (number of the photograph it
   leaves in the album; 2 instead of 1 is kept when the day's heart was earned). */
(function(SN){'use strict';
SN.typeset();
const $=id=>document.getElementById(id),cv=$('g'),x=cv.getContext('2d',{alpha:false}),vc=$('v'),vx=vc.getContext('2d'),stage=$('stage'),ask=new URLSearchParams(location.search),T=SN.t,clamp=SN.clamp,B=SN.screens;
const quiet=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)');
let S=null,mode='title',back='title',clock=0,last=0,dirty=true,wait=0,cap=2.6e6,where=null,snap=null;
const D=()=>SN.save.d,DAY=id=>typeof id==='string'?SN.day.get(id):id;

/* ================= size ================= */
SN.view={vw:0,vh:0,lay:0,ch:0,k:1,dpr:0,q:2,ox:0,oy:0,top:56};
const probe=document.createElement('div');probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;padding:var(--st) 0 var(--sb)';stage.append(probe);
/* the part of a place where something can happen: from the highest bubble to the lowest foot */
function reach(P){if(P.reach)return P.reach;let a=1e9,b=0;for(const id in P.stations){const s=P.stations[id];a=Math.min(a,s.y+s.bub[1]-14);b=Math.max(b,s.y+s.hit[1]+s.hit[2])}
  for(const s of P.spots){a=Math.min(a,s[1]-34);b=Math.max(b,s[1]+6)}for(const h of P.hedge||[]){a=Math.min(a,h.y-36);b=Math.max(b,h.y+2)}for(const s in P.slots||{})a=Math.min(a,P.slots[s][1]-6);return P.reach=[Math.max(0,a),Math.min(618,b)]}
/* Where the picture lies for a height of h. It has to cover h, or what the painting has */
function fit(P){where=P||where;const V=SN.view,cs=getComputedStyle(probe),st=parseFloat(cs.paddingTop)||0,sb=parseFloat(cs.paddingBottom)||0,vw=V.vw,vh=V.lay,[a,b]=where?reach(where):[56,604],T0=st+53,B0=vh-sb-66;
  /* never wider than the painting, never taller; a very long phone may lose 8 units at the sides */
  const k=clamp(Math.min(vw/400,(B0-T0)/(b-a)),Math.max(vw/478,vh/868),Math.max(vw/384,vh/868));
  let oy=(T0+B0)/2-(a+b)/2*k;oy=clamp(oy,vh-744*k,124*k);glide=null;
  V.k=k;V.ox=(vw-400*k)/2;V.oy=oy;V.top=st+54;V.st=st;V.sb=sb;fine();dirty=true}
/* the sprites follow the scale. Whoever calls this paints the whole picture in the same task */
function fine(){const V=SN.view,q=Math.min(2.75,V.k*V.dpr);if(Math.abs(q/V.q-1)>.08){V.q=q;SN.spr.free('')}}
/* Nothing may flicker (tests/flicker.py):
   - Setting the width or height of a canvas empties it. Only apply() does that to ours, and paints the whole picture before it
     returns. It runs at the head of the one animation frame there is, never in one of its own.
   - Safari's bar changes the height in every frame while it slides. The canvas has a size of its own, in px, hung from the top
     left corner: nothing stretches, the stage crops. It is as tall as the stage can become (100lvh), or gets some spare at the
     first sign of growing. The place, the title and the room are laid out for the smallest height (100svh), so the bar
     uncovers garden and moves nothing. Only when the height has been still for 200 ms is it taken as the new one; if that does change
     the layout (a browser without svh, a window made smaller) the picture glides there.
   V.vh: the height of the stage as last settled; V.lay: the one the picture is laid out for; V.ch: of the canvas. */
const ruler=h=>{const e=document.createElement('div');e.style.cssText='position:absolute;visibility:hidden;pointer-events:none;width:0;height:'+h;stage.append(e);return e},svh=ruler('100svh'),lvh=ruler('100lvh');
let stale=true,pend=0,since=0,glide=null,thin=false;
function tend(now){const V=SN.view,vw=Math.max(1,stage.clientWidth),vh=Math.max(1,stage.clientHeight);
  if(vw!==V.vw||Math.abs(vh-V.vh)>120||coarser())return apply(vw,vh);
  if(vh!==pend){pend=vh;since=now;if(vh>V.ch)canvasTo(vw,vh+90,true);return}
  if(now-since<200)return;stale=false;if(vh!==V.vh)apply(vw,vh,true)}
function canvasTo(vw,ch,paint){const V=SN.view,dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(cap/(vw*ch))),keep=paint&&V.dpr;V.ch=ch;if(!keep||Math.abs(dpr/keep-1)>.08)V.dpr=dpr;
  const w=Math.round(vw*V.dpr),h=Math.round(ch*V.dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}cv.style.width=vw+'px';cv.style.height=ch+'px';if(paint&&back!=='none')draw()}
function apply(vw,vh,soft){const V=SN.view,was=V.lay,k=V.k,oy=V.oy;stale=false;thin=false;pend=vh;
  /* is the bar what is sliding here? then 100svh and 100lvh differ, and the stage is as tall as the window */
  const s=svh.offsetHeight,l=lvh.offsetHeight,bar=s>200&&l>s&&l-s<=160&&vh>=s-1&&vh<=l+1&&Math.abs(vh-innerHeight)<2;
  const lay=bar?s:vh,moved=soft&&lay!==was,go=()=>{V.vw=vw;V.vh=vh;V.lay=lay;canvasTo(vw,bar?l:vh);fit();
    if(moved&&back==='game'&&!SN.calm&&mode!=='still'){glide={t:performance.now(),k,oy,k1:V.k,oy1:V.oy};V.k=k;V.oy=oy;V.ox=(vw-400*k)/2}};
  if(!soft)fade=0;if(moved&&back!=='game'&&mode!=='still')melt(go);else{go();draw()}
  SN.hud.fit();B.fit();if(soft)dispatchEvent(new Event('resize'))}   // scenes and small games look at the settled size when they hear this
/* the last bit of the way after a change of height */
function slide(){const g=glide,V=SN.view,u=Math.min(1,(performance.now()-g.t)/260),e=SN.ease.io(u);V.k=SN.lerp(g.k,g.k1,e);V.oy=SN.lerp(g.oy,g.oy1,e);V.ox=(V.vw-400*V.k)/2;dirty=true;if(u===1){glide=null;fine()}}
addEventListener('resize',()=>{stale=true});if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{stale=true}).observe(stage);
/* a slow phone gets a coarser canvas, but not in the middle of a day: all sprites and rooms are painted anew for it */
SN.on('slow',({level})=>{if(level>1&&cap>2e6){cap=1.6e6;thin=true}});
const coarser=()=>thin&&mode!=='play'&&!fade;

/* ================= the picture ================= */
function draw(){const V=SN.view,vh=V.vh;
  if(back==='title'||back==='room')B.draw(x,back,clock);
  else if(S){const s=V.k*V.dpr,end=V.oy+745*V.k;x.setTransform(s,0,0,s,V.ox*V.dpr,V.oy*V.dpr);V.vh=V.ch;try{SN.render.frame(x,S,clock)}finally{V.vh=vh}
    /* below the painting, behind the bottom bar, on a phone whose bar has slid away */
    if(end<V.ch){x.setTransform(V.dpr,0,0,V.dpr,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#3A1D3A';x.fillRect(0,end,V.vw,V.ch-end)}
    if(mode==='play'){x.setTransform(V.dpr,0,0,V.dpr,0,0);touches()}}
  if(fade){const u=(performance.now()-fade)/420;if(u>=1){fade=0;vc.width=vc.height=1}else{x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1-SN.ease.io(clamp(u,0,1));x.imageSmoothingEnabled=true;x.drawImage(vc,0,0,Math.round(V.vw*V.dpr),Math.round(vc.tall*V.dpr));x.globalAlpha=1}}}
/* One picture melts into the next. The old one is laid over the new one inside the same canvas; #v only holds it and is never
   shown: a sheet of its own over the canvas, coming and going, is what flashes on an iPhone */
let fade=0;
function melt(change){if(!cv.width||SN.calm){change();draw();return}const w=Math.max(1,cv.width>>1),h=Math.max(1,cv.height>>1),tall=SN.view.ch;vc.width=w;vc.height=h;vc.tall=tall;vx.imageSmoothingQuality='high';vx.drawImage(cv,0,0,w,h);change();fade=performance.now();draw()}
const HIDDEN={map:1,shop:1,album:1,tuesday:1};
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,Math.max(0,(now-last)/1000||0));last=now;
  try{
    if(stale||coarser())tend(performance.now());if(glide)slide();
    if(mode==='play'){clock+=dt;if(!SN.hud.waiting(S))for(let r=dt;r>1e-6&&mode==='play';r-=.05)SN.sim.step(S,Math.min(.05,r));
      if(mode!=='play')return;SN.fx.step(dt);SN.hud.update(S,dt);draw();if(!snap&&S.t>9&&S.left<S.total*.6)shoot();return}
    if(mode==='still'||HIDDEN[B.open]||mode==='scene'||mode==='mini')return;
    clock+=dt;wait-=dt;
    if(dirty||fade||(wait<=0&&back!=='game')||(wait<=0&&mode==='card')){wait=.03;dirty=false;draw()}
  }catch(e){mode='stopped';SN.fail(e,'frame');SN.hud.show(false);B.oops(()=>{back='title';flow.title()})}}
/* what the newspaper will have behind the famous people: a very small copy of one room */
function shoot(){const V=SN.view,g=S.npc.find(p=>p.who==='gloria'||p.who==='rex')||S.n,r=S.P.rooms.find(r=>r.id===g.room&&!r.out)||S.P.rooms[0],s=V.k*V.dpr;snap=document.createElement('canvas');snap.width=54;snap.height=30;const c=snap.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(cv,V.ox*V.dpr+r.x*s,V.oy*V.dpr+r.y*s,r.w*s,Math.min(r.h,r.w*.56)*s,0,0,54,30)}

/* ================= the fingers ================= */
const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},ux=X=>(X-SN.view.ox)/SN.view.k,uy=Y=>(Y-SN.view.oy)/SN.view.k;
let down=null;const trail=[],rings=[];
/* the answer to every touch, in the same instant and under the finger */
function touches(){const now=performance.now();while(trail.length&&now-trail[0][2]>260)trail.shift();
  if(trail.length>1){x.lineCap=x.lineJoin='round';for(const[w,c]of[[13,'rgba(255,236,170,.28)'],[5,'rgba(255,248,222,.85)']]){x.strokeStyle=c;for(let i=1;i<trail.length;i++){x.lineWidth=w*(.25+.75*i/trail.length)*(1-(now-trail[i][2])/300);if(x.lineWidth<=0)continue;x.beginPath();x.moveTo(trail[i-1][0],trail[i-1][1]);x.lineTo(trail[i][0],trail[i][1]);x.stroke()}}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i],u=(now-r[2])/(r[3]?380:260);if(u>=1){rings.splice(i,1);continue}x.globalAlpha=(1-u)*(r[3]?1:.6);x.lineWidth=r[3]?4*(1-u)+1:2;x.strokeStyle=r[3]?'#FFE28A':'#FFF6E6';x.beginPath();x.arc(r[0],r[1],8+18*SN.ease.out(u),0,6.2832);x.stroke();x.globalAlpha=1}}
const ring=(X,Y,hit)=>{if(rings.length>6)rings.shift();rings.push([X,Y,performance.now(),hit])};
function touch(X,Y){SN.hud.touched();const n=S.q.length,t=SN.sim.tap(S,ux(X),uy(Y),24/SN.view.k);ring(X,Y,!!t&&(S.q.length!==n||!!t.instant));if(!t)SN.audio.fx('tap',{v:.5})}
/* where the finger rests: on day 40 it leads Gloria with the mug */
const hold=(X,Y)=>{if(S&&SN.sim.finger)X==null?SN.sim.finger(S):SN.sim.finger(S,ux(X),uy(Y))};
/* a tap with a trembling thumb is still a tap */
const tapped=d=>{if(mode==='play'&&!d.got&&d.far<26)touch(d.x,d.y)},mug=()=>S&&S.m.hour&&S.m.hour.stage==='mug';
cv.addEventListener('pointerdown',e=>{SN.audio.unlock();if(mode!=='play'||(e.pointerType==='mouse'&&e.button))return;
  /* two thumbs: the second one is down before the first is up. The first was a tap, unless it is drawing a line or leading Gloria */
  if(down){const d=down;if(d.id!==e.pointerId){if(d.got||d.far>=12||mug())return;down=null;tapped(d);if(mode!=='play')return}}
  const[X,Y]=pt(e);down={id:e.pointerId,x:X,y:Y,lx:X,ly:Y,far:0,got:0,t:performance.now()};hold(X,Y);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!down||e.pointerId!==down.id||mode!=='play')return;hold(...pt(e));
  for(const q of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]){const[X,Y]=pt(q);down.far=Math.max(down.far,Math.hypot(X-down.x,Y-down.y));if(down.far<12)continue;const n=S.q.length;SN.sim.swipe(S,ux(X),uy(Y),ux(down.lx),uy(down.ly));if(S.q.length>n){down.got+=S.q.length-n;SN.hud.touched(down.got>1);ring(X,Y,1)}down.lx=X;down.ly=Y;trail.push([X,Y,performance.now()]);if(trail.length>22)trail.shift()}});
cv.addEventListener('pointerup',e=>{if(!down||e.pointerId!==down.id)return;const d=down;down=null;hold();if(!mug()||performance.now()-d.t<=300)tapped(d)});
/* an "up" may get lost; the finger that was let go must not block the next one */
for(const n of['pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(down&&e.pointerId===down.id){down=null;hold()}});
/* no zoom, no selection, no menus, except where there are letters to copy or paste; the page never moves */
const words=t=>!!t&&/^(INPUT|TEXTAREA)$/.test(t.tagName);
for(const n of['gesturestart','gesturechange','dblclick','contextmenu','dragstart'])document.addEventListener(n,e=>{if(!words(e.target)||n[0]==='g')e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.target===cv)e.preventDefault()},{passive:false});
document.addEventListener('selectstart',e=>{if(!words(e.target))e.preventDefault()});
document.addEventListener('focusout',()=>scrollTo(0,0));

/* a call, another tab, a locked phone, a turned phone: the house waits */
const away=()=>{down=null;hold();flow.pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)away();else{last=performance.now();dirty=stale=true;look()}});addEventListener('pageshow',()=>{dirty=stale=true;look()});addEventListener('storage',()=>{if(!document.hidden)look()});
addEventListener('pagehide',away);addEventListener('blur',()=>{down=null});
if(typeof matchMedia!=='undefined'){const m=matchMedia('(orientation:landscape) and (max-height:430px) and (pointer:coarse)');m.addEventListener&&m.addEventListener('change',()=>{if(m.matches)away()})}
let lock=null;const awake=on=>{try{if(on&&navigator.wakeLock&&!lock)navigator.wakeLock.request('screen').then(l=>{lock=l;l.addEventListener('release',()=>{lock=null})},()=>{});else if(!on&&lock)lock.release()}catch(_){}};

/* every link opened from a messenger is a new tab, and all of them have one save. If another one has played on, its game is taken here at
   once, but shown only when no day, scene or evening paper is open: those end in flow.room(), which looks again */
let news=false;const BUSY={play:1,pause:1,scene:1,mini:1,evening:1,still:1,stopped:1};
const newer=()=>{news=SN.save.sync()||news;if(!news||BUSY[mode])return false;news=false;settle();return true};
const look=()=>{if(newer())mode==='title'?flow.title():flow.room()};
/* the language, sounds and colours of a save that has just come */
function settle(){const d=D();SN.lang=d.lang||SN.lang;SN.audio.set({music:d.music,fx:d.fx});SN.spr.free('');page();B.wipe();dirty=true}

/* ================= what comes after what ================= */
/* where the page is open. app: inside a messenger or a social network, where saves are least safe; safari: the real one on an
   iPhone or iPad, not from the Home Screen. Guesses by name: a wrong one costs a line of text or keeps silent */
const env=SN.env=(()=>{const n=navigator,u=n.userAgent||'',ios=/iPhone|iPad|iPod/.test(u)||/Macintosh/.test(u)&&n.maxTouchPoints>1,icon=n.standalone===true||typeof matchMedia!=='undefined'&&matchMedia('(display-mode: standalone)').matches;
  const app=!icon&&(/Instagram|FBAN|FBAV|FB_IAB|Telegram|WhatsApp|Viber|Snapchat|Pinterest|TikTok|musical_ly|Bytedance|MicroMessenger|VKClient|VKAndroidApp|\bLine\/|; wv\)/i.test(u)||'TelegramWebviewProxy'in globalThis||'TelegramWebview'in globalThis||ios&&/AppleWebKit/.test(u)&&!/Safari\//.test(u));
  return{ios,icon,app,safari:ios&&!icon&&!app&&/Version\/[\d.]+.*Safari\//.test(u)&&!/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|OPX\/|GSA\/|YaBrowser|YaApp|DuckDuckGo|Ddg\/|Brave|Focus\//.test(u)}})();
const main=s=>/^d\d+$/.test(s.id);
const next=()=>SN.days.filter(s=>main(s)&&s.n>D().done).sort((a,b)=>a.n-b.n)[0]||null;
const over=()=>D().done>=40;
/* what the story leaves in Dasha's room (home.js paints it), and after which day; the room says a word about each, once */
const GIFTS=[[16,'rocket'],[24,'cushion'],[29,'holder'],[36,'jam'],[36,'notch'],[40,'kittens']];
/* a find somebody walked past lies there again on a later day of the same chapter */
function specOf(id){const s=DAY(id);if(!s||s.find||!main(s))return s;const was=SN.days.find(q=>main(q)&&q.ch===s.ch&&q.n<s.n&&q.n<=D().done&&q.find&&!D().finds[q.find]);return was?Object.assign({},s,{find:was.find}):s}
function start(spec,o={}){const d=D();S=SN.sim.begin(spec,{seed:o.seed==null?(Math.random()*1e9|0):o.seed,relaxed:o.relaxed==null?!!d.relaxed:o.relaxed,tools:d.tools,home:d.home,vase:d.vase});snap=null;clock=0;SN.fx.clear();SN.cast.reset();fit(S.P);return S}
const once=f=>{let done=false;return r=>{if(!done){done=true;f(r)}}};
/* a scene is shown once; what is not painted yet is passed over */
function scene(id,go){id=id&&id.id||id;if(!id||D().seen[id])return go();const f=once(()=>{newer();if(SN.scenes[id])D().seen[id]=1;SN.save.write();SN.audio.track('none');go()});mode='scene';SN.hud.show(false);B.hide();
  try{SN.scene.play(id,f)}catch(e){SN.fail(e,'scene '+id);f()}}
const radio=n=>{const r=D().home.radio&&D().seen.radio;return r&&r!=='auto'?r:n};
const trackOf=s=>s.ch===6&&s.place==='mansion'||/winter/.test(s.place)?'winter':s.place;
const quietly=go=>{SN.hud.show(false);B.wipe();go()};

const flow=SN.flow={
  get mode(){return mode},get S(){return S},
  title(){mode='title';awake(false);SN.hud.show(false);const go=()=>{back='title'};if(back==='title')go();else melt(go);SN.render.drop();S=null;B.title({note:env.app?T('ui.app',{b:env.ios?'Safari':'Chrome'}):null,code:SN.save.begun()?null:()=>B.move({back:flow.title}),play:flow.enter,lang:()=>flow.lang(SN.lang==='ru'?'en':'ru')});SN.audio.track('title');dirty=true},
  lang(l){SN.lang=l;D().lang=l;SN.save.write();page();B.wipe();dirty=true},
  /* Play was pressed */
  enter(){newer();const d=D();
    if(d.flags.v1&&d.done){B.old({n:Math.min(40,d.done+1),first(){d.done=0;d.flags.v1=0;SN.save.write();flow.enter()},on(){d.flags.v1=0;SN.save.write();flow.enter()}});return}
    if(d.relaxed==null){B.clock(v=>{d.relaxed=v;SN.save.write();flow.enter()});return}
    /* the page was closed between a day and the scene after it: the scene is still owed, the latest one first (the finale). t: played here, not in version 1 */
    const l=SN.days.filter(s=>s.scene&&s.scene.post&&!d.seen[s.scene.post]&&Math.floor(s.n)<=d.done&&(d.days[s.id]||{}).t).sort((a,b)=>b.n-a.n)[0];if(l){scene(l.scene.post,()=>{if(l.n===40){D().flags.end=1;SN.save.write()}flow.room()});return}
    if(d.done||Object.keys(d.days).length&&d.seen.room)flow.room();else flow.begin('d1')},
  room(){mode='room';newer();const d=D(),n=next();awake(false);SN.hud.show(false);if(back!=='room')melt(()=>{back='room'});if(SN.audio.stats().track!=='title')SN.audio.track(radio('title'),{fade:1});
    const ch=B.FIRST.filter((f,i)=>i&&d.done>=f-1).length,count=['finds','photos','tricks'].reduce((s,k)=>s+Object.keys(d[k]).length,0),h=[['d8h',8],['d20h',20]].find(([id,n])=>d.done>=n&&!d.half[id]&&DAY(id)),first=!d.seen.room,post=!first&&ch>(d.seen.map||1),told=d.seen.gift|0,gift=!first&&GIFTS[told]&&d.done>=GIFTS[told][0]&&'gift.'+GIFTS[told][1];
    d.seen.room=1;if(gift)d.seen.gift=told+1;SN.save.write();
    const album=now=>B.album({back:flow.room,mem,now});
    /* a memory out of the album: when it is over, the album lies open again and the room is behind it */
    function mem(id){delete D().seen[id];scene(id,()=>{D().mem[id]=1;SN.save.write();mode='room';SN.audio.track(radio('title'));album(1)})}
    B.room({title:n?T('ui.day',{n:n.n}):T(over()?'day.endless.title':'ui.btn.play'),sub:n?SN.has('day.'+n.id+'.title')?T('day.'+n.id+'.title'):'':over()?'':T('ui.room.soon'),go:()=>n?flow.begin(n.id):flow.tuesday(),
      side:h&&{title:T('day.'+h[0]+'.title'),go:()=>flow.begin(h[0])},whisper:first?T('ui.room.first'):gift?T(gift):post?T('ui.room.post'):null,dots:{map:post,shop:!d.seen.shop&&d.coins>=40,album:count>(d.seen.album||0)},
      map(){d.seen.map=ch;SN.save.write();B.map({back:flow.room,day:flow.begin})},shop(){d.seen.shop=1;SN.save.write();B.shop({back:flow.room})},
      album(){d.seen.album=count;SN.save.write();album()}});dirty=true},
  tuesday(){const l=[['mansion',1],['yacht',2],['villa',3],['train',4],['granny',5]].filter(([p,c])=>SN.places[p]&&D().done>=B.FIRST[c]);B.tuesday({places:l,back:flow.room,go(place){const n=(D().best[place]||0)+1;flow.card(SN.day.endless(place,n,SN.rng(place+n+'/'+D().coins)))}})},
  /* another game has come by its code (or the old one is back): its language, sounds and room */
  moved(undone){settle();B.moved({undone,go:flow.enter})},
  /* a day: the scene before it, if there is one and it has not been seen, then its card */
  begin(id){const s=specOf(id);if(!s)return flow.room();scene(s.scene&&s.scene.pre,()=>flow.card(s))},
  card(id){const s=typeof id==='string'?specOf(id):id;if(!s)return flow.room();mode='card';SN.hud.show(false);start(s);S.still=1;const me=S;
    B.day(s,{go:()=>flow.play(),back:()=>D().done||D().seen.room?flow.room():flow.title(),clock(){flow.relax(!D().relaxed);B.day(s,flow.cardDo)}});flow.cardDo={go:()=>flow.play(),back:()=>D().done?flow.room():flow.title(),clock(){flow.relax(!D().relaxed);B.day(s,flow.cardDo)}};
    /* the house is painted behind the card, a piece at a time */
    if(back==='game')melt(()=>{});else SN.render.prepare(S.P,{slice:true},()=>{if(S===me&&mode==='card')melt(()=>{back='game'})})},
  relax(v){D().relaxed=v;SN.save.write();if(S&&(mode==='card'||S.t<1)){const s=S.spec;start(s);S.still=1}else if(S){S.relaxed=v;S.slow=v?SN.tune.slow:1}},
  tune(){if(S&&mode==='pause')SN.audio.track(radio(S.phase==='day'?trackOf(S.spec):'night'));else SN.audio.track(radio('title'))},
  play(){if(!S)return;S.still=0;B.hide();quietly(()=>{if(back!=='game')melt(()=>{back='game'});mode='play';SN.hud.reset(S);SN.hud.show(true);SN.hud.update(S,0);SN.audio.track(radio(trackOf(S.spec)));awake(true);last=performance.now()})},
  pause(){if(mode!=='play')return;mode='pause';trail.length=rings.length=0;dirty=true;awake(false);B.pause({id:S.id,resume(){B.hide();mode='play';awake(true);last=performance.now()},quit(){D().done||D().seen.room?flow.room():flow.title()}})},
  /* the day is over: first it is written down, then it is celebrated */
  evening(r){mode='evening';newer();awake(false);dirty=true;const s=S.spec,id=s.id,d=D(),n=+(id.match(/\d+/)||[0])[0],end=/^e/.test(id),half=/h$/.test(id),o=d.days[id]||{s:0,m:0,h:0,t:0,n:0};
    d.days[id]={s:o.s||r.star,m:o.m||r.moon,h:o.h||r.heart,t:o.t?Math.min(o.t,Math.round(r.time)):Math.round(r.time),n:o.n+1};if(end)delete d.days[id];
    if(half)d.half[id]=1;else if(!end)d.done=Math.max(d.done,n);else d.best[s.place]=Math.max(d.best[s.place]||0,n);
    d.coins+=r.coins+r.bonus;d.vase=clamp(S.vase|0,d.vase,9);if(r.find)d.finds[r.find]=1;if(r.disguise)d.tricks[r.disguise]=1;let photo=0;if(s.photo){photo=!d.photos[s.photo];d.photos[s.photo]=r.heart?2:d.photos[s.photo]||1}
    const bad=r.fainted?1+SN.hash(id+d.papers.length)%10:0,tue=1+SN.hash(id+s.place)%5,news=bad?'bad'+bad:end?'tue'+tue:id,c=bad?0:end?over()&&[101,102].find(n=>!d.papers.includes('c'+n)):SN.words.complaint[id],paper=p=>{const i=d.papers.indexOf(p);if(i>=0)d.papers.splice(i,1);d.papers.push(p)};paper(news);if(c)paper('c'+c);
    const ask=!d.seen['x-keep'];d.seen['x-keep']=1;SN.save.write();if(ask)stay();
    const key=(k,alt)=>SN.has(k)?k:alt;SN.hud.show(false);const card=()=>{mode='evening';dirty=true;SN.audio.fx('dayend');B.evening(s,r,{snap,photo,news:key('news.'+news,'news.d1'),elbow:key(end?'elbow.tue':'elbow.'+id.slice(1),'elbow.1'),tea:key(end?'tea.tue'+(1+n%3):'tea.'+id,'tea.d1'),complaint:c&&'complaint.'+c,
      next(){const on=()=>invite(end?flow.tuesday:flow.room);id==='d40'?on():scene(s.scene&&s.scene.post,on)}})};
    if(id==='d40')scene(s.scene&&s.scene.post,()=>{D().flags.end=1;SN.save.write();card()});else card()}
};
/* the browser may keep the saves for good, if it is asked. Some refuse, some do not know the question */
function stay(){try{const p=navigator.storage&&navigator.storage.persist&&navigator.storage.persist();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
/* said once on this phone, whatever the answer */
function invite(go){const d=D();if(!env.safari||d.seen['x-home'])return go();d.seen['x-home']=1;SN.save.write();mode='room';B.home({go})}
SN.on('over',d=>{if(d.S===S&&mode==='play')flow.evening(d.result)});
/* scenes and small games in the middle of a day. The engine holds the world until done() is called */
for(const[ev,run]of[['scene',(d,f)=>SN.scene.play(d.id,f)],['mini',(d,f)=>SN.mini.open(d.id,d.opts||{},f)]])SN.on(ev,d=>{if(d.S!==S||mode!=='play'||(ev==='scene'&&D().seen[d.id]))return d.done({score:.6});
  const was=SN.audio.stats().track;mode=ev;SN.hud.show(false);const f=once(r=>{if(ev==='scene')D().seen[d.id]=1;d.done(r);if(mode!==ev)return;mode='play';if(SN.audio.stats().track!==was)SN.audio.track(was,{fade:1});SN.hud.show(true);last=performance.now()});try{run(d,f)}catch(e){SN.fail(e,ev+' '+d.id);f({score:.6})}});

/* ================= test hooks (ARCHITECTURE 10) ================= */
addEventListener('error',e=>SN.errors.push(String(e.message)));
addEventListener('unhandledrejection',e=>SN.errors.push(String(e.reason)));
const bare=()=>{mode='still';back='game';SN.hud.show(false);B.hide();fade=0;glide=null},plain=o=>{if(o&&o.lang)SN.lang=o.lang};
SN.test={errors:SN.errors,
  still(id,o={}){plain(o);bare();start(DAY(id),{seed:o.seed==null?1:o.seed,relaxed:!!o.relaxed});SN.hud.reset(S);let w=0;const end=o.t==null?20:o.t;
    while(S.t<end&&S.phase!=='over'){SN.sim.step(S,.05);SN.fx.step(.05);clock+=.05;if(!S.q.length&&!S.n.job&&(w+=.05)>=(o.think||.8)){w=0;const t=SN.sim.hint(S);if(t)SN.sim.tap(S,...(h=>[h.x,h.y])(SN.sim.hit(S,t)),8)}if(S.phase!=='day'&&S.phase!=='bed'&&S.t>=end)break}
    if(o.tod!=null)S.tod=o.tod;if(o.hud){SN.hud.show(true);SN.hud.update(S,0)}draw();return{t:S.t,left:S.left,phase:S.phase,items:S.items.length}},
  /* a = {day, tab, result} */
  screen(n,a={}){plain(a);const d=D(),id=a.day||'d1',s=()=>DAY(id)||SN.days[0];if(d.relaxed==null)d.relaxed=false;
    if(n==='pause'){start(s(),{seed:1});back='game';flow.play();SN.hud.touched();flow.pause()}
    else if(n==='card'){if(a.relaxed!=null)d.relaxed=a.relaxed;back='room';flow.card(id)}
    else if(n==='evening'){SN.test.still(id,{t:a.t||30,seed:a.seed});shoot();const r=Object.assign(SN.sim.result(S),{star:1,heart:1,coins:57,bonus:45,time:74},a.result);S.tod=1;flow.evening(r)}
    else if(n==='title'){if(a.app){env.app=1;env.ios=1}flow.title()}else if(n==='code'){flow.title();B.move({back:flow.title})}
    else if(n==='bring'){flow.room();B.bring(SN.save.check({done:12,coins:340}),{go(){},back(){}})}else if(n==='moved'){flow.room();B.moved({undone:a.undone,go(){}})}
    else if(n==='home'){flow.room();B.home({go:flow.room})}else if(n==='move'){flow.room();B.move({back:flow.room,icon:a.icon})}
    else if(n==='week'){const s=SN.day.endless(a.place||'mansion',3,SN.rng('q'));if(a.mods)s.mods=a.mods;flow.card(s)}
    else if(n==='clock'){flow.title();B.clock(()=>{})}else if(n==='old'){flow.title();B.old({n:6,first(){},on(){}})}else if(n==='ded'){flow.title();B.ded()}
    else{back='title';flow.room();const o={back:flow.room,day:flow.begin,mem(){}};if(n==='tuesday')flow.tuesday();else if(n==='tips')B.tips(null,flow.room);else if(n==='look')B.look(o,1);else if(n!=='room')B[n](n==='settings'?flow.room:o,a.tab)}
    return n},
  scene(id,panel){bare();SN.scene.play(id,()=>{},{panel})},mini(id){bare();SN.mini.open(id,{},()=>{})},
  unlockAll(n=40){const d=D();d.done=n;d.coins=9999;d.seen.room=1;d.half={d8h:1,d20h:1};for(const s of SN.days)if(!main(s)||s.n<=n)d.days[s.id]={s:1,m:0,h:s.n%3?1:0,t:99,n:1};for(let i=1;i<=n;i++)d.days['d'+i]=d.days['d'+i]||{s:i%4?1:0,m:0,h:i%3?1:0,t:99,n:1};
    SN.words.finds.forEach((l,i)=>{if(n>=B.FIRST[i+1])for(const f of i%2?l.slice(0,3):l)d.finds[f]=1});for(let i=1;i<=12&&i*3.3<=n+1;i++)d.photos[i]=1;for(const m of['palm','light','sail'])d.tricks[m]=1;d.papers=[];for(let i=1;i<=n;i++){d.papers.push('d'+i);if(SN.words.complaint['d'+i])d.papers.push('c'+SN.words.complaint['d'+i])}},
  bytes(){return SN.spr.bytes()}};

/* ================= go ================= */
SN.calm=!!(quiet&&quiet.matches);if(quiet&&quiet.addEventListener)quiet.addEventListener('change',()=>{SN.calm=quiet.matches});
function page(){document.documentElement.lang=SN.lang;document.title=T('ui.name');cv.setAttribute('aria-label',T('ui.aria.game'));$('bPause').setAttribute('aria-label',T('ui.aria.pause'));$('turn').textContent=T('ui.turn')}
SN.save.load();const wish=ask.get('lang');
SN.lang=wish==='ru'||wish==='en'?wish:D().lang||(/^(ru|be|uk|kk)/i.test(navigator.language||'')?'ru':'en');
$('bPause').addEventListener('click',()=>{SN.audio.unlock();SN.audio.fx('button');flow.pause()});SN.audio.set({music:D().music,fx:D().fx});
page();apply(Math.max(1,stage.clientWidth),Math.max(1,stage.clientHeight));if(ask.get('day')&&DAY(ask.get('day'))){if(D().relaxed==null)D().relaxed=false;flow.card(ask.get('day'))}else flow.title();$('name').remove();
/* letters painted on canvases need their fonts, which may come late or never */
if(document.fonts&&document.fonts.load)Promise.all(['900 12px Rubik','700 12px Rubik','500 12px Rubik','400 30px Lobster','600 20px Caveat'].map(f=>document.fonts.load(f,'Да1').catch(()=>0))).then(l=>{if(l.some(f=>f&&f.length)){SN.spr.free('render/');SN.spr.free('word/');SN.hud.fit();dirty=true}});
requestAnimationFrame(t=>{last=t;loop(t)});
})(globalThis.SN=globalThis.SN||{});
