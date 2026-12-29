/* All cards. DESIGN 10 to 12. One card at a time, one card in place of the other in the same frame.
   The pictures are painted by the game's own drawing: a corner of the house through SN.render.frame on a little canvas of its own,
   and on top of it people, much larger than in play, through SN.people.draw. js/ui/map.js has the page of the houses and what belongs to it.
   The dedication is put on the page as text, never as HTML, and is not kept here. */
(function(SN){'use strict';
const box=document.getElementById('screen'),T=SN.t,TAU=Math.PI*2;
const el=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(to)to.append(e);return e};
const mmss=s=>{s=Math.max(0,Math.floor(s+1e-6));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const dpr=()=>Math.min(window.devicePixelRatio||1,3);

/* ---------- the card ---------- */
let opened=0,keys=false,arts=[],timers=[];const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
addEventListener('keydown',()=>{keys=true},true);addEventListener('pointerdown',()=>{keys=false},true);
function clear(){for(const t of timers)clearTimeout(t);timers=[];arts=[];box.textContent=''}
function card(name,cls){clear();box.hidden=false;box.className='s-'+name;box.scrollTop=0;B.open=name;opened=performance.now();return el('div','card c-'+name+(cls?' '+cls:''),null,box)}
/* a tap that was meant for the card before this one does nothing */
function btn(text,fn,cls,to){const b=el('button',cls||'btn',null,to);b.type='button';if(text!=null)el('span',null,text,b);
  b.addEventListener('click',e=>{if(e.detail&&performance.now()-opened<220)return;SN.audio.unlock();SN.audio.fx('tap');fn()});return b}
/* the focus goes to the main button, but only for somebody who plays with keys */
const focus=()=>{const b=box.querySelector('button.big')||box.querySelector('button');if(b&&keys)b.focus()};
function head(s,text){const h=el('div','head',null,s);el('h2',null,text,h);return h}
/* a picture on a card: fn(x,w,h) in css px of the canvas. Painted again when the screen is turned */
function art(to,cls,fn){const c=el('canvas','art '+(cls||''),null,to);c.setAttribute('aria-hidden','true');arts.push({c,fn});return c}
function paint(a){const c=a.c,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const d=dpr(),W=Math.round(w*d),H=Math.round(h*d);c.width=W;c.height=H;
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);try{a.fn(x,w,h,d)}catch(e){SN.fail(e,'card picture')}}
function show(){for(const a of arts)paint(a);focus()}
/* after a turn of the phone: not before the house has its new pictures (a card with a room on it would paint them all in one go), then one per frame */
let turn=0;const again=()=>{if(SN.render.busy){turn=setTimeout(again,60);return}const l=arts.slice(),go=()=>{const a=l.shift();if(!a)return;if(a.c.isConnected)paint(a);turn=setTimeout(go,0)};go()};
addEventListener('resize',()=>{clearTimeout(turn);turn=setTimeout(again,350)});

/* ---------- a corner of the house ----------
   o: at [gx,gy] in the middle, k css px per unit, lv whose light and weather, dirty [ids], items [[k,gx,gy]], ppl [[who,gx,gy,a,anim,seat]],
   pets and runs the same, sit: the nanny on a seat, state {id:state} */
function house(o){const f={};for(const p of SN.house.f)f[p.id]={id:p.id,dirty:0,by:null,state:o.state&&o.state[p.id]||null,t:0,sec:0,next:0,ask:null,ring:-1,giggle:0};
  for(const id of o.dirty||[])f[id].dirty=1;
  const man=(who,x,y,a,anim,seat)=>({who,x:seat?seat.x:x+.5,y:seat?seat.y:y+.5,a,anim,ph:1,mv:0,path:[],seat:seat||null,dust:null,hold:null,job:null,fight:0,good:0,ask:null,ring:-1});
  const babies=SN.house.babies.map(b=>({id:b.id,crib:b.crib,need:null,mood:o.mood||'sleep',joy:0,nap:0}));
  return{id:'card',house:SN.house.id,lv:SN.levels[o.lv||'l1'],t:0,clock:0,phase:'won',q:[],f,n:o.sit?man('dasha',0,0,Math.PI/2,'sit',o.sit):man('dasha',-40,-40,0,'idle'),
    items:(o.items||[]).map((i,n)=>({id:'c'+n,k:i[0],x:i[1]+.5,y:i[2]+.5,v:n%4,born:0})),ppl:(o.ppl||[]).map(p=>man(...p)),pets:(o.pets||[]).map(p=>man(...p)),visitor:null,bucket:null,runs:(o.runs||[]).map(p=>Object.assign(man(...p),{z:0})),
    babies,baby:babies[0],calls:[],leaks:{},leak:0,fight:null,order:1,left:0,score:0,made:0,chain:{group:null,n:0},stats:{}}}
/* the game's own frame, on another canvas: the camera is lent for one picture and given back */
function view(x,w,h,o){const R=SN.render,V=SN.cam,old=Object.assign({},V),bare=R.bare,was=R.S,mark=R.mark,d=x.canvas.width/w;
  const k=Math.max(o.k*(o.fit?Math.min(w/320,1.6):1),w/1400,h/900),hw=w/2/k,hh=h/2/k,[gx,gy]=o.at,
    X=SN.clamp((gx-gy)*24,-636+hw,816-hw),Y=SN.clamp((gx+gy)*12-(o.z||30),-226+hh,696-hh);
  Object.assign(V,{vw:w,ch:h,vh:h,play:h,top:0,left:0,right:0,dpr:d,k,x:X,y:Y,ox:w/2,oy:h/2,K:k*d,OX:Math.round((w/2-X*k)*d),OY:Math.round((h/2-Y*k)*d)});
  x.save();if(SN.fx)SN.fx.clear();       // no words left over from the level on a picture
  try{R.bare=R.card=true;R.mark=null;R.frame(x,house(o),0)}finally{Object.assign(V,old);R.bare=bare;R.card=false;R.S=was;R.mark=mark;x.restore();x.setTransform(d,0,0,d,0,0)}}
/* somebody large in front: feet at u (part of the width), height part of the picture */
function big(x,w,h,who,o){const pet=SN.pets[who],s=h*(o.size||.86)/((pet?SN.pets.H:SN.people.H)[who]+6),px=w*o.u,py=h*(o.v||.97);
  x.save();x.translate(px,py);x.scale(s,s);if(pet){x.beginPath();x.ellipse(0,0,17,6,0,0,TAU);x.fillStyle='rgba(60,35,50,.25)';x.fill()}
  const d={a:o.a==null?Math.PI/4:o.a,anim:o.anim||'idle',ph:o.ph||1,p:.5,clock:o.clock||.5,face:o.face||'smile',hold:o.hold||null,tool:o.tool||null,z:0};if(pet)pet(x,0,0,d);else SN.people.draw(x,who,0,0,d);x.restore()}
/* a soft light from above so that the large people stand out from the small house */
const veil=(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.45,h*.2,w/2,h*.55,w*.75);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)};

