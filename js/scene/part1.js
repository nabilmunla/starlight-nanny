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
const sil=(x,f,c)=>{x.save();f(x);x.restore()};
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
S.hedge=(x,X,Y,w,h,k,c='#5E8E56',f='#F3D3DA')=>at(x,X,Y,k,g=>{const a=w/k,b=h/k,n=max(1,Math.round(a/34)),q=a/n,R=SN.rng(14);if(b>26)K.bush(g,0,9,a,b-9,{col:c,square:true,rnd:R,step:4.4,line:0,shadow:false});
  for(let i=0;i<n;i++)K.bush(g,i*q-4,(i%2)*2,q+8,min(b,34+(i%2)*5),{col:c,flowers:f,rnd:R,step:4.4,line:0,shadow:false})});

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
  props:[{z:403,x:74,y:330,draw(x,T){x.rotate(-.42+sin(T.t*2)*.03);x.scale(1.15,1.15);SN.put(x,chand(0),0,-50)}},
    {z:1,x:0,y:0,draw(x){/* who has just come in: her shadow, with a case */x.globalAlpha=.42;SN.put(x,spr('shade',150,120,75,118,g=>{const c='rgba(58,18,56,1)';for(const[w,a]of[[6,.16],[3,.3],[0,1]]){g.globalAlpha=a;path(g,'M-30 0Q-26 -52 -12 -62Q-24 -84 -10 -98Q0 -108 11 -98Q24 -84 12 -62Q26 -52 31 0z',c,c,w);path(g,rd(34,-26,30,24,3),c,c,w);path(g,'M44 -26q5 -9 10 0',null,c,3+w);path(g,'M-12 -88q-14 4 -12 18q1 9 -6 12l8 2q7 -8 5 -16q0 -8 8 -9z',c,c,w)}},2),214,560,{sx:1.55,sy:1.45})}}] },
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
  back:{paint:x=>{room(x,{z:2.4,line:262,wall:{col:'#BCDFE3',motif:'flower',rail:24},floor:{col:'#D9A066'}});at(x,284,44,2.4,g=>S.door(g,0,0,34,91,{open:lin(g,0,0,0,91,[0,'#FFE9B8'],[1,'#F0BE7E'])}));pane(x,262,262,84,180,-.35,'#FFD9A0',.5,1,1);at(x,46,40,2.4,g=>win(g,0,0,42,40,()=>{fill(g,lin(g,0,0,0,40,[0,'#3A4690'],[1,'#8C88D0']),0,0,42,40);moon(g,28,11,4.6);for(const[a,b]of[[12,8],[16,24],[25,26],[34,28]])el(g,a,b,.7,.7,'#FFF6D8')},{curtain:'#D98AA0'}))}},
  cast:[{who:'dasha',x:318,y:318,k:2.05,dir:1,anim:'tiptoe',ph:T=>T.t*1.1,face:'calm',look:[-1,.2],tool:'mug',z:10},{who:'coco',x:196,y:392,k:4.5,dir:1,anim:'sleep',face:'sleep',z:30,shadow:false}],
  props:[{z:20,x:0,y:0,draw(x){SN.put(x,cribBed(),0,284)}},{z:31,x:0,y:0,draw(x,T){const s=1+.012*sin(T.t*1.5);x.translate(276,398);x.scale(s,1);SN.put(x,scarfNest(),0,0)}},{z:40,x:0,y:0,draw(x){SN.put(x,cribRail(),0,374)}}],
  over(x,T){steam(x,340,236,T,.8,.7);for(let i=0;i<3;i++){const u=(T.t*.28+i/3)%1;SN.put(x,spr('z',14,14,7,7,g=>path(g,'M-4 -4H4L-4 4H4',null,'#FFF6E6',2.2)),296+u*30,340-u*70,{sx:.6+u*.8,sy:.6+u*.8,a:sin(u*PI)*.9})}} }];
