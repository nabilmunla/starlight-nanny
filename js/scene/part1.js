/* Staging s01-s14, m1-m3 and photographs 1-6. What a panel is made of: see player.js.
   Every scene has its own colour: rain blue and lamp gold (s01), dusk (s03), television blue (s04.1),
   gold turning grey (s09), white (s10, s11), one candle (s13), brown paper (s14).
   Sets that others may borrow are in SN.scene.sets. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape,folds}=K,{dk,lt,mix,alpha:al,clamp,lerp}=SN,INK=SN.INK,TAU=Math.PI*2,{sin,cos,min,max,abs,PI}=Math;
const L=SN.scene.lib,{win,at,sky,moon,cloud,room,pane,beam,spr,steam,puff,spark,heart,item,thing,suitcase,form,bulb,telly}=L,Z=SN.scenes,io=SN.ease.io,out=SN.ease.out;
const W=400,H=460,M=14,N=(a,b,t)=>clamp((t-a)/(b-a),0,1);         // N: 0..1 while t goes from a to b
const fill=(x,c,X=-M,Y=-M,w=W+2*M,h=H+2*M)=>{x.fillStyle=c;x.fillRect(X,Y,w,h)};
const star=(X,Y,r,q=.45,n=5)=>SN.items.brush.star(X,Y,r,q,n);
const S=SN.scene.sets={};

/* ================= sets ================= */
/* the house far away, seen from the road. X,Y = middle of its foot; k 1 = 170 wide */
S.manor=(x,X,Y,k=1,o={})=>at(x,X,Y,k,g=>{const c=o.col||'#EBD9C6',r='#B65F48',lit=o.lit==null?1:o.lit,R=SN.rng(4);
  for(const a of[-52,44])shape(g,rd(a,-112,11,30,1),a,-112,11,30,{col:'#A8614E',lw:.6});
  shape(g,rd(-80,-68,160,68,1),-80,-68,160,68,{col:c,lw:.7});g.fillStyle=lin(g,0,-68,0,0,[0,'rgba(58,18,56,.3)'],[.3,'rgba(58,18,56,0)']);g.fillRect(-80,-68,160,68);
  shape(g,'M-90 -66L-68 -98H68L90 -66z',-90,-98,180,32,{col:r,lw:.8,tex(){for(let j=0;j<7;j++)path(g,`M-90 ${-94+j*4.6}H90`,null,al(dk(r,.5),.5),.6)}});
  shape(g,'M-26 -66V-92L0 -114L26 -92V-66z',-26,-114,52,48,{col:c,lw:.7});path(g,'M-31 -89L0 -118L31 -89',null,dk(r,.4),6);path(g,'M-31 -89L0 -118L31 -89',null,r,4);
  const pn=(a,b,w,h,on)=>{shape(g,rd(a-1.4,b-1.4,w+2.8,h+2.8,1),a-1,b-1,w+2,h+2,{col:'#FFF3DF',lw:.4,grain:0});g.fillStyle=on?rad(g,a+w/2,b+h*.4,h,[0,'#FFF6C6'],[.6,'#FFD27A'],[1,'#E9963F']):lin(g,0,b,0,b+h,[0,'#5D6496'],[1,'#2E335F']);g.fillRect(a,b,w,h);g.fillStyle='#FFF3DF';g.fillRect(a+w/2-.5,b,1,h);g.fillRect(a,b+h*.42,w,1)};
  for(let i=0;i<6;i++){const a=-72+i*26+(i>2?4:0);if(abs(a+5)>16){pn(a,-58,10,17,lit&&(o.on?o.on.includes(i):R()<.8));pn(a,-28,10,18,lit&&(o.on?o.on.includes(i+6):R()<.85))}}
  el(g,0,-90,7.4,7.4,'#FFF3DF',dk(c,.4),.6);el(g,0,-90,5.6,5.6,lit&&o.attic!==0?rad(g,0,-91,7,[0,'#FFF6C6'],[1,'#F0A94F']):'#3B4070');path(g,'M0 -95.6v11.2M-5.6 -90h11.2',null,'#FFF3DF',.9);pn(-7,-60,14,17,lit);
  shape(g,'M-9 0V-22a9 9 0 0 1 18 0V0z',-9,-31,18,31,{col:'#7E4A38',lw:.7});path(g,'M0 -30V0',null,'#4A2A28',.6);shape(g,rd(-14,-2,28,4,.8),-14,-2,28,4,{col:'#D9C6B4',lw:.5})});
/* trees as soft dark masses */
S.trees=(x,l,c)=>{const R=SN.rng(9);for(const[X,Y,r]of l){path(x,`M${X-r*.08} ${Y}L${X-r*.03} ${Y-r*1.2}h${r*.06}L${X+r*.09} ${Y}z`,dk(c,.3));for(let i=0;i<16;i++){const a=R()*TAU,q=Math.sqrt(R())*r*.72,b=r*(.26+R()*.2);el(x,X+cos(a)*q,Y-r*1.35+sin(a)*q*.9,b,b*.86,al(mix(dk(c,.16),lt(c,.2),sin(a)<0?.5+R()*.4:R()*.3),.95))}}};
/* a plastered outer wall */
S.stucco=(x,o={})=>{const z=2.4;at(x,0,0,z,g=>{K.concrete(g,-M/z,-M/z,(W+2*M)/z,(H+2*M)/z,{col:o.col||'#E6CFB8',marks:0,rnd:SN.rng(o.seed||21)})})};
/* the attic room under the roof. It is his house, but her four square metres */
S.attic=(x,o={})=>{const z=2.5,night=o.night!==0;at(x,0,0,z,g=>{const X0=-6,w=172,fy=o.line||124;
  K.boards(g,X0,-6,w,fy+6,{flat:'v',col:'#C39A70',n:15,rnd:SN.rng(31)});g.fillStyle=lin(g,0,-6,0,fy,[0,'rgba(58,18,56,.46)'],[.45,'rgba(58,18,56,.06)'],[1,'rgba(58,18,56,.12)']);g.fillRect(X0,-6,w,fy+6);
  K.boards(g,X0,fy,w,68,{col:'#B07F56',n:12,rnd:SN.rng(32)});g.fillStyle=lin(g,0,fy,0,fy+7,[0,'rgba(58,18,56,.4)'],[1,'rgba(58,18,56,0)']);g.fillRect(X0,fy,w,8);K.box(g,X0,fy-4,w,4.6,{col:'#A8764E',r:0});
  /* the roof comes down on both sides */
  for(const s of[0,1]){g.save();if(s){g.translate(160,0);g.scale(-1,1)}inside(g,'M-8 -8H66L-8 82z',()=>{g.save();g.rotate(-.88);K.boards(g,-80,-8,190,80,{flat:'h',col:'#8E6446',n:9,rnd:SN.rng(33+s)});g.restore();g.fillStyle='rgba(58,18,56,.3)';g.fillRect(-8,-8,80,100)});path(g,'M68 -8L-8 84',null,dk('#8E6446',.5),7.4);path(g,'M68 -8L-8 84',null,'#A37550',5.4);path(g,'M66.4 -8L-8 81.8',null,'rgba(255,236,196,.45)',.9);g.restore()}
  /* the round window */
  const wx=o.win||[62,44],r=15;win(g,wx[0]-r,wx[1]-r,2*r,2*r,()=>{const Y=wx[1];g.fillStyle=lin(g,0,Y-r,0,Y+r,...(night?[[0,'#2C3670'],[.7,'#5A60A6'],[1,'#8C82BE']]:[[0,'#8FD0EE'],[.6,'#D5F0F2'],[1,'#FDEEC8']]));g.fillRect(wx[0]-r,Y-r,2*r,2*r);
    if(night){if(o.rain!==0)for(let i=0,R=SN.rng(6);i<30;i++){const a=wx[0]-r+R()*2*r,b=Y-r+R()*2*r;path(g,`M${a} ${b}l-.8 ${2+R()*3}`,null,'rgba(224,236,255,.7)',.45)}if(o.view)o.view(g,wx[0],Y)}else{cloud(g,wx[0]+4,Y-3,.22);S.trees(g,[[wx[0]-9,Y+19,11]],'#F0BCCB')}},{kind:'round'});
  if(o.things)o.things(g,fy)})};
S.door=(g,X,Y,w,h,o={})=>{const c=o.col||'#7F9AA0';shape(g,rd(X-3.4,Y-3.4,w+6.8,h+3.4,1),X-3,Y-3,w+6,h+3,{col:o.frame||'#A8764E',lw:.7});if(o.open){g.fillStyle=o.open;g.fillRect(X,Y,w,h);return}K.box(g,X,Y,w,h,{col:c,mat:'paint',r:.6,lw:.7});for(const[a,b]of[[.08,.36],[.5,.42]])K.inset(g,X+w*.16,Y+h*a,w*.68,h*b,{col:c});el(g,X+w*(o.knob||.13),Y+h*.5,1.5,1.5,rad(g,X+w*(o.knob||.13)-.4,Y+h*.5-.5,2.2,[0,'#FFF3C8'],[.5,'#E2B45C'],[1,'#8E6426']),'#6E4A33',.4)};
/* an iron cot with a patchwork quilt, seen from the side; X,Y = left foot */
S.cot=(g,X,Y,w=66)=>{contact(g,X+w/2,Y,w*.56,4,.5);const bar=(a,h)=>{path(g,`M${a} ${Y}V${Y-h}`,null,dk('#8A7F92',.4),2.6);path(g,`M${a} ${Y}V${Y-h}`,null,'#A79FB2',1.6);el(g,a,Y-h,1.9,1.9,rad(g,a-.6,Y-h-.7,2.8,[0,'#FFF6DC'],[1,'#B08A4E']),dk('#8A7F92',.5),.5)};
  bar(X,34);path(g,`M${X} ${Y-28}h0`,null,'#000',.1);shape(g,rd(X+1,Y-15,w-2,8,2),X,Y-15,w,8,{col:'#F0E4EA',lw:.7});shape(g,rd(X+2,Y-21,17,9,3.6),X+2,Y-21,17,9,{col:'#FFFDF8',lw:.7});K.cloth(g,X+15,Y-17,w-15,14,{pattern:'patch',step:6.4,flare:.6,hem:'wave',rnd:SN.rng(12)});bar(X+w,24)};
/* a leafy wall standing on Y+h, w wide; as a sprite, people hide behind it */
S.hedge=(x,X,Y,w,h,k,c='#5E8E56',f='#F3D3DA')=>at(x,X,Y,k,g=>{const a=w/k,b=h/k,R=SN.rng(14),n=max(2,Math.round(a/24)),q=a/n;let d=`M0 ${b}V10`;for(let i=0;i<n;i++)d+=`q${q*.12} ${-9-R()*4} ${q*.5} ${-9-R()*2}t${q*.5} ${9+R()*2.4}`;d+=`V${b}z`;const p=path(g,d,lin(g,0,0,0,b,[0,lt(c,.12)],[.4,c],[1,dk(c,.45)]));
  inside(g,p,()=>{const m=Math.round(a*b/100);for(let i=0;i<m;i++){const X=a*((i*.618)%1),Y=b*(i/m)*1.02,r=9+R()*4,u0=Y/b;g.fillStyle=rad(g,X,Y+r*.4,r*1.4,[0,al(dk(c,.6),.42)],[1,al(dk(c,.6),0)]);g.fillRect(X-r*1.4,Y-r,r*2.8,r*2.8);for(let j=0;j<26;j++){const t=R()*TAU,e=Math.sqrt(R())*r,v=clamp(sin(t)*e/r*.5+.5,0,1);K.leaf(g,X+cos(t)*e,Y+sin(t)*e*.8,3.6+R()*1.6,2.9,{rot:-1.57+cos(t)*1.1+R()*.8-.4,col:v<.45?lt(c,.4*(1-v/.45)+.03):dk(c,.34*(v-.45)/.55+u0*.2),line:al(dk(c,.6),.35),lw:.3})}}
    for(let i=0;i<a*min(b,46)/170;i++){const X=R()*a,Y=4+R()*min(b,50);for(let z=0;z<5;z++){const t=z*1.2566;el(g,X+cos(t)*1.1,Y+sin(t)*1.1,1,.9,z%2?f:lt(f,.35))}el(g,X,Y,.5,.5,'#FFE9B0')}grain(g,0,0,a,b,.45)})});

/* a soft ribbon through points: her scarf, wherever it is. w wide; two cream bars before the fringe, as on Gloria herself */
S.ribbon=(x,p,w,o={})=>{const c=o.col||'#8ED0D6',go=()=>{x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++){const e=i===p.length-2?p[i+1]:[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];x.quadraticCurveTo(p[i][0],p[i][1],e[0],e[1])}};
  x.save();x.lineJoin='round';x.lineCap='butt';
  const n=p.length,a=p[n-1],b=p[n-2],d=Math.atan2(a[1]-b[1],a[0]-b[0]),u=cos(d),v=sin(d);if(o.fringe!==0)for(let i=0;i<5;i++){const f=(i-2)*w*.2;for(const[c2,l]of[[INK,3.4],[c,1.7]]){x.strokeStyle=c2;x.lineWidth=l;x.lineCap='round';x.beginPath();x.moveTo(a[0]-v*f-u,a[1]+u*f-v);x.lineTo(a[0]-v*f*1.15+u*w*.42,a[1]+u*f*1.15+v*w*.42);x.stroke()}}
  x.lineCap='butt';go();x.strokeStyle=INK;x.lineWidth=w+4;x.stroke();go();x.strokeStyle=dk(c,.16);x.lineWidth=w;x.stroke();go();x.strokeStyle=c;x.lineWidth=w*.72;x.stroke();x.save();x.translate(-w*.06,-w*.12);go();x.strokeStyle=lt(c,.5);x.lineWidth=w*.2;x.stroke();x.restore();go();x.strokeStyle='rgba(47,120,140,.35)';x.lineWidth=w*.06;x.setLineDash([w*.5,w*.35]);x.stroke();x.setLineDash([]);x.strokeStyle='#FFF6E6';x.lineWidth=w*.13;for(const q of[.3,.62]){const X=a[0]-u*w*q,Y=a[1]-v*w*q;x.beginPath();x.moveTo(X-v*w*.46,Y+u*w*.46);x.lineTo(X+v*w*.46,Y-u*w*.46);x.stroke()}x.restore()};
/* a fist to lay over whatever is being held. It points right; sx<0 for the left */
S.fist=()=>spr('fist',14,12,4,6,g=>SN.cast.brush.hand(g,'g',{l:'#fff1e2',m:'#ffdcc0',d:'#efb294',line:INK}));
/* the same scarf under a cheek: a length of it, a fold, an end with its bars and fringe */
S.nest=()=>SN.spr('scene/nest',190,70,84,40,g=>{S.ribbon(g,[[52,-13],[34,-19],[0,-15],[-30,-14],[-62,-6],[-60,4]],19,{fringe:0});S.ribbon(g,[[-66,0],[-40,-5],[-8,3],[26,-5],[52,1],[78,-6]],24)},2.6);

/* ================= 1. s01 Prologue: rain outside, one lamp inside ================= */
const ironGate=(g,X,w,h,s)=>{const a=X,b=X+w,I='#3A3352',top=q=>-h-26*(s>0?1-q:q)*1;const ln=(d,c,l)=>path(g,d,null,c,l);
  for(const[c,l,dx]of[[I,4.2,0],['#6C658C',1.2,-1]]){ln(`M${a+dx} 0V${-h-(s>0?0:26)}M${b+dx} 0V${-h-(s>0?26:0)}`,c,l*1.2);ln(`M${a} ${dx-8}H${b}M${a} ${-h*.42+dx}H${b}M${a} ${-h+dx}H${b}`,c,l);for(let i=1;i<6;i++){const q=i/6,X=a+w*q;ln(`M${X+dx} -8V${-h-26*(s>0?q*q:(1-q)*(1-q))}`,c,l*.62)}ln(`M${a} ${-h-(s>0?0:26)}Q${a+w*.5} ${-h-(s>0?2:2)} ${b} ${-h-(s>0?26:0)}`,c,l)}
  for(let i=1;i<6;i++){const q=i/6,X=a+w*q,y=-h-26*(s>0?q*q:(1-q)*(1-q));path(g,`M${X} ${y-11}l3 7l-3 4l-3 -4z`,lin(g,X-3,0,X+3,0,[0,'#F6DE9C'],[1,'#B98A3A']),I,.8)}
  for(let i=0;i<3;i++){const X=a+w*(i+.5)/3;ln(`M${X-9} ${-h*.42-5}q9 -26 18 0q-9 -10 -18 0`,I,1.9)}};