const LIVING=['sofa','arm','ctable','tv'];
const MESS=[['rubbish',13,6],['rubbish',17,7],['clothes',15,8],['toy',18,7],['puddle',12,7],['rubbish',20,5],['clothes',21,3]];
/* a level as it begins: its own mess at its own place */
const mess=l=>Object.entries(l.floor).flatMap(([k,c])=>c.map(p=>[k,...p]));
const room=(x,w,h,id,o)=>{const l=SN.levels[id];view(x,w,h,Object.assign({at:l.cam,k:.7,fit:1,lv:id,dirty:l.dirty,items:mess(l)},o))};
/* a glint, a drop of the spray */
const glint=(x,X,Y,r,c)=>{x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.22:r;x[i?'lineTo':'moveTo'](X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.closePath();x.fillStyle=c||'#FFFFFF';x.fill()};
/* the one green sock */
const sock=(x,X,Y,s,r)=>{SN.kit.sock(x,X,Y,'#3FAE5A',r||0,s)};
/* the suitcase, open: what Karina has with her. X,Y the middle of its lower edge, s its width */
function trunk(x,X,Y,s){x.save();x.translate(X,Y);x.scale(s/100,s/100);x.lineJoin='round';const R=(a,b,w,h,r,c,e)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=c;x.fill();x.strokeStyle=e;x.lineWidth=1.8;x.stroke()};
  x.beginPath();x.ellipse(2,1,56,7,0,0,TAU);x.fillStyle='rgba(60,35,50,.28)';x.fill();
  R(-47,-66,94,38,8,'#C96A3A','#5C2413');R(-41,-61,82,30,4,'#FFE9C9','#9A6A4A');x.beginPath();for(let i=-30;i<41;i+=12){x.moveTo(i,-61);x.lineTo(i,-31)}x.strokeStyle='rgba(224,120,140,.4)';x.lineWidth=3;x.stroke();
  for(const[a,c,w]of[[-38,'#5FBCEB',26],[-14,'#FFFFFF',24],[8,'#FF9AB6',28]])R(a,-41,w,14,5,c,'#4A4058');
  R(-50,-32,100,32,7,'#E07E43','#5C2413');x.fillStyle='rgba(255,255,255,.32)';x.beginPath();x.roundRect(-46,-29,92,7,4);x.fill();for(const a of[-34,26])R(a,-34,9,34,2,'#8A4322','#4A1C10');for(const a of[-34,26])R(a+1,-21,7,6,1.5,'#FFD34E','#7A4A06');R(-10,-22,20,7,3.5,'#8A4322','#4A1C10');x.restore()}
