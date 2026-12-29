/* Bar, gauge, menu pill, clear button, hint plate and the hints. DESIGN 9 and 10.
   DOM over the canvas. Reads the state, never changes it (the clear button calls the rules). Nothing here lies over the whole canvas with
   opacity or a transition (ARCHITECTURE 8); the small things that pulse or hop are plates of their own. */
(function(SN){'use strict';
const $=id=>document.getElementById(id),el=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(to)to.append(e);return e};
const hud=$('hud'),TAU=Math.PI*2,A=Math.PI;
let made=null,shown={},on=false,needle=0,flashT=0;
const mmss=s=>{s=Math.max(0,Math.floor(s+1e-6));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const short=()=>innerWidth>innerHeight&&innerHeight<500;

/* ================= the gauge =================
   Drawn on 92 x 86 units: a chrome half round with twelve segments, the nanny's face in the middle, a needle over both.
   The words are DOM text under it, so that they stay sharp and never run into the face. */
const GW=92,GH=74,CX=46,CY=47;
const dial=document.createElement('canvas');
const grad=(x,a,b,c,d,...s)=>{const g=x.createLinearGradient(a,b,c,d);s.forEach(q=>g.addColorStop(q[0],q[1]));return g};
const half=(x,r)=>{x.beginPath();x.arc(CX,CY,r,A,TAU);x.closePath()};
function paintDial(x){
  /* shadow, chrome rim, dark face */
  x.fillStyle='rgba(6,40,54,.35)';half(x,45.6);x.save();x.translate(0,2);x.fill();x.restore();
  x.fillStyle=grad(x,0,1,0,CY,[0,'#FFFFFF'],[.45,'#B9D3DA'],[.55,'#EEF8FA'],[1,'#86A7B1']);half(x,45.6);x.fill();
  x.strokeStyle='#27505C';x.lineWidth=1;x.stroke();
  x.fillStyle=grad(x,0,4,0,CY,[0,'#0C4252'],[1,'#146D82']);half(x,42);x.fill();
  for(let i=0;i<12;i++){const a=A+A*i/12+.018,b=A+A*(i+1)/12-.018,c=i<6?SN.iso.mix('#FF5A44','#FFD23A',i/5):SN.iso.mix('#FFE13A','#34D6A0',(i-6)/5);
    x.beginPath();x.arc(CX,CY,40.5,a,b);x.arc(CX,CY,28.5,b,a,true);x.closePath();x.fillStyle=c;x.fill();
    x.beginPath();x.arc(CX,CY,40,a+.02,b-.02);x.arc(CX,CY,36,b-.02,a+.02,true);x.closePath();x.fillStyle='rgba(255,255,255,.45)';x.fill()}
  /* base plate of the rim */
  x.fillStyle=grad(x,0,CY-2,0,CY+3,[0,'#F4FCFD'],[1,'#7FA2AD']);x.beginPath();x.roundRect(.6,CY-1.5,GW-1.2,4.5,2);x.fill()}
function gauge(o){const c=made.g,w=c.clientWidth||GW,d=Math.min(devicePixelRatio||1,3),W=Math.round(w*d),H=Math.round(w*GH/GW*d);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H;dial.width=W;dial.height=H;const y=dial.getContext('2d');y.scale(W/GW,H/GH);paintDial(y)}
  const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.drawImage(dial,0,0);x.setTransform(W/GW,0,0,H/GH,0,0);
  const face=o<.33?'worried':o<.75?'smile':'beaming';
  /* the face in its chrome ring */
  x.beginPath();x.arc(CX,CY+2.5,24,0,TAU);x.fillStyle=grad(x,0,CY-22,0,CY+27,[0,'#FFFFFF'],[1,'#8FB1BB']);x.fill();x.strokeStyle='#27505C';x.lineWidth=1;x.stroke();
  x.save();x.beginPath();x.arc(CX,CY+2.5,21,0,TAU);x.fillStyle=grad(x,0,CY-18,0,CY+24,[0,'#E9FBFF'],[1,'#8FD9E8']);x.fill();x.clip();x.drawImage(SN.people.picture('dasha',face,162,162),CX-27,CY-21.5,54,54);x.restore();
  x.beginPath();x.arc(CX,CY+2.5,21,A*1.12,A*1.88);x.arc(CX,CY+13,24,A*1.7,A*1.3,true);x.closePath();x.fillStyle='rgba(255,255,255,.32)';x.fill();
  /* the needle: from the rim of the face to the outer chrome */
  const a=A+A*SN.clamp(o,.035,.965),co=Math.cos(a),si=Math.sin(a),p=(r,s)=>[CX+co*r-si*s,CY+si*r+co*s];
  x.beginPath();x.moveTo(...p(22,4.6));x.lineTo(...p(45,.9));x.lineTo(...p(45,-.9));x.lineTo(...p(22,-4.6));x.closePath();
  x.lineJoin='round';x.strokeStyle='#FFFFFF';x.lineWidth=3;x.stroke();x.fillStyle='#2B1630';x.fill();
  x.beginPath();x.moveTo(...p(36,2.2));x.lineTo(...p(45,.9));x.lineTo(...p(45,-.9));x.lineTo(...p(36,-2.2));x.closePath();x.fillStyle='#FF3D2E';x.fill()}

/* ================= the strip =================
   What an order of the captain asks for, in small round pictures beside the menu: three dots each, a tick on what is done, the present one larger.
   l: [{icon,n,of,done: 1 carried out 2 not needed,now}] of SN.sim.strip, or null */
let strips=0;
function strip(l){const key=l?l.map(o=>[o.icon,o.n,o.done,o.now].join()).join(';'):'';if(shown.strip===key)return;const was=shown.strip;shown.strip=key;const e=made.strip;e.hidden=!l;hud.classList.toggle('orders',!!l);if(!l){e.textContent='';strips=0;return}
  if(e.children.length!==l.length){e.textContent='';for(const o of l){const b=el('span','order',null,e),c=el('canvas',null,null,b);c.width=c.height=96;c.dataset.icon='';el('i',null,null,b)}}
  l.forEach((o,i)=>{const b=e.children[i],c=b.firstChild,done=!!o.done,cls='order'+(o.now?' now':'')+(done?' done':'')+(o.icon==='chest'?' last':'');if(b.className!==cls)b.className=cls;
    const k=[o.icon,o.n,o.done,o.now].join();if(c.dataset.icon===k)return;c.dataset.icon=k;const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,96,96);x.scale(2,2);
    x.beginPath();x.arc(24,24,21,0,TAU);x.fillStyle=done?'#2FA85A':o.now?'#7A4FD0':'#5C7F8E';x.fill();x.lineWidth=3;x.strokeStyle=o.now?'#FFE28A':'#FFFFFF';x.stroke();x.globalAlpha=done?.55:1;SN.items.icon(x,o.icon,24,o.of?21:24,27);x.globalAlpha=1;
    if(done){x.beginPath();x.moveTo(14,25);x.lineTo(21,32);x.lineTo(35,16);x.lineCap=x.lineJoin='round';x.strokeStyle='#0F5A2A';x.lineWidth=8;x.stroke();x.strokeStyle='#FFFFFF';x.lineWidth=5;x.stroke()}
    else for(let j=0;j<o.of;j++){const X=24+(j-(o.of-1)/2)*9,Y=39;x.beginPath();x.arc(X,Y,3.8,0,TAU);x.fillStyle=j<o.n?'#FFD23A':'#FFFFFF';x.fill();x.lineWidth=1.6;x.strokeStyle=j<o.n?'#7A4A06':'#3B2A53';x.stroke()}
    if(was)kick(b,'in')});
  strips=e.offsetLeft+e.offsetWidth-(SN.cam.left||0)}

