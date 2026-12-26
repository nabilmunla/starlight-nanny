/* The mansion at New Year (E2): the paintings of place 'mansion-winter'. The rooms are the ones of mansion.art.js,
   dressed: fir and lamps along every beam, frost and snow outside, a tree that can be hung, climbed and knocked over.
   What stood outside in spring (lawn, tulips, blossom, roses, hedge) is painted anew here, in snow.
   The looks of the three special days are at the end: moonlight for 8½, autumn for 20½, the morning after for 40.

   Reads from the state: spec.n / S.m.hour (streamers, armchair, vase on the table), S.m.tree, S.m.midnight (wall clock,
   fireworks), st.n / st.sway / st.fallen of the tree. Nothing here changes the state. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape,stitch,box}=K, mix=SN.mix,dk=SN.dk,lt=SN.lt,al=SN.alpha,clamp=SN.clamp,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const M=SN.places.mansion,A=M.art,P=SN.places['mansion-winter'];if(!A||!P)return;
const R0=s=>SN.rng('winter'+s), part=n=>A.parts.find(f=>f.name===n), room=id=>P.rooms.find(r=>r.id===id), win=id=>P.windows.find(w=>w.room===id);
const dot=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const starD=(X,Y,r,q=.46)=>{let d='';for(let k=0;k<10;k++){const a=k*.6283-1.5708,z=k%2?r*q:r;d+=(k?'L':'M')+(X+cos(a)*z).toFixed(2)+' '+(Y+sin(a)*z).toFixed(2)}return d+'z'};
const s1=(n,w,h,ax,ay,f,q)=>SN.spr('mansion-winter/'+n,w,h,ax,ay,f,q);
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
/* the tree keeps its needles inside the wall */
if(P.stations.tree)P.stations.tree=Object.assign({},P.stations.tree,{x:366});
const FIR='#2F6B52', SNOW='#E6EDF8', SHADE='#A3B2DA', GOLD='#E2B45C', RED='#B8414F', INK='#4A1F3D';

/* ================= fir ================= */
/* one bough from X,Y; needles on both sides, lit from the upper left */
function bough(x,X,Y,len,a,o,R){const ex=X+cos(a)*len,ey=Y+sin(a)*len,mx=X+cos(a)*len*.5,my=Y+sin(a)*len*.5-len*.13,at=t=>[(1-t)*(1-t)*X+2*(1-t)*t*mx+t*t*ex,(1-t)*(1-t)*Y+2*(1-t)*t*my+t*t*ey],nl=o.nl||3.2,ink=o.ink;
  x.lineCap='round';if(ink){path(x,`M${X} ${Y}Q${mx} ${my} ${ex} ${ey}`,null,ink,nl*1.7)}else path(x,`M${X} ${Y}Q${mx} ${my} ${ex} ${ey}`,null,dk(o.col,.42),nl*.95);
  const n=Math.max(4,Math.round(len/(o.gap||.85)));for(let i=1;i<=n;i++){const t=i/n,[px,py]=at(t),[qx,qy]=at(Math.min(1,t+.04)),h=t>.97?a:Math.atan2(qy-py,qx-px);for(const s of[-1,1]){const w=h+s*(.62+R()*.4)*(1-t*.35),l=nl*(1-.45*t)*(.8+R()*.4);
    if(ink)path(x,`M${px} ${py}l${cos(w)*l} ${sin(w)*l}`,null,ink,1.9);else{const u=clamp(.34+t*.4-sin(w)*.22-cos(a)*.13+(R()-.5)*.4,0,1);path(x,`M${px} ${py}l${cos(w)*l} ${sin(w)*l}`,null,u<.45?mix(dk(o.col,.32),o.col,u/.45):mix(o.col,o.tip||'#8CC29A',(u-.45)/.55*.85),o.lw||.62)}}}
  if(o.snow&&!ink){const[px,py]=at(.72);path(x,`M${px-len*.2*cos(a)} ${py-.6-len*.2*sin(a)}Q${px} ${py-2.2} ${ex} ${ey-.7}Q${px} ${py+.4} ${px-len*.2*cos(a)} ${py-.6-len*.2*sin(a)}z`,mix(SNOW,'#FFFFFF',.5),al(SHADE,.8),.3)}}
/* a whole tree; foot at X,B */
function fir(x,X,B,w,h,o={}){const R0_=o.rnd||SN.rng(X*7+h),seed=Math.floor(R0_()*1e6),c=o.col||FIR,rows=o.rows||Math.max(4,Math.round(h/9));
  const go=ink=>{const R=SN.rng(seed);for(let j=0;j<rows;j++){const t=j/(rows-.4),y=B-h*.2-h*.7*t,half=w*(1-t*.93)+1,m=Math.max(4,Math.round(half/(o.step||3)));
      for(let k=0;k<=m*2;k++){const i=k%2?m*2-(k>>1):k>>1,u=i/m-1,a=1.5708-u*1.32,len=(half*Math.abs(u)+h*.13*(1-Math.abs(u)*.55))*(.92+R()*.16);bough(x,X+u*1.2,y-h*.04,len,a,{col:mix(c,dk(c,.3),R()*.5),ink,nl:o.nl||Math.min(3.4,2+w*.06),gap:o.gap,lw:o.lw,snow:o.snow&&Math.abs(u)>.25&&R()<o.snow,tip:o.tip},R)}}
    for(const a of[-1.5708,-1.15,-1.99])bough(x,X,B-h*.86,h*.13,a,{col:c,ink,nl:2.2,lw:o.lw,tip:o.tip},R)};
  if(o.trunk!==0){if(o.ink)rr(x,X-w*.1-1,B-h*.2-1,w*.2+2,h*.2+2,1,o.ink);shape(x,rd(X-w*.1,B-h*.2,w*.2,h*.2,.6),X-w*.1,B-h*.2,w*.2,h*.2,{col:'#8E5A3C',side:true,lw:.5})}
  if(o.ink)go(o.ink);go(null)}

/* ---------- swags: a rope of fir along a sagging line, with lamps, berries and bows ---------- */
const LC=['#FFC25A','#FF8E52','#FFD98A','#74CDB8','#FF7F92'];
const along=(g,t)=>{const mx=(g.a[0]+g.b[0])/2,my=(g.a[1]+g.b[1])/2+g.sag*2,u=1-t;return[u*u*g.a[0]+2*u*t*mx+t*t*g.b[0],u*u*g.a[1]+2*u*t*my+t*t*g.b[1]]};
const SW=[];const sw=(room,ax,ay,bx,by,sag,n,o)=>SW.push(Object.assign({room,a:[ax,ay],b:[bx,by],sag,n,th:2.5},o));
for(const[id,x0,y0]of[['nursery',4,56],['bedroom',222,56],['bath',4,226],['living',222,226],['kitchen',4,396],['dining',222,396]])for(let i=0;i<4;i++)sw(id,x0+1+i*43,y0+1.4,x0+44+i*43,y0+1.4,3.4,4,{bow:i<3&&i%2===0?0:0});
/* down both rails of the stairs */
for(const[top,land]of[[56,176],[222,346],[392,516]])for(const s of[-1,1])for(let i=0;i<3;i++){const t0=i/3,t1=(i+1)/3,q=t=>[200+s*(17.6-t*2.6),land-27-(land-27-top)*t];const a=q(t0),b=q(t1);sw('hall',a[0],a[1],b[0],b[1],2.4,3,{th:1.7})}
/* over the mantelpiece */
sw('living',314.6,269.4,338,269.4,3.6,3,{th:2.6});sw('living',338,269.4,361.4,269.4,3.6,3,{th:2.6});
const OUT=[];   // lamps on strings out of doors, under the gutters and on the gable
for(const[a,b,n]of[[-8,142,10],[258,408,10]])for(let i=0;i<n;i++){const t=(i+.5)/n,X=a+(b-a)*t;OUT.push([X,56.4+Math.abs(sin(t*n*1.5708))*1.2,i])}
for(const s of[-1,1])for(let i=0;i<9;i++){const t=(i+.6)/9.2;OUT.push([200+s*(3+t*77),-40+t*49,i+3])}
const BULB=[];SW.forEach((g,j)=>{for(let i=0;i<g.n;i++){const t=(i+.5)/g.n,[X,Y]=along(g,t);BULB.push({x:X,y:Y+1.4,c:(i*2+j*3)%5,room:g.room,p:(i+j)%2})}});for(const[X,Y,i]of OUT)BULB.push({x:X,y:Y,c:i%5,room:'out',p:i%2});
function swag(x,g,R){const len=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1]),n=Math.round(len/.42),mx=(g.a[0]+g.b[0])/2,my=(g.a[1]+g.b[1])/2+g.sag*2,d=`M${g.a[0]} ${g.a[1]}Q${mx} ${my} ${g.b[0]} ${g.b[1]}`;
  x.save();x.translate(.8,2);soft(x,d,'#3a1238',g.th*1.5,.3);x.restore();path(x,d,null,dk(FIR,.45),g.th*1.05);
  for(const pass of[0,1])for(let i=0;i<n;i++){const t=(i+R())/n,[X,Y]=along(g,t),[U,V]=along(g,Math.min(1,t+.03)),h=Math.atan2(V-Y,U-X)+(R()-.5)*2.5+(R()<.3?3.14:0),l=g.th*(.75+R()*.6),k=R();path(x,`M${X} ${Y}l${cos(h)*l} ${sin(h)*l}`,null,pass?mix(FIR,'#9CCBA0',.25+k*.6-sin(h)*.12):mix(dk(FIR,.4),FIR,k),pass?.5:.75)}
  for(let i=0;i<len/13;i++){const[X,Y]=along(g,R());for(const o of[0,1.5])dot(x,X+o,Y+R()*1.2,.85,'#C04A54')}}
/* the glass of the lamps, which is there by day too */
const beads=(x,f)=>{for(const b of BULB)if(f(b)){const c=LC[b.c];path(x,`M${b.x} ${b.y-2.2}v1.2`,null,'#3E5A4A',.8);el(x,b.x,b.y,1.15,1.6,rad(x,b.x-.4,b.y-.6,2.4,[0,'#FFF8E2'],[.5,c],[1,dk(c,.3)]),al(dk(c,.55),.7),.3)}};
const bow=(x,X,Y,k,c=RED)=>{x.save();x.translate(X,Y);x.scale(k,k);const l=dk(c,.45);for(const s of[-1,1]){path(x,`M0 0Q${s*2} 4 ${s*2.6} 7l${-s*1.4} -.6l${-s*1} 1Q${s*.4} 3.6 0 0z`,lin(x,0,0,0,8,[0,dk(c,.1)],[1,lt(c,.1)]),l,.4);path(x,`M0 0Q${s*3} -4.6 ${s*5.4} -2.6Q${s*6} .6 ${s*4.6} 2Q${s*2.6} 2.4 0 0z`,lin(x,0,-4,0,2,[0,lt(c,.3)],[1,dk(c,.14)]),l,.45);path(x,`M${s*1.2} -.2Q${s*3} -1.4 ${s*4.2} -.8`,null,al('#FFE9D0',.5),.5)}el(x,0,0,1.5,1.4,c,l,.4);x.restore()};
const mandarin=(x,X,Y,r,leafy)=>{el(x,X,Y,r,r*.9,rad(x,X-r*.35,Y-r*.4,r*1.7,[0,'#FFC98A'],[.45,'#F0903C'],[1,'#B8561F']),'#8E4320',.4);dot(x,X+r*.1,Y-r*.62,.35,'#7E4A22');if(leafy)K.leaf(x,X+r*.1,Y-r*.7,r*1.6,r*.8,{rot:-.5,col:'#5E9A5C',lw:.3})};
const gift=(x,X,B,w,h,c,c2)=>{const l=INK;shape(x,rd(X-w/2,B-h,w,h,.8),X-w/2,B-h,w,h,{col:c,line:l,lw:.9});x.fillStyle=lin(x,X-1.2,0,X+1.2,0,[0,lt(c2,.3)],[1,dk(c2,.15)]);x.fillRect(X-1.2,B-h+.5,2.4,h-1);shape(x,rd(X-w/2-.8,B-h-1.2,w+1.6,3.4,.7),X-w/2-.8,B-h-1.2,w+1.6,3.4,{col:lt(c,.12),line:l,lw:.9});x.fillStyle=c2;x.fillRect(X-1.2,B-h-.8,2.4,2.6);bow(x,X,B-h-1.4,.62,c2)};
/* tinsel: a loose shiny string of short strokes */
const tinsel=(x,pts,R,c=['#F3D48E','#FFF3C8','#C9963E'])=>{for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[p,q]=pts[i],n=Math.hypot(p-a,q-b)/.42;for(let j=0;j<n;j++){const t=j/n,h=R()*TAU,l=1+R()*1.1;path(x,`M${a+(p-a)*t} ${b+(q-b)*t}l${cos(h)*l} ${sin(h)*l}`,null,c[R()*3|0],.4)}}};
const flake=(x,X,Y,r,c,lw=.5)=>{for(let i=0;i<6;i++){const a=i*1.0472,u=cos(a),v=sin(a);path(x,`M${X} ${Y}l${u*r} ${v*r}`,null,c,lw);for(const s of[-1,1]){const h=a+s*.85;path(x,`M${X+u*r*.55} ${Y+v*r*.55}l${cos(h)*r*.36} ${sin(h)*r*.36}`,null,c,lw*.85)}}};