/* a warm evening over a picture */
function dusk(x,w,h){x.save();x.globalCompositeOperation='multiply';const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#FFB08A');g.addColorStop(.55,'#FFD0A0');g.addColorStop(1,'#C9A0C8');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.globalCompositeOperation='screen';const r=x.createRadialGradient(w*.72,h*.2,4,w*.72,h*.2,w*.5);r.addColorStop(0,'rgba(255,190,90,.55)');r.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=r;x.fillRect(0,0,w,h);x.restore()}
/* Pictures of the stories, by the name of their words. A house brings its own (houses/<id>/scenes.js: SCENES[house]), also in place of
   one that stands here; what has none is painted from its level */
const scene=id=>(SCENES[SN.house.id]||{})[id]||SCENES[id];
/* who changes from level to level (the small captain's eye patch) is shown as in the level the story leads to, not as in the one that was just played */
const ofLevel=(n,fn)=>(x,w,h)=>{SN.people.level=n;try{fn(x,w,h)}finally{SN.people.level=0}};
const SCENES=SN.scenes={
  'open.1'(x,w,h){view(x,w,h,{at:[9,3],k:h/520,z:0});},
  'open.2'(x,w,h){view(x,w,h,{at:[16,4],k:.78,fit:1,dirty:LIVING,items:MESS});veil(x,w,h);
    big(x,w,h,'mark',{u:.3,face:'worried',anim:'talk',a:Math.PI*.2});big(x,w,h,'lina',{u:.72,face:'sad',anim:'sorry',a:Math.PI*.32})},
  'open.3'(x,w,h){view(x,w,h,{at:[5,4],k:.8,fit:1,items:[['rubbish',4,7],['puddle',6,6],['rubbish',8,3]]});veil(x,w,h);
    big(x,w,h,'dasha',{u:.5,size:.93,anim:'wave',ph:1})},
  'mid2.1'(x,w,h){view(x,w,h,{at:[13,11],k:.8,fit:1,items:[['clothes',12,11],['clothes',14,10],['clothes',9,11],['clothes',16,12],['clothes',11,9],['clothes',15,11]]});veil(x,w,h);
    big(x,w,h,'theo',{u:.5,size:.8,anim:'wave',face:'cheeky'})},
  'mid3.1'(x,w,h){view(x,w,h,{at:[6,4],k:.82,fit:1,items:[['toy',4,7],['toy',8,6]]});veil(x,w,h);
    big(x,w,h,'sonya',{u:.5,size:.8,anim:'cheer',face:'cheeky'})},
  /* the beach has come along */
  s4(x,w,h){view(x,w,h,{at:[15.6,5.6],k:.8,fit:1,dirty:['sofa'],items:[[12,5],[13,6],[14,5],[15,7],[16,6],[17,8],[18,5],[19,7],[20,6],[21,8],[11,7]].map(p=>['sand',...p]).concat([['toy',14,8]])});veil(x,w,h);
    big(x,w,h,'mark',{u:.24,size:.92,face:'cheeky',anim:'wave',a:.5});big(x,w,h,'sonya',{u:.55,size:.62,anim:'cheer',face:'beaming'});big(x,w,h,'theo',{u:.8,size:.72,anim:'idle',face:'cheeky',a:Math.PI*.35})},
  s5(x,w,h){view(x,w,h,{at:[24,10],k:.85,fit:1,items:[['puddle',22,11]]});veil(x,w,h);
    big(x,w,h,'mark',{u:.84,size:.93,face:'worried',anim:'sorry',a:Math.PI*.45});big(x,w,h,'theo',{u:.17,size:.72,anim:'cheer',face:'beaming',a:.3});big(x,w,h,'bagel',{u:.5,size:.62,anim:'sit',a:Math.PI*.28})},
  s6(x,w,h){view(x,w,h,{at:[16.5,3],k:1,fit:1});veil(x,w,h);
    big(x,w,h,'theo',{u:.24,size:.8,anim:'talk',face:'cheeky',a:.2});big(x,w,h,'bagel',{u:.5,size:.42,anim:'up',a:Math.PI*.3});big(x,w,h,'sonya',{u:.79,size:.7,anim:'sorry',face:'worried',a:Math.PI*.4});
    SN.items.icon(x,'question',w*.5,h*.36,h*.2)},
  /* he has been waiting since six in the morning */
  s7(x,w,h){view(x,w,h,{at:[30.5,13],k:.95,fit:1,z:10});const K=SN.kit,r=h*.17;big(x,w,h,'photo',{u:.5,v:1.2,size:1.06,anim:'photo',face:'cheeky'});
    for(const[u,v,q,c,n]of[[.05,.86,1.5,'#3F9A48',1],[.95,.88,1.55,'#3F9A48',2],[.24,.96,1.35,'#58B050',3],[.76,.97,1.35,'#58B050',4],[.42,1.04,1.3,'#6CC05C',5],[.6,1.05,1.3,'#6CC05C',6]])K.bush(x,w*u,h*v,r*q,c,'s7'+n);
    for(const[u,v,c]of[[.08,.7,'#F45F8A'],[.2,.88,'#FFFFFF'],[.31,.8,'#FFD34E'],[.7,.82,'#F45F8A'],[.82,.76,'#FFFFFF'],[.93,.7,'#FFD34E'],[.5,.93,'#FFFFFF'],[.4,.88,'#F45F8A']])K.flower(x,w*u,h*v,c,h*.024)},
  s8(x,w,h){view(x,w,h,{at:[12,13],k:.8,fit:1,items:[['toy',15,12]]});veil(x,w,h);
    big(x,w,h,'theo',{u:.33,size:.84,anim:'mop',tool:'mop',face:'beaming',a:Math.PI*.3});big(x,w,h,'sonya',{u:.76,size:.7,anim:'tantrum',face:'howl',clock:.2})},
  s9(x,w,h){view(x,w,h,{at:[14,6],k:.8,fit:1,lv:'l9',items:[['puddle',11,6],['puddle',17,8],['paws',14,9],['paws',19,7]]});veil(x,w,h);
    big(x,w,h,'lina',{u:.22,size:.92,face:'worried',anim:'idle',a:.5});big(x,w,h,'bagel',{u:.62,size:.7,anim:'shake',clock:.33,a:Math.PI*.3});
    x.fillStyle='#8FE0FF';x.strokeStyle='#1F86B8';x.lineWidth=1.2;for(let i=0;i<15;i++){const a=-Math.PI*1.08+i*.25,q=h*(.44+(i%3)*.07),X=w*.62+Math.cos(a)*q*1.1,Y=h*.62+Math.sin(a)*q*.8;x.beginPath();x.ellipse(X,Y,h*.012*(1+i%2),h*.026,a+Math.PI/2,0,TAU);x.fill();x.stroke()}},
  s10(x,w,h){view(x,w,h,{at:[5,4],k:.95,fit:1});veil(x,w,h);const s=h*.031;x.save();x.beginPath();x.ellipse(w*.34,h*.95,h*.42,h*.05,0,0,TAU);x.fillStyle='rgba(60,35,50,.25)';x.fill();x.translate(w*.34,h*.86);x.scale(s,s);SN.people.cake(x,.4);x.restore();
    face(x,'button','asleep',w*.76,h*.55,h*.92);
    /* a paper crown */x.save();x.translate(w*.755,h*.2);x.rotate(.09);x.scale(h/200,h/200);x.beginPath();x.moveTo(-27,8);x.lineTo(-31,-20);x.lineTo(-14,-7);x.lineTo(0,-27);x.lineTo(14,-7);x.lineTo(31,-20);x.lineTo(27,8);x.quadraticCurveTo(0,14,-27,8);x.closePath();x.fillStyle='#FFD23A';x.fill();x.strokeStyle='#8A5206';x.lineWidth=2.4;x.lineJoin='round';x.stroke();
    for(const[a,b,c]of[[-31,-21,'#FF5C86'],[0,-28,'#38BFE0'],[31,-21,'#5AC86A']]){x.beginPath();x.arc(a,b,4.4,0,TAU);x.fillStyle=c;x.fill();x.stroke()}x.restore()},
  'c1.1'(x,w,h){view(x,w,h,{at:[14,4.5],k:.72,fit:1});veil(x,w,h);big(x,w,h,'theo',{u:.2,size:.7,anim:'cheer',face:'beaming',a:.4});big(x,w,h,'sonya',{u:.52,size:.82,anim:'wave',face:'cheeky'});big(x,w,h,'bagel',{u:.83,size:.48,anim:'up',a:Math.PI*.45});
    /* cream round her mouth: she was very near the candle */const s=h*.82/50,X=w*.52,Y=h*.97-31.2*s;x.fillStyle='#FFFFFF';x.strokeStyle='rgba(150,110,130,.7)';x.lineWidth=.35;for(const[a,b,r]of[[-2.3,-1.5,.72],[2,-1.7,.62],[-.1,-3.4,.55]]){x.beginPath();x.arc(X+a*s,Y+b*s,r*s,0,TAU);x.fill();x.stroke()}
    for(const[u,v,r]of[[.1,.2,.09],[.88,.16,.11],[.7,.3,.06],[.33,.13,.06]])glint(x,w*u,h*v,h*r)},
  'c1.2'(x,w,h){view(x,w,h,{at:[25,10.5],k:.95,fit:1});veil(x,w,h);big(x,w,h,'dasha',{u:.34,size:.92,anim:'idle',face:'smile',a:Math.PI*.2});const q=Math.min(h*.78,w*.5);trunk(x,w*.71,h*.95,q);sock(x,w*.72,h*.95-q*.76,q*.036,-.12)},
  'end.1'(x,w,h){view(x,w,h,{at:[13.5,18],k:1,fit:1,mood:'sleep'});},
  'end.2'(x,w,h){const s=SN.house.byId.sofa.seats[0];view(x,w,h,{at:[15.6,2],k:1.45,fit:1,sit:{x:s.x,y:s.y,z:s.z},z:40})},
  level:{l1:(x,w,h)=>{view(x,w,h,{at:[14,4.5],k:.7,fit:1,dirty:LIVING,items:MESS});big(x,w,h,'dasha',{u:.17,size:.86,anim:'idle'})},
    l2:(x,w,h)=>{view(x,w,h,{at:[13,13],k:.62,fit:1,dirty:['bed1','bed2','toys'],items:[['clothes',12,11],['clothes',14,12],['clothes',10,10],['clothes',17,11],['clothes',8,11]]});big(x,w,h,'theo',{u:.17,size:.7,anim:'wave',face:'cheeky'})},
    l3:(x,w,h)=>{view(x,w,h,{at:[8,5],k:.62,fit:1,dirty:['bed1','tv'],items:[['rubbish',9,2],['rubbish',9,7],['puddle',4,7],['toy',7,8]],ppl:[['mark',8,3,1,'idle'],['lina',10,6,2,'talk'],['theo',3,7,0,'idle']]});big(x,w,h,'sonya',{u:.16,size:.7,anim:'cheer',face:'cheeky'})}},
  over(x,w,h){view(x,w,h,{at:[17,3],k:.85,fit:1,dirty:LIVING,items:MESS});veil(x,w,h);big(x,w,h,'dasha',{u:.5,size:.9,anim:'sorry',face:'sad'})},
  /* warm evening: Karina on the sofa in the living room, the sea in the window */
  ded(x,w,h){const s=SN.house.byId.sofa.seats[0];view(x,w,h,{at:[15.3,1.3],k:1.45,fit:1,sit:{x:s.x,y:s.y,z:s.z},z:46});
    dusk(x,w,h)}
};

/* the picture of a level: painted from the level itself, and the one it is about in front */
const plan=id=>SCENES.level[id]||((x,w,h)=>{const[who,anim,face]=SN.levels[id].card;room(x,w,h,id);const small=!!SN.pets[who];big(x,w,h,who,{u:.17,v:SN.pets.H[who]>30?.89:.97,size:small?.6:/photo|cleaner/.test(who)?.9:SN.people.H[who]<60?.7:.88,anim,face:face||'smile',tool:{mop:'mop',work:'squeegee'}[anim]||null,hold:anim==='carry'?{k:SN.levels[id].dinner===2?'cake':'clothes',n:5}:null,clock:.33})});
/* a large head: portrait of somebody, its middle at X,Y, s high */
function face(x,who,f,X,Y,s){const n=Math.round(s*dpr());x.drawImage(SN.people.picture(who,f,n,n),X-s/2,Y-s/2,s,s)}

/* ---------- the name of the game: its own lettering ---------- */
function lettering(x,w,h){const words=T('ui.name').split(' ');x.textBaseline='alphabetic';x.textAlign='left';x.lineJoin='round';
  const font=s=>'italic 900 '+s+'px Rubik,"Trebuchet MS",sans-serif';
  x.font=font(100);const wide=Math.max(...words.map(t=>x.measureText(t).width)),size=Math.min((w-44)/wide*100,h/(words.length*1.12+.16));
  x.font=font(size);
  words.forEach((t,i)=>{const fill=i?['#FFE3EE','#FF7FB0','#E2367C']:['#FFFBD0','#FFD23A','#F5871F'],tw=x.measureText(t).width,y=size*1.02+i*size*1.06;
    /* the letters ride a gentle arc */
    let at=(w-tw)/2;const L=[...t].map(ch=>{const cw=x.measureText(ch).width,mid=at+cw/2,u=(mid-w/2)/(tw/2||1);at+=cw;return{ch,cw,mid,y:y+u*u*size*.13-size*.06,a:u*.075}});
    const each=fn=>{for(const l of L){x.save();x.translate(l.mid,l.y);x.rotate(l.a);fn(l);x.restore()}};
    const stroke=(col,lw,dy)=>each(l=>{x.strokeStyle=col;x.lineWidth=lw;x.strokeText(l.ch,-l.cw/2,dy||0)});
    stroke('rgba(6,45,62,.42)',size*.27,size*.09);stroke('#0B4A63',size*.25,size*.025);stroke('#FFFFFF',size*.15);stroke(i?'#8E1C55':'#9A4A0C',size*.055);
    each(l=>{const g=x.createLinearGradient(0,-size*.74,0,size*.06);g.addColorStop(0,fill[0]);g.addColorStop(.48,fill[1]);g.addColorStop(1,fill[2]);x.fillStyle=g;x.fillText(l.ch,-l.cw/2,0)});
    /* gloss on the upper half */
    each(l=>{x.beginPath();x.moveTo(-l.cw,-size);x.lineTo(l.cw,-size);x.lineTo(l.cw,-size*.47);x.quadraticCurveTo(0,-size*.34,-l.cw,-size*.47);x.closePath();x.clip();x.fillStyle='rgba(255,255,255,.55)';x.fillText(l.ch,-l.cw/2,0)})});
  STARS[0]=w/2-wide*size/200-4;STARS[1]=size*.42;STARS[2]=w/2+wide*size/200+2;STARS[3]=size*1.5;star(x,STARS[0],STARS[1],size*.17,'#FFE85A');star(x,STARS[2],STARS[3],size*.13,'#FFFFFF')}
const STARS=[0,0,0,0];
/* a star beside the name, held for three seconds, opens the line of the dedication. Nothing on the title tells of it */
function secret(c,open){let t=0,x0=0,y0=0;const end=()=>{clearTimeout(t);t=0};if(!open)return;
  c.addEventListener('pointerdown',e=>{end();const r=c.getBoundingClientRect(),X=(x0=e.clientX)-r.left,Y=(y0=e.clientY)-r.top;if(Math.min(Math.hypot(X-STARS[0],Y-STARS[1]),Math.hypot(X-STARS[2],Y-STARS[3]))>32)return;t=setTimeout(()=>{t=0;if(B.open==='title'&&c.isConnected){SN.audio.unlock();SN.audio.fx('tap');open()}},3000);timers.push(t)});
  c.addEventListener('pointermove',e=>{if(t&&Math.hypot(e.clientX-x0,e.clientY-y0)>24)end()});for(const n of['pointerup','pointercancel','pointerleave'])c.addEventListener(n,end)}
/* a glossy star; grey when it was not won */
function star(x,cx,cy,r,col,empty){x.save();x.translate(cx,cy);const path=()=>{x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.closePath()};
  x.lineJoin='round';path();x.strokeStyle=empty?'#8FA5AE':'#A85E07';x.lineWidth=r*.24;x.stroke();path();x.strokeStyle=empty?'#D5E0E4':'#FFFFFF';x.lineWidth=r*.1;x.stroke();
  const g=x.createLinearGradient(0,-r,0,r);if(empty){g.addColorStop(0,'#F2F6F7');g.addColorStop(1,'#BCCBD1')}else{g.addColorStop(0,'#FFFCD6');g.addColorStop(.45,col||'#FFD23A');g.addColorStop(1,'#F29B12')}
  path();x.fillStyle=g;x.fill();if(!empty){x.clip();x.beginPath();x.ellipse(-r*.1,-r*.55,r*.85,r*.5,-.2,0,TAU);x.fillStyle='rgba(255,255,255,.5)';x.fill()}x.restore()}

/* ---------- small pictures for the shop and the coins ---------- */
const disc=(x,w,a,b)=>{const g=x.createLinearGradient(0,0,0,w);g.addColorStop(0,a);g.addColorStop(1,b);x.beginPath();x.arc(w/2,w/2,w/2-1.5,0,TAU);x.fillStyle=g;x.fill();x.lineWidth=2;x.strokeStyle='#fff';x.stroke();
  x.beginPath();x.ellipse(w/2,w*.27,w*.3,w*.17,0,0,TAU);x.fillStyle='rgba(255,255,255,.32)';x.fill()};
const GOODS={
  shoes(x,w){disc(x,w,'#FF9A6A','#C2433C');x.save();x.translate(w/2,w/2);x.scale(w/48,w/48);x.lineJoin='round';x.strokeStyle='#4A1F2A';x.lineWidth=1.6;
    x.beginPath();x.moveTo(-15,8);x.lineTo(-14,-7);x.lineTo(-6,-7);x.quadraticCurveTo(-2,-1,4,-1);x.quadraticCurveTo(15,0,15,8);x.closePath();x.fillStyle='#fff';x.fill();x.stroke();
    x.beginPath();x.roundRect(-16,8,32,5,2.5);x.fillStyle='#FFD34E';x.fill();x.stroke();x.beginPath();x.moveTo(-3,0);x.lineTo(1,-4);x.moveTo(1,1);x.lineTo(5,-2);x.stroke();
    x.strokeStyle='#fff';x.lineWidth=2;x.lineCap='round';x.beginPath();x.moveTo(-21,0);x.lineTo(-17,0);x.moveTo(-21,5);x.lineTo(-18,5);x.stroke();x.restore()},
  mop(x,w){disc(x,w,'#5FD3E0','#0E7F99');SN.items.icon(x,'broom',w/2,w/2+1,w*.62);star(x,w*.73,w*.3,w*.1,'#FFE85A')},
  wash(x,w){disc(x,w,'#9C82E8','#5B3FB0');x.save();x.translate(w/2,w/2);x.scale(w/48,w/48);x.beginPath();x.roundRect(-13,-15,26,30,4);x.fillStyle='#fff';x.fill();x.fillStyle='#D8D0F0';x.fillRect(-13,-9,26,1.5);
    x.beginPath();x.arc(0,3,8.5,0,TAU);x.fillStyle='#6A4FC0';x.fill();x.beginPath();x.arc(0,3,5.8,0,TAU);x.fillStyle='#6FD6F0';x.fill();x.beginPath();x.arc(-2,1,2.2,0,TAU);x.fillStyle='#fff';x.fill();
    x.fillStyle='#F2B632';x.beginPath();x.arc(7,-12,1.8,0,TAU);x.fill();x.restore()},
  coffee(x,w){disc(x,w,'#D99A5B','#8A5A3A');SN.items.icon(x,'coffee',w/2,w/2+1,w*.64)},
  vac(x,w){disc(x,w,'#FF9CCB','#B8327E');on48(x,w,(P,O)=>{x.beginPath();x.moveTo(3,2);x.bezierCurveTo(4,-16,-8,-19,-11,-6);x.lineTo(-14,9);x.strokeStyle='#4A1F3A';x.lineWidth=5.4;x.stroke();x.strokeStyle='#F2E6F0';x.lineWidth=3;x.stroke();
    P('M-20 9L-9 9L-7.6 13.4L-21 13.4z','#FFD34E');P('M-2 12Q-4 -1 7 -2Q18 -2 18 9L18 12z','#5AC8E8');O(12.5,11.6,4.4,'#3B2A53');O(12.5,11.6,1.7,'#FFFFFF');O(1.5,12.4,2.8,'#3B2A53');P('M2 5Q4 1 9 1',null,'#FFFFFF',2)})},
  hands(x,w){disc(x,w,'#FFD37A','#D9772B');on48(x,w,P=>{const glove=()=>{P('M-8 14L-8 2Q-15 -2 -14.5 -7Q-12.5 -9.6 -9.6 -6.8L-6.4 -3L-6.4 -13Q-4.6 -16 -2.4 -13L-2 -6L-1.4 -15.4Q.8 -18 3 -15.2L3 -6L4.4 -13.4Q6.8 -15.6 8.4 -12.8L7.4 -4.6L10 -8.8Q12.6 -10 13.2 -7.2Q12 1 8.4 5L8.4 14z','#FF7FA3');P('M-9.4 9.4L9.6 9.4L9.6 15.4L-9.4 15.4z','#FFFFFF')};x.save();x.rotate(-.12);glove();x.restore()});star(x,w*.76,w*.27,w*.09,'#FFE85A')},
  cook(x,w){disc(x,w,'#FF8A70','#B02A3C');on48(x,w,(P,O)=>{P('M-13 -3L13 -3L12 9Q11.4 13 7 13L-7 13Q-11.4 13 -12 9z','#EAF2F8');P('M-15 -6.6L15 -6.6L15 -2.6L-15 -2.6z','#FFFFFF');O(0,-8.6,2.3,'#3B2A53');P('M-18 1L-13 1M13 1L18 1',null,'#4A1F2A',3.4);P('M-9 1L-8.4 8',null,'#FFFFFF',2.4);for(const a of[-6,1,8])P(`M${a} -12Q${a-3} -14.6 ${a} -17Q${a+3} -19.4 ${a} -22`,null,'#FFFFFF',2)})},
  warm(x,w){disc(x,w,'#7FD8C0','#1E7F78');on48(x,w,(P,O)=>{P('M8 -3Q17 -5 16 2Q15 9 8 8',null,'#123F48',4.6);P('M8 -3Q17 -5 16 2Q15 9 8 8',null,'#FF9A5A',2.4);P('M-8 -1L-17 -7L-18 -3L-9 6z','#FF9A5A');P('M-9 -6Q0 -12 9 -6L11 9Q10.6 13 7 13L-7 13Q-10.6 13 -11 9z','#FF9A5A');P('M-6 -7.4Q0 -11 6 -7.4z','#FFFFFF');O(0,-11.4,2,'#3B2A53');P('M-6 -2L-7 7',null,'#FFE3C8',2.4)});SN.items.icon(x,'heart',w*.5,w*.55,w*.22)},
  bag(x,w){disc(x,w,'#9FDB7C','#3C8A3E');SN.items.icon(x,'bag',w/2,w/2+1,w*.7)},
  cookies(x,w){disc(x,w,'#8FD0F2','#2F6FB8');on48(x,w,(P,O)=>{O(8.4,-12.4,5.6,'#D9944A');O(6.6,-13.4,1,'#5A2E16');O(10.4,-11,1,'#5A2E16');P('M-13 -7.4Q-15 -5 -15 -1L-15 11Q-14.6 15.4 -10 15.4L8 15.4Q12.6 15.4 13 11L13 -1Q13 -5 11 -7.4z','rgba(255,255,255,.55)');for(const[a,b]of[[-9,10],[-1,11],[7,9.6],[-5,3.6],[3.4,3.4]]){O(a,b,4.6,'#E0A055');O(a-1.4,b-1.2,.8,'#5A2E16');O(a+1.5,b+.9,.8,'#5A2E16')}P('M-14.6 -11.6L6 -11.6L6 -7.4L-14.6 -7.4z','#FF7A5A');P('M-12.4 -3L-12.4 9',null,'#FFFFFF',2)})},
  cart(x,w){disc(x,w,'#F2C48A','#B06A2A');on48(x,w,(P,O)=>{P('M-19 -13L-14 -13L-10 8L13 8',null,'#4A2C1A',4.4);P('M-19 -13L-14 -13L-10 8L13 8',null,'#FFFFFF',2.2);for(const[a,b,s,c]of[[-6,-3,9,'#E6BC82'],[4,-3,9,'#D9A868'],[-1,-13,9,'#E6BC82']]){P(`M${a-s/2-.6} ${b}L${a+s/2+.6} ${b}L${a+s/2+.6} ${b+s+.6}L${a-s/2-.6} ${b+s+.6}z`,c);P(`M${a} ${b}L${a} ${b+s}M${a-s/2} ${b+s/2}L${a+s/2} ${b+s/2}`,null,'#D2453B',1.4)}O(-6,13,3.8,'#3B2A53');O(8,13,3.8,'#3B2A53');O(-6,13,1.3,'#FFFFFF');O(8,13,1.3,'#FFFFFF')})},
  lamp(x,w){disc(x,w,'#5F86B8','#1F3A66');on48(x,w,(P,O)=>{const g=x.createRadialGradient(0,2,2,0,2,20);g.addColorStop(0,'rgba(255,236,150,.95)');g.addColorStop(1,'rgba(255,210,90,0)');x.fillStyle=g;x.beginPath();x.arc(0,2,20,0,TAU);x.fill();P('M-5 -11Q0 -20 5 -11',null,'#FFFFFF',2);P('M-8 -7L-4.6 -11.6L4.6 -11.6L8 -7z','#2C6B57');P('M-7 -7L7 -7L6 9L-6 9z','#FFF3B0');P('M0 -4.6Q4.4 1.4 0 6Q-4.4 1.4 0 -4.6z','#FF9A2E','#B8560A',1.2);P('M-8 9L8 9L9 13.4L-9 13.4z','#2C6B57')});star(x,w*.77,w*.26,w*.09,'#FFE85A')},
  robot(x,w){disc(x,w,'#FFE79A','#E39A2C');x.save();x.translate(w/2,w*.66);x.scale(w/38,w/38);SN.pets.beetle(x,0,0,{a:Math.PI*.3,anim:'walk',clock:.4});x.restore()}};
/* small drawings on a disc: 48 units wide, 0,0 in the middle. P: a path, O: a dot, both edged in dark */
function on48(x,w,fn){x.save();x.translate(w/2,w/2);x.scale(w/48,w/48);x.lineJoin=x.lineCap='round';
  fn((d,c,e,lw)=>{SN.iso.path(d)(x);if(c){x.fillStyle=c;x.fill()}x.strokeStyle=e||'#3B2A53';x.lineWidth=lw||1.5;x.stroke()},(a,b,r,c)=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=c;x.fill();x.strokeStyle='#3B2A53';x.lineWidth=1.2;x.stroke()});x.restore()}
