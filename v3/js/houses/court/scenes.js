/* "Pomegranate Court": the pictures of its stories, by the name of their words, two that take the place of the villa's (time out, the line for the
   end), and below them the finale of the forty levels. DESIGN 12. Brushes: SN.screens.kit. */
(function(SN){'use strict';
const B=SN.screens,{view,veil,big,glint,trunk,sock,dusk,el,card,btn}=B.kit,TAU=Math.PI*2,A=Math.PI,K=SN.kit,P=SN.people,{lerp,clamp,ease}=SN,sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max;
const heaps=(k,l)=>l.map(p=>[k,...p]),por=(x,k,X,Y,s)=>{const t=x.getTransform(),n=Math.round(s*Math.hypot(t.a,t.b));x.drawImage(P.picture(k,'smile',n,n),X-s/2,Y-s/2,s,s)},glints=(x,w,h,l)=>{for(const[u,v,r]of l)glint(x,w*u,h*v,h*r)};
/* something small held up large: u, v part of the picture, s its size as part of the height, 40 units wide; rays behind it */
const show=(x,w,h,u,v,s,fn,rays)=>{x.save();x.translate(w*u,h*v);x.scale(h*s/40,h*s/40);if(rays){for(let i=0;i<12;i++){x.rotate(TAU/12);x.beginPath();x.moveTo(0,0);x.lineTo(-6,-34);x.lineTo(6,-34);x.closePath();x.fillStyle='rgba(255,248,206,.6)';x.fill()}x.beginPath();x.arc(0,0,17,0,TAU);x.fillStyle='rgba(255,253,240,.9)';x.fill()}fn();x.restore()};
const spray=(x,w,h,u,v,n,seed)=>{const R=SN.rng('sp'+seed);x.strokeStyle='#1F86B8';x.lineWidth=1.2;for(let i=0;i<n;i++){const a=-A*(.08+R()*.84),q=h*(.2+R()*.5),X=w*u+cos(a)*q*1.25,Y=h*v+sin(a)*q;x.beginPath();x.ellipse(X,Y,h*.012*(1+R()),h*.024*(1+R()*.6),a+A/2,0,TAU);x.fillStyle='#9FE6FF';x.fill();x.stroke()}};
SN.scenes.court={
  'o4.1'(x,w,h){view(x,w,h,{at:[13,9],k:h/560,z:0})},
  'o4.2'(x,w,h){view(x,w,h,{at:[14,8],k:.85,fit:1,state:{fount:'empty'}});veil(x,w,h);big(x,w,h,'amir',{u:.17,size:.92,face:'smile',a:A*.18});big(x,w,h,'jasmine',{u:.44,size:.9,anim:'dance',face:'beaming',a:A*.26,clock:.9});big(x,w,h,'peacock',{u:.785,v:.93,size:.56,anim:'show',a:A*.3});glints(x,w,h,[[.3,.16,.06],[.6,.1,.05]])},
  'o4.3'(x,w,h){view(x,w,h,{at:[7.5,4],k:.95,fit:1});veil(x,w,h);big(x,w,h,'dasha',{u:.2,size:.92,anim:'wave',a:A*.2});trunk(x,w*.49,h*.95,min(h*.5,w*.3));big(x,w,h,'leila',{u:.8,size:.74,anim:'carry',hold:{k:'juice'},face:'beaming',a:A*.36})},
  /* two of him */
  s32(x,w,h){view(x,w,h,{at:[23,9.4],k:1.05,fit:1,items:heaps('sand',[[21,10],[24,11],[22,12]])});veil(x,w,h);const X=w*.62,Y=h*.06,W=w*.34,H=h*.86;
    x.save();x.beginPath();x.moveTo(X,Y+H);x.lineTo(X,Y+H*.3);x.quadraticCurveTo(X,Y,X+W/2,Y);x.quadraticCurveTo(X+W,Y,X+W,Y+H*.3);x.lineTo(X+W,Y+H);x.closePath();x.strokeStyle='#6E4A12';x.lineWidth=h*.07;x.stroke();x.strokeStyle='#F2CB66';x.lineWidth=h*.052;x.stroke();x.fillStyle=SN.iso.grad(x,[X,Y],[X+W,Y+H],[0,'#E9FBFF'],[.5,'#B7E3EE'],[1,'#8FCBDD']);x.fill();x.clip();
    big(x,w,h,'peacock',{u:.79,v:.88,size:.6,anim:'show',a:A*.6,clock:1.4});x.fillStyle='rgba(200,240,250,.22)';x.fillRect(X,Y,W,H);x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.moveTo(X+W*.1,Y+H*.6);x.lineTo(X+W*.62,Y);x.lineTo(X+W*.8,Y);x.lineTo(X+W*.1,Y+H*.86);x.closePath();x.fill();x.restore();
    big(x,w,h,'peacock',{u:.3,v:.96,size:.69,anim:'show',a:A*.2,clock:.4})},
  s33(x,w,h){view(x,w,h,{at:[14,8.4],k:1.05,fit:1,items:heaps('puddle',[[11,9],[15,11],[16,9],[12,11]])});spray(x,w,h,.62,.62,46,1);veil(x,w,h);big(x,w,h,'rafi',{u:.24,size:.8,anim:'sorry',face:'cheeky',a:A*.2});spray(x,w,h,.24,.5,12,2)},
  /* one part left over */
  s34(x,w,h){view(x,w,h,{at:[12.6,17.4],k:1,fit:1,lv:'l34',state:{toys:'empty'},items:heaps('sand',[[11,18],[13,17],[14,19],[12,16]])});veil(x,w,h);big(x,w,h,'rafi',{u:.22,size:.82,anim:'talk',face:'beaming',a:A*.16});big(x,w,h,'robot',{u:.54,v:.9,size:.44,anim:'walk',a:A*.2,clock:.4});
    show(x,w,h,.83,.42,.42,()=>{x.beginPath();for(let i=0;i<32;i++){const a=i*TAU/32,q=i%4<2?13:9.4;x[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}x.closePath();x.fillStyle=SN.iso.grad(x,[-10,-10],[10,12],[0,'#FFE79A'],[1,'#D08A24']);x.fill();x.strokeStyle='#6B4210';x.lineWidth=1.5;x.lineJoin='round';x.stroke();x.beginPath();x.arc(0,0,4,0,TAU);x.fillStyle='#FFF6D6';x.fill();x.stroke()},1)},
  s35(x,w,h){view(x,w,h,{at:[7.6,3],k:.95,fit:1});veil(x,w,h);big(x,w,h,'rosa',{u:.27,size:.93,anim:'wave',face:'beaming',a:A*.2});for(const[u,v,n,s]of[[.52,.84,0,.62],[.72,.86,2,.66],[.91,.84,3,.6],[.62,.6,1,.56],[.82,.55,4,.62]])show(x,w,h,u,v,s,()=>K.suitcase(x,n))},
  /* it was not there yesterday */
  s36(x,w,h){view(x,w,h,{at:[23,10],k:1,fit:1});veil(x,w,h);big(x,w,h,'jasmine',{u:.17,size:.92,anim:'dance',face:'smile',a:A*.22,clock:.75});big(x,w,h,'pupil',{u:.4,size:.62,anim:'dance',face:'beaming',clock:.75});big(x,w,h,'pupil2',{u:.56,size:.62,anim:'dance',face:'beaming',clock:.75});big(x,w,h,'palm',{u:.84,size:.95,anim:'sneak',face:'cheeky',a:A*.4})},
  s37(x,w,h){view(x,w,h,{at:[14.5,2.4],k:1.05,fit:1,dirty:['desk','showcase'],items:heaps('rubbish',[[13,2],[17,4]])});veil(x,w,h);big(x,w,h,'amir',{u:.3,size:.95,anim:'talk',face:'worried',a:A*.2});SN.items.icon(x,'question',w*.6,h*.3,h*.22);x.save();x.globalAlpha=.5;x.setLineDash([h*.03,h*.025]);x.beginPath();x.arc(w*.8,h*.6,h*.15,0,TAU);x.strokeStyle='#FFFFFF';x.lineWidth=h*.05;x.stroke();x.restore();glint(x,w*.8,h*.4,h*.07)},
  /* the shade, and what it has asked for */
  s38(x,w,h){view(x,w,h,{at:[14,9],k:.95,fit:1,lv:'l38',dirty:['tree1','tree2']});x.save();x.globalCompositeOperation='multiply';x.fillStyle='#FFE9B0';x.fillRect(0,0,w,h);x.restore();const g=x.createRadialGradient(w*.94,0,h*.05,w*.94,0,h*.95);g.addColorStop(0,'rgba(255,250,210,.95)');g.addColorStop(.3,'rgba(255,240,170,.5)');g.addColorStop(1,'rgba(255,236,150,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
    show(x,w,h,.75,.54,.86,()=>{},1);SN.items.icon(x,'juice',w*.765,h*.57,Math.round(h*.78));big(x,w,h,'amir',{u:.17,size:.9,anim:'sorry',face:'worried',a:A*.2});big(x,w,h,'zuzu',{u:.4,size:.6,anim:'eat',face:'smile',a:A*.22})},
  s39(x,w,h){view(x,w,h,{at:[13.6,9.4],k:.82,fit:1,dirty:['sofa2','tree1'],items:heaps('rubbish',[[11,11],[16,9]])});veil(x,w,h);big(x,w,h,'rosa',{u:.14,size:.9,anim:'cheer',face:'beaming',a:A*.18});big(x,w,h,'leila',{u:.36,size:.72,anim:'jump',face:'beaming',a:A*.26});big(x,w,h,'rafi',{u:.86,size:.66,anim:'cheer',face:'cheeky',a:A*.4});
    /* the list of the guests: it is a long one */show(x,w,h,.62,.46,.98,()=>{x.rotate(.05);x.beginPath();x.moveTo(-11,-17);x.lineTo(11,-17);x.lineTo(11,15);x.quadraticCurveTo(5,19,0,16.4);x.quadraticCurveTo(-6,13,-11,16);x.closePath();x.fillStyle='#FFFDF2';x.fill();x.strokeStyle='#8A5A3A';x.lineWidth=.9;x.stroke();['dasha','victor','zakhar','stella','mark','lina','theo'].filter(k=>P.LOOK[k]).slice(0,4).forEach((k,i)=>{por(x,k,-6,-12+i*7.3,7.1);x.fillStyle='rgba(90,60,90,.45)';x.fillRect(-1,-13.6+i*7.3,10,1.2);x.fillRect(-1,-10.8+i*7.3,6.4,1.2)})})},
  s40(x,w,h){view(x,w,h,{at:[7.8,2.4],k:1.1,fit:1,lv:'l40',z:44,state:{door:null}});veil(x,w,h);big(x,w,h,'photo',{u:.4,size:.96,anim:'wave',face:'beaming',a:A*.24});
    /* with an invitation */show(x,w,h,.74,.52,.6,()=>{x.rotate(-.1);x.beginPath();x.roundRect(-18,-12,36,24,2);x.fillStyle='#FFFDF2';x.fill();x.strokeStyle='#B98A3A';x.lineWidth=1.4;x.stroke();x.beginPath();x.moveTo(-17,-11);x.lineTo(0,3);x.lineTo(17,-11);x.strokeStyle='#D9B878';x.stroke();x.beginPath();x.arc(0,3,5,0,TAU);x.fillStyle='#A8243F';x.fill();x.strokeStyle='#5E1220';x.lineWidth=1;x.stroke();glint(x,0,3,3,'#FFD978')},1)},
  over(x,w,h){view(x,w,h,{at:[5,4],k:.85,fit:1,dirty:['sofa','sofa2','ctable'],items:[['rubbish',7,3],['toy',7,5],['puddle',2,6],['clothes',8,5],['rubbish',5,6]]});veil(x,w,h);big(x,w,h,'dasha',{u:.5,size:.9,anim:'sorry',face:'sad'})},
  ded(x,w,h){view(x,w,h,{at:[5,1.9],k:1.45,fit:1,sit:SEAT(5),z:40});dusk(x,w,h)}
};
/* a place on the sofa under the wall */
const SEAT=gx=>({x:gx,y:1.25,z:18});

/* ================= the finale =================
   One picture over the whole screen, painted live, words of the page over it. Its steps: 0 the photograph for which everybody has come, 1 what
   the peacock kept, 2 the best seat, 3 the words for the player. The house and its lanterns are painted once for each step (plate); what moves is
   laid over it: people out of small pictures of their own, renewed a few in each frame. */
/* Every row stands in the gaps of the one before it, so that each face is seen. Rows from the back (whoever has not come leaves no gap): who, his place from the middle, how much lower than the first row, units. The photographer comes last */
const row=(y,step,l)=>l.split(' ').filter(q=>q==='-'||here(q)).map((who,i,a)=>[who,(i-(a.length-1)/2)*step,y-Math.abs(i-(a.length-1)/2)/a.length*9,y]);
const floor=l=>l.map(p=>[...p,99]);
const GROUP=()=>({need:[268,236],end:[108,113],l:[...row(0,29,'kostya critic victor margo mark amir zakhar courier'),...row(31,29,'stella lina vera - zoya rosa jasmine'),...row(58,26,'pal pupil2 theo leila DASHA pupil rafi pupil3 pal2'),...row(82,26,'ricky sonya micky zuzu vicky robot'),
  ...floor([['peacock',-94,110],['tick',-53,108],['bagel',-26,112],['button',2,111],['snowdrift',34,114],['tock',66,112]])]});
/* the same on a phone that lies on its side */
const BROAD=()=>({need:[540,196],end:[216,66],l:[...row(0,35,'stella kostya margo critic lina victor vera zakhar zoya mark rosa amir jasmine courier'),...row(34,31,'pal pupil2 leila theo sonya micky DASHA ricky vicky rafi pupil pupil3 pal2'),
  ...floor([['zuzu',34,56],['peacock',-190,64],['tick',-146,60],['bagel',-112,68],['button',-34,66],['snowdrift',86,68],['tock',128,62],['robot',-72,72]])]});
const DEEDS=['wave','cheer','idle','idle','cheer','idle','wave'],SMALL=/^(tick|tock|button)$/,here=who=>who==='DASHA'||SN.pets[who]||who==='button'||P.LOOK[who];
/* a figure in a picture of its own, s px to the unit; fresh(): paint it anew */
function figure(who,s,o){const pet=SN.pets[who],W=pet?150:SMALL.test(who)?60:84,T=pet?96:SMALL.test(who)?44:(P.H[who]||70)+34,c=document.createElement('canvas'),x=c.getContext('2d'),D=()=>min(window.devicePixelRatio||1,2),d=D();c.width=Math.ceil(W*s*d);c.height=Math.ceil((T+16)*s*d);
  return{c,w:c.width/d,h:c.height/d,ax:W*s/2,ay:T*s,off:o.off||0,fresh(clock,anim,face,a){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(d*s,0,0,d*s,W/2*s*d,T*s*d);x.beginPath();x.ellipse(0,0,pet?22:14,pet?8:5,0,0,TAU);x.fillStyle='rgba(40,20,60,.3)';x.fill();
    const q={a:a==null?o.a:a,anim:anim||o.anim,ph:clock*7,p:.5,clock:clock+this.off,face:face||o.face||'smile',hold:o.hold||null,z:o.z||0};pet?pet(x,0,0,q):P.draw(x,who,0,0,q)}}}
const put=(x,f,X,Y,u)=>{const k=u||1;x.drawImage(f.c,X-f.ax*k,Y-f.ay*k,f.w*k,f.h*k)};
/* night over everything that the house does not fill */
const night=(x,w,h)=>{x.fillStyle=SN.iso.grad(x,[0,0],[0,h],[0,'#2A2358'],[.5,'#6A4C8C'],[1,'#C98A86']);x.fillRect(0,0,w,h)};
/* a lantern of paper that has been let go, s its height */
const paper=(x,X,Y,s,c)=>{x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(X,Y,0,X,Y,s*1.9);g.addColorStop(0,'rgba(255,190,96,.5)');g.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=g;x.fillRect(X-s*2,Y-s*2,s*4,s*4);x.restore();x.beginPath();x.moveTo(X-s*.36,Y+s*.5);x.bezierCurveTo(X-s*.62,Y-s*.1,X-s*.5,Y-s*.56,X,Y-s*.6);x.bezierCurveTo(X+s*.5,Y-s*.56,X+s*.62,Y-s*.1,X+s*.36,Y+s*.5);x.closePath();x.fillStyle=SN.iso.grad(x,[X,Y-s*.6],[X,Y+s*.5],[0,c],[.6,'#FFC46E'],[1,'#FFF3C0']);x.fill();x.strokeStyle='rgba(150,70,30,.55)';x.lineWidth=max(.7,s*.03);x.stroke();x.beginPath();x.ellipse(X,Y+s*.5,s*.36,s*.09,0,0,TAU);x.fillStyle='#FFF9DC';x.fill();x.stroke()};
const heart=(x,X,Y,r,a)=>{x.save();x.globalAlpha=a;x.translate(X,Y);x.scale(r/8,r/8);SN.iso.path('M0 8C-10 1 -8.6 -7 -4.2 -7C-1.8 -7 -.6 -5.6 0 -4C.6 -5.6 1.8 -7 4.2 -7C8.6 -7 10 1 0 8z')(x);x.fillStyle='#FF6C92';x.fill();x.strokeStyle='#A81E4A';x.lineWidth=1.2;x.stroke();x.restore()};

SN.finale=(words,done)=>{const s=card('fin'),calm=SN.calm,c=el('canvas','film',null,s),x=c.getContext('2d',{alpha:false}),say=el('div','say',null,s),D=()=>min(window.devicePixelRatio||1,2);c.setAttribute('aria-hidden','true');
  let step=0,t=0,clock=0,last=performance.now(),w=0,h=0,plate=null,print=null,cast=null,turn=0,shot=0,alive=true;
  const text=el('p','words',null,say),next=btn(SN.t('ui.next'),()=>press(),'btn big',el('div','foot wait',null,say)),foot=next.parentNode,letter=el('div','letter',null,s);letter.hidden=true;
  /* the button comes when there has been time to look */
  const wait=ms=>{foot.classList.add('wait');setTimeout(()=>foot.classList.remove('wait'),ms)};
  const begin=n=>{step=n;t=0;if(n<3)plate=null;s.dataset.step=n;if(n<3){text.textContent=SN.t('f.'+(n+1));say.classList.toggle('hush',n===1&&alive);wait([2600,6000,5600][n])}if(n===2)SN.audio.track('tender',{fade:1.6});if(n===3)last3()};
  function press(){if(step===0&&alive){if(!shot){shot=t||.001;foot.classList.add('wait')}}else if(step===3){alive=false;done()}else begin(step+1)}
  /* the words come one line after the other, as somebody would say them */
  function last3(){say.classList.add('mute');text.textContent='';letter.hidden=false;const l=words();el('h2',null,SN.t(l?'ded.head':'ded.foot'),letter);if(l){const p=el('p','hand',null,letter);if(!/[а-яё]/i.test(l))p.lang='en';l.split('\n').forEach((q,i)=>{const e=el('span',null,q,p);e.style.animationDelay=(1.5+i*2.4)+'s'});const f=el('p','thanks',SN.t('ded.foot'),letter);f.style.animationDelay='6.4s'}wait(calm?2000:7600)}

  /* ---- the pictures. Each: make() once for a size, draw(x) in every frame ---- */
  const off=(q,fn,H=h)=>{const p=document.createElement('canvas');p.width=Math.ceil(w*q);p.height=Math.ceil(H*q);const y=p.getContext('2d',{alpha:false});y.scale(q,q);night(y,w,H);fn(y);return p};
  const lay=p=>x.drawImage(p,0,0,w,h);
  const wide=()=>w>h*1.15,sized=l=>{for(const f of l)f.fresh(clock)},some=(l,n,fn)=>{for(let i=0;i<n;i++){const f=l[turn++%l.length];fn(f)}};
  const PICT=[
  {/* the photograph */
    make(){const B=this.B=say.offsetTop-10,G=this.G=wide()?BROAD():GROUP(),k=this.k=min(w/G.need[0],(B-h*(wide()?.03:.15))/G.need[1]),Y0=this.Y=B-(G.end[1]+11)*k;plate=off(.5,y=>{view(y,w,h,{at:[14,11],k:max(.62,w/620),lv:'l40',z:30,state:{table:'cake',fount:'empty'}});y.fillStyle='rgba(44,22,72,.34)';y.fillRect(0,0,w,h);const g=y.createRadialGradient(w/2,Y0+30*k,k*20,w/2,Y0+30*k,k*190);g.addColorStop(0,'rgba(255,214,150,.42)');g.addColorStop(1,'rgba(255,200,130,0)');y.fillStyle=g;y.fillRect(0,0,w,h)});
      cast=G.l.filter(g=>here(g[0])).map(([who,X,Y,j],i)=>{const me=who==='DASHA',pet=SN.pets[who],f=figure(me?'dasha':who,k*(me?1.06:1),{a:A*(.25-X*.0006),anim:me?'cheer':SMALL.test(who)?'happy':pet?{bagel:'sit',snowdrift:'lie',peacock:'show',robot:'idle'}[who]:DEEDS[i%7],face:me||i%3?'beaming':'smile',off:i*.83});f.X=w/2+X*k;f.Y=Y0+Y*k;f.up=pet||SMALL.test(who)?null:j===31||j===34?'wave':'cheer';return f});
      this.man=figure('photo',k*1.1,{a:-A*.7,anim:'photo',off:.4});sized(cast)},
    draw(){const{k,man:m,Y:Y0,B,G}=this,go=shot?(t-shot):-1,run=clamp(go/1.3,0,1),snap=go>1.9;lay(plate);some(cast,calm?1:6,f=>f.fresh(clock,go>.9?f.up:null,go>.9?'beaming':null));for(const f of cast)put(x,f,f.X,f.Y);
      /* he has pressed the button and runs, past us, to the others */if(go>=0){const e=calm?1:ease.io(run);m.fresh(clock,e<1?'walk':'cheer','beaming',e<1?-A*.75:A*.3);put(x,m,w/2+k*lerp(G.end[0]+47,G.end[0],e),lerp(B+k*150,Y0+G.end[1]*k,e),lerp(2.1,1,e))}
      if(go>1.85&&!print){/* the picture, as it is at this moment, without the finder */const p=print=document.createElement('canvas'),q=D(),pw=min(w,k*(G.need[0]+6)),ph=min(B,(G.need[1]+2)*k);p.width=pw*q;p.height=ph*q;p.r=pw/ph;p.getContext('2d').drawImage(c,(w-pw)/2*q,(B-ph)*q,pw*q,ph*q,0,0,pw*q,ph*q);SN.audio.fx('shutter')}
      /* the finder */const M=min(w,h)*.04,T=max(M,Y0-114*k),R=w-M,L=min(w,h)*.08;if(!snap){x.beginPath();for(const[a,b,p,q]of[[M,T,1,1],[R,T,-1,1],[M,B,1,-1],[R,B,-1,-1]]){x.moveTo(a,b+q*L);x.lineTo(a,b);x.lineTo(a+p*L,b)}x.lineCap='round';x.strokeStyle='rgba(20,10,40,.4)';x.lineWidth=6;x.stroke();x.strokeStyle='#FFFFFF';x.lineWidth=3;x.stroke();if(calm||clock%(go<0?1:.3)<(go<0?.6:.18)){x.beginPath();x.arc(R-L*.4,T+L*.4,5,0,TAU);x.fillStyle='#FF4A4A';x.fill()}}
      if(snap){const u=(go-1.9)/.5;if(!calm){x.fillStyle=`rgba(255,255,255,${(.96*ease.out(clamp(u*2,0,1))).toFixed(3)})`;x.fillRect(0,0,w,h)}if(u>=1)begin(1)}}},
  {/* what hung on no line for three houses */
    make(){plate=off(D(),y=>{view(y,w,h,{at:[13.5,9],k:max(.8,h/520),lv:'l40',z:20,state:{fount:'empty'}});const g=y.createRadialGradient(w/2,h*.44,h*.08,w/2,h*.44,max(w,h)*.6);g.addColorStop(0,'rgba(255,226,170,.55)');g.addColorStop(1,'rgba(50,26,80,.55)');y.fillStyle=g;y.fillRect(0,0,w,h)});const k=this.k=min(w/300,h/(wide()?370:440));cast=[figure('peacock',k*2.5,{a:A*.3,anim:'show'})];sized(cast)},
    draw(){const k=this.k,O=wide(),X=w*(O?.36:.5),X2=w*(O?.77:.5),Y=h*(O?.22:.17),f=cast[0],b=calm?0:sin(clock*1.5)*.03,T=calm?9:t,drop=ease.back(clamp((T-2.7)/.7,0,1)),was=say.classList.contains('hush');if(was&&T>3.7)say.classList.remove('hush');lay(plate);
      const line=u=>Y-(1-drop)*h*.4+26*k*(1-4*u*u)-10*k,W=min(w*1.1,k*(O?460:360));x.beginPath();for(let i=0;i<=24;i++){const u=i/24-.5;x[i?'lineTo':'moveTo'](X+u*W,line(u))}x.strokeStyle='#5A4636';x.lineWidth=3.6*k;x.stroke();x.strokeStyle='#FFF6E0';x.lineWidth=1.9*k;x.stroke();
      const hang=(u,r,fn,...pegs)=>{x.save();x.translate(X+u*W,line(u));x.rotate(r+b*(u<0?1:-1));fn();for(const p of pegs)peg(x,p*k,-3*k,k);x.restore()};
      hang(-.3,.07,()=>sock(x,-2*k,30*k,4.2*k,.05),-3);
      hang(.3,-.06,()=>{const u=calm?1:clamp((T-4.6)/.5,0,1);if(u<=0)return;x.save();x.scale(ease.back(u),ease.back(u));sock(x,2*k,30*k,4.2*k,-.08);x.restore()},2);
      if(T>4.6&&T<6.2)for(let i=0;i<7;i++){const a=i*TAU/7,q=(T-4.6)/1.6;glint(x,X+.3*W+cos(a)*k*(20+q*44),line(.3)+30*k+sin(a)*k*(20+q*44),k*8*sin(q*A))}
      const F=h*(O?.7:.655);some(cast,1,q=>q.fresh(clock));put(x,f,X2,F);/* his treasures */for(const[a,n,z]of[[-96,'spoon',2],[-62,'marble',1.8],[78,'ring',2.4],[112,'button',1.8]])K.find(x,X2+a*k,F+(6+(a%4))*k,n,z*k);if(!calm)glint(x,X2+78*k,F-6*k,k*(4+3*sin(clock*3)));
      /* the picture comes out of the camera: first so large that every face can be found, then it goes up to the others */
      if(print){const e=calm?1:ease.io(clamp((T-2.5)/.9,0,1)),q=print.r,p0=min(w*.83,h*(O?.62:.7)*q),pw=lerp(p0,O?150*k:min(104*k,w*.4),e),ph=pw/q,m=min(pw,ph*1.4)*.058,y=lerp((h-ph)/2-m*2,line(0)+2*k,e);x.save();x.translate(lerp(w/2,X,e),y);x.rotate(lerp(-.02,-.015-b,e));x.fillStyle='rgba(30,10,50,.4)';x.fillRect(-pw/2-m+4*k,5*k,pw+m*2,ph+m*3.4);x.fillStyle='#FFFFFF';x.fillRect(-pw/2-m,0,pw+m*2,ph+m*3.4);x.imageSmoothingQuality='high';x.drawImage(print,-pw/2,m,pw,ph);
        if(e<1){x.fillStyle=`rgba(255,250,236,${clamp(1-T/1.3,0,1).toFixed(3)})`;x.fillRect(-pw/2,m,pw,ph)}else for(const a of O?[-60,60]:[-40,40])peg(x,a*k,-5*k,k);x.restore()}
      if(!calm&&T<.6){x.fillStyle=`rgba(255,255,255,${(.96*(1-T/.6)).toFixed(3)})`;x.fillRect(0,0,w,h)}}},
  {/* the best seat */make(){room()},draw(){sofa()}},
  {/* and what was to be said */make(){room()},draw(){sofa();sky()}}];
  /* ---- the sofa: a camera of its own, with a good piece of sky over the wall ---- */
  let cam=null;
  /* who has come, his place on the floor of the lounge in units, what he does; seats: on the other sofa */
  const LOUNGE=[['mark',154,110,'idle'],['lina',184,112,'wave'],['victor',212,116,'cheer'],['stella',169,148,'cheer'],['margo',195,150,'wave'],['zakhar',218,155,'wave'],['rosa',152,181,'idle'],['vera',183,184,'cheer'],['zoya',206,185,'idle'],['kostya',217,218,'idle'],['pupil',136,201,'cheer'],['pupil2',165,205,'wave'],['pal',187,212,'cheer'],
    ['leila',-7,38,'sit',18],['rafi',-42,50,'sit',18],['theo',14,184,'cheer'],['sonya',7,152,'wave'],['micky',31,160,'jump'],['ricky',55,168,'wave'],['vicky',79,162,'cheer'],['photo',-41,198,'cheer'],['zuzu',-10,192,'cheer'],['bagel',36,204,'sit'],['button',10,214,'happy'],['snowdrift',66,208,'lie'],['peacock',106,216,'show'],['tick',150,217,'happy'],['tock',179,219,'happy']];
  /* The camera stands low while there are words of the page, and goes up with the lanterns: low px. The plate is that much higher than the picture */
  function room(){const k=max(wide()?h/345:min(w/292,h/470),.8),low=h*(wide()?.5:.17),H=h+low,X=90,top=-226;cam={k,X,top,low};
    /* w and h of view() must give the same scale: its own limits are not reached here */plate=off(D(),y=>view(y,w,H,{at:SN.G(X,top+H/2/k),k,lv:'l40',z:0,state:{ctable:null,fount:'empty'}}),H);
    cast=LOUNGE.filter(g=>here(g[0])).map(([who,X,Y,anim,z],i)=>{const f=figure(who,k,{a:z?0:A*(X>90?.42-i%3*.04:.12+i%3*.05),anim,z:z||0,face:i%3?'beaming':'smile',off:i*.71});f.X=X;f.Y=Y;f.up=z||SN.pets[who]||SMALL.test(who)?null:i%2?'wave':'cheer';return f});
    cast.duo=[['amir',4.35,3.72,.4],['jasmine',5.45,6.3,.5]].map(([who,a,b,q],i)=>{const f=figure(who,k,{a:A*q,anim:'sit',z:18,face:'beaming',off:i});f.a=a;f.b=b;return f});cast.star=figure('dasha',k,{a:A*.3,anim:'walk'});sized(cast);sized(cast.duo)}
  function sofa(){const T=step===3||calm?99:t,{k,low}=cam,top=wide()?.42:0,rise=low*(step<3?1:calm?top:lerp(1,top,ease.io(clamp((t-.4)/4,0,1)))),at=(X,Y)=>[(X-cam.X)*k+w/2,(Y-cam.top)*k-rise],on=(gx,gy)=>at((gx-gy)*24,(gx+gy)*12);
    x.drawImage(plate,0,-rise,w,h+low);some(cast,calm?1:5,f=>f.fresh(clock,step===3&&t>6?f.up:null));for(const f of cast.duo)if(!calm&&(turn+f.off)%2<1)f.fresh(clock);
    /* those behind and beside; the two who move over; Karina; those in front */const l=cast.map(f=>[f.Y,f,...at(f.X,f.Y)]),u=ease.io(clamp((T-1.4)/.9,0,1));for(const f of cast.duo){const X=lerp(f.a,f.b,u);l.push([X*12+17,f,...on(X,1.25)])}
    const d=cast.star,v=clamp((T-1)/2.4,0,1),sit=v>=1,p=sit?[90,75]:[lerp(116,88,v),lerp(196,100,v)];d.fresh(clock,sit?'sit':'walk',sit?'beaming':'smile',sit?A*.42:-A*.8);
    if(sit!==d.was){d.was=sit;cast.star=Object.assign(figure('dasha',k,{a:A*.42,anim:'sit',z:sit?18:0}),{was:sit});cast.star.fresh(clock,sit?'sit':'walk',sit?'beaming':'smile',sit?A*.42:-A*.8);if(sit&&T<90)SN.audio.fx('hug')}
    l.push([p[1]+.2,cast.star,...at(...p)]);l.sort((a,b)=>a[0]-b[0]);for(const[,f,X,Y]of l)put(x,f,X,Y);
    if(sit&&!calm){const[X,Y]=at(90,75);for(let i=0;i<5;i++){const q=(clock*.22+i/5)%1;heart(x,X+sin(q*6+i*2)*k*13+(i-2)*k*9,Y-k*(66+q*58),k*(3.4+q*2.6),min(1,q*5)*(1-q))}}}
  const FLY=[...Array(13)].map((_,i)=>{const R=SN.rng('sky'+i);return[(i*.618+.07)%1,R(),.62+R()*.75,R()*6,['#FFD49A','#FFB7A0','#FFE3A8'][i%3]]}).sort((a,b)=>a[2]-b[2]);
  /* the lights in the house go down a little; from behind the wall everybody lets a lantern go. Those that pass behind the words are pale */
  function sky(){const p=letter.querySelector('.hand'),mx=w/2,my=letter.offsetTop+letter.offsetHeight/2,rx=(p?p.offsetWidth:0)/2+14,ry=letter.offsetHeight/2+10,u=calm?1:clamp(t/2.2,0,1),H=h*(wide()?.62:.46);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(28,18,66,${.62*u})`);g.addColorStop(.25,`rgba(28,18,66,${.5*u})`);g.addColorStop(.45,'rgba(28,18,66,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
    for(const[a,b,z,f,col]of FLY){const v=calm?.2+b*.7:b*.6+t*.03/z,q=calm?v:v%1.12,e=calm?1:clamp((t-b*2.4)/1.2,0,1),X=w*(.04+a*.92)+(calm?0:sin(clock*.5+f)*10),Y=H*(1.02-q*1.1);if(Y<-40)continue;x.globalAlpha=e*clamp((1.06-q)*5,0,1)*(p?clamp((max(Math.abs(X-mx)/rx,Math.abs(Y-my)/ry)-.8)*3.4,.16,.95):.95);paper(x,X,Y,(wide()?h*.075:w*.062)*z,col);x.globalAlpha=1}}

  const loop=now=>{if(!alive||!s.isConnected)return;requestAnimationFrame(loop);const dt=min(.1,(now-last)/1000);last=now;const W=s.clientWidth,H=s.clientHeight,q=D();if(!W||!H)return;
    try{if(W!==w||H!==h||c.width!==Math.round(W*q)){w=W;h=H;c.width=Math.round(W*q);c.height=Math.round(H*q);plate=null;cast=null;x.setTransform(q,0,0,q,0,0);night(x,w,h)}
      /* the house is getting other pictures (the phone was turned) */if(SN.render.busy)return;clock+=dt;t+=dt;x.setTransform(q,0,0,q,0,0);if(!plate)PICT[step].make();PICT[step].draw()}catch(e){alive=false;SN.fail(e,'finale');say.classList.remove('hush');foot.classList.remove('wait')}};
  SN.audio.track(SN.house.music,{slow:1});begin(0);loop(performance.now())};
function peg(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);x.beginPath();x.roundRect(-2.7,-5,5.4,15,1.7);x.fillStyle='#E9B26A';x.fill();x.strokeStyle='#6B3E16';x.lineWidth=1.3;x.stroke();x.fillStyle='#9AA7B4';x.fillRect(-2.7,0,5.4,2);x.restore()}
})(globalThis.SN=globalThis.SN||{});