const post=(x,X,Y,w,h)=>{at(x,X,Y,2.2,g=>{const a=w/2.2,b=h/2.2;contact(g,0,1,a*.8,4,.5);K.brick(g,-a/2,-b,a,b,{col:'#A68E86',col2:'#D9C6B4',size:[11,5.6],rnd:SN.rng(X)});g.fillStyle=lin(g,-a/2,0,a/2,0,[0,'rgba(255,240,210,.18)'],[.5,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.42)']);g.fillRect(-a/2,-b,a,b);shape(g,rd(-a/2-2.6,-b-5,a+5.2,6,1),-a/2-2,-b-5,a+4,6,{col:'#CDB7A6',lw:.7});shape(g,rd(-a/2-1.6,-5,a+3.2,6,.8),-a/2-1,-5,a+2,6,{col:'#B9A294',lw:.7});K.lamp(g,-7.4,-b-26,14.8,22,{kind:'lantern',col2:'#8E7A5A',shadow:false})})};
const pan=x=>thing('pot')(x,0,0,2.1);
Z.s01=[
{ music:'tender',loop:'rain',fx:'rain',move:{zoom:1.09,at:[200,250],dur:18},
  light:{amb:'#9C97C6',pools:[[78,96,150,'#FFC98A',.95],[322,96,150,'#FFC98A',.95],[200,390,150,'#FFB978',.5],[200,160,120,'#FFE0B0',.95],[200,102,30,'#FFFFFF',.9]],glow:[[78,92,58,'#FF9A45',.75],[322,92,58,'#FF9A45',.75],[200,160,110,'#FF9A45',.5],[200,102,40,'#FFC066',.7]],vig:.5},
  back:{paint:[x=>{sky(x,['#333B7A','#7A68A8','#E0A09A'],290);for(const[a,b,k]of[[70,46,1.5],[250,26,1.9],[380,80,1.4],[150,104,1.2]])cloud(x,a,b,k,'#6A6496','#4A4A80',.75);
      path(x,'M-14 262Q80 214 200 218T414 250V474H-14z',lin(x,0,214,0,380,[0,'#5B7A6A'],[1,'#3E5A58']));S.trees(x,[[112,232,34],[288,230,36],[62,250,46],[344,250,48],[20,268,54],[388,270,56]],'#4C6A62');S.manor(x,200,214,1.24);
      path(x,'M188 214h24L262 380H138z',lin(x,0,214,0,380,[0,'#C9A98E'],[1,'#8E7A84']))},
    x=>{/* walls, road, reflections */
      for(const s of[0,1])at(x,s?346:-20,372,2.2,g=>K.brick(g,0,-52,36,52,{col:'#8E7A80',col2:'#B9A8A4',size:[11,5.6],rnd:SN.rng(s+2)}));at(x,0,368,2.4,g=>K.tiles(g,-6,0,172,46,{col:'#8D8398',col2:'#7B7490',size:12,rnd:SN.rng(8)}));
      for(const[a,b,w,h,c]of[[78,404,30,60,'#FFC07A'],[322,404,30,60,'#FFC07A'],[200,392,60,30,'#D9A6B0']]){x.fillStyle=lin(x,0,b-h/2,0,b+h,[0,al(c,.5)],[1,al(c,0)]);for(let i=0;i<9;i++){const y=b-h/2+i*h/7;x.fillRect(a-w/2*(1+sin(i*2.3)*.3),y,w*(1+cos(i*1.7)*.3),2.6)}}
      for(const[a,b,w]of[[132,432,38],[286,420,28],[210,456,44]]){el(x,a,b,w,w*.17,'rgba(190,196,236,.4)','rgba(255,255,255,.28)',.8)}},
    x=>{post(x,78,378,50,236);post(x,322,378,50,236);x.save();x.translate(0,374);ironGate(x,106,92,132,1);ironGate(x,202,92,132,-1);x.restore();for(const s of[-1,1])at(x,200+s*17,316,1,g=>{path(g,star(0,0,15,.46),lin(g,0,-15,0,15,[0,'#FFE9A8'],[1,'#C98F36']),'#3A3352',1.8)})}]},
  cast:[{who:'dashaBack',x:200,y:434,k:2,tool:'suitcase'}],
  live(x,T){},over(x,T){/* drops leap off the stones */const s=spr('splash',14,8,7,6,g=>path(g,'M-5 0Q-4 -4 -5.6 -5M0 0V-6M5 0Q4 -4 5.6 -5',null,'rgba(225,236,255,.85)',1),3);for(let i=0;i<14;i++){const u=(T.t*1.7+i*.37)%1,n=Math.floor(T.t*1.7+i*.37);SN.put(x,s,(i*71+n*53)%400,386+(i*29+n*17)%74,{sx:.5+u,sy:1-u*.5,a:1-u})}},
  front(x){for(const[a,b,l,r,o]of[[-16,-6,120,.42,0],[-10,36,84,.16,1]]){x.save();x.translate(a,b);x.rotate(r);path(x,`M0 0Q${l*.5} -8 ${l} 4`,null,'#2E2444',7);const R=SN.rng(o+3);for(let i=0;i<15;i++)K.leaf(x,10+l*i/15,(R()-.5)*16,30,15,{rot:R()*2.4-.6,col:'#3E5E62'});x.restore()}} },
{ loop:'rain',fx:'rain',sfx:[[.6,'cry'],[1.5,'crash',{v:.5}]],move:{pan:[0,-7],zoom:1.03},
  light:{amb:'#A8A2D2',pools:[[262,100,170,'#FFE3BC',1],[262,100,90,'#FFFFFF',.8],[210,300,150,'#FFC98A',.55],[70,390,130,'#FFC98A',.6]],glow:[[262,106,110,'#FF9A45',.4]],vig:.4},
  back:{paint:[x=>{S.stucco(x,{col:'#E9CFB4'});at(x,0,0,2.4,g=>{/* storey line, pipe, ivy */
      K.box(g,-6,92,172,6,{col:'#D9BFA4',r:0});shape(g,rd(12,-6,5.4,180,1),12,-6,5.4,180,{col:'#8C9AA6',side:true,lw:.6});for(const y of[30,84,140])rr(g,10.6,y,8.2,3,.8,'#6E7A88','#4A5262',.4);
      const R=SN.rng(77);for(let i=0;i<210;i++){const u=R(),a=134+R()*34-u*6,b=-8+u*160;if(a>124+Math.abs(R())*20)K.leaf(g,a,b,7+R()*4,5.4,{rot:R()*TAU,col:mix('#4F8A56','#8FB56A',R()),back:R()<.4,line:'#2F5A44',lw:.3})}})},
    x=>{/* the window, open and very lit */
      fill(x,rad(x,262,100,130,[0,'#FFF6CC'],[.5,'#FFD88C'],[1,'#EFA455']),194,34,136,150);at(x,194,34,2.4,g=>{g.save();g.beginPath();g.rect(0,0,56.6,62.5);g.clip();K.wall(g,0,0,57,62,{col:'#F0C9A0',motif:'flower',rail:0,skirt:0,rnd:SN.rng(3)});g.fillStyle='rgba(255,226,150,.35)';g.fillRect(0,0,57,63);K.lamp(g,8,0,13,15,{kind:'pendant',col2:'#A87632'});K.frame(g,36,10,15,18,{pic:'portrait',tilt:.16});g.restore()});
      for(const s of[0,1])at(x,s?336:188,30,2.4,g=>{const X=s?0:-22;K.box(g,X,0,22,64,{col:'#6E9A9A',mat:'paint',r:1});for(let i=0;i<9;i++){rr(g,X+3,5+i*6.4,16,3.6,.6,lin(g,0,5+i*6.4,0,9+i*6.4,[0,'#8FB6B4'],[1,'#527E80']))}});
      at(x,194,34,2.4,g=>{for(const[a,b,w,h]of[[-3.4,-4,63.6,4.6],[-3.4,-4,4,71],[56.4,-4,4,71]])shape(g,rd(a,b,w,h,.8),a,b,w,h,{col:'#FFF3DF',lw:.6})})},
    x=>{at(x,0,418,2.4,g=>K.grass(g,-6,0,172,26,{col:'#6E9A66',rnd:SN.rng(5)}));for(const[a,w,h]of[[250,96,50],[334,104,64]])at(x,a,432-h,2.4,g=>K.bush(g,0,0,w/2.4,h/2.4,{col:'#5E8E5E',flowers:'#F3D3DA',rnd:SN.rng(a)}))}]},
  cast:[{who:'max',x:300,y:206,k:2.1,dir:-1,anim:'cheer',face:'laugh',clip:[195,30,134,153],z:1},{who:'gloria',x:238,y:252,k:2.25,dir:1,anim:'idle',face:'smile',clip:[195,30,134,153],z:.5},
    {who:'guest4',x:T=>190+sin(T.t*1.7)*4,y:T=>436-7*sin(T.t*.9),k:2.1,dir:1,anim:'climb',ph:T=>T.t*2.6,face:'worry',look:[.2,-1],rot:T=>sin(T.t*1.7+.5)*.035,z:20,shadow:false},
    {who:'dasha',x:62,y:448,k:2.1,dir:1,anim:'idle',face:'o',look:[.7,-1],tool:'suitcase',outfit:{coat:true,kerchief:'dots'},z:30}],
  props:[{z:4,x:0,y:0,draw(x){at(x,186,182,2.4,g=>{const s=spr('sill',70,8,35,4,q=>shape(q,rd(-33,-2.6,66,5.4,1),-33,-2.6,66,5.4,{col:'#FFF3DF',lw:.7,dark:.2}));SN.put(g,s,31.6,2)})}},
    {z:15,x:0,y:0,draw(x,T){/* three sheets and two good intentions */const c=['#F6EEF4','#F7C6D3','#F6EEF4','#BFDDE8','#F6EEF4','#F2D9A0'];for(let i=5;i>=0;i--){const u=i/6,X=q=>222-q*30+sin(T.t*1.7-q*1.4)*q*6,a=X(u),b=X(u+.167),y=184+u*234;const s=spr('sheet'+i,30,46,15,3,g=>{shape(g,`M-4 0Q-9 16 -5.4 36H5.4Q9 16 4 0z`,-9,0,18,36,{col:c[i],lw:1.3,ink:1,tex(){folds(g,[[0,2,-2,34,3],[2,4,4,34,2]],c[i],.4)}})});SN.put(x,s,a,y,{rot:-Math.atan2(b-a,37)});if(i)el(x,a,y+1,7.4,5.6,c[i],INK,1.6)}}},
    {z:40,x:0,y:0,draw(x,T){/* the saucepan leaves too */const u=((T.t+1.1)%3.4)/1.5;if(u<1){x.translate(lerp(286,72,u),lerp(110,560,u*u)-190*sin(u*PI)*.55);x.rotate(-u*8);pan(x)}}}] },
{ sfx:[[.5,'thud'],[1,'button']],move:{zoom:1.06,at:[205,300]},
  light:{amb:'#E9D3CC',pools:[[96,70,150,'#FFD9A0',.6],[300,90,170,'#FFD9A0',.6],[200,440,190,'#FFE3B0',.55]],glow:[[112,86,50,'#FF9A45',.4],[330,60,54,'#FF9A45',.35]],vig:.42},
  back:{paint:[x=>S.hall(x),x=>S.hallThings(x)]},
  live(x,T){/* half a chandelier still hopes */const a=sin(T.t*1.5)*.09;x.save();x.translate(212,-14);x.rotate(a);SN.put(x,chand(1),0,0);x.restore();if(T.t%2.2<.24)for(let i=0;i<3;i++)spark(x,232+a*-90+i*9,78+i*7,.5+i*.2,.9,i)},
  cast:[{who:'rex',x:318,y:366,k:2.75,dir:-1,anim:'shout',face:'joy',tool:'megaphone'},{who:'gloria',x:212,y:386,k:3,dir:1,anim:'cheer',t:0,face:'joy',sy:T=>1+.008*sin(T.t*2.2)},{who:'max',x:112,y:404,k:2.9,dir:1,anim:'idle',face:'sly',look:[1,-.2]}],
  props:[{z:403,x:74,y:330,draw(x,T){x.rotate(-.42+sin(T.t*2)*.03);x.scale(1.15,1.15);SN.put(x,chand(0),0,-50)}}] },
{ loop:'rain',move:{zoom:1.05,at:[150,300]},
  light:{amb:'#7A74AE',pools:[[222,170,260,'#FFCB8E',1],[222,140,130,'#FFEBC4',.9],[200,380,200,'#FFC384',.8]],glow:[[222,132,100,'#FF9A45',.7],[222,132,24,'#FFF0C8',.95]],vig:.55},
  back:{paint:x=>S.attic(x,{things(g,fy){S.door(g,126,62,24,fy-62,{knob:.16});for(const[a,b,w,h,c]of[[96,fy+3,20,16,'#C9A173'],[99,fy-13,15,13,'#D6B07E'],[116,fy+4,11,20,'#B98A5E']]){contact(g,a+w/2,b,w*.6,2,.4);K.box(g,a,b-h,w,h,{col:c,r:.8});g.fillStyle='rgba(255,240,205,.6)';g.fillRect(a,b-h*.62,w,2)}S.cot(g,14,fy+13,70);K.box(g,80,fy+1,15,14,{col:'#C9A173',r:.8,shadow:true});}})},
  cast:[{who:'dasha',x:126,y:350,k:2.5,dir:1,anim:'write',sit:true,face:T=>T.t%5>3.2?'tired':'calm',outfit:{kerchief:'dots'}}],
  props:[{z:330,x:0,y:0,draw(x,T){bulb(x,222+sin(T.t*.8)*3,116,2.5)}},{z:430,x:330,y:432,draw(x){x.drawImage(caseSprite().c,-46,-74,92,80)}},{z:345,x:218,y:318,draw(x){thing('mug')(x,0,0,1)}},{z:352,x:148,y:304,draw(x,T){SN.put(x,letterS(),0,0,{rot:-.14+sin(T.t*2)*.01})}}],
  over(x,T){steam(x,218,302,T,.7,.7)} },
{ music:'comic',sfx:'paper',move:{zoom:1.05,at:[270,330]},tod:0,
  light:{amb:'#F3E8EC',pools:[[90,60,230,'#FFFFFF',1],[260,390,200,'#FFF8E4',.9]],vig:.3},
  back:{paint:x=>at(x,-150,-96,1.36,g=>{S.attic(g,{night:0,win:[74,60],line:126,things(q,fy){S.door(q,122,62,26,fy-62,{knob:.16});const a=99;contact(q,a+9,fy+3,12,2,.4);K.box(q,a-6,fy-14,20,17,{col:'#C9A173',r:.8});q.fillStyle='rgba(255,240,205,.6)';q.fillRect(a-6,fy-8,20,2)}});pane(g,206,330,64,64,.7,'#FFF0C8',.55)})},
  cast:[{who:'dasha',x:112,y:430,k:3.5,dir:1,anim:'hips',face:T=>T.t>1.9?'sly':'smile',look:[1,.55]}],
  props:[{z:440,x:296,y:440,draw(x){x.drawImage(caseSprite().c,-74,-119,148,129)}},{z:441,x:0,y:0,draw(x,T){form(x,294,328,2.5,-.07)}}],
  over(x,T){L.air;for(let i=0;i<9;i++){const u=(i*.381+T.t*.02)%1;SN.put(x,L.mote(),90+u*170+sin(T.t*.5+i)*8,70+u*270,{a:.6*sin(u*PI),sx:1.3,sy:1.3})}} }];
const letterS=()=>spr('letterS',60,50,30,25,g=>{shape(g,'M-24 -18L25 -20L23 18L-22 20z',-24,-20,49,40,{col:'#FFFDF4',ink:1,lw:2});for(let i=0;i<5;i++)path(g,`M-17 ${-10+i*6}q8 -2.4 16 0t${i===4?4:16} 0`,null,'#5B7FD0',1.4)});
const caseSprite=()=>{const s=spr('bigcase',36,32,18,29.6,g=>suitcase(g,0,0,1));if(!s.c)SN.put(document.createElement('canvas').getContext('2d'),s,0,0);return s};
/* the chandelier in two halves: 1 hangs, 0 is in Max's hands */
const chand=h=>spr('chand'+h,150,130,75,6,g=>{const G='#E2B45C',s=h?1:-1;if(h){path(g,'M0 -6V52',null,INK,4);path(g,'M0 -6V52',null,G,2.2)}K.metal(g,h?-7:-7,50,14,18,{col:G,r:5,ink:1,lw:1.2});
  for(const[a,y]of h?[[22,78],[46,68],[-20,82]]:[[-24,76],[-46,66]]){path(g,`M0 62Q${a*.5} ${y+16} ${a} ${y}`,null,INK,5);path(g,`M0 62Q${a*.5} ${y+16} ${a} ${y}`,null,G,2.8);K.metal(g,a-7,y-3,14,5,{col:G,r:2,ink:1,lw:1});rr(g,a-2.6,y-17,5.2,14,1,'#FFFAF0',INK,1);if(h)path(g,`M${a} ${y-30}q6 8 0 13q-6 -5 0 -13z`,rad(g,a,y-20,9,[0,'#FFF6D0'],[.6,'#FFB03A'],[1,'#F07F3A']))}
  for(const[a,b]of h?[[8,76],[30,88],[-12,90],[46,80]]:[[-12,82],[-34,86],[-46,78]]){path(g,`M${a} ${b}l3.6 7l-3.6 6l-3.6 -6z`,lin(g,a-4,b,a+4,b+12,[0,'#fff'],[.5,'#BFE6F2'],[1,'#7FB4CE']),INK,.9)}
  if(!h)path(g,'M6 50l5 6l-4 5l5 7',null,INK,1.4)});

/* the front hall: a staircase meant for entrances */
S.hall=(x,o={})=>{const z=2.4,l=o.line||306;room(x,{z,line:l,wall:{col:o.col||'#E8C9A6',motif:'damask',rail:26},floorKind:'tiles',floor:{col:'#F3E7D8',col2:'#D9A79A',size:19}});
  const y0=l+4,y1=o.top||146,n=13,cx=o.cx||206,hw=u=>lerp(118,62,u);x.save();
  /* landing with a tall window or a portrait */
  x.fillStyle=lin(x,0,y1-120,0,y1,[0,'#C9A283'],[1,'#DDBB98']);path(x,`M${cx-72} ${y1}V${y1-112}Q${cx} ${y1-168} ${cx+72} ${y1-112}V${y1}z`,x.fillStyle,al('#7E4B3A',.5),1.4);
  for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,a=lerp(y0,y1,1-(1-u)*(1-u)*.42-.58*(1-u)),b=lerp(y0,y1,1-(1-v)*(1-v)*.42-.58*(1-v)),w=hw(u),h=a-b,c=mix('#C99A6C','#E3BD90',i/n);
    x.fillStyle=lin(x,0,b,0,a,[0,lt(c,.3)],[.44,lt(c,.12)],[.48,dk(c,.2)],[1,dk(c,.04)]);x.fillRect(cx-w,b,w*2,h+.4);const q=w*.62,r='#B9435A';x.fillStyle=lin(x,0,b,0,a,[0,lt(r,.18)],[.44,lt(r,.04)],[.48,dk(r,.26)],[1,dk(r,.06)]);x.fillRect(cx-q,b,q*2,h+.4);
    for(const s of[-1,1]){x.fillStyle='#E2B45C';x.fillRect(cx+s*(q-4)-.8,b,1.6,h)}x.fillStyle='rgba(255,246,220,.5)';x.fillRect(cx-w,b,w*2,.8);x.fillStyle=lin(x,cx-q,0,cx+q,0,[0,'#A87632'],[.4,'#F3D48E'],[1,'#A87632']);x.fillRect(cx-q-2,b+h*.46,q*2+4,1.2)}
  for(const s of[-1,1]){const A=cx+s*118,B=cx+s*62,c='#A06A47';for(let i=0;i<=9;i++){const u=i/9,X=lerp(A,B,u),Y=lerp(y0,y1,1-(1-u)*(1-u)*.42-.58*(1-u)),h=lerp(58,34,u);x.strokeStyle=dk(c,.4);x.lineWidth=lerp(7,3.4,u);x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y-h);x.stroke();x.strokeStyle='#F6E4CC';x.lineWidth=lerp(4.6,2,u);x.stroke()}
    let d='';for(let i=0;i<=9;i++){const u=i/9;d+=(i?'L':'M')+lerp(A,B,u)+' '+(lerp(y0,y1,1-(1-u)*(1-u)*.42-.58*(1-u))-lerp(58,34,u))}path(x,d,null,dk(c,.5),9);path(x,d,null,c,6.4);x.save();x.translate(0,-1.6);path(x,d,null,'rgba(255,226,180,.7)',1.4);x.restore();
    contact(x,A,y0+4,17,6,.45);shape(x,rd(A-9,y0-72,18,76,2),A-9,y0-72,18,76,{col:c,side:true,lw:1.2});el(x,A,y0-80,11,11,rad(x,A-4,y0-84,16,[0,'#FFF3C8'],[.5,'#E2B45C'],[1,'#9A6A2C']),dk(c,.5),1.2)}
  x.restore()};
S.hallThings=x=>{at(x,146,40,2.4,g=>win(g,8,0,34,42,()=>{fill(g,lin(g,0,0,0,42,[0,'#3A427E'],[1,'#8C82BE']),0,-20,60,70);const R=SN.rng(3);for(let i=0;i<34;i++){const a=8+R()*34,b=R()*42;path(g,`M${a} ${b}l-.7 3`,null,'rgba(224,236,255,.7)',.45)}},{kind:'arch',col:'#F3E3CC'}));for(const a of[26,324])at(x,a,52,2.4,g=>K.lamp(g,0,0,15,19,{kind:'sconce'}));at(x,328,128,2.4,g=>{K.frame(g,0,0,24,30,{pic:'portrait',tilt:.1})});at(x,18,158,2.4,g=>K.frame(g,0,0,17,20,{pic:'hills',tilt:-.05}));at(x,342,300,2.4,g=>{K.plant(g,-2,-42,26,52,{kind:'palm',pot:'#C9876A',rnd:SN.rng(2)})})};

/* ================= 2. s02 The scarf ================= */
const scarfFly=(x,X,Y,rot,k,t)=>{x.save();x.translate(X,Y);x.rotate(rot);x.scale(k,k);const n=9,w=30,h=8;for(const[o,c,l]of[[0,INK,2.6],[0,0,0]]){x.beginPath();for(let i=0;i<=n;i++){const u=i/n,a=-w/2+u*w,b=sin(u*6+t*5)*3.2*u;x[i?'lineTo':'moveTo'](a,b-h/2)}for(let i=n;i>=0;i--){const u=i/n,a=-w/2+u*w,b=sin(u*6+t*5)*3.2*u;x.lineTo(a,b+h/2)}x.closePath();if(l){x.strokeStyle=c;x.lineWidth=l;x.lineJoin='round';x.stroke()}else{x.fillStyle='#8ED0D6';x.fill();x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=.9;x.beginPath();for(let i=1;i<n;i++){const u=i/n,a=-w/2+u*w,b=sin(u*6+t*5)*3.2*u;x[i>1?'lineTo':'moveTo'](a,b-1.4)}x.stroke();x.strokeStyle='rgba(47,120,140,.5)';x.beginPath();for(let i=1;i<n;i++){const u=i/n,a=-w/2+u*w,b=sin(u*6+t*5)*3.2*u;x[i>1?'lineTo':'moveTo'](a,b+1.8)}x.stroke();for(let i=0;i<4;i++){x.strokeStyle='#8ED0D6';x.lineWidth=1.2;const b=sin(6+t*5)*3.2;x.beginPath();x.moveTo(w/2,b-3+i*2);x.lineTo(w/2+4,b-3+i*2+sin(t*7+i));x.stroke()}}}x.restore()};
Z.s02=[
{ music:'night',tod:1,sfx:[[.4,'gloria',{v:.5}],[2.3,'fabric']],move:{pan:[8,0],zoom:1.03},still:2.5,
  back:{place:'mansion',at:[106,139],zoom:2.78,hide:['activity'],live:0},
  cast:[{who:'coco',x:322,y:234,k:2.6,dir:1,anim:T=>T.t<1?'cheer':'wave',face:T=>T.t<2.6?'joy':'o',look:[1,.2],clip:[250,60,140,146],z:20,shadow:false},
    {who:'gloria',x:480,y:412,from:[120,412],at:.6,dur:3.4,k:3.2,dir:1,go:'run',anim:'idle',before:'hug',face:'joy',outfit:{coat:'evening'},z:392}],
  props:[{z:300,x:0,y:0,draw(x,T){const u=N(1.5,3.1,T.t);if(u<=0)return;const e=io(u),X=lerp(210,150,e)+sin(u*7)*16*(1-u),Y=lerp(250,424,u*u*.6+u*.4);if(u<1)scarfFly(x,X,Y,-.3+sin(u*8)*.4,2.4,T.t);else thing('scarf')(x,X,Y+4,2.7)}}],
  over(x,T){for(let i=0;i<3;i++){const u=N(.9+i*.5,2.6+i*.5,T.t);if(u>0&&u<1)heart(x,lerp(262,318,u)+i*8,lerp(230,110,u)-i*4,1.2,sin(u*PI),.2*sin(T.t*3+i))}} },
{ tod:1,sfx:[[.6,'snore',{v:.4}]],move:{zoom:1.06,at:[150,330]},still:3,
  light:{amb:'#7672B4',pools:[[326,190,170,'#FFD9A8',1],[318,330,130,'#FFC384',.8],[96,90,90,'#E8ECFF',.8],[210,370,170,'#C8CCFF',.7]],glow:[[330,150,90,'#FF9A45',.35]],vig:.5},
  back:{paint:x=>{room(x,{z:2.4,line:262,wall:{col:'#BCDFE3',motif:'flower',rail:24},floor:{col:'#D9A066'}});at(x,284,44,2.4,g=>S.door(g,0,0,34,91,{open:lin(g,0,0,0,91,[0,'#FFE9B8'],[1,'#F0BE7E'])}));pane(x,262,262,84,180,-.35,'#FFD9A0',.5,1,1);at(x,46,40,2.4,g=>win(g,0,0,42,40,()=>{fill(g,lin(g,0,0,0,40,[0,'#3A4690'],[1,'#8C88D0']),0,0,42,40);moon(g,29,12,4.6,{half:1});for(const[a,b]of[[12,8],[16,24],[25,26],[34,28]])el(g,a,b,.7,.7,'#FFF6D8')},{curtain:'#D98AA0'}))}},
  cast:[{who:'dasha',x:318,y:318,k:2.05,dir:1,anim:'tiptoe',ph:T=>T.t*1.1,face:'calm',look:[-1,.2],tool:'mug',z:10},{who:'coco',x:190,y:400,k:4.5,dir:1,anim:'sleep',face:'sleep',z:30,shadow:false}],
  props:[{z:20,x:0,y:0,draw(x){SN.put(x,cribBed(),0,284)}},{z:29,x:0,y:0,draw(x,T){const s=1+.012*sin(T.t*1.5);x.translate(268,402);x.scale(s,1);SN.put(x,scarfNest(),0,0)}},{z:40,x:0,y:0,draw(x){SN.put(x,cribRail(),0,396)}}],
  over(x,T){steam(x,340,236,T,.8,.7);for(let i=0;i<3;i++){const u=(T.t*.28+i/3)%1;SN.put(x,spr('z',14,14,7,7,g=>path(g,'M-4 -4H4L-4 4H4',null,'#FFF6E6',2.2)),296+u*30,340-u*70,{sx:.6+u*.8,sy:.6+u*.8,a:sin(u*PI)*.9})}} }];
/* the cot from close by: mattress and back rail, then the scarf, then the front rail */
const cribBed=()=>SN.spr('scene/cribbed',428,190,14,0,g=>{g.translate(0,-284+0);const c='#E9B8C6';g.translate(0,0);at(g,-20,300,1,q=>{for(let i=0;i<14;i++){const X=26+i*31;shape(q,rd(X,0,9,70,3),X,0,9,70,{col:lt(c,.2),side:true,lw:1.2})}shape(q,rd(-10,-10,470,17,7),-10,-10,470,17,{col:c,lw:1.4})});shape(g,rd(-30,382,470,60,16),-30,382,470,60,{col:'#FFF9F2',lw:1.4,tex(){for(let i=0;i<9;i++)soft(g,`M${10+i*46} 388q8 22 -4 48`,'#C9B0CC',5,.4)}});shape(g,'M-30 404Q60 386 130 410Q118 440 120 480H-30z',-30,390,160,90,{col:'#A5D8D0',lw:1.3,tex(){folds(g,[[40,404,30,470,9],[84,404,90,470,8]],'#A5D8D0',.5)}})},2.4);
const cribRail=()=>SN.spr('scene/cribrail',428,100,14,0,g=>{g.translate(0,-374);const c='#E9B8C6';for(let i=0;i<9;i++){const X=-8+i*52;shape(g,rd(X,424,14,70,4),X,424,14,70,{col:lt(c,.16),side:true,lw:1.5})}shape(g,rd(-30,414,470,21,9),-30,414,470,21,{col:c,lw:1.6})},2.4);
const scarfNest=()=>S.nest();

/* ================= 3. s03 The towel ================= */
S.garden=(x,o={})=>{sky(x,o.sky||'dusk',300,{stars:o.stars});if(o.moon)moon(x,...o.moon);S.trees(x,[[330,250,60],[392,262,70],[20,262,66]],o.tree||'#5C5C86');
  if(o.house!==0)at(x,-26,280,2.2,g=>{K.concrete(g,0,-134,68,134,{col:'#E6CFB8',marks:0});shape(g,'M-10 -132H74V-140H-10z',-10,-140,84,8,{col:'#B65F48',lw:.7});const w=o.win||[24,-92,28,34];win(g,...w,()=>{fill(g,rad(g,w[0]+14,w[1]+14,40,[0,'#FFF6CC'],[.6,'#FFD27A'],[1,'#E9963F']),w[0],w[1],w[2],w[3]);if(o.inWin)o.inWin(g,w)})});
  at(x,0,280,2.2,g=>K.grass(g,-7,-4,196,96,{col:o.grass||'#7FA468',rnd:SN.rng(15),flowers:'#DCE6BE'}))};
const hedgeS=(k,w,h,o={})=>SN.spr('scene/hedge'+k,w,h+30,0,24,g=>{S.hedge(g,0,0,w,h,o.z||3,o.col,o.fl)},2.4);
const towel=(w,h)=>spr('towel'+w,w+16,h+14,w/2+8,6,g=>K.cloth(g,-w/2,0,w,h,{col:'#F7E3C8',col2:'#E4668E',pattern:'stripe',step:5,flare:1,hem:'flat',ink:1,lw:1.2}));
Z.s03=[
{ music:'sneaky',tod:.9,sfx:[[1,'sneeze']],move:{pan:[6,0],zoom:1.04},
  light:{amb:'#B090B4',pools:[[56,112,60,'#FFFFFF',1],[56,120,170,'#FFD9A8',1],[120,340,130,'#FFC384',.5]],glow:[[34,108,60,'#FF9A45',.45]],vig:.4},
  back:{paint:x=>{S.garden(x,{});at(x,140,268,2.4,g=>{/* the hose, tired */for(const r of[12,8.6]){path(g,`M${-r} 0a${r} ${r*.4} 0 1 0 ${2*r} 0a${r} ${r*.4} 0 1 0 ${-2*r} 0`,null,'#2F5A44',3.6);path(g,`M${-r} 0a${r} ${r*.4} 0 1 0 ${2*r} 0a${r} ${r*.4} 0 1 0 ${-2*r} 0`,null,'#5AA85C',2.2)}})}},
  cast:[{who:'tim',x:296,y:T=>404-10*out(N(1.1,1.7,T.t)),k:2.7,dir:-1,anim:'idle',face:T=>T.t<1.1?'worry':T.t<3?'o':'smile',look:T=>T.t<1.1?[0,-.4]:[-1,.1],outfit:{wet:1},z:10,shadow:false},
    {who:'dasha',x:130,y:424,k:3,dir:1,anim:'hang',face:'sly',look:[1,-.2],shadow:false,z:60}],
  props:[{z:59,x:134,y:452,draw(x){/* the bucket the hose used to end in */SN.put(x,spr('bucketUp',90,60,45,50,g=>{contact(g,0,0,38,7,.5);shape(g,'M-22 -36H22L31 -3Q0 4 -31 -3z',-31,-36,62,40,{col:'#8FB4BE',ink:1,lw:1.7,side:1,tex(){for(const y of[-27,-10])path(g,`M-34 ${y}Q0 ${y+5} 34 ${y}`,null,'rgba(58,70,96,.4)',1.6)}});shape(g,'M-23 -37Q0 -42 23 -37Q0 -32 -23 -37z',-23,-41,46,9,{col:'#B4D2D8',ink:1,lw:1.5});path(g,'M-30 -4Q0 12 30 -4',null,INK,3.2);path(g,'M-30 -4Q0 12 30 -4',null,'#D9DEE6',1.4)}),0,0)}},{z:20,x:176,y:286,draw(x){SN.put(x,hedgeS('a',250,200),0,0)}},{z:30,x:0,y:0,draw(x,T){x.translate(208,280+sin(T.t*1.4));SN.put(x,towel(22,24),0,0,{sx:2.7,sy:2.7})}},{z:80,x:0,y:0,draw(x){SN.put(x,hedgeS('b',150,90,{col:'#4F7E50'}),288,412)}}],
  over(x,T){const s=spr('dropb',8,10,4,5,g=>path(g,'M0 -4Q3 1 0 3.4Q-3 1 0 -4z','#BDE6F6','#4D9CC4',.8));for(let i=0;i<5;i++){const u=(T.t*.6+i*.23)%1;SN.put(x,s,266+i*16,250+u*u*46,{a:1-u})}} },
{ tod:.9,sfx:'paper',move:{zoom:1.06,at:[190,220]},
  light:{amb:'#C0A2BC',pools:[[190,210,170,'#FFD9A8',.9]],vig:.42},
  back:{paint:x=>{sky(x,'dusk',210);S.trees(x,[[60,100,60],[340,110,70]],'#5C5C86');S.hedge(x,-20,86,440,400,4.2,'#5E8E56')}},
  cast:[{who:'tim',x:332,y:196,k:3,dir:-1,anim:'idle',face:'smile',clip:[200,0,220,118],shadow:false,look:[-1,.6],z:1,when:T=>T.t>1.4,y:T=>232-46*out(N(1.4,2.1,T.t))}],
  props:[{z:0,x:0,y:0,draw(){}},{z:10,x:176,y:118,draw(x,T){const a=sin(T.t*1.2)*.02;x.rotate(a);SN.put(x,towel(40,46),0,0,{sx:3.4,sy:3.4})}},
    {z:12,x:182,y:170,draw(x,T){x.rotate(-.05+sin(T.t*1.2+.4)*.025);SN.put(x,noteS(),0,0)}},{z:15,x:0,y:0,draw(x,T){for(const s of[-1,1]){x.save();x.translate(182+s*34,168);SN.ui.peg?SN.ui.peg(x,0,0,.9,s*.08):0;x.restore()}}}],
  over(x,T){const s=spr('dropb',8,10,4,5,g=>path(g,'M0 -4Q3 1 0 3.4Q-3 1 0 -4z','#BDE6F6','#4D9CC4',.8));for(const[i,a]of[122,150,206,236].entries()){const u=(T.t*.7+i*.31)%1;SN.put(x,s,a,282+u*u*120,{sx:1.5,sy:1.5,a:1-u*u})}} },
{ tod:1,sfx:[[1.4,'purr',{v:.3}]],move:{zoom:1.05,at:[230,250]},
  light:{amb:'#8580BC',pools:[[62,96,70,'#FFFFFF',1],[62,110,160,'#FFD9A8',1],[232,250,170,'#C8D0FF',.6],[232,240,80,'#FFE6C0',.45]],glow:[[52,118,60,'#FF9A45',.4]],vig:.5},
  back:{paint:x=>S.garden(x,{sky:'night',moon:[318,64,22],tree:'#39427A',grass:'#6C8E72',win:[20,-104,34,44],inWin(g,w){SN.cast.draw(g,'dasha',w[0]+17,w[1]+66,{k:.98,t:3,anim:'write',face:'smile',shadow:false,look:[.6,.4]})}})},
  cast:[{who:'tim',x:236,y:424,k:3.5,dir:1,anim:'idle',face:T=>T.t>3?'joy':'calm',look:[0,-1],z:10,shadow:false}],
  props:[{z:20,x:-20,y:292,draw(x){SN.put(x,hedgeS('d',440,190),0,0)}},{z:12,x:236,y:282,draw(x){SN.put(x,wrap(),0,0)}},
    {z:14,x:236,y:T=>205+sin(T.t*2.2)*.9,draw(x,T){SN.put(x,robin(),14,-2,{sx:sin(T.t*.7)>.6?-2.2:2.2,sy:2.2})}}],
  over(x,T){for(let i=0;i<7;i++){const a=i*57+20,b=280+((i*83)%120),f=.5+.5*sin(T.t*1.6+i*2.1);SN.put(x,L.mote(),a+sin(T.t*.6+i)*16,b+cos(T.t*.5+i)*9,{sx:2.4,sy:2.4,a:f*.9})}} }];
const noteS=()=>spr('noteT',92,66,46,4,g=>{shape(g,'M-40 0L41 -2L38 52L-37 55z',-40,-2,81,57,{col:'#FFFCEB',line:'#B8A27E',lw:1});g.fillStyle='rgba(90,130,180,.25)';for(let i=0;i<5;i++)g.fillRect(-36,10+i*9,72,.7);for(const[y,w]of[[9,40],[18,60],[27,50]]){let d='M-32 '+y;for(let i=0;i<w/4;i++)d+=`q1 ${i%3?-5:-7} 2 0t2 0`;path(g,d,null,'#3D5A2E',1.5)}path(g,'M6 41q4 -9 7 0t7 -2q3 -6 5 1l8 -2',null,'#3D5A2E',1.6);path(g,'M-28 45q6 -10 12 -2q-6 6 -12 2zM-28 45l12 -2','#8FB56A','#3D5A2E',.9)});
/* the towel as a scarf, and a robin who has always lived here */
const wrap=()=>spr('wrap',120,64,60,26,g=>{shape(g,'M-44 -12C-24 8 24 8 44 -12C52 -2 50 14 38 20C16 32 -16 32 -38 20C-50 14 -52 -2 -44 -12z',-50,-12,100,42,{col:'#F7E3C8',ink:1,lw:2.6,tex(){for(let i=-6;i<7;i++)path(g,`M${i*9-4} -14Q${i*8.4} 14 ${i*7.4} 34`,null,'rgba(228,102,142,.75)',4);folds(g,[[-20,2,-24,30,7],[16,4,20,30,7]],'#F7E3C8',.5)}})});
const robin=()=>spr('robin',26,24,13,22,g=>{path(g,'M-2 -1v-3M2 -1v-3',null,INK,1);shape(g,'M-11 -8L-6 -10C-6 -16 -1 -20 4 -18C9 -17 9 -11 7 -7C5 -3 -3 -2 -6 -6z',-11,-20,20,18,{col:'#8E6A52',ink:1,lw:1.1});shape(g,'M2 -14C6 -15 8.4 -12 7 -7.6C5.4 -4.4 1 -4.4 0 -7C-.4 -10 0 -13 2 -14z',0,-15,8,11,{col:'#E9673F',line:0});path(g,'M8 -14.4l4 1l-3.6 1.4z','#F2B632',INK,.7);el(g,4.6,-15,1,1.1,INK);el(g,4.3,-15.4,.35,.35,'#fff')});
/* ================= 4. s04 The Golden Comet ================= */
/* a stage: curtain, boards, footlights. o.col curtain, o.open 0..1 */
S.stage=(x,o={})=>{const c=o.col||'#5B3A8C',l=o.line||318,z=2.4;fill(x,lin(x,0,-M,0,l,[0,o.dark||'#2A1E4A'],[1,o.dark2||'#4A3478']),-M,-M,W+2*M,l+M);if(o.scene)o.scene(x);
  at(x,0,0,z,g=>K.boards(g,-6,l/z,172,(H+M-l)/z,{col:o.floor||'#B07F56',n:13,rnd:SN.rng(41)}));x.fillStyle=lin(x,0,l,0,l+26,[0,'rgba(43,16,60,.5)'],[1,'rgba(43,16,60,0)']);x.fillRect(-M,l,W+2*M,26);
  const w=o.wing||78;for(const s of[0,1]){x.save();if(s){x.translate(W,0);x.scale(-1,1)}const d=`M-20 -20H${w+20}C${w+8} 120 ${w-14} 210 ${w-34} ${l-60}Q${w-10} ${l-20} ${w-6} ${l+14}H-20z`,p=path(x,d,lin(x,-20,0,w+20,0,[0,dk(c,.4)],[.3,lt(c,.14)],[.5,dk(c,.12)],[.75,lt(c,.22)],[1,dk(c,.2)]));inside(x,p,()=>{for(let i=0;i<6;i++){const a=-10+i*(w+20)/6;soft(x,`M${a} -20Q${a-6} 160 ${a*.7} ${l+20}`,dk(c,.6),7,.5);soft(x,`M${a+7} -20Q${a} 160 ${(a+7)*.7} ${l+20}`,lt(c,.5),4,.4)}grain(x,-20,-20,w+50,l+50,.5)});path(x,d,null,dk(c,.55),1.6);rr(x,w-60,l-68,48,10,5,lin(x,0,l-68,0,l-58,[0,'#FFE9A8'],[1,'#B9822E']),'#7E5520',1);x.restore()}
  if(o.top!==0){const d=`M-20 -20V54${Array.from({length:5},(_,i)=>`q44 ${i%2?38:44} 88 0`).join('')}V-20z`,p=path(x,d,lin(x,0,-20,0,96,[0,dk(c,.3)],[.6,c],[1,lt(c,.18)]));inside(x,p,()=>{for(let i=0;i<22;i++)soft(x,`M${-10+i*20} -20Q${-6+i*20} 40 ${-14+i*20} 100`,i%2?dk(c,.6):lt(c,.5),5,.4)});path(x,d,null,'#E2B45C',4);path(x,d,null,dk('#E2B45C',.4),1)}};
/* the prize: a comet that has never seen the sky */
const comet=(x,X,Y,k,r=0,G='#F2C14E')=>at(x,X,Y,k,g=>{contact(g,0,0,10,2,.3);shape(g,rd(-9,-7,18,7,1.4),-9,-7,18,7,{col:'#5B2744',ink:1,lw:1.1});shape(g,'M-2 -7C-2 -14 -7 -16 -12 -24C-6 -20 -2 -20 0 -16C2 -22 -2 -28 -6 -34C2 -30 6 -22 3 -7z',-12,-34,18,27,{col:G,ink:1,lw:1.1,side:1});path(g,star(3,-33,9.6,.5),rad(g,0,-36,14,[0,'#FFFBE0'],[.5,G],[1,'#C98A24']),INK,1.2)},r);
const cometS=()=>spr('comet',36,56,18,50,g=>comet(g,0,0,1));
/* a sofa large enough for a family */
S.sofa=(x,X,Y,w,k,c='#C2705E')=>at(x,X,Y,k,g=>{contact(g,0,1,w*.56,6,.5);const h=w/2;shape(g,`M${-h+5} -8V-32Q${-h+5} -41 ${-h+14} -41Q0 -47 ${h-14} -41Q${h-5} -41 ${h-5} -32V-8z`,-h,-46,w,40,{col:c,lw:1,tex(){for(let j=0;j<2;j++)for(let i=0;i<9;i++){const a=-h+14+i*(w-28)/8+(j%2)*6,b=-35+j*8;el(g,a,b,1,1,dk(c,.4));soft(g,`M${a} ${b}l5 6M${a} ${b}l-5 6`,dk(c,.5),1.4,.3)}}});
  shape(g,rd(-h+6,-20,w-12,11,3.4),-h+6,-20,w-12,11,{col:lt(c,.12),lw:.9});shape(g,rd(-h+6,-10,w-12,9,2),-h+6,-10,w-12,9,{col:c,lw:.9});for(const s of[-1,1])shape(g,rd(s>0?h-13:-h,-28,13,27,6),s>0?h-13:-h,-28,13,27,{col:c,lw:1})});
const LOOK=[.05,.25],popc=()=>spr('popcorn',30,34,15,30,g=>{for(let i=0;i<12;i++){const a=-9+(i*5.3)%18,b=-19-(i*3.7)%7;el(g,a,b,3,2.7,rad(g,a-1,b-1,4,[0,'#fff'],[1,'#F2D9A0']),INK,.8)}shape(g,'M-11 -17H11L8 0H-8z',-11,-17,22,17,{col:'#FFF6E6',ink:1,lw:1.2,tex(){for(let i=0;i<4;i++){g.fillStyle='#E4475D';g.fillRect(-10+i*5.6,-18,2.8,20)}}})});
Z.s04=[
{ music:'none',tod:1,sfx:[[.3,'clap',{v:.4}],[2.9,'clap']],delay:.9,move:{zoom:1.05,at:[200,250]},still:1.6,
  light:{amb:'#5E62A2',pools:[[200,330,270,'#CFE6FF',.95],[200,420,150,'#FFFFFF',.7],[66,90,120,'#FFC98A',.45]],glow:[[200,440,150,'#7FC4FF',.42,.3],[60,84,46,'#FF9A45',.3]],vig:.55},
  back:{paint:[x=>{room(x,{z:2.4,line:250,wall:{col:'#F0D9A2',motif:'damask',rail:24},floor:{col:'#CF935A'}});at(x,250,40,2.4,g=>K.frame(g,0,0,38,30,{pic:'portrait'}));at(x,42,48,2.4,g=>K.lamp(g,0,0,20,96,{kind:'floor'}));at(x,130,34,2.4,g=>{K.box(g,0,21,42,3,{col:'#A8744E',r:.6});K.books(g,2,6,24,15,{rnd:SN.rng(4)});K.plant(g,28,6,12,15,{kind:'fern',rnd:SN.rng(3)})})},
    x=>S.sofa(x,200,354,152,2.6)]},
  cast:[{who:'rex',x:78,y:352,k:2.5,dir:1,sit:true,anim:T=>T.l(0)>1.9?'idle':'clap',face:T=>T.l(0)>1.9?'o':'joy',look:LOOK,shadow:false},{who:'ruby',x:134,y:352,k:2.35,dir:1,sit:true,anim:'write',face:T=>T.l(0)>1.9?'flat':'proud',look:LOOK,shadow:false,when:()=>true},
    {who:'gloria',x:204,y:352,k:2.55,dir:1,sit:true,anim:T=>T.l(0)>1.9?'sit':'hug',face:T=>T.l(0)<1.9?'joy':T.l(0)<2.5?'smile':'proud',look:LOOK,outfit:{coat:'evening'},shadow:false,z:353},{who:'dasha',x:272,y:352,k:2.4,dir:-1,sit:true,anim:'sit',face:T=>T.l(0)>1.9?'worry':'smile',look:T=>T.l(0)>2.1?[-1,.1]:[0,.25],shadow:false},
    {who:'max',x:330,y:352,k:2.35,dir:-1,sit:true,anim:T=>T.l(0)>1.9?'sit':'cheer',t:T=>T.l(0)>1.9?null:0,face:T=>T.l(0)>1.9?'o':'joy',look:[-.1,.25],shadow:false},{who:'coco',x:276,y:302,k:2.1,dir:-1,anim:'sit',face:T=>T.l(0)>2.4?'o':'joy',look:LOOK,shadow:false,z:354},{who:'biscuit',x:70,y:424,k:2.4,dir:1,anim:'sit',look:[1,.2],z:420},{who:'baron',x:352,y:420,k:2.1,dir:-1,anim:'sleep',z:421}],
  props:[{z:356,x:170,y:330,draw(x){SN.put(x,popc(),0,0,{sx:1.1,sy:1.1})}}],
  front(x){telly(x,200,506,3.1)},
  over(x,T){x.globalCompositeOperation='screen';x.globalAlpha=.07+.05*sin(T.t*9)*sin(T.t*5.3);fill(x,'#9FD0FF');x.globalAlpha=1;x.globalCompositeOperation='source-over'} },
{ music:'triumph',sfx:[[.2,'clap'],[.5,'flash'],[1.3,'flash']],move:{zoom:1.07,at:[200,200]},
  light:{amb:'#8E7CC0',pools:[[200,230,200,'#FFF6E0',1],[200,390,150,'#FFE9C0',.9]],glow:[[200,-10,150,'#FFE9B0',.3]],vig:.5},
  back:{paint:[x=>S.stage(x,{col:'#8E2F5C',line:330,scene(g){for(let i=0;i<9;i++)beam(g,200,340,30,200+(i-4)*70,-40,60,'#8E6ACB',.35);at(g,200,140,1,q=>{path(q,star(0,0,120,.5),al('#F2C14E',.24));path(q,star(0,0,84,.5),al('#FFE28A',.26))})}}),x=>{beam(x,200,-20,40,200,420,260,'#FFF3D0',.55);el(x,200,404,130,30,'rgba(255,240,200,.35)')}]},
  cast:[{who:'violetta',x:196,y:408,k:4.1,dir:1,anim:'talk',face:T=>T.t<1?'proud':'smile',look:[0,-.3]}],
  props:[{z:409,x:262,y:T=>262+sin(T.t*2)*2,draw(x){SN.put(x,cometS(),0,0,{sx:2.4,sy:2.4,rot:.12})}},{z:420,x:112,y:424,draw(x){SN.put(x,mic(),0,0)}}],
  front(x){for(const[i,a,b,r]of[[0,20,470,44],[1,104,484,40],[2,190,492,38],[3,276,482,42],[4,368,468,46]]){const c='#1E1438';el(x,a,b-26,r*.56,r*.66,c);el(x,a,b+24,r*1.05,r*.8,c);if(i%2)el(x,a+4,b-56,r*.24,r*.26,c);if(i===2)rr(x,a-26,b-62,52,12,5,c)}},
  over(x,T){for(const[a,b,t]of[[42,398,.5],[352,392,1.3],[120,430,2.6],[300,420,3.6],[60,410,5.1]]){const u=((T.t-t)%6)/.32;if(u>0&&u<1){SN.put(x,K.glow(64,'#FFFFFF'),a,b,{sx:1.3,sy:1.3,a:1-u});spark(x,a,b,1.6*(1-u),1)}}confetti(x,T);/* it is on television */x.globalAlpha=.06;x.fillStyle='#1B1440';for(let y=0;y<H;y+=4)x.fillRect(-M,y,W+2*M,1.3);x.globalAlpha=1} },
{ music:'tender',wait:1,delay:1.6,sfx:[[.6,'clock']],move:{zoom:1.05,at:[190,290],dur:20},
  light:{amb:'#6864A4',pools:[[330,270,150,'#FFC98A',.85],[330,400,130,'#FFB978',.6],[118,120,130,'#DCE4FF',.8],[150,330,150,'#B4BEF4',.7]],glow:[[350,132,70,'#FF9A45',.6]],vig:.55},
  back:{paint:x=>S.stairs(x)},
  cast:[{who:'gloria',x:166,y:392,k:3,dir:1,anim:'sit',face:T=>T.l(0)<0?'sad':T.l(0)<2.8?'calm':'sad',look:T=>T.l(0)<0?[.1,1]:[1,.2],outfit:{coat:'evening',scarf:1},shadow:false},{who:'dasha',x:T=>322,y:430,from:[416,430],dur:1.5,ease:'out',go:'tiptoe',k:2.9,dir:-1,anim:'idle',tool:'mug',face:T=>T.t<1.6?'o':'smile',look:[-1,.2]}],
  props:[{z:393,x:206,y:352,draw(x,T){x.rotate(sin(T.t*1.4)*.05);for(const s of[0,1])heel(x,s*13-4,s*2,2.2,.5+s*.3)}}],
  over(x,T){const X=T.calm?296:lerp(390,296,out(N(0,1.5,T.t)));steam(x,X-24,350,T,1.1,.95)} },
{ move:{zoom:1.05,at:[200,240],dur:18},delay:2.1,gap:.45,sfx:[[1.1,'cup']],
  light:{amb:'#7470AE',pools:[[210,250,210,'#FFCB8E',.95],[210,250,90,'#FFE9C4',.7],[70,60,110,'#DCE4FF',.5]],glow:[[206,252,70,'#FF9A45',.3]],vig:.55},
  back:{paint:x=>S.stairs(x,1)},
  cast:[{who:'gloria',x:112,y:448,k:4.1,dir:1,anim:T=>T.t<1.5?'sit':'tea',drink:true,p:T=>T.t<1.5?0:clamp((T.t-1.5)*.13,0,.24),sit:true,face:T=>T.l(0)<0?T.t<1.3?'sad':'o':T.n<3?'calm':T.l(2)<1?'smile':'calm',look:T=>T.t<1.4?[1,.4]:T.l(1)>0?[1,-.1]:[.9,.2],outfit:{coat:'evening',scarf:1},shadow:false},
    {who:'dasha',x:300,y:448,k:4,dir:-1,anim:T=>T.t<1.5?'hug':'sit',sit:true,face:T=>T.l(2)>.5?'smile':T.l(1)>=0?'flat':'calm',look:[-1,0],shadow:false,z:447}],
  props:[{z:460,when:T=>T.t<1.55,x:T=>lerp(238,158,io(N(.4,1.5,T.t))),y:T=>lerp(330,322,io(N(.4,1.5,T.t))),draw(x){SN.put(x,mugS(),0,0,{sx:3.6,sy:3.6})}}],
  over(x,T){const u=io(N(.4,1.5,T.t));steam(x,lerp(236,152,u),lerp(300,T.t>1.6?276:292,u),T,1.7,1)} },
{ music:'sneaky',wait:1.5,still:3.4,sfx:[[1.7,'violetta',{v:.6}]],move:{zoom:1.06,at:[250,250],dur:14},
  light:{amb:'#6E6CB0',pools:[[150,170,110,'#FFFFFF',1],[150,190,190,'#FFD9A8',.95],[286,330,150,'#B8C4FF',.75]],glow:[[150,180,120,'#FF9A45',.35]],vig:.5},
  back:{paint:[x=>{S.stucco(x,{col:'#D9C2B4'});at(x,0,0,2.4,g=>{K.box(g,-6,146,172,7,{col:'#C9AE98',r:0});const R=SN.rng(5);for(let i=0;i<150;i++){const b=-8+R()*160,a=-6+R()*18*(1-b/220);K.leaf(g,a,b,7+R()*4,5.4,{rot:R()*TAU,col:mix('#4F7E6A',"#7FA47A",R()),line:'#2F5A44',lw:.3})}K.grass(g,-6,153,172,46,{col:'#5E8872',rnd:SN.rng(7)})});},
    x=>at(x,74,54,2.4,g=>{win(g,0,0,64,86,()=>{fill(g,rad(g,34,50,80,[0,'#FFF2C2'],[.5,'#FFD48A'],[1,'#E39A50']),0,0,64,86);/* the stairs, and two who are not alone */for(let i=0;i<7;i++){g.fillStyle=mix('#D98F56','#F0B878',i/7);g.fillRect(0,86-i*7-8,64-i*7,8);g.fillStyle='rgba(255,246,214,.6)';g.fillRect(0,86-i*7-8,64-i*7,.7)}
      SN.cast.draw(g,'gloria',20,80,{k:.86,t:1,dir:1,anim:'tea',drink:true,p:.2,sit:true,face:'calm',outfit:{coat:'evening',scarf:1},shadow:false});SN.cast.draw(g,'dasha',43,80,{k:.84,t:1,dir:-1,sit:true,anim:'sit',face:'smile',look:[-1,0],shadow:false});for(const s of[0,1]){g.save();if(s){g.translate(64,0);g.scale(-1,1)}const d='M-2 -2H25C22 26 14 42 5 55Q10 70 7 88H-2z',p=path(g,d,lin(g,0,0,25,0,[0,'#8E3A50'],[.4,'#D9788C'],[1,'#A84A62']),'#6E2A40',.7);inside(g,p,()=>{for(const a of[6,13,19])soft(g,`M${a} -2Q${a-2} 34 ${a*.3} 55Q${a*.5} 70 ${a*.4} 88`,'#5E1E38',2,.45)});g.restore()}},{kind:'arch'})}),
    x=>{for(const[a,w,h]of[[-24,110,60],[60,84,46]])at(x,a,436-h,2.6,g=>K.bush(g,0,0,w/2.6,h/2.6,{col:'#4F7E62',flowers:'#F3D3DA',rnd:SN.rng(a+99)}))}]},
  cast:[{who:'violetta',disguise:'palm',x:288,y:444,k:3.6,dir:-1,eyes:T=>T.t<1.9?.02:T.t<2.3?(T.t-1.9)*2.5:.55+.05*sin(T.t),anim:'idle'}],
  props:[{z:470,x:0,y:0,draw(x,T){/* so it is she who has won; and here she stands */x.save();x.beginPath();x.rect(220,200,180,172);x.clip();SN.put(x,cometS(),325,392,{sx:1.55,sy:1.55,rot:.2});x.restore();spark(x,338,328,.55*(.6+.4*sin(T.t*2.3)),.85)}},{z:500,x:T=>lerp(276,264,io(N(1.6,2.6,T.t))),y:T=>lerp(296,352,io(N(1.6,2.6,T.t))),draw(x,T){x.rotate(lerp(0,.5,io(N(1.6,2.6,T.t))));SN.put(x,binos(),0,0,{sx:1.15,sy:1.15})}}],
  over(x,T){steam(x,148,206,T,.7,.7);/* one drop, and it is not raining */const u=N(3.3,5.6,T.t);if(u>0&&u<1)SN.put(x,spr('tear',10,14,5,7,g=>path(g,'M0 -6Q4.4 1 0 5Q-4.4 1 0 -6z','#CFEBFA','#4D9CC4',1)),272,322+u*u*80,{sx:1.2,sy:1.2,a:min(1,(1-u)*4)})} }];
const mugS=()=>spr('mug',18,16,8,9,g=>SN.cast.brush.TOOL.mug[4](g));
const mic=()=>spr('mic',40,190,20,186,g=>{contact(g,0,0,17,4,.5);K.metal(g,-15,-6,30,6,{col:'#8A7FA0',r:3,ink:1,lw:1.2});K.metal(g,-2,-150,4,146,{col:'#B9B2CC',r:1,ink:1,lw:1});shape(g,rd(-9,-182,18,34,9),-9,-182,18,34,{col:'#C9C2DC',ink:1,lw:1.6,tex(){for(let i=0;i<7;i++)path(g,`M-9 ${-178+i*4.4}H9`,null,'rgba(74,31,61,.4)',1)}})});
const binos=()=>spr('binos',64,40,32,20,g=>{for(const s of[-1,1]){shape(g,rd(s*14-11,-10,22,22,6),s*14-11,-10,22,22,{col:'#3E3A5C',ink:1,lw:2,rim:.4});el(g,s*14,1,7.4,7.4,rad(g,s*14-2,-2,10,[0,'#E6F2FF'],[.5,'#7FA8D8'],[1,'#2E3A70']),INK,1.4);path(g,`M${s*14-3} -3q2 -2 5 -1`,null,'#fff',1.8)}rr(g,-5,-6,10,11,3,'#5B567E',INK,1.8)});
const heel=(x,X,Y,k,r)=>at(x,X,Y,k,g=>SN.put(g,spr('heel',24,20,12,12,q=>{shape(q,'M-9 -4C-7 -7 -4 -6 -2 -3C2 1 6 0 9 2C10 4 8 5 6 5H-1C-4 5 -6 2 -7 0L-8 7H-9.6z',-10,-7,20,14,{col:'#D8344F',ink:1,lw:1.1});path(q,star(3,2.4,1.6),'#FFE9A8')}),0,0),r);
const confetti=(x,T,o=0)=>{const c=['#FFC936','#F45F8A','#2FA9AE','#FFF6E6','#8A5CC0'];for(let i=0;i<34;i++){const u=((i*.137+T.t*(.07+.02*(i%4)))%1),X=(i*79+13)%W+sin(T.t*1.4+i)*12;SN.put(x,spr('cf'+i%5,8,6,4,3,g=>rr(g,-3,-1.8,6,3.6,.6,c[i%5])),X,-16+u*(H+30),{rot:T.t*2+i,sy:cos(T.t*4+i),sx:1.1})}};
/* the same staircase at night, from the side: she sits where nobody makes an entrance. near = closer */
S.stairs=(x,near)=>{const f=g=>{room(g,{z:2.4,line:330,wall:{col:'#D9BFA6',motif:'damask',rail:0},floorKind:'tiles',floor:{col:'#EADCD2',col2:'#C99AA0',size:19}});
    at(g,68,26,2.4,q=>win(q,0,0,44,66,()=>{fill(q,lin(q,0,0,0,66,[0,'#2C3670'],[1,'#8C88D0']),0,0,44,66);moon(q,30,17,6);for(const[a,b]of[[8,14],[14,34],[24,44],[36,38],[7,50]])el(q,a,b,.7,.7,'#FFF6D8');/* there has never been a palm there before */for(let i=0;i<7;i++){const a=-2.8+i*.43;path(q,`M9 58Q${9+cos(a)*8} ${58+sin(a)*16} ${9+cos(a)*17} ${58+sin(a)*13+4}`,null,'#1E2A4E',2.2)}path(q,'M9 57V70',null,'#1E2A4E',3)},{kind:'arch',curtain:'#A85068'}));
    at(g,330,104,2.4,q=>K.lamp(q,0,0,17,22,{kind:'sconce'}));
    /* steps rise to the left */
    for(let i=6;i>=0;i--){const X=250-i*40,Y=424-i*38,w=X+M,h=38,c=mix('#C99A6C','#DDB286',i/7);g.fillStyle=lin(g,0,Y-h,0,Y,[0,dk(c,.05)],[.2,dk(c,.2)],[1,dk(c,.08)]);g.fillRect(-M,Y-h,w,h);path(g,rd(-M,Y-h-5,w+6,9,2),lin(g,0,Y-h-5,0,Y-h+4,[0,lt(c,.4)],[1,c]),dk(c,.5),1);const r='#B9435A';g.fillStyle=lin(g,0,Y-h,0,Y,[0,lt(r,.1)],[.3,dk(r,.2)],[1,dk(r,.05)]);if(i<6){g.fillRect(X-66,Y-h-4,60,h+4);g.fillStyle='rgba(255,225,190,.35)';g.fillRect(X-66,Y-h-4,60,2);g.fillStyle='#E2B45C';for(const a of[X-66,X-8])g.fillRect(a,Y-h-4,2,h+4)}}
    contact(g,150,428,140,9,.4);pane(g,60,300,90,150,.75,'#BCC8FF',.3,2,2)};
  if(near)at(x,-60,-190,1.4,f);else f(x)};

/* ================= 5. s05 Round the world ================= */
S.sea=(x,Y,h,o={})=>at(x,-M,Y,2.2,g=>K.water(g,0,0,(W+2*M)/2.2,h/2.2,{rnd:SN.rng(o.seed||12),...o}));
/* the deck of the Gloria III, looking out to sea. o: sky, sun:[x,y,r], line (horizon), floor (where the boards begin), awning */
S.deck=(x,o={})=>{const f=o.floor||300,l=o.line||206;sky(x,o.sky||'noon',l,{stars:o.stars});if(o.sun){const[a,b,r]=o.sun;x.fillStyle=rad(x,a,b,r*6,[0,'rgba(255,246,210,1)'],[.12,'rgba(255,236,170,.85)'],[.4,'rgba(255,214,150,.3)'],[1,'rgba(255,214,150,0)']);x.fillRect(-M,-M,W+2*M,l+M)}if(o.moon)moon(x,...o.moon);for(const c of o.clouds||[])cloud(x,...c);
  if(o.far)o.far(x,l);S.sea(x,l,f-l+20,{col:o.sea,col2:o.sea2});if(o.sun||o.moon){const a=(o.sun||o.moon)[0];x.save();x.globalCompositeOperation='screen';for(let i=0,R=SN.rng(8);i<26;i++){const y=l+3+i*(f-l)/26,w=(4+i*1.5)*(.5+R());x.fillStyle=o.sun?`rgba(255,226,160,${.75-i*.018})`:`rgba(210,220,255,${.6-i*.016})`;x.fillRect(a-w+R()*14-7,y,w*2,1.7)}x.restore()}
  at(x,-M,f,2.4,g=>{K.boards(g,0,0,(W+2*M)/2.4,(H+M-f)/2.4,{col:o.deck||'#C98F56',n:16,vp:80,rnd:SN.rng(44)});K.box(g,-2,-3,184,5,{col:'#F3E9DA',mat:'paint',r:1})});
  /* the rail */const h=o.rail||74,c='#FFF8EC';for(let i=0;i<8;i++){const X=6+i*56;if(o.gap&&X>o.gap[0]&&X<o.gap[1])continue;shape(x,rd(X-3.4,f-h,6.8,h,2),X-3.4,f-h,6.8,h,{col:c,side:true,lw:1,line:'#A98F86'});el(x,X,f-h-3,5.4,5.4,rad(x,X-2,f-h-5,8,[0,'#FFF3C8'],[.5,'#D9A441'],[1,'#8E6426']),'#7E5520',.9)}
  for(const[a,w,q]of[[h-2,6,'#C98350'],[h*.62,2.6,'#E9D9C2'],[h*.3,2.6,'#E9D9C2']]){const parts=o.gap?[[-M,o.gap[0]],[o.gap[1],W+M]]:[[-M,W+M]];for(const[p,r]of parts){rr(x,p,f-a-w/2,r-p,w,w/2,lin(x,0,f-a-w/2,0,f-a+w/2,[0,lt(q,.5)],[1,dk(q,.15)]),dk(q,.4),.8)}}
  if(o.awning!==0){const n=11,w=(W+2*M)/n;for(let i=0;i<n;i++){const c=i%2?'#FFF8EC':'#F0705C',X=-M+i*w,d=`M${X} -20H${X+w}V34a${w/2} 15 0 0 1 ${-w} 0z`;path(x,d,lin(x,0,-20,0,50,[0,dk(c,.22)],[.7,c],[1,lt(c,.2)]),dk(c,.35),1)}x.fillStyle=lin(x,0,48,0,70,[0,'rgba(58,18,56,.16)'],[1,'rgba(58,18,56,0)']);x.fillRect(-M,48,W+2*M,22)}
  if(o.things)o.things(x,f)};
const buoy=(x,X,Y,r)=>{x.save();x.translate(1.5,3);el(x,X,Y,r,r,null,'rgba(58,18,56,.2)',r*.36);x.restore();el(x,X,Y,r,r,null,'#8E3A3A',r*.42);el(x,X,Y,r,r,null,'#FFF6E8',r*.34);x.save();x.strokeStyle='#E4574D';x.lineWidth=r*.34;for(let i=0;i<4;i++){x.beginPath();x.arc(X,Y,r,i*PI/2+.4,i*PI/2+1.17);x.stroke()}x.restore();el(x,X-r*.05,Y-r*.06,r*1.08,r*1.08,null,'rgba(255,255,255,.4)',r*.05)};
/* flags or lamps on a string */
const bunting=(x,X0,Y0,X1,Y1,sag,n,o={})=>{const cs=o.cols||['#F0705C','#FFC936','#2FA9AE','#F58FB4','#7B9FE0'];const P=u=>[lerp(X0,X1,u),lerp(Y0,Y1,u)+sag*4*u*(1-u)];let d='';for(let i=0;i<=20;i++){const p=P(i/20);d+=(i?'L':'M')+p[0]+' '+p[1]}path(x,d,null,'#6E4A4E',1.6);
  for(let i=0;i<n;i++){const u=(i+.5)/n,p=P(u),q=P(min(1,u+.01)),r=Math.atan2(q[1]-p[1],q[0]-p[0]),c=cs[i%cs.length],s=o.size||20;at(x,p[0],p[1],1,g=>{if(o.lamps){el(g,0,s*.4,s*.3,s*.4,rad(g,0,s*.35,s*.5,[0,'#FFFFF0'],[.5,lt(c,.55)],[1,c]),dk(c,.35),.8);rr(g,-s*.13,-s*.08,s*.26,s*.16,1,'#6E4A4E')}else{const d=`M${-s*.42} 0H${s*.42}L0 ${s}z`;path(g,d,lin(g,-s*.4,0,s*.4,0,[0,lt(c,.25)],[1,dk(c,.12)]),dk(c,.4),.9)}},r)}return P};
/* the ship from outside; X,Y = bow end of the waterline ... stern to the right. k 1 = 300 long */
S.ship=(x,X,Y,k=1,o={})=>at(x,X,Y,k,g=>{const w='#FFF8EC',n='#2E4A78';
  shape(g,'M-150 -44C-140 -10 -124 10 -104 22H128C142 6 146 -22 146 -48L-150 -44z',-150,-48,296,70,{col:w,lw:1.4,line:'#8E7A84',dark:.22,tex(){g.fillStyle=n;g.fillRect(-160,-6,320,40);g.fillStyle='#F0705C';g.fillRect(-160,-12,320,4.4);for(let i=0;i<4;i++)soft(g,`M-150 ${-38+i*9}H150`,'#C9B8C4',2,.2)}});
  for(let i=0;i<7;i++){const a=-86+i*31;el(g,a,-25,6.4,6.4,rad(g,a-2,-27,9,[0,'#FFF3C8'],[.6,'#D9A441'],[1,'#8E6426']),'#6E4A20',.8);el(g,a,-25,4.4,4.4,o.lit&&(o.lit===1||o.lit.includes(i))?'#FFD98A':lin(g,a,-30,a,-20,[0,'#BFE3EE'],[1,'#5E9BB8']))}
  /* two decks and a funnel */
  shape(g,rd(-92,-78,196,34,4),-92,-78,196,34,{col:w,lw:1.2,line:'#A08C92'});for(let i=0;i<8;i++){const a=-80+i*23;shape(g,rd(a,-70,14,14,2),a,-70,14,14,{col:o.lit===1?'#FFD98A':'#8EC4D6',lw:.8,light:.5})}
  shape(g,rd(-46,-108,112,30,4),-46,-108,112,30,{col:w,lw:1.2,line:'#A08C92'});for(let i=0;i<4;i++)shape(g,rd(-36+i*25,-101,17,14,2),-36+i*25,-101,17,14,{col:o.lit===1?'#FFD98A':'#8EC4D6',lw:.8,light:.5});
  shape(g,'M20 -108L24 -142H48L50 -108z',20,-142,30,34,{col:'#F0705C',lw:1.2,tex(){g.fillStyle=w;g.fillRect(10,-132,50,8)}});path(g,'M-20 -108V-176',null,'#8E6A4E',3.4);path(g,'M-20 -172L-88 -80M-20 -172L30 -142',null,'#8E7A84',.9);
  for(const[a,b]of[[-96,-78],[-52,-108]]){path(g,`M${a} ${b-15}H${a===-96?108:70}`,null,'#C98350',2);for(let q=a;q<(a===-96?110:72);q+=14)path(g,`M${q} ${b-15}V${b}`,null,'#EADBCB',1.4)}
  bunting(g,-148,-46,-20,-174,-6,9,{size:12});bunting(g,-20,-174,144,-50,-6,11,{size:12});
  x.save;g.font='italic 700 15px Lobster,Georgia,serif';g.textAlign='left';g.fillStyle=n;g.fillText(SN.lang==='en'?'Gloria III':'Глория III',-140,-31+(-1));if(o.deck)o.deck(g)});
const rope=(x,d,w=5,c='#D9B27C')=>{path(x,d,null,dk(c,.5),w+2.4);path(x,d,null,c,w);x.save();x.setLineDash([w*.7,w*.9]);path(x,d,null,dk(c,.22),w*.7);x.restore()};
const bollard=(x,X,Y,k)=>at(x,X,Y,k,g=>{contact(g,0,1,15,4,.5);shape(g,'M-9 0C-7 -8 -7 -14 -9 -20H9C7 -14 7 -8 9 0z',-9,-20,18,20,{col:'#4A5470',ink:1,lw:1.2,side:1});shape(g,rd(-12,-26,24,8,4),-12,-26,24,8,{col:'#5E6A8A',ink:1,lw:1.2})});
const wheel=()=>SN.spr('scene/wheel',110,110,55,55,g=>{const c='#A8693C';for(let i=0;i<8;i++){g.save();g.rotate(i*PI/4);shape(g,rd(-3,-50,6,46,3),-3,-50,6,46,{col:c,ink:1,lw:1.6,side:1});g.restore()}el(g,0,0,34,34,null,INK,12);el(g,0,0,34,34,null,c,8.6);el(g,-.6,-1,34,34,null,'rgba(255,226,170,.6)',1.6);for(let i=0;i<8;i++){const a=i*PI/4;el(g,cos(a)*34,sin(a)*34,1.8,1.8,'#F2C777',INK,.7)}el(g,0,0,9,9,rad(g,-3,-3,12,[0,'#FFF3C8'],[.5,'#E2B45C'],[1,'#8E6426']),INK,1.8)});
const fishy=(x,who,X,Y,k,dir,T,o)=>SN.animals.draw(x,who,X,Y,{k,dir,t:T.t,shadow:false,...o});
Z.s05=[
{ music:'yacht',tod:.2,sfx:[[.8,'horn'],[2.2,'gull']],move:{pan:[7,0],zoom:1.04},
  light:{amb:'#FFF6EE',vig:.24},
  back:{paint:[x=>{sky(x,'noon',196);cloud(x,70,60,1.5);cloud(x,330,40,1.1);cloud(x,250,96,.7);path(x,'M-14 200Q50 168 120 186T260 190T414 176V214H-14z',lin(x,0,170,0,210,[0,'#B9D3C4'],[1,'#8FB8AE']));for(const[a,h]of[[24,22],[44,30],[62,20],[86,26],[104,18]])at(x,a,192,1,g=>{shape(g,rd(-8,-h,16,h,1),-8,-h,16,h,{col:'#F3E3D0',lw:.5});path(g,`M-10 ${-h}L0 ${-h-9}L10 ${-h}z`,'#D9775A',dk('#D9775A',.4),.5)});S.sea(x,196,290,{col:'#4FB4C4',col2:'#2F86A6'})},
    x=>{/* the whole voyage so far, in foam */x.save();x.setLineDash([12,9]);x.lineCap='round';for(const[w,a]of[[9,.35],[4.6,.95]]){x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=w;x.beginPath();x.moveTo(150,300);x.bezierCurveTo(60,300,24,350,60,404);x.bezierCurveTo(110,462,300,466,360,414);x.bezierCurveTo(398,372,372,316,318,304);x.stroke()}x.restore()},
    x=>{S.ship(x,226,268,1.12,{deck(g){const c=(w,X,Y,k,o)=>SN.cast.draw(g,w,X,Y,{k,t:2,shadow:false,...o});c('gloria',-62,-46,.72,{anim:'wave',face:'joy'});c('rex',-94,-46,.72,{anim:'shout',tool:'megaphone',dir:-1,face:'joy'});c('ruby',84,-80,.6,{anim:'write',face:'flat'});c('max',-20,-80,.6,{anim:'cheer',t:0,face:'joy'})}});
      /* the pier */at(x,0,0,2.4,g=>{for(const[a,b]of[[62,150],[104,150],[62,172],[104,172]]){K.box(g,a-3,b,6,34,{col:'#8E6A4E',r:1})}K.boards(g,54,143,58,60,{col:'#C9A27A',flat:'h',n:7,rnd:SN.rng(4)});K.box(g,53,141,60,5,{col:'#B98A5E',r:1})});bollard(x,158,362,1.6)}]},
  cast:[{who:'captain',x:206,y:398,k:2.1,dir:-1,anim:'salute',face:'proud',z:400},{who:'biscuit',x:246,y:436,k:1.9,dir:-1,anim:'sit',z:436}],
  props:[{z:390,x:0,y:0,draw(x,T){const s=sin(T.t*1.1)*3;rope(x,`M158 330Q${150+s} ${312+s} 128 246`,5.4)}}],
  live(x,T){/* the gulls have seen longer journeys */for(let i=0;i<3;i++){const X=((T.t*14+i*150)%480)-40,Y=70+i*30+sin(T.t*1.4+i)*7,f=sin(T.t*5+i)*4;path(x,`M${X-9} ${Y-f}Q${X-4} ${Y-5} ${X} ${Y}Q${X+4} ${Y-5} ${X+9} ${Y-f}`,null,'#fff',2.6)}} },
{ sfx:[[1.2,'water',{v:.4}]],move:{pan:[0,8],zoom:1.03},
  light:{amb:'#FFF6EE',vig:.24},
  back:{paint:[x=>{sky(x,'noon',250);cloud(x,60,70,1.3);cloud(x,330,54,1);path(x,'M-14 222Q100 196 200 214T414 204V260H-14z','#A9CBC0');S.sea(x,232,60,{col:'#6CC4CE'})},
    x=>{/* the bow, cut by the edge of the picture */path(x,'M96 246C116 322 150 380 206 396H420V236z',lin(x,0,236,0,400,[0,'#FFFDF6'],[.4,'#F3E9E2'],[.42,'#F0705C'],[.46,'#F0705C'],[.47,'#3C5C90'],[1,'#22365C']),'#6E5A6E',2);for(const a of[230,300,370]){el(x,a,274,13,13,rad(x,a-4,270,18,[0,'#FFF3C8'],[.6,'#D9A441'],[1,'#8E6426']),'#6E4A20',1.2);el(x,a,274,9,9,'#8EC4D6','#4F7E96',.8)}at(x,-M,236,2.4,g=>{K.box(g,46,-3,140,5,{col:'#C98350',r:1})});
      for(let i=0;i<6;i++){const X=112+i*58;shape(x,rd(X-3,176,6,56,2),X-3,176,6,56,{col:'#FFF8EC',side:true,lw:1,line:'#A98F86'})}rr(x,104,172,320,6.4,3,lin(x,0,172,0,178,[0,'#E9B27C'],[1,'#A8693C']),'#6E3F2A',1)},
    x=>{/* and the sea, all of it */const y=314;x.save();x.globalAlpha=.62;at(x,-M,y,2.4,g=>K.water(g,0,0,180,80,{kind:'deep',col:'#4FB6C8',col2:'#2F86A8',rnd:SN.rng(6)}));x.restore();path(x,'M-14 388Q70 372 124 408T270 420T414 408V480H-14z',lin(x,0,400,0,474,[0,'#F0DDAE'],[1,'#CDAF80']),'#B08E62',1.2);grain(x,-M,400,W+28,80,.6);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(-M,y-1,W+2*M,3);
      const st=(a,b,r,c)=>{path(x,star(a,b,r,.5),rad(x,a-2,b-3,r*1.4,[0,lt(c,.5)],[1,c]),dk(c,.4),1.2)};st(330,434,15,'#F0705C');at(x,232,436,1.5,g=>{path(g,'M0 0V-30M-14 -10Q-14 4 0 4T14 -10M-8 -24H8',null,'#2B3550',6);path(g,'M0 0V-30M-14 -10Q-14 4 0 4T14 -10M-8 -24H8',null,'#6E7A98',3.4);el(g,0,-34,4,4,null,'#6E7A98',3)},.3);for(const[a,q]of[[20,30],[388,36]])for(let i=0;i<4;i++)path(x,`M${a+i*5} 440q${i%2?8:-8} ${-q*.5} 0 ${-q}`,null,'#3E8E6E',3.4)}]},
  cast:[{who:'captain',x:276,y:240,k:2.9,dir:-1,anim:'idle',face:T=>T.l(0)>2?'worry':'proud',look:T=>T.l(0)>2?[-.4,1]:[-1,-.4],z:10},{who:'max',x:62,y:T=>394+sin(T.t*1.2),k:3.5,dir:1,anim:'wave',face:'joy',z:20,shadow:false,tool:null}],
  props:[{z:11,x:206,y:178,draw(x,T){x.rotate(sin(T.t*.9)*.12);SN.put(x,wheel(),0,0,{sx:.86,sy:.86})}}],
  over(x,T){/* water in front of Max, up to his chest */x.save();x.fillStyle=rad(x,56,376,92,[0,'rgba(60,150,180,.55)'],[.7,'rgba(60,150,180,.5)'],[1,'rgba(60,150,180,0)']);x.fillRect(-M,315,170,110);x.restore();path(x,`M-14 314H${W+M}`,null,'rgba(255,255,255,.85)',2.4);fishy(x,'fish1',150+sin(T.t*.6)*10,382+sin(T.t*1.7)*4,2,1,T);fishy(x,'fish2',356-sin(T.t*.5)*14,414,1.7,-1,T)} },
{ sfx:[[2.4,'firework',{v:.5}]],move:{pan:[-8,0],zoom:1.04},
  light:{amb:'#F6E3D6',pools:[[150,140,210,'#FFF4DC',.8]],glow:[[60,30,40,'#FF9A45',.3]],vig:.36},
  back:{paint:[x=>{room(x,{z:2.4,line:306,wall:{col:'#FBF4E6',motif:'stripe',col2:'#7C96C4',rail:26,step:[18,1]},floor:{col:'#C98F56'}});
      const pic=(X,Y,w,h,f)=>{at(x,X,Y,2.4,g=>K.frame(g,0,0,w,h,{col:'#D9A441',pic:(q,a,b,c,d)=>{q.save();q.beginPath();q.rect(a,b,c,d);q.clip();q.translate(a,b);f(q,c,d);q.restore()}}))},hull=(g,X,Y,k,r)=>at(g,X,Y,k,q=>{path(q,'M-12 0C-11 5 -8 7 -5 7H9C11 5 12 2 12 -1z','#FFFDF4','#4A3A5E',.7);path(q,'M-6 0V-6H6V-1M1 -6V-12','#FFFDF4','#4A3A5E',.7);path(q,'M2 -6V-10H5V-6z','#F0705C','#4A3A5E',.5)},r);
      pic(18,52,43,52,(g,w,h)=>{g.fillStyle=lin(g,0,0,0,h,[0,'#8E9AB4'],[1,'#C3CBD6']);g.fillRect(0,0,w,h);hull(g,w*.5,h*.56,1.05,1.25);K.water(g,0,h*.62,w,h*.4,{col:'#5E7E96'});cloud(g,w*.4,h*.16,.3,'#6E7894','#8E98B0')});
      pic(134,40,58,62,(g,w,h)=>{g.fillStyle=lin(g,0,0,0,h*.66,[0,'#5A3F94'],[.5,'#E9708A'],[1,'#FFD27A']);g.fillRect(0,0,w,h);g.fillStyle=rad(g,w*.5,h*.6,w*.5,[0,'#FFFBD8'],[.3,'#FFE08A'],[1,'rgba(255,200,120,0)']);g.fillRect(0,0,w,h);for(const[a,b,r,c]of[[12,13,9,'#FFE28A'],[w-13,11,10,'#8EF0E4'],[w*.52,8,6,'#FFB3D0']])for(let i=0;i<12;i++){const t=i*TAU/12;path(g,`M${a+cos(t)*r*.3} ${b+sin(t)*r*.3}L${a+cos(t)*r} ${b+sin(t)*r}`,null,c,.8);el(g,a+cos(t)*r,b+sin(t)*r,.7,.7,'#fff')}
        hull(g,w*.52,h*.58,1.6,-.62);K.water(g,0,h*.66,w,h*.36,{col:'#D9708A',col2:'#5A3F94'});for(let i=0;i<3;i++)at(g,7+i*7,h*.84,.8,q=>{el(q,0,-4,2,2,'#FFDCC0','#4A3A5E',.4);path(q,'M-3 2Q0 -4 3 2z','#2A1E3A');path(q,'M2 -2l4 -3',null,'#A8693C',.9)})});
      /* the third nail is already in */pic(294,58,38,50,(g,w,h)=>{g.fillStyle='#F6EDDC';g.fillRect(0,0,w,h)});for(const[X,t]of[[18+52,'I'],[134+70,'II'],[294+46,'III']])at(x,X,t==='II'?200:t==='I'?186:188,1,g=>{rr(g,-17,0,34,13,3,lin(g,0,0,0,13,[0,'#FFE9A8'],[1,'#C98F36']),'#7E5520',1);g.fillStyle='#4A2A28';g.font='700 10px Georgia,serif';g.textAlign='center';g.fillText(t,0,10)})}]},
  cast:[{who:'rex',x:232,y:432,k:3.2,dir:-1,anim:T=>T.l(0)>1.6?'cheer':'point',t:T=>T.l(0)>1.6?0:null,face:'joy',z:432},{who:'captain',x:88,y:436,k:2.8,dir:1,anim:T=>T.l(0)>1.6?'shiver':'idle',face:T=>T.l(0)>1.6?'worry':'o',look:[.6,-1]},{who:'dasha',x:342,y:440,k:2.85,dir:-1,anim:'idle',face:'flat',look:[-1,-.9]}],
  props:[{z:441,x:342,y:374,draw(x){SN.put(x,buoyS(),0,0)}}] }];
const buoyS=()=>spr('buoyS',120,60,60,26,g=>{g.save();g.scale(1,.36);buoy(g,0,0,44);g.restore();for(const s of[-1,1])path(g,`M${s*20} 12Q${s*26} -6 ${s*16} -22`,null,INK,4.4),path(g,`M${s*20} 12Q${s*26} -6 ${s*16} -22`,null,'#F3E3C8',2.6)});

/* ================= 6. s06 Spare hands ================= */
const FOLD=['#F45F8A','#8ED0D6','#FFC936','#F6EEF4','#7B9FE0','#F0705C','#A5D8A0','#C9A3E0'];
/* a pile of washing with a will of its own; n pieces, k size; it sways as one */
const pile=(x,X,Y,n,k,T,o={})=>{for(let i=0;i<n;i++){const b=sin(T.t*1.6+i*.22)*i*i*.035*k,s=spr('fold'+i%8,44,16,22,12,g=>{const c=FOLD[i%8],w=17+(i*7)%4;shape(g,rd(-w,-9,2*w,9.4,4),-w,-9,2*w,9.4,{col:c,ink:1,lw:1.15,tex(){path(g,`M${-w} -4.4H${w-4}`,null,al(dk(c,.5),.5),.9);if(i%3===0)for(let q=-w;q<w;q+=6){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(q,-10,2.4,12)}}})});SN.put(x,s,X+b+((i*5)%7-3)*k*.4,Y-i*7.6*k,{sx:k,sy:k,rot:b*.006/k+((i*3)%5-2)*.02})}return[X+sin(T.t*1.6+n*.22)*n*n*.035*k,Y-n*7.6*k]};
const cherry=(x,X,Y,k,r=0)=>SN.put(x,spr('cherry',20,22,10,14,g=>{path(g,'M-4 0Q-2 -8 4 -12M4 1Q4 -6 4 -12',null,'#4F7E3A',1.3);for(const[a,b]of[[-4,2],[4,3]])el(g,a,b,3.6,3.6,rad(g,a-1.2,b-1.4,5,[0,'#FF9AA8'],[.4,'#E0304A'],[1,'#8E1A34']),INK,1)}),X,Y,{sx:k,sy:k,rot:r});
const bowlC=()=>spr('bowlC',50,40,25,34,g=>{for(let i=0;i<9;i++)el(g,-14+(i*7.3)%28,-17-(i*3.1)%6,4.6,4.6,rad(g,-15+(i*7.3)%28,-19-(i*3.1)%6,6,[0,'#FF9AA8'],[.4,'#E0304A'],[1,'#8E1A34']),INK,1);shape(g,'M-20 -16H20C19 -5 12 0 0 0C-12 0 -19 -5 -20 -16z',-20,-16,40,16,{col:'#FFF6E6',ink:1,lw:1.4});g.fillStyle='#2FA9AE';for(let i=0;i<5;i++){g.beginPath();g.arc(-13+i*6.6,-8,1.8,0,TAU);g.fill()}});
const chest=(x,X,Y,k)=>at(x,X,Y,k,g=>{K.box(g,-31,-17,62,17,{col:'#FFF3E0',mat:'paint',shadow:true,drawers:1,ink:0});K.box(g,-33,-21,66,5,{col:'#F0705C',mat:'paint',r:1.4})});
Z.s06=[
{ music:'comic',tod:.3,sfx:[[.3,'fabric'],[1.1,'pick'],[2.4,'babylaugh']],move:{pan:[7,-4],zoom:1.04},
  light:{amb:'#FFF3E8',pools:[],vig:.26},
  back:{paint:x=>S.deck(x,{sky:'noon',clouds:[[70,120,1.1],[330,96,.9]],sea:'#4FB4C4',things(g,f){buoy(g,356,f-36,22);chest(g,98,398,2.6)}})},
  cast:[{who:'ruby',x:56,y:372,k:2.5,dir:1,sit:true,anim:T=>T.t%2.6<1.3?'sit':'hug',face:T=>T.l(0)>=0&&T.l(1)<0?'think':'chew',look:[1,-.3]},{who:'max',x:134,y:372,k:2.5,dir:1,sit:true,anim:'sit',face:T=>T.l(1)>=0&&T.line===1?'flat':'chew',look:[1,-.4]},
    {who:'dasha',x:258,y:436,k:2.9,dir:1,anim:'freeze',face:'o',rot:T=>sin(T.t*1.6)*.03,z:436,t0:1},{who:'coco',x:T=>326+sin(T.t*1.6+2.2)*17,y:T=>150+4,k:2.4,dir:-1,anim:'clap',face:'joy',z:440,shadow:false}],
  props:[{z:438,x:0,y:0,draw(x,T){pile(x,322,358,14,1.9,T)}},{z:380,x:96,y:368,draw(x){SN.put(x,bowlC(),0,0,{sx:.95,sy:.95})}},{z:437,x:T=>255+sin(T.t*1.6)*5,y:274,draw(x,T){x.rotate(-.05+sin(T.t*1.6+.6)*.05);thing('soup')(x,0,0,2.1)}}],
  over(x,T){steam(x,256+sin(T.t*1.6)*5,246,T,1,.8);for(let i=0;i<2;i++){const u=((T.t+i*1.1)%2.2)/.9;if(u<1)cherry(x,lerp(i?146:70,i?196:20,u),lerp(314,430,u*u)-46*sin(u*PI),.55,u*5)}} },
{ music:'tender',delay:1,wait:1,move:{zoom:1.08,at:[200,240],dur:12},
  light:{amb:'#FFEFE2',pools:[[200,240,200,'#FFFFFF',.6]],vig:.4},
  back:{paint:x=>{sky(x,'noon',330);cloud(x,60,90,2.4);cloud(x,350,150,2);S.sea(x,300,190,{col:'#6CC4CE'});rr(x,-20,330,440,16,8,lin(x,0,330,0,346,[0,'#E9B27C'],[1,'#A8693C']),'#6E3F2A',1.6)}},
  cast:[{who:'dasha',x:200,y:548,k:6.2,dir:1,anim:'carry',mv:0,face:T=>T.l(0)<0?'worry':'smile',look:T=>T.l(0)<0?[-.6,.2]:[.1,.1],z:1,shadow:false},{who:'coco',x:306,y:160,k:4.4,dir:-1,anim:'sit',face:'smile',look:[-1,.7],z:3,shadow:false}],
  props:[{z:2,x:0,y:0,draw(x,T){const f=sin(T.t*1.4)*2;const t={t:T.t*.3};pile(x,204,474+f,3,5.6,t);pile(x,306,420+f,9,3.7,t)}}] },
{ music:'comic',sfx:[[.3,'giggle'],[.8,'win']],move:{zoom:1.04},
  light:{amb:'#FFF3E8',vig:.24},
  back:{paint:x=>S.deck(x,{sky:'noon',floor:330,line:220,rail:96,clouds:[[200,130,1.5],[40,170,.8]],sea:'#4FB4C4',things(g,f){}})},
  cast:[{who:'max',x:112,y:T=>262-10*abs(sin(T.t*4)),k:2.9,dir:1,anim:'cheer',face:'laugh',shadow:false,rot:T=>-.12+.05*sin(T.t*4),z:5},{who:'ruby',x:242,y:T=>398-14*abs(sin(T.t*4+1)),k:3,dir:1,anim:T=>'shout',tool:'board',face:'joy',look:[1,.1],z:400},{who:'coco',x:164,y:T=>416-2*abs(sin(T.t*5)),k:2.4,dir:1,anim:'clap',face:'joy',look:[.6,-.6],shadow:false,z:441},{who:'biscuit',x:60,y:T=>438-22*abs(sin(T.t*3.4)),k:2.6,dir:1,anim:'jump',z:438},{who:'dasha',x:352,y:446,k:3,dir:-1,anim:'giggle',face:'joy',look:[-1,-.2],z:446}],
  props:[{z:440,x:0,y:0,draw(x,T){contact(x,164,449,40,8,.45);pile(x,164,448,4,1.9,{t:T.t*.5})}},{z:401,x:296,y:316,draw(x,T){x.rotate(.1+sin(T.t*9)*.08);SN.put(x,boardS(),0,0)}}],
  over(x,T){for(let i=0;i<15;i++){const u=((T.t*.42+i*.067)%1),a=-1.2+i*.17;cherry(x,170+a*190*u+(i%3)*12,300-(330*u-370*u*u)-(i%4)*12,1.1+.3*(i%3),u*7+i)}} }];
const boardS=()=>spr('boardS',62,74,31,37,g=>{shape(g,rd(-26,-30,52,62,4),-26,-30,52,62,{col:'#B97A4E',ink:1,lw:2.4});rr(g,-21,-23,42,50,1.5,'#FFFDF4','#C9B3A6',1);for(let i=0;i<4;i++)path(g,`M-15 ${-14+i*7}h${i===3?14:30}`,null,'rgba(74,31,61,.5)',1.6);path(g,'M-14 20q6 -8 10 0t10 -1l6 -3',null,'#D8344F',2);rr(g,-10,-36,20,10,3,'#B9C6D2',INK,2)});

/* ================= 7. s07 Nobody forgot ================= */
const LAMPS=['#FFC936','#F58FB4','#8ED0D6','#FFA45E'];
const cake=(x,X,Y,k,T,lit=1)=>{SN.put(x,spr('cake8',120,116,60,104,g=>{contact(g,0,0,52,8,.4);shape(g,'M-52 -4H52Q50 4 36 5H-36Q-50 4 -52 -4z',-52,-4,104,9,{col:'#E9F1F4',ink:1,lw:1.4});
  const tier=(b,w,h,c,r)=>{g.save();g.translate(0,b);g.rotate(r);shape(g,rd(-w,-h,2*w,h,5),-w,-h,2*w,h,{col:c,ink:1,lw:1.5,side:1});const n=Math.round(w/5);let d=`M${-w} ${-h+4}`;for(let i=0;i<n;i++)d+=`q${w/n} ${7+(i*5)%6} ${2*w/n} 0`;path(g,d+`V${-h-1}Q0 ${-h-5} ${-w} ${-h-1}z`,'#FFF6F0',INK,1.3);for(let i=0;i<n;i++)el(g,-w+5+i*(2*w-10)/(n-1||1),-h*.36,2,2,['#E4475D','#2FA9AE','#FFC936'][i%3],INK,.6);g.restore()};
  tier(-4,43,25,'#E9A9BE',.02);tier(-28,31,22,'#F2D29A',-.07);tier(-49,20,19,'#C9A3E0',.12)}),X,Y,{sx:k,sy:k});
  for(let i=0;i<8;i++){const[a,b]=wick(i),h=9;rr(x,X+(a-1.3)*k,Y+(b-h)*k,2.6*k,h*k,k*.6,['#F45F8A','#8ED0D6','#FFC936'][i%3],INK,k*.7)}if(lit)flames(x,X,Y,k,T)};
const wick=i=>{const top=i<3,a=top?-10+i*10:i<6?-27+(i-3)*27:-38+(i-6)*76;return[a,top?-70+a*.12:i<6?-51-a*.07:-31]};
const flames=(x,X,Y,k,T)=>{for(let i=0;i<8;i++){const[a,b]=wick(i),f=1+.16*sin(T.t*11+i*2),s=spr('flame8',12,18,6,14,g=>{path(g,'M0 -12C4.4 -6 3.6 0 0 1C-3.6 0 -4.4 -6 0 -12z',rad(g,0,-3,9,[0,'#FFFBE0'],[.5,'#FFC94E'],[1,'#F0803A']))}),q=[X+a*k,Y+(b-9)*k];SN.put(x,s,q[0],q[1],{sx:k*.8,sy:k*.8*f});x.save();x.globalCompositeOperation='screen';x.globalAlpha=.5;SN.put(x,K.glow(64,'#FFB45E'),q[0],q[1]-4*k,{sx:.3*k,sy:.3*k});x.restore()}};
const deckNight=(o={})=>x=>S.deck(x,{sky:o.sky||'dusk',stars:40,moon:o.moon||[330,110,15],sea:'#4A6EA0',sea2:'#26406E',floor:o.floor||310,line:o.line||214,awning:0,clouds:[[60,120,1.1,'#C98AA8','#8E6AA0',.6]],things:o.things});
const eight=()=>spr('eight',70,84,35,74,g=>{const c='#FFC936';shape(g,'M0 -70C-15 -70 -21 -60 -19 -51C-18 -45 -14 -41 -10 -38C-19 -34 -25 -28 -25 -18C-25 -5 -14 2 0 2C14 2 25 -5 25 -18C25 -28 19 -34 10 -38C14 -41 18 -45 19 -51C21 -60 15 -70 0 -70z',-25,-70,50,72,{col:c,ink:1,lw:2.4,tex(){for(let i=0;i<14;i++){g.fillStyle=['#F45F8A','#2FA9AE','#fff'][i%3];g.beginPath();g.arc(-20+(i*13)%42,-64+(i*17)%62,2,0,TAU);g.fill()}}});for(const[a,b,p,q]of[[0,-53,8,8],[0,-19,11,10]])el(g,a,b,p,q,'#8E5A6E',INK,2.2)});
Z.s07=[
{ music:'tender',tod:.9,move:{pan:[6,0],zoom:1.04},
  light:{amb:'#A48AB6',pools:[[200,150,220,'#FFD9A0',.75],[200,420,170,'#FFC384',.65]],glow:[[200,110,160,'#FF9A45',.26]],vig:.45},
  back:{paint:x=>{deckNight()(x);bunting(x,-10,60,410,46,34,11,{lamps:1,cols:LAMPS,size:26})}},
  cast:[{who:'gloria',x:120,y:432,k:3.7,dir:1,anim:T=>T.l(0)<0?'think':'idle',face:T=>T.n<2?'worry':'o',look:[1,-.2]},{who:'rex',x:286,y:434,k:3.6,dir:-1,anim:T=>T.l(1)>=0?'talk':'idle',face:T=>T.n<2?'smile':'worry',look:[-1,0]}],
  over(x,T){lampGlow(x,sagOf(-10,60,410,46,34),11,T)} },
{ wait:1,sfx:[[.5,'sparkle',{v:.5}]],move:{pan:[-9,0],zoom:1.05,at:[170,260]},still:2.4,
  light:{amb:'#9C84AE',pools:[[170,250,240,'#FFE0A8',1],[170,200,110,'#FFFFFF',.7]],glow:[[166,196,120,'#FFB45E',.42]],vig:.5},
  back:{paint:x=>{deckNight({floor:280,line:190})(x);bunting(x,-20,40,420,10,46,9,{size:34});at(x,0,0,2.4,g=>{contact(g,74,184,70,9,.5);K.cloth(g,4,146,140,46,{col:'#FFF6EE',col2:'#F45F8A',pattern:'check',step:5,hem:'lace',folds:8,flare:5});shape(g,'M2 146Q74 138 146 146Q148 153 144 154Q74 148 4 154Q0 153 2 146z',2,140,146,14,{col:'#FFFDF8',lw:.7})})}},
  cast:[],
  props:[{z:1,x:292,y:362,draw(x,T){x.rotate(.2+sin(T.t*.9)*.015);SN.put(x,eight(),0,0,{sx:1.25,sy:1.25})}},{z:2,x:0,y:0,draw(x,T){cake(x,166,366,2.05,T,0)}},{z:3,x:62,y:384,draw(x){SN.put(x,giftS(),0,0)}},{z:4,x:0,y:0,draw(x,T){/* whoever did all this has just left */const u=io(N(.2,2.6,T.t));x.translate(T.calm?24:lerp(-46,38,u),0);x.rotate(sin(T.t*3)*.03);SN.cast.draw(x,'dasha',446,452,{k:3.6,dir:1,t:T.t,anim:'tiptoe',ph:T.t*1.6,face:'calm',shadow:false})}}],
  over(x,T){flames(x,166,366,2.05,T);for(let i=0;i<5;i++){const u=(T.t*.4+i*.2)%1;spark(x,96+i*38,150+sin(i*3)*40,.7*sin(u*PI),sin(u*PI),u)}} },
{ sfx:[[.2,'sparkle',{v:.4}]],move:{zoom:1.05,at:[200,250]},
  light:{amb:'#8A78AC',pools:[[200,300,230,'#FFDCA4',1],[200,320,110,'#FFFFFF',.6],[330,120,100,'#FFD9A0',.4]],glow:[[200,310,130,'#FFB45E',.4]],vig:.5},
  back:{paint:x=>{deckNight({floor:270,line:180,moon:[52,70,14]})(x);bunting(x,-10,34,410,34,26,11,{lamps:1,cols:LAMPS,size:22})}},
  cast:[{who:'gloria',x:92,y:356,k:2.9,dir:1,anim:'hug',face:'love',z:2},{who:'rex',x:312,y:352,k:2.9,dir:-1,anim:'clap',face:'joy',z:1},{who:'captain',x:356,y:372,k:2.5,dir:-1,anim:'salute',face:'proud',z:1.5},{who:'max',x:206,y:396,k:3.5,dir:1,anim:'hug',face:T=>T.n<2?'calm':T.l(1)>.5?'o':'calm',outfit:{hat:'party'},look:[.4,0],z:4},{who:'ruby',x:300,y:416,k:3.1,dir:-1,anim:T=>T.line===1?'point':'write',face:'flat',look:[-1,0],z:5},{who:'coco',x:112,y:404,k:2.6,dir:1,anim:'clap',face:'joy',z:5},{who:'dasha',x:26,y:372,k:2.7,dir:1,anim:'idle',tool:'mug',face:'smile',look:[1,.2],z:0}],
  props:[{z:6,x:0,y:0,draw(x){SN.put(x,clothTop(),0,404)}},{z:7,x:0,y:0,draw(x,T){cake(x,206,436,1.15,T,0)}}],
  over(x,T){lampGlow(x,sagOf(-10,34,410,34,26),11,T,22);flames(x,206,436,1.15,T)} }];
const giftS=()=>spr('gift',90,80,45,68,g=>{contact(g,0,0,36,6,.4);g.rotate(-.05);shape(g,rd(-30,-44,60,44,3),-30,-44,60,44,{col:'#8ED0D6',ink:1,lw:2,tex(){g.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<14;i++){g.beginPath();g.arc(-26+(i*17)%56,-38+(i*11)%36,2,0,TAU);g.fill()}g.fillStyle='#F45F8A';g.fillRect(-7,-46,11,50);g.fillRect(-32,-26,64,9)}});for(const s of[-1,1])shape(g,`M0 -44C${s*8} -62 ${s*28} -62 ${s*24} -50C${s*20} -42 ${s*8} -42 0 -44z`,s>0?0:-28,-60,28,18,{col:'#F45F8A',ink:1,lw:1.8});/* too much tape */for(const[a,b,r]of[[-22,-10,.5],[20,-38,-.4],[16,-6,.2],[-24,-36,-.2]])at(g,a,b,1,q=>rr(q,-8,-3,16,6,.6,'rgba(255,250,230,.75)','rgba(160,140,110,.6)',.6),r)});
const clothTop=()=>SN.spr('scene/clothtop',428,90,14,6,g=>{shape(g,'M-20 12Q200 -10 420 12V100H-20z',-20,-4,440,104,{col:'#FFF9F0',lw:1.6,tex(){for(let i=0;i<14;i++)soft(g,`M${i*32} 26q4 30 -4 70`,'#C9B0CC',5,.35)}})},2);

/* ================= 8. s08 Untied ================= */
/* a sea that has got up; X,Y = crest, w wide, h high */
const wave=(x,X,Y,w,h,c='#3E6E8E')=>{const d=`M${X-w*.7} ${Y+h}C${X-w*.4} ${Y+h*.7} ${X-w*.3} ${Y+h*.1} ${X} ${Y}C${X+w*.16} ${Y-h*.06} ${X+w*.24} ${Y+h*.1} ${X+w*.2} ${Y+h*.2}C${X+w*.1} ${Y+h*.12} ${X+w*.04} ${Y+h*.3} ${X+w*.12} ${Y+h*.5}C${X+w*.25} ${Y+h*.8} ${X+w*.5} ${Y+h*.9} ${X+w*.8} ${Y+h}z`,p=path(x,d,lin(x,X,Y,X+w*.1,Y+h,[0,lt(c,.45)],[.4,c],[1,dk(c,.35)]),dk(c,.5),1.4);
  inside(x,p,()=>{for(let i=0;i<6;i++)soft(x,`M${X-w*.6+i*w*.1} ${Y+h}Q${X-w*.2+i*w*.05} ${Y+h*.5} ${X-w*.02+i*w*.03} ${Y+h*.12}`,i%2?'#E6F6FA':dk(c,.4),3,.35)});for(let i=0;i<16;i++){const u=i/15,a=X-w*.16+u*w*.4,b=Y+h*(.1+.16*Math.pow(abs(u-.4)*1.6,2))-3+sin(i*2.7)*3,r=4+(i*3.1)%5;el(x,a,b,r,r*.8,'rgba(255,255,255,.93)')}for(let i=0;i<9;i++)el(x,X-w*.2+(i*29)%(w*.6),Y-8-(i*11)%22,1.6,1.6,'rgba(255,255,255,.85)')};
const rainDeck=x=>{S.deck(x,{sky:['#2E3560','#4C5A88','#7C88A8'],floor:316,line:226,awning:0,sea:'#3E628A',sea2:'#22395E',clouds:[[70,70,2,'#5A6690','#3E4870',.8],[310,50,2.3,'#5A6690','#3E4870',.8],[200,130,1.6,'#66729A','#465078',.7]]});for(const[a,b,w]of[[80,400,52],[250,440,64],[350,372,36]])el(x,a,b,w,w*.15,'rgba(180,196,236,.35)','rgba(255,255,255,.25)',1);at(x,330,316,1,g=>{path(g,'M0 0V-240',null,'#5E3F30',9);path(g,'M-1.6 0V-240',null,'#A8744E',3)})};
const umbr=()=>spr('umbrBig',160,190,80,160,g=>{g.scale(2.8,2.8);SN.cast.brush.TOOL.umbrella[4](g);path(g,'M0 4V9q0 3 2.6 2.4',null,INK,2.2)});
const lampGlow=(x,P,n,T,s=26)=>{x.save();x.globalCompositeOperation='screen';for(let i=0;i<n;i++){const p=P((i+.5)/n);x.globalAlpha=.55+.15*sin(T.t*2+i*1.7);SN.put(x,K.glow(64,'#FFB45E'),p[0],p[1]+s*.4,{sx:.62,sy:.62})}x.restore()};
const sagOf=(X0,Y0,X1,Y1,g)=>u=>[lerp(X0,X1,u),lerp(Y0,Y1,u)+g*4*u*(1-u)];
Z.s08=[
{ music:'comic',sfx:[[.6,'baron'],[2,'meow',{v:.5}]],move:{zoom:1.06,at:[220,260]},
  light:{amb:'#B9A2C4',pools:[[210,270,190,'#FFE3BC',.85]],vig:.42},
  back:{paint:[x=>{sky(x,['#5A5AA0','#B97FA8','#F2B08C'],196);cloud(x,300,70,1.4,'#D9A0B4','#A87AA8',.7);path(x,'M-14 200V178Q30 164 70 176T140 180V200z','#5E5488');for(let i=0;i<7;i++){rr(x,4+i*19,170-(i*7)%13,12,26,1,'#4E4478');el(x,10+i*19,180,2,2.4,'#FFD98A')}S.sea(x,196,130,{col:'#6E7EB4',col2:'#3E4E86'});/* the pier, already far */at(x,88,206,1,g=>{K.box(g,-36,-7,60,6,{col:'#7A5A5E',r:1});for(const a of[-30,-10,14])rr(g,a,-2,4,14,.6,'#5E4450');path(g,'M10 -7v-9M7 -16h6',null,'#3E3450',3)});x.setLineDash([]);path(x,'M104 214Q170 236 240 330',null,'rgba(255,255,255,.5)',3)},
    x=>{at(x,-M,322,3.4,g=>K.boards(g,0,0,128,46,{col:'#C98F56',n:9,vp:80,rnd:SN.rng(4)}));for(let i=0;i<4;i++){const X=26+i*124;shape(x,rd(X-6,236,12,96,3),X-6,236,12,96,{col:'#FFF8EC',side:true,lw:1.2,line:'#A98F86'})}rr(x,-M,226,W+28,15,7,lin(x,0,226,0,241,[0,'#E9B27C'],[1,'#A8693C']),'#6E3F2A',1.4)}]},
  cast:[{who:'baron',x:214,y:398,k:5.6,dir:1,anim:'sit',look:[.2,0]}],
  props:[{z:399,x:0,y:0,draw(x,T){/* two ends of an evening */rope(x,'M20 474Q10 380 74 392Q130 402 150 342',13);x.save();x.translate(150,340);x.rotate(-.5+sin(T.t*2)*.04);for(let i=0;i<7;i++)path(x,`M0 4Q${(i-3)*4} -10 ${(i-3)*7} ${-20-(i%3)*6}`,null,i%2?'#D9B27C':'#B98A54',2.6);x.restore();for(const[a,b,r]of[[262,420,.4],[300,404,-.6],[250,440,1.2],[318,430,.1]])at(x,a,b,1,g=>path(g,'M-8 0Q0 -4 8 1',null,'#B98A54',3),r)}},{z:401,x:0,y:0,draw(x,T){const s=spr('fibre',30,10,15,5,g=>{path(g,'M-13 1Q-4 -4 2 0T13 -1',null,'#8E6A3E',3.4);path(g,'M-13 1Q-4 -4 2 0T13 -1',null,'#D9B27C',2)});SN.put(x,s,236,316,{rot:.4+sin(T.t*2.4)*.1})}}] },
{ music:'triumph',fx:'rain',loop:'rain',sfx:[[.4,'thunder'],[1.4,'horn']],move:{pan:[0,-8],zoom:1.06,at:[210,200]},
  light:{amb:'#B4BEDC',pools:[[250,190,210,'#FFF0C8',.95],[210,330,150,'#FFE3BC',.6]],glow:[[318,40,130,'#FFD98A',.42]],vig:.45},
  back:{paint:[x=>{sky(x,['#26305A','#50648E','#B9C6C8'],320);x.fillStyle=rad(x,320,36,260,[0,'rgba(255,240,190,.9)'],[.25,'rgba(255,226,160,.4)'],[1,'rgba(255,220,150,0)']);x.fillRect(-M,-M,W+28,400);for(let i=0;i<5;i++)beam(x,320,20,16,60+i*90,380,80,'#FFF0C0',.28);for(const[a,b,k]of[[50,50,2.2],[190,20,2],[370,110,1.7],[100,120,1.6]])cloud(x,a,b,k,'#66769E','#3A4670',.92);wave(x,70,190,190,220,'#44728E');wave(x,330,230,170,190,'#3A6484')},
    x=>{/* the bridge, heeling */x.save();x.translate(200,400);x.rotate(-.1);at(x,-240,-34,2.6,g=>K.boards(g,0,0,190,60,{col:'#C98F56',n:13,vp:60,rnd:SN.rng(3)}));for(let i=0;i<7;i++){const X=-190+i*62;shape(x,rd(X-4,-106,8,76,2),X-4,-106,8,76,{col:'#FFF8EC',side:true,lw:1,line:'#A98F86'})}rr(x,-240,-114,480,10,5,lin(x,0,-114,0,-104,[0,'#E9B27C'],[1,'#A8693C']),'#6E3F2A',1.4);shape(x,'M-26 -24L-18 -92H22L30 -24z',-26,-92,56,70,{col:'#A8693C',ink:1,lw:2,tex(){K.fibres(x,-26,-92,56,70,SN.rng(4),'v',.14)}});x.restore()}]},
  cast:[{who:'captain',x:240,y:402,k:4.1,dir:-1,anim:'shout',face:T=>T.t%4<2.6?'joy':'laugh',look:[-.6,-.8],rot:T=>-.1+sin(T.t*1.1)*.03}],
  props:[{z:410,x:158,y:342,draw(x,T){x.rotate(-.1+sin(T.t*1.3)*.5);SN.put(x,wheel(),0,0,{sx:1.3,sy:1.3})}},{z:0,x:334,y:96,draw(x,T){/* the flag has waited too */path(x,'M0 -90V250',null,INK,8);path(x,'M0 -90V250',null,'#A8744E',5);x.beginPath();const f=(u,v)=>[-u*92,-70+v*48+sin(u*5-T.t*7)*7*u];x.moveTo(0,-70);for(let i=1;i<=10;i++)x.lineTo(...f(i/10,0));for(let i=10;i>=0;i--)x.lineTo(...f(i/10,1));x.closePath();x.fillStyle='#2E4A78';x.fill();x.strokeStyle=INK;x.lineWidth=2;x.stroke();for(const v of[.2,.5,.8]){x.beginPath();for(let i=0;i<=10;i++)x[i?'lineTo':'moveTo'](...f(i/10,v));x.strokeStyle='#FFF3DF';x.lineWidth=4.4;x.stroke()}}}],
  over(x,T){for(let i=0;i<12;i++){const u=(T.t*.7+i*.083)%1,a=(i*47)%200-30;el(x,a+u*90,330-150*sin(u*PI)*(.5+(i%4)*.2),2.6,2.6,`rgba(255,255,255,${.8*(1-u)})`)}} },
{ music:'tender',loop:'rain',fx:'rain',move:{pan:[5,0],zoom:1.04},
  light:{amb:'#8E92C0',pools:[[150,300,170,'#FFD9A8',.95],[330,150,120,'#FFC98A',.6]],glow:[[330,120,60,'#FF9A45',.6]],vig:.46},
  back:{paint:x=>{rainDeck(x);at(x,318,86,2.4,g=>K.lamp(g,-2,0,15,24,{kind:'lantern',shadow:false}))}},
  cast:[{who:'dasha',x:112,y:424,k:3.3,dir:1,anim:'idle',face:T=>T.t<1?'flat':'smile',look:[1,-.4]},{who:'tim',x:272,y:428,k:3.3,dir:-1,anim:'point',face:'smile',look:[-1,.1],outfit:{wet:1}}],
  props:[{z:432,x:190,y:322,draw(x,T){x.rotate(-.34+sin(T.t*1.2)*.01);SN.put(x,umbr(),0,0,{sx:1.32,sy:1.32});SN.put(x,S.fist(),6,-22,{sx:-4,sy:4,rot:.3})}}],
  over(x,T){/* it runs off the edge, on to him */const s=spr('dropb',8,10,4,5,g=>path(g,'M0 -4Q3 1 0 3.4Q-3 1 0 -4z','#BDE6F6','#4D9CC4',.8));for(let i=0;i<9;i++){const u=(T.t*1.1+i*.111)%1;SN.put(x,s,[238,40,246,250][i%4]+(i%3)*3,[204,250,210,214][i%4]+u*u*190,{sx:1.2,sy:1.6,a:1-u*.6})}for(let i=0;i<3;i++){const u=(T.t*1.4+i*.33)%1;SN.put(x,spr('splash',14,8,7,6,g=>path(g,'M-5 0Q-4 -4 -5.6 -5M0 0V-6M5 0Q4 -4 5.6 -5',null,'rgba(225,236,255,.85)',1),3),262+i*14,222-2*i,{sx:1.2,sy:1.2,a:1-u})}} },
{ loop:'rain',sfx:[[2.8,'gull']],move:{zoom:1.06,at:[190,220]},still:5.2,
  light:{amb:'#9A9CCB',pools:[[200,260,210,'#FFE0B4',.95]],glow:[[352,64,90,'#C8D4FF',.3]],vig:.44},
  back:{paint:x=>{sky(x,['#2E3560','#5A6A9C','#A9B4D0'],290);for(const[a,b,k]of[[60,60,2.6],[230,20,2.2]])cloud(x,a,b,k,'#66729E','#465080',.85);moon(x,352,62,20);cloud(x,372,82,1.3,'#8A96C0','#5E6A98',.8);S.sea(x,270,120,{col:'#4A6E98',col2:'#28406A'});rr(x,-20,346,440,16,8,lin(x,0,346,0,362,[0,'#D9A070'],[1,'#8E5A3C']),'#5E3A2A',1.6);for(let i=0;i<5;i++)shape(x,rd(20+i*92,362,11,120,3),20+i*92,362,11,120,{col:'#F3EAE0',side:true,lw:1.2,line:'#A98F86'})}},
  cast:[{who:'dasha',x:116,y:474,k:4.6,dir:1,anim:'idle',face:T=>T.l(1)>2.2&&T.l(1)<5?'joy':'smile',look:T=>T.l(1)>1.6?[.7,-1]:[1,-.4],shadow:false},{who:'tim',x:314,y:486,k:4.5,dir:-1,anim:'point',face:T=>T.n<2?'o':'smile',look:T=>T.l(1)<1.5?[-1,0]:T.l(1)<2.8?[-.4,-1]:T.l(1)<4.4?[-1,.1]:[.3,1],outfit:{wet:1},shadow:false},{who:'bosun',x:226,y:137,from:[470,-60],at:3.1,dur:1.4,ease:'out',go:'fly',k:2.7,dir:-1,anim:'idle',z:600,when:T=>T.t>3.1}],
  props:[{z:599,x:206,y:290,draw(x,T){x.translate(0,T.t>4.4&&T.t<4.7?3:0);x.rotate(-.04);SN.put(x,umbr(),0,0,{sx:1.9,sy:1.6});SN.put(x,S.fist(),8,24,{sx:-5.4,sy:5.4,rot:.1})}}],
  over(x,T){/* he has been looked at. It takes a while to reach the ears */const b=T.calm?.8:.8*io(N(2.8,4.6,T.l(1)));if(b>0)for(const X of[264,322]){x.globalAlpha=b;x.fillStyle=rad(x,X,300,22,[0,'rgba(240,70,96,.75)'],[.5,'rgba(240,70,96,.4)'],[1,'rgba(240,70,96,0)']);x.fillRect(X-22,278,44,44)}x.globalAlpha=1;for(let i=0;i<8;i++){const u=(T.t*.9+i*.13)%1;path(x,`M${(i*53)%400} ${u*460}l-3 16`,null,`rgba(214,230,255,${.5*(1-N(2,6,T.t))+.1})`,1.4)}} }];

/* ================= 9. s09 The first word: gold, then grey, then one lamp, then nobody ================= */
const SUN=[322,176,24];
const goldDeck=(o={})=>x=>{S.deck(x,{sky:['#F29A72','#FFCB8A','#FFF0C0'],sun:o.sun||SUN,floor:o.floor||306,line:o.line||214,sea:'#E0A070',sea2:'#8E5E78',awning:o.awning||0,rail:o.rail,clouds:[[70,96,1.3,'#FFE0B0','#F2A98C',.85],[190,60,.9,'#FFE0B0','#F2A98C',.7]],things:o.things});/* long shadows of the rail */x.save();x.globalAlpha=.16;for(let i=0;i<8;i++){const X=6+i*56,f=o.floor||306;path(x,`M${X-4} ${f+6}h8l-96 170h-16z`,'#3a1238')}x.restore()};
const line2=(x,Y,T,list,X0=-10,X1=410,sag=12)=>{path(x,`M${X0} ${Y}Q${(X0+X1)/2} ${Y+sag*2} ${X1} ${Y}`,null,'#8E6A5A',2);for(const[u,k,c,w,h]of list){const X=lerp(X0,X1,u),y=Y+sag*4*u*(1-u),a=T.still?0:sin(T.t*1.3+u*6)*.05;x.save();x.translate(X,y);x.rotate(a);SN.put(x,spr('wash'+k,w+16,h+16,w/2+8,6,g=>{K.cloth(g,-w/2,0,w,h,{col:c,pattern:k%2?'stripe':'none',col2:'#FFF6EE',flare:1,ink:1,lw:1.2});for(const s of[-1,1])rr(g,s*w*.36-1.4,-3,2.8,8,.8,'#E9C08A',INK,.7)}),0,0,{sx:1.7,sy:1.7});x.restore()}};
Z.s09=[
{ music:'yacht',wait:.8,sfx:[[.2,'giggle']],delay:.9,move:{zoom:1.06,at:[200,330],dur:14},
  light:{amb:'#FFE2C8',pools:[[200,360,170,'#FFFFFF',.8]],glow:[[322,176,150,'#FFC070',.4]],vig:.42},
  back:{paint:goldDeck()},
  live(x,T){line2(x,196,T,[[.34,1,'#8ED0D6',26,28],[.58,2,'#F6D0DA',24,34]])},
  cast:[{who:'dasha',x:186,y:322,k:1.7,dir:1,anim:'hang',face:'calm',look:[0,-1],z:300},
    {who:'captain',x:276,y:346,k:2.4,dir:-1,anim:'hug',face:'joy',z:310},{who:'max',x:142,y:384,k:2.6,dir:1,anim:'hips',face:'smile',look:[.8,1],z:320},{who:'ruby',x:262,y:372,k:2.6,dir:-1,anim:'write',face:'proud',look:[-.8,1],z:321},
    {who:'gloria',x:40,y:456,k:3.9,dir:1,anim:'hug',face:'love',look:[1,.8],rot:.12,z:452},{who:'rex',x:360,y:466,k:3.9,dir:-1,anim:T=>T.line===1?'shout':'clap',face:'joy',look:[-1,.8],rot:-.1,z:453},{who:'coco',x:202,y:434,k:3.6,dir:1,anim:'sit',face:'smile',look:T=>T.t<1?[-.6,-.3]:T.n<2?[-1,-.2]:[1,-.2],z:440}] },
{ music:'none',wait:1.6,delay:2.2,sfx:[[3.3,'freeze']],move:{pan:[12,0],zoom:1.05,at:[250,250],dur:9},still:4,
  light:{amb:'#FFE0C2',pools:[[130,330,170,'#FFFFFF',.8],[320,240,120,'#FFF6E0',.7]],glow:[[352,150,150,'#FFC070',.42]],vig:.44},
  back:{paint:goldDeck({sun:[352,150,24],floor:290,line:196})},
  live(x,T){line2(x,150,{t:T.l(0)>=0?T.starts[0]:T.t,still:0},[[.5,1,'#8ED0D6',26,28],[.64,2,'#F6D0DA',24,34],[.93,3,'#FFE0A0',26,30]])},
  cast:[{who:'coco',x:104,y:T=>446-3*abs(sin(T.l(0)>0&&T.l(0)<1.2?T.l(0)*5:0)),k:6.4,dir:1,anim:T=>T.t<1.5?'sit':'hang',face:T=>T.t<1.1?'o':'smile',look:T=>T.t<1.1?[-.2,-.5]:[1,-.6],rot:T=>T.t<1.5?0:.07*io(N(1.5,2.1,T.t)),z:440},
    {who:'dasha',x:312,y:372,k:3.05,dir:-1,anim:T=>T.l(0)>=0?'idle':'shake',t:T=>T.l(0)>=0?1+min(1,T.l(0)*.2):T.t+3,face:T=>T.l(0)<0?'calm':'o',look:T=>T.l(0)<0?[-.2,1]:[-1,.35],z:372}],
  props:[{z:373,when:T=>T.l(0)>=0,x:0,y:0,draw(x,T){/* the towel is on her shoulder now */x.translate(326,276);x.rotate(.1);SN.put(x,towel(12,22),0,0,{sx:2.2,sy:2.2})}}],
  over(x,T){for(let i=0;i<9;i++){const u=(i*.381+min(T.t,2.4)*.03)%1;SN.put(x,L.mote(),200+u*200,90+((i*67)%260),{sx:2,sy:2,a:.5})}} },
{ music:'none',wait:1.6,delay:3.1,sfx:[[3.1,'parrot']],move:{zoom:1.16,at:[196,214],dur:7},still:3.6,
  light:{amb:'#E8C6B8',pools:[[196,230,150,'#FFFFFF',.75]],glow:[[352,150,140,'#FFC070',.26]],vig:.56},
  back:{paint:goldDeck({sun:[352,150,24],floor:290,line:196})},
  cast:[{who:'rex',x:86,y:412,k:3.3,dir:1,anim:'idle',t:1,face:'o',look:[1,.1],z:410},{who:'captain',x:332,y:396,k:2.8,dir:-1,anim:'idle',t:1.2,face:'o',look:[-1,.1],z:396},{who:'gloria',x:198,y:438,k:4.2,dir:1,anim:'idle',t:1,face:T=>T.t<2?'smile':T.t<2.6?'flat':'sad',look:T=>T.t<1.2?[.2,.9]:[1,.1],z:438},{who:'max',x:40,y:440,k:2.9,dir:1,anim:'idle',t:1,face:'o',look:[1,.2],z:441},{who:'ruby',x:300,y:446,k:2.9,dir:-1,anim:'write',t:1,face:'worry',look:[-1,-.4],z:442},
    {who:'oscar',x:326,y:T=>172,k:2.6,dir:-1,anim:T=>T.t<3?'idle':'talk',z:500,look:[-1,.3]}],
  props:[{z:499,x:0,y:0,draw(x){SN.put(x,spr('boom',170,34,10,17,g=>{shape(g,rd(-6,-7,166,14,6),-6,-7,166,14,{col:'#A8744E',ink:1,lw:1.6,tex(){K.fibres(g,-6,-7,166,14,SN.rng(2),'h',.14)}});for(let i=0;i<4;i++)path(g,`M${24+i*30} -7v14`,null,'#F3E3C8',3.4)}),256,176)}}] },
{ music:'hush',wait:1.5,delay:1.2,sfx:[[.5,'clock']],move:{zoom:1.05,at:[200,250],dur:16},
  light:{amb:'#6E6AA8',pools:[[78,240,130,'#FFD9A0',1],[78,390,110,'#FFC384',.7],[332,300,130,'#D4DCFF',.85]],glow:[[78,190,80,'#FF9A45',.32]],vig:.6},
  back:{paint:x=>{/* a ship's corridor going away; two doors, and what is between them */
      const q='#E9DCC8';fill(x,lin(x,0,0,0,340,[0,dk(q,.3)],[.4,q],[1,lt(q,.1)]));path(x,'M-14 -14H414L262 108H138z',lin(x,0,-14,0,108,[0,'#B9A890'],[1,'#D9C8B0']),al('#6E5A6E',.4),1);path(x,'M138 108H262V280H138z',lin(x,0,108,0,280,[0,'#B9AEC4'],[1,'#8E86AE']),al('#6E5A6E',.5),1);
      path(x,'M-14 474L138 280H262L414 474z',lin(x,0,280,0,474,[0,'#8E5E48'],[1,'#C08A5E']));for(let i=0;i<9;i++)path(x,`M${138+i*15.5} 280L${-14+i*53.5} 474`,null,'rgba(70,30,40,.35)',1.3);path(x,'M172 280H228L286 474H114z',lin(x,0,280,0,474,[0,'#7E3446'],[1,'#A84A5E']),'#E2B45C',2);
      el(x,200,176,21,21,rad(x,196,170,26,[0,'#FFF3C8'],[.6,'#D9A441'],[1,'#8E6426']),'#6E4A20',1.4);el(x,200,176,15,15,lin(x,0,160,0,192,[0,'#2C3670'],[1,'#6A78B4']));moon(x,206,172,4);
      for(const s of[-1,1])path(x,s<0?'M-14 330L138 214':'M414 330L262 214',null,'#C98350',4);
      /* left: her door, light inside. right: the other one */
      const door=(s,lit)=>{x.save();if(s>0){x.translate(W,0);x.scale(-1,1)}path(x,'M18 60L122 122V300L18 432z',lit?lin(x,18,0,122,0,[0,'#FFE9B8'],[1,'#F2B874']):lin(x,18,0,122,0,[0,'#6E78A8'],[1,'#525C90']),'#8E5E40',7);path(x,'M18 60L122 122V300L18 432z',null,'#C98F5E',4);x.restore()};door(-1,1);door(1,0);path(x,'M-14 474L18 432L122 300L196 474z','rgba(255,217,150,.34)')}},
  cast:[{who:'gloria',x:88,y:428,k:3.5,dir:1,anim:'idle',face:T=>T.l(0)<0?'calm':T.l(1)>.6?'sad':'proud',look:T=>T.l(0)>=0&&T.l(1)<0?[1,.3]:[-.2,1]},{who:'dasha',x:314,y:424,k:3.25,dir:-1,anim:'idle',face:T=>T.l(1)<0?'flat':T.l(1)<1.6?'smile':'sad',look:T=>T.l(1)>1.6?[-.3,1]:[-1,-.1]}] },
{ music:'night',wait:1.5,still:3.4,sfx:[[.6,'fabric',{v:.6}],[2.2,'snore',{v:.3}]],move:{zoom:1.07,at:[190,330],dur:14},
  light:{amb:'#6764A6',pools:[[200,96,90,'#E8EEFF',1],[196,330,170,'#C8D2FF',.85],[364,250,110,'#FFC98A',.75]],glow:[[200,96,90,'#AFC0FF',.3]],vig:.56},
  back:{paint:x=>{room(x,{z:2.4,line:290,wall:{col:'#C9DCE6',motif:'stripe',rail:0},floor:{col:'#B9855A'}});for(let i=0;i<7;i++)rr(x,-M,34+i*42,W+28,2,0,'rgba(90,80,120,.16)');
      el(x,200,96,50,50,rad(x,190,82,66,[0,'#FFF3C8'],[.6,'#D9A441'],[1,'#8E6426']),'#6E4A20',2);el(x,200,96,38,38,lin(x,0,58,0,134,[0,'#2A3570'],[1,'#7484C4']),'#7E5520',1.6);inside(x,'M162 96a38 38 0 1 0 76 0a38 38 0 1 0 -76 0z',()=>{moon(x,212,86,10);S.sea(x,112,30,{col:'#5E76B0'})});for(let i=0;i<8;i++){const a=i*PI/4+.4;el(x,200+cos(a)*44,96+sin(a)*44,2.6,2.6,'#FFF3C8','#8E6426',.8)}
      /* the door is already open, and something stands in it */at(x,330,66,2.4,g=>S.door(g,0,0,40,93,{open:lin(g,0,0,0,93,[0,'#FFE0A8'],[1,'#D99A5E'])}));suitcase(x,364,304,1.9)}},
  cast:[{who:'coco',x:176,y:404,k:4.1,dir:1,anim:'sleep',face:'sleep',z:30,shadow:false},{who:'dasha',x:288,y:392,k:3.7,dir:-1,anim:'idle',face:T=>T.t<2.2?'calm':'sad',look:[-.9,1],rot:-.1,z:20}],
  props:[{z:22,x:0,y:0,draw(x){SN.put(x,cribBed(),0,284)}},{z:29,x:T=>T.calm?250:lerp(278,250,io(N(.5,2.2,T.t))),y:T=>T.calm?404:lerp(364,404,io(N(.5,2.2,T.t))),draw(x,T){x.rotate(lerp(-.4,0,io(N(.5,2.2,T.t))));x.scale(1+.012*sin(T.t*1.5),1);SN.put(x,scarfNest(),0,0)}},{z:40,x:0,y:0,draw(x){SN.put(x,cribRail(),0,398)}}] },
{ music:'hush',wait:1.6,delay:1.6,sfx:[[1,'gull',{v:.3}],[.3,'wind',{v:.4}]],move:{pan:[-14,0],zoom:1.03,dur:20},still:4,
  light:{amb:'#DCCFE2',pools:[[330,190,190,'#FFF0DC',.9]],glow:[[352,200,130,'#FFC9A0',.3]],vig:.4},
  back:{paint:[x=>{sky(x,['#8A98CC','#D0B4CC','#FFE0C0'],222);x.fillStyle=rad(x,356,206,130,[0,'rgba(255,246,222,1)'],[.3,'rgba(255,226,190,.5)'],[1,'rgba(255,220,180,0)']);x.fillRect(180,40,240,190);path(x,'M190 222Q250 190 320 206T414 196V230H190z','#B4A8C8');S.sea(x,216,260,{col:'#A8B0D0',col2:'#6E7CAC'});for(let i=0;i<5;i++){x.fillStyle=`rgba(255,250,244,${.24-i*.03})`;el(x,120+i*70,226+i*9,130,7+i,x.fillStyle)}},
    x=>{/* the ship sleeps, one window does not */S.ship(x,58,262,1.02,{lit:[4]});},x=>{const d='M-14 474L-14 392L330 252L414 252V268L190 474z',p=path(x,d,lin(x,0,250,0,474,[0,'#B9A09C'],[1,'#8E7076']),'#6E5460',1.6);inside(x,p,()=>{for(let i=0;i<26;i++){const u=i/25,k=Math.pow(u,1.7);const X=lerp(372,-20,k),Y=lerp(256,440,k);path(x,`M${X-20-120*k} ${Y-4+10*k}L${X+60+190*k} ${Y+14+80*k}`,null,'rgba(70,40,60,.34)',1+k*2)}grain(x,-M,240,W+28,240,.6)});path(x,'M-14 392L330 252',null,'rgba(255,240,220,.7)',2.4);
      for(const[a,b,k]of[[36,400,1.5],[196,336,.95],[296,292,.6]]){path(x,`M${a} ${b}v${-62*k}`,null,'#5E4654',7*k);path(x,`M${a-1.4*k} ${b}v${-62*k}`,null,'#A08488',2.4*k);el(x,a,b-62*k,5*k,3*k,'#C9B0AC','#5E4654',1)}path(x,'M36 307Q120 330 196 277Q250 284 296 255',null,'#7E6470',2)}]},
  cast:[{who:'dashaBack',x:T=>T.calm?262:lerp(226,300,N(0,22,T.t)),y:T=>T.calm?330:lerp(350,307,N(0,22,T.t)),k:T=>T.calm?1.02:lerp(1.16,.84,N(0,22,T.t)),anim:'walk',ph:T=>T.t*4.2,tool:'suitcase'}] }];

/* ================= 10. s10 Me: everything white except what she has brought ================= */
const WHITE='#F2F4F7';
/* a room where nobody has ever put anything down. o: line, glass (the wall of windows), night */
S.white=(x,o={})=>{const l=o.line||292,z=2.4;at(x,0,0,z,g=>{K.concrete(g,-6,-6,172,l/z+6,{col:o.col||'#E9EDF2',rnd:SN.rng(o.seed||3),marks:o.marks});});
  fill(x,lin(x,0,l,0,H+M,[0,o.floor0||'#C9D1DC'],[.5,o.floor1||'#DCE3EA'],[1,o.floor2||'#EEF2F6']),-M,l,W+2*M,H+M-l);for(let i=0;i<9;i++)path(x,`M${200+(i-4)*62} ${l}L${200+(i-4)*150} ${H+M}`,null,'rgba(120,130,156,.2)',1);for(const q of[.16,.44])path(x,`M-14 ${l+(H-l)*q}H414`,null,'rgba(120,130,156,.2)',1);
  x.fillStyle=lin(x,0,l,0,l+16,[0,'rgba(60,60,96,.24)'],[1,'rgba(60,60,96,0)']);x.fillRect(-M,l,W+2*M,16);if(o.things)o.things(x,l)};
/* a mirror-like floor: the same thing upside down, faint */
const gloss=(x,X,Y,w,h,c,a=.3)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,al(c,a)],[1,al(c,0)]);x.fillRect(X-w/2,Y,w,h)};
const autumn=(x,Y,list,o={})=>{for(const[X,r,c]of list)S.trees(x,[[X,Y,r]],c)};
/* art: a figure, an egg, a thing with a hole. One of them is a coat */
const sculpt=(x,X,Y,k,n)=>at(x,X,Y,k,g=>{contact(g,0,0,14,3,.3);shape(g,rd(-11,-16,22,16,1),-11,-16,22,16,{col:'#E4E8EE',lw:.7});const c='#FAFBFD';if(n===0)shape(g,'M-7 -16C-12 -30 4 -34 -2 -46C-4 -54 8 -56 7 -48C12 -38 4 -32 9 -16z',-10,-54,22,38,{col:c,lw:.8});else if(n===1)shape(g,'M-9 -26C-9 -38 -5 -44 0 -44C5 -44 9 -38 9 -26C9 -19 5 -16 0 -16C-5 -16 -9 -19 -9 -26z',-9,-44,18,28,{col:c,lw:.8,round:1});
  else{shape(g,'M-10 -16C-16 -34 -8 -50 2 -50C14 -50 14 -32 8 -16z',-14,-50,26,34,{col:c,lw:.8});el(g,1,-36,4.4,6,'#B9C3D2','#98A2B8',.7)}});
