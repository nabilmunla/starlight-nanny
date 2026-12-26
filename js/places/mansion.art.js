/* The mansion, spring: its paintings. Everything here is painted once into cached pictures, except
   sky() and live(). Light is not painted in: light.js multiplies it over. Scenery keeps soft outlines in
   its own colour and mid values; the plum line belongs to things that can be tapped.
   Jokes hidden in the scenery are listed at the bottom. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape,folds,stitch,box,inset}=K, mix=SN.mix,dk=SN.dk,lt=SN.lt,al=SN.alpha,TAU=Math.PI*2;
const P=SN.places.mansion, room=id=>P.rooms.find(r=>r.id===id), win=id=>P.windows.find(w=>w.room===id);
const R0=s=>SN.rng('mansion'+s);
const dot=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const star=(x,X,Y,r,c,s,lw=.5)=>{let d='';for(let k=0;k<10;k++){const a=k*.6283-1.5708,q=k%2?r*.46:r;d+=(k?'L':'M')+(X+Math.cos(a)*q).toFixed(2)+' '+(Y+Math.sin(a)*q).toFixed(2)}return path(x,d+'z',c,s,lw)};
const wallShadow=(x,X,Y,w,h,a=.2)=>{x.save();x.translate(1.2,2);soft(x,rd(X,Y,w,h,1.5),'#3a1238',2.6,a);x.restore()};
const STUCCO='#F0DFC8', TRIM='#FFF6E6', WOOD='#B98255', GOLD='#E2B45C';

/* ================= shell ================= */
/* walls seen in section: plaster with a lit and a shaded edge */
const post=(x,X,Y,w,h)=>{x.fillStyle=lin(x,X,0,X+w,0,[0,lt(STUCCO,.35)],[.35,STUCCO],[1,dk(STUCCO,.16)]);x.fillRect(X,Y,w,h);x.fillStyle=al(dk(STUCCO,.6),.55);x.fillRect(X,Y,.5,h);x.fillRect(X+w-.5,Y,.5,h);grain(x,X,Y,w,h,.5)};
/* a ceiling: the beam, a moulding, and the shadow is already in the wall below */
const beam=(x,X,Y,w,h)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,'#D9A877'],[.22,'#B98255'],[.3,lt(STUCCO,.5)],[.62,STUCCO],[1,dk(STUCCO,.2)]);x.fillRect(X,Y,w,h);x.fillStyle='rgba(255,244,214,.75)';x.fillRect(X,Y,w,.6);x.fillStyle=al(dk(STUCCO,.65),.6);x.fillRect(X,Y+h-.5,w,.5);x.fillRect(X,Y+h*.27,w,.35);grain(x,X,Y,w,h,.45)};
/* soft darkness where floor and side walls meet */
const sides=(x,r)=>{const y=r.line,h=r.y+r.h-y;x.fillStyle=lin(x,r.x,0,r.x+13,0,[0,'rgba(58,18,56,.24)'],[1,'rgba(58,18,56,0)']);x.fillRect(r.x,y,13,h);x.fillStyle=lin(x,r.x+r.w-13,0,r.x+r.w,0,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.24)']);x.fillRect(r.x+r.w-13,y,13,h)};
const fl=(x,id,kind,o)=>{const r=room(id);K[kind](x,r.x,r.line,r.w,r.y+r.h-r.line,Object.assign({rnd:R0(id+'f')},o));sides(x,r)};
const wl=(x,id,o)=>{const r=room(id);K.wall(x,r.x,r.y,r.w,r.line-r.y,Object.assign({rnd:R0(id+'w')},o))};

function shell(x){
  /* outer walls, a little wider than the rooms */
  post(x,0,52,4,512);post(x,396,52,4,512);
  for(const y of[52,222,392]){beam(x,0,y,182,4);beam(x,218,y,182,4)}
  x.fillStyle=lin(x,0,562,0,566,[0,'#B8A596'],[1,'#8F7B78']);x.fillRect(-3,562,406,5);
  for(const[a,b]of[[178,4],[218,4]])for(const y of[56,226,396]){post(x,a,y,b,93);
    /* the doorway: threshold, and the casing where the wall begins */
    x.fillStyle=lin(x,0,y+92,0,y+166,[0,'#8E5C42'],[.2,'#B98255'],[1,'#D2A06E']);x.fillRect(a-.2,y+92,b+.4,74);x.fillStyle='rgba(74,31,61,.28)';x.fillRect(a,y+92,b,5);x.fillStyle='rgba(255,240,205,.4)';x.fillRect(a,y+92,.5,74);x.fillStyle='rgba(92,42,34,.35)';x.fillRect(a+b-.5,y+92,.5,74);
    shape(x,rd(a-1.6,y+30,b+3.2,64,1),a-1.6,y+30,b+3.2,64,{col:'#C39468',side:true,lw:.6,tex:g=>K.fibres(g,a-2,y+30,b+4,64,R0(a+y),'v',.12)});
    shape(x,rd(a-3,y+26.5,b+6,4.6,1),a-3,y+26.5,b+6,4.6,{col:'#D2A06E',lw:.6});shape(x,rd(a-2.4,y+90,b+4.8,5,.8),a-2.4,y+90,b+4.8,5,{col:'#B98255',lw:.6})}
  hall(x)}

/* ---------- the hall: three flights of a red staircase ---------- */
function hall(x){const X=182,W=36,RED='#8C4A57',R=R0('hall');
  for(const[top,land,end]of[[56,176,222],[222,346,392],[392,516,562]]){
    /* wall beside the stairs, seen narrowing upwards */
    x.fillStyle=lin(x,0,top,0,land,[0,dk('#E3C3A4',.24)],[.3,'#E3C3A4'],[1,lt('#E3C3A4',.18)]);x.fillRect(X,top,W,land-top);
    K.boards(x,X,land,W,end-land,{col:'#C08A58',n:5,vp:120,rnd:R0('land'+top)});
    const n=11,y=i=>land-(land-top)*(i/n),hw=i=>17.2-i*.44;
    for(let i=0;i<n;i++){const y0=y(i+1),y1=y(i),a=hw(i),h=y1-y0,l=200-a,c=mix('#C99A6C',lt('#C99A6C',.3),R()*.4);
      /* tread catches the light, riser is in shade */
      x.fillStyle=lin(x,0,y0,0,y1,[0,lt(c,.24)],[.5,lt(c,.08)],[.53,dk(c,.13)],[1,dk(c,.03)]);x.fillRect(l,y0,a*2,h);
      const q=a-4.6;x.fillStyle=lin(x,0,y0,0,y1,[0,lt(RED,.16)],[.48,lt(RED,.03)],[.53,dk(RED,.2)],[1,dk(RED,.05)]);x.fillRect(200-q,y0,q*2,h);
      for(const s of[-1,1]){x.fillStyle=al(GOLD,.85);x.fillRect(200+s*(q-1.6)-.45,y0,.9,h)}
      x.fillStyle=lin(x,200-q,0,200+q,0,[0,'#A87632'],[.3,'#F3D48E'],[1,'#A87632']);x.fillRect(200-q-1,y0+h*.52,q*2+2,.6);x.fillStyle='rgba(255,246,220,.35)';x.fillRect(l,y0,a*2,.5)}
    /* skirting and rail on both sides */
    for(const s of[-1,1]){const a0=200+s*hw(0),a1=200+s*hw(n);path(x,`M${a0} ${land}L${a1} ${top}h${s*3}L${a0+s*2} ${land}z`,lin(x,0,top,0,land,[0,'#DAB48E'],[1,'#F3E0C6']),al('#7E4B3A',.5),.4);
      path(x,`M${a0+s*.4} ${land-26}L${a1+s*2.4} ${top}`,null,'#A8744E',1.7);path(x,`M${a0+s*.2} ${land-26.5}L${a1+s*2.2} ${top}`,null,'rgba(255,226,180,.65)',.5)}
    x.fillStyle=lin(x,0,top,0,top+30,[0,'rgba(58,18,56,.42)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,top,W,30);
    K.carpet(x,187,land,26,end-land,{kind:'runner',col:RED,col2:GOLD,rnd:R0('run'+top)});
    x.fillStyle=lin(x,0,land,0,land+7,[0,'rgba(58,18,56,.34)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,land,W,7);
    for(const s of[-1,1]){const px=200+s*16.2;contact(x,px,land+3.4,3.6,1.6,.4);shape(x,rd(px-1.7,land-29,3.4,32,.8),px-1.7,land-29,3.4,32,{col:'#A06A47',side:true,lw:.5});el(x,px,land-31,2.2,2.2,rad(x,px-.7,land-31.8,3,[0,'#FFF3C8'],[.5,GOLD],[1,'#9A6A2C']),'#8A5A2A',.5)}
    grain(x,X,top,W,end-top,.4)}
  /* lanterns: behind people, or they would swing through their faces */
  for(const y of[56,226,396]){x.save();x.translate(1,2.4);soft(x,`M200 ${y+16}v12`,'#3a1238',7,.3);x.restore();path(x,`M200 ${y}v14`,null,'#8A6A3A',.9);K.lamp(x,194.4,y+13,11.2,17,{kind:'lantern',shadow:false,col2:GOLD})}
  x.fillStyle=lin(x,182,0,218,0,[0,'rgba(58,18,56,.2)'],[.2,'rgba(58,18,56,0)'],[.8,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.2)']);x.fillRect(182,56,36,506)}

/* ================= roof and attic ================= */
function tileRoof(x,d,X,Y,w,h,R){const c='#C46C50';inside(x,d,()=>{x.fillStyle=dk(c,.3);x.fillRect(X,Y,w,h);const th=5.4,tw=8;
    for(let j=0;j*th<h+th;j++)for(let i=-1;i*tw<w+tw;i++){const a=X+i*tw+(j%2)*tw/2,b=Y+j*th,k=mix(dk(c,R()*.2),lt(c,.34),R()*.5);
      path(x,`M${a} ${b-1}h${tw}v${th*.72}q0 ${th*.62} ${-tw/2} ${th*.62}t${-tw/2} ${-th*.62}z`,lin(x,0,b-1,0,b+th*1.3,[0,dk(k,.3)],[.4,k],[1,lt(k,.2)]),al(dk(c,.6),.5),.35);
      x.fillStyle='rgba(255,236,200,.3)';x.beginPath();x.ellipse(a+tw*.38,b+th*.72,1.6,.6,0,0,TAU);x.fill()}
    x.fillStyle=lin(x,0,Y,0,Y+h,[0,'rgba(255,236,196,.22)'],[.5,'rgba(255,236,196,0)'],[1,'rgba(58,18,56,.22)']);x.fillRect(X,Y,w,h);grain(x,X,Y,w,h,.6)});path(x,d,null,dk(c,.5),.8)}
function roof(x){const R=R0('roof');
  /* chimneys first, they stand behind the ridge */
  for(const[cx,h,w]of[[326,34,17],[62,26,14]]){K.brick(x,cx-w/2,18-h,w,h+8,{col:'#B9705A',size:[6,3.4],rnd:R0(cx)});rr(x,cx-w/2,18-h,w,h+8,0,null,dk('#B9705A',.5),.7);shape(x,rd(cx-w/2-1.6,15-h,w+3.2,4.4,1),cx-w/2-1.6,15-h,w+3.2,4.4,{col:'#E2CBB2',lw:.6});for(const q of w>15?[-4,4]:[0])K.metal(x,cx+q-2,9-h,4,6.4,{col:'#B4674C',r:.8,lw:.5,dull:true})}
  /* a stork's nest on the small chimney: nobody has asked it to leave */
  path(x,'M52.5 -10q9.5 7 19 0q-1.4 5.4 -4.6 5.4h-9.8q-3.2 0 -4.6 -5.4z','#A9825A','#6E4A33',.6);for(let i=0;i<26;i++){const a=52+R()*20,b=-9.6+R()*4.4;path(x,`M${a} ${b}l${3+R()*4} ${R()*2-1}`,null,R()<.5?'#D9B98A':'#7E5A3C',.5)}
  tileRoof(x,'M-7 53L30 14H142V53z',-7,14,150,39,R);tileRoof(x,'M407 53L370 14H258V53z',257,14,151,39,R);
  for(const[a,b]of[[29,143],[257,371]]){shape(x,rd(a,11.6,b-a,4.4,2),a,11.6,b-a,4.4,{col:'#B85F46',lw:.7});for(let i=a+7;i<b-2;i+=9)path(x,`M${i} 12v3.8`,null,'rgba(74,31,61,.35)',.6)}
  /* gutters */
  for(const[a,b]of[[-9,142],[258,409]])K.metal(x,a,51,b-a,3.6,{col:'#D9C3A4',dir:'v',r:1.6,lw:.5});
  /* the gable of the attic */
  const g='M126 54V9L200 -43L274 9V54z';x.save();x.translate(1.6,2.4);soft(x,'M126 54V9M274 54V9','#3a1238',5,.35);x.restore();
  path(x,g,lin(x,130,-30,270,54,[0,'#FBEFDA'],[.5,'#F2DFC4'],[1,'#DCC2A6']));inside(x,g,()=>{K.boards(x,126,-44,148,54,{flat:'h',n:9,col:'#EED9BC',rnd:R0('gable')});x.fillStyle=lin(x,0,-44,0,10,[0,'rgba(58,18,56,.22)'],[.6,'rgba(58,18,56,0)']);x.fillRect(126,-44,148,54)});
  /* a carved comet: she put it up herself, in advance */
  star(x,196,-13,8,rad(x,193,-17,14,[0,'#FFE9AE'],[.5,GOLD],[1,'#A87632']),'#8A5A2A',.7);for(const[a,b]of[[-4,14],[0,20],[4,15]])path(x,`M205 ${-13+a*.8}q${b*.6} ${a*.3-1} ${b} ${a*.9-3}`,null,GOLD,1.3);
  for(const s of[-1,1]){const d=`M200 -51L${200+s*82} 7.4v7L200 -41.6z`;shape(x,d,s<0?118:200,-51,82,66,{col:TRIM,lw:.7,line:dk(TRIM,.4),dark:.14});path(x,`M200 -45L${200+s*80} 11`,null,al(dk(TRIM,.5),.3),.6)}
  attic(x)}
function attic(x){const X=136,Y=8,w=128,B=44;
  x.fillStyle=dk('#CDA57A',.2);x.fillRect(X-4,6,w+8,48);K.boards(x,X,Y,w,B-Y,{flat:'v',n:15,col:'#D3AE84',rnd:R0('attic')});K.boards(x,X,B,w,9,{col:'#B78355',n:14,vp:60,rnd:R0('atticf')});
  /* sloping beams in the corners */
  for(const s of[-1,1]){const a=s<0?X:X+w;path(x,`M${a} ${Y}h${-s*30}L${a} ${Y+24}z`,lin(x,0,Y,0,Y+24,[0,dk('#B78355',.3)],[1,'#C79566']),dk('#B78355',.5),.6);path(x,`M${a-s*30} ${Y}L${a} ${Y+24}`,null,'#8E5A3C',2.2);path(x,`M${a-s*30.5} ${Y+.4}L${a} ${Y+23}`,null,'rgba(255,226,180,.5)',.5)}
  x.fillStyle=lin(x,0,Y,0,Y+9,[0,'rgba(58,18,56,.4)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y,w,9);
  K.windowFrame(x,215,14,18,18,{kind:'round',col:'#B98255',bars:'cross',rnd:R0('aw')});
  /* her bed, a crate for a table, the lamp */
  contact(x,163,49,24,3.4,.5);shape(x,rd(142,24,4,24,1.4),142,24,4,24,{col:'#A06A47',side:true,lw:.6});rr(x,145,37,34,9,2,lin(x,0,37,0,46,[0,'#fff'],[1,'#E2D3E0']),'#9A7F92',.6);rr(x,147,33.6,11,6,2.6,lin(x,0,33,0,40,[0,'#fff'],[1,'#DDE2EE']),'#9A8AA6',.6);
  K.cloth(x,157,36.4,23,10.6,{pattern:'patch',step:5,flare:.4,lw:.6,line:'#8A5A66',rnd:R0('quilt')});shape(x,rd(178,34,3,14.6,1),178,34,3,14.6,{col:'#A06A47',side:true,lw:.6});
  contact(x,200,49,9,2.4,.5);box(x,192,40,16,9,{col:'#C08E60',dir:'h',lw:.6});path(x,'M193 43h14M193 46h14',null,'rgba(74,31,61,.3)',.5);K.lamp(x,192.5,22,15,18,{kind:'table',shadow:false,col2:'#B9705A'});
  /* the door, and beside it the suitcase, closed */
  shape(x,rd(240,14,15,32,1),240,14,15,32,{col:'#8FA9A6',lw:.6});inset(x,242.4,17,10,11,{col:'#8FA9A6'});inset(x,242.4,30.6,10,12,{col:'#8FA9A6'});dot(x,252,31,1,'#FFE19A');
  contact(x,233,49.4,8,2,.5);path(x,'M230 38.4q0 -2.6 3 -2.6t3 2.6',null,'#6E4A33',1);box(x,226,38,14,11,{col:'#A8694A',r:1.8,lw:.7});for(const q of[229,235.4]){x.fillStyle='#6E4A33';x.fillRect(q,38.4,1.6,10.4)}el(x,237.6,43,1.3,1,'#F0DFC8');
  rr(x,X-1,Y-1,w+2,47,1,null,dk(WOOD,.35),1.2);x.fillStyle=lin(x,0,51,0,56,[0,lt(STUCCO,.4)],[1,dk(STUCCO,.2)]);x.fillRect(122,51.6,156,4.6);x.fillStyle=al(dk(STUCCO,.6),.6);x.fillRect(122,55.8,156,.5)}

/* ================= nursery ================= */
function nursery(x){const w=win('nursery'),R=R0('nur');
  wl(x,'nursery',{col:'#B9D8DD',col2:'#EAF6F0',motif:'flower',rail:19});fl(x,'nursery','boards',{col:'#D3A070'});
  K.windowFrame(x,w.x,w.y,w.w,w.h,{rnd:R0('nw')});K.curtain(x,w.x,w.y,w.w,w.h,{col:'#DB8FA3',rod:'#C98350',tie:GOLD,wide:.24,drop:11,pattern:'dot',rnd:R0('nc')});
  /* a drawing, crooked: the house, the sun, and a very small nanny carrying a very large basket */
  wallShadow(x,13,62,19,16,.22);x.save();x.translate(22,70);x.rotate(-.09);rr(x,-10,-8.4,20,16.8,.6,lin(x,0,-8,0,8,[0,'#FFFDF6'],[1,'#EFE3D2']),'#C9B39A',.5);path(x,'M-7 4v-6l4.4 -4 4.4 4v6z',null,'#D9657F',.8);path(x,'M-4 4v-3h2.6v3',null,'#D9657F',.6);dot(x,6.4,-4.4,1.9,'#F2C14E');for(let i=0;i<6;i++)path(x,`M${6.4+Math.cos(i)*2.6} ${-4.4+Math.sin(i)*2.6}l${Math.cos(i)*1.4} ${Math.sin(i)*1.4}`,null,'#F2C14E',.5);
  dot(x,5,.3,1.1,'#E98AA2');path(x,'M5 1.4v2.8M3.6 2.4h2.8',null,'#8A5A66',.6);path(x,'M6.6 1.2h3v2.8h-3z','#A9CFAE','#5B8A6A',.4);path(x,'M-9 5.4q9 -1.2 18 0',null,'#7FB07E',.8);dot(x,0,-8,1,'#C9577C');x.restore();
  /* bunting, faint */
  {const pts=[[4,62],[46,66.5]],cs=['#E6A3B0','#F0D79A','#A9CFAE','#A9C3DD'];path(x,'M94 59Q116 69 138 58',null,'#A58A7A',.5);for(let i=0;i<6;i++){const t=(i+.6)/6.4,X=94+44*t,Y=(1-t)*(1-t)*59+2*t*(1-t)*69+t*t*58;path(x,`M${X-3.4} ${Y-.2}h6.8l-3.4 7z`,lin(x,0,Y,0,Y+7,[0,lt(cs[i%4],.2)],[1,dk(cs[i%4],.1)]),dk(cs[i%4],.3),.4)}}
  /* toy shelf with small things */
  soft(x,'M97 84.6H140','#3a1238',3,.28);shape(x,rd(95,80,46,3.4,1),95,80,46,3.4,{col:'#D2A06E',lw:.6});for(const q of[100,136])path(x,`M${q} 83.4v3.4q0 2 -2 2`,null,'#9A6847',1.1);
  K.books(x,96.4,70.5,13,9.5,{rnd:R0('nb'),cols:['#D98B9B','#8FB9C4','#E2C27E','#9DBE97']});bear(x,134,80,.62);
  path(x,'M112 77.6h13l-2.6 2.4h-7.8z','#C98B62','#7E4B3A',.5);path(x,'M118.6 77v-9.4l5 7.4z','#FFF6E6','#9A8AA6',.5);path(x,'M117.6 77v-7l-4 6z','#E7A08F','#A65B4A',.5);
  /* the measuring board: Max, Ruby, and once more Max, on tiptoe, by his own account */
  x.save();x.translate(.8,1.6);rr(x,170,78,6,54,1,'rgba(58,18,56,.2)');x.restore();shape(x,rd(170,77,6.4,55,1),170,77,6.4,55,{col:'#EBCB8E',side:true,lw:.6});for(let i=1;i<18;i++)path(x,`M170.8 ${77+i*3}h${i%3?1.6:3}`,null,'rgba(110,60,40,.55)',.45);
  for(const[y,c,h]of[[118,'#E98AA2','#8E5138'],[110,'#6FAE78','#C06A3A'],[88,'#6FAE78','#C06A3A']]){path(x,`M170.4 ${y}h5.6`,null,dk(c,.2),1);el(x,174.2,y-2.6,1.9,1.9,'#F6D6BC',dk(h,.2),.35);path(x,`M172.3 ${y-2.8}a1.9 1.9 0 0 1 3.8 0z`,h)}
  K.carpet(x,42,170,112,42,{kind:'oval',col:'#D48A9C',col2:'#F3DDD2',rnd:R0('nrug')});
  /* nightstand between the beds with the lamp */
  contact(x,67,143,15,4.4,.5);box(x,56.6,120,20.8,22.6,{col:'#C99165',drawers:2,top:3,feet:2.4,lw:.7,rnd:R0('ns')});K.lamp(x,58,95,18,25.4,{kind:'table',shadow:false,col2:'#7FB3B2'});K.books(x,71,116.4,6,3.4,{rnd:R0('nn')});
  /* a paper aeroplane that made it as far as the curtain rail */
  x.save();x.translate(76,57.4);x.rotate(-.25);path(x,'M-7 1.6L7 -2.4L-1 3.4z','#FFFDF6','#9AA6B8',.5);path(x,'M-1 3.4L7 -2.4L-3.4 2.6z','#D9E2EC','#9AA6B8',.4);x.restore();
  /* a mouse door in the skirting, with a doormat */
  path(x,'M165 132v-4.6q0 -3.4 3.2 -3.4t3.2 3.4v4.6z',lin(x,0,124,0,132,[0,'#4A2A38'],[1,'#7A4A48']),'#A58A7A',.6);rr(x,164.6,131.6,7.2,1.6,.5,'#C9875E','#8E5A3C',.35);
  /* slippers waiting under the shelf side of the bed */
}
function bear(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);const q=(a,b,r,s=r)=>el(x,a,b,r,s,rad(x,a-r*.35,b-r*.4,r*1.6,[0,'#E9C294'],[.6,'#C99667'],[1,'#9A6847']),'#7E5138',1);q(-4.4,-1.8,2.8,2.2);q(4.4,-1.8,2.8,2.2);q(0,-6,5.2,5.4);q(-4.2,-17,2.3);q(4.2,-17,2.3);q(0,-13,5.4,5);el(x,0,-11.6,2.5,1.9,'#F6E3C6');for(const s of[-2.1,2.1])dot(x,s,-14,.8,'#4A2A38');el(x,0,-12.4,1,.7,'#4A2A38');path(x,'M-3.6 -8.6l3.6 1.6 3.6 -1.6v3.2l-3.6 -1.6 -3.6 1.6z','#D9657F','#8E3A52',.6);x.restore()}

/* ================= bedroom ================= */
function hat(x,X,Y,k,c,kind){x.save();x.translate(X,Y);x.scale(k,k);const l=dk(c,.42);
  if(kind==='top'){el(x,0,0,7.4,1.9,lin(x,0,-2,0,2,[0,lt(c,.2)],[1,dk(c,.2)]),l,.6);shape(x,'M-4.6 -.4L-5 -9.6q5 -1.6 10 0L4.6 -.4q-4.6 1.4 -9.2 0z',-5,-10,10,10,{col:c,side:true,lw:.6});path(x,'M-4.7 -2.4q4.7 1.5 9.4 0',null,GOLD,1.3)}
  else if(kind==='wide'){el(x,0,0,11,2.7,lin(x,0,-3,0,3,[0,lt(c,.3)],[1,dk(c,.18)]),l,.6);shape(x,'M-5.4 -.6Q-5.6 -7 0 -7T5.4 -.6Q0 1.2 -5.4 -.6z',-5.4,-7,10.8,7.4,{col:c,lw:.6});path(x,'M-5.4 -1.6Q0 .4 5.4 -1.6',null,dk(c,.3),1.5);for(const[a,b,q]of[[4,-3,1.9],[6.4,-1.6,1.5]]){dot(x,a,b,q,'#F0C6CE');dot(x,a,b,q*.4,'#D9657F')}}
  else{shape(x,'M-6 0Q-6.6 -7.4 0 -7.4T6 0Q0 1.8 -6 0z',-6,-7.4,12,8,{col:c,round:true,lw:.6});path(x,'M3 -5.6q5 -7.4 9 -5q-2.4 5.4 -8 6.6z',lt(c,.6),l,.5);path(x,'M4 -5.4q4 -3 7 -4.6',null,l,.35);star(x,2.6,-3.6,2,GOLD,'#8A5A2A',.4)}x.restore()}
const hatbox=(x,X,Y,w,h,c,c2)=>{shape(x,rd(X,Y,w,h,1.6),X,Y,w,h,{col:c,side:true,lw:.6,tex:g=>{g.fillStyle=al(c2,.55);for(let q=2;q<w;q+=4.4)g.fillRect(X+q,Y,1.7,h)}});shape(x,rd(X-.9,Y-.6,w+1.8,3.2,1.2),X-.9,Y-.6,w+1.8,3.2,{col:lt(c,.12),side:true,lw:.6})};
/* Gloria looking at a portrait of Gloria */
function gloria(x,X,Y,w,h){x.fillStyle=lin(x,X,Y,X+w,Y+h,[0,'#5E6E86'],[1,'#3E4E6A']);x.fillRect(X,Y,w,h);
  /* she stands with her back to us; the picture she looks at */
  rr(x,X+w*.55,Y+h*.12,w*.34,h*.56,.4,'#D9B06A','#8A5A2A',.35);x.fillStyle='#7E8FA8';x.fillRect(X+w*.58,Y+h*.17,w*.28,h*.46);el(x,X+w*.72,Y+h*.36,w*.09,h*.13,'#EBC46E');el(x,X+w*.72,Y+h*.39,w*.055,h*.085,'#F6D6BC');path(x,`M${X+w*.62} ${Y+h*.63}q0 ${-h*.13} ${w*.1} ${-h*.13}t${w*.1} ${h*.13}z`,'#C8506A');
  path(x,`M${X+w*.1} ${Y+h}q${w*.01} ${-h*.42} ${w*.2} ${-h*.42}t${w*.2} ${h*.42}z`,'#C8506A','#7E2A44',.35);
  path(x,`M${X+w*.17} ${Y+h*.62}Q${X+w*.08} ${Y+h*.16} ${X+w*.3} ${Y+h*.14}Q${X+w*.52} ${Y+h*.16} ${X+w*.43} ${Y+h*.6}Q${X+w*.38} ${Y+h*.74} ${X+w*.3} ${Y+h*.62}Q${X+w*.22} ${Y+h*.76} ${X+w*.17} ${Y+h*.62}z`,lin(x,X,Y,X+w*.4,Y+h*.7,[0,'#F6DC96'],[1,'#C9923E']),'#8A5A2A',.35);
  path(x,`M${X+w*.42} ${Y+h*.86}Q${X+w*.55} ${Y+h*.8} ${X+w*.56} ${Y+h*.66}`,null,'#F6D6BC',1.2)}
function bedroom(x){const w=win('bedroom'),R=R0('bed');
  wl(x,'bedroom',{col:'#EFC6C2',col2:'#FBE8DC',motif:'damask',rail:15});fl(x,'bedroom','carpet',{col:'#E6D2C9'});
  K.windowFrame(x,w.x,w.y,w.w,w.h,{rnd:R0('bw')});K.curtain(x,w.x,w.y,w.w,w.h,{col:'#A9647F',rod:GOLD,tie:GOLD,wide:.24,drop:24,rnd:R0('bc')});
  /* a pelmet with a fringe */
  shape(x,'M221 56.6h50v4.4q-4.2 5 -8.3 .6q-4.2 5.6 -8.3 .6q-4.2 5.6 -8.3 0q-4.2 5.6 -8.4 0q-4.2 5 -8.3 0q-4.2 3 -8.4 -1z',221,56.6,50,8,{col:'#B87A9A',lw:.6});stitch(x,'M222 60h48',GOLD,.7);
  /* hats, on a shelf, above the mirror: only the everyday ones */
  soft(x,'M265 77.6h26','#3a1238',2.4,.26);shape(x,rd(264,74,28,3,1),264,74,28,3,{col:'#D9B48E',lw:.6});hat(x,270.6,73.6,.68,'#8C7BA8','top');hat(x,284,73.4,.68,'#D9A9A0','wide');
  /* the portrait */
  K.frame(x,311,58,32,24,{pic:gloria,col:GOLD,rnd:R0('gl')});
  /* a lipstick kiss on the wall by the portrait: from Gloria, to Gloria */
  x.save();x.translate(348.4,79);x.rotate(-.2);x.globalAlpha=.75;path(x,'M-2.8 0Q-1.4 -1.9 0 -.9Q1.4 -1.9 2.8 0Q0 -.4 -2.8 0zM-2.8 .3Q0 2.8 2.8 .3Q0 .8 -2.8 .3z','#C8506A');x.restore();
  /* a sconce by the bed */
  K.lamp(x,294.4,69,11.4,20,{kind:'sconce',col:'#F6CDB4',col2:GOLD});
  /* and hat boxes over the wardrobe */
  soft(x,'M356 79.6h38','#3a1238',2.4,.26);shape(x,rd(354,76,41,3,1),354,76,41,3,{col:'#D9B48E',lw:.6});hatbox(x,357,66.6,15,9.6,'#D9A3B4','#F6E6DA');hatbox(x,375,68,14,8.2,'#A9B8D0','#F3EBDD');hatbox(x,359,59,11.4,7.8,'#E2C99A','#FFF6E6');hat(x,382,67.4,.62,'#C98B9B','feather');
  /* round cream rug, a pouf by the window */
  K.carpet(x,254,166,128,42,{kind:'oval',col:'#F2E5D0',col2:'#D3A3A6',rnd:R0('brug')});
  contact(x,246,151.4,15,4,.5);shape(x,'M234 139q0 -4 12 -4t12 4v8q0 4.4 -12 4.4t-12 -4.4z',234,135,24,17,{col:'#B87A9A',lw:.7});for(const q of[-7,0,7])soft(x,`M${246+q} 139.4q${q*.3} 5 ${q*.2} 11`,'#6E3A58',1.4,.4);el(x,246,139,11.6,3.6,lin(x,0,135,0,143,[0,lt('#B87A9A',.4)],[1,'#B87A9A']),dk('#B87A9A',.4),.5);dot(x,246,139,1,GOLD);
  stitch(x,'M234.6 148q11.4 4.4 22.8 0',GOLD,.7)}

/* ================= bath ================= */
function bath(x){const r=room('bath'),w=win('bath'),R=R0('bath');
  wl(x,'bath',{col:'#C2E0D3',col2:'#EFF8EC',motif:'dot',rail:0,step:[11,9]});
  K.tiles(x,r.x,268,r.w,34,{flat:true,size:8.7,col:'#D3E4DC',col2:'#C6DBD6',rnd:R0('bt')});shape(x,rd(r.x-1,265,r.w+2,3.6,1),r.x-1,265,r.w+2,3.6,{col:'#9CC4BE',lw:.5,line:'#6E9E9C'});x.fillStyle='rgba(58,60,80,.18)';x.fillRect(r.x,268.6,r.w,1.4);
  x.fillStyle=lin(x,0,298,0,302,[0,'#fffaf0'],[1,'#cfd8d2']);x.fillRect(r.x,298.4,r.w,3.6);
  fl(x,'bath','tiles',{col:'#E9EBE2',col2:'#CFE0DA',size:17.4,gloss:.35});
  K.windowFrame(x,w.x,w.y,w.w,w.h,{bars:'one',rnd:R0('baw')});
  /* frosted lower half */
  x.fillStyle='rgba(238,248,248,.42)';x.fillRect(w.x,w.y+w.h*.48,w.w,w.h*.52);rr(x,w.x,w.y+w.h*.46,w.w,1.3,0,'#FFF6E6','#C9B39A',.3);
  /* the duck on the sill wears a captain's cap; it knows something */
  duck(x,49,263.8,.72);
  /* shower rail with a curtain pushed aside */
  K.metal(x,5,233,76,1.8,{col:GOLD,dir:'v',r:.9,lw:.4});for(let i=0;i<5;i++)el(x,7.6+i*2.4,234.6,1.2,1.5,null,'#A87632',.5);
  K.cloth(x,5,235,15,50,{col:'#8FBFC0',col2:'#EAF4EA',pattern:'stripe',step:5,folds:3,flare:1.6,hem:'wave',lw:.6,line:'#5E8E94',rnd:R0('sc')});
  /* pipes over the machines, a shelf with towels and jars */
  for(const q of[95,143]){K.metal(x,q,266,2.2,20,{col:'#C9B79A',r:.6,lw:.4});K.metal(x,q-1,272,4.2,2.2,{col:GOLD,r:.6,lw:.4})}
  soft(x,'M89 267h58','#3a1238',3,.26);shape(x,rd(87,262,62,3.4,1),87,262,62,3.4,{col:'#E0C39E',lw:.6});
  for(const[i,c]of['#D9A3B4','#F3E3CE','#8FB9C4','#E7C98F'].entries()){rr(x,92+i*.3,258.4-i*3.5,17-i*.6,3.6,1.7,lin(x,0,258-i*3.5,0,262-i*3.5,[0,lt(c,.35)],[1,dk(c,.12)]),dk(c,.35),.45)}
  K.glass(x,126,250,7,12,{liquid:'#E7A0B0',level:.7,lid:GOLD});K.glass(x,135,252.6,6.4,9.4,{liquid:'#A9CFAE',level:.8,lid:GOLD});shape(x,rd(142.6,248,5,14,.6),142.6,248,5,14,{col:'#8C7BA8',lw:.5});star(x,145.1,254,1.8,'#F6E3B4');
  /* round mirror, globe lamp, basin on a leg, two toothbrushes that do not speak to each other */
  x.save();x.translate(1.2,2);soft(x,'M155.4 271a8.6 9.2 0 1 0 17.2 0a8.6 9.2 0 1 0 -17.2 0z','#3a1238',2.6,.2);x.restore();K.lamp(x,158,242,10,13,{kind:'sconce',col:'#FFF0CC',col2:GOLD});
  el(x,164,271,8.6,9.2,lin(x,156,262,172,280,[0,'#F4FBFA'],[.45,'#BFD9DC'],[1,'#8FB3BC']),GOLD,1.6);path(x,'M159 277L166 264M163.6 278.6L169 268',null,'rgba(255,255,255,.65)',1.3);el(x,164,271,9.6,10.2,null,dk(GOLD,.45),.4);
  contact(x,164,313,9,2.8,.45);shape(x,'M161.4 296h5.2l1.4 16.4h-8z',160,296,8,17,{col:'#EEF0EE',side:true,lw:.6,line:'#9AAAB0'});shape(x,'M153.6 289.6h21q-.6 8.4 -10.5 8.4t-10.5 -8.4z',153.6,289,21,9.4,{col:'#F4F5F1',lw:.6,line:'#9AAAB0'});rr(x,152.6,287.6,23,2.8,1.2,lin(x,0,287,0,290.6,[0,'#fff'],[1,'#D9E0DE']),'#9AAAB0',.5);path(x,'M164 287.6v-4.4q0 -2 2.6 -2',null,'#A8B4BC',1.3);
  K.glass(x,155.6,282.4,4,5.4,{});path(x,'M157 284l-1.2 -4M158.6 284l1.4 -3.8',null,'#D9657F',.7);
  /* somebody has drawn on the mirror */
  path(x,'M161.4 270.4q0 -2 1.6 -1.6l1 1 1 -1q1.8 -.4 1.6 1.6q-.6 2 -2.6 3.4q-2 -1.4 -2.6 -3.4z',null,'#D9657F',.8);
  /* bath mat */
  K.carpet(x,29,336,62,21,{kind:'oval',col:'#7FB0B4',col2:'#DCEBE4',rnd:R0('mat')});
}
function duck(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);shape(x,'M-7 -4Q-8 0 -2 0H4Q8 -1 7 -6Q4 -4 1 -5Q-3 -8 -7 -4z',-8,-8,16,8,{col:'#E9C254',lw:.7});el(x,-3.4,-9,3.8,3.6,rad(x,-4.6,-10.4,6,[0,'#FCE9A6'],[.6,'#E9C254'],[1,'#B98A34']),'#9A6A2C',.7);path(x,'M-7 -9.2q-3 -.4 -3.2 1q1.6 1.2 3.6 .6z','#E08A4A','#9A5A2C',.5);dot(x,-4.4,-9.8,.7,'#4A2A38');path(x,'M-7 -11.6q3.4 -1.6 7 -.2l-.4 -2q-3 -1.6 -6 0z','#F6F2EA','#5E6E86',.5);path(x,'M-7.4 -11.4q3.6 -1.4 7.4 0',null,'#4E5E7E',1);x.restore()}

/* ================= living room ================= */
function living(x){const w=win('living'),R=R0('liv');
  wl(x,'living',{col:'#EFD59C',col2:'#FBEECB',motif:'stripe',rail:17,step:[9]});fl(x,'living','boards',{col:'#C28C5C'});
  K.windowFrame(x,w.x,w.y,w.w,w.h,{bars:'grid',rnd:R0('lw')});K.curtain(x,w.x,w.y,w.w,w.h,{col:'#6E9C97',rod:GOLD,tie:GOLD,wide:.24,drop:18,rnd:R0('lc')});
  K.carpet(x,250,336,126,46,{kind:'rug',col:'#A3615C',col2:'#EACFA4',rnd:R0('lrug')});
  /* where the sun lies longest the carpet keeps the shape of a cat, and some of the cat */
  x.save();x.globalAlpha=.2;x.fillStyle='#F3DDBE';x.beginPath();x.ellipse(289,348,11.5,6,0,0,TAU);x.ellipse(280.5,345.6,4.6,3.6,0,0,TAU);x.fill();path(x,'M276.6 344l.4 -4.4 3 2.2zM281 342.4l2.6 -3.4 .8 4z','#F3DDBE');x.restore();path(x,'M284 353q9 2.4 14 -2.6',null,'rgba(243,221,190,.28)',1.6);for(let i=0;i<7;i++){const a=280+R()*17,b=344+R()*8;path(x,`M${a} ${b}q1 -.9 2 -.4`,null,'rgba(214,218,230,.4)',.35)}
  /* under the perch: seeds, and a feather lost in argument */
  for(let i=0;i<12;i++)dot(x,232+R()*20,323+R()*7,.55,R()<.5?'#E9C27E':'#7E5138');x.save();x.translate(254,327);x.rotate(-.3);K.leaf(x,-5,0,11,3.4,{col:'#6FAE78',lw:.4});x.restore();
  /* floor lamp behind the sofa's arm */
  K.lamp(x,253.4,263,21,54,{kind:'floor',col:'#F3D59A',col2:'#A8804A'});
  sofa(x,267,318,52);fireplace(x,338,318);
  /* the family photograph: four faces and somebody's elbow */
  K.frame(x,323,233,30,23,{col:GOLD,rnd:R0('fam'),pic:(x,X,Y,w,h)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,'#C9D3C4'],[1,'#E9D9B8']);x.fillRect(X,Y,w,h);
    for(const[q,y,r,sk,hr,c]of[[.2,.34,.15,'#F0CDB0','#6A4A3A','#D99A56'],[.45,.4,.14,'#F6D6BC','#E9C46C','#C8506A'],[.34,.7,.12,'#F6D6BC','#C06A3A','#5E9E6A'],[.62,.68,.115,'#F6D6BC','#7E5138','#8C6BA8']]){path(x,`M${X+w*(q-r*.9)} ${Y+h}V${Y+h*(y+.18)}q${w*r*.9} ${-h*.12} ${w*r*1.8} 0V${Y+h}z`,c,dk(c,.4),.3);el(x,X+w*q,Y+h*y-.3,w*r*.62,w*r*.66,hr);el(x,X+w*q,Y+h*y+.4,w*r*.46,w*r*.5,sk);dot(x,X+w*(q-.02),Y+h*y+.4,.3,'#4A2A38');dot(x,X+w*(q+.025),Y+h*y+.4,.3,'#4A2A38')}
    path(x,`M${X+w+1} ${Y+h*.5}L${X+w*.84} ${Y+h*.7}L${X+w+1} ${Y+h*.94}`,null,'#8A5A2A',4.2);path(x,`M${X+w+1} ${Y+h*.5}L${X+w*.84} ${Y+h*.7}L${X+w+1} ${Y+h*.94}`,null,'#EFBE4A',3.4)}});
  /* the Baron, oil on canvas, with his order of merit */
  K.frame(x,363,229.6,22,27,{oval:true,col:'#C9963E',rnd:R0('bar'),pic:(x,X,Y,w,h)=>{x.fillStyle=rad(x,X+w*.4,Y+h*.3,h,[0,'#8E5A5E'],[1,'#4E2E44']);x.fillRect(X,Y,w,h);const cx=X+w/2,cy=Y+h*.44,G='#9A9FB0';path(x,`M${cx-w*.34} ${Y+h}q0 ${-h*.4} ${w*.34} ${-h*.4}t${w*.34} ${h*.4}z`,G,dk(G,.4),.4);path(x,`M${cx-w*.12} ${Y+h*.64}h${w*.24}l${-w*.12} ${h*.24}z`,'#F6F2EA');
    path(x,`M${cx-w*.33} ${cy+h*.02}L${cx-w*.3} ${cy-h*.24}Q${cx-w*.2} ${cy-h*.23} ${cx-w*.12} ${cy-h*.16}Q${cx} ${cy-h*.19} ${cx+w*.12} ${cy-h*.16}Q${cx+w*.2} ${cy-h*.23} ${cx+w*.3} ${cy-h*.24}L${cx+w*.33} ${cy+h*.02}Q${cx+w*.4} ${cy+h*.1} ${cx+w*.24} ${cy+h*.16}Q${cx} ${cy+h*.24} ${cx-w*.24} ${cy+h*.16}Q${cx-w*.4} ${cy+h*.1} ${cx-w*.33} ${cy+h*.02}z`,rad(x,cx-w*.1,cy-h*.1,h*.36,[0,lt(G,.35)],[.6,G],[1,dk(G,.2)]),dk(G,.45),.45);
    for(const s of[-1,1]){path(x,`M${cx+s*w*.27} ${cy-h*.19}l${-s*w*.09} ${h*.04}l${s*w*.07} ${h*.05}z`,'#D9A9AE');el(x,cx+s*w*.14,cy,w*.075,h*.038,'#F2BE52',dk(G,.55),.3);el(x,cx+s*w*.14,cy,.35,h*.034,'#4A2A38');path(x,`M${cx+s*w*.04} ${cy-h*.035}L${cx+s*w*.24} ${cy-h*.045}`,null,dk(G,.5),.75);el(x,cx+s*w*.05,cy+h*.09,w*.075,h*.045,'#F6F2EA');for(const q of[0,.03])path(x,`M${cx+s*w*.14} ${cy+h*(.085+q)}l${s*w*.24} ${h*(q-.01)}`,null,'rgba(255,255,255,.7)',.3)}path(x,`M${cx-w*.04} ${cy+h*.05}h${w*.08}l${-w*.04} ${h*.03}z`,'#D98A94');path(x,`M${cx-w*.07} ${cy+h*.125}q${w*.07} ${-h*.025} ${w*.14} 0`,null,'#5E4A58',.45);
    path(x,`M${cx-w*.3} ${Y+h*.7}L${cx+w*.2} ${Y+h}`,null,'#B8475C',1.6);star(x,cx+w*.08,Y+h*.87,1.5,'#FFE19A')}});
  /* ivy in a pot on the top of the curtain rail side is in the front picture */}
function sofa(x,X,B,w){const c='#B9776A',H=31;contact(x,X+w/2,B+1,w*.62,6,.5);
  for(const q of[X+4,X+w-6])shape(x,rd(q,B-4,2.4,4.6,.6),q,B-4,2.4,4.6,{col:'#8E5A3C',lw:.5});
  shape(x,`M${X+3} ${B-8}V${B-H+7}Q${X+4} ${B-H} ${X+12} ${B-H+.6}Q${X+w/2} ${B-H-2.8} ${X+w-12} ${B-H+.6}Q${X+w-4} ${B-H} ${X+w-3} ${B-H+7}V${B-8}z`,X+3,B-H-1,w-6,H-7,{col:c,lw:.7});
  for(let i=1;i<5;i++)for(let j=0;j<2;j++){const a=X+w*i/5+(j?-w*.1:0),b=B-H+6+j*6.4;if(a<X+6)continue;soft(x,`M${a} ${b}l-4 5.4M${a} ${b}l4 5.4`,dk(c,.5),1.1,.4);dot(x,a,b,.8,dk(c,.35));dot(x,a-.2,b-.3,.35,lt(c,.6))}
  for(const q of[0,1])shape(x,rd(X+6+q*(w/2-6),B-14,w/2-6.4,7,2.4),X+6+q*(w/2-6),B-14,w/2-6,7,{col:lt(c,.12),lw:.6});
  shape(x,rd(X+4,B-8,w-8,5.4,1.4),X+4,B-8,w-8,5.4,{col:dk(c,.06),lw:.6});
  for(const s of[0,1]){const a=s?X+w-9:X;shape(x,`M${a} ${B-3}V${B-15}q0 -5 4.5 -5t4.5 5V${B-3}z`,a,B-20,9,17,{col:c,lw:.7});path(x,`M${a+4.5} ${B-15.4}m-2.2 0a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0`,null,dk(c,.35),.6)}
  /* cushions: two proper ones and one that has been slept on by a cat */
  x.save();x.translate(X+13.6,B-18.6);x.rotate(-.16);shape(x,rd(-5,-5,10,10,2.2),-5,-5,10,10,{col:'#D9B06A',lw:.6});star(x,0,.2,2.6,'#F6E3B4');x.restore();
  x.save();x.translate(X+w-13.4,B-18.2);x.rotate(.2);shape(x,rd(-5,-4.6,10,9.6,2.2),-5,-5,10,10,{col:'#7FA6A2',lw:.6});for(const q of[-2.4,0,2.4])path(x,`M${q} -4v8`,null,'rgba(255,246,230,.5)',.7);x.restore()}
function fireplace(x,cx,B){const w=43,X=cx-w/2;contact(x,cx,B+1.4,28,5,.5);
  /* chimney breast */
  x.fillStyle=lin(x,X+1,0,X+w-1,0,[0,'rgba(255,250,232,.32)'],[.12,'rgba(255,250,232,.12)'],[.9,'rgba(58,18,56,.02)'],[1,'rgba(58,18,56,.18)']);x.fillRect(X+1,226,w-2,44);
  K.brick(x,X+4,272,w-8,B-272,{col:'#B4705E',size:[8.6,4.2],rnd:R0('fp')});
  for(const s of[0,1]){const a=s?X+w-7.4:X;shape(x,rd(a,273,7.4,B-272,.8),a,273,7.4,B-272,{col:'#E9DCC8',side:true,lw:.6});inset(x,a+1.6,278,4.2,B-286,{col:'#E9DCC8',r:.8});shape(x,rd(a-1,B-5,9.4,6,.8),a-1,B-5,9.4,6,{col:'#E2D2BC',lw:.6})}
  shape(x,rd(X+1,271,w-2,6.4,.8),X+1,271,w-2,6.4,{col:'#E9DCC8',lw:.6});for(let i=0;i<7;i++)path(x,`M${X+9+i*4.2} 272.6v3.4`,null,'rgba(120,80,70,.3)',.6);
  shape(x,rd(X-3.4,267,w+6.8,4.6,1.2),X-3.4,267,w+6.8,4.6,{col:'#F3E8D6',lw:.7});soft(x,`M${X} 272.6h${w}`,'#3a1238',1.8,.35);
  /* the mouth */
  const d=`M${cx-10.4} ${B-1}V${B-20}q0 -8.4 10.4 -8.4t10.4 8.4V${B-1}z`;path(x,d,lin(x,0,B-28,0,B,[0,'#2E1A2A'],[.6,'#4A2630'],[1,'#7A3E34']),'#6A3A38',1);inside(x,d,()=>{for(let i=0;i<4;i++)path(x,`M${cx-11} ${B-22+i*5}h22`,null,'rgba(255,200,150,.07)',.5);x.fillStyle=rad(x,cx,B-4,13,[0,'rgba(255,150,70,.65)'],[1,'rgba(255,150,70,0)']);x.fillRect(cx-13,B-18,26,18)});
  for(const[a,b,q]of[[-6,-3,.12],[1,-3.4,-.1],[-3,-6,.05]]){x.save();x.translate(cx+a,B+b);x.rotate(q);shape(x,rd(-1,-1.7,11,3.4,1.6),-1,-1.7,11,3.4,{col:'#7E4B3A',lw:.5});el(x,-.4,0,1.2,1.6,'#D9A877','#7E4B3A',.4);x.restore()}
  x.fillStyle='#8E7A78';x.fillRect(cx-13,B-.6,26,2.2);x.fillStyle='rgba(255,246,230,.5)';x.fillRect(cx-13,B-.6,26,.5);
  /* on the mantel: a clock that is always ten past ten, candles, a ship */
  contact(x,cx,267,7,1.2,.4);shape(x,`M${cx-6} 267v-6q0 -6 6 -6t6 6v6z`,cx-6,255,12,12,{col:'#9A6847',side:true,lw:.6});
  for(const s of[-1,1]){const a=cx+s*16;K.metal(x,a-2.6,265,5.2,2,{col:GOLD,r:.8,lw:.4});K.metal(x,a-.6,262,1.2,3.4,{col:GOLD,r:.2,line:0});rr(x,a-1.1,254.6,2.2,7.6,.5,lin(x,a-1,0,a+1,0,[0,'#FFFDF4'],[1,'#E6D3BE']),'#B8A08E',.4);path(x,`M${a} 254.6v-1.4`,null,'#4A2A38',.4)}}

/* ================= kitchen ================= */
function pan(x,X,Y,r){path(x,`M${X} ${Y}v${r*.9}`,null,'#8E5A3C',1);el(x,X,Y,.9,.9,null,'#6E4A33',.5);const cy=Y+r*1.8;x.save();x.translate(.9,1.4);el(x,X,cy,r,r,'rgba(58,18,56,.2)');x.restore();el(x,X,cy,r,r,rad(x,X-r*.35,cy-r*.4,r*1.7,[0,'#F6C9A0'],[.4,'#CE8458'],[1,'#8E4A2C']),'#7A3E28',.6);el(x,X,cy,r*.72,r*.72,null,'rgba(110,50,30,.4)',.5);path(x,`M${X-r*.6} ${cy-r*.2}q${r*.2} ${-r*.5} ${r*.7} ${-r*.5}`,null,'rgba(255,246,225,.8)',.9)}
function kitchen(x){const r=room('kitchen'),w=win('kitchen'),R=R0('kit');
  wl(x,'kitchen',{col:'#F1C6A2',col2:'#FCE8CE',motif:'dot',rail:0,step:[12,10]});
  K.tiles(x,r.x,436,r.w,36,{flat:true,size:7.2,col:'#F6EAD6',col2:'#EDD8BE',rnd:R0('ks')});x.fillStyle='rgba(120,70,60,.3)';x.fillRect(r.x,435.6,r.w,.6);
  x.fillStyle=lin(x,0,468,0,472,[0,'#fffaf0'],[1,'#dccabd']);x.fillRect(r.x,468,r.w,4);
  fl(x,'kitchen','tiles',{col:'#F1DFC9',col2:'#E0B99A',size:17.4,gloss:.35});
  K.windowFrame(x,w.x,w.y,w.w,w.h,{rnd:R0('kw')});
  /* a short checked valance */
  K.cloth(x,w.x-4,w.y-5,w.w+8,9,{col:'#C9705E',pattern:'check',step:3.4,hem:'lace',flare:.4,folds:7,lw:.6,line:'#8E3A3A',rnd:R0('kv')});K.metal(x,w.x-8,w.y-6.6,w.w+16,2,{col:'#C98350',dir:'v',r:1,lw:.5});
  /* hood over the stove, and what hangs on its lip */
  K.metal(x,48,396,12,12,{copper:true,r:0,lw:.5});K.metal(x,37,406,34,15,{copper:true,d:'M47 406h14l10 11v4H37V417z',lw:.7});K.metal(x,36,417.8,36,3.8,{copper:true,r:1.2,dir:'v',lw:.6});
  for(const[a,c]of[[39,'#A8B4BC'],[43.4,'#C98350'],[69,'#A8B4BC']]){path(x,`M${a} 421.4v5.4`,null,dk(c,.25),.8);el(x,a,428,1.5,1.9,lin(x,a-1,0,a+1,0,[0,lt(c,.5)],[1,dk(c,.2)]),dk(c,.45),.35)}
  /* copper pans on a rail */
  K.metal(x,137,401,40,1.7,{col:GOLD,dir:'v',r:.8,lw:.4});pan(x,142,402,5.2);pan(x,174.4,402,3.4);
  /* herbs, onions and garlic from the beam over the fridge */
  for(const[a,c,l]of[[9,'#7E9E6A',11],[15,'#9AAE72',9]]){path(x,`M${a} 396v3`,null,'#8A6A4A',.6);for(let i=0;i<9;i++)K.leaf(x,a,399,l*(.6+R()*.4),2.6,{rot:1.57+(i-4)*.13,col:c,lw:.3})}
  path(x,'M27 396v3',null,'#C9A878',.8);for(let i=0;i<6;i++){const a=27+(i%2?1.9:-1.9),b=401+i*2.5;el(x,a,b,2.3,2.1,rad(x,a-.7,b-.8,3,[0,'#F6D9A6'],[.6,'#D9A05E'],[1,'#A8693A']),'#8E5A2C',.4)}
  /* the counter between the machines; tea towel, folded by someone who folds */
  contact(x,122,486,54,4,.4);const c='#8FBFB4';shape(x,rd(74,456,100,28.4,1),74,456,100,28.4,{col:c,lw:.7});x.fillStyle='rgba(58,18,56,.35)';x.fillRect(75,480.6,98,3.8);
  shape(x,rd(73,453.6,102.6,4.2,1.2),73,453.6,102.6,4.2,{col:'#D9A066',lw:.7,tex:g=>K.fibres(g,73,453,103,5,R0('ct'),'h',.13)});soft(x,'M75 458.8h98','#3a1238',1.8,.4);
  /* the small pots on the sill */
  K.plant(x,w.x+17,w.y+w.h-8.4,9,11,{kind:'fern',rnd:R0('h1'),pot:'#D9896A'});
  K.carpet(x,80,493,56,10,{kind:'rug',col:'#C98A72',col2:'#F0DCC0',rnd:R0('krug')})}

/* ================= dining room ================= */
function dining(x){const w=win('dining'),R=R0('din');
  wl(x,'dining',{col:'#B4C5DD',col2:'#D3DEEC',motif:'damask',rail:20,step:[17,14]});fl(x,'dining','boards',{col:'#AE7650'});
  K.carpet(x,240,496,124,54,{kind:'rug',col:'#5F7295',col2:'#DCCFB0',rnd:R0('drug')});
  K.windowFrame(x,w.x,w.y,w.w,w.h,{bars:'grid',rnd:R0('dw')});K.curtain(x,w.x,w.y,w.w,w.h,{col:'#E2D3BC',rod:GOLD,tie:'#5F7295',wide:.2,drop:14,rnd:R0('dc')});
  /* two film posters: "He Went for Bread" and "The Lighthouse Cries", judging by the pictures */
  K.frame(x,276,424,15.5,22,{col:'#7E5A66',mount:0,rnd:R0('p1'),pic:(x,X,Y,w,h)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,'#D98A5E'],[1,'#F2CF9A']);x.fillRect(X,Y,w,h);dot(x,X+w*.5,Y+h*.42,w*.32,'#F9E6B8');path(x,`M${X+w*.42} ${Y+h*.86}V${Y+h*.42}h${w*.2}v${h*.44}z`,'#4E3A56');dot(x,X+w*.52,Y+h*.35,w*.1,'#4E3A56');path(x,`M${X+w*.34} ${Y+h*.3}h${w*.36}`,null,'#4E3A56',1);path(x,`M${X+w*.62} ${Y+h*.48}l${w*.2} ${h*.2}`,null,'#A8693A',2);x.fillStyle='#4E3A56';x.fillRect(X+w*.12,Y+h*.9,w*.76,.8)}});
  K.frame(x,314,423,15.5,22,{col:'#7E5A66',mount:0,rnd:R0('p2'),tilt:.03,pic:(x,X,Y,w,h)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,'#4E5E86'],[1,'#8FA9BC']);x.fillRect(X,Y,w,h);path(x,`M${X+w*.4} ${Y+h*.8}l${w*.05} ${-h*.5}h${w*.14}l${w*.05} ${h*.5}z`,'#F3EBDD');x.fillStyle='#C8506A';x.fillRect(X+w*.42,Y+h*.46,w*.2,h*.08);x.fillRect(X+w*.41,Y+h*.64,w*.22,h*.08);path(x,`M${X+w*.45} ${Y+h*.3}L${X} ${Y+h*.16}v${h*.2}z`,'rgba(255,240,180,.6)');for(const q of[.3,.7])path(x,`M${X+w*q} ${Y+h*.5}q-1.4 2.4 0 2.8q1.4 -.4 0 -2.8z`,'#BFE0EC');x.fillStyle='#F3EBDD';x.fillRect(X+w*.12,Y+h*.9,w*.76,.8)}});
  /* the awards shelf. The empty stand in the middle is polished every day */
  soft(x,'M337 431.6h52','#3a1238',3,.28);shape(x,rd(335,427,55,3.4,1),335,427,55,3.4,{col:'#A8744E',lw:.6});for(const q of[340,385])path(x,`M${q} 430.4q0 4 -3 5`,null,'#7E5138',1.1);
  trophy(x,342,427,.8,GOLD);trophy(x,383,427,.72,'#B9C4CC');mask(x,352.4,427,.8);mask(x,373.4,427,.7);
  x.fillStyle=rad(x,362.5,417,13,[0,'rgba(255,246,205,.75)'],[1,'rgba(255,246,205,0)']);x.fillRect(349,404,27,25);shape(x,rd(357.4,423,10,4,.8),357.4,423,10,4,{col:'#8E4A5A',lw:.6});K.glass(x,358,409.6,9,13.6,{r:[4.4,4.4,.6,.6]});
  /* mice live here too, under the sideboard; their door has a wreath */
}
const trophy=(x,X,B,k,c)=>{x.save();x.translate(X,B);x.scale(k,k);shape(x,rd(-4,-3,8,3,.6),-4,-3,8,3,{col:'#7E5138',lw:.6});K.metal(x,-1,-7,2,4.4,{col:c,r:.4,lw:.5});K.metal(x,-5,-16,10,10,{col:c,d:'M-5 -16h10q0 9 -5 9.6q-5 -.6 -5 -9.6z',lw:.6});for(const s of[-1,1])path(x,`M${s*4.8} -14.6q${s*3.6} 0 ${s*2.6} 3t${-s*3.6} 2.6`,null,dk(c,.25),1);x.restore()};
const mask=(x,X,B,k)=>{x.save();x.translate(X,B);x.scale(k,k);shape(x,rd(-3.4,-2.6,6.8,2.6,.5),-3.4,-2.6,6.8,2.6,{col:'#7E5138',lw:.6});path(x,'M0 -2.6v-3',null,'#A87632',1.2);shape(x,'M-5 -14.6q5 -2 10 0q.6 9 -5 10q-5.6 -1 -5 -10z',-5,-15,10,10.6,{col:'#E9D6B4',round:true,lw:.6});path(x,'M-3 -11.4q1.2 -1 2.2 0M.8 -11.4q1.2 -1 2.2 0M-2.6 -8.6q2.6 2.8 5.2 0',null,'#7E5138',.7);x.restore()};