/* ================= the bar ================= */
function make(){made={lang:SN.lang};shown={};hud.textContent='';
  const menu=el('button','menu',null,hud);menu.type='button';const pill=el('span',null,null,menu);el('i',null,null,pill);pill.append(SN.t('ui.menu'));
  menu.addEventListener('click',()=>{SN.audio.unlock();SN.audio.fx('tap');SN.flow.pause()});
  made.strip=el('span','strip',null,hud);made.strip.hidden=true;made.strip.setAttribute('aria-hidden','true');
  const clear=made.clear=el('button','clear',null,hud);clear.type='button';clear.setAttribute('aria-label',SN.t('ui.clear'));clear.title=SN.t('ui.clear');clear.hidden=true;
  const c=el('canvas',null,null,el('span',null,null,clear));c.width=c.height=84;SN.items.icon(c.getContext('2d'),'broom',42,42,60);
  clear.addEventListener('click',()=>{SN.audio.unlock();if(SN.flow.S)SN.sim.clear(SN.flow.S)});
  /* the plate of the hints and the pointer to a hinted thing that is off the screen */
  made.hint=el('p','hint',null,hud);made.hint.hidden=true;made.hint.setAttribute('role','status');
  /* a finger goes through it to the house, so that a drag may begin on it too; a tap on it: aim() */
  const point=made.point=el('span','point',null,hud);point.hidden=true;point.setAttribute('aria-hidden','true');made.pointArrow=el('i',null,null,point);
  const bar=made.bar=el('div','bar',null,hud),caps=el('div','caps',null,bar);
  for(const[k,cls]of[['time','mint'],['perfect','gold'],['score','violet'],['mess','coral']]){const d=el('div','cap '+cls,null,caps);el('small',null,SN.t('hud.'+k),d);made[k]=el('b',null,'0',d);made[k+'Cap']=d}
  const g=el('div','gauge',null,bar);made.g=el('canvas',null,null,g);made.g.setAttribute('aria-hidden','true');const w=el('div','ends',null,g);el('i',null,SN.t('hud.chaos'),w);el('i',null,SN.t('hud.order'),w)}