S.car=(x,X,Y,k=1)=>at(x,X,Y,k,g=>{contact(g,0,2,170,12,.45);for(const a of[-96,98]){el(g,a,-16,24,24,'#3E4460','#2A2E48',2);el(g,a,-16,14,14,rad(g,a-4,-20,18,[0,'#fff'],[.6,'#D7DEE6'],[1,'#8E98B0']),'#5E6680',1);el(g,a,-16,4,4,'#AEB8CC')}
  shape(g,'M-158 -20C-160 -46 -150 -54 -112 -56C-92 -58 -84 -84 -62 -88H54C78 -88 92 -62 106 -56C146 -54 160 -46 158 -20H128A30 30 0 0 0 68 -20H-66A30 30 0 0 0 -126 -20z',-160,-88,320,70,{col:'#F6F7FA',lw:1.6,line:'#7A829C',dark:.2});
  for(const[d,X,w]of[['M-78 -58C-72 -74 -66 -80 -58 -80H-20V-58z',-78,60],['M-12 -80H48C62 -80 70 -70 78 -58H-12z',-12,90]]){shape(g,d,X,-80,w,24,{col:'#8E9CBE',lw:1.2,line:'#5E6680',light:.6})}path(g,'M-16 -88V-20M-150 -40H150M36 -58V-20',null,'rgba(90,100,130,.5)',1.2);for(const a of[-34,18])rr(g,a,-48,14,3.4,1.6,'#C3CBDA','#7A829C',.7);
  el(g,150,-42,7,8,rad(g,148,-44,10,[0,'#fff'],[1,'#F2D9A0']),'#7A829C',1.2);rr(g,-164,-28,14,8,4,'#D7DEE6','#7A829C',1);rr(g,146,-28,20,8,4,'#D7DEE6','#7A829C',1)});