/* ================= garden ================= */
/* two halves, the path hides the seam */
const lawn=(X,w)=>x=>K.grass(x,X,564,w,82,{col:'#93BC74',flowers:'#DCE6BE',rnd:R0('lawn'+X)});
function garden(x){const R=R0('gar');
  /* foundation stones and a bed of tulips along the house */
  K.brick(x,-3,562,406,8,{col:'#B9A79A',col2:'#D9CBBB',size:[13,4],rnd:R0('fnd')});x.fillStyle=lin(x,0,570,0,577,[0,'rgba(58,18,56,.34)'],[1,'rgba(58,18,56,0)']);x.fillRect(-40,570,480,7);
  for(let i=0;i<44;i++){const a=4+R()*392;if(a>172&&a<256)continue;const h=5+R()*4.4,b=573+R()*3,c=['#D98A9B','#E9C27E','#C9A3C4','#E7B4A0'][R()*4|0];path(x,`M${a} ${b}q.4 ${-h*.5} 0 ${-h}`,null,'#6F9A5C',.7);K.leaf(x,a,b,h*.8,2,{rot:-1.2,col:'#7FA96A',lw:.3});path(x,`M${a-1.7} ${b-h-2.4}l.8 1 .9 -1.4 .9 1.4 .8 -1q.6 4 -1.7 4t-1.7 -4z`,c,dk(c,.35),.35)}
  /* steps and path */
  for(let i=0;i<3;i++){const y=562+i*4,q=20+i*3;x.fillStyle='rgba(58,18,56,.2)';x.fillRect(200-q-1,y+3.6,q*2+2,1.6);shape(x,rd(200-q,y,q*2,4.4,.8),200-q,y,q*2,4.4,{col:'#D9C9B4',lw:.6})}
  const d='M178 574C176 600 168 620 160 646H240C232 620 224 600 222 574z';x.save();x.translate(0,1);path(x,d,'rgba(58,18,56,.18)');x.restore();path(x,d,lin(x,0,574,0,646,[0,'#CDB79E'],[1,'#E0CDB4']),'#A8917C',.8);
  inside(x,d,()=>{for(let j=0;j<11;j++)for(let i=-6;i<7;i++){const s=1+j*.07,a=200+(i+(j%2)*.5)*8.6*s,b=577+j*6.4,k=mix('#C4AC94','#EADBC6',R());rr(x,a-3.9*s,b-2.4,7.8*s,5.2,2.3,lin(x,0,b-2.4,0,b+3,[0,lt(k,.3)],[1,dk(k,.12)]),al('#7E6458',.45),.4)}});
  /* hose on its reel */
  contact(x,243,573,9,2.4,.4);el(x,243,566,7,6.4,null,'#4E8A74',2.4);el(x,243,566,4.4,4,null,'#6FAE92',2);el(x,243,566,1.8,1.6,'#B9705A','#6E3A33',.5);path(x,'M249 569q8 5 12 1',null,'#5E9E82',2);K.metal(x,260,568.4,5,2.2,{col:GOLD,r:.8,lw:.4})}