const put=(k,v)=>{if(shown[k]!==v){shown[k]=v;made[k].textContent=v;return true}return false};
/* starts an animation again from its beginning */
const kick=(e,cls)=>{e.classList.remove(cls);void e.offsetWidth;e.classList.add(cls)};

/* ================= hints (DESIGN 9) =================
   One plate, one arrow. Never stops the game; gone when done or after 8 s of play; each once per save. */
const SOON={h4:1,h7:1,h10:1,'h-dog':1,'h-shake':1,'h-sleep':1,'h-photo':1,'h-tantrum':1,'h-bell':1,'h-phone':1,'h-song':1,'h-bird':1,'h-zuzu':1,'h-peacock':1,'h-robot':1,'h-fount':1,'h-goat':1,'h-wave':1,'h-gate':1,'h-gong':1,'h-claim':1};          // about things that will not wait
let cur=null,later=[],age=0;
const R=()=>SN.render,live=S=>!!S&&SN.flow&&S===SN.flow.S&&SN.flow.mode==='play';
const same=(a,b)=>!!a&&!!b&&a.type===b.type&&a.id===b.id;
const thing=id=>({type:'f',id}),who=id=>({type:'who',id});
/* the row of the wish a hint is about; hints about somebody in a cloud */
const wishOf=id=>SN.tune.wishes[id.slice(2)],DUSTY=['h4','h-song','h-sleep'];
/* is what the hint points at still there? */
function there(S,h){const r=h.ref;if(h.call)return S.calls.some(c=>c.id===h.call);if(!r)return true;if(r.type==='item')return S.items.some(i=>i.id===r.id);
  if(r.type==='who'){const b=S.babies.find(b=>b.id===r.id);if(b)return!!b.need;if(SN.tune.runners[r.id])return S.runs.some(p=>p.who===r.id);if(h.id==='h10')return!!S.fight;if(DUSTY.includes(h.id))return S.ppl.some(p=>p.who===r.id&&p.dust)}return!wishOf(h.id)||S.wishes.some(w=>same(w.ref,r))}
/* call: the id of the call it is about: the hint goes when that is over */
function offer(id,ref,delay,call){const d=SN.save.d;if(d.seen[id]||cur&&cur.id===id||later.some(h=>h.id===id))return;
  const h={id,ref:ref||null,wait:delay||0,call};
  if(!cur&&!h.wait)return show(h);
  if(cur&&SOON[id]&&!SOON[cur.id]){if(age<3&&cur.id!=='h2')later.unshift(Object.assign(cur,{again:1,wait:0}));hide();return show(h)}
  later.push(h)}
function show(h){const S=SN.flow.S;if(!there(S,h))return;cur=h;age=0;SN.save.d.seen[h.id]=1;SN.save.write();R().mark=h.ref;
  const key=h.id==='h1'&&SN.save.d.glow==='blue'?'h1.blue':h.id;SN.emit('hint',{S,id:h.id,key,ref:h.ref})}
function hide(){cur=null;age=0;if(SN.render)SN.render.mark=null;if(made){made.hint.hidden=true;made.point.hidden=true}}
function reset(){later=[];hide()}
function step(S,dt){if(!cur){const i=later.findIndex(h=>(h.wait-=dt)<=0);if(i>=0){const[h]=later.splice(i,1);if(!SN.save.d.seen[h.id]||h.again)show(h)}return}
  age+=dt;if(age>8||!there(S,cur))return hide();place(S)}