const leafFloor=(x,n,Y0,Y1,X0=-10,X1=410,s=5)=>{const R=SN.rng(s);for(let i=0;i<n;i++){const a=lerp(X0,X1,R()),b=lerp(Y0,Y1,R()),c=['#D9803A','#B9502F','#E3A93B','#C4683F'][i%4];K.leaf(x,a,b,11+R()*7,8,{rot:R()*TAU,col:c,line:dk(c,.4),lw:.6})}};
Z.s10=[
{ music:'villa',tod:.3,fx:'leaves',sfx:[[.5,'wind',{v:.4}],[1.2,'violetta',{v:.7}]],move:{pan:[8,0],zoom:1.03},
  light:{amb:'#F6EEEE',pools:[[270,260,200,'#FFFFFF',.7]],vig:.28},
  back:{paint:[x=>{sky(x,'autumn',250);path(x,'M-14 236Q90 196 200 218T414 206V300H-14z','#C9B2B4');autumn(x,270,[[150,50,'#C4683F'],[262,56,'#D9803A'],[204,44,'#E3A93B'],[392,62,'#C4683F']]);autumn(x,282,[[20,70,'#D9803A'],[96,52,'#E3A93B'],[-6,84,'#B9502F'],[330,66,'#E3A93B']]);},
    x=>{at(x,0,276,2.4,g=>K.grass(g,-6,0,172,14,{col:'#C9A860'}));fill(x,lin(x,0,300,0,474,[0,'#B9B4C0'],[1,'#D3CFD6']),-M,306,W+28,180);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(-M,304,W+28,4);leafFloor(x,46,300,466,-10,150);S.car(x,262,384,1.18)},x=>{/* a stop where nothing stops */at(x,104,372,1,g=>{/* a bench for whoever is waiting for the bus */contact(g,0,0,62,6,.4);for(const a of[-44,44])path(g,`M${a} 0V-34M${a} -22V-66`,null,'#5E5A78',5);for(const y of[-66,-54])rr(g,-58,y,116,8,2,'#B97A4E','#6E4630',1.2);rr(g,-60,-36,120,9,2,'#C98B5A','#6E4630',1.2)});path(x,'M34 402V196',null,'#5E5A78',5);shape(x,rd(10,176,50,34,5),10,176,50,34,{col:'#5E9BC4',lw:1.4});at(x,35,193,1.1,g=>{rr(g,-13,-8,26,14,3,'#fff');rr(g,-10,-5,8,5,1,'#5E9BC4');rr(g,1,-5,8,5,1,'#5E9BC4');el(g,-7,7,2.6,2.6,'#fff');el(g,7,7,2.6,2.6,'#fff')})}]},
  cast:[{who:'dasha',x:80,y:426,k:3,dir:1,anim:'idle',tool:'suitcase',outfit:{coat:true},face:T=>T.l(0)<0?'sad':T.l(0)<1.6?'o':'flat',look:T=>T.l(0)<0?[-.2,.8]:[1,-.1]},{who:'violetta',x:262,y:430,k:3.35,dir:-1,anim:'talk',face:'sly',look:[-1,0]}] },
{ sfx:[[.3,'fabric',{v:.5}]],move:{zoom:1.04},gap:.9,
  light:{amb:'#F3EEF2',pools:[[200,150,200,'#FFF6E6',.8]],vig:.34},
  back:{paint:x=>fill(x,lin(x,0,0,0,240,[0,'#C9D3E4'],[1,'#F2E0C4']))},
  live(x,T){/* autumn goes by outside, and slows down before something white */const p=T.calm?5.8:T.t<4?T.t:5.8-1.8*Math.exp((4-T.t)/1.8);for(let i=0;i<7;i++){const u=((i*.143-p*.05)%1+1)%1,X=u*560-80,s=spr('atree'+i%3,150,170,75,160,g=>S.trees(g,[[0,0,66]],['#D9803A','#B9502F','#E3A93B'][i%3]),1.6);SN.put(x,s,X,250+i%2*12,{sx:1+i%2*.3,sy:1+i%2*.3})}if(p>3.8)SN.put(x,gateW(),282+(5.8-p)*220,238);SN.put(x,cabin(),0,0)},
  cast:[{who:'violetta',x:118,y:440,k:3.7,dir:1,anim:T=>T.l(1)>=0?'hips':'sit',sit:true,face:T=>T.l(1)<0?'proud':T.l(1)<1.6?'smile':'sly',look:T=>T.l(1)<0?[-.4,-.4]:[1,0],shadow:false},{who:'dasha',x:290,y:440,k:3.5,dir:-1,anim:'sit',sit:true,outfit:{coat:true},face:T=>T.l(1)<.8?'flat':T.l(1)<3?'o':'flat',look:T=>T.l(1)>3?[.2,-1]:[-1,0],shadow:false}],
  props:[{z:460,x:294,y:470,draw(x){x.drawImage(caseSprite().c,-62,-104,124,110)}}] },
{ wait:.5,sfx:[[.6,'step'],[3,'robot',{v:.4}]],move:{zoom:1.05,at:[200,280]},
  light:{vig:.24},
  back:{place:'villa',at:[116,277],zoom:2.24,hide:[]},tod:.35,
  cast:[{who:'violetta',x:112,y:392,k:2.75,dir:-1,anim:T=>T.line===2?'fan':'idle',face:T=>T.n<3?'proud':'smile',look:T=>T.line===2?[1,0]:[-1,-.4]},{who:'dasha',x:206,y:410,k:2.6,dir:-1,anim:'idle',tool:'suitcase',outfit:{coat:true},face:T=>T.n<3?'o':'flat',look:T=>T.n<2?[1,-.6]:[-1,0]},{who:'robot',x:T=>T.calm?318:lerp(410,284,N(.8,7,T.t)),y:426,k:2.4,dir:-1,anim:'walk',ph:T=>T.t*3,face:'smile',z:426}],
  props:[{z:1,x:0,y:0,draw(x){SN.put(x,SN.spr('scene/trail',190,60,0,0,g=>leafFloor(g,7,14,46,10,170,8)),222,384)}}] },
{ music:'hush',move:{zoom:1.04,at:[260,330]},
  light:{amb:'#E4E8F2',pools:[[130,200,210,'#FFFFFF',.8]],vig:.34},
  back:{paint:x=>S.white(x,{line:300,col:'#EEF1F5',marks:0,things(g,l){fill(g,lin(g,0,30,0,190,[0,'#C9D6E8'],[1,'#F0E6DE']),40,30,110,150);for(const[a,b,w,h]of[[36,26,118,6],[36,178,118,6],[36,26,6,158],[148,26,6,158],[92,26,5,158]])rr(g,a,b,w,h,1,'#fff','#A9B3C6',.8);
    at(g,60,l+66,2.9,q=>{contact(q,38,0,50,5,.32);K.box(q,-3,-34,5,34,{col:'#FFFFFF',mat:'paint',r:1});K.box(q,0,-14,78,11,{col:'#F3F5F9',mat:'paint',r:1.4});shape(q,rd(1,-24,78,13,4),1,-24,78,13,{col:'#FCFDFF',lw:.8,line:'#A9B3C6',dark:.12});shape(q,rd(3,-31,20,9,4),3,-31,20,9,{col:'#FFFFFF',lw:.8,line:'#A9B3C6',dark:.1})});pane(g,60,l+80,120,70,.8,'#FFFFFF',.5)}})},
  cast:[{who:'dasha',x:196,y:398,k:2.7,dir:1,anim:'sit',sit:true,face:T=>T.l(0)<1.8?'sad':T.l(0)<3.4?'flat':'smile',look:T=>T.l(0)<1.8?[-.3,1]:[1,.6],z:372,shadow:false}],
  props:[{z:420,x:316,y:416,draw(x){x.drawImage(caseSprite().c,-54,-88,108,94)}}] }];
