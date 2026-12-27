/* All cards. DESIGN 10 to 12. One card at a time, one card in place of the other in the same frame.
   The pictures are painted by the game's own drawing: a corner of the villa through SN.render.frame on a little canvas of its own,
   and on top of it people, much larger than in play, through SN.people.draw.
   The dedication is put on the page as text, never as HTML, and is not kept here. */
(function(SN){'use strict';
const box=document.getElementById('screen'),T=SN.t,TAU=Math.PI*2;
const el=(tag,cls,text,to)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(to)to.append(e);return e};
const mmss=s=>{s=Math.max(0,Math.floor(s+1e-6));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const dpr=()=>Math.min(window.devicePixelRatio||1,3);

/* ---------- the card ---------- */
let opened=0,keys=false,arts=[],timers=[];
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

/* ---------- a corner of the villa ----------
   o: at [gx,gy] in the middle, k css px per unit, dirty [ids], items [[k,gx,gy]], ppl [[who,gx,gy,a,anim,seat]], sit: the nanny on a seat */
function house(o){const f={};for(const p of SN.house.f)f[p.id]={id:p.id,dirty:0,by:null,state:null,t:0,sec:0,next:0,ask:null};
  for(const id of o.dirty||[])if(f[id])f[id].dirty=1;
  const man=(who,x,y,a,anim,seat)=>({who,x:seat?seat.x:x+.5,y:seat?seat.y:y+.5,a,anim,ph:1,mv:0,path:[],seat:seat||null,dust:null,hold:null,job:null,fight:0,good:0});
  return{id:'card',lv:SN.levels.l1,t:0,clock:0,phase:'won',q:[],f,n:o.sit?man('dasha',0,0,Math.PI/2,'sit',o.sit):man('dasha',-40,-40,0,'idle'),
    items:(o.items||[]).map((i,n)=>({id:'c'+n,k:i[0],x:i[1]+.5,y:i[2]+.5,v:n%4,born:0})),ppl:(o.ppl||[]).map(p=>man(...p)),
    baby:{need:null,mood:o.mood||'sleep'},leak:0,fight:null,order:1,left:0,score:0,made:0,chain:{group:null,n:0},stats:{}}}
/* the game's own frame, on another canvas: the camera is lent for one picture and given back */
function view(x,w,h,o){const R=SN.render,V=SN.cam,old=Object.assign({},V),bare=R.bare,was=R.S,mark=R.mark,d=x.canvas.width/w;
  const k=Math.max(o.k*(o.fit?Math.min(w/320,1.6):1),w/1400,h/900),hw=w/2/k,hh=h/2/k,[gx,gy]=o.at,
    X=SN.clamp((gx-gy)*24,-636+hw,816-hw),Y=SN.clamp((gx+gy)*12-(o.z||30),-226+hh,696-hh);
  Object.assign(V,{vw:w,ch:h,vh:h,play:h,top:0,left:0,right:0,dpr:d,k,x:X,y:Y,ox:w/2,oy:h/2,K:k*d,OX:Math.round((w/2-X*k)*d),OY:Math.round((h/2-Y*k)*d)});
  x.save();if(SN.fx)SN.fx.clear();       // no words left over from the level on a picture
  try{R.bare=true;R.mark=null;R.frame(x,house(o),0)}finally{Object.assign(V,old);R.bare=bare;R.S=was;R.mark=mark;x.restore();x.setTransform(d,0,0,d,0,0)}}
/* somebody large in front: feet at u (part of the width), height part of the picture */
function big(x,w,h,who,o){const s=h*(o.size||.86)/(SN.people.H[who]+6),px=w*o.u,py=h*(o.v||.97);
  x.save();x.translate(px,py);x.scale(s,s);x.beginPath();x.ellipse(0,0,17,6,0,0,TAU);x.fillStyle='rgba(60,35,50,.25)';x.fill();
  SN.people.draw(x,who,0,0,{a:o.a==null?Math.PI/4:o.a,anim:o.anim||'idle',ph:o.ph||1,p:.5,clock:o.clock||0,face:o.face||'smile',hold:o.hold||null,tool:o.tool||null,z:0});x.restore()}
/* a soft light from above so that the large people stand out from the small house */
const veil=(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.45,h*.2,w/2,h*.55,w*.75);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)};