function street(x){const R=R0('street');
  /* picket fence, gate, street */
  x.fillStyle=lin(x,0,644,0,745,[0,'#C9B8A4'],[1,'#A898A0']);x.fillRect(-40,644,480,104);K.tiles(x,-40,650,480,97,{col:'#CDBDAA',col2:'#C2B09E',size:20,vp:240,gloss:0,rnd:R0('st')});x.fillStyle='rgba(58,18,56,.2)';x.fillRect(-40,645,480,5);
  const pk=(a,h,b)=>shape(x,`M${a-2.4} ${b}v${-h+3}l2.4 -3.4 2.4 3.4v${h-3}z`,a-2.4,b-h,4.8,h,{col:'#F3E9DA',side:true,lw:.5});
  for(const[a,b]of[[-40,164],[236,440]]){for(const y of[630,640]){x.fillStyle='#D9CAB8';x.fillRect(a,y,b-a,2.6);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(a,y,b-a,.6)}for(let q=a+4;q<b;q+=8.4)pk(q,22+R()*.8,648)}
  for(const a of[164,236]){contact(x,a,650,9,3,.4);shape(x,rd(a-4,614,8,36,1),a-4,614,8,36,{col:'#E2D2BC',side:true,lw:.7});shape(x,rd(a-5.6,611,11.2,4.4,1),a-5.6,611,11.2,4.4,{col:'#EFE2CE',lw:.6});K.lamp(x,a-4.6,598,9.2,13.6,{kind:'lantern',shadow:false,col2:'#7E6A58'})}
  /* letter box, still full of her admirers */
  shape(x,rd(252,634,3,18,.6),252,634,3,18,{col:'#A06A47',side:true,lw:.5});shape(x,rd(247,626,13,9,3),247,626,13,9,{col:'#B9576A',lw:.6});x.fillStyle='#6E2A40';x.fillRect(249.4,629,8,1.2);path(x,'M250 629l1.6 -5 5 1.2 -.6 4z','#FFF6E6','#B8A08E',.4)}