const gateW=()=>SN.spr('scene/gatew',260,220,130,210,g=>{fill(g,lin(g,0,-120,0,0,[0,'#F6F8FB'],[1,'#DDE4EC']),-130,-104,260,110);for(const s of[-1,1]){shape(g,rd(s*70-13,-172,26,176,2),s*70-13,-172,26,176,{col:'#FBFCFE',lw:1.4,line:'#98A2B8'});el(g,s*70,-182,13,13,rad(g,s*70-4,-187,20,[0,'#fff'],[1,'#C9D1DE']),'#98A2B8',1.3)}fill(g,'#E9EEF4',-56,-150,112,154);for(let i=0;i<9;i++)rr(g,-54+i*12.6,-158,5,162,2,'#fff','#A9B3C6',.9);for(const y of[-132,-44])rr(g,-57,y,114,6,2,'#fff','#A9B3C6',.9)},2);
const cabin=()=>SN.spr('scene/cabin',428,488,14,14,g=>{const c='#F4F6F9';path(g,'M-14 -14H414V474H-14zM34 60Q36 40 58 40H180V200H22zM196 40H344Q364 40 368 60L380 200H196z',null);const p=new Path2D('M-14 -14H414V474H-14zM34 60Q36 40 58 40H180V200H22zM196 40H344Q364 40 368 60L380 200H196z');g.fillStyle=lin(g,0,-14,0,474,[0,'#D3DAE4'],[.3,c],[1,'#D9DFE8']);g.fill(p,'evenodd');for(const d of['M34 60Q36 40 58 40H180V200H22z','M196 40H344Q364 40 368 60L380 200H196z'])path(g,d,'rgba(255,255,255,.12)','#98A2B8',3);
  /* the back seat: buttons in rows, nobody has leaned on it */shape(g,rd(-24,216,448,150,30),-24,216,448,150,{col:'#FBFCFE',lw:1.4,line:'#A9B3C6',tex(){for(let j=0;j<3;j++)for(let i=0;i<11;i++){const X=6+i*40+(j%2)*20,Y=250+j*36;soft(g,`M${X} ${Y}l20 36M${X} ${Y}l-20 36`,'#8E98B8',3,.26);el(g,X,Y,3,3,'#D3DAE6','#98A2B8',.8)}}});shape(g,rd(-24,350,448,140,22),-24,350,448,140,{col:'#EEF1F6',lw:1.4,line:'#A9B3C6'})},2);