const LIVING=['sofa','arm','ctable','tv'];
const MESS=[['rubbish',13,6],['rubbish',17,7],['clothes',15,8],['toy',18,7],['puddle',12,7],['rubbish',20,5],['clothes',21,3]];
const SCENES={
  'open.1'(x,w,h){view(x,w,h,{at:[9,3],k:h/520,z:0});},
  'open.2'(x,w,h){view(x,w,h,{at:[16,4],k:.78,fit:1,dirty:LIVING,items:MESS});veil(x,w,h);
    big(x,w,h,'mark',{u:.3,face:'worried',anim:'talk',a:Math.PI*.2});big(x,w,h,'lina',{u:.72,face:'sad',anim:'sorry',a:Math.PI*.32})},
  'open.3'(x,w,h){view(x,w,h,{at:[5,4],k:.8,fit:1,items:[['rubbish',4,7],['puddle',6,6],['rubbish',8,3]]});veil(x,w,h);
    big(x,w,h,'dasha',{u:.5,size:.93,anim:'wave',ph:1})},
  'mid2.1'(x,w,h){view(x,w,h,{at:[13,11],k:.8,fit:1,items:[['clothes',12,11],['clothes',14,10],['clothes',9,11],['clothes',16,12],['clothes',11,9],['clothes',15,11]]});veil(x,w,h);
    big(x,w,h,'theo',{u:.5,size:.8,anim:'wave',face:'cheeky'})},
  'mid3.1'(x,w,h){view(x,w,h,{at:[6,4],k:.82,fit:1,items:[['toy',4,7],['toy',8,6]]});veil(x,w,h);
    big(x,w,h,'sonya',{u:.5,size:.8,anim:'cheer',face:'cheeky'})},
  'end.1'(x,w,h){view(x,w,h,{at:[13.5,18],k:1,fit:1,mood:'sleep'});},
  'end.2'(x,w,h){const s=SN.house.byId.sofa.seats[0];view(x,w,h,{at:[15.6,2],k:1.45,fit:1,sit:{x:s.x,y:s.y,z:s.z},z:40})},
  level:{l1:(x,w,h)=>{view(x,w,h,{at:[14,4.5],k:.7,fit:1,dirty:LIVING,items:MESS});big(x,w,h,'dasha',{u:.17,size:.86,anim:'idle'})},
    l2:(x,w,h)=>{view(x,w,h,{at:[13,13],k:.62,fit:1,dirty:['bed1','bed2','toys'],items:[['clothes',12,11],['clothes',14,12],['clothes',10,10],['clothes',17,11],['clothes',8,11]]});big(x,w,h,'theo',{u:.17,size:.7,anim:'wave',face:'cheeky'})},
    l3:(x,w,h)=>{view(x,w,h,{at:[8,5],k:.62,fit:1,dirty:['bed1','tv'],items:[['rubbish',9,2],['rubbish',9,7],['puddle',4,7],['toy',7,8]],ppl:[['mark',8,3,1,'idle'],['lina',10,6,2,'talk'],['theo',3,7,0,'idle']]});big(x,w,h,'sonya',{u:.16,size:.7,anim:'cheer',face:'cheeky'})}},
  over(x,w,h){view(x,w,h,{at:[17,3],k:.85,fit:1,dirty:LIVING,items:MESS});veil(x,w,h);big(x,w,h,'dasha',{u:.5,size:.9,anim:'sorry',face:'sad'})},
  /* warm evening: Dasha on the sofa in the living room, the sea in the window */
  ded(x,w,h){const s=SN.house.byId.sofa.seats[0];view(x,w,h,{at:[15.3,1.3],k:1.45,fit:1,sit:{x:s.x,y:s.y,z:s.z},z:46});
    x.save();x.globalCompositeOperation='multiply';const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#FFB08A');g.addColorStop(.55,'#FFD0A0');g.addColorStop(1,'#C9A0C8');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.globalCompositeOperation='screen';const r=x.createRadialGradient(w*.72,h*.2,4,w*.72,h*.2,w*.5);r.addColorStop(0,'rgba(255,190,90,.55)');r.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=r;x.fillRect(0,0,w,h);x.restore()}
};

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
  coffee(x,w){disc(x,w,'#D99A5B','#8A5A3A');SN.items.icon(x,'coffee',w/2,w/2+1,w*.64)}};