function coin(x,w){const c=w/2,g=x.createLinearGradient(0,0,0,w);g.addColorStop(0,'#FFF1A0');g.addColorStop(1,'#E9A01A');x.beginPath();x.arc(c,c,c-1,0,TAU);x.fillStyle=g;x.fill();x.lineWidth=1.5;x.strokeStyle='#A8660A';x.stroke();
  x.beginPath();x.arc(c,c,c*.6,0,TAU);x.strokeStyle='#C9820F';x.stroke();star(x,c,c+.5,c*.42,'#FFD23A')}
function chip(to,cls,text,coins){const c=el('p','chip '+cls,null,to);if(coins)art(c,'coin',(x,w)=>coin(x,w));el('span',null,text,c);return c}
function time(to,cls,label,value){const c=el('p','time '+cls,null,to);el('small',null,label,c);el('b',null,value,c)}
/* a number that runs up to its value within a second */
function count(e,n){if(SN.calm||!n){e.textContent=String(n);return}const mine=opened,t0=performance.now()+350;e.textContent='0';
  const go=now=>{if(mine!==opened)return;const u=SN.clamp((now-t0)/900,0,1);e.textContent=String(Math.round(n*SN.ease.out(u)));if(u<1)requestAnimationFrame(go)};requestAnimationFrame(go)}