/* beside the house: seen on short wide phones. Far trees in haze, a neighbour's cottage, nearer trees, flowers */
function crown(x,cx,cy,r,c,R){const n=9;for(const pass of[0,1])for(let i=0;i<n;i++){const t=i/n*TAU+R(),q=pass?.42:.72,a=cx+Math.cos(t)*r*q,b=cy+Math.sin(t)*r*q*.86,z=r*(pass?.42:.4);el(x,a,b,z,z*.92,rad(x,a-z*.3,b-z*.5,z*1.5,[0,lt(c,pass?.42:.12)],[.6,c],[1,dk(c,pass?.1:.2)]))}
  for(let i=0;i<r*1.6;i++){const t=R()*TAU,q=Math.sqrt(R())*r*.95;el(x,cx+Math.cos(t)*q,cy+Math.sin(t)*q*.86-1,1.5,1,al(R()<.6?lt(c,.6):dk(c,.35),.4))}}
const trunk=(x,d,X,Y,w,h,c,R,birch)=>{shape(x,d,X,Y,w,h,{col:c,side:true,lw:.8,tex:g=>{for(let i=0;i<h/7;i++){const b=Y+R()*h,a=X+R()*w;path(g,`M${a} ${b}q${1.5+R()*2} ${birch?.5:-.6} ${3+R()*4} 0`,null,birch?'rgba(74,48,60,.62)':'rgba(48,20,30,.42)',birch?1.1:.8)}
  if(!birch)for(let i=0;i<w*1.2;i++){const a=X+R()*w;path(g,`M${a} ${Y+R()*h*.5}q${R()*3-1.5} ${h*.12} ${R()*2-1} ${h*(.2+R()*.2)}`,null,R()<.5?'rgba(48,20,30,.3)':'rgba(255,220,190,.28)',.7)}}})};