/* ================= rooms: what New Year adds ================= */
/* everything in a room's name gets its share of fir */
const swags=(x,id)=>{const R=R0('sw'+id);for(const g of SW)if(g.room===id)swag(x,g,R);beads(x,b=>b.room===id)};
function hallX(x){swags(x,'hall');for(const[top,land]of[[56,176],[222,346],[392,516]])for(const s of[-1,1])bow(x,200+s*17.4,land-27,.72);
  /* felt boots at the foot of the stairs, in order of size; the smallest pair has been put on the wrong way round once already */
  for(const[X,B,k,c]of[[187,524.6,.92,'#8E8792'],[212.6,524.6,.7,'#A9705E']])for(const s of[-1,1])valenok(x,X+s*2.5*k,B,k,c,s)}
const valenok=(x,X,B,k,c,s)=>{x.save();x.translate(X,B);x.scale(k*(s||1),k);contact(x,.8,0,3.6,1.1,.4);shape(x,'M-2.2 -10.4h4.4v5.4q3.4 .6 3.4 3.4q0 1.6 -1.6 1.6h-5q-1.4 0 -1.4 -1.6z',-2.4,-10.4,8,10.4,{col:c,lw:.55});rr(x,-2.5,-10.8,5,1.8,.8,lt(c,.35),al(dk(c,.5),.7),.35);x.restore()};
/* paper snowflakes on threads */
const paperFlake=(x,X,Y0,Y,r)=>{path(x,`M${X} ${Y0}V${Y-r}`,null,'rgba(120,120,150,.55)',.35);x.save();x.translate(.7,1.2);flake(x,X,Y,r,'rgba(58,40,90,.16)',1.2);x.restore();flake(x,X,Y,r,'#FBFCFF',1.15);dot(x,X,Y,r*.26,'#FBFCFF');flake(x,X,Y,r*.55,'#C9D6EC',.4)};
function nurseryX(x){const R=R0('nur');
  /* paper snowflakes, cut out by Ruby in accordance with the regulations */
  paperFlake(x,14,58,92,4.4);paperFlake(x,24.6,58,101,3.4);paperFlake(x,34.4,58,90,3);paperFlake(x,162.6,58,97,3.2);paperFlake(x,90.4,58,96,3);
  /* the letter to Grandfather Frost: three pages, stamped, with an inventory */
  x.save();x.translate(17,114);x.rotate(.07);x.save();x.translate(.8,1.4);rr(x,-5,-7,10,14,.4,'rgba(58,18,56,.2)');x.restore();rr(x,-4.4,-6.6,10,14,.4,'#EDE1CC','#B9A48C',.35);rr(x,-5.2,-7,10,14,.4,'#FFFBF0','#B9A48C',.4);for(let i=0;i<6;i++)path(x,`M-3.6 ${-4.4+i*1.7}h${i===0?4:i%2?6.6:5.4}`,null,i?'rgba(90,80,130,.5)':'#B8475C',i?.45:.8);el(x,2.2,4.4,1.7,1.7,null,'#B8475C',.5);path(x,starD(2.2,4.4,1),'#B8475C');dot(x,0,-6.6,.8,'#D9657F');x.restore();
  swags(x,'nursery')}
function bedroomX(x){const R=R0('bed');
  /* tinsel, but only round the portrait of Gloria */
  tinsel(x,[[311,58.4],[343,58.4],[343,82],[311,82],[311,58.4]],R);
  /* a wreath on a ribbon in the window */
  path(x,'M246 66V77',null,RED,1.5);wreath(x,246,84,6.4,R);
  /* one more hat: it came with the season */
  x.save();x.translate(382.4,59.6);x.scale(.92,.92);shape(x,'M-5 5Q-5 -4 2 -6.4Q8.4 -7 9.6 .2Q6.6 -2.4 4.8 5z',-5,-7,15,12,{col:'#B8414F',lw:.6});rr(x,-6,3.6,11.8,3,1.5,'#F6F0EC','#A99AA6',.4);el(x,9.6,1,1.8,1.8,'#F6F0EC','#A99AA6',.4);x.restore();
  swags(x,'bedroom')}
function wreath(x,X,Y,r,R,plain){for(let i=0;i<r*15;i++){const a=i/(r*15)*TAU,h=a+1.57+(R()-.5)*2.4,l=1.6+R()*1.6,q=r+(R()-.5)*1.6;path(x,`M${X+cos(a)*q} ${Y+sin(a)*q}l${cos(h)*l} ${sin(h)*l}`,null,mix(dk(FIR,.3),'#9CCBA0',R()*.85),.6)}for(let i=0;i<9;i++){const a=i*.698+.2;dot(x,X+cos(a)*r,Y+sin(a)*r,.9,i%3?'#C04A54':GOLD)}if(!plain)bow(x,X,Y-r+.4,.72)}
function bathX(x){const w=win('bath');
  /* the duck is no longer a captain */
  x.save();x.translate(47,255.8);x.rotate(-.12);path(x,'M-3.4 .8Q-3 -4 1 -4.8Q3.6 -4.6 4.4 -1.4Q2.6 -2.2 2.6 .8z',lin(x,0,-5,0,1,[0,'#D9616B'],[1,'#A63A48']),'#7A2A3A',.45);rr(x,-3.9,.1,7,1.8,.9,'#FFFDF8','#A99AA6',.35);el(x,4.6,-1,1.1,1.1,'#FFFDF8','#A99AA6',.35);x.restore();
  /* mittens drying over the machines, all but one */
  path(x,'M88 268.6Q118 273.4 149 268.6',null,'#A58A7A',.6);for(const[t,c,k]of[[.1,'#B8414F',1],[.19,'#B8414F',-1],[.36,'#5E8FB0',1],[.45,'#5E8FB0',-1],[.62,'#D9A24A',1],[.8,'#6E9E74',1],[.89,'#6E9E74',-1]]){const[X,Y]=along({a:[88,268.6],b:[149,268.6],sag:2.4},t);x.save();x.translate(X,Y);x.scale(k,1);path(x,'M-1.9 0h3.8v3q1.8 -.6 1.9 .8q-.2 1.4 -1.9 1.7q-.2 3 -2 3t-1.8 -3z',lin(x,0,0,0,8,[0,lt(c,.25)],[1,dk(c,.12)]),dk(c,.45),.4);path(x,'M-1.9 1.4h3.8',null,'rgba(255,250,240,.75)',.6);rr(x,-.4,-1,.9,2,.2,'#D9B48E');x.restore()}
  swags(x,'bath')}
const stocking=(x,X,Y,k,c,f)=>{x.save();x.translate(X+.8,Y+1.2);x.scale(k,k);path(x,'M-2.6 0h5.2v6.6q3.6 .6 3.6 2.8q0 2 -2.6 2h-3.4q-2.8 0 -2.8 -3z','rgba(58,18,56,.25)');x.restore();x.save();x.translate(X,Y);x.scale(k,k);const d='M-2.6 0h5.2v6.6q3.6 .6 3.6 2.8q0 2 -2.6 2h-3.4q-2.8 0 -2.8 -3z';shape(x,d,-2.8,0,9,11.4,{col:c,lw:.6,tex:f});rr(x,-3.3,-.8,6.6,2.8,1,'#FFF6E6','#A98A7A',.45);path(x,'M-1 -.8q0 -2 1 -2t1 2',null,'#8E5A3C',.5);x.restore()};
function livingX(x){const R=R0('liv');
  /* a knitted throw over the sofa's arm */
  K.knit(x,296,286.6,17,20,{col:'#B4525A',col2:'#F3E3CE',rnd:R0('throw'),r:1.6});for(let j=0;j<3;j++){x.fillStyle='rgba(250,238,220,.72)';x.fillRect(296.3,290.4+j*5.4,16.4,1.5);for(let i=0;i<5;i++)path(x,`M${297.6+i*3.2} ${289.4+j*5.4}l1.4 -1.2 1.4 1.2`,null,'rgba(250,238,220,.6)',.5)}for(let i=0;i<9;i++)path(x,`M${297+i*1.9} 306.4v2.4`,null,'#D9A9A0',.6);
  /* a pyramid of mandarins and a card on the mantelpiece */
  for(const[a,b]of[[329,264.6],[332.6,264.6],[330.8,261.6]])mandarin(x,a,b,2,a>332);
  rr(x,344,258.6,6.4,8.2,.4,'#FFF6E6','#B08E6A',.45);path(x,'M347.2 265.4l-2 -.2 1.4 -1.8 -.8 0 1.4 -2.2 1.4 2.2 -.8 0 1.4 1.8z','#4E8A66');
  swags(x,'living');
  /* stockings: Max, Ruby, Coco; a fourth one, pink with spots, that nobody had asked for; and one for a rather large cat */
  stocking(x,319.4,273.4,.92,'#5E9E6A',g=>{g.fillStyle='rgba(255,250,235,.7)';for(let i=0;i<4;i++)g.fillRect(-4,2+i*2.8,12,1.1)});stocking(x,327.6,274.6,.92,'#C77A9C',g=>{for(let i=0;i<7;i++)dot(g,-2+(i%3)*2.4,3+(i*1.4),.5,'#FFF6E6')});stocking(x,346.6,274.6,.66,'#8FC9B4');stocking(x,354.6,273.6,.95,'#E0708F',g=>{for(const[a,b]of[[-1.4,3],[1.4,4.6],[-1,6.6],[1.6,8.4],[4.2,9.4],[-.6,10]])dot(g,a,b,.72,'#FFF9F0')});stocking(x,362.4,272.8,.58,'#8A8FA3',g=>path(g,'M-2 8.4l1.6 -2.2 1.6 2.2z','#FFF6E6'))}
function kitchenX(x){const w=win('kitchen'),R=R0('kit');
  /* slices of orange, drying across the window */
  path(x,'M81 405.6Q104 414 127 405.6',null,'#B98A5A',.6);for(let i=0;i<7;i++){const[X,Y]=along({a:[81,405.6],b:[127,405.6],sag:4.2},(i+.5)/7);if(i%3===1){path(x,`M${X-1} ${Y}l2 6M${X+1} ${Y}l-1.6 6`,null,'#9A5A38',1.1);continue}el(x,X,Y+2.8,2.9,2.9,'#E08A3A','#A8561F',.4);el(x,X,Y+2.8,2.2,2.2,'#F9C98A');for(let k=0;k<4;k++)path(x,`M${X+cos(k*.785)*2.1} ${Y+2.8+sin(k*.785)*2.1}l${-cos(k*.785)*4.2} ${-sin(k*.785)*4.2}`,null,'#E9A050',.5)}
  /* the salad waits on the cold sill, under a plate, like every salad in the country tonight */
  contact(x,95.6,434.6,8,1.2,.4);shape(x,'M88 426h15.2q-.6 8 -5 8.4h-5.2q-4.4 -.4 -5 -8.4z',88,426,15.2,8.4,{col:'#F0EAE2',lw:.6,line:'#8E93A8'});path(x,'M88.8 428.8q6.8 2 13.6 0',null,'#6E8FB4',.9);path(x,'M88.6 426q1 -3.4 7 -3.6t7 3.6z','#EFE0B4','#B9A26E',.4);for(let i=0;i<13;i++)dot(x,90+R()*11,423.4+R()*2.4,.75,['#7FA860','#D9824A','#FFF9E8','#C98B9B'][i%4]);el(x,95.6,422.4,8.2,1.6,'#E3E8F0','#8E93A8',.45);
  wreath(x,54,412.6,3.7,R);
  swags(x,'kitchen')}