/* ---------- what she has ---------- */
/* stars and levels of a save, in one house or in all */
const sum=(d,h)=>{let n=0,m=0;for(const k in d.lv)if(!h||SN.houses.of(k)===h.id){n++;m+=d.lv[k].star}return{n,m}};
/* the furthest level she may play: things of the shop wait for it */
const reached=d=>Math.min(SN.levels.order.length,Math.max(0,...Object.keys(d.lv).map(k=>+k.slice(1)))+1);
/* an apron comes with the present of a house, a hairband with so many stars; w: its row in SN.tune.wear */
const owned=(d,kind,w)=>kind==='band'?sum(d).m>=w[1]:!w[1]||!!d.seen['gift-'+w[1]];
const KINDS=['apron','band'],news=d=>KINDS.flatMap(k=>SN.tune.wear[k].filter(w=>w[1]&&owned(d,k,w)&&!d.seen['w-'+w[0]]).map(w=>w[0]));
/* Karina in other clothes, for one picture */
function dressed(wear,fn){const P=SN.people,was=P.outfit;P.outfit=wear;try{fn()}finally{P.outfit=was}}

/* ---------- the cards ---------- */
const B=SN.screens={open:null,
  hide(){clear();box.hidden=true;box.className='';B.open=null},

  /* map: null on a first visit, so that there is one thing to do. move: the code of another phone, only on a first visit.
     next: the level behind "Play". stars: so many came with the longer times. house: one that has just been opened, and that she has not seen */
  title({play,map,settings,lang,star:held,move,next,stars,house}){const d=SN.save.d,s=card('title'),top=el('div','top',null,s),h=el('h1','logo',null,top),has=sum(d);h.setAttribute('aria-label',T('ui.name'));secret(art(h,'name',lettering),held);
    const row=el('div','have',null,top);el('p','ribbon',T('h2.'+SN.house.id),row);
    if(has.n){const p=el('p','ribbon mine',null,row);art(p,'coin',(x,w,h)=>star(x,w/2,h*.54,w*.42));el('b',null,String(has.m),p);art(p,'coin',(x,w)=>coin(x,w));el('b',null,String(d.coins),p)}
    const low=el('div','low',null,s);if(stars)el('p','news',T('news.star',{n:stars}),low);else if(d.seen.end&&!d.lv.l4)el('p','news',T('news.1',{n:SN.levels.order.length-3}),low);
    else if(house)el('p','news',T('news.house',{t:T('h2.'+house)}),low);
    const b=btn(T('ui.play'),play,'btn big play',low);if(next&&has.n)el('small',null,T('ui.level',{n:next.slice(1)})+(SN.has(next+'.title')?': '+T(next+'.title'):''),b);
    const l=el('div','links',null,low);if(map)btn(T('ui.map'),map,'link',l);if(move)btn(T('ui.move.have'),move,'link',l);btn(T('ui.settings'),settings,'link',l);const g=btn(T('ui.lang'),lang,'link',l);g.lang=SN.lang==='ru'?'en':'ru';show()},

  /* ids: keys of the words, one card each */
  story(ids,done){let i=0;const go=()=>{if(i>=ids.length)return done();const id=ids[i++],s=card('story');
      btn(T('ui.skip'),done,'skip',box);art(s,'scene',ofLevel(id[0]==='s'?+id.slice(1):0,scene(id)||plan('l'+id.slice(1))));el('p','words',T(id),s);
      const f=el('div','foot',null,s);if(ids.length>1){const d=el('div','dots',null,f);for(let j=0;j<ids.length;j++)el('i',j===i-1?'on':'',null,d)}
      btn(T('ui.next'),go,'btn big',f);show()};go()},

  /* wait: a promise: the world behind the card is still being painted */
  level(id,go,wait){const l=SN.levels[id],was=SN.save.d.lv[id],s=card('level');head(s,T(id+'.title'));art(s,'scene',plan(id));
    const b=el('div','body',null,s);el('p','pill',T('ui.level',{n:l.n}),b);el('p','words',T(id+'.sub'),b);el('p','goal',T('l.star',{t:mmss(l.perfect)}),b);
    if(was){const c=el('p','chip',null,b);art(c,'coin',(x,w,h)=>star(x,w/2,h*.54,w*.42,null,!was.star));el('span',null,T('res.best',{t:mmss(was.t)}),c)}
    const f=el('div','foot',null,s),play=btn(T('ui.play'),go,'btn big',f);if(wait){play.disabled=true;wait.then(()=>{play.disabled=false;focus()})}show()},

  /* r: the result, r.best: the best time of this level, r.first: the star is a new one */
  result(r,{next,again,shop}){const s=card('result',r.star?'won':''),d=Math.abs(Math.floor(r.clock+1e-6)-r.perfect);head(s,T('res.win'));
    const stage=el('div','stage',null,s);el('i','rays',null,stage);
    art(stage,'hero',(x,w,h)=>{big(x,w,h,'dasha',{u:.5,v:.96,size:.92,anim:'cheer',face:'beaming'})});
    art(stage,'star '+(r.star?'fly':'empty'),(x,w,h)=>star(x,w/2,h*.53,Math.min(w,h)*.44,null,!r.star));
    const b=el('div','body',null,s);
    el('p','verdict',r.star?T('res.star'):d>30?T('res.far',{t:mmss(r.perfect)}):T('res.near',{n:d}),b);if(r.star&&d)el('p','small',T('res.fast',{n:d}),b);
    const t=el('div','times',null,b);time(t,'mint',T('hud.time'),mmss(r.clock));time(t,'gold',T('hud.perfect'),mmss(r.perfect));
    const sc=el('p','score',null,b);el('small',null,T('hud.score'),sc);count(el('b',null,null,sc),r.score);
    el('p','small',T('res.bonus',{n:r.bonus}),b);
    const c=el('div','chips',null,b);chip(c,'money',T('res.coins',{n:r.coins}),true);if(r.best!=null)chip(c,'',T('res.best',{t:mmss(r.best)}));
    if(r.first&&SN.tune.wear.band.some(w=>w[1]===sum(SN.save.d).m))chip(c,'new',T('wear.new'));
    const f=el('div','foot',null,s);btn(T('ui.next'),next,'btn big',f);const p=el('div','pair',null,f);btn(T('ui.again'),again,'btn',p);btn(T('ui.shop'),shop,'btn',p);
    show();if(r.star&&!SN.calm)later(()=>SN.audio.fx('star'),600)},

  over({again,easy}){const s=card('over');head(s,T('over.title'));art(s,'scene',scene('over'));const b=el('div','body',null,s);el('p','words',T('over.1'),b);el('p','small',T('over.2'),b);
    const f=el('div','foot',null,s);btn(T('ui.again'),again,'btn big',f);btn(T('ui.easy'),easy,'btn',f);show()},

  /* two pages: the things (page 'shop') and what she wears ('look') */
  shop(back,page){const d=SN.save.d,s=card('shop','wide tall'),look=page==='look';head(s,T('ui.shop'));const tabs=el('div','tabs',null,s);
    for(const p of['shop','look']){const t=btn(T('ui.'+p),()=>B.shop(back,p),'tab',tabs);t.setAttribute('aria-pressed',String(p===(look?'look':'shop')));if(p==='look'&&!look&&news(d).length)el('i','dot',null,t)}
    const b=el('div','body'+(look?' look':''),null,s);if(look)outfit(b,d);else goods(b,d,()=>B.shop(back));
    btn(T('ui.next'),back,'btn big',el('div','foot',null,s));show()},

  /* full: from the title, not in the middle of a level */
  settings(back,full){const d=SN.save.d,s=card('settings','wide');head(s,T('ui.settings'));const b=el('div','body',null,s);
    const turn=(k,a,c)=>()=>{d[k]=d[k]===a?c:a;SN.save.write();SN.audio.set({music:d.music,fx:d.fx});SN.emit('setting',{k});const was=keys;B.settings(back,full);if(was){const e=box.querySelector('[data-k="'+k+'"]');if(e)e.focus()}};
    const row=(k,label,value,lit,a,c,note)=>{const r=btn(null,turn(k,a,c),'btn set'+(note?' tall':''),b);r.dataset.k=k;r.setAttribute('aria-pressed',String(!!lit));
      const w=el('span','what',null,r);el('b',null,label,w);if(note)el('small',null,note,w);el('i',k==='glow'?'sw '+d.glow:'sw '+(lit?'on':'off'),value,r)};
    const yn=v=>v?T('ui.on'):T('ui.off');
    row('music',T('ui.music'),yn(d.music),d.music,1,0);row('fx',T('ui.sounds'),yn(d.fx),d.fx,1,0);
    row('easy',T('ui.easy'),yn(d.easy),d.easy,1,0,T('ui.easy.note'));row('glow',T('ui.glow'),T('ui.glow.'+d.glow),true,'red','blue');
    if(full)btn(T('ui.move'),()=>B.move({back:()=>B.settings(back,full),home:SN.flow.title}),'btn way',b);
    const f=el('div','foot',null,s);btn(T('ui.back'),back,'btn big',f);if(full)el('a','old',T('ui.old'),f).href='../';show()},

  /* The game as a code. first: with the field for a code open. home: where one lands after the change.
     A code is read as soon as it lies in the field; what is in it and what would make room for it is said before anything happens */
  move({back,first,home}){const s=card('move','wide'),d=SN.save.d;head(s,T('ui.move'));const b=el('div','body',null,s),f=el('div','foot',null,s),here=sum(d);
    if(!first){el('p','small',T('move.1'),b);const code=el('p','code',SN.code.make(d),b);code.lang='en';
      const c=btn(T('ui.copy'),()=>copy(code,()=>{c.classList.add('ok');c.firstChild.textContent=T('ui.copied');later(()=>{c.classList.remove('ok');c.firstChild.textContent=T('ui.copy')},2500)}),'btn copy',b);
      btn(T('ui.move.have'),()=>B.move({back:()=>B.move({back,home}),first:true,home}),'btn',b);
      if(SN.save.kept())btn(T('ui.undo'),()=>{SN.save.undo();SN.emit('setting',{k:'game'});home()},'btn',b);btn(T('ui.back'),back,'btn big',f);return show()}
    el('p','small',T('move.2'),b);const row=el('div','into',null,b),i=el('textarea','code',null,row),say=el('p','small say',null,b);i.rows=3;i.autocomplete='off';i.spellcheck=false;for(const[k,v]of[['autocapitalize','off'],['autocorrect','off'],['enterkeyhint','done'],['aria-label',T('move.2')]])i.setAttribute(k,v);say.setAttribute('role','status');
    let got=null;const go=btn(T('ui.bring'),()=>{if(!got)return;i.blur();if(!SN.save.bring(got)){say.textContent=T('move.bad');return}SN.emit('setting',{k:'game'});done()},'btn big',f);
    const read=()=>{const r=SN.code.read(i.value);say.textContent='';say.className='small say';got=null;go.disabled=true;
      if(r.why){if(r.why!=='empty'){say.classList.add('bad');say.textContent=T('move.'+r.why)}return}
      const there=sum(r.d);if(SN.code.make(r.d)===SN.code.make(Object.assign({},d,{lang:r.d.lang,music:r.d.music,fx:r.d.fx,glow:r.d.glow}))){say.textContent=T('move.same');return}
      got=r.d;go.disabled=false;el('b',null,T('move.there',{n:there.n,m:there.m}),say);if(here.n||d.coins)el('span',null,T('move.now',{n:here.n,m:here.m}),say)};
    i.addEventListener('input',read);
    if(navigator.clipboard&&navigator.clipboard.readText)btn(T('ui.paste'),()=>{navigator.clipboard.readText().then(t=>{i.value=t.trim().slice(0,3000);if(i.value)read();else empty()},()=>i.focus())},'btn',row);
    const empty=()=>{say.className='small say bad';say.textContent=T('move.empty')};
    function done(){const s=card('move');head(s,T('ui.move'));art(s,'scene',(x,w,h)=>{view(x,w,h,{at:[24,10],k:.9,fit:1});veil(x,w,h);big(x,w,h,'dasha',{u:.36,size:.92,anim:'wave',face:'beaming'});trunk(x,w*.72,h*.95,Math.min(h*.7,w*.48))});
      const b=el('div','body',null,s),n=sum(SN.save.d),f=el('div','foot',null,s);el('p','words',T('move.done'),b);el('p','small',T('move.there',{n:n.n,m:n.m}),b);
      btn(T('ui.play'),home,'btn big',f);if(SN.save.kept()&&(here.n||d.coins))btn(T('ui.undo'),()=>{SN.save.undo();SN.emit('setting',{k:'game'});home()},'btn',f);show()}
    read();btn(T('ui.back'),back,'btn',f);show()},

  pause({resume,restart,home}){const s=card('pause');head(s,T('ui.menu'));art(s,'face',(x,w,h,d)=>{const n=Math.round(Math.min(w,h)*d*.9),c=SN.people.picture('dasha','smile',n,n),r=c.width/d,cx=w/2,cy=h/2;
      x.beginPath();x.arc(cx,cy,r/2,0,TAU);x.fillStyle='#DFF6FA';x.fill();x.save();x.clip();x.drawImage(c,cx-r/2,cy-r/2+r*.04,r,r);x.restore();x.beginPath();x.arc(cx,cy,r/2,0,TAU);x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.beginPath();x.arc(cx,cy,r/2+2.5,0,TAU);x.lineWidth=2;x.strokeStyle='#1798B2';x.stroke()});
    const f=el('div','foot',null,s);btn(T('ui.resume'),resume,'btn big',f);btn(T('ui.restart'),restart,'btn',f);
    const p=el('div','pair',null,f);btn(T('ui.settings'),()=>B.settings(()=>B.pause({resume,restart,home})),'btn',p);btn(T('ui.home'),home,'btn',p);show()},

  /* the line that will stand at the very end */
  write({text},done){const s=card('ded','write');B.open='write';art(s,'scene',scene('ded'));const b=el('div','body',null,s);el('h2',null,T('ded.head'),b);
    const f=el('form',null,null,b),i=el('input','hand line',null,f);i.type='text';i.maxLength=60;i.value=text||'';i.autocomplete='off';i.spellcheck=false;i.setAttribute('enterkeyhint','done');i.setAttribute('aria-label',T('ded.note'));
    let over=false;const go=()=>{if(over)return;over=true;const v=i.value;i.blur();scrollTo(0,0);done(v)};f.addEventListener('submit',e=>{e.preventDefault();go()});el('p','small',T('ded.note'),b);
    btn(T('ui.done'),go,'btn big',el('div','foot',null,s));show();i.focus()},

  /* text: up to 60 characters of somebody's own words, or ''. It goes in as text */
  dedication(text,done){const s=card('ded');art(s,'scene',scene('ded'));const b=el('div','body',null,s);
    if(text){el('h2',null,T('ded.head'),b);el('p','hand',text,b)}el('p','thanks',T('ded.foot'),b);
    const f=el('div','foot wait',null,s);btn(T('ui.next'),done,'btn big',f);show();
    later(()=>{f.classList.remove('wait');focus()},2000)}
};