function beside(x,o){const a=o&&o.area;for(const[X,w]of[[-46,46],[400,46]]){if(a&&(X<0?a.x>-5:a.x+a.w<405))continue;const R=R0('beside'+X),L=X<0;x.save();x.beginPath();x.rect(X,30,w,540);x.clip();
    x.fillStyle=lin(x,0,40,0,570,[0,al('#B4D2C2',0)],[.035,'#B4D2C2'],[.12,'#CFE4DA'],[.34,'#DDEBCF'],[.6,'#B9D3A2'],[1,'#8DB77C']);x.fillRect(X,30,w,540);
    for(const[y0,y1,r,c,n]of[[92,190,17,'#BFD8C6',5],[215,320,18,'#A6C9A4',6]])for(let i=0;i<n;i++)crown(x,X+R()*w,y0+(y1-y0)*(i+R()*.5)/n,r*(.8+R()*.4),mix(c,'#DDEBCF',.3-i/n*.3),R);
    if(!L){/* somebody else's quiet life */
      path(x,'M414 300h30v-22l-6 -12h-20l-8 14z','#EBD9C0','#B59A84',.6);path(x,'M408 281l11 -17h28v17z',lin(x,0,264,0,281,[0,'#D0836A'],[1,'#B3644F']),'#8E4A40',.6);rr(x,424,284,7,8,.6,'#F9E2A6','#A8866E',.6);path(x,'M427.5 284v8M424 288h7',null,'#A8866E',.6)}
    for(let i=0;i<5;i++)crown(x,X+R()*w,340+i*28,17+R()*5,mix('#97C08B','#82AE72',i/4),R);
    K.bush(x,X-8,470,w+16,110,{col:'#76A366',line:0,step:8,flowers:'#F3D3DA',rnd:R0('bs'+X)});
    if(!L){/* a birch, and in it Max's kite. It was not him */
      trunk(x,'M419 590C421 470 422 340 425 60h5C430 340 431 470 434 590z',418,60,17,530,'#EFE6DA',R0('birch'),true);
      for(const[A,B,r]of[[430,76,18],[414,96,14],[436,120,15],[416,150,12],[435,176,12]])crown(x,A,B,r,'#A9CC7E',R);path(x,'M424 176q-9 3 -14 14',null,'#D9CBBB',1.6);crown(x,411,196,8,'#B4D489',R);
      x.save();x.translate(414,128);x.rotate(.5);path(x,'M0 -11L7.4 0L0 13L-7.4 0z',lin(x,-7,-11,7,13,[0,'#F6A48E'],[1,'#D9657F']),'#8E3A52',.8);path(x,'M0 -11V13M-7.4 0H7.4',null,'#FFF3D6',.8);x.restore();path(x,'M409 140q-6 10 1 19t-1 18',null,'#8E5A66',.7);for(const[A,B]of[[408.4,150],[411,163]])path(x,`M${A-3} ${B-2}l6 4v-4l-6 4z`,'#F2C777','#9A6A2C',.4);
      for(const[A,B,c]of[[407,574,'#E98AA2'],[412,560,'#F0C0CC'],[438,566,'#C98BB4']])for(let i=0;i<6;i++){const y=B-i*8;K.leaf(x,A,y+3,6,3.4,{rot:i%2?-.5:-2.6,lw:.3});el(x,A+(i%2)*1.6-.8,y-3,3.4-i*.3,3.1-i*.3,rad(x,A-.6,y-4,4,[0,lt(c,.5)],[1,c]),dk(c,.3),.35)}}
    x.fillStyle=L?lin(x,-9,0,0,0,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.26)']):lin(x,400,0,409,0,[0,'rgba(58,18,56,.26)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,56,w,520);x.restore()}}