/* on top of the fridge: a crate that is lighter every morning */
const crate=x=>{contact(x,0,.4,14,1.8,.4);for(const[a,b]of[[-8,-8],[-3,-9],[2,-8.6],[7,-8.2],[-5.4,-11],[0,-11.8],[4.6,-11]])mandarin(x,a,b,3,(a*3|0)%2);shape(x,rd(-12.6,-7,25.2,7,.6),-12.6,-7,25.2,7,{col:'#D3A676',lw:.7,line:'#7E5138'});path(x,'M-12.4 -3.6h24.8',null,'rgba(94,52,34,.55)',.8);for(const q of[-11,11])path(x,`M${q} -6.6v6.2`,null,'rgba(94,52,34,.45)',.6);mandarin(x,0,-3.4,1.7,1)};
function diningX(x){const R=R0('din');
  for(const[X,Y,a,l]of[[350,425.6,2.9,9],[368,425.8,.2,10],[376,426,.1,8],[345,426,3.2,8]])bough(x,X,Y,l,a,{col:FIR,nl:2.2,gap:.6,lw:.5},R);for(const[a,b,c]of[[347.6,425.2,'#C04A54'],[377.6,425.2,GOLD]])dot(x,a,b,1.5,c);
  swags(x,'dining');bow(x,302,399,.8)}

/* ================= out of doors ================= */
/* a quiet field of snow: long blue hollows, a lit edge above each, sparks */
function field(x,X,Y,w,h,R,c='#E4EAF4'){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=lin(x,0,Y,0,Y+h,[0,mix(c,'#A9B7DC',.42)],[.22,c],[.7,mix(c,'#FFFFFF',.45)],[1,mix(c,'#B9C6E6',.35)]);x.fillRect(X,Y,w,h);
  for(let i=0;i<w*h/1500;i++){const a=X+R()*w,b=Y+8+R()*(h-10),l=26+R()*34,q=2.6+R()*3;soft(x,`M${a-l} ${b+q}Q${a-l*.3} ${b-q*.8} ${a} ${b}T${a+l} ${b+q*.6}`,'#8FA2D2',7+R()*5,.2);soft(x,`M${a-l} ${b+q-3}Q${a-l*.3} ${b-q*.8-3} ${a} ${b-3}T${a+l} ${b+q*.6-3}`,'#FFFFFF',5,.42)}
  for(let i=0;i<w*h/60;i++)dot(x,X+R()*w,Y+R()*h,.28+R()*.2,R()<.62?'#FFFFFF':'rgba(120,136,190,.4)');for(let i=0;i<w*h/900;i++){const a=X+R()*w,b=Y+R()*h,z=.8+R()*.9;path(x,`M${a-z} ${b}h${2*z}M${a} ${b-z}v${2*z}`,null,'rgba(255,255,255,.95)',.35)}grain(x,X,Y,w,h,.3);x.restore()}
/* a heap: soft lumps that lose themselves in the snow below */
function heap(x,l,R){for(const[a,b,r,s]of l){el(x,a+2.5,b+1,r*1.12,s*.7,'rgba(96,112,170,.2)')}for(const[a,b,r,s]of l){const d=`M${a-r} ${b}C${a-r*.8} ${b-s*.5} ${a-r*.55} ${b-s} ${a} ${b-s}S${a+r*.8} ${b-s*.45} ${a+r} ${b}Q${a} ${b+s*.24} ${a-r} ${b}z`;path(x,d,rad(x,a-r*.35,b-s*.85,r*1.5,[0,'#FFFFFF'],[.45,'#EDF2FB'],[.8,'#C6D2EE'],[1,'#B3C1E4']));path(x,`M${a-r*.8} ${b-s*.42}C${a-r*.6} ${b-s*.8} ${a-r*.4} ${b-s} ${a} ${b-s}S${a+r*.62} ${b-s*.66} ${a+r*.86} ${b-s*.3}`,null,'rgba(126,144,200,.5)',.5);soft(x,`M${a-r*.55} ${b-s*.62}Q${a-r*.2} ${b-s*.92} ${a+r*.2} ${b-s*.84}`,'#FFFFFF',2.4,.9);for(let i=0;i<r;i++)dot(x,a+(R()*2-1)*r*.7,b-R()*s*.7,.3,'#fff')}}
const lawnX=(X,w)=>x=>field(x,X,564,w,82,R0('lawn'+X));
function gardenX(x){const R=R0('gar'),G=part('garden');
  K.brick(x,-3,562,406,8,{col:'#B9A79A',col2:'#D9CBBB',size:[13,4],rnd:R0('fnd')});x.fillStyle=lin(x,0,570,0,578,[0,'rgba(48,40,100,.30)'],[1,'rgba(48,40,100,0)']);x.fillRect(-40,570,480,8);
  /* the path as it was, swept */
  x.save();x.beginPath();x.rect(177,561,46,13.4);x.moveTo(178,574);x.bezierCurveTo(176,600,168,620,160,646);x.lineTo(240,646);x.bezierCurveTo(232,620,224,600,222,574);x.closePath();x.clip();if(G)G(x);x.fillStyle='rgba(226,234,248,.42)';x.fillRect(150,574,100,74);for(let i=0;i<46;i++){const b=578+R()*66,a=200+(R()*2-1)*(20+(b-574)*.26);el(x,a,b,1.6+R()*3,.8+R()*.9,'rgba(246,249,255,.6)')}x.restore();
  /* what was swept off it */
  for(const s of[-1,1])for(let i=0;i<9;i++){const t=i/8,b=578+t*68,a=200+s*(22+t*t*17+t*2),r=4.6+R()*2.4+t*1.6;el(x,a+s*1.4,b+1.4,r*1.25,r*.6,'rgba(96,112,170,.22)');el(x,a+s*1.4,b,r*1.15,r*.62,rad(x,a-1,b-r*.5,r*1.5,[0,'#FFFFFF'],[.6,'#E4EBF8'],[1,'#B4C2E4']))}
  /* snow against the wall, and on the steps where nobody treads */
  heap(x,[[14,575,22,9],[48,574.6,24,6.4],[84,575,24,8.4],[122,574.4,24,6],[156,575,18,7.4],[288,574.6,24,6.6],[324,575,22,8],[358,574.6,22,6],[388,575,18,9.6],[-22,575,20,8],[428,580,26,18]],R);
  for(const s of[-1,1])for(let i=0;i<3;i++)el(x,200+s*(17+i*3),562.4+i*4,3.6,1.6,lin(x,0,560+i*4,0,564+i*4,[0,'#FFFFFF'],[1,'#C3D0EA']));
  /* a sledge against the wall, and a shovel that was going to be put away */
  contact(x,247,583,9,2,.35);x.save();x.translate(247,583);x.scale(.84,.84);x.rotate(-.05);for(const q of[-5.6,5.6]){path(x,`M${q} 0V-19q0 -3.4 ${q<0?2.4:-2.4} -4`,null,'#6E4433',2.2);path(x,`M${q-.3} 0V-19q0 -3 ${q<0?2:-2} -3.6`,null,'#B8705A',1.1)}for(let i=0;i<4;i++)shape(x,rd(-7,-17.6+i*4,14,2.7,.8),-7,-17.6+i*4,14,2.7,{col:'#D3A676',lw:.5});path(x,'M-3.4 -22.6Q4 -13 3.4 -22.6',null,'#C9A878',.7);x.restore();
  x.save();x.translate(4,5);path(x,'M264.6 576L268.4 561',null,'#8E5F45',1.7);path(x,'M264.6 576L268.4 561',null,'#D3A676',.8);path(x,'M260.6 571.6l6.4 1.4 -1 6.6q-3 1 -6 -1.2z',lin(x,260,0,267,0,[0,'#A9B8CC'],[1,'#7E8FA8']),'#56637E',.6);
  el(x,264,579,7,2.4,lin(x,0,576,0,581,[0,'#FFFFFF'],[1,'#C3D0EA']));x.restore();
  /* tracks: a cat has been out, looked at it, and come back */
  for(let i=0;i<13;i++){const t=i/12,a=128-Math.abs(t-.5)*62-(t>.5?7:0),b=581+(i%2)*2.6+(t>.5?8:0);el(x,a,b,1.1,.75,'rgba(96,112,170,.5)')}}
/* the snowman: scenery, so softly outlined. He wears Max's old goggles and something pink with spots */
const snowman=x=>{x.scale(.7,.7);contact(x,0,1,15,3.6,.35);const b=(X,Y,r)=>el(x,X,Y,r,r*.93,rad(x,X-r*.4,Y-r*.45,r*1.7,[0,'#FFFFFF'],[.55,'#E9EFFA'],[1,'#A3B4DC']),'#8E9CC6',.7);b(0,-7.6,9.4);b(0,-20,7);
  path(x,'M-6.4 -20.6Q-12 -23 -14.6 -28M-12.4 -25l-3.4 -.4M6.4 -20Q11.6 -21 14.6 -17.4M12 -19.6l2.2 -2.6',null,'#6E4A3A',1.1);for(const y of[-22,-18.4,-10])dot(x,.4,y,.85,'#4A3A4E');b(0,-30.4,5.6);
  path(x,'M-5.8 -30.6Q-6.4 -37 0 -37.2Q6.4 -37 5.8 -30.6Q0 -34.4 -5.8 -30.6z',lin(x,0,-37,0,-30,[0,'#EE86A2'],[1,'#C9577C']),'#8E3A5C',.6);for(const[a,c]of[[-3.6,-33.4],[0,-35.2],[3.4,-33.6]])dot(x,a,c,.7,'#FFF6E6');path(x,'M-5.2 -27.4q-3.4 1 -4.4 3.4q2.6 .4 4.6 -1.6z','#DE6E90','#8E3A5C',.5);
  for(const s of[-2,2])dot(x,s,-30.6,.85,'#4A3A4E');path(x,'M0 -29.6l6.4 1.6 -6 .6z','#E8823C','#A8501E',.4);path(x,'M-2.4 -26.8q2 1.4 4.4 .2',null,'#4A3A4E',.7);path(x,'M-5 -25.6Q0 -23.4 5 -25.8l.2 1.6Q0 -21.4 -5 -23.8zM3 -24l3 5.6 -2.4 .8 -2 -5z','#8FB39A','#4E7A62',.5)};
/* drifts in place of the hedge; twigs stick out of them, and sometimes a lens */
const drift=i=>x=>{const R=R0('dr'+i);for(let k=0;k<5;k++){const a=-12+k*6+R()*3;path(x,`M${a} -8q${R()*3-1.5} -7 ${R()*6-3} ${-13-R()*6}`,null,'#7A5A54',.9);path(x,`M${a+.6} -15l${2+R()*2} -3.4`,null,'#7A5A54',.6);dot(x,a+R()*2-1,-20-R()*3,1,'#C04A54')}heap(x,[[-12,1,13,11],[12,.6,14,12.5],[-1,2,17,17],[-17,2.6,9,6],[18,2.8,9,6.4]],R)};
function streetX(x){const f=part('street');f&&f(x);const R=R0('street');
  field(x,-40,650,480,97,R,'#D9E1EF');for(const y of[672,700])for(const o of[0,3.4])path(x,`M-40 ${y+o}Q100 ${y+o-3} 210 ${y+o+1}T440 ${y+o-1}`,null,'rgba(100,114,168,.32)',1.5);for(const[a,b]of[[-40,164],[236,440]])heap(x,Array.from({length:7},(_,i)=>[a+(b-a)*(i+.5)/7,653+R()*2,19+R()*5,6+R()*4]),R);
  const cap=(X,Y,w,h)=>{path(x,`M${X-w} ${Y+h*.5}Q${X-w*1.05} ${Y-h*.8} ${X} ${Y-h}Q${X+w*1.05} ${Y-h*.8} ${X+w} ${Y+h*.5}Q${X+w*.5} ${Y+h*.95} ${X} ${Y+h*.4}T${X-w} ${Y+h*.5}z`,lin(x,0,Y-h,0,Y+h,[0,'#FFFFFF'],[1,'#BECBE8']),al('#8E9CC6',.7),.35)};
  for(const[a,b]of[[-40,164],[236,440]]){for(let q=a+4;q<b;q+=8.4)cap(q,626.6,2.9,2.4);for(const y of[630])for(let q=a+8;q<b-3;q+=8.4)cap(q,y,1.7,1.1)}
  for(const a of[164,236]){cap(a,611.4,6.2,3.2);cap(a,598.6,5.4,3)}cap(253.6,626.2,7.4,3.4)}