/* ---------- the two pages of the shop ---------- */
/* one row for each thing with a step that may be bought now; what has none left lies together below */
function goods(b,d,again){chip(b,'money',T('shop.coins',{n:d.coins}),true);const l=el('div','goods',null,b),all=[],far=reached(d);
  for(const k in SN.tune.shop){const rows=SN.tune.shop[k],n=d.up[k]||0,step=rows[n];if(!step||step[1]>far){if(n)all.push(k);continue}
    const r=el('div','item',null,l),price=step[0];art(r,'good',GOODS[k]);const w=el('div','what',null,r);el('b',null,T('shop.'+k),w);
    if(rows.length>1){const p=el('span','steps',null,w);p.setAttribute('aria-label',T('ui.step',{n:n+1}));for(let i=0;i<rows.length;i++)el('i',i<n?'on':'',null,p)}
    el('span',null,T('shop.'+k+(n?'.'+(n+1):'.line')),w);if(d.coins<price)el('em',null,T('shop.few',{n:price-d.coins}),w);
    const buy=btn(null,()=>{if((d.up[k]||0)!==n||d.coins<price)return;d.coins-=price;d.up[k]=n+1;SN.save.write();SN.audio.fx('buy');SN.emit('buy',{k});again()},'btn price',r);
    art(buy,'coin',(x,w)=>coin(x,w));el('span',null,String(price),buy);buy.setAttribute('aria-label',T('shop.'+k)+': '+price);buy.disabled=d.coins<price}
  if(all.length){const h=el('div','bought',null,b);el('b',null,T('shop.have'),h);for(const k of all){const c=art(h,'good',GOODS[k]);c.removeAttribute('aria-hidden');c.setAttribute('role','img');c.setAttribute('aria-label',T('shop.'+k))}}}