/* ================= 11. s11 Good night ================= */
Z.s11=[
{ music:'hush',wait:.8,delay:1.4,sfx:[[.6,'step']],move:{zoom:1.05,at:[200,240],dur:18},
  light:{amb:'#7F86BC',pools:[[200,330,130,'#FFE0B4',1],[200,300,60,'#FFFFFF',.8]],glow:[[214,296,60,'#FF9A45',.5]],vig:.62},
  back:{paint:x=>{const q='#EDF0F5';fill(x,q);path(x,'M-14 -14H414L250 150H150z',lin(x,0,-14,0,150,[0,'#D3DAE6'],[1,'#EDF1F6']));path(x,'M-14 474L150 290H250L414 474z',lin(x,0,290,0,474,[0,'#C3CCDA'],[1,'#E9EDF3']));for(const s of[0,1]){x.save();if(s){x.translate(W,0);x.scale(-1,1)}path(x,'M-14 -14L150 150V290L-14 474z',lin(x,-14,0,150,0,[0,'#E2E7EF'],[1,'#C9D2E0']));
      for(const[a,b]of[[4,44],[62,88],[102,120],[130,142]]){const t=v=>150+(140)*((150-v)/150)*0,top=v=>150-(150-v)*.72,bot=v=>290+(150-v)*1.06;path(x,`M${a} ${bot(a)}V${top(a)}L${b} ${top(b)}V${bot(b)}z`,lin(x,a,0,b,0,[0,'#FBFCFE'],[1,'#E4E9F1']),'#A9B3C8',1.3);el(x,b-(b-a)*.2,(top(b)+bot(b))/2+10,1.4+(150-b)*.02,1.4+(150-b)*.02,'#98A2B8')}x.restore()}
      rr(x,150,150,100,140,0,lin(x,0,150,0,290,[0,'#D9E0EA'],[1,'#C3CCDC']),'#A9B3C8',1);path(x,'M180 290V186H220V290',"#EEF2F7",'#A9B3C8',1.2)}},
  cast:[{who:'dasha',x:200,y:356,k:1.75,dir:1,anim:'idle',tool:'candle',face:T=>T.t<1.2?'smile':T.l(0)>1?'flat':'smile',look:T=>T.t<1.2?[-1,0]:T.l(0)>1?[0,1]:[1,0]}],
  over(x,T){} },
{ wait:.8,delay:1.1,sfx:[[.4,'robot'],[3,'lightoff']],move:{zoom:1.05,at:[200,340]},still:2.2,
  dim:T=>T.calm?0:N(2.9,3.1,T.t)*.72,
  light:{amb:'#8E94C6',pools:[[200,360,170,'#DDF6FF',.95],[330,120,130,'#FFE0B4',.7]],vig:.6},
  back:{paint:x=>S.white(x,{line:210,seed:8,things(g,l){for(const X of[40,250]){rr(g,X,-14,100,l+14,0,'#FBFCFE','#A9B3C8',1.6);el(g,X+84,110,4,4,'#98A2B8')}gloss(g,200,410,220,60,'#7ED8E0',.3)}})},
  cast:[{who:'dasha',x:320,y:316,k:3.4,dir:-1,anim:'idle',tool:'candle',face:'flat',look:[-.7,1],z:1},{who:'robot',x:T=>T.calm?178:lerp(130,178,out(N(0,1,T.t))),y:416,k:8.4,dir:1,anim:'idle',face:T=>T.l(0)>=0&&T.l(0)<1.6?'joy':'smile',z:9}],
  over(x,T){const a=T.calm?0:N(2.9,3.1,T.t);if(a>0){x.globalCompositeOperation='screen';x.globalAlpha=a*.7;SN.put(x,K.glow(64,'#6FE8F0'),182,330,{sx:2,sy:1.4});x.globalCompositeOperation='source-over'}} }];

/* ================= 12. s12 Something ================= */
Z.s12=[
{ music:'night',tod:1,sfx:[[.3,'cry'],[2.6,'yawn']],move:{pan:[5,0],zoom:1.04},
  back:{place:'mansion',at:[106,139],zoom:2.78,hide:['activity']},
  cast:[{who:'coco',x:322,y:236,k:2.7,dir:-1,anim:'cry',face:'cry',clip:[250,40,140,166],z:20,shadow:false},{who:'rex',x:206,y:396,k:3.3,dir:1,anim:'read',face:T=>T.l(0)>2.2?'sleep':'tired',look:[0,1],rot:T=>T.l(0)>2.2?.06*sin(T.t*1.1)+.03:0},{who:'gloria',x:92,y:410,k:3.2,dir:1,anim:'idle',face:'worry',look:[1,-.4]}],
  props:[{z:412,x:0,y:0,draw(x){for(const[n,a,b,k,r]of[['bear',40,436,2.1,-.3],['duck',150,440,2,0],['rings',300,430,2.2,0],['ball',356,410,2,0]])thing(n)(x,a,b,k,r)}}] },
{ wait:1,delay:1.4,still:4.4,sfx:[[.3,'cry',{v:.7}]],move:{pan:[-9,0],zoom:1.05,at:[180,270],dur:16},
  light:{amb:'#6C6AAC',pools:[[86,180,120,'#FFD9A0',.9],[214,330,170,'#C8D0FF',.8]],glow:[[44,110,60,'#FF9A45',.45]],vig:.56},
  back:{paint:[x=>{room(x,{z:2.6,line:276,wall:{col:'#BCDFE3',motif:'flower',rail:24},floor:{col:'#D9A066'}});at(x,18,66,2.5,g=>K.lamp(g,0,0,18,84,{kind:'floor'}));at(x,258,40,2.6,g=>win(g,0,0,42,40,()=>{fill(g,lin(g,0,0,0,40,[0,'#3A4690'],[1,'#8C88D0']),0,0,42,40);moon(g,18,12,4.6,{half:1});for(const[a,b]of[[12,24],[28,8],[31,28]])el(g,a,b,.7,.7,'#FFF6D8')},{curtain:'#D98AA0'}));
      /* the chair by the lamp, and what hangs on it */at(x,104,330,2.8,g=>{contact(g,0,0,15,3.6,.5);const c='#C98350';for(const s of[-1,1]){shape(g,rd(s*11-1.6,-52,3.2,52,1.4),s*11-1.6,-52,3.2,52,{col:c,side:1,lw:.9})}for(const y of[-51,-43])shape(g,rd(-11,y,22,4.6,1.6),-11,y,22,4.6,{col:lt(c,.1),lw:.9});shape(g,rd(-14,-23,28,5,2),-14,-23,28,5,{col:lt(c,.16),lw:.9})})},
    x=>leafToys(x)]},
  cast:[{who:'gloria',x:226,y:426,k:3.9,dir:-1,anim:'kneel',t:1,face:T=>T.l(0)>1.6?'sad':'tired',look:[.3,-.2],z:400},{who:'coco',x:168,y:430,k:3.7,dir:-1,anim:T=>T.t<1.4?'cry':'point',face:T=>T.t<1.4?'cry':'sad',look:[-1,-.7],z:410}],
  props:[{z:331,x:0,y:0,draw(x,T){SN.put(x,scarfHang(),104,186,{rot:sin(T.t*1.1)*.012})}}],
  over(x,T){for(let i=0;i<2;i++)spark(x,122-i*30,208+i*40,.5*(.5+.5*sin(T.t*2+i*2)),.7)} }];
const leafToys=x=>{for(const[n,a,b,k,r]of[['blocks',330,440,2.5,0],['dino',52,440,2.4,0],['ball',360,370,2.3,0],['duck',300,372,2,0],['bear',28,372,2.2,-.4],['rings',150,466,2.3,0],['train',262,470,2.4,0]])item(x,n,a,b,k,r)};
const scarfHang=()=>spr('scarfHang',74,120,37,8,g=>{const c='#8ED0D6';shape(g,'M-22 -3Q0 -7 22 -3L20 8L14 92Q4 88 -6 94L-4 40L-14 62L-26 58z',-26,-6,48,100,{col:c,ink:1,lw:2.4,tex(){folds(g,[[-10,0,-18,58,7],[4,2,0,90,7],[14,2,9,90,6]],c,.6);for(const y of[76,68])path(g,`M-8 ${y+1}L18 ${y-1}`,null,'#FFF6E6',3);for(const y of[46,40])path(g,`M-26 ${y-2}L-4 ${y+2}`,null,'#FFF6E6',2.4)}});for(let i=0;i<6;i++)path(g,`M${-5+i*3.6} ${93-i*.4}v9`,null,INK,2.6),path(g,`M${-5+i*3.6} ${93-i*.4}v8.4`,null,c,1.4)});