/* beside the house, on short wide phones: a birch in hoarfrost, firs, a neighbour with the light on */
function hoar(x,cx,cy,r,R){for(let i=0;i<r*2.6;i++){const t=R()*TAU,q=Math.sqrt(R())*r,a=cx+cos(t)*q,b=cy+sin(t)*q*.9;x.fillStyle=rad(x,a,b,r*.34,[0,'rgba(248,251,255,.62)'],[1,'rgba(214,226,246,0)']);x.fillRect(a-r*.4,b-r*.4,r*.8,r*.8)}for(let i=0;i<r*2.4;i++){const t=R()*TAU,q=Math.sqrt(R())*r*.85,a=cx+cos(t)*q,b=cy+sin(t)*q*.9,h=1.2+R()*.7;path(x,`M${a} ${b}q${cos(h)*2} ${sin(h)*3} ${cos(h)*2+R()*2-1} ${sin(h)*7}`,null,R()<.4?'rgba(150,138,168,.34)':'rgba(255,255,255,.6)',.45)}}
function besideX(x,o){const a=o&&o.area;for(const[X,w]of[[-46,46],[400,46]]){if(a&&(X<0?a.x>-5:a.x+a.w<405))continue;const R=R0('beside'+X),L=X<0;x.save();x.beginPath();x.rect(X,30,w,540);x.clip();
    x.fillStyle=lin(x,0,40,0,570,[0,al('#C3D5EA',0)],[.035,'#C3D5EA'],[.3,'#DCE7F3'],[.6,'#CEDBEE'],[1,'#C3D1EA']);x.fillRect(X,30,w,540);
    for(let i=0;i<6;i++)hoar(x,X+R()*w,110+i*34,17+R()*5,R);
    for(let i=0;i<5;i++)fir(x,X+4+R()*(w-8),300+i*24,11+R()*4,46+R()*16,{col:mix('#7E9FAE','#4E7F72',i/4),snow:.75,gap:1.5,step:4.4,lw:.7,tip:'#D5E4EC',rnd:R0('bf'+X+i)});
    if(!L){path(x,'M414 330h30v-22l-6 -12h-20l-8 14z','#D9C4AE','#9A8478',.6);path(x,'M407 312l11 -17h28v17z','#F3F7FF','#93A4CE',.6);rr(x,424,313,7,8,.6,'#FFD98A','#A8866E',.6);path(x,'M427.5 313v8M424 317h7',null,'#A8866E',.6);K.brick(x,432,286,5,11,{col:'#A8705E',size:[4,2.6],rnd:R});rr(x,431,284.6,7,2.6,1.2,'#FFFFFF')}
    fir(x,X+w*(L?.45:.7),520,20,120,{snow:.8,gap:1.1,rnd:R0('big'+X)});K.snow(x,X-10,500,w+20,72,{kind:'drift',col:'#E6EDF9',rnd:R0('bs'+X)});
    if(!L){/* the birch, and Max's kite, which is wintering there */
      shape(x,'M419 590C421 470 422 340 425 60h5C430 340 431 470 434 590z',418,60,17,530,{col:'#EFE9E4',side:true,lw:.8,tex:g=>{for(let i=0;i<74;i++){const b=60+R()*530;path(g,`M${419+R()*13} ${b}q2.4 .5 ${3+R()*4} 0`,null,'rgba(74,58,80,.6)',1.1)}}});for(const[p,q]of[[424,176],[426,110],[425,240]])path(x,`M${p} ${q}q-9 3 -15 14M${p+3} ${q-18}q8 0 14 10`,null,'#CDBFC4',1.5);
      x.save();x.translate(414,128);x.rotate(.5);path(x,'M0 -11L7.4 0L0 13L-7.4 0z',lin(x,-7,-11,7,13,[0,'#F6A48E'],[1,'#D9657F']),'#8E3A52',.8);path(x,'M0 -11V13M-7.4 0H7.4',null,'#FFF3D6',.8);path(x,'M-1 -11.6L6.6 -.6Q3 -3.6 -1 -8.4z','#FFFFFF');x.restore();path(x,'M409 140q-6 10 1 19t-1 18',null,'#8E5A66',.7);for(const[A_,B_,r]of[[430,80,17],[415,100,13],[436,150,13],[414,200,10]])hoar(x,A_,B_,r,R)}
    x.fillStyle=L?lin(x,-9,0,0,0,[0,'rgba(48,40,100,0)'],[1,'rgba(48,40,100,.24)']):lin(x,400,0,409,0,[0,'rgba(48,40,100,.24)'],[1,'rgba(48,40,100,0)']);x.fillRect(X,56,w,520);x.restore()}}
/* the cherry sleeps; the bullfinches do not */
const BR=[['M-20.5 96C-20 70 -21 50 -20 34',7],['M-22 90C-14 40 10 14 44 2',5],['M-20 60C-16 10 -4 -30 22 -52',4.4],['M14 16C28 18 40 24 50 34',2.4],['M4 -26C22 -26 40 -34 56 -46',2.4],['M30 7C40 -6 54 -10 66 -8',1.8],['M-14 6C-26 -8 -34 -26 -36 -44',2.6],['M12 -42C16 -58 26 -68 38 -74',1.9],['M22 11C30 0 34 -10 36 -20',1.5],['M-19 40C-30 34 -36 26 -39 14',2]];
const bark='#7A4C42';
const AMB=['#D98A3A','#E3A94A','#C9653A','#B9913E','#E9BE62'];
function amber(x,X,Y,r,R,k=1){for(const pass of[0,1])for(let i=0;i<r*2.4*k;i++){const t=R()*TAU,q=Math.sqrt(R())*r,c=AMB[R()*5|0];K.leaf(x,X+cos(t)*q,Y+sin(t)*q*.78+(pass?0:1.6),4.6+R()*2.4,3+R()*1.4,{rot:R()*TAU,col:pass?lt(c,R()*.3):dk(c,.28),lw:.3})}}
function trunkX(x,o,aut){if(o&&o.area&&o.area.x>-9)return;const R=R0('trunk');contact(x,-22,625,22,5,.4);
  shape(x,'M-46 628Q-36 620 -34 596C-30 520 -33 440 -29 350C-26 270 -30 190 -25 50h7C-15 130 -19 190 -14.5 280C-11 350 -17 430 -12 520Q-9 612 4 627Q-6 629 -14 624Q-18 630 -23 625Q-31 631 -35 625Q-41 630 -46 628z',-46,50,50,580,{col:'#866A6A',side:true,lw:.8,tex:g=>{for(let i=0;i<90;i++){const b=50+R()*580,a=-44+R()*46;path(g,`M${a} ${b}q${1.5+R()*2} -.6 ${3+R()*4} 0`,null,'rgba(48,20,30,.4)',.8)}if(!aut)for(let i=0;i<60;i++){const b=60+R()*560;el(g,-33+R()*5,b,2+R()*2,3+R()*5,'rgba(244,248,255,.75)')}}});
  for(const[d,w]of[['M-17 346Q-6 338 -3 312',2],['M-28 430Q-36 420 -39 398',2.2],['M-17 196Q-7 186 -5 166',2],['M-16 470Q-6 462 -3 444',2],['M-28 262Q-35 252 -38 234',2]]){path(x,d,null,'#6B423A',w+1.4);path(x,d,null,'#96655A',w);if(aut){const e=d.match(/-?\d+\.?\d*/g).map(Number);amber(x,e[4],e[5],9,R)}else{x.save();x.translate(-.5,-w*.5);path(x,d,null,'#F6F9FF',w*.6);x.restore()}}
  x.save();x.translate(-20,300);x.scale(1.35,1.35);path(x,'M-7 -7L0 -14L7 -7z','#C9705E','#7E3A3A',.7);shape(x,rd(-5.6,-7.4,11.2,14,1),-5.6,-7.4,11.2,14,{col:'#E9D3A6',lw:.7});dot(x,0,-1.4,2.2,'#4A2A38');path(x,'M0 2.4v3',null,'#8E5A3C',.9);if(!aut)path(x,'M-8.4 -6.4Q-5 -15.6 0 -16.8Q5 -15.6 8.4 -6.4Q4 -8.6 0 -8.2Q-4 -8.6 -8.4 -6.4z','#FBFDFF','#93A4CE',.5);x.restore();
  if(!aut)heap(x,[[-36,628,16,12],[-8,628,18,10],[-22,632,20,8]],R)}
const finch=(x,X,Y,k,d)=>{x.save();x.translate(X,Y);x.scale(k*d,k);path(x,'M-3.4 -1L-9 2.4l3.6 .6L-1 1z','#3E3A52','#2A2238',.35);el(x,0,-2.4,4.4,4,rad(x,1,-3.4,6,[0,'#F0806E'],[.6,'#D8544E'],[1,'#A8383E']),'#6E2A34',.4);path(x,'M-4.2 -3.4Q-3 -7 .4 -6.4Q-1 -3 -.6 .6Q-3.4 .6 -4.2 -3.4z','#7E8AA6','#4E5670',.35);path(x,'M-2.6 -1.2q1.6 1 2.2 -.4',null,'#F3F6FC',.6);path(x,'M-.4 -6.4Q.6 -9.2 3 -8.4Q4.8 -7.6 4.6 -5.6Q2.6 -6.4 1.8 -5Q.6 -5 -.4 -6.4z','#33304A');path(x,'M4.4 -6.8l1.6 .7 -1.5 .7z','#5E5870');dot(x,3,-7,.42,'#fff');path(x,'M-.6 1.4v2M1 1.4v2',null,'#5E4A44',.5);x.restore()};
function cherryX(x,aut){const R=R0('cherry');for(const[d,w]of BR){path(x,d,null,'#4E3038',w+.9);path(x,d,null,lin(x,-40,0,60,0,[0,bark],[1,'#94604E']),w)}
  for(let i=0;i<54;i++){const a=R()*TAU,b=BR[1+i%9][0].match(/-?\d+\.?\d*/g).map(Number),t=.25+R()*.75,u=1-t,X=u*u*u*b[0]+3*u*u*t*b[2]+3*u*t*t*b[4]+t*t*t*b[6],Y=u*u*u*b[1]+3*u*u*t*b[3]+3*u*t*t*b[5]+t*t*t*b[7],l=5+R()*8,h=-1.57+(R()-.5)*2.2,q=`M${X} ${Y}q${cos(h)*l*.5+R()*2-1} ${sin(h)*l*.5} ${cos(h)*l} ${sin(h)*l}`;path(x,q,null,'#6B4340',.9);if(!aut){x.save();x.translate(-.2,-.55);path(x,q,null,'rgba(250,252,255,.92)',.6);x.restore()}}
  if(aut){for(const[X,Y,q]of[[44,2,13],[24,-8,15],[50,33,8],[6,8,13],[24,-52,15],[56,-46,11],[2,-34,16],[-12,-10,17],[-20,-62,18],[36,-28,9],[-24,30,13]])amber(x,X,Y,q,R);finch(x,30,3,1,1);path(x,'M399 640C392 580 402 520 397 436',null,'#6E5A3E',1.6);for(let i=0;i<54;i++){const t=i/54,Y=628-t*190,X=398+sin(t*19)*3+R()*5-2;K.leaf(x,X,Y,4.6+R()*2,3,{rot:R()*TAU,col:mix('#8E9A4E','#C9763A',R()),lw:.3})}return}
  /* snow along the upper side of every branch */
  for(const[d,w]of BR){x.save();x.translate(-w*.12,-w*.44);path(x,d,null,'#B4C2E4',w*.62+.6);path(x,d,null,'#FBFDFF',w*.62);x.restore()}
  finch(x,38,-.6,1.25,1);finch(x,27,2.8,1.1,-1);finch(x,56,-13.4,1.15,-1);finch(x,8,-31,1.1,1);
  /* the rose at the right corner has kept its hips */
  path(x,'M399 640C392 580 402 520 397 436',null,'#6E5A4E',1.6);path(x,'M405 600C398 560 404 520 400 470',null,'#5E4A44',1.2);for(let i=0;i<20;i++){const t=(i+R()*.6)/20,Y=626-t*184,X=398+sin(t*19)*3;path(x,`M${X} ${Y}q-2 -2 -4.4 -2.6`,null,'#6E5A4E',.6);if(i%2)el(x,X-4.6,Y-1.6,1.4,1.8,rad(x,X-5,Y-2.2,2.4,[0,'#E98A7A'],[1,'#B8414F']),'#7A2A3A',.3);el(x,X-1.6,Y-2.6,2.4,.9,'#FBFDFF')}}