/* She turns this way and that in front of the glass, never so far that her face is lost. A tap puts on what is hers at once; what is not hers yet can be tried on, and the line says how to get it */
function outfit(b,d){for(const k of news(d))d.seen['w-'+k]=1;const on=Object.assign({},d.wear);let t0=performance.now(),last=0;
  const c=art(b,'mirror',(x,w,h)=>{x.fillStyle=SN.iso.grad(x,[0,0],[0,h],[0,'#FFF4DC'],[1,'#FFD9B8']);x.fillRect(0,0,w,h);x.save();x.translate(w/2,h*.93);for(let i=0;i<18;i++){x.rotate(TAU/18);x.beginPath();x.moveTo(0,0);x.lineTo(-w*.12,-w);x.lineTo(w*.12,-w);x.fillStyle=i%2?'rgba(255,255,255,0)':'rgba(255,255,255,.34)';x.fill()}x.restore();
      for(const[y,r,c]of[[.955,.4,'#C98A4A'],[.93,.4,'#FFF3DA'],[.925,.33,'#F2B9C4']]){x.beginPath();x.ellipse(w/2,h*y,h*r,h*r*.17,0,0,TAU);x.fillStyle=c;x.fill()}
      const u=(performance.now()-t0)/1000;dressed(on,()=>big(x,w,h,'dasha',{u:.5,v:.925,size:.9,clock:u,a:Math.PI/4+(SN.calm?0:Math.sin(u*.9)*.72)}))}),
    r=el('div','side',null,b),say=el('p','fit',null,r);
  const lists=KINDS.map(kind=>{const l=el('div','racks',null,r);for(const w of SN.tune.wear[kind]){const[id]=w,own=owned(d,kind,w),name=T((kind==='band'?'band.':'wear.')+id),e=btn(null,()=>{on[kind]=id;/* she faces us first */t0=performance.now();if(own&&d.wear[kind]!==id){d.wear[kind]=id;SN.save.write();SN.emit('setting',{k:'wear'})}tell(name,own,kind,w);mark();paint(shot)},'hang'+(own?'':' not'),l);
      e.dataset.id=id;e.setAttribute('aria-label',own?T('ui.wear')+': '+name:name);art(e,'swatch',(x,W,H)=>{if(kind==='band')dressed({apron:'white',band:id},()=>face(x,'dasha','smile',W/2,H*.78,W*1.36));else dressed({apron:id,band:'sky'},()=>big(x,W,H,'dasha',{u:.52,v:1.42,size:2.05,a:Math.PI/4}))})}return l});
  const mark=()=>lists.forEach((l,i)=>{for(const e of l.children)e.setAttribute('aria-pressed',String(e.dataset.id===on[KINDS[i]]))});
  const tell=(name,own,kind,w)=>{say.textContent='';el('b',null,name,say);el('span',own?'yes':'',own?T('ui.worn'):kind==='band'?T('band.need',{n:w[1]}):T('wear.need',{n:SN.houses.list.find(h=>h.id===w[1]).n}),say)};
  const shot=arts.find(a=>a.c===c);tell(T('wear.'+d.wear.apron),true);mark();SN.save.write();
  const turn=now=>{if(!c.isConnected)return;if(now-last>40){last=now;paint(shot)}requestAnimationFrame(turn)};if(!SN.calm)requestAnimationFrame(turn)}
/* into the clipboard: the new way, else by a field that is there for a moment */
function copy(e,ok){const old=()=>{const r=document.createRange(),s=getSelection();r.selectNodeContents(e);s.removeAllRanges();s.addRange(r);try{if(document.execCommand('copy'))ok()}catch(_){}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(e.textContent).then(ok,old);else old()}

/* for js/ui/map.js and the scenes of the houses */
B.kit={el,card,btn,head,art,show,again:()=>{if(!box.hidden)again()},chip,star,glint,big,sum,trunk,view,veil,sock,face,dusk};
})(globalThis.SN=globalThis.SN||{});