/* the cherry's trunk, rooted in the lawn behind the fence; Max's ladder, somebody's bird box */
function cherryTrunk(x,o){if(!o||!o.area||o.area.x+o.area.w>405)K.bush(x,406,552,40,32,{col:'#7FAE6A',line:0,step:5,flowers:'#F3D3DA',rnd:R0('foot')});if(o&&o.area&&o.area.x>-9)return;const R=R0('trunk');contact(x,-22,625,22,5,.5);
  trunk(x,'M-46 628Q-36 620 -34 596C-30 520 -33 440 -29 350C-26 270 -30 190 -25 50h7C-15 130 -19 190 -14.5 280C-11 350 -17 430 -12 520Q-9 612 4 627Q-6 629 -14 624Q-18 630 -23 625Q-31 631 -35 625Q-41 630 -46 628z',-46,50,50,580,'#A8705C',R);
  for(const[d,X,Y,r]of[['M-17 346Q-8 338 -5 318',-5,310,9],['M-28 430Q-36 420 -37 404',-37,398,8],['M-17 196Q-9 186 -8 172',-8,166,9],['M-28 262Q-35 252 -36 240',-36,232,8],['M-16 470Q-8 464 -5 452',-6,446,7],['M-24 130Q-34 122 -36 108',-34,104,11]]){path(x,d,null,'#6B423A',3.8);path(x,d,null,'#A8705C',2.2);
    for(const pass of[0,1])for(let i=0;i<r*1.7;i++){const t=R()*TAU,q=Math.sqrt(R())*r;blossom(x,X+Math.cos(t)*q,Y+Math.sin(t)*q*.8+(pass?0:1.6),pass?2.6:3,pass?mix('#F0B4C4','#FFF1F0',R()):mix('#D98AA0','#C97A98',R()))}}
  for(let i=0;i<6;i++){const y=596-i*17;x.save();x.translate(-21.5,y);x.rotate(R()*.2-.1);shape(x,rd(-9,-2,18,4,.8),-9,-2,18,4,{col:'#D3A676',lw:.6});for(const q of[-6,6])dot(x,q,0,.6,'#7E5138');x.restore()}
  for(let i=0;i<9;i++){const a=-38+i*4.6;path(x,`M${a} 630q-1 -4 -2.4 -6M${a} 630q.4 -5 1.4 -7`,null,'#6F9E5A',.9)}
  x.save();x.translate(-20,300);x.scale(1.35,1.35);path(x,'M-7 -7L0 -14L7 -7z','#C9705E','#7E3A3A',.7);shape(x,rd(-5.6,-7.4,11.2,14,1),-5.6,-7.4,11.2,14,{col:'#E9D3A6',lw:.7});dot(x,0,-1.4,2.2,'#4A2A38');path(x,'M-1.6 -1.6q1.6 -2.4 3.4 0l1.6 .6 -1.8 .5q-1.6 1.4 -3.2 -1.1z','#7FB3D0','#3F5E7E',.35);path(x,'M0 2.4v3',null,'#8E5A3C',.9);x.restore()}

/* ================= pictures ================= */
const parts=[beside,shell,nursery,bedroom,bath,living,kitchen,dining,lawn(-40,240),lawn(200,240),cherryTrunk,garden,street,roof];

/* what hangs or stands in front of people */
function front(x){
  /* kitchen lamp, dining chandelier */
  K.lamp(x,148,396,22,28,{kind:'pendant',col:'#C9705E'});chandelier(x,302,396);
  /* a fern over the bath, ivy in the corner of the living room */
  K.plant(x,67,227,19,34,{kind:'ivy',pot:'#D9A3A0',rnd:R0('ivy1')});
  foreground(x);cherry(x)}
function chandelier(x,cx,Y){path(x,`M${cx} ${Y}v9`,null,'#A87632',1.2);K.metal(x,cx-2.6,Y+6,5.2,7,{col:GOLD,r:2,lw:.5});K.metal(x,cx-1.4,Y+12,2.8,10,{col:GOLD,r:1,lw:.5});dot(x,cx,Y+23.4,1.8,GOLD);
  for(const s of[-1,1])for(const[q,h]of[[19,17],[10,19]]){path(x,`M${cx} ${Y+18}Q${cx+s*q*.6} ${Y+h+8} ${cx+s*q} ${Y+h}`,null,'#A87632',1.7);path(x,`M${cx} ${Y+17.6}Q${cx+s*q*.6} ${Y+h+7.6} ${cx+s*q} ${Y+h-.4}`,null,'#FFE9AE',.6);K.metal(x,cx+s*q-2.4,Y+h-1.6,4.8,1.8,{col:GOLD,r:.8,lw:.4});rr(x,cx+s*q-1,Y+h-7,2,5.6,.4,'#FFF9EC','#C9B39A',.35);path(x,`M${cx+s*q} ${Y+h-11.4}q1.8 2.6 0 4.4q-1.8 -1.8 0 -4.4z`,'#FFE7A6','#E09A4A',.35);
    for(const o of[.35,.7]){const a=cx+s*q*o,b=Y+h+3.4+(1-o)*3;path(x,`M${a} ${b}l1.1 2.2 -1.1 2 -1.1 -2z`,'rgba(228,244,250,.9)','#8FB3C4',.3)}}}
/* the cherry tree leans over the left corner of the roof and is in the picture on every phone */
function blossom(x,X,Y,r,c){for(let k=0;k<5;k++){const a=k*1.2566+X;el(x,X+Math.cos(a)*r*.56,Y+Math.sin(a)*r*.56,r*.56,r*.5,c)}dot(x,X,Y,r*.26,'#E58AA0')}
function cherry(x){const R=R0('cherry');
  const br=(d,w)=>{path(x,d,null,'#5E3A38',w+.9);path(x,d,null,lin(x,-40,0,60,0,[0,'#7A4C42'],[1,'#94604E']),w);x.save();x.translate(-.4,-w*.25);path(x,d,null,'rgba(255,220,190,.35)',w*.25);x.restore()};
  br('M-20.5 96C-20 70 -21 50 -20 34',7);br('M-22 90C-14 40 10 14 44 2',5);br('M-20 60C-16 10 -4 -30 22 -52',4.4);br('M14 16C28 18 40 24 50 34',2.4);br('M4 -26C22 -26 40 -34 56 -46',2.4);
  const puffs=[[44,2,17],[24,-8,18],[50,33,10],[6,8,17],[24,-52,19],[56,-46,14],[2,-34,20],[-12,-10,20],[-20,-62,22],[36,-28,13],[-24,30,16]];
  for(const pass of[0,1,2])for(const[X,Y,r]of puffs)for(let i=0,n=r*(pass===2?1.5:1.9);i<n;i++){const t=R()*TAU,q=Math.sqrt(R())*r,a=X+Math.cos(t)*q,b=Y+Math.sin(t)*q*.72+(pass===0?2.4:pass===1?0:-1.6);
    blossom(x,a,b,pass===0?3:2.7,pass===0?mix('#D98AA0','#C97A98',R()):pass===1?mix('#F0B4C4','#F7CBD6',R()):mix('#FBDCE2','#FFF1F0',R()))}
  /* climbing rose at the right corner */
  path(x,'M399 640C392 580 402 520 397 436',null,'#6E5A3E',1.6);path(x,'M405 600C398 560 404 520 400 470',null,'#5E4A38',1.2);
  for(let i=0;i<70;i++){const t=i/70,Y=628-t*190,X=398+Math.sin(t*19)*3+R()*5-2;K.leaf(x,X,Y,4.6+R()*2,3,{rot:R()*TAU,col:mix('#6F9A5C','#8FB96E',R()),lw:.3})}
  for(let i=0;i<11;i++){const t=(i+R()*.6)/11,Y=622-t*180,X=397.6+Math.sin(t*19)*3+R()*3,c='#E59AA8';dot(x,X,Y,2.5,dk(c,.12));dot(x,X-.3,Y-.3,2,c);path(x,`M${X-1} ${Y}q1 -1.6 2 0q-.6 1.4 -1.4 .6`,null,dk(c,.3),.45)}}