/* snow on the roof; along the eaves the tiles look out, where the house is warm */
function roofX(x){const f=part('roof');f&&f(x);const R=R0('roof');
  const lay=(d,X,w)=>{x.save();x.translate(0,1.6);path(x,d,'rgba(58,40,90,.35)');x.restore();const p=path(x,d,lin(x,0,8,0,48,[0,'#FFFFFF'],[.4,'#E8EEFA'],[1,'#BCCAE8']),al('#8494C4',.75),.7);inside(x,p,()=>{for(let i=0;i<9;i++){const a=X+R()*w,b=16+R()*24;soft(x,`M${a-14} ${b+4}Q${a} ${b-3} ${a+16} ${b+3}`,'#A3B2DA',5,.34);soft(x,`M${a-14} ${b+1}Q${a} ${b-6} ${a+16} ${b}`,'#ffffff',2.6,.8)}for(let i=0;i<w*1.1;i++)dot(x,X+R()*w,12+R()*34,.32,R()<.5?'#fff':'rgba(120,136,190,.45)')})};
  const edge=(a,b,y)=>{let d='';const n=Math.round(Math.abs(b-a)/11),u=(b-a)/n;for(let i=0;i<n;i++){const q=2+R()*4.6;d+=`c0 ${q} ${u*.2} ${q} ${u*.5} ${q}s${u*.5} ${-q*.5} ${u*.5} ${-q}`}return d};
  x.save();x.beginPath();x.rect(-12,-10,138,70);x.rect(274,-10,140,70);x.clip();lay(`M3 44Q14 30 27 12.4Q28 8.6 34 8.4Q86 6.4 142 9V43${edge(142,3)}z`,0,145);lay(`M397 44Q386 30 373 12.4Q372 8.6 366 8.4Q314 6.4 258 9V43${edge(258,397)}z`,256,145);x.restore();
  const cap=(X,Y,w,h)=>K.snow(x,X-w/2,Y-h*.62,w,h,{kind:'cap',rnd:R});cap(326,-18.8,22,6);cap(62,-11,18,5);
  /* the stork has gone where it is warm. It did not say when it would be back */
  path(x,'M51 -9Q52 -16 62 -16.6Q72 -16 73 -9Q66 -6.6 62 -7.6Q56 -6.4 51 -9z',lin(x,0,-17,0,-7,[0,'#FFFFFF'],[1,'#BECBE8']),'#8E9CC6',.5);
  /* the gable: a thick white line, lamps under it, and icicles */
  for(const s of[-1,1]){const d=`M200 -56.6Q${200+s*30} -34 ${200+s*84} 5.4Q${200+s*87} 9.4 ${200+s*82.6} 9.6Q${200+s*42} -18 200 -48.4z`;path(x,d,lin(x,0,-56,0,10,[0,'#FFFFFF'],[1,'#D3DDF2']),al('#8494C4',.8),.6);for(let i=0;i<9;i++){const t=.1+i*.1,X=200+s*82*t,Y=-41.6+56*t,l=2.4+R()*4.6;path(x,`M${X-.9} ${Y}h1.8L${X} ${Y+l}z`,'rgba(226,240,252,.9)','rgba(130,160,200,.6)',.3)}}
  for(const[X]of OUT)0;path(x,'M-8 55.4H142M258 55.4H408',null,'#4E5A56',.5);x.save();beads(x,b=>b.room==='out');x.restore();
  path(x,starD(196,-13,8.6),null,'rgba(250,252,255,.9)',.9);path(x,'M190.4 -18.6Q195 -25 201 -18.4Q196 -16.4 190.4 -18.6z','#FBFDFF');
  /* the attic: a sprig over the bed */
  bough(x,172,14,12,.35,{col:FIR,nl:2.2,gap:.6,lw:.5},R);bough(x,172,14,9,2.5,{col:FIR,nl:2.2,gap:.6,lw:.5},R);bow(x,171.4,13.6,.55)}

/* ================= pictures ================= */
const both=(n,extra)=>{const f=part(n);return(x,o)=>{x.save();f(x,o);x.restore();x.save();extra(x,o);x.restore()}};
/* room and trimmings are separate steps, so that no step is long while a scene is playing */
const pair=(n,extra)=>[part(n),extra];
const parts=[besideX,...pair('shell',hallX),...pair('nursery',nurseryX),...pair('bedroom',bedroomX),...pair('bath',bathX),...pair('living',livingX),...pair('kitchen',kitchenX),...pair('dining',diningX),lawnX(-40,240),lawnX(200,240),trunkX,gardenX,streetX,roofX];
/* lamps, ferns and the stool hang and stand where they did; blossom and roses (at the edges) are cut off */
const cut=x=>{x.beginPath();x.rect(4,112,382,452);x.clip()};
function front(x,o){x.save();cut(x);A.front(x,o);x.restore();cherryX(x)}

/* ================= standing things ================= */
const partyish=S=>!!(S.m&&S.m.hour), wreck=S=>partyish(S)?clamp(((S.left/(S.total||24))-.12)*2.6,0,1):0;
const old=id=>(A.props||[]).find(p=>p.id===id);
const bows=(id,list)=>({id,x:list.length>1?302:list[0][0],y:list.length>1?504.2:519.2,w:list.length>1?88:26,h:26,ax:list.length>1?44:13,ay:40,paint(x){for(const[a]of list){const X=list.length>1?a-302:0;bow(x,X,-28.6,.86)}}});
const props=(A.props||[]).filter(p=>!/^hedge|^armchair$|^tv$/.test(p.id));
if(old('tv'))props.push(Object.assign({},old('tv'),{when:S=>!partyish(S),h:60,ay:55,paint(x){old('tv').paint(x);fir(x,8.4,-23.6,5.4,16,{gap:.8,step:2.2,nl:1.8,lw:.45});for(const[a,b,c]of[[6,-28,'#D8565E'],[10.6,-30,GOLD],[8,-33.4,'#6FA8C4']])dot(x,a,b,1,c);path(x,starD(8.4,-41,2),'#F2CC6A','#8A5A2A',.3)}}));
props.push(bows('bowsB',[[270],[291],[313],[334]]),bows('bowL',[[252]]),bows('bowR',[[352]]));
props.push({id:'crate',x:20,y:421.6,z:484.2,w:34,h:24,ax:17,ay:20,paint:crate,when:S=>!(S.home&&S.home.radio)});
props.push({id:'snowman',x:315,y:597,z:588.6,w:28,h:32,ax:14,ay:28,paint:snowman});
for(const[i,h]of P.hedge.entries())props.push({id:'drift'+i,x:h.x,y:604,z:604,w:72,h:40,ax:36,ay:30,paint:drift(i)});
/* ---------- day 40: the armchair stands in the middle, where the television was ---------- */
if(!P.nap){P.nap={x:299,y:388.5,room:'living',dir:1};P.around=[[331,385],[264,385],[345,360],[246,364],[322,338],[272,338],[297,328],[240,341],[350,336],[236,384]]}
{const a=old('armchair');if(a)props.push({id:'nap',x:P.nap.x,y:P.nap.y-.5,w:a.w*1.3,h:a.h*1.3,ax:a.ax*1.3,ay:a.ay*1.3,paint(x){x.scale(1.28,1.28);a.paint(x)},when:partyish})}
/* what the family has done for her, beside the chair */
const did=k=>S=>partyish(S)&&!!S.m.hour.d[k];
props.push({id:'napplaid',x:P.nap.x,y:P.nap.y,z:P.nap.y+.6,w:44,h:26,ax:22,ay:22,when:did('blanket'),paint(x){const d='M-12.6 -15Q0 -18.6 13.4 -14.6Q16.6 -7 16 -1.4Q8 1.4 0 .4Q-8 1.6 -15.4 -1Q-16 -8 -12.6 -15z';shape(x,d,-16,-18,33,20,{col:'#5E9A8C',lw:1,line:INK,tex:g=>{for(let i=-4;i<5;i++){g.fillStyle='rgba(255,246,226,.34)';g.fillRect(i*5-1,-20,2,24);g.fillRect(-18,i*5-8,38,1.8)}K.folds(g,[[-8,-15,-10,0,2.4],[1,-16,0,1,2.6],[9,-14,11,0,2.4]],'#5E9A8C',.5)}});for(let i=0;i<12;i++)path(x,`M${-14.4+i*2.65} ${-.4+sin(i)*.5}v2.6`,null,'#F3E3C4',.8)}});
props.push({id:'napshoes',x:P.nap.x-24,y:P.nap.y+1,w:20,h:12,ax:10,ay:9,when:did('shoes'),paint(x){for(const q of[-4,2.6]){contact(x,q+1,.4,4,1.2,.4);shape(x,`M${q-2.4} -4.6h3q.6 2 3.4 2.4q1.4 .6 1.2 2.2h-7.6z`,q-3,-5,8,5,{col:'#2FA9AE',lw:.9,line:INK});path(x,`M${q+1} -2.4l1.8 .6`,null,'#FFFFFF',.8)}}});
/* streamers, two tired balloons and a paper hat: they go as the work goes */
const streamer=(x,a,b,c)=>{const n=9;let d=`M${a[0]} ${a[1]}`;for(let i=1;i<=n;i++){const t=i/n,X=a[0]+(b[0]-a[0])*t,Y=a[1]+(b[1]-a[1])*t+sin(t*3.14)*(b[2]||8);d+=`q${i%2?3:-3} 2 ${X-(a[0]+(b[0]-a[0])*(i-1)/n)} ${Y-(a[1]+(b[1]-a[1])*(i-1)/n+sin((i-1)/n*3.14)*(b[2]||8))}`}path(x,d,null,dk(c,.35),1.9);path(x,d,null,c,1.2)};
const balloon=(x,X,Y,c,tail)=>{path(x,`M${X} ${Y+7}q2 ${tail*.5} -1 ${tail}`,null,'#9A8AA6',.5);el(x,X,Y,5.6,6.8,rad(x,X-2,Y-2.6,9,[0,lt(c,.6)],[.5,c],[1,dk(c,.3)]),dk(c,.45),.6);path(x,`M${X-1} ${Y+7.6}l1 -1.4 1 1.4z`,c,dk(c,.45),.4)};
const mess=(id,X,Y,w,h,z,paint)=>props.push({id:'wreck'+id,x:X,y:Y,z,w,h,ax:0,ay:0,paint,when:S=>partyish(S)&&wreck(S)>.02,fade:wreck});
mess('N',4,56,174,60,140,x=>{streamer(x,[8,4],[88,6,14],'#E9A04E');streamer(x,[60,3],[166,5,11],'#D9657F');balloon(x,157,30,'#7FB6D0',12)});
mess('B',222,56,174,60,140,x=>{streamer(x,[40,3],[134,4,12],'#6FB3A6');streamer(x,[100,4],[168,6,9],'#E9C25A')});
mess('A',4,226,174,60,310,x=>{streamer(x,[60,3],[168,5,12],'#D9657F')});
mess('L',222,226,174,70,310,x=>{streamer(x,[34,4],[120,5,13],'#E9C25A');streamer(x,[84,3],[170,6,10],'#7FB6D0');balloon(x,154,54,'#E98AA2',9);balloon(x,146,60,'#E9B44C',10)});
mess('K',4,396,174,50,480,x=>{streamer(x,[74,4],[170,5,12],'#6FB3A6')});
mess('D',222,396,174,60,480,x=>{streamer(x,[10,4],[80,16,9],'#D9657F');streamer(x,[80,16],[168,5,10],'#E9A04E');/* somebody has crowned the lesser mask */path(x,'M126.4 17l3.6 -9 3.6 9z','#E9C25A','#8A5A2A',.5);dot(x,130,8,1.1,'#D9657F')});

/* ================= stations ================= */