/* ================= 13. s13 Fourteen rooms and one crumb ================= */
const pancakes=()=>spr('pancakes',80,50,40,40,g=>{contact(g,0,0,32,6,.4);shape(g,'M-34 -6H34Q28 4 14 4H-14Q-28 4 -34 -6z',-34,-6,68,10,{col:'#FBFCFE',ink:1,lw:1.8});for(let i=0;i<5;i++){const a=(i*7)%5-2;shape(g,`M${-25+a} ${-9-i*5}a25 7 0 1 0 50 0a25 7 0 1 0 -50 0z`,-25+a,-16-i*5,50,14,{col:'#F0B65E',ink:1,lw:1.5,fill:rad(g,a-6,-13-i*5,30,[0,'#FFDD94'],[.7,'#F0B65E'],[1,'#C97E34'])})}});
const candleS=()=>spr('candleS',40,70,20,66,g=>{contact(g,0,0,16,4,.4);shape(g,'M-14 -4H14Q12 2 6 2H-6Q-12 2 -14 -4z',-14,-4,28,6,{col:'#D7DEE6',ink:1,lw:1.6});shape(g,rd(-5,-38,10,36,2),-5,-38,10,36,{col:'#FFFBF2',ink:1,lw:1.6,side:1});path(g,'M5 -34q4 4 2 10q-3 2 -4 -2','#FFFBF2',INK,1.2)});
const candleFire=(x,X,Y,k,T)=>{const f=1+.12*sin(T.t*9+X)+.06*sin(T.t*17);SN.put(x,spr('cflame',20,34,10,28,g=>path(g,'M0 -26C8 -14 7 0 0 2C-7 0 -8 -14 0 -26z',rad(g,0,-6,18,[0,'#FFFDE8'],[.5,'#FFD05A'],[1,'#F0803A']))),X,Y-40*k,{sx:k*.8,sy:k*f*.8,rot:sin(T.t*3)*.05});x.save();x.globalCompositeOperation='screen';x.globalAlpha=.75;SN.put(x,K.glow(64,'#FFB45E'),X,Y-50*k,{sx:1.5*k*f,sy:1.5*k*f});x.restore()};
Z.s13=[
{ music:'tender',sfx:[[.3,'lightoff'],[1,'thunder',{v:.3}]],move:{zoom:1.05,at:[210,340]},
  tod:1,light:{amb:'#B4B0E0',pools:[[206,380,220,'#FFCB8E',1],[206,370,90,'#FFF0D0',.8]],vig:.6},
  back:{place:'villa',at:[100,277],zoom:2.24,hide:['fireplace'],S:{dark:.8}},
  cast:[{who:'violetta',x:116,y:462,k:3.6,dir:1,anim:'sit',sit:true,shadow:false,clip:[-20,0,440,432],z:420,face:T=>T.l(0)<0?'o':T.l(2)>1.6?'smile':'flat',look:T=>T.n<2?[0,1]:[.8,.1]},{who:'dasha',x:302,y:424,k:3.4,dir:-1,anim:'sit',sit:true,face:T=>T.l(2)>1?'joy':'smile',look:[-1,0]}],
  props:[{z:421,x:116,y:440,draw(x){SN.put(x,spr('puddle',190,60,95,40,g=>{const c='#5B3A8C';contact(g,0,6,80,8,.5);el(g,72,2,9,5,'#3A2A5E',INK,1.8);shape(g,'M-24 -26C-46 -24 -72 -10 -84 4C-70 12 -40 8 -22 12C0 6 24 14 40 9C56 12 76 8 80 0C74 -16 58 -30 40 -30C26 -30 20 -22 8 -22C-4 -22 -14 -28 -24 -26z',-84,-31,166,45,{col:c,ink:1,lw:2.2,tex(){folds(g,[[-18,-22,-60,8,8],[-2,-20,-14,10,7],[26,-28,14,10,8],[46,-28,64,4,8]],c,.6)}});for(const[a,b]of[[36,-20],[-34,-16]])soft(g,`M${a-10} ${b}q10 -8 20 0`,'#A98AD8',5,.55)}),0,0)}},{z:430,x:212,y:434,draw(x){SN.put(x,pancakes(),0,0,{sx:1.05,sy:1.05})}},{z:399,x:208,y:392,draw(x){SN.put(x,candleS(),0,0,{sx:1.1,sy:1.1})}}],
  over(x,T){candleFire(x,208,392,1.1,T)} },
{ wait:.6,move:{zoom:1.07,at:[170,240],dur:18},
  light:{amb:'#54569A',pools:[[130,330,190,'#FFCB8E',1],[250,400,110,'#FFE9C4',.8],[312,210,70,'#A9B6EE',.5]],vig:.64},
  back:{paint:x=>{fill(x,lin(x,0,0,0,H,[0,'#C3CBDC'],[1,'#E4E8F0']));/* one doorway inside another, and all of them empty */const X=300,Y=300;for(let i=0;i<9;i++){const k=Math.pow(.74,i),w=170*k,h=330*k,c=i%2?'#C9D2E2':'#DFE5EE',px=X+i*3,py=Y-30*(1-k);rr(x,px-w/2,py-h*.72,w,h,0,lin(x,0,py-h*.72,0,py+h*.28,[0,dk(c,.05+i*.05)],[1,dk(c,.02+i*.05)]),'#8E98B4',2.4*k+.4);path(x,`M${px-w/2} ${py+h*.28}L${px-w*.37} ${py+h*.18}H${px+w*.37}L${px+w/2} ${py+h*.28}z`,'rgba(90,100,150,.28)')}fill(x,lin(x,0,392,0,474,[0,'#C3CCDA'],[1,'#E4E9F0']),-M,392,W+28,90)}},
  cast:[{who:'violetta',x:134,y:492,k:5.1,dir:1,anim:'think',face:T=>T.l(0)<0?'calm':T.l(0)<2.6?'sad':'worry',look:T=>T.l(0)<1.4?[1,.6]:[.7,-.2],shadow:false}],
  props:[{z:500,x:290,y:446,draw(x){SN.put(x,candleS(),0,0,{sx:1.5,sy:1.5})}},{z:501,x:192,y:372,draw(x,T){SN.put(x,cakeBit(),0,0,{sx:1.6,sy:1.6,rot:-.25});SN.put(x,S.fist(),-42,0,{sx:5,sy:5,rot:.1})}}],
  over(x,T){candleFire(x,290,446,1.5,T)} },
{ music:'hush',wait:1.2,delay:3,still:4.2,sfx:[[1.4,'pick',{v:.4}],[2.4,'robot',{v:.5}]],move:{zoom:1.09,at:[196,320],dur:12},
  light:{amb:'#4E5092',pools:[[196,300,200,'#FFCB8E',1],[196,330,80,'#FFF4DC',.95]],vig:.72},
  back:{paint:x=>{fill(x,lin(x,0,0,0,H,[0,'#D3DAE6'],[1,'#EEF1F6']));for(let i=0;i<5;i++)path(x,`M${200+(i-2)*120} -14L${200+(i-2)*210} 474`,null,'rgba(120,130,160,.28)',1.4);for(const y of[96,246,430])path(x,`M-14 ${y}H414`,null,'rgba(120,130,160,.28)',1.4);x.fillStyle=lin(x,0,300,0,350,[0,'rgba(70,50,90,0)'],[1,'rgba(70,50,90,0)']);el(x,205,344,13,3.4,'rgba(60,40,80,.35)')}},
  cast:[{who:'violetta',x:88,y:330,k:5,dir:1,anim:'kneel',t:.55,face:T=>T.l(0)>.9?'smile':'o',look:[1,1],rot:.1,z:1},{who:'dasha',x:330,y:326,k:4.8,dir:-1,anim:'kneel',t:.55,face:T=>T.l(0)>.9?'joy':'o',look:[-1,1],rot:-.1,z:1},
    {who:'robot',x:T=>T.calm?356:lerp(470,350,out(N(2.2,3,T.t)))+(T.t>3.4?6*N(3.4,4,T.t):0),y:446,k:3.6,dir:-1,anim:'idle',face:T=>T.t>3.2?'o':'smile',z:6}],
  props:[{z:4,x:196,y:T=>T.calm?342:lerp(230,342,Math.pow(N(1,1.4,T.t),2))-10*sin(N(1.4,1.7,T.t)*PI),draw(x,T){x.rotate(T.t<1.7?T.t*4:.3);SN.put(x,crumb(),0,0)}}],
  over(x,T){if(T.t>1.7)spark(x,206,330,.7+.2*sin(T.t*3),.6+.3*sin(T.t*3))} }];
const cakeBit=()=>spr('cakeBit',50,34,25,20,g=>{shape(g,'M-21 4C-20 -9 -8 -15 5 -14C18 -13 22 -4 20 3C16 -1 13 2 11 6C6 3 3 7 0 10C-7 11 -18 11 -21 4z',-21,-15,42,26,{col:'#F0B65E',ink:1,lw:1.8,fill:rad(g,-4,-6,26,[0,'#FFDD94'],[.7,'#F0B65E'],[1,'#C97E34'])});for(const[a,b]of[[-8,-2],[4,-6],[-2,4],[10,-4]])el(g,a,b,1.7,1.3,'rgba(150,84,30,.5)')});
const crumb=()=>spr('crumb',30,26,15,18,g=>{shape(g,'M-10 2C-12 -5 -6 -7 -4 -11C1 -14 6 -11 8 -7C13 -5 11 2 8 4C3 6 -6 6 -10 2z',-12,-13,24,19,{col:'#F0B65E',ink:1,lw:1.8,fill:rad(g,-3,-6,14,[0,'#FFE9AE'],[.6,'#F0B65E'],[1,'#C97E34'])});for(const[a,b]of[[-3,-3],[3,-6],[3,1]])el(g,a,b,1.2,1,'rgba(150,84,30,.6)')});

/* ================= 14. s14 Tree Number Two ================= */
/* a tree with somebody's face in it. The person stands behind, only the face is seen. X,Y = roots, k as for people */
S.tree=(x,X,Y,k,face,T,o={})=>{const id=o.who||'violetta',s=o.s||.9;x.save();x.translate(X,Y);if(o.rot)x.rotate(o.rot);x.scale(k*(o.dir<0?-1:1),k);const sw=sin((T?T.t:1)*1.3)*.012;x.transform(1,0,sw,1,0,0);
  SN.put(x,spr('treeBack'+(o.col||''),96,96,48,86,g=>{contact(g,0,1,20,5,.4);const c=o.col||'#5E9A4E',R=SN.rng(5);shape(g,'M-11 1C-8 -12 -9 -24 -8 -34H8C9 -24 8 -12 12 1Q7 -3 4 1Q0 -3 -4 1Q-8 -3 -11 1z',-12,-34,24,36,{col:'#A8774C',ink:1,lw:1.1,tex(){K.fibres(g,-12,-34,24,36,SN.rng(2),'v',.2);path(g,'M-3 -10q3 -3 6 0q-1 5 -3 5t-3 -5z','rgba(80,40,30,.5)')}});
    const B=[[0,-66,17],[-17,-58,14],[17,-58,14],[-22,-42,12],[22,-42,12],[-13,-32,10],[13,-32,10],[0,-46,18]];for(const p of[1,0])for(const[a,b,r]of B)el(g,a,b,r+p*1.1,r+p*1.1,p?INK:rad(g,a-r*.3,b-r*.4,r*1.6,[0,lt(c,.4)],[.6,c],[1,dk(c,.25)]));for(let i=0;i<40;i++){const a=B[i%8],t=R()*TAU,q=R()*a[2]*.86;K.leaf(g,a[0]+cos(t)*q,a[1]+sin(t)*q,4.4,3.4,{rot:t,col:lt(c,.1+R()*.4),line:dk(c,.4),lw:.35})}}),0,0);
  const cy=-46,H0=SN.cast.rig[id],hk=s;x.save();x.beginPath();x.ellipse(0,cy,10.6,11,0,0,TAU);x.fillStyle='#4A2A48';x.fill();x.clip();SN.cast.draw(x,id,0,cy-(H0.neck+H0.hc)*hk*(H0.k||1)-.5,{k:hk,t:(T?T.t:1)+2,anim:'idle',shadow:false,face,look:o.look,id:'tree'+id,talk:o.talk});x.restore();el(x,0,cy,10.6,11,null,INK,1.2);x.restore()};
/* the school stage: somebody's sheet for a sky, foil stars */
S.school=(x,o={})=>S.stage(x,{col:'#B9435A',line:330,wing:62,top:1,dark:'#7FA8D0',dark2:'#C9DCE8',floor:'#C08F60',scene(g){g.save();for(let i=0;i<7;i++)soft(g,`M${i*66} 0Q${i*66+16} 160 ${i*66-8} 330`,'#5E86B0',5,.35);path(g,'M-14 334L70 236L120 282L196 212L270 286L330 240L414 330z','#A9C3D8','#7E9EBE',1.6);path(g,'M196 212l-26 24l14 -2l12 8l12 -9l14 4z','#fff');for(const[a,b,r]of[[110,130,13],[204,104,16],[292,136,12],[160,180,8],[250,186,9]]){path(g,`M${a} -14V${b-r}`,null,'rgba(90,90,120,.6)',.9);path(g,star(a,b,r,.5),lin(g,a-r,b-r,a+r,b+r,[0,'#fff'],[.5,'#C9D3E0'],[1,'#98A6BC']),'#7E8AA4',1.2)}g.restore()}});
/* Gloria at eight. The gown was a kitchen curtain until Tuesday, the crown was a shoe box, one sock has given up */
(()=>{const G=SN.cast.rig.gloria,B=SN.cast.rig.ruby,sleeve='#FFF6E6',cap=(l,r,q)=>`M0 ${-r}L${l} ${-q}A${q} ${q} 0 0 1 ${l} ${q}L0 ${r}A${r} ${r} 0 0 1 0 ${-r}z`,ln=(g,d,w=1.06,c=INK)=>path(g,d,null,c,w),skin={l:'#fff1e2',m:'#ffdcc0',d:'#efb294',line:INK};
  const arm={top(g,l){path(g,cap(l,2.8,2.4),lin(g,0,-3,0,3,[0,'#fff'],[.5,sleeve],[1,dk(sleeve,.16)]));ln(g,`M1.4 -2.8L${l} -2.4A2.4 2.4 0 0 1 ${l} 2.4L.4 2.8`)},low(g,l,k){g.save();g.translate(l-.2,0);SN.cast.brush.hand(g,k,skin,.9);g.restore();path(g,cap(l,2,1.7),lin(g,0,-2,0,2,[0,skin.l],[1,skin.d]));ln(g,`M.9 -2L${l} -1.7M${l} 1.7L.9 2`);rr(g,-1.4,-2.7,3,5.4,1,sleeve,INK,.95)}};
  SN.cast.rig.gloriaKid={...B,vkey:undefined,face:'proud',E:{...B.E,iris:G.E.iris,brow:G.E.brow,lash:1,freckle:1,gapTooth:1},hat:G.hat,arm1:arm,hback:G.hback,
    idle(P,t){const s=sin(t*.9);P.ax=6.4+.3*s;P.ay=-4.6+.5*s;P.ah='o';P.az=2;P.bx=-3.4;P.by=5.4;P.bh='g';P.lean=-.04+.02*s;P.hr=.05-.02*s;P.bs=1},
    leg1(g,l){path(g,`M-2.1 0L-1.8 ${l}H1.8L2.1 0z`,lin(g,-2,0,2,0,[0,skin.l],[1,skin.d]),INK,1);rr(g,-2.4,l-3.4,4.8,3.8,1,'#FFFDF6',INK,.9)},
    body(g){rr(g,-2,-24.6,4,4,1,skin.m,INK,1);const c='#F7D9A0';shape(g,'M-5 -22.4C-3 -21 3 -21 5 -22.4C5.6 -19 5 -16.6 4.6 -14.6C7.4 -11 10.4 -7.4 11.6 -4.4Q8.6 -2.4 5.8 -4Q2.8 -2 0 -3.6Q-3 -2 -6 -4Q-9 -2.4 -11.8 -4.4C-10.6 -7.4 -7.4 -11 -4.6 -14.6C-5 -16.6 -5.6 -19 -5 -22.4z',-12,-23,24,21,{col:c,ink:1,lw:1.06,side:1,tex(){folds(g,[[-3,-14,-7,-4,2],[3,-14,7,-4,2],[0,-14,0,-4,1.6]],c,.5);for(const[a,b]of[[-8,-7],[-3.4,-9.4],[1.8,-6.6],[6.6,-8.4],[-2.2,-18.6],[2.6,-17]]){for(let i=0;i<4;i++)el(g,a+cos(i*1.57)*.9,b+sin(i*1.57)*.9,.72,.72,'#E4668E');el(g,a,b,.5,.5,'#FFF3C8')}}});
      path(g,'M-4.8 -15.4Q0 -13.4 4.8 -15.4',null,INK,2.6);path(g,'M-4.8 -15.4Q0 -13.4 4.8 -15.4',null,'#5FA08E',1.5);path(g,'M3 -14.6l1.6 4.4M3.2 -14.8l3 3.2',null,INK,1.9);path(g,'M3 -14.6l1.6 4.4M3.2 -14.8l3 3.2',null,'#5FA08E',1);/* the pin that holds it all */path(g,'M-3 -20.2l3 1.2',null,INK,1.7);path(g,'M-3 -20.2l3 1.2',null,'#E3E9F0',.9)},
    head(g){G.head(g);g.save();g.translate(-1.4,-13);g.rotate(-.1);shape(g,'M-9.6 1.6L-11 -8L-6 -3.4L-3.4 -10.6L0 -4L4 -10.4L6.2 -3.6L11 -8.4L9.6 1.6Q0 4.4 -9.6 1.6z',-11,-11,22,15,{col:'#F4CF5E',ink:1,lw:1.06,grain:.4});for(const[a,b,q]of[[-5.4,-.8,'#E9425E'],[0,.6,'#3E8EDB'],[5.4,-.6,'#5AA85C']])path(g,star(a,b,1.9,.5),q);rr(g,7,-2.6,4.4,2.2,.3,'rgba(255,255,255,.75)','rgba(120,110,130,.5)',.4);g.restore()}};
  SN.cast.rig.gloriaKid.u=B.u;SN.cast.rig.gloriaKid.lu=B.lu;SN.cast.rig.gloriaKid.off=G.off})();
const kid=(x,who,X,Y,k,o)=>SN.cast.draw(x,who,X,Y,{shadow:true,id:'kid'+who,...o,k,sy:1});
/* the photograph itself: brown, creased, with a white edge */
const oldPhoto=()=>SN.spr('scene/oldphoto',250,190,125,95,g=>{g.save();g.translate(2,5);soft(g,rd(-116,-86,232,172,3),'#3a1238',8,.3);g.restore();path(g,rd(-116,-86,232,172,3),'#FBF3E2','#B99E7E',1.4);g.save();g.beginPath();g.rect(-106,-76,212,146);g.clip();g.save();g.translate(-126,-130);g.scale(.63,.63);g.translate(0,20);S.school(g);g.restore();
  S.tree(g,38,60,1.62,'smile',null,{look:[-1,0],dir:1});kid(g,'gloriaKid',-30,64,1.75,{t:1,dir:1,anim:'idle',face:'proud'});
  g.globalCompositeOperation='multiply';fill(g,'#D9A668',-120,-90,250,190);g.globalCompositeOperation='color';fill(g,'rgba(190,140,86,.72)',-120,-90,250,190);g.globalCompositeOperation='screen';fill(g,'rgba(90,60,40,.4)',-120,-90,250,190);g.restore();path(g,'M-60 -86L-34 86M116 30L70 86',null,'rgba(255,248,230,.75)',1.6);path(g,'M-59 -86L-33 86',null,'rgba(120,80,50,.3)',.8)},3);
const SIX=['palm','light','figurehead','sail','buoy','wave'];
Z.s14=[
{ music:'tender',tod:.72,sfx:'paper',move:{zoom:1.06,at:[200,300]},gap:.7,
  light:{pools:[[200,360,170,'#FFE3BC',.6]],vig:.4},
  back:{place:'villa',at:[116,277],zoom:2.24,warm:1},
  cast:[{who:'dasha',x:102,y:434,k:3.7,dir:1,anim:'idle',face:T=>T.n<2?'smile':T.l(1)<3?'o':'smile',look:T=>T.l(1)>3?[1,-.1]:[1,.6]},{who:'violetta',x:302,y:438,k:3.7,dir:-1,anim:'idle',face:T=>T.n<2?'worry':T.l(1)>2?'smile':'calm',look:[-1,.4]}],
  props:[{z:460,x:200,y:T=>366+sin(T.t*1.2),draw(x){x.rotate(-.04);SN.put(x,oldPhoto(),0,0,{sx:.82,sy:.82})}}] },
{ wait:.6,sfx:[[.8,'giggle',{v:.4}]],move:{zoom:1.05,at:[220,290]},
  light:{amb:'#FFE6C4',pools:[[150,320,170,'#FFFFFF',.8]],glow:[[140,20,140,'#FFE9B0',.25]],vig:.5},
  back:{paint:[x=>S.school(x),x=>beam(x,140,-20,40,146,430,210,'#FFF6DC',.5)]},
  cast:[{who:'gloriaKid',x:142,y:410,k:3.3,dir:-1,anim:'idle',face:'proud',look:[-1,-.3]}],
  props:[{z:420,x:0,y:0,draw(x,T){S.tree(x,276,422,3.1,T.l(0)>1.4?'love':'smile',T,{look:[-1,.1]});}}],
  over(x,T){for(let i=0;i<2;i++){const u=(T.t*.16+i*.5)%1;SN.put(x,spr('leafg',16,14,8,7,g=>path(g,'M-7 0Q-2 -6 6 -1Q2 5 -7 0z','#8FBF6A','#4F7A3A',.8)),300+sin(T.t+i*3)*22-i*70,240+u*190,{rot:T.t+i,a:min(1,(1-u)*4)})}} },
{ music:'sneaky',wait:.6,sfx:[[.5,'flash'],[1.7,'flash'],[2.8,'flash']],move:{pan:[12,0],zoom:1.03},
  light:{amb:'#9E90C6',pools:[[356,170,170,'#FFF6DC',1],[200,400,220,'#E9DCFF',.7]],glow:[[372,150,120,'#FFE9B0',.5]],vig:.5},
  back:{paint:x=>{sky(x,'night',330);/* far away and very bright: somebody famous */beam(x,372,330,20,300,-14,90,'#FFF3D0',.4);beam(x,372,330,20,400,-14,70,'#FFF3D0',.4);x.fillStyle=lin(x,0,300,0,474,[0,'#4A3F7E'],[1,'#6E5F9E']);x.fillRect(-M,300,W+28,190);path(x,'M352 300H396L414 330V350H330z','#C93A57');path(x,'M340 318H414M346 318v22M414 318',null,'#E2B45C',3);
      for(const[a,k]of[[44,.9],[110,1.1],[190,.95],[262,1.05]])at(x,a,304,k,g=>{rr(g,-26,-80,52,80,2,'#38336E');for(let i=0;i<8;i++)rr(g,-20+(i%3)*15,-72+(i/3|0)*22,8,11,1,i%3?'#FFD98A':'#4A4488')})}},
  cast:[{who:'gloria',x:374,y:302,k:1.35,dir:-1,anim:'wave',face:'joy',outfit:{coat:'evening'},z:1},...[[44,356,2.05],[126,356,2.05],[212,358,2.05],[70,446,2.15],[172,450,2.2],[290,448,2.05]].map(([X,Y,k],i)=>({who:'violetta',id:'six'+i,disguise:SIX[i],x:X,y:Y,k,dir:1,eyes:T=>T.l(0)>i*.12?1:.5,look:[1,-.1],anim:'idle',z:Y}))],
  over(x,T){for(const[a,b,t]of[[346,268,.5],[398,262,1.7],[360,280,2.8],[392,272,4.4]]){const u=((T.t-t)%5)/.34;if(u>0&&u<1){SN.put(x,K.glow(64,'#FFFFFF'),a,b,{sx:.8,sy:.8,a:1-u});spark(x,a,b,1.1*(1-u),1)}}} },
{ music:'comic',tod:.2,sfx:[[.2,'doorbell'],[1.1,'thud'],[1.5,'thud',{v:.6}],[2.3,'robot',{v:.5}]],move:{zoom:1.04},still:3,
  light:{amb:'#F6EEEE',pools:[[290,220,190,'#FFF6E0',.8]],vig:.3},
  back:{paint:x=>S.white(x,{line:284,col:'#F2DCBE',marks:0,floor0:'#B98A62',floor1:'#D0A073',floor2:'#DDB284',things(g,l){at(g,232,56,2.5,q=>S.door(q,0,0,48,l/2.5-22.4,{frame:'#B97A4E',open:lin(q,0,0,0,92,[0,'#C9D3E4'],[.6,'#F2DDBC'],[1,'#D9A860'])}));inside(g,'M232 56h120v228h-120z',()=>S.trees(g,[[252,284,40],[340,284,52]],'#D9803A'));pane(g,250,l+6,110,100,-.8,'#FFF6DC',.5,1,1);sculpt(g,48,l+14,2.8,1)}})},
  cast:[{who:'guest1',x:292,y:356,k:3,dir:-1,anim:'salute',face:'joy',look:[-1,0]},{who:'dasha',x:118,y:420,k:3.4,dir:1,anim:'idle',face:'o',look:[1,.3]},{who:'robot',x:T=>T.calm?226:226+sin(T.t*14)*(T.t>2.2&&T.t<3.4?2.4:0),y:448,k:2.5,dir:1,anim:'idle',face:T=>T.t>2.2?'o':'smile',z:449}],
  props:[{z:421,x:0,y:0,draw(x,T){form(x,166,336+sin(T.t*2),1.15,.06)}},{z:357,x:366,y:392,draw(x){SN.put(x,crate(),0,0)}},{z:450,x:0,y:0,draw(x,T){for(let i=0;i<9;i++){const u=T.calm?1:out(N(.9+i*.09,2.3+i*.12,T.t)),X=lerp(346,[284,62,250,186,28,316,160,92,342][i],u),Y=lerp(376,[402,452,458,434,424,440,464,438,462][i],u)-24*abs(sin(u*PI*2))*(1-u);thing('apple')(x,X,Y,2,u*6)}}}] },
{ tod:.9,sfx:[[1.4,'trainwhistle',{v:.35}]],move:{pan:[-7,0],zoom:1.05},still:3.6,
  light:{amb:'#B49AC0',pools:[[110,240,190,'#FFD9A8',1],[110,140,90,'#FFFFFF',.7]],glow:[[96,90,60,'#FF9A45',.35]],vig:.46},
  back:{paint:x=>{sky(x,'dusk',260);S.trees(x,[[240,286,56],[330,276,70],[400,290,60]],'#A8583A');/* far below: a small train that has no idea */path(x,'M196 262Q300 240 414 252',null,'#5E4A6E',3);
      for(let i=0;i<4;i++){rr(x,286+i*34,256,31,17,3,i?'#3E6A5E':'#8E3A4A','#3A2A4E',1);if(i)for(let j=0;j<3;j++)rr(x,291+i*34+j*8,260,5.4,5.4,.8,'#FFE29A');else{rr(x,290,246,7,12,1,'#8E3A4A','#3A2A4E',1)}}
      at(x,-M,276,2.4,g=>K.grass(g,0,0,180,90,{col:'#A89A5E',rnd:SN.rng(6)}));path(x,'M60 340H230L330 474H40z',lin(x,0,340,0,474,[0,'#C3B6C4'],[1,'#E0D6DC']));leafFloor(x,34,330,466,190,410,9);
      at(x,-20,-14,2.4,g=>{K.concrete(g,0,0,82,150,{col:'#F0E6DC',rnd:SN.rng(2)});S.door(g,24,36,42,106,{frame:'#FFFFFF',open:lin(g,0,36,0,142,[0,'#FFF2C8'],[1,'#F2B86E'])});K.box(g,16,141,60,6,{col:'#D9CEC8',mat:'paint',r:1})})}},
  cast:[{who:'violetta',x:92,y:352,k:3,dir:1,anim:'idle',face:'sad',look:T=>T.l(0)>3?[.3,1]:[1,.3]},{who:'dasha',x:242,y:434,k:3.7,dir:1,anim:'idle',tool:'suitcase',outfit:{coat:true},face:T=>T.l(0)<0?'flat':T.l(0)<2.8?'sad':'worry',look:[.9,-.3]}],
  props:[{z:353,x:118,y:272,draw(x){thing('apple')(x,0,12,1.5)}}],
  over(x,T){const s=spr('smoke',30,30,15,15,g=>{g.fillStyle=rad(g,0,0,15,[0,'rgba(255,240,240,.7)'],[1,'rgba(255,240,240,0)']);g.fillRect(-15,-15,30,30)},2);for(let i=0;i<4;i++){const u=(T.t*.2+i/4)%1;SN.put(x,s,293-u*40,240-u*46,{sx:.4+u,sy:.4+u,a:sin(u*PI)})}} }];
const crate=()=>spr('crate',90,70,45,60,g=>{contact(g,0,0,38,6,.45);for(let i=0;i<14;i++){const a=-28+(i*11.3)%57,b=-40-(i*5)%9;el(g,a,b,7,7,rad(g,a-2,b-3,10,[0,'#FF9A86'],[.4,'#D84B3E'],[1,'#8E1F2A']),INK,1.2)}for(let i=0;i<3;i++)shape(g,rd(-36,-35+i*12,72,10.4,1.4),-36,-35+i*12,72,10.4,{col:'#D9A86A',ink:1,lw:1.6,tex(){K.fibres(g,-36,-35+i*12,72,10,SN.rng(i+1),'h',.16)}});for(const s of[-1,1])shape(g,rd(s*31-4,-37,8,38,1.4),s*31-4,-37,8,38,{col:'#C08A4E',ink:1,lw:1.5})});

/* ================= memories m1-m3: the same people, seen through a hole in time ================= */
const strip=()=>spr('strip',420,130,210,65,g=>{shape(g,rd(-220,-52,440,104,2),-220,-52,440,104,{col:'#5B3A3E',ink:1,lw:2.4,rim:.3});for(let i=0;i<24;i++)for(const s of[-46,38])rr(g,-214+i*19,s,9,8,2,'#FBE9C8');
  for(let i=0;i<4;i++){const X=-206+i*106;g.save();g.beginPath();g.rect(X,-33,96,66);g.clip();fill(g,rad(g,X+48,0,70,[0,'#FFF0C8'],[1,'#D9A05E']),X,-33,96,66);SN.cast.draw(g,'gloria',X+48+(i%2?4:-3),94,{k:2.3,t:1+i*.09,id:'fr'+i,anim:i<1?'idle':'giggle',face:['talk','o','joy','laugh'][i],shadow:false,dir:i%2?1:-1});g.globalCompositeOperation='multiply';fill(g,'#F0B878',X,-33,96,66);g.restore();g.strokeStyle='#2E1A28';g.lineWidth=1.6;g.strokeRect(X,-33,96,66)}});