/* out of focus, close to us: painted small and drawn large, so the edges melt */
function near(x,X,Y,w,h,f){const k=1.9,c=cv(w*k,h*k),g=c.getContext('2d');g.scale(k,k);g.translate(-X,-Y);f(g);x.imageSmoothingEnabled=true;x.drawImage(c,X,Y,w,h);c.width=0}
function foreground(x){
  const fronds=(X,Y,dir,c,list)=>near(x,dir>0?X-4:X-40,Y-44,44,44,g=>{const R=R0('fr'+X+Y);for(const[a,l]of list){const ex=X+dir*Math.cos(a)*l,ey=Y-Math.sin(a)*l,mx=X+dir*Math.cos(a+.45)*l*.6,my=Y-Math.sin(a+.45)*l*.6,at=t=>[(1-t)*(1-t)*X+2*(1-t)*t*mx+t*t*ex,(1-t)*(1-t)*Y+2*(1-t)*t*my+t*t*ey],k=mix(c,dk(c,.35),R()*.7);
      path(g,`M${X} ${Y+2}Q${mx} ${my} ${ex} ${ey}`,null,dk(k,.3),1);for(let j=2;j<11;j++){const t=j/11,[px,py]=at(t),[qx,qy]=at(t+.05),h=Math.atan2(qy-py,qx-px),z=l*.27*Math.sin(t*2.5+.35);for(const s of[-1,1])K.leaf(g,px,py,z,2.1,{rot:h+s*.9,col:lt(k,s<0?.16:0),line:0})}K.leaf(g,...at(.93),l*.1,2,{rot:Math.atan2(ey-my,ex-mx),col:k,line:0})}});
  fronds(222,223,1,'#79A583',[[1.35,30],[.95,34],[.5,30],[.12,22]]);fronds(178,393,-1,'#74A38F',[[1.4,33],[1,35],[.55,31],[.15,22]]);
  /* ground floor: a stool with a picture book, read as far as the dragon */
  near(x,152,520,26,42,g=>{for(const q of[158,172])shape(g,`M${q-1} 546h2.4l${q<165?-2:2} 17h-2.4z`,q-4,546,8,17,{col:'#8E5F45',lw:.8});shape(g,rd(154,542,22,5,2),154,542,22,5,{col:'#B98255',lw:.8});path(g,'M156 542.4l9 -2.4 9 2.4v-5.6l-9 -2.2 -9 2.2z','#B9576A','#7E3A4A',.7);path(g,'M157 541.2l8 -2.4 8 2.4v-4.8l-8 -2.2 -8 2.2z','#FBF0DC','#8E6A5A',.5);path(g,'M165 539v-4',null,'#8E6A5A',.6);path(g,'M167 539.4q2 -3 4 -.6',null,'#6FAE78',1.2)})}
/* ---------- scenery people can walk behind ---------- */
const chair=(x,X)=>{const c='#8E5F48';for(const s of[-1,1])shape(x,rd(X+s*6.4-1,-31,2,32,.8),X+s*6.4-1,-31,2,32,{col:c,side:true,lw:.5});shape(x,rd(X-6.6,-31,13.2,5,1.6),X-6.6,-31,13.2,5,{col:lt(c,.08),lw:.5});for(const q of[-3,0,3])shape(x,rd(X+q-.6,-27,1.2,12,.3),X+q-.6,-27,1.2,12,{col:c,lw:.35,rim:0});shape(x,rd(X-7,-15,14,4,1.4),X-7,-15,14,4,{col:'#5F7295',lw:.5})};
const props=[
  {id:'chairs',x:302,y:504,w:88,h:38,ax:44,ay:34,paint(x){for(const q of[-32,-11,11,32]){contact(x,q,1,9,2.4,.35);chair(x,q)}}},
  {id:'chairL',x:252,y:519,w:26,h:38,ax:13,ay:34,paint(x){contact(x,0,1,9,2.6,.4);chair(x,0)}},{id:'chairR',x:352,y:519,w:26,h:38,ax:13,ay:34,paint(x){contact(x,0,1,9,2.6,.4);chair(x,0)}},
  /* the back of the television: they all look at us */
  {id:'tv',x:300,y:391,w:40,h:42,ax:20,ay:37,paint(x){contact(x,0,1,19,4,.5);for(const q of[-10,10])shape(x,`M${q-1} -7h2l${q*.14} 8h-2z`,q-2,-7,4,8,{col:'#6E4A3C',lw:.5,rim:0});
    path(x,'M-2 -23L-9 -35M2 -23L8 -36',null,'#8E8A94',.8);dot(x,-9,-35,1,'#D9C3A4');dot(x,8,-36,1,'#D9C3A4');box(x,-15,-24,30,18,{col:'#A8744E',r:3,lw:.7,rnd:R0('tv')});rr(x,-9.6,-20.6,19.2,10.4,2,lin(x,0,-21,0,-10,[0,'#6E4A4A'],[1,'#8E6456']),'#5E3A3C',.5);for(let i=0;i<4;i++)path(x,`M-7 ${-18.4+i*2.2}h14`,null,'rgba(40,20,36,.45)',.7);el(x,0,-9,1.4,1.2,'#4A2A38');path(x,'M0 -9q-3 5 -9 5.6t-9 4',null,'#4A2A38',.8);star(x,11.4,-21.4,1.6,'#E9C27E')}},
  /* the Baron's armchair. Nobody else has ever sat in it twice */
  {id:'armchair',x:374,y:388,w:46,h:46,ax:23,ay:40,paint(x){const c='#8A5A78';contact(x,0,1,21,5,.55);for(const q of[-12,10])shape(x,rd(q,-4,2.4,5,.6),q,-4,2.4,5,{col:'#6E4A3C',lw:.5});
    shape(x,'M-14 -8V-27Q-15 -36 -7 -36Q0 -38.4 7 -36Q15 -36 14 -27V-8z',-15,-38,30,30,{col:c,lw:.8});for(const[a,b]of[[-6,-29],[0,-30],[6,-29],[-3,-23],[3,-23]]){soft(x,`M${a} ${b}l-3 4M${a} ${b}l3 4`,dk(c,.5),1,.45);dot(x,a,b,.7,dk(c,.4))}
    shape(x,rd(-10.4,-15,20.8,8,2.6),-10.4,-15,20.8,8,{col:lt(c,.14),lw:.6});el(x,0,-14,7.4,2,'rgba(200,204,216,.4)');shape(x,rd(-13,-8,26,5.4,1.4),-13,-8,26,5.4,{col:c,lw:.6});
    for(const s of[-1,1]){const a=s<0?-19:10.6;shape(x,`M${a} -3V-17q0 -4.6 4.2 -4.6t4.2 4.6V-3z`,a,-21.6,8.4,18.6,{col:c,lw:.8});path(x,`M${a+4.2} -17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0`,null,dk(c,.35),.6)}
    /* one arm has been sharpened */
    for(let i=0;i<5;i++)path(x,`M${-17.4+i*1.4} -12.6q.5 4 -.2 ${6+i%2*2}`,null,'rgba(238,220,206,.75)',.55);K.metal(x,-3.4,-6.4,6.8,2.4,{col:GOLD,r:.5,lw:.4});path(x,'M-10 -18q10 3.4 20 0',null,'rgba(255,246,230,.35)',.7);
    /* her tea, put down for a minute, some time ago */
    shape(x,rd(-19.4,-23.2,9,1.6,.8),-19.4,-23.2,9,1.6,{col:'#D9B48E',lw:.5});shape(x,'M-18 -30.4h6.4v5.6q0 1.8 -1.8 1.8h-2.8q-1.8 0 -1.8 -1.8z',-18,-30.4,6.4,7.4,{col:'#8FC7C6',side:true,lw:.6});path(x,'M-11.6 -29q3 0 2.4 2t-2.6 1.6',null,'#4E8A8C',1);el(x,-14.8,-30.2,2.8,.7,'#9A5A3C')},
    live(x,S,clock){if(S.phase==='over')return;const m=s1('steam',8,14,4,12,g=>{path(g,'M0 0q-3 -3 0 -6t0 -6',null,'rgba(255,253,246,.8)',1.3)});for(let i=0;i<2;i++){const u=(clock*.35+i*.5)%1;SN.put(x,m,359.6+i*2-1,357-u*7,{a:Math.sin(u*3.14)*.8,sx:i?-1:1,sy:.7+u*.4})}}},
  /* wicker basket in the bathroom corner */
  {id:'basket',x:15,y:388,w:28,h:34,ax:14,ay:30,paint(x){const c='#C9A173';contact(x,0,1,12,3.4,.5);shape(x,'M-9.6 -20h19.2l-1.8 19q-7.8 2.4 -15.6 0z',-9.6,-20,19.2,20,{col:c,side:true,lw:.7,tex:g=>{for(let j=0;j<7;j++)for(let i=0;i<8;i++){const a=-9+i*2.5+(j%2)*1.25,b=-18.6+j*2.8;path(g,`M${a} ${b}q1.2 -1.2 2.4 0`,null,'rgba(255,240,205,.65)',.9);path(g,`M${a} ${b+1}q1.2 -1 2.4 0`,null,'rgba(92,52,34,.45)',.5)}}});
    path(x,'M-6 -21q-1 6 -4 7.4q-1 -4 0 -7.4z','#A9C3DD','#6E86A8',.5);shape(x,'M-10.8 -21q0 -4.6 10.8 -4.6t10.8 4.6q-10.8 3 -21.6 0z',-10.8,-25.6,21.6,6.4,{col:lt(c,.1),lw:.7});el(x,0,-25.6,2,1.1,c,dk(c,.4),.5)}},
  /* a real plant in the dining room, so that a false one has company */
  {id:'dplant',x:386,y:560,w:40,h:46,ax:20,ay:42,paint(x){K.plant(x,-14,-38,28,38,{kind:'sword',pot:'#8FA9BC',rnd:R0('dp'),shadow:true})}}];
/* the hedge: four clipped bushes in bloom; whoever rises from it stands at y 602 */
for(const[i,h]of P.hedge.entries())props.push({id:'hedge'+i,x:h.x,y:604,z:604,w:54,h:38,ax:27,ay:30,paint(x){contact(x,0,3,25,5,.4);K.bush(x,-20.5,-23,41,27,{col:'#77A262',flowers:'#F3D3DA',rnd:R0('hg'+i)})}});

/* ================= sky and what lies outside ================= */
const SQ=1.6,SKY={x:-40,y:-125,w:480,h:190};let skyC=null,winC=null,skyKey='',cells=null;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
function land(L){const g=Math.max(0,1-Math.abs(L.t-.7)/.24),n=L.lamp;return c=>{c=mix(c,L.sky[1],.24);c=mix(c,'#C98E54',g*.42);return mix(c,'#2C3A6E',n*.72)}}
const cloudShape=(x,X,Y,k,c1,c2)=>{for(const[a,b,r]of[[-14,2,7],[-6,-3,9],[4,-5,10],[13,0,8],[20,3,5.6]])el(x,X+a*k,Y+b*k,r*k,r*k*.78,lin(x,0,Y-10*k,0,Y+9*k,[0,c1],[1,c2]))};
function paintSky(L){const x=skyC.getContext('2d'),T=land(L),u=c=>SN.light.un(c,L.out),S0=SKY;x.setTransform(SQ,0,0,SQ,-S0.x*SQ,-S0.y*SQ);
  x.fillStyle=lin(x,0,S0.y,0,60,[0,u(L.sky[0])],[.62,u(L.sky[1])],[1,u(L.sky[2])]);x.fillRect(S0.x,S0.y,S0.w,S0.h);
  if(L.lamp>.3){const R=R0('stars');x.globalAlpha=(L.lamp-.3)*1.4;for(let i=0;i<70;i++)dot(x,-40+R()*480,-125+R()*150,.3+R()*.7,'#FFF9E0');x.globalAlpha=1}
  if(L.lamp>.5){x.globalAlpha=(L.lamp-.5)*2;x.fillStyle=rad(x,344,-66,42,[0,'rgba(255,246,216,.4)'],[1,'rgba(255,246,216,0)']);x.fillRect(300,-110,90,90);dot(x,344,-66,11,'#FFF6D8');dot(x,340,-69,2.4,'rgba(200,190,190,.35)');dot(x,347,-62,1.7,'rgba(200,190,190,.35)');x.globalAlpha=1}
  else{const sx=90+L.t*260,sy=-70+Math.pow(Math.abs(L.t-.35)*1.6,2)*90;x.fillStyle=rad(x,sx,sy,60,[0,al(lt(L.win,.2),.85)],[.2,al(L.win,.5)],[1,al(L.win,0)]);x.fillRect(sx-60,sy-60,120,120);dot(x,sx,sy,8,'#FFFBEA')}
  /* far hills and the roofs of the town */
  for(const[y,c,s]of[[34,'#A9C8B4',.021],[44,'#8FB596',.034]]){x.beginPath();x.moveTo(-40,70);for(let q=-40;q<=440;q+=6)x.lineTo(q,y+Math.sin(q*s+y)*7);x.lineTo(440,70);x.closePath();x.fillStyle=u(T(c));x.fill()}
}
/* one window's view; v chooses what stands in it */
function view(x,X,Y,w,h,L,v){const T=land(L),R=R0('v'+v),lit=SN.mix(L.amb,L.win,L.winA*.8),u=c=>SN.light.un(c,lit);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
  x.fillStyle=lin(x,0,Y,0,Y+h,[0,u(L.sky[0])],[.55,u(L.sky[1])],[1,u(L.sky[2])]);x.fillRect(X,Y,w,h);
  if(L.lamp<.5){x.globalAlpha=.75*(1-L.lamp);cloudShape(x,X+w*(.28+R()*.5),Y+h*.26,.42,u('#FFFFFF'),u(L.sky[1]));x.globalAlpha=1}
  else{x.globalAlpha=L.lamp;for(let i=0;i<9;i++)dot(x,X+R()*w,Y+R()*h*.55,.35+R()*.35,'#FFF9E0');if(v==='nursery'||v==='dining'){dot(x,X+w*.74,Y+h*.22,3.6,'#FFF6D8');dot(x,X+w*.74+1.9,Y+h*.22-1.1,3.2,u(L.sky[0]))}x.globalAlpha=1}
  const hill=(b,r,c)=>{x.fillStyle=u(T(c));x.beginPath();x.ellipse(X+w*r,Y+h*1.1,w*.62,h*b,0,0,TAU);x.fill()};hill(.5,.1,'#A9C9AE');hill(.42,.86,'#92B99A');hill(.28,.4,'#7FAE80');
  const tree=(a,b,s,c)=>{path(x,`M${X+w*a} ${Y+h*b}v${s*1.2}`,null,u(T('#7E5A48')),s*.2);for(const[p,q,r]of[[-.5,0,.62],[.5,.1,.6],[0,-.5,.74],[.1,.2,.6]])el(x,X+w*a+p*s,Y+h*b+q*s,r*s,r*s*.9,u(T(mix(c,'#ffffff',q<0?.16:0))))};
  if(v==='nursery')tree(.2,.78,6,'#F0BCCB');if(v==='bedroom'){tree(.74,.74,6,'#F0BCCB');for(const a of[.2,.32])path(x,`M${X+w*a-2} ${Y+h}Q${X+w*a-2.4} ${Y+h*.62} ${X+w*a} ${Y+h*.5}Q${X+w*a+2.4} ${Y+h*.62} ${X+w*a+2} ${Y+h}z`,u(T('#5E8A6A')))}
  if(v==='living'){for(const a of[.24,.44,.64])path(x,`M${X+w*a-2.6} ${Y+h}Q${X+w*a-3} ${Y+h*.6} ${X+w*a} ${Y+h*(.42+a*.12)}Q${X+w*a+3} ${Y+h*.6} ${X+w*a+2.6} ${Y+h}z`,u(T('#5E8A6A')));tree(.9,.86,5,'#F0BCCB')}
  if(v==='kitchen'){for(let i=0;i<6;i++)rr(x,X+i*w*.18+1,Y+h*.72,w*.1,h*.4,.8,u(T('#F0E6D8')));tree(.82,.62,5,'#8FB97C')}
  if(v==='dining'){path(x,`M${X} ${Y+h}v${-h*.2}q${w*.25} ${-h*.08} ${w*.5} 0t${w*.5} 0v${h*.2}z`,u(T('#6F9E6A')));tree(.2,.66,7,'#F0BCCB');tree(.86,.72,6,'#8FB97C')}
  if(v==='attic')tree(.5,.9,5,'#F0BCCB');
  x.restore()}