/* the box of the hinted thing in css px: left, top, right, bottom, and the point the arrow stands on */
function target(S,ref){const V=SN.cam,p=R().at(S,ref);if(!p)return null;const cx=X=>(X-V.x)*V.k+V.ox,cy=Y=>(Y-V.y)*V.k+V.oy;
  const ax=cx(p[0]),ay=cy(p[1]),o=ref.type==='f'&&SN.house.byId[ref.id];
  if(o)return{l:cx((o.x-o.y-o.d)*24),r:cx((o.x+o.w-o.y)*24),t:ay-52,b:cy((o.x+o.w+o.y+o.d)*12),ax,ay};
  const h=ref.type==='item'?26:80*V.k;return{l:ax-26,r:ax+26,t:ay-52,b:ay+h,ax,ay}}
const over=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
/* where the plate may stand: under the top edge, or above the bar */
function plates(){const e=made.hint,w=e.offsetWidth,h=e.offsetHeight,l=e.offsetLeft,top=parseFloat(getComputedStyle(e).getPropertyValue('--up'))||8,V=SN.cam;
  const t=V.top+top,low=V.play-h-(short()?36:40);return{w,h,top:{l,r:l+w,t,b:t+h},low:{l,r:l+w,t:low,b:low+h}}}
function place(S){const e=made.hint;if(e.hidden||!cur)return;const V=SN.cam,t=cur.ref&&target(S,cur.ref);
  if(!t){made.point.hidden=true;return}
  const key=V.vw+'/'+V.play+'/'+e.textContent.length;if(made.pk!==key){made.pk=key;made.pl=plates()}
  const P=made.pl,now=e.classList.contains('under')?'low':'top',other=now==='low'?'top':'low';
  const a=over(P[now],t);if(a>0&&over(P[other],t)<a)e.classList.toggle('under',other==='low');
  /* off the screen: a pointer at the edge, a tap glides there */
  const l=V.left,r=V.vw-V.right,off=t.ax<l-6||t.ax>r+6||t.ay<0||t.ay>V.play+10,pt=made.point;
  if(!off){pt.hidden=true;return}
  const low=e.classList.contains('under'),m=cur.call||/roof|h11|fount/.test(cur.id)?78:34,y0=V.top+(low?m+24:P.top.b+m),y1=V.play-(low?P.h+m+44:m+40),cx=(l+r)/2,cy=(y0+y1)/2,dx=t.ax-cx,dy=t.ay-cy;
  const k=Math.min(dx?((r-l)/2-m)/Math.abs(dx):1e9,dy?Math.max(10,(y1-y0)/2)/Math.abs(dy):1e9),X=cx+dx*k,Y=cy+dy*k;
  made.px=X;made.py=Y;made.to=SN.G(t.ax/V.k-V.ox/V.k+V.x,(t.ay-V.oy)/V.k+V.y+20);
  pt.hidden=false;pt.style.transform=`translate(${Math.round(X-21)}px,${Math.round(Y-21)}px)`;made.pointArrow.style.transform=`rotate(${Math.atan2(t.ay-Y,t.ax-X).toFixed(2)}rad)`}

/* the nearest thing of those given, to the nanny */
function nearest(S,list){let best=null,bd=1e9;for(const[ref,x,y]of list){const d=Math.hypot(x-S.n.x,y-S.n.y);if(d<bd){bd=d;best=ref}}return best}
const lying=(S,k)=>S.items.filter(i=>i.k===k).map(i=>[{type:'item',id:i.id},i.x,i.y]);
/* a thing of this kind that can be seen, else the nearest */
function one(S,k){const l=lying(S,k),seen=l.filter(([r])=>{const t=target(S,r);return t&&t.ax>SN.cam.left+30&&t.ax<SN.cam.vw-SN.cam.right-30&&t.ay>110&&t.ay<SN.cam.play-30});return nearest(S,seen.length?seen:l)}
function group(S,ref){if(!ref)return null;if(ref.type==='item'){const i=S.items.find(i=>i.id===ref.id);return i?SN.tune.floor[i.k].group:null}
  const o=ref.type==='f'&&SN.house.byId[ref.id];return o&&o.mess?o.mess.group:null}