const glassy=(x,k)=>{const I=INK,hook=y=>path(x,`M0 ${y}v-1.4`,null,'#8A6A3A',.8);
  if(k===0||k===3){const c=k?'#E2A93C':'#CC3F4E';hook(-3);el(x,0,0,3.3,3.3,rad(x,-1.2,-1.3,5,[0,lt(c,.7)],[.45,c],[1,dk(c,.35)]),I,.75);path(x,'M-3 .4q3 1.7 6 0',null,k?'#FFF3C8':'#FFD9C0',.7);dot(x,-1.2,-1.4,.7,'#fff')}
  else if(k===1){hook(-4);path(x,'M0 -4Q3 -1 2 2Q1.4 4.6 0 5.4Q-1.4 4.6 -2 2Q-3 -1 0 -4z',lin(x,-2,0,2,0,[0,'#CFE9F6'],[.5,'#5FA3CC'],[1,'#2F6A9A']),I,.75);path(x,'M-1.6 .6h3.2M-1.8 2h3.4',null,'#EAF6FF',.6)}
  else if(k===2){hook(-3.6);/* corn, the queen of the glass fields */path(x,'M0 -3.8Q2.6 -2 2.2 1.4Q1.6 4 0 4.4Q-1.6 4 -2.2 1.4Q-2.6 -2 0 -3.8z','#F2C443',I,.75);for(let i=0;i<4;i++)for(const q of[-1,0,1])dot(x,q*1.1,-2+i*1.4,.4,'#FFF0B0');path(x,'M-2.6 .4Q-2.6 4.4 0 4.8Q2.6 4.4 2.6 .4Q1 3 0 2.6Q-1 3 -2.6 .4z','#5E9E5A',I,.5)}
  else if(k===4){hook(-3.6);/* a little house with the light on */path(x,'M-2.8 -.6V3.4H2.8V-.6L0 -3.8z','#C9705E',I,.75);path(x,'M-3.4 0L0 -4L3.4 0',null,'#F6FAFF',1.3);rr(x,-1,.6,2,2,.2,'#FFE08A')}
  else{hook(-3.3);/* always five minutes to twelve */el(x,0,0,3.2,3.2,'#FFF6E2',I,.75);el(x,0,0,2.5,2.5,null,GOLD,.6);path(x,'M0 0V-1.9M0 0L-.9 -1.7',null,I,.6)}};
const HANG=[[-14,-17],[1,-14],[14,-18],[-7,-27],[9,-29],[-12.4,-34],[1,-38],[-5,-46],[8,-43],[0,-53],[-3.4,-60],[4,-57]];
const TL=[[-17,-13],[-8,-11],[7,-10.6],[18,-13.6],[-12,-23],[0,-22],[13,-24.4],[-9,-39],[6,-34.6],[-2.4,-31],[10,-50],[-7,-53],[2,-66],[4.6,-45]];
function treeArt(x,S,st,c){const f=clamp(st.fallen||0,0,1),a=f*-1.3+(st.sway?sin(c*5)*.09*Math.abs(st.sway):sin(c*.8)*.004),own=S.m&&S.m.tree,n=clamp(own?st.n||0:(partyish(S)?10:12)+(st.n||0),0,HANG.length),X=st.x,Y=st.y;
  SN.put(x,s1('tshade',66,16,33,8,g=>contact(g,0,0,30,6,.55)),X-f*30,Y-1);
  if(f<.02)SN.put(x,s1('giftsB',58,24,29,21,g=>{gift(g,-16.6,-1.6,12,11,'#6E8FB4','#F3E3CE');gift(g,15.4,-1.4,14,9,'#C9705E','#F2CC6A')}),X,Y);
  x.save();x.translate(X-f*6,Y-f*4);x.rotate(a);
  SN.put(x,s1('tree',60,92,30,84,g=>{shape(g,'M-7 -9.6H7L5.4 0H-5.4z',-7,-9.6,14,9.6,{col:'#B4604E',lw:1.1,line:INK});rr(g,-7.8,-10.4,15.6,3,1,'#D98A6A',INK,1);fir(g,0,-5,19.6,69,{ink:INK,rnd:SN.rng(41),rows:7,step:2.6,nl:3.1,trunk:0,gap:.8});
    /* beads, in loose loops */
    for(const[y,w,s]of[[-16,17,5],[-33,12.6,4.4],[-50,7.6,3]])for(let i=0;i<=w*1.1;i++){const u=i/(w*1.1)*2-1;dot(g,u*w,y+(1-u*u)*s,.62,'#F6D98E')}
    path(g,starD(0,-76,6.2,.48),INK,INK,1.8);path(g,starD(0,-76,5.6,.48),rad(g,-1.6,-78,9,[0,'#FFF6CC'],[.5,'#F7C94E'],[1,'#D08A22']))}),0,0);
  for(let i=0;i<n;i++)SN.put(x,s1('glass'+i%6,12,14,6,6,g=>glassy(g,i%6)),HANG[i][0],HANG[i][1],{rot:sin(c*1.7+i*2)*.07-a*.7});
  SN.put(x,s1('tbead',4,5,2,2.4,g=>el(g,0,0,1.1,1.5,'#FFF1C8','#C98A3A',.4)),-900,0);for(let i=0;i<TL.length;i++)SN.put(x,s1('tb'+i%5,5,6,2.5,3,g=>el(g,0,0,1.15,1.6,rad(g,-.3,-.5,2.2,[0,'#FFF8E2'],[.6,LC[i%5]],[1,dk(LC[i%5],.3)]),dk(LC[i%5],.5),.35)),TL[i][0],TL[i][1]);
  x.restore();
  if(f<.02)SN.put(x,s1('giftsF',58,24,29,21,g=>{gift(g,-9.6,1.4,11,7.6,'#D9A24A','#A63A48');gift(g,4.6,1.8,8,9.4,'#7E6AA8','#F3E3CE')}),X,Y)}
/* fir in the vase instead of the flowers. The patches are the same */
const firVase=(x,X,Y,rot)=>SN.put(x,s1('vfir',46,40,23,34,g=>{const R=R0('vf');for(const[a,l]of[[-2.5,17],[-.7,18],[-2.05,20],[-1.15,20],[-1.6,22]])bough(g,0,0,l,a,{col:FIR,nl:3.4,gap:.62,lw:.6},R);for(const[a,b,k]of[[-9,-10,0],[8.4,-12,3],[-.4,-17,1]]){g.save();g.translate(a,b+4);g.scale(.8,.8);glassy(g,k);g.restore()}bow(g,0,1.6,.9)}),X,Y,{rot});
const lone=n=>s1('vase'+n,30,44,15,40,g=>{const o=SN.stations.painted.vaseshelf;g.save();g.beginPath();g.rect(-15,-19.4,30,24);g.clip();o(g,{P:{vase:{x:0,y:-.6}},vase:n},{x:0,y:900,state:'idle'},0);g.restore()});
function vaseshelf(x,S,st,c){const p=SN.stations.painted.vaseshelf;if(onTable(S)){p(x,S,{x:st.x,y:st.y,state:'broken'},c);return}
  if(st.state==='broken'||st.gone){p(x,S,st,c);return}
  p(x,S,{x:st.x,y:st.y,state:'broken'},c);const q=st.push||0,w=st.tilt!=null?st.tilt*.2:q?sin(c*(7+q*3))*.03*q:0,v=P.vase,X=v.x-q*2.4,Y=v.y+.6;SN.put(x,lone(clamp(S.vase|0,0,9)),X,Y,{rot:w});firVase(x,X+sin(w)*17,Y-17*cos(w),w)}
const onTable=S=>!!S.spec&&!(S.m&&S.m.vase)&&S.spec.n>=40;
const table=(x,S,st,c)=>{const d=P.stations.table,k=d.size[0]/92;x.save();x.translate(st.x,st.y);x.scale(k,k);x.translate(-st.x,-st.y);SN.stations.painted.table(x,S,st,c);x.restore();
  if(/eat|served|candles|plates/.test(st.state)||S.m&&S.m.dumplings)return;const X=st.x,T=st.y-24;
  if(onTable(S)){SN.put(x,lone(clamp(S.vase|0,0,9)),X+27,T+1,{sx:.8,sy:.8});firVase(x,X+27,T-12.6,0)}
  SN.put(x,s1('centre',44,16,22,12,g=>{const R=R0('ce');for(const s of[-1,1])bough(g,0,-1,17,s<0?3.24:-.1,{col:FIR,nl:2.4,gap:.55,lw:.5},R);for(const a of[-9,9]){rr(g,a-1,-9,2,8,.5,'#FFF6E2','#B9A48C',.4);path(g,`M${a} -12q1.4 1.8 0 3q-1.4 -1.2 0 -3z`,'#FFD98A','#E09A4A',.3);dot(g,a,-.8,1.6,GOLD)}for(const[a,b]of[[-3,-1.4],[2.6,-1.6],[0,-4]])mandarin(g,a,b,2.2,a>0)}),X-(onTable(S)?21:0),T-7,{sx:.8,sy:.8})};

/* Snow is blue. In the gold hour the table of light turns everything out of doors to sand, so the air over the roof and the yard
   have a light of their own here: lilac and blue-white; gold is left to the windows. Written as two halls that light.js fills
   (their `floor` keeps its round warm pool away); the attic comes last, it is a room and warm. */
const cool=(L,dark=0)=>{const g=Math.max(0,1-Math.abs(L.t-.68)/.38),c=mix(L.out,mix('#E4EAFB','#A9ACDF',clamp((L.t-.45)/.45,0,1)),Math.min(1,g*1.5)*.88);return dark?mix(c,'#4E4C86',dark*.85):c};
P.halls=Object.assign({air:{id:'air',x:-38,y:-123,w:476,h:177,floor:[0,0]},yard:{id:'yard',x:-38,y:564,w:476,h:181,floor:[0,0]}},P.halls);
const amb=(r,S,L)=>r.id==='air'||r.id==='yard'?cool(L,S.dark||0):null;

/* ================= sky, windows, falling snow ================= */
const SQ=1.6,SKY={x:-40,y:-125,w:480,h:190};let skyC=null,winC=null,skyKey='',cells=null;
const WS=['#B9D4EC','#E2ECF6','#FBF0E4'],wsky=(L,i)=>mix(L.sky[i],WS[i],.6*(1-L.lamp)*(1-Math.max(0,1-Math.abs(L.t-.7)/.3)*.8));
/* a winter evening: blue-violet, rose, a narrow edge of gold */
const dusk=L=>{const g=Math.max(0,1-Math.abs(L.t-.7)/(L.t<.7?.34:.24));return[mix(wsky(L,0),'#7C8AD0',g*.72),mix(wsky(L,1),'#EBA0B4',g*.7),mix(wsky(L,2),'#FFCB86',g*.7)]};
function land(L){const g=Math.max(0,1-Math.abs(L.t-.7)/.24),n=L.lamp;return c=>{c=mix(c,L.sky[1],.2);c=mix(c,'#B9A6DC',g*.42);return mix(c,'#34437E',n*.66)}}
const softFir=(x,X,B,w,h,c,s)=>{for(let j=0;j<4;j++){const t=j/4,q=w*(1-t*.8),y=B-h*.12-h*.62*t;path(x,`M${X-q} ${y}Q${X-q*.3} ${y-h*.1} ${X} ${y-h*.36}Q${X+q*.3} ${y-h*.1} ${X+q} ${y}Q${X} ${y+h*.07} ${X-q} ${y}z`,c);path(x,`M${X-q*.86} ${y-.3}Q${X-q*.3} ${y-h*.12} ${X} ${y-h*.33}Q${X-q*.1} ${y-h*.1} ${X-q*.86} ${y-.3}z`,s)}};
function paintSky(L){const x=skyC.getContext('2d'),T=land(L),u=c=>SN.light.un(c,cool(L)),N=dusk(L),R=R0('sky');x.setTransform(SQ,0,0,SQ,-SKY.x*SQ,-SKY.y*SQ);
  x.fillStyle=lin(x,0,SKY.y,0,60,[0,u(dk(N[0],.04))],[.3,u(N[0])],[.68,u(N[1])],[.95,u(N[2])]);x.fillRect(SKY.x,SKY.y,SKY.w,SKY.h);
  if(L.lamp>.3){x.globalAlpha=(L.lamp-.3)*1.4;for(let i=0;i<90;i++)dot(x,-40+R()*480,-125+R()*150,.3+R()*.75,'#FFF9E0');x.globalAlpha=1}
  if(L.lamp>.5){x.globalAlpha=(L.lamp-.5)*2;x.fillStyle=rad(x,344,-66,50,[0,'rgba(230,238,255,.42)'],[1,'rgba(230,238,255,0)']);x.fillRect(294,-116,100,100);dot(x,344,-66,11,'#FBFAF0');dot(x,340,-69,2.4,'rgba(180,185,210,.35)');dot(x,347,-62,1.7,'rgba(180,185,210,.35)');x.globalAlpha=1}
  else{const sx=90+L.t*260,sy=-60+Math.pow(Math.abs(L.t-.35)*1.6,2)*90;x.fillStyle=rad(x,sx,sy,66,[0,al(lt(L.win,.2),.85)],[.2,al(L.win,.42)],[1,al(L.win,0)]);x.fillRect(sx-66,sy-66,132,132);dot(x,sx,sy,7.4,'#FFFDF2')}
  for(const[y,c,s,h]of[[30,'#C9D7EC',.021,9],[42,'#E3EBF8',.034,7]]){x.beginPath();x.moveTo(-40,70);for(let q=-40;q<=440;q+=6)x.lineTo(q,y+sin(q*s+y)*h);x.lineTo(440,70);x.closePath();x.fillStyle=u(T(c));x.fill();for(let i=0;i<34;i++){const q=-40+R()*480,b=y+sin(q*s+y)*h+2;softFir(x,q,b,2.4+R()*1.6,8+R()*6,u(T('#7FA0AC')),u(T('#F3F7FF')))}}}