function sky(x,S,L,clock=0){const k=''+Math.round(L.t*80);
  if(!skyC){skyC=cv(SKY.w*SQ,SKY.h*SQ);skyKey='';cells=P.windows.concat([{x:215,y:14,w:18,h:18,room:'attic'}]);let X=0,H=0;for(const c of cells){c.cx=X;X+=Math.ceil(c.w*2.4)+2;H=Math.max(H,c.h)}winC=cv(X,H*2.4)}
  if(k!==skyKey){skyKey=k;paintSky(L);const w=winC.getContext('2d');w.setTransform(1,0,0,1,0,0);w.clearRect(0,0,winC.width,winC.height);for(const c of cells){w.setTransform(2.4,0,0,2.4,c.cx-c.x*2.4,-c.y*2.4);view(w,c.x,c.y,c.w,c.h,L,c.room)}}
  x.drawImage(skyC,SKY.x,SKY.y,SKY.w,SKY.h);
  /* clouds drift behind the chimney */
  const cl=SN.spr('mansion/cloud',70,34,34,18,g=>cloudShape(g,0,0,1.25,'#FFFFFF','#F3F6F8'));x.globalAlpha=.8-.6*L.lamp;for(let i=0;i<3;i++){const q=((clock*1.6+i*190+40)%560)-80;SN.put(x,cl,q,-88+i*31,{sx:.7+i*.2,sy:.7+i*.2})}x.globalAlpha=1;
  for(const c of cells)x.drawImage(winC,c.cx,0,c.w*2.4,c.h*2.4,c.x,c.y,c.w,c.h)}

/* ================= small living things (at most 12) ================= */
const s1=(k,w,h,ax,ay,f)=>SN.spr('mansion/'+k,w,h,ax,ay,f);
function live(x,S,clock){const low=SN.render.low;
  /* 1 fire */
  const fl=s1('flame',14,20,7,18,g=>{path(g,'M0 0C-6 0 -6 -6 -3 -9C-3 -6 -1 -7 -1.4 -10C-1.6 -13 1 -15 1 -17C5 -12 6.4 -8 5.4 -4C5 -1 3 0 0 0z',lin(g,0,-17,0,0,[0,'#F6A04A'],[.6,'#F9BC5A'],[1,'#E9703C']));path(g,'M0 0C-3 0 -3 -3.6 -1 -6C0 -4 2 -6 1.6 -9C4 -6 3.6 0 0 0z','#FFF0B4')});
  for(let i=0;i<3;i++)SN.put(x,fl,333+i*5,315.6,{sx:(.62+.1*Math.sin(clock*8+i*2))*(i%2?-1:1),sy:(i===1?.98:.7)*(1+.14*Math.sin(clock*11+i*1.7)),rot:.07*Math.sin(clock*6+i)});
  /* 2 mobile over the cot */
  const mb=s1('mob',5,16,2.5,1,g=>{path(g,'M0 0v7',null,'#A58A7A',.4)}),items=[s1('mob0',9,9,4.5,4.5,g=>star(g,0,0,3.6,'#F0D08A','#B98A4A',.5)),s1('mob1',9,9,4.5,4.5,g=>path(g,'M1.6 -3.4A3.6 3.6 0 1 0 1.6 3.4A4.4 4.4 0 0 1 1.6 -3.4z','#A9C3DD','#6E86A8',.5)),s1('mob2',9,9,4.5,4.5,g=>{for(const[a,b,r]of[[-1.6,.6,2],[1.4,.6,1.9],[0,-.8,2.2]])el(g,a,b,r,r*.9,'#F0C6CE');})];
  SN.put(x,s1('mobtop',34,14,17,1,g=>{path(g,'M0 0v7',null,'#A58A7A',.6);path(g,'M-13 9.6Q0 5 13 9.6',null,'#C39468',1.4);dot(g,0,7,1.3,'#C39468')}),151,57);
  for(let i=0;i<3;i++){const a=clock*.5+i*2.094,X=151+Math.cos(a)*13;SN.put(x,mb,X,65+Math.abs(Math.cos(a))*1.6);SN.put(x,items[i],X,75+Math.sin(clock*1.1+i)*.7,{sx:.72+.28*Math.abs(Math.sin(a*.5+1)),sy:1})}
  /* 3 the wall clock in the dining room tells the hour of the day: eight in the morning to midnight */
  const h=S.clockHour!=null?S.clockHour:8+S.tod*16;SN.put(x,s1('clock',24,25,12,12,g=>{g.save();g.translate(1,1.8);el(g,0,0,9.4,9.4,'rgba(58,18,56,.2)');g.restore();el(g,0,0,9.4,9.4,lin(g,-8,-8,8,8,[0,'#D9A877'],[1,'#8E5A3C']),'#6E4A33',.7);el(g,0,0,7.5,7.5,rad(g,-2,-2,10,[0,'#FFFDF4'],[1,'#EFE0C8']),'#8A5A2A',.5);for(let i=0;i<12;i++){const a=i*.5236;path(g,`M${Math.sin(a)*6.6} ${-Math.cos(a)*6.6}L${Math.sin(a)*(i%3?5.9:5.2)} ${-Math.cos(a)*(i%3?5.9:5.2)}`,null,'#5B2744',i%3?.5:.9)}}),302,448);
  const hd=s1('hand',3,8,1.5,7,g=>path(g,'M0 0V-6',null,'#5B2744',1.1));SN.put(x,hd,302,448,{rot:h/12*TAU,sy:.62,sx:1.3});SN.put(x,hd,302,448,{rot:(h%1)*TAU});
  /* mantel clock face, pendulum */
  SN.put(x,s1('mclock',10,10,5,5,g=>{el(g,0,0,3.7,3.7,'#FFF9EA','#8A5A2A',.6);path(g,'M0 0L-2 -1.3M0 0L1.6 -2',null,'#5B2744',.6)}),338,260.6);
  if(low<1){
  /* 4 smoke, 5 steam over the tub, 6 petals */
  const sm=s1('smoke',16,16,8,8,g=>{g.fillStyle=rad(g,0,0,8,[0,'rgba(255,252,246,.6)'],[1,'rgba(255,252,246,0)']);g.fillRect(-8,-8,16,16)});
  for(let i=0;i<4;i++){const u=(clock*.13+i/4)%1;SN.put(x,sm,322+u*22+Math.sin(clock*.7+i)*2,-26-u*46,{sx:.4+u*1.5,sy:.4+u*1.3,a:Math.sin(u*3.14)*.7})}
  for(let i=0;i<3;i++){const u=(clock*.16+i/3)%1;SN.put(x,sm,34+i*10+Math.sin(clock*.8+i*2)*3,288-u*30,{sx:.5+u*.7,sy:.6+u*.8,a:Math.sin(u*3.14)*.42})}
  const pt=s1('petal',5,4,2.5,2,g=>path(g,'M-2 0Q0 -2 2 0Q0 1.6 -2 0z','#F9CFDA','#D98AA0',.3));
  for(let i=0;i<4;i++){const u=(clock*.045+i*.27)%1,Y=20+u*570;if(Y>54&&Y<566)continue;SN.put(x,pt,18+i*26+Math.sin(clock*.9+i*2)*9,Y,{rot:clock+i,a:.9})}
  for(let i=0;i<3;i++){const u=(clock*.09+i/3)%1;SN.put(x,pt,30+i*42+Math.sin(clock*1.1+i*2)*10,562+u*70,{rot:clock*1.3+i,a:Math.min(1,(1-u)*4)})}}}
/* the television shines on them in the evening; candles */
function glow(x,S,L,clock){if(S.phase==='over')return;if(L.lamp>.2&&!(S.dark>.5)){x.globalAlpha=L.lamp*(.2+.07*Math.sin(clock*5)*Math.sin(clock*1.9));SN.put(x,K.glow(42,'#8FC4F0'),300,350);x.globalAlpha=1}
  if(L.lamp>.1&&!(S.dark>.5)){const g=K.glow(9,'#FFB45E');x.globalAlpha=L.lamp*.8;for(const a of[322,354])SN.put(x,g,a,253+.3*Math.sin(clock*8+a));for(const q of[-19,-10,10,19])SN.put(x,g,302+q,404+(Math.abs(q)>12?0:2));const o=K.glow(18,'#FFC774');for(const a of[164,236])SN.put(x,o,a,605);x.globalAlpha=1}}

/* the shelf over the sofa: things a cat may have opinions about */
const shelfArt=()=>s1('shelf',50,32,25,26,g=>{const I='#6B3A48';soft(g,'M-20 4.6h40','#3a1238',3,.28);for(const q of[-15,15])path(g,`M${q} 2.6q0 4 -3 5`,null,'#7E5138',1.3);shape(g,rd(-21,-1,42,4,1.2),-21,-1,42,4,{col:'#C4885A',line:I,lw:1,tex:t=>K.fibres(t,-21,-1,42,4,R0('sb'),'h',.14)});
  K.books(g,-19.4,-14,13,13,{rnd:R0('sbk'),lean:false});
  /* a globe, somewhat off course */
  path(g,'M-1.4 -1h6M1.6 -1v-2.6',null,I,1.3);el(g,1.6,-8.6,4.9,4.9,rad(g,0,-10.6,8,[0,'#C5E9F0'],[.6,'#6FB3C6'],[1,'#3F7F9A']),I,.9);path(g,'M-1.6 -11.6q2.6 -1.4 3.6 .4t-1.6 2.6q-2.4 0 -2 -3zM2.4 -7.4q2.4 -.8 2.6 1t-2 2.2z','#9CC07A');path(g,'M5.6 -13.4q3.6 5 -.4 9.8',null,'#B98A4A',1);
  /* a china dog that resembles nobody */
  shape(g,'M9 -1q-1 -6 1.6 -8l-.6 -3.6 2.4 1.6h2l2.2 -1.4 .2 4q3 2 2.2 7.4z',8.6,-13,10.6,12,{col:'#F0E6DA',line:I,lw:.9});for(const q of[12,15])dot(g,q,-8.6,.6,'#4A2A38');el(g,13.5,-7,.9,.6,'#4A2A38');path(g,'M10.4 -5q3 1.6 6.4 0',null,'#C8506A',1.2)});
SN.places.mansion.art={parts,props,sky,live,glow,front,station:{shelf(x,S,st){SN.put(x,shelfArt(),st.x,st.y+1)}},
  base(x,opt){for(const f of parts){x.save();f(x,opt);x.restore()}},
  /* the fire burns down when the house sleeps */
  fireOn(S){return S.phase==='over'?.45:1},
  drop(){if(skyC){skyC.width=winC.width=0;skyC=winC=null}},bytes(){return skyC?(skyC.width*skyC.height+winC.width*winC.height)*4:0}};
})(globalThis.SN=globalThis.SN||{});