function third(S,g){const l=[];for(const i of S.items)if(SN.tune.floor[i.k].group===g)l.push([{type:'item',id:i.id},i.x,i.y]);
  for(const o of SN.house.f)if(o.mess&&o.mess.group===g&&S.f[o.id].dirty)l.push([thing(o.id),o.x+o.w/2,o.y+o.d/2]);
  return nearest(S,l.filter(([r,x,y])=>!S.q.some(q=>same(q,r))&&!(S.n.job&&same(S.n.job.ref,r))&&Math.hypot(x-S.n.x,y-S.n.y)<10))}

/* about a baby who calls: one, or twins */
const NEED=['h7','h-twins'];
/* hints about any thing of a kind on the floor */
const FLOOR={h5:'clothes','h-sand':'sand','h-snow':'snow','h-case':'case','h-parcel':'parcel','h-letter':'letter'},WHERE={'h-parcel':()=>true,'h-letter':()=>true,h5:S=>S.id==='l2','h-sand':S=>S.house==='villa','h-snow':()=>true,'h-case':()=>true};
const when=(name,fn)=>SN.on(name,d=>{if(on&&d&&live(d.S))fn(d,d.S)});
when('queue',(d,S)=>{const r=d.ref;if(cur){const done=cur.id==='h1'||same(cur.ref,r)||cur.id==='h2'&&S.q.length+(S.n.job?1:0)>=2||
      r.type==='item'&&FLOOR[cur.id]&&lying(S,FLOOR[cur.id]).some(c=>c[0].id===r.id)||NEED.includes(cur.id)&&(same(cur.ref,r)||r.id==='warmer')||wishOf(cur.id)&&wishOf(cur.id).from===r.id||cur.id==='h3'&&group(S,r)===cur.g;
    if(done)hide()}
  offer('h2',null,.7)});
when('done',(d,S)=>{if(d.group&&d.n===2){const r=third(S,d.group);if(r){offer('h3',r);if(cur&&cur.id==='h3')cur.g=d.group}}});
when('dust',(d,S)=>{const p=S.ppl.find(p=>p.who===d.who);if(!p.dust.song)offer(p.sleep?'h-sleep':'h4',who(d.who))});
when('catch',d=>{if(cur&&DUSTY.includes(cur.id)&&cur.ref.id===d.who)hide()});
when('need',(d,S)=>{if(d.state==='on')offer(NEED[S.babies.length-1],who(d.who));else if(d.state==='ok'&&cur&&NEED.includes(cur.id)&&cur.ref.id===d.who)hide()});
when('song',d=>{if(d.state==='on')offer('h-song',who(d.who))});
when('run',d=>{if(d.state==='out')offer('h-'+d.kind,d.ref)});
when('wish',d=>{if(d.state==='on')offer('h-'+d.kind,d.ref);else if(cur&&cur.id==='h-'+d.kind&&d.state!=='late')hide()});
when('coffee',(d,S)=>{if(d.state==='full'&&S.id==='l2')offer('h8',thing('coffee'))});
when('lastcloth',()=>offer('h6',thing('washer')));
when('fight',(d,S)=>{if(d.state==='on')offer('h10',who(S.fight&&S.fight.who&&[].concat(S.fight.who)[0]||'theo'));else if(cur&&cur.id==='h10')hide()});
when('leak',d=>{const id={basin:'h11',washer:'h-foam'}[d.src]||'h-'+d.src;if(d.state==='on')offer(id,d.ref);else if(d.state==='fixed'&&cur&&cur.id===id)hide()});
/* from level 4 on: the first time a new kind of thing begins, its words h-<kind>, if there are any */
when('call',(d,S)=>{const id=d.kind==='dog'&&SN.house.pets[S.pets[0].who].in?'h-shake':d.kind==='tantrum'&&d.ref.id==='zuzu'?'h-zuzu':d.kind==='seek'&&S.lv.ring?'h-ring':'h-'+d.kind;if(d.state==='on'&&SN.has(id)&&(d.kind!=='bell'||S.visitor))offer(id,d.ref,0,d.id)});
when('meal',d=>{if(d.state==='cake')offer('h-cake',thing('fridge'))});
/* its words are about him */
when('help',d=>{if(d.who==='theo')offer('h-help',null)});
/* the houses 5 to 8: who follows her, the wave, the gangways */
when('tail',d=>{if(d.state==='join'&&d.k==='goat')offer('h-munch',null,.8);else if(d.state==='join'&&d.n===3)offer('h-duck',thing('ramp'));else if(d.state==='home'&&cur&&(cur.id==='h-munch'||cur.id==='h-duck'))hide()});
when('wave',d=>{if(d.state==='warn')offer('h-wave',null)});
when('gate',d=>{if(d.state==='warn')offer('h-gate',null)});
/* she has changed: her portrait is painted again */
SN.on('setting',d=>{if(d.k==='wear'||d.k==='game'){shown.g=null}});
/* also when somebody else asks for the plate (the event of ARCHITECTURE 4) */
SN.on('hint',d=>{if(!made||!d.id||!live(d.S))return;if(!cur){if(SN.save.d.seen[d.id])return;SN.save.d.seen[d.id]=1;cur={id:d.id,ref:d.ref||null,wait:0};age=0;SN.render.mark=cur.ref}else if(cur.id!==d.id)return;
  made.hint.textContent=SN.t(d.key||d.id);made.hint.classList.remove('under');made.hint.hidden=false;made.pk=null;kick(made.hint,'in')});