function coin(x,w){const c=w/2,g=x.createLinearGradient(0,0,0,w);g.addColorStop(0,'#FFF1A0');g.addColorStop(1,'#E9A01A');x.beginPath();x.arc(c,c,c-1,0,TAU);x.fillStyle=g;x.fill();x.lineWidth=1.5;x.strokeStyle='#A8660A';x.stroke();
  x.beginPath();x.arc(c,c,c*.6,0,TAU);x.strokeStyle='#C9820F';x.stroke();star(x,c,c+.5,c*.42,'#FFD23A')}
function chip(to,cls,text,coins){const c=el('p','chip '+cls,null,to);if(coins)art(c,'coin',(x,w)=>coin(x,w));el('span',null,text,c);return c}
function time(to,cls,label,value){const c=el('p','time '+cls,null,to);el('small',null,label,c);el('b',null,value,c)}
/* a number that runs up to its value within a second */
function count(e,n){if(SN.calm||!n){e.textContent=String(n);return}const mine=opened,t0=performance.now()+350;e.textContent='0';
  const go=now=>{if(mine!==opened)return;const u=SN.clamp((now-t0)/900,0,1);e.textContent=String(Math.round(n*SN.ease.out(u)));if(u<1)requestAnimationFrame(go)};requestAnimationFrame(go)}