/* what one sees from each room, with the ledge of snow and the frost on the glass */
function view(x,X,Y,w,h,L,v){const N=dusk(L),T=land(L),R=R0('v'+v),lit=mix(L.amb,L.win,L.winA*.8),u=c=>SN.light.un(c,lit);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
  x.fillStyle=lin(x,0,Y,0,Y+h,[0,u(N[0])],[.4,u(N[1])],[.8,u(N[2])]);x.fillRect(X,Y,w,h);
  if(L.lamp>=.5){x.globalAlpha=L.lamp;for(let i=0;i<9;i++)dot(x,X+R()*w,Y+R()*h*.5,.35+R()*.35,'#FFF9E0');if(v==='nursery'||v==='dining'||v==='attic'){dot(x,X+w*.74,Y+h*.22,3.4,'#FFF6D8')}x.globalAlpha=1}
  const hill=(b,r,c)=>{x.fillStyle=u(T(c));x.beginPath();x.ellipse(X+w*r,Y+h*1.1,w*.62,h*b,0,0,TAU);x.fill()};hill(.52,.1,'#CBD8EE');for(let i=0;i<5;i++)softFir(x,X+w*(.02+i*.09),Y+h*(.66-(i%2)*.03),1.8,7,u(T('#86A5B0')),u(T('#F3F7FF')));hill(.44,.86,'#DCE6F6');hill(.3,.4,'#EDF2FC');
  const cot=(a,b,k)=>{x.save();x.translate(X+w*a,Y+h*b);x.scale(k,k);x.scale(1.25,1.25);x.fillStyle=u(T('#C08A70'));x.fillRect(-4,-4.4,8,4.6);x.fillStyle=u(T('#9A6A58'));x.fillRect(1.6,-9.4,1.5,3.4);path(x,'M-5.8 -4L-3.4 -7.6H3.4L5.8 -4z',u(T('#FFFFFF')),u(T('#8FA0CC')),.45);for(const q of[-2.4,.8]){x.fillStyle=L.lamp>.3?'#FFD27A':u(T('#5E5A7C'));x.fillRect(q,-3.2,1.7,1.8)}x.restore()};
  const F=(a,b,q,H,c='#4F8272')=>softFir(x,X+w*a,Y+h*b,q,H,u(T(c)),u(T('#FBFDFF')));
  if(v==='nursery'){cot(.3,.84,.9);F(.84,.94,5,17)}if(v==='bedroom'){F(.2,.95,5,20);F(.42,.98,4,14);cot(.76,.86,1)}if(v==='living'){F(.8,.96,5.4,23);F(.24,.95,4.4,17);cot(.52,.8,.8)}if(v==='kitchen'){cot(.16,.78,1);cot(.72,.74,.9);F(.44,.9,4.4,14)}if(v==='dining'){F(.16,.95,6.4,26);F(.86,.92,5.4,20);cot(.55,.82,1.1)}if(v==='bath')F(.7,.9,5,18);if(v==='attic')F(.4,1,4,11);
  /* snow on the ledge */
  const q=x.createLinearGradient(0,Y+h-5,0,Y+h);q.addColorStop(0,u('#FFFFFF'));q.addColorStop(1,u('#CBD8F2'));path(x,`M${X} ${Y+h}v-3.4q${w*.2} -2.6 ${w*.45} -1t${w*.55} -.6v5z`,q);
  /* frost: thick in the corners, ferns growing out of it */
  const pane=(cx,cy,dx,dy)=>{const r=Math.min(w,h)*.42;x.fillStyle=rad(x,cx,cy,r,[0,u('#FFFFFF')],[.3,al('#F3F8FF',.62)],[1,al('#F3F8FF',0)]);x.fillRect(cx-r,cy-r,2*r,2*r);for(let i=0;i<5;i++){const a=Math.atan2(dy,dx)+(i-2)*.36,l=r*(.7+R()*.55);let px=cx,py=cy;for(let k=0;k<7;k++){const e=l/7,b=a+sin(k*.8+i)*.12;const nx=px+cos(b)*e,ny=py+sin(b)*e;path(x,`M${px} ${py}L${nx} ${ny}`,null,al('#FFFFFF',.8-k*.08),.45);for(const s of[-1,1]){const z=(1-k/8)*2.6;path(x,`M${nx} ${ny}l${cos(b+s*.9)*z} ${sin(b+s*.9)*z}`,null,al('#FFFFFF',.62-k*.06),.32)}px=nx;py=ny}}};
  if(v!=='attic'){pane(X,Y+h-3,1,-1);pane(X+w,Y+h-3,-1,-1);pane(X,Y,1,1);pane(X+w,Y,-1,1)}
  x.restore()}
const FLK=()=>s1('flake',6,6,3,3,g=>{g.fillStyle=rad(g,0,0,2.6,[0,'#FFFFFF'],[.4,'rgba(255,255,255,.85)'],[1,'rgba(240,246,255,0)']);g.fillRect(-3,-3,6,6)}),fr=v=>v-Math.floor(v),O={sx:1,sy:1,a:1};
function sky(x,S,L,clock=0){const k=''+Math.round(L.t*80);
  if(!skyC){skyC=cv(SKY.w*SQ,SKY.h*SQ);skyKey='';cells=P.windows.concat([{x:215,y:14,w:18,h:18,room:'attic'}]).map(c=>Object.assign({},c));let X=0,H=0;for(const c of cells){c.cx=X;X+=Math.ceil(c.w*2.4)+2;H=Math.max(H,c.h)}winC=cv(X,H*2.4)}
  if(k!==skyKey){skyKey=k;paintSky(L);const w=winC.getContext('2d');w.setTransform(1,0,0,1,0,0);w.clearRect(0,0,winC.width,winC.height);for(const c of cells){w.setTransform(2.4,0,0,2.4,c.cx-c.x*2.4,-c.y*2.4);view(w,c.x,c.y,c.w,c.h,L,c.room)}}
  x.drawImage(skyC,SKY.x,SKY.y,SKY.w,SKY.h);const s=FLK();for(let i=0;i<22;i++){const u=fr(clock*(.05+i%4*.012)+i*.618);O.sx=O.sy=.45+i%3*.22;O.a=.9;SN.put(x,s,-34+(i*83.7+sin(clock*.5+i)*9+clock*2)%470,-122+u*176,O)}
  for(const c of cells){x.drawImage(winC,c.cx,0,c.w*2.4,c.h*2.4,c.x,c.y,c.w,c.h);if(c.room==='attic')continue;const n=SN.render.low?3:7;for(let i=0;i<n;i++){const u=fr(clock*(.09+i%3*.02)+i*.37+c.x*.01);O.sx=O.sy=.3+i%3*.12;O.a=1;SN.put(x,s,c.x+1.6+fr(i*.618+sin(clock*.4+i)*.05)*(c.w-3.2),c.y+1.4+u*(c.h-2.8),O)}}}

/* the clock on the wall tells the time of the party; everything else about the state is passed on unchanged */
let seen=null,view_=null;
function hourOf(S){if(S.m.midnight)return 24-S.m.midnight.min/60;if(partyish(S))return 10+S.tod*4;return 8+S.tod*16}
function live(x,S,clock){if(seen!==S){seen=S;view_=Object.create(S)}view_.clockHour=S.m&&S.clockHour==null?hourOf(S):S.clockHour;
  SN.spr('mansion/petal',5,4,2.5,2,g=>{g.fillStyle=rad(g,0,0,1.9,[0,'#FFFFFF'],[.5,'rgba(255,255,255,.8)'],[1,'rgba(240,246,255,0)']);g.fillRect(-2.5,-2,5,4)});A.live(x,view_,clock);
  const s=FLK(),n=SN.render.low?10:26;for(let i=0;i<n;i++){const low=i%2,u=fr(clock*(low?.09:.07)+i*.618);O.sx=O.sy=.55+i%3*.28;O.a=Math.min(1,(1-u)*5);SN.put(x,s,-34+(i*61.8+sin(clock*.6+i)*8+400)%468,low?566+u*176:-122+u*172,O)}}

/* ================= light of many small lamps ================= */
const FW=[[70,-72,'#FFB45E'],[318,-84,'#7FD0F0'],[132,-98,'#FF8FA6'],[268,-60,'#B8F09A'],[24,-40,'#FFE08A'],[378,-46,'#E9A0FF']];
const burst=(c,k)=>SN.spr('mansion-winter/fw'+k,92,92,46,46,g=>{const R=R0('fw'+k);for(let i=0;i<64;i++){const a=R()*TAU,r=44*Math.pow(R(),.38),X=cos(a)*r,Y=sin(a)*r;path(g,`M${X*.72} ${Y*.72-1}L${X} ${Y}`,null,lin(g,X*.72,Y*.72,X,Y,[0,al(c,0)],[1,al(c,.8)]),.8);const q=.8+R()*.7;g.fillStyle=rad(g,X,Y,q*2,[0,'#FFFDF0'],[.35,lt(c,.25)],[1,al(c,0)]);g.fillRect(X-q*2,Y-q*2,q*4,q*4)}g.fillStyle=rad(g,0,0,30,[0,al(c,.4)],[1,al(c,0)]);g.fillRect(-30,-30,60,60)},1.8);
/* nearly two hundred lamps: their light is painted once, in strips of one string and one phase, and only the strips twinkle */
const STRIPS=(()=>{const m=new Map();for(const l of BULB){const k=[l.room,l.room==='hall'?(l.y<222?0:l.y<392?1:2):l.room==='living'?(l.y>250?1:0):l.room==='out'?(l.y>50?l.x<200?0:1:2):0,l.p].join();if(!m.has(k))m.set(k,{p:l.p,r:l.room==='hall'?5:6.4,l:[]});m.get(k).l.push(l)}
  return[...m.values()].map(g=>{const X=g.l.map(l=>l.x),Y=g.l.map(l=>l.y),q=g.r+1;g.x=Math.min(...X)-q;g.y=Math.min(...Y)-q;g.w=Math.max(...X)+q-g.x;g.h=Math.max(...Y)+q-g.y;
    /* most of a strip is empty: only the pieces round its lamps are drawn. Two pieces become one when little is lost by it */
    const c=g.l.map(l=>[l.x-g.r,l.y-g.r,l.x+g.r,l.y+g.r]),un=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])],ar=a=>(a[2]-a[0])*(a[3]-a[1]);
    for(let again=true;again;){again=false;for(let i=0;i<c.length&&!again;i++)for(let j=i+1;j<c.length;j++){const u=un(c[i],c[j]);if(ar(u)-ar(c[i])-ar(c[j])<700||c[i][0]<c[j][2]&&c[j][0]<c[i][2]&&c[i][1]<c[j][3]&&c[j][1]<c[i][3]){c[i]=u;c.splice(j,1);again=true;break}}}g.cut=c;return g})})();