/* the cot from close by: mattress and back rail, then the scarf, then the front rail */
const cribBed=()=>SN.spr('scene/cribbed',428,190,14,0,g=>{g.translate(0,-284+0);const c='#E9B8C6';g.translate(0,0);at(g,-20,300,1,q=>{for(let i=0;i<14;i++){const X=26+i*31;shape(q,rd(X,0,9,70,3),X,0,9,70,{col:lt(c,.2),side:true,lw:1.2})}shape(q,rd(-10,-10,470,17,7),-10,-10,470,17,{col:c,lw:1.4})});shape(g,rd(-30,382,470,60,16),-30,382,470,60,{col:'#FFF9F2',lw:1.4,tex(){for(let i=0;i<9;i++)soft(g,`M${10+i*46} 388q8 22 -4 48`,'#C9B0CC',5,.4)}});shape(g,'M-30 404Q60 386 130 410Q118 440 120 480H-30z',-30,390,160,90,{col:'#A5D8D0',lw:1.3,tex(){folds(g,[[40,404,30,470,9],[84,404,90,470,8]],'#A5D8D0',.5)}})},2.4);
const cribRail=()=>SN.spr('scene/cribrail',428,100,14,0,g=>{g.translate(0,-374);const c='#E9B8C6';for(let i=0;i<9;i++){const X=-8+i*52;shape(g,rd(X,424,14,70,4),X,424,14,70,{col:lt(c,.16),side:true,lw:1.5})}shape(g,rd(-30,414,470,21,9),-30,414,470,21,{col:c,lw:1.6})},2.4);
const scarfNest=()=>SN.spr('scene/nest',150,60,75,34,g=>{const c='#8ED0D6';shape(g,'M-62 12C-66 -4 -40 -14 -18 -12C6 -18 34 -16 50 -4C66 0 64 16 48 18C20 24 -40 24 -62 12z',-66,-16,130,40,{col:c,ink:1,lw:2.2,tex(){folds(g,[[-30,-12,-46,20,10],[-4,-14,-10,22,9],[24,-12,30,22,10]],c,.6)}});for(let i=0;i<5;i++)path(g,`M${50+i*1.4} ${-2+i*4}l12 ${-3+i*2.4}`,null,INK,3.4),path(g,`M${50+i*1.4} ${-2+i*4}l12 ${-3+i*2.4}`,null,c,1.8)},2.6);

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
    {who:'dasha',x:134,y:432,k:3,dir:1,anim:'hang',face:'sly',look:[1,-.2],z:60}],
  props:[{z:20,x:176,y:286,draw(x){SN.put(x,hedgeS('a',250,200),0,0)}},{z:30,x:0,y:0,draw(x,T){x.translate(208,280+sin(T.t*1.4));SN.put(x,towel(22,24),0,0,{sx:2.7,sy:2.7})}},{z:80,x:0,y:0,draw(x){SN.put(x,hedgeS('b',150,90,{col:'#4F7E50'}),288,412)}}],
  over(x,T){const s=spr('dropb',8,10,4,5,g=>path(g,'M0 -4Q3 1 0 3.4Q-3 1 0 -4z','#BDE6F6','#4D9CC4',.8));for(let i=0;i<5;i++){const u=(T.t*.6+i*.23)%1;SN.put(x,s,266+i*16,250+u*u*46,{a:1-u})}} },
{ tod:.9,sfx:'paper',move:{zoom:1.06,at:[190,220]},
  light:{amb:'#C0A2BC',pools:[[190,210,170,'#FFD9A8',.9]],vig:.42},
  back:{paint:x=>{sky(x,'dusk',120);S.trees(x,[[60,100,60],[340,110,70]],'#5C5C86');S.hedge(x,-20,86,440,400,4.2,'#5E8E56')}},
  cast:[{who:'tim',x:332,y:196,k:3,dir:-1,anim:'idle',face:'smile',clip:[200,0,220,118],shadow:false,look:[-1,.6],z:1,when:T=>T.t>1.4,y:T=>232-46*out(N(1.4,2.1,T.t))}],
  props:[{z:0,x:0,y:0,draw(){}},{z:10,x:176,y:118,draw(x,T){const a=sin(T.t*1.2)*.02;x.rotate(a);SN.put(x,towel(40,46),0,0,{sx:3.4,sy:3.4})}},
    {z:12,x:182,y:170,draw(x,T){x.rotate(-.05+sin(T.t*1.2+.4)*.025);SN.put(x,noteS(),0,0)}},{z:15,x:0,y:0,draw(x,T){for(const s of[-1,1]){x.save();x.translate(182+s*34,168);SN.ui.peg?SN.ui.peg(x,0,0,.9,s*.08):0;x.restore()}}}],
  over(x,T){const s=spr('dropb',8,10,4,5,g=>path(g,'M0 -4Q3 1 0 3.4Q-3 1 0 -4z','#BDE6F6','#4D9CC4',.8));for(const[i,a]of[122,150,206,236].entries()){const u=(T.t*.7+i*.31)%1;SN.put(x,s,a,282+u*u*120,{sx:1.5,sy:1.5,a:1-u*u})}} },
{ tod:1,sfx:[[1.4,'purr',{v:.3}]],move:{zoom:1.05,at:[230,250]},
  light:{amb:'#8580BC',pools:[[62,96,70,'#FFFFFF',1],[62,110,160,'#FFD9A8',1],[232,250,170,'#C8D0FF',.6],[232,240,80,'#FFE6C0',.45]],glow:[[52,118,60,'#FF9A45',.4]],vig:.5},
  back:{paint:x=>S.garden(x,{sky:'night',moon:[318,64,22],tree:'#39427A',grass:'#6C8E72',win:[20,-104,34,44],inWin(g,w){SN.cast.draw(g,'dasha',w[0]+17,w[1]+66,{k:.98,t:3,anim:'write',face:'smile',shadow:false,look:[.6,.4]})}})},
  cast:[{who:'tim',x:236,y:424,k:3.5,dir:1,anim:'idle',face:T=>T.t>3?'joy':'calm',look:[0,-1],z:10,shadow:false}],
  props:[{z:20,x:-20,y:308,draw(x){SN.put(x,hedgeS('d',440,170),0,0)}},{z:12,x:236,y:282,draw(x){SN.put(x,wrap(),0,0)}},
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
{ music:'none',tod:1,sfx:[[.3,'clap',{v:.4}],[2.9,'crowd']],delay:.9,move:{zoom:1.05,at:[200,250]},still:1.6,
  light:{amb:'#5E62A2',pools:[[200,330,270,'#CFE6FF',.95],[200,420,150,'#FFFFFF',.7],[66,90,120,'#FFC98A',.45]],glow:[[200,440,150,'#7FC4FF',.42,.3],[60,84,46,'#FF9A45',.3]],vig:.55},
  back:{paint:[x=>{room(x,{z:2.4,line:250,wall:{col:'#F0D9A2',motif:'damask',rail:24},floor:{col:'#CF935A'}});at(x,250,40,2.4,g=>K.frame(g,0,0,38,30,{pic:'portrait'}));at(x,42,48,2.4,g=>K.lamp(g,0,0,20,96,{kind:'floor'}));at(x,130,34,2.4,g=>{K.box(g,0,21,42,3,{col:'#A8744E',r:.6});K.books(g,2,6,24,15,{rnd:SN.rng(4)});K.plant(g,28,6,12,15,{kind:'fern',rnd:SN.rng(3)})})},
    x=>S.sofa(x,200,354,152,2.6)]},
  cast:[{who:'rex',x:78,y:352,k:2.5,dir:1,sit:true,anim:T=>T.l(0)>1.9?'idle':'clap',face:T=>T.l(0)>1.9?'o':'joy',look:LOOK,shadow:false},{who:'ruby',x:134,y:352,k:2.35,dir:1,sit:true,anim:'write',face:T=>T.l(0)>1.9?'flat':'proud',look:LOOK,shadow:false,when:()=>true},
    {who:'gloria',x:204,y:352,k:2.55,dir:1,sit:true,anim:T=>T.l(0)>1.9?'sit':'hug',face:T=>T.l(0)<1.9?'joy':T.l(0)<2.5?'smile':'proud',look:LOOK,outfit:{coat:'evening'},shadow:false,z:353},{who:'dasha',x:272,y:352,k:2.4,dir:-1,sit:true,anim:'sit',face:T=>T.l(0)>1.9?'worry':'smile',look:T=>T.l(0)>2.1?[-1,.1]:[0,.25],shadow:false},
    {who:'max',x:330,y:352,k:2.35,dir:-1,sit:true,anim:T=>T.l(0)>1.9?'sit':'cheer',t:T=>T.l(0)>1.9?null:0,face:T=>T.l(0)>1.9?'o':'joy',look:[-.1,.25],shadow:false},{who:'coco',x:276,y:302,k:2.1,dir:-1,anim:'sit',face:T=>T.l(0)>2.4?'o':'joy',look:LOOK,shadow:false,z:354},{who:'biscuit',x:70,y:424,k:2.4,dir:1,anim:'sit',look:[1,.2],z:420},{who:'baron',x:352,y:420,k:2.1,dir:-1,anim:'sleep',z:421}],
  props:[{z:356,x:170,y:330,draw(x){SN.put(x,popc(),0,0,{sx:1.1,sy:1.1})}}],
  front(x){telly(x,200,506,3.1)},
  over(x,T){x.globalCompositeOperation='screen';x.globalAlpha=.07+.05*sin(T.t*9)*sin(T.t*5.3);fill(x,'#9FD0FF');x.globalAlpha=1;x.globalCompositeOperation='source-over'} },
{ music:'triumph',sfx:[[.2,'crowd'],[.5,'flash'],[1.3,'flash']],move:{zoom:1.07,at:[200,200]},
  light:{amb:'#8E7CC0',pools:[[200,230,200,'#FFF6E0',1],[200,390,150,'#FFE9C0',.9]],glow:[[200,-10,150,'#FFE9B0',.3]],vig:.5},
  back:{paint:[x=>S.stage(x,{col:'#8E2F5C',line:330,scene(g){for(let i=0;i<9;i++)beam(g,200,340,30,200+(i-4)*70,-40,60,'#8E6ACB',.35);at(g,200,140,1,q=>{path(q,star(0,0,120,.5),al('#F2C14E',.24));path(q,star(0,0,84,.5),al('#FFE28A',.26))})}}),x=>{beam(x,200,-20,40,200,420,260,'#FFF3D0',.55);el(x,200,404,130,30,'rgba(255,240,200,.35)')}]},
  cast:[{who:'violetta',x:196,y:408,k:4.1,dir:1,anim:'talk',face:T=>T.t<1?'proud':'smile',look:[0,-.3]}],
  props:[{z:409,x:262,y:T=>262+sin(T.t*2)*2,draw(x){SN.put(x,cometS(),0,0,{sx:2.4,sy:2.4,rot:.12})}},{z:420,x:112,y:424,draw(x){SN.put(x,mic(),0,0)}}],
  front(x){for(const[i,a,b,r]of[[0,20,470,44],[1,104,484,40],[2,190,492,38],[3,276,482,42],[4,368,468,46]]){const c='#1E1438';el(x,a,b-26,r*.56,r*.66,c);el(x,a,b+24,r*1.05,r*.8,c);if(i%2)for(const s of[-1,1])el(x,a+s*r*.34,b-58,r*.22,r*.24,c);if(i===2)rr(x,a-26,b-62,52,12,5,c)}},
  over(x,T){for(const[a,b,t]of[[42,398,.5],[352,392,1.3],[120,430,2.6],[300,420,3.6],[60,410,5.1]]){const u=((T.t-t)%6)/.32;if(u>0&&u<1){SN.put(x,K.glow(64,'#FFFFFF'),a,b,{sx:1.3,sy:1.3,a:1-u});spark(x,a,b,1.6*(1-u),1)}}confetti(x,T);/* it is on television */x.globalAlpha=.06;x.fillStyle='#1B1440';for(let y=0;y<H;y+=4)x.fillRect(-M,y,W+2*M,1.3);x.globalAlpha=1} },
{ music:'tender',wait:1,delay:1.6,sfx:[[.6,'clock']],move:{zoom:1.05,at:[190,290],dur:20},
  light:{amb:'#6864A4',pools:[[330,270,150,'#FFC98A',.85],[330,400,130,'#FFB978',.6],[118,120,130,'#DCE4FF',.8],[150,330,150,'#B4BEF4',.7]],glow:[[366,176,64,'#FF9A45',.6]],vig:.55},
  back:{paint:x=>S.stairs(x)},
  cast:[{who:'gloria',x:166,y:392,k:3,dir:1,anim:'sit',face:T=>T.l(0)<0?'sad':T.l(0)<2.8?'calm':'sad',look:T=>T.l(0)<0?[.1,1]:[1,.2],outfit:{coat:'evening',scarf:1},shadow:false},{who:'dasha',x:T=>322,y:430,from:[416,430],dur:1.5,ease:'out',go:'tiptoe',k:2.9,dir:-1,anim:'idle',tool:'mug',face:T=>T.t<1.6?'o':'worry',look:[-1,.2]}],
  props:[{z:393,x:206,y:352,draw(x,T){x.rotate(sin(T.t*1.4)*.05);for(const s of[0,1])heel(x,s*13-4,s*2,2.2,.5+s*.3)}}],
  over(x,T){const X=T.calm?296:lerp(390,296,out(N(0,1.5,T.t)));steam(x,X-1,336,T,1.1,.95)} },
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
      SN.cast.draw(g,'gloria',20,80,{k:.86,t:1,dir:1,anim:'tea',drink:true,p:.2,sit:true,face:'calm',outfit:{coat:'evening',scarf:1},shadow:false});SN.cast.draw(g,'dasha',43,80,{k:.84,t:1,dir:-1,sit:true,anim:'sit',face:'smile',look:[-1,0],shadow:false})},{kind:'arch',curtain:'#C9566E'})}),
    x=>{for(const[a,w,h]of[[-24,110,60],[60,84,46]])at(x,a,436-h,2.6,g=>K.bush(g,0,0,w/2.6,h/2.6,{col:'#4F7E62',flowers:'#F3D3DA',rnd:SN.rng(a+99)}))}]},
  cast:[{who:'violetta',disguise:'palm',x:288,y:444,k:3.6,dir:-1,eyes:T=>T.t<1.9?.02:T.t<2.3?(T.t-1.9)*2.5:.55+.05*sin(T.t),anim:'idle'}],
  props:[{z:500,x:T=>lerp(276,264,io(N(1.6,2.6,T.t))),y:T=>lerp(296,352,io(N(1.6,2.6,T.t))),draw(x,T){x.rotate(lerp(0,.5,io(N(1.6,2.6,T.t))));SN.put(x,binos(),0,0,{sx:1.15,sy:1.15})}}],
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
})(globalThis.SN=globalThis.SN||{});