/* ---------- the cards ---------- */
const WHO={l1:'mark',l2:'theo',l3:'sonya'};
const B=SN.screens={open:null,
  hide(){clear();box.hidden=true;box.className='';B.open=null},

  /* levels: null on a first visit, so that there is one thing to do */
  title({play,levels,settings,lang,star}){const s=card('title'),top=el('div','top',null,s),h=el('h1','logo',null,top);h.setAttribute('aria-label',T('ui.name'));secret(art(h,'name',lettering),star);
    el('p','ribbon',T('ui.villa'),top);
    const low=el('div','low',null,s);btn(T('ui.play'),play,'btn big play',low);
    const l=el('div','links',null,low);if(levels)btn(T('ui.levels'),levels,'link',l);btn(T('ui.settings'),settings,'link',l);const g=btn(T('ui.lang'),lang,'link',l);g.lang=SN.lang==='ru'?'en':'ru';show()},

  /* ids: keys of the words, one card each */
  story(ids,done){let i=0;const go=()=>{if(i>=ids.length)return done();const id=ids[i++],s=card('story');
      btn(T('ui.skip'),done,'skip',box);art(s,'scene',SCENES[id]||SCENES['open.1']);el('p','words',T(id),s);
      const f=el('div','foot',null,s);if(ids.length>1){const d=el('div','dots',null,f);for(let j=0;j<ids.length;j++)el('i',j===i-1?'on':'',null,d)}
      btn(T('ui.next'),go,'btn big',f);show()};go()},

  level(id,go){const l=SN.levels[id],s=card('level');head(s,T(id+'.title'));art(s,'scene',SCENES.level[id]);
    const b=el('div','body',null,s);el('p','pill',T('ui.level',{n:l.n}),b);el('p','words',T(id+'.sub'),b);el('p','goal',T('l.star',{t:mmss(l.perfect)}),b);
    const f=el('div','foot',null,s);btn(T('ui.play'),go,'btn big',f);show()},

  /* r: the result, and r.best: the best time of this level */
  result(r,{next,again,shop}){const s=card('result',r.star?'won':''),d=Math.ceil(Math.abs(r.clock-r.perfect));head(s,T('res.win'));
    const stage=el('div','stage',null,s);el('i','rays',null,stage);
    art(stage,'hero',(x,w,h)=>{big(x,w,h,'dasha',{u:.5,v:.96,size:.92,anim:'cheer',face:'beaming'})});
    art(stage,'star '+(r.star?'fly':'empty'),(x,w,h)=>star(x,w/2,h*.53,Math.min(w,h)*.44,null,!r.star));
    const b=el('div','body',null,s);
    el('p','verdict',r.star?T('res.star'):d>30?T('res.far',{t:mmss(r.perfect)}):T('res.near',{n:d}),b);if(r.star&&d)el('p','small',T('res.fast',{n:d}),b);
    const t=el('div','times',null,b);time(t,'mint',T('hud.time'),mmss(r.clock));time(t,'gold',T('hud.perfect'),mmss(r.perfect));
    const sc=el('p','score',null,b);el('small',null,T('hud.score'),sc);count(el('b',null,null,sc),r.score);
    el('p','small',T('res.bonus',{n:r.bonus}),b);
    const c=el('div','chips',null,b);chip(c,'money',T('res.coins',{n:r.coins}),true);if(r.best!=null)chip(c,'',T('res.best',{t:mmss(r.best)}));
    const f=el('div','foot',null,s);btn(T('ui.next'),next,'btn big',f);const p=el('div','pair',null,f);btn(T('ui.again'),again,'btn',p);btn(T('ui.shop'),shop,'btn',p);
    show();if(r.star&&!SN.calm)timers.push(setTimeout(()=>SN.audio.fx('star'),600))},

  over({again,easy}){const s=card('over');head(s,T('over.title'));art(s,'scene',SCENES.over);const b=el('div','body',null,s);el('p','words',T('over.1'),b);el('p','small',T('over.2'),b);
    const f=el('div','foot',null,s);btn(T('ui.again'),again,'btn big',f);btn(T('ui.easy'),easy,'btn',f);show()},

  shop(back){const d=SN.save.d,s=card('shop','wide');head(s,T('ui.shop'));const b=el('div','body',null,s);chip(b,'money',T('shop.coins',{n:d.coins}),true);const l=el('div','goods',null,b);
    for(const k of Object.keys(SN.tune.shop)){const price=SN.tune.shop[k],have=!!d.up[k],r=el('div','item'+(have?' have':''),null,l);art(r,'good',(x,w)=>(GOODS[k]||GOODS.coffee)(x,w));
      const w=el('div','what',null,r);el('b',null,T('shop.'+k),w);el('span',null,T('shop.'+k+'.line'),w);
      if(!have&&d.coins<price)el('em',null,T('shop.few',{n:price-d.coins}),w);
      const buy=btn(have?T('shop.have'):null,()=>{if(d.up[k]||d.coins<price)return;d.coins-=price;d.up[k]=1;SN.save.write();SN.audio.fx('buy');SN.emit('buy',{k});B.shop(back)},'btn price',r);
      if(!have){art(buy,'coin',(x,w)=>coin(x,w));el('span',null,String(price),buy);buy.setAttribute('aria-label',T('shop.'+k)+': '+price)}
      buy.disabled=have||d.coins<price}
    const f=el('div','foot',null,s);btn(T('ui.next'),back,'btn big',f);show()},

  /* open: how many levels may be played; more: {text,go} the dedication again */
  levels(back,go,more){const d=SN.save.d,s=card('levels');head(s,T('ui.levels'));const b=el('div','body',null,s);let open=true;
    SN.levels.order.forEach((id,i)=>{const l=d.lv[id],may=open||!!l;open=!!l;const r=btn(null,()=>go(id),'btn lvl',b);r.disabled=!may;
      el('i','no',String(i+1),r);const w=el('span','what',null,r);el('small',null,T('ui.level',{n:i+1}),w);el('b',null,T(id+'.title'),w);
      if(l&&l.n)el('em',null,T('res.best',{t:mmss(l.t)}),w);if(l)art(r,'mini',(x,w,h)=>star(x,w/2,h*.54,w*.42,null,!l.star))});
    if(more)btn(more.text,more.go,'btn again',b);
    const f=el('div','foot',null,s);btn(T('ui.back'),back,'btn big',f);show()},

  settings(back,old){const d=SN.save.d,s=card('settings','wide');head(s,T('ui.settings'));const b=el('div','body',null,s);
    const turn=(k,a,c)=>()=>{d[k]=d[k]===a?c:a;SN.save.write();SN.audio.set({music:d.music,fx:d.fx});SN.emit('setting',{k});const was=keys;B.settings(back,old);if(was){const e=box.querySelector('[data-k="'+k+'"]');if(e)e.focus()}};
    const row=(k,label,value,lit,a,c,note)=>{const r=btn(null,turn(k,a,c),'btn set'+(note?' tall':''),b);r.dataset.k=k;r.setAttribute('aria-pressed',String(!!lit));
      const w=el('span','what',null,r);el('b',null,label,w);if(note)el('small',null,note,w);el('i',k==='glow'?'sw '+d.glow:'sw '+(lit?'on':'off'),value,r)};
    const yn=v=>v?T('ui.on'):T('ui.off');
    row('music',T('ui.music'),yn(d.music),d.music,1,0);row('fx',T('ui.sounds'),yn(d.fx),d.fx,1,0);
    row('easy',T('ui.easy'),yn(d.easy),d.easy,1,0,T('ui.easy.note'));row('glow',T('ui.glow'),T('ui.glow.'+d.glow),true,'red','blue');
    const f=el('div','foot',null,s);btn(T('ui.back'),back,'btn big',f);if(old)el('a','old',T('ui.old'),f).href='../';show()},

  pause({resume,restart,home}){const s=card('pause');head(s,T('ui.menu'));art(s,'face',(x,w,h,d)=>{const c=document.createElement('canvas');c.width=c.height=Math.round(Math.min(w,h)*d*.9);SN.people.portrait(c,'dasha','smile');const r=c.width/d,cx=w/2,cy=h/2;
      x.beginPath();x.arc(cx,cy,r/2,0,TAU);x.fillStyle='#DFF6FA';x.fill();x.save();x.clip();x.drawImage(c,cx-r/2,cy-r/2+r*.04,r,r);x.restore();x.beginPath();x.arc(cx,cy,r/2,0,TAU);x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.beginPath();x.arc(cx,cy,r/2+2.5,0,TAU);x.lineWidth=2;x.strokeStyle='#1798B2';x.stroke()});
    const f=el('div','foot',null,s);btn(T('ui.resume'),resume,'btn big',f);btn(T('ui.restart'),restart,'btn',f);
    const p=el('div','pair',null,f);btn(T('ui.settings'),()=>B.settings(()=>B.pause({resume,restart,home})),'btn',p);btn(T('ui.home'),home,'btn',p);show()},

  /* the line that will stand on the last card. earlier: what stands there now without it, only shown in grey */
  write({text,earlier},done){const s=card('ded','write');B.open='write';art(s,'scene',SCENES.ded);const b=el('div','body',null,s);el('h2',null,T('ded.head'),b);
    const f=el('form',null,null,b),i=el('input','hand line',null,f);i.type='text';i.maxLength=60;i.value=text||'';i.placeholder=earlier||'';i.autocomplete='off';i.spellcheck=false;i.setAttribute('enterkeyhint','done');i.setAttribute('aria-label',T('ded.note'));
    let over=false;const go=()=>{if(over)return;over=true;const v=i.value;i.blur();scrollTo(0,0);done(v)};f.addEventListener('submit',e=>{e.preventDefault();go()});el('p','small',T('ded.note'),b);
    btn(T('ui.done'),go,'btn big',el('div','foot',null,s));show();i.focus()},

  /* text: up to 60 characters of somebody's own words, or ''. It goes in as text */
  dedication(text,done){const s=card('ded');art(s,'scene',SCENES.ded);const b=el('div','body',null,s);
    if(text){el('h2',null,T('ded.head'),b);el('p','hand',text,b)}el('p','thanks',T('ded.foot'),b);
    const f=el('div','foot wait',null,s);btn(T('ui.next'),done,'btn big',f);show();
    timers.push(setTimeout(()=>{f.classList.remove('wait');focus()},2000))}
};
})(globalThis.SN=globalThis.SN||{});