/* ================= the bonus and the penalty on the clock ================= */
const flash=cls=>{if(!made)return;const e=made.timeCap;e.classList.remove('good','bad');void e.offsetWidth;e.classList.add(cls);flashT=.8};
when('bonus',()=>flash('good'));when('penalty',()=>flash('bad'));

SN.hud={
  show(v){on=v;if(v&&(!made||made.lang!==SN.lang))make();hud.hidden=!v;if(v){shown={};if(cur){made.hint.hidden=false;made.pk=null}}},
  /* a fresh level: forget the old hints, give the one of the start */
  start(S){reset();needle=S.order;if(made){made.timeCap.classList.remove('good','bad','late')}
    if(S.t!==0)return;const l=S.id;
    if(l==='l1')offer('h1',thing('sofa'));else if(l==='l3')offer('h9',thing('fridge'));
    if(S.lv.wilt)offer('h-wilt',third(S,'water'));if(S.veil)offer('h-fog',thing(S.veil.lamps.find(k=>S.f[k].state!=='lit')||S.veil.lamps[0]));if(S.aim)offer('h-orders',null);if(S.hunt)offer('h-hunt',null);
    for(const id in FLOOR){const r=WHERE[id](S)&&one(S,FLOOR[id]);if(r)offer(id,r)}},
  update(S,dt){if(!on||!made)return;strip(S.aim?SN.sim.strip(S):null);put('time',mmss(S.clock));put('perfect',mmss(S.perfect));put('score',String(S.score));
    const was=shown.mess;/* fewer: a hop; more: a shake */if(put('mess',String(S.left))&&was!==undefined&&dt){made.messCap.classList.remove('hop','more');kick(made.messCap,S.left<+was?'hop':'more')}
    const c=S.q.length<2;if(made.clear.hidden!==c)made.clear.hidden=c;
    if(flashT>0&&(flashT-=dt)<=0)made.timeCap.classList.remove('good','bad');
    /* the last 20 s before the limit: the clock pulses and ticks */
    const rest=S.limit-S.clock,late=!S.easy&&S.phase==='play'&&rest<=SN.tune.warn&&rest>0;
    if(made.timeCap.classList.contains('late')!==late)made.timeCap.classList.toggle('late',late);
    if(late){const n=Math.ceil(rest);if(shown.tick!==n){shown.tick=n;if(dt)SN.audio.fx('tick',{v:.4})}}
    needle+=(S.order-needle)*(dt?1-Math.exp(-dt/.4):1);const r=Math.round(needle*200),key=r+'/'+made.g.clientWidth;if(shown.g!==key){shown.g=key;gauge(r/200)}
    if(dt&&S.phase==='play')step(S,dt);else if(cur)place(S)},
  /* the cell the pointer of a hint leads to, if it lies under the finger */
  aim:(X,Y)=>made&&on&&!made.point.hidden&&Math.hypot(X-made.px,Y-made.py)<25?made.to:null,
  hint(text){if(!made)return;if(!text)return reset();made.hint.textContent=text;made.hint.hidden=false;made.pk=null},
  /* css px of the bar with the safe area below it; the play area ends there */
  height(){return(short()?46:58)+(parseFloat(getComputedStyle($('safe')).paddingBottom)||0)},
  get current(){return cur&&cur.id},get on(){return on},
  /* css px from the left edge of the safe area to the end of the strip beside the menu, 0 without one */
  get strips(){return on?strips:0}};
})(globalThis.SN=globalThis.SN||{});