const strip=(g,i)=>s1('gl'+i,g.w,g.h,0,0,x=>{x.globalCompositeOperation='lighter';for(const l of g.l){const X=l.x-g.x,Y=l.y-g.y,c=LC[l.c];x.fillStyle=rad(x,X,Y,g.r,[0,lt(c,.3)],[.3,al(c,.45)],[.7,al(c,.1)],[1,al(c,0)]);x.fillRect(X-g.r,Y-g.r,2*g.r,2*g.r)}},1.6);
const glow0=A.glow;
function glow(x,S,L,clock){glow0(x,S,L,clock);const dark=S.dark||0,over=S.phase==='over',b=(over?.3:1)*(1-dark*.97)*(.36+.64*L.lamp);
  if(b>.03){for(let i=0;i<STRIPS.length;i++){const g=STRIPS[i];x.globalAlpha=b*.86*(.72+.28*sin(clock*1.5+g.p*3.14+i*.5));const s=strip(g,i);for(const c of g.cut)SN.putIn(x,s,g.x,g.y,c[0],c[1],c[2],c[3])}
    const t=S.st.tree;if(t&&!(t.fallen>.02)){const a=t.sway?sin(clock*5)*.09*Math.abs(t.sway):0,ca=cos(a),sa=sin(a);x.globalAlpha=b*.4;SN.put(x,K.glow(46,'#FFB25E'),t.x,t.y-32);for(let i=0;i<TL.length;i++){const[X,Y]=TL[i];x.globalAlpha=b*(.72+.28*sin(clock*2+i*1.9));SN.put(x,K.glow(6.4,LC[i%5]),t.x+X*ca-Y*sa,t.y+X*sa+Y*ca)}x.globalAlpha=b*(.7+.12*sin(clock*2.4));SN.put(x,K.glow(13,'#FFDf94'),t.x-(-76)*sa,t.y-76*ca)}
    if(!onTable(S)&&!/eat|served|candles|plates/.test(S.st.table&&S.st.table.state)){x.globalAlpha=b*.8;for(const q of[-7.2,7.2])SN.put(x,K.glow(8,'#FFB45E'),302+q,484.6)}}
  /* twelve o'clock: the sky joins in, and the windows with it */
  const m=S.m&&S.m.midnight;if(m&&(m.struck||S.phase!=='day')&&!SN.calm){for(let i=0;i<6;i++){const f=FW[i],u=fr(clock*.42+i*.37),z=Math.sqrt(u);x.globalAlpha=Math.min(1,(1-u)*1.5);SN.put(x,burst(f[2],i),f[0],f[1]+u*u*10,{sx:.2+z*(.7+i%3*.2),sy:.2+z*(.7+i%3*.2)});if(u<.4){const w=P.windows[i];x.globalAlpha=(.4-u)*1.6;SN.put(x,K.glow(30,f[2]),w.x+w.w/2,w.y+w.h*.4)}}}
  x.globalAlpha=1}

const art=P.art={parts,props,sky,live,glow,front,amb,station:Object.assign({},A.station,{tree:treeArt,vaseshelf,table}),
  base(x,opt){for(const f of parts){x.save();f(x,opt);x.restore()}},fireOn:A.fireOn,
  drop(){if(skyC){skyC.width=winC.width=0;skyC=winC=null}seen=view_=null},bytes(){return skyC?(skyC.width*skyC.height+winC.width*winC.height)*4:0}};
art.brush={fir,bough,swag,bow,mandarin,gift,heap,field,finch,tinsel,wreath,glassy};SN.places.mansion.winter=art;

/* ================= 20½: the same house in October, without Dasha =================
   For the rules the place stays 'mansion' (its id too); only the picture is exchanged when the day begins.
   Scenes may ask for variant 'autumn' or 'moon' as they ask for 'winter'. */
const P2=SN.places['mansion-autumn']=Object.assign({},M,{base:'mansion',variant:'autumn',art:null});
function gardenA(x){const R=R0('garA'),G=part('garden');x.save();x.beginPath();x.rect(177,561,46,13.4);x.rect(236,556,34,22);x.moveTo(178,574);x.bezierCurveTo(176,600,168,620,160,646);x.lineTo(240,646);x.bezierCurveTo(232,620,224,600,222,574);x.closePath();
  x.save();K.brick(x,-3,562,406,8,{col:'#B9A79A',col2:'#D9CBBB',size:[13,4],rnd:R0('fnd')});x.fillStyle=lin(x,0,570,0,577,[0,'rgba(58,18,56,.34)'],[1,'rgba(58,18,56,0)']);x.fillRect(-40,570,480,7);x.restore();
  x.beginPath();x.rect(177,561,46,13.4);x.rect(236,556,34,22);x.moveTo(178,574);x.bezierCurveTo(176,600,168,620,160,646);x.lineTo(240,646);x.bezierCurveTo(232,620,224,600,222,574);x.closePath();x.clip();G&&G(x);x.restore();
  /* asters where the tulips were; nobody has raked for three weeks */
  for(let i=0;i<30;i++){const a=4+R()*392;if(a>170&&a<272)continue;const h=5+R()*5,b=574+R()*3,c=['#9A7FB4','#B98AA8','#D9A24A'][R()*3|0];path(x,`M${a} ${b}q.6 ${-h*.5} 0 ${-h}`,null,'#7E8A4E',.7);for(let k=0;k<6;k++)dot(x,a+cos(k)*1.3,b-h+sin(k)*1.2,.8,c);dot(x,a,b-h,.7,'#F2CC6A')}
  for(let i=0;i<150;i++){const a=-40+R()*480,b=574+Math.pow(R(),.8)*68,q=2.6+R()*2.2;K.leaf(x,a,b,q,q*.62,{rot:R()*TAU,col:mix(AMB[R()*5|0],'#8E5A3C',R()*.4),lw:.25})}
  for(const[X,Y]of[[64,612],[338,616]]){contact(x,X,Y+1,17,3.4,.35);for(let i=0;i<70;i++){const u=R()*2-1,v=R();K.leaf(x,X+u*15*(1-v*.7),Y-v*10,4.4,2.8,{rot:R()*TAU,col:mix(AMB[R()*5|0],'#7E4B3A',(1-v)*.4),lw:.3})}}}
const lawnA=(X,w)=>x=>K.grass(x,X,564,w,82,{col:'#A9A763',flowers:0,rnd:R0('lawnA'+X)});
const besideA=(x,o)=>{part('beside')(x,o);x.save();x.globalCompositeOperation='multiply';for(const X of[-46,400]){x.fillStyle=lin(x,0,60,0,570,[0,'#FFF3E0'],[.3,'#F0C27E'],[1,'#D9A86A']);x.fillRect(X,56,46,514)}x.restore()};
/* she took her suitcase; the apron still hangs where she hung it */
const kitchenA=x=>{path(x,'M132.4 427.4v2.6q0 1.6 1.6 1.4',null,'#7E5138',.9);x.save();x.translate(.8,1.4);path(x,'M129 431.6h8l1.6 14.6q-5.4 2 -11.2 0z','rgba(58,18,56,.22)');x.restore();shape(x,'M129.6 431.4q3 1.6 6.4 0l2.2 14.8q-5.2 2 -10.8 0z',127,431,12,16,{col:'#F6F0F2',lw:.6,line:'#A08CA6'});K.folds(x,[[131,433,130.4,446,1.4],[134.6,433,135.4,446,1.4]],'#C9BBD2',.5);path(x,'M130.6 438.6h4.8v3.4q-2.4 1.2 -4.8 0z',null,'#D9657F',.6);path(x,'M129.8 431.6Q132.6 426 135.8 431.4',null,'#E9DFEA',.9)};
/* post for everybody, on the mat of the wrong side of the door */
const hallA=x=>{for(const[a,b,q,c]of[[188,558,.2,'#FFF6E6'],[193,559.4,-.3,'#E9DCC8'],[211,558.6,.4,'#F3E3CE'],[190.6,556.6,-.1,'#F6D6C8']]){x.save();x.translate(a,b);x.rotate(q);rr(x,-3.4,-2,6.8,4,.3,c,'#A98A7A',.35);path(x,'M-3.2 -1.8L0 .4L3.2 -1.8',null,'#A98A7A',.35);x.restore()}};
const partsA=[besideA,both('shell',hallA),part('nursery'),part('bedroom'),part('bath'),part('living'),both('kitchen',kitchenA),part('dining'),lawnA(-40,240),lawnA(200,240),(x,o)=>trunkX(x,o,1),gardenA,part('street'),both('roof',x=>{contact(x,233,49.4,8,2,.4);box(x,225.6,37.6,15,11.6,{col:'#C99F6E',r:.6,lw:.6});path(x,'M225.6 41h15M233 37.6v11.6',null,'rgba(94,52,34,.4)',.5)})];
const propsA=(A.props||[]).filter(p=>!/^hedge/.test(p.id));for(const[i,h]of P.hedge.entries())propsA.push({id:'hedge'+i,x:h.x,y:604,z:604,w:54,h:38,ax:27,ay:30,paint(x){const R=R0('ha'+i);contact(x,0,3,25,5,.4);K.bush(x,-20.5,-23,41,27,{col:'#9A9450',flowers:'#C9763A',rnd:R});for(let k=0;k<9;k++)K.leaf(x,-17+R()*32,-19+R()*16,4.4,2.8,{rot:R()*TAU,col:AMB[k%5],lw:.3})}});
let S2=null,W2=null,K2='';
function skyA(x,S,L,clock){A.sky(x,S,L,clock);   // the spring view; an amber wash over the glass turns blossom into leaves
  x.save();x.globalCompositeOperation='multiply';x.globalAlpha=.75*(1-L.lamp*.5);x.fillStyle='#F2C98C';for(const w of P2.windows)x.fillRect(w.x,w.y+w.h*.42,w.w,w.h*.58);x.fillStyle='#EBCDA2';x.fillRect(-40,10,480,60);x.restore()}
function liveA(x,S,clock){SN.spr('mansion/petal',5,4,2.5,2,g=>K.leaf(g,-2.2,0,4.4,2.8,{col:'#D98A3A',lw:.3}));A.live(x,S,clock)}
P2.art={parts:partsA,props:propsA,sky:skyA,live:liveA,glow:A.glow,station:A.station,fireOn:A.fireOn,drop:A.drop,bytes:A.bytes,
  front(x,o){x.save();cut(x);A.front(x,o);x.restore();cherryX(x,1)},base(x,opt){for(const f of partsA){x.save();f(x,opt);x.restore()}}};
/* ================= 8½: the house by moonlight =================
   All lamps are out but the one under the roof; the windows lay silver on the floor, what stands on an edge glints,
   and a candle walks from room to room. */
const P3=SN.places['mansion-moon']=Object.assign({},M,{base:'mansion',variant:'moon',lamps:M.lamps.filter(l=>l.room==='attic'),spill:null,porch:null});
SN.on('begin',({S})=>{if(S&&S.m&&S.P===M)S.P=S.m.heels?P2:S.m.cat?P3:M});
const pale=(w,i)=>SN.spr('mansion/moon'+i,90,130,45,0,x=>{const f=room(w.room).line+7-w.y-w.h*.5;const n=2,q=w.w/2-1,sl=.42*.62;for(const e of[1.25,1,.78])for(let a=0;a<n;a++)for(let j=0;j<2;j++){const y0=f+j*17-(e-1)*4,y1=y0+15+(e-1)*8,X=y=>(a-.5)*(q+2)+sl*(y);x.fillStyle='rgba(174,202,255,.2)';x.beginPath();x.moveTo(X(y0)-q*e/2,y0);x.lineTo(X(y0)+q*e/2,y0);x.lineTo(X(y1)+q*e*.54,y1);x.lineTo(X(y1)-q*e*.54,y1);x.closePath();x.fill()}
  x.fillStyle=lin(x,0,0,0,60,[0,'rgba(174,202,255,.26)'],[1,'rgba(174,202,255,0)']);x.beginPath();x.moveTo(-w.w/2,0);x.lineTo(w.w/2,0);x.lineTo(w.w*.56+16,60);x.lineTo(-w.w*.56+16,60);x.closePath();x.fill()},1.4);
const G0=A.glow;A.amb=(r,S,L)=>S.m&&S.m.cat?(r.id==='attic'?null:'#6F7CBC'):null;
A.glow=(x,S,L,clock)=>{const m=S.m&&S.m.cat;if(!m)return G0(x,S,L,clock);
  x.globalAlpha=.8;M.windows.forEach((w,i)=>SN.put(x,pale(w,i),w.x+w.w/2,w.y+w.h*.5));
  for(let i=0;i<m.l.length;i++){const t=m.l[i];x.globalAlpha=.5+.16*sin(clock*1.9+i*1.7);SN.put(x,K.glow(17,'#BFD4FF'),t.x,t.y-7)}
  const d=m.d;if(d&&!d.hidden){const f=1+.05*sin(clock*11)*sin(clock*5.3),X=d.x+(d.dir||1)*10,Y=d.y-27;x.globalAlpha=.6*f;SN.put(x,K.glow(96,'#FF9A45'),X,Y+14);x.globalAlpha=.6*f;SN.put(x,K.glow(52,'#FFB25E'),X,Y+6);x.globalAlpha=.8*f;SN.put(x,K.glow(22,'#FFD08A'),X,Y)}
  const n=S.n;x.globalAlpha=.34;SN.put(x,K.glow(26,'#AFC8FF'),n.x,n.y-12);x.globalAlpha=1};
})(globalThis.SN=globalThis.SN||{});