const duckling=(x,X,Y,k,r=0)=>thing('duck')(x,X,Y,k,r);
const paperBoat=()=>spr('pboat',80,56,40,44,g=>{shape(g,'M-14 -10L0 -36L14 -10z',-14,-36,28,26,{col:'#F6EEDC',ink:1,lw:1.6});shape(g,'M-34 -14L-20 6H20L34 -14L14 -10H-14z',-34,-14,68,20,{col:'#F9F3E6',ink:1,lw:1.6});for(let i=0;i<4;i++)path(g,`M${-20+i*2} ${-6+i*3}h${38-i*5}`,null,'rgba(90,70,100,.45)',1);path(g,'M0 -36V-46M0 -46l12 4l-12 4','#E4475D',INK,1.2)});
const tubFront=()=>SN.spr('scene/tubf',420,190,210,20,g=>{shape(g,'M-196 0H196C200 70 170 140 110 150H-110C-170 140 -200 70 -196 0z',-196,0,392,150,{col:'#FFFDF8',ink:1,lw:2.4,dark:.24});shape(g,rd(-208,-12,416,20,10),-208,-12,416,20,{col:'#FFFFFF',ink:1,lw:2.4});for(const s of[-1,1])shape(g,`M${s*120} 146C${s*132} 160 ${s*126} 168 ${s*140} 170H${s*108}C${s*100} 160 ${s*106} 152 ${s*104} 146z`,s>0?100:-140,146,40,24,{col:'#D9A441',ink:1,lw:2})},2.2);
const bathroom=x=>{room(x,{z:2.4,line:312,wallKind:'tiles',wall:{flat:true,size:15,col:'#D5E8E4',col2:'#C4DDD9'},floorKind:'tiles',floor:{col:'#F3EDE2',col2:'#9CC4C4',size:18}});at(x,150,34,2.4,g=>win(g,0,0,42,34,()=>{fill(g,lin(g,0,0,0,34,[0,'#F2C08A'],[1,'#FFF0CC']),0,0,42,34)},{curtain:'#8ED0D6'}))};
const FOAM=[[-124,6,24],[-92,10,24],[-46,8,24],[-66,12,20],[60,-6,26],[96,-12,30],[130,-2,24],[-146,2,18],[152,4,18]];
const foam=(x,X,Y,T)=>{for(const[a,b,r]of FOAM)SN.put(x,spr('foam',64,64,32,32,g=>{el(g,0,0,29,29,rad(g,-8,-10,44,[0,'#fff'],[.7,'#F3F8FC'],[1,'#C9DCEE']),'#8EA6C4',1.3);el(g,-9,-10,6,4,'#fff')}),X+a,Y+b+sin(T.t*1.4+a)*2,{sx:r/29,sy:r/29})};
Z.m1=[
{ mem:1,music:'comic',sfx:[[.9,'clap',{v:.5}]],move:{zoom:1.05,at:[150,280]},
  light:{amb:'#7A6A9E',pools:[[134,300,130,'#FFF0CE',1],[134,340,60,'#FFFFFF',.9],[330,330,110,'#FFD9A0',.85]],glow:[[134,-10,120,'#FFE9B0',.3]],vig:.5},
  back:{paint:[x=>S.stage(x,{col:'#6E3A4E',line:316,wing:58,dark:'#3E3350',dark2:'#6A567E',scene(g){for(let i=0;i<7;i++)path(g,`M${i*70-10} -14V316`,null,'rgba(20,10,40,.25)',2);at(g,250,316,1,q=>{path(q,'M0 0V-120M40 0V-120M0 -110H40M0 -80H40M0 -50H40M0 -20H40',null,'#5E4A6E',6)})}}),x=>beam(x,134,-20,34,134,420,190,'#FFF3D0',.6)]},
  cast:[{who:'gloria',x:134,y:396,k:2.6,dir:1,anim:T=>T.l(0)>1?'talk':'idle',talk:T=>T.l(0)<0,face:T=>T.l(0)>.6?'o':'calm',look:T=>T.l(0)>.6?[1,.2]:[0,-.6]},{who:'rex',x:322,y:470,k:3.6,dir:-1,anim:'shout',tool:'megaphone',face:'shout',look:[-1,-.2],shadow:false}],
  props:[{z:500,x:300,y:470,draw(x){SN.put(x,spr('dtable',220,90,90,60,g=>{shape(g,rd(-80,-46,240,14,3),-80,-46,240,14,{col:'#A8693C',ink:1,lw:2});shape(g,rd(-72,-34,220,60,1),-72,-34,220,60,{col:'#7E4A34',ink:1,lw:2});shape(g,'M-52 -48L-14 -52L-12 -46H-50z',-52,-52,40,8,{col:'#FFFDF4',ink:1,lw:1.4})}),0,0)}}] },
{ mem:1,sfx:[[.3,'babylaugh'],[1,'heart']],move:{zoom:1.05},
  light:{amb:'#9A86AE',pools:[[150,280,190,'#FFF0CE',1],[300,320,140,'#FFD9A0',.8]],glow:[[150,-10,140,'#FFE9B0',.3]],vig:.5},
  back:{paint:[x=>S.stage(x,{col:'#6E3A4E',line:316,wing:40,dark:'#3E3350',dark2:'#6A567E'}),x=>beam(x,150,-20,40,150,440,250,'#FFF3D0',.55)]},
  cast:[{who:'gloria',x:138,y:432,k:3.9,dir:1,anim:'giggle',face:'laugh',rot:T=>.08+.04*sin(T.t*7)},{who:'rex',x:296,y:434,k:3.7,dir:-1,anim:'idle',t:1,face:T=>T.t<1.5?'o':'love',look:[-1,0]}],
  over(x,T){for(let i=0;i<4;i++){const u=N(1.5+i*.4,3.6+i*.4,T.t);if(u>0&&u<1)heart(x,300+sin(i*2+T.t)*20,190-u*110,1+.3*(i%2),sin(u*PI),.2*sin(T.t+i))}} },
{ mem:1,music:'tender',tod:1,move:{pan:[10,0],zoom:1.03},
  light:{amb:'#6E6298',pools:[[150,250,200,'#FFCB8E',1],[200,190,110,'#FFF4DC',.95],[350,260,80,'#FFD9A0',.85]],glow:[[72,150,80,'#FF9A45',.5]],vig:.55},
  back:{paint:x=>{room(x,{z:2.4,line:330,wall:{col:'#8EA08A',motif:'damask',rail:0},floor:{col:'#8E5E40'}});at(x,316,120,2.4,g=>S.door(g,0,0,34,88,{open:lin(g,0,0,0,88,[0,'#FFE9B8'],[1,'#F0BE7E'])}));at(x,190,24,2.4,g=>{K.shelf(g,0,0,46,40,{rows:2,fill:true})});at(x,36,96,2.6,g=>K.lamp(g,0,0,28,50,{kind:'table',shadow:false}))}},
  cast:[{who:'gloria',x:360,y:336,k:2.3,dir:-1,anim:'idle',face:'love',look:[-1,0],z:1},{who:'rex',x:184,y:480,k:4,dir:1,anim:'hang',t:1,face:T=>T.l(0)>2.2?'love':'smile',look:[.1,-1],shadow:false,z:5}],
  props:[{z:4,x:0,y:0,draw(x){SN.put(x,spr('desk',440,130,220,10,g=>{shape(g,rd(-230,0,460,20,4),-230,0,460,20,{col:'#A8693C',ink:1,lw:2.4,tex(){K.fibres(g,-230,0,460,20,SN.rng(3),'h',.14)}});shape(g,rd(-220,18,440,110,2),-220,18,440,110,{col:'#8E5434',ink:1,lw:2.4})}),200,390)}},{z:20,x:204,y:T=>206+sin(T.t*1.1)*1.4,draw(x,T){x.rotate(-.05+sin(T.t*.8)*.008);x.scale(.9,.9);SN.put(x,strip(),0,0)}}] }];
Z.m2=[
{ mem:1,music:'comic',sfx:[[.4,'horn',{v:.5}],[1.4,'water',{v:.4}]],move:{zoom:1.05,at:[200,260]},
  light:{amb:'#FFF1E0',pools:[[200,220,200,'#FFFFFF',.7]],vig:.3},back:{paint:bathroom},
  cast:[{who:'captain',x:128,y:392,k:3.3,dir:1,anim:'salute',face:'proud',look:[1,-.1],outfit:{},z:1,shadow:false}],
  props:[{z:2,x:0,y:0,draw(x,T){x.fillStyle=lin(x,0,300,0,340,[0,'#A5DCE4'],[1,'#6CB8C8']);path(x,`M6 312Q200 ${306+sin(T.t*2)*3} 394 312V350H6z`,x.fillStyle);foam(x,190,306,T)}},{z:3,x:T=>268+sin(T.t*.8)*18,y:T=>306+sin(T.t*2.1)*2.4,draw(x,T){x.rotate(sin(T.t*2.1+1)*.08);SN.put(x,paperBoat(),0,0,{sx:1.35,sy:1.35})}},{z:4,x:200,y:322,draw(x){SN.put(x,tubFront(),0,0)}},{z:5,x:352,y:300,draw(x){duckling(x,0,6,1.7)}}] },
{ mem:1,sfx:[[.2,'water'],[1,'drop']],wait:.5,move:{zoom:1.06,at:[210,300]},
  light:{amb:'#F3E4E0',pools:[[210,300,190,'#FFFFFF',.7]],vig:.42},back:{paint:bathroom},
  cast:[{who:'captain',x:120,y:412,k:3.3,dir:1,anim:'freeze',face:'o',look:[1,.6],z:1,shadow:false,rot:T=>sin(T.t*9)*.012}],
  props:[{z:2,x:0,y:0,draw(x,T){const y=T.calm?330:lerp(312,330,N(0,3,T.t));x.fillStyle=lin(x,0,y,0,y+30,[0,'#A5DCE4'],[1,'#6CB8C8']);path(x,`M6 ${y}Q150 ${y-5} 206 ${y+6}Q246 ${y+24} 286 ${y+6}Q330 ${y-5} 394 ${y}V390H6z`,x.fillStyle);for(let i=0;i<4;i++)el(x,246,y+8+i*3,38-i*8,7-i*1.4,null,`rgba(255,255,255,${.8-i*.12})`,2.2)}},
    {z:3,x:T=>246+cos(T.t*3.2)*24,y:T=>(T.calm?338:lerp(316,340,N(0,3,T.t)))+sin(T.t*3.2)*5,draw(x,T){x.rotate(.5+sin(T.t*3)*.12);SN.put(x,paperBoat(),0,0,{sx:1.2*(cos(T.t*3.2)>0?1:.85),sy:1.2})}},{z:4,x:200,y:366,draw(x){SN.put(x,tubFront(),0,0)}},
    {z:6,x:0,y:0,draw(x,T){/* the chain leads to somebody's big toe */const s=sin(T.t*2.4)*.12;path(x,'M334 362Q352 348 352 372',null,'#8E98B0',3);x.translate(352,368);x.rotate(s);for(let i=0;i<8;i++)el(x,0,4+i*7,2.4,3.4,null,'#6E7A98',1.6);at(x,0,66,1.9,g=>SN.put(g,plugS(),0,0))}},{z:5,x:320,y:358,draw(x){SN.put(x,spr('foot',50,46,14,34,g=>{shape(g,'M-8 8C-8 -6 0 -20 12 -26C22 -30 30 -24 28 -16C26 -8 14 -2 12 8z',-8,-28,37,36,{col:'#ffdcc0',ink:1,lw:2});for(let i=0;i<4;i++)el(g,14+i*4.6,-28+i*3.2,3.6-i*.2,3.6-i*.2,'#ffdcc0',INK,1.4)}),0,0)}}] },
{ mem:1,music:'tender',tod:1,sfx:[[.4,'sea',{v:.4}]],move:{pan:[8,0],zoom:1.04},
  light:{amb:'#8886BC',pools:[[300,120,130,'#E8EEFF',.9],[150,330,170,'#FFD9A8',.95]],glow:[[52,110,56,'#FF9A45',.55]],vig:.5},
  back:{paint:x=>{S.deck(x,{sky:'night',stars:60,moon:[300,96,20],sea:'#4A62A0',sea2:'#22306A',awning:0,floor:316,line:220});at(x,30,60,2.6,g=>K.lamp(g,0,0,16,26,{kind:'lantern',shadow:false}))}},
  cast:[{who:'captain',x:150,y:430,k:4,dir:1,anim:'think',face:T=>T.l(0)>2.4?'worry':'calm',look:T=>T.l(0)>2.4?[1,-.1]:[.6,.4]}],
  props:[{z:440,x:236,y:286,draw(x,T){path(x,'M-34 2Q-16 -14 0 0',null,'#6E7A98',3.4);x.rotate(sin(T.t*1.5)*.22);for(let i=0;i<7;i++)el(x,0,5+i*8,2.8,4,null,'#A9B3CC',2);at(x,0,72,2.6,g=>SN.put(g,plugS(),0,0))}}] }];
const plugS=()=>spr('plug',24,22,12,8,g=>{el(g,0,-3,2.4,2.4,null,INK,2);shape(g,'M-8 0Q0 -4 8 0L5.6 10H-5.6z',-8,-3,16,13,{col:'#4B5468',ink:1,lw:1.2,light:.45});el(g,0,-.4,7.6,1.9,'#7A869C',INK,.7)});
Z.m3=[
{ mem:1,music:'comic',move:{zoom:1.04},
  light:{amb:'#FFE6C4',pools:[[200,320,190,'#FFFFFF',.7]],vig:.42},back:{paint:x=>S.school(x)},
  cast:[{who:'gloriaKid',x:82,y:404,k:2.8,dir:-1,anim:'idle',face:'proud',look:[-1,-.3]}],
  props:[{z:410,x:0,y:0,draw(x,T){S.tree(x,176,408,2.35,'joy',T,{who:'guest5',s:.86,col:'#D9A040',look:[-1,0]})}},{z:420,x:0,y:0,draw(x,T){S.tree(x,310,424,2.8,T.t%5<3.4?'angry':'flat',T,{look:[-1,-.1],rot:-.04+(T.calm?0:.02*sin(T.t*2))})}}] },
{ music:'hush',wait:1,delay:1.1,sfx:[[.5,'freeze']],move:{zoom:1.06,at:[210,250],dur:12},
  light:{amb:'#8E7CAE',pools:[[208,270,120,'#FFF0CE',1],[208,330,80,'#FFFFFF',.7]],vig:.62},
  back:{paint:x=>{/* from behind: her, the lights, and all those hats */fill(x,lin(x,0,0,0,300,[0,'#2A2146'],[1,'#4E3E72']));for(let j=0;j<4;j++)for(let i=0;i<11;i++){const k=.7+j*.24,X=-20+i*43+(j%2)*20,Y=168+j*30;const c=mix('#4A3C6E','#2E2350',j/3);el(x,X,Y,13*k,15*k,c);el(x,X,Y+30*k,22*k,20*k,c);if((i+j)%3===0){el(x,X,Y-11*k,19*k,4*k,c);el(x,X,Y-17*k,10*k,9*k,c)}for(const s of[-1,1])el(x,X+s*4*k,Y,1.2,1.2,'rgba(255,240,200,.65)')}
    at(x,0,0,2.4,g=>K.boards(g,-6,120,172,76,{col:'#B07F56',n:13,rnd:SN.rng(41)}));for(let i=0;i<7;i++){const X=16+i*61;x.fillStyle=rad(x,X,290,46,[0,'rgba(255,236,170,.75)'],[1,'rgba(255,220,150,0)']);x.fillRect(X-46,244,92,92);path(x,`M${X-13} 296a13 13 0 0 1 26 0z`,'#5B3A3E',INK,1.4)}beam(x,208,-20,30,208,440,190,'#FFF3D0',.5)}},
  cast:[{who:'gloriaKid',x:208,y:390,k:2.9,dir:1,anim:'idle',t:1,face:'worry',look:[.7,.4]}],
  props:[{z:500,x:T=>250+sin(T.t*1.6)*16,y:T=>T.calm?380:lerp(110,416,(T.t*.13)%1),draw(x,T){x.rotate(sin(T.t*1.6)*.6);SN.put(x,spr('leafg',16,14,8,7,g=>path(g,'M-7 0Q-2 -6 6 -1Q2 5 -7 0z','#8FBF6A','#4F7A3A',.8)),0,0,{sx:1.6,sy:1.6})}}],
  front(x){const R=SN.rng(8);for(let i=0;i<150;i++){const t=R()*TAU,q=1+R()*.34,a=200+cos(t)*222*q,b=230+sin(t)*262*q;K.leaf(x,a,b,40+R()*22,26,{rot:R()*TAU,col:mix('#3E6E3E','#6FA45A',R()),line:'#2E4A34',lw:1.2})}} },
{ mem:1,music:'tender',wait:.5,sfx:[[.2,'clap'],[.9,'clap']],move:{zoom:1.05,at:[230,280]},
  light:{amb:'#B9A2C0',pools:[[128,310,150,'#FFF6DC',1],[304,280,120,'#FFE9C8',.75]],glow:[[128,-10,130,'#FFE9B0',.32]],vig:.52},
  back:{paint:[x=>S.school(x),x=>beam(x,128,-20,40,128,430,200,'#FFF6DC',.55)]},
  cast:[{who:'gloriaKid',x:126,y:410,k:3.4,dir:1,anim:'idle',face:'joy',look:[0,.4]}],
  props:[{z:411,x:140,y:346,draw(x){thing('flowers')(x,0,20,2.5,.1)}},{z:405,x:0,y:0,draw(x,T){S.tree(x,302,398,2.7,T.t%4.6>3.2?'wink':'calm',T,{look:[-1,.1]})}}],
  over(x,T){for(let i=0;i<9;i++){const u=(T.t*.22+i*.111)%1,X=30+((i*83)%230);SN.put(x,spr('rose',22,30,8,10,g=>{path(g,'M0 2Q4 12 10 18',null,'#4F8A56',2);el(g,0,0,6.4,6,rad(g,-2,-2,9,[0,'#FF9AB4'],[1,'#D8344F']),INK,1.1);path(g,'M-3 0q3 -4 5 0q-1 3 -4 2',null,'rgba(90,10,40,.6)',.9)}),X+u*30,-20+u*470,{rot:u*7+i,sx:1.1,sy:1.1,a:min(1,(1-u)*5)})}} }];

/* ================= photographs 1-6 =================
   360 x 150. The left 225 are what the newspaper wanted. The better picture begins about there. */
const PH=SN.photos,man=(x,who,X,Y,k,o={})=>{const q={t:4+(SN.hash(who)%5)*.13,k,shadow:true,id:'ph'+who+(o.n||''),...o};if(SN.animals.is(who))SN.animals.draw(x,who,X,Y,q);else SN.cast.draw(x,who,X,Y,q)};
const wash=(x,c,op='multiply')=>{x.globalCompositeOperation=op;fill(x,c,0,0,360,150);x.globalCompositeOperation='source-over'};
const sunny=(x,X,Y,r,c='rgba(255,236,190,.3)')=>{x.globalCompositeOperation='screen';fill(x,rad(x,X,Y,r,[0,c],[1,'rgba(255,236,190,0)']),0,0,360,150);x.globalCompositeOperation='source-over'};
PH[1]={w:360,h:150,dasha:247,paint(x){at(x,0,0,1.3,g=>{K.concrete(g,-2,-2,284,106,{col:'#EFDCC4',marks:0,rnd:SN.rng(3)});K.tiles(g,-2,96,284,24,{col:'#D9B9A0',size:14,rnd:SN.rng(4)})});at(x,70,18,1.5,g=>{S.door(g,0,0,38,72,{open:lin(g,0,0,0,72,[0,'#FFE9B8'],[1,'#E9B070'])});S.door(g,-32,0,28,72,{col:'#8E4A3E',knob:.86})});for(const a of[14,318])at(x,a,126,1.25,g=>K.plant(g,-13,-44,30,46,{kind:'palm',rnd:SN.rng(a)}));at(x,258,20,1.4,g=>win(g,0,0,34,34,()=>fill(g,lin(g,0,0,0,34,[0,'#BFE3EE'],[1,'#F6EED0']),0,0,34,34),{curtain:'#EC819C'}));K.carpet(x,150,122,84,14,{kind:'rug',col:'#8E9A5E',col2:'#F2E6C0'});
  man(x,'gloria',50,134,2.02,{dir:1,anim:'idle',face:'joy'});man(x,'max',112,140,1.8,{dir:1,face:'sly',look:[1,.2]});man(x,'rex',176,133,2,{dir:-1,anim:'hips',face:'proud',look:[-1,-.2],t:1});man(x,'dasha',250,143,2,{dir:-1,anim:'brush',t:1.1,face:'smile',look:[-1,.7]});item(x,'mud',204,138,.8);man(x,'coco',306,141,1.7,{dir:-1,anim:'clap',face:'joy'});sunny(x,100,30,170)}};
PH[2]={w:360,h:150,dasha:254,paint(x){at(x,0,0,1.3,g=>{K.wall(g,-2,-2,284,86,{col:'#F0D9A2',motif:'damask',rail:18,rnd:SN.rng(2)});K.boards(g,-2,84,284,34,{col:'#CF935A',rnd:SN.rng(3)})});at(x,24,16,1.3,g=>K.frame(g,0,0,34,26,{pic:'portrait'}));at(x,130,12,1.3,g=>K.frame(g,0,0,28,24,{pic:'sea',tilt:-.05}));at(x,312,22,1.3,g=>K.lamp(g,0,0,22,82,{kind:'floor'}));S.sofa(x,124,136,142,1.75);
  man(x,'rex',36,134,1.75,{sit:true,anim:'sit',face:'joy',shadow:false});man(x,'gloria',88,134,1.85,{sit:true,anim:'hug',face:'joy',outfit:{coat:'evening'},shadow:false});man(x,'ruby',134,134,1.65,{sit:true,anim:'write',face:'flat',shadow:false});man(x,'max',196,140,1.85,{dir:1,anim:'idle',face:'proud',look:[-1,-.2]});man(x,'dasha',256,144,1.95,{dir:-1,anim:'hug',face:'calm',look:[-1,.2]});
  shape(x,'M197 112l-11 -6v12zM197 112l11 -6v12z',186,106,22,12,{col:'#F45F8A',ink:1,lw:1.1});man(x,'baron',318,142,1.5,{dir:-1,anim:'sit'});const R=SN.rng(6);for(let i=0;i<50;i++){const a=150+R()*90,b=60+R()*84;rr(x,a,b,2.6,1.8,.4,['#FFE28A','#fff','#F45F8A','#8ED0D6'][i%4])}wash(x,'#E9D6EA');sunny(x,60,140,190,'rgba(150,200,255,.4)');sunny(x,322,40,80)}};
const seaPic=(x,sky0,sea,l=70)=>{x.fillStyle=lin(x,0,0,0,l,[0,sky0[0]],[.6,sky0[1]],[1,sky0[2]]);x.fillRect(0,0,360,l);at(x,0,l,1.3,g=>K.water(g,0,0,278,40,{col:sea,rnd:SN.rng(3)}));at(x,0,104,1.3,g=>K.boards(g,-2,0,282,38,{col:'#C98F56',vp:60,rnd:SN.rng(5)}));for(let i=0;i<10;i++)rr(x,8+i*39,66,4,40,1.4,'#FFF8EC','#A98F86',.6);for(const y of[64,84])rr(x,0,y,360,y===64?5:2.4,1.2,y===64?'#C98350':'#E9D9C2','#8E6A4E',.6)};
PH[3]={w:360,h:150,dasha:250,paint(x){seaPic(x,['#8FD0EE','#CDECF4','#F4F6E6'],'#4FB4C4');for(let i=0;i<14;i++){path(x,`M${i*27-6} -4h27v12a13.5 7 0 0 1 -27 0z`,i%2?'#FFF8EC':'#F0705C','#B08A84',.6)}
  man(x,'gloria',46,124,1.8,{dir:1,face:'smile',look:[0,.2]});man(x,'captain',112,122,1.7,{dir:1,anim:'salute',face:'smile',look:[0,.2]});man(x,'rex',172,122,1.75,{dir:1,face:'chew',look:[1,.2]});at(x,16,112,1.5,g=>{K.cloth(g,0,0,130,26,{col:'#FFF6EE',col2:'#8ED0D6',pattern:'check',step:5,hem:'wave',folds:8})});for(const[n,a]of[['macaroni',56],['salad',104],['plate',150]])item(x,n,a,114,1.3);man(x,'max',206,146,1.6,{dir:-1,face:'joy',anim:'cheer',t:0});
  man(x,'dasha',256,146,1.95,{dir:-1,anim:'hug',face:'proud',look:[1,-1]});item(x,'macaroni',240,112,1.5);man(x,'bosun',306,62,1.9,{dir:-1,anim:'fly',shadow:false});sunny(x,200,0,200)}};
PH[4]={w:360,h:150,dasha:252,paint(x){seaPic(x,['#F29A72','#FFCB8A','#FFF0C0'],'#E0A070');x.fillStyle=rad(x,300,56,90,[0,'rgba(255,250,220,1)'],[.2,'rgba(255,230,160,.7)'],[1,'rgba(255,220,150,0)']);x.fillRect(200,0,160,110);
  man(x,'captain',30,126,1.6,{dir:1,face:'proud'});man(x,'rex',136,126,1.85,{dir:-1,face:'joy',anim:'hips'});man(x,'gloria',84,134,2,{dir:1,face:'smile',anim:'idle',look:[.2,.2]});man(x,'ruby',176,142,1.7,{dir:-1,face:'proud',anim:'write'});man(x,'max',36,146,1.65,{dir:1,face:'joy',anim:'cheer',t:0});man(x,'biscuit',206,146,1.35,{dir:-1,anim:'sit'});
  man(x,'coco',300,144,2,{dir:-1,face:'smile',anim:'sit',look:[-1,-.4]});man(x,'dasha',250,142,1.95,{dir:1,anim:'wipe',face:'smile',look:[1,.6]});sunny(x,300,50,200,'rgba(255,196,120,.3)');wash(x,'#FFE6CC')}};
const pan2=(x,X,Y,k,cakes=1)=>at(x,X,Y,k,g=>{shape(g,rd(-34,-3,24,5,2),-34,-3,24,5,{col:'#7E4A34',ink:1,lw:1.1});shape(g,'M-12 -4H20C19 3 14 5 10 5H-2C-7 5 -11 3 -12 -4z',-12,-4,32,9,{col:'#4B5468',ink:1,lw:1.2});if(cakes)shape(g,'M-9 -5C-10 -9 0 -10 6 -9C14 -10 19 -8 17 -5z',-9,-10,27,6,{col:'#F0B65E',ink:1,lw:1})});
PH[5]={w:360,h:150,dasha:236,paint(x){at(x,0,0,1.3,g=>{K.concrete(g,-2,-2,284,90,{col:'#EFEAE4',rnd:SN.rng(7)});K.boards(g,-2,86,284,32,{col:'#D6A878',rnd:SN.rng(3)})});at(x,16,14,1.4,g=>win(g,0,0,52,40,()=>{fill(g,'#D3E0EC',0,0,52,40);S.trees(g,[[14,42,18],[40,42,22]],'#D9803A')}));at(x,196,104,1.4,g=>K.box(g,-6,-24,130,38,{col:'#F6F7FA',mat:'paint',doors:5}));at(x,300,60,1.3,g=>{K.plant(g,0,-24,20,34,{kind:'geranium',rnd:SN.rng(5)})});
  man(x,'violetta',128,142,2.15,{dir:-1,anim:'point',face:'proud',look:[-1,.1]});pan2(x,80,83,1.6);for(const[a,b,r]of[[118,96,5],[140,112,6],[126,64,3.4],[146,88,4]])el(x,a,b,r,r*.8,'rgba(255,255,255,.95)');
  man(x,'dasha',236,144,2,{dir:-1,anim:'brush',t:1.1,face:'joy',look:[-1,-.3]});const R=SN.rng(2);for(let i=0;i<46;i++)el(x,150+R()*66,84+R()*56,.8+R()*1.6,.8+R()*1.4,'rgba(255,255,255,.9)');man(x,'robot',318,146,1.6,{dir:-1,face:'o',anim:'idle'});sunny(x,70,30,190)}};
PH[6]={w:360,h:150,dasha:262,paint(x){at(x,0,0,1.3,g=>{K.wall(g,-2,-2,284,92,{col:'#F2DEC2',motif:'none',rail:0,rnd:SN.rng(2)});K.boards(g,-2,88,284,30,{col:'#D6A878',rnd:SN.rng(3)})});at(x,20,20,1.3,g=>win(g,0,0,44,48,()=>{fill(g,lin(g,0,0,0,48,[0,'#3A4690'],[1,'#B97FA8']),0,0,44,48);S.trees(g,[[14,50,18],[34,50,20]],'#8E4A3A')},{curtain:'#C4683F'}));
  bunting(x,-10,4,370,8,9,20,{lamps:1,cols:['#FFC936','#FFA45E','#FFE08A'],size:13});at(x,270,30,1.5,g=>K.frame(g,0,0,36,28,{pic:'hills',tilt:.16,col:'#D9A441'}));
  man(x,'guest1',34,134,1.6,{dir:1,face:'joy',anim:'clap'});man(x,'guest2',196,132,1.6,{dir:-1,face:'joy',anim:'wave'});man(x,'guest3',158,130,1.6,{dir:-1,face:'smile'});man(x,'violetta',102,142,2.1,{dir:1,face:'smile',anim:'talk',look:[1,-.2]});
  at(x,262,146,1.4,g=>K.box(g,-13,-16,26,16,{col:'#C98350',shadow:true,r:1}));man(x,'dasha',262,125,1.85,{dir:1,anim:'hang',face:'sly',look:[1,-1],shadow:false});man(x,'robot',322,146,1.6,{dir:-1,face:'joy',wear:{hat:'party'}});sunny(x,180,20,220,'rgba(255,200,120,.28)');wash(x,'#FFF0E0')}};
})(globalThis.SN=globalThis.SN||{});
