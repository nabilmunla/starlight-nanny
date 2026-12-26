/* People: paper puppets that act.
   Every part is painted once (SN.spr) at the resolution it is needed in, then only moved.

   How a person is built
   - RIG[who]: measures (ground is y 0, up is negative), gait, colours, and its painters.
   - Parts: back (hair, plait, cape), two legs with shoes, body, two arms, head, eyes, mouth, extras.
     An arm or a trouser leg is two capsules; the lower one has no outline at the joint, so the joint is invisible.
   - `a` is the arm and leg on the side the person faces, `b` the other one.
   - A pose is a flat list of numbers (hand and foot targets, lean, tilt, squash). ANIM[name] fills it in.
     Hands are given from their shoulder, feet from where they stand; the bones follow by themselves.
   - Between two anims the numbers are blended for .16 s, so nothing ever jumps.
   Everything a caller can use is described at SN.cast at the end of the file. */
(function(SN){'use strict';
const K=SN.kit,{path,soft,lin,rad,el,rr}=K,{dk,lt,mix,alpha,INK}=SN;
const {sin,cos,abs,PI,min,max,hypot,atan2,sqrt}=Math,TAU=PI*2,clamp=SN.clamp,lerp=SN.lerp;
const LW=1.25;

/* ================= brushes for people ================= */
/* a solid part: gradient, tooth, lit and shaded edge, ink. b = [X,Y,w,h] */
const S=(x,d,b,col,o)=>K.shape(x,d,b[0],b[1],b[2],b[3],Object.assign({col,line:INK,lw:LW,grain:.3,rim:.5,under:.32,light:.3,dark:.24},o));
const L=(x,d,col=INK,w=.8)=>path(x,d,null,col,w);
const F=(x,d,c)=>path(x,d,c);
const SKIN={l:'#fff1e2',m:'#ffdcc0',d:'#efb294',line:INK};
function skin(x,d,b,s=SKIN,lw=LW){const[X,Y,w,h]=b;
  return K.shape(x,d,X,Y,w,h,{col:s.m,fill:rad(x,X+w*.36,Y+h*.32,max(w,h)*.86,[0,s.l],[.5,s.m],[1,s.d]),line:lw?INK:0,lw,grain:.2,rim:.55,under:.22})}
/* hair: light on top, dark at the ends, a band of shine, strands. o.dark / o.light = lists of path text */
function hair(x,d,b,col,o={}){const[X,Y,w,h]=b;
  return S(x,d,b,col,{fill:lin(x,X+w*.3,Y,X+w*.5,Y+h,[0,lt(col,.3)],[.32,col],[1,dk(col,.34)]),rim:.35,under:.3,lw:o.lw||LW,line:o.line==null?INK:o.line,tex(){
    for(const s of o.dark||[])soft(x,s,dk(col,.55),1.1,.55);for(const s of o.light||[])soft(x,s,lt(col,.72),1,.75);
    if(o.shine)soft(x,o.shine,'#fff3d6',o.sw||1.7,.55)}})}
/* a small round metal or stone thing */
const bead=(x,X,Y,r,c='#F2C14E')=>el(x,X,Y,r,r,rad(x,X-r*.35,Y-r*.4,r*1.6,[0,lt(c,.75)],[.5,c],[1,dk(c,.35)]),dk(c,.6),max(.35,r*.28));
const flower=(x,X,Y,r,c,m='#FFC936',n=5)=>{for(let i=0;i<n;i++){const a=i*TAU/n-1.57;x.beginPath();x.ellipse(X+cos(a)*r*.62,Y+sin(a)*r*.62,r*.5,r*.4,a,0,TAU);x.fillStyle=c;x.fill()}el(x,X,Y,r*.32,r*.32,m)};
const star=(X,Y,r,q=.45,a0=-1.57)=>{let d='';for(let i=0;i<10;i++){const a=a0+i*PI/5,z=i%2?r*q:r;d+=(i?'L':'M')+(X+cos(a)*z).toFixed(2)+' '+(Y+sin(a)*z).toFixed(2)}return d+'z'};
const heart=(X,Y,r)=>`M${X} ${Y+r}C${X-r*1.7} ${Y-r*.2} ${X-r*.9} ${Y-r*1.3} ${X} ${Y-r*.4}C${X+r*.9} ${Y-r*1.3} ${X+r*1.7} ${Y-r*.2} ${X} ${Y+r}z`;
/* fur, feathers, wool: a row of short tufts along a line from A to B */
const tufts=(x,x0,y0,x1,y1,n,r,c,ink=INK)=>{let d='';const dx=(x1-x0)/n,dy=(y1-y0)/n,l=hypot(dx,dy)||1,nx=-dy/l*r,ny=dx/l*r;
  d=`M${x0} ${y0}`;for(let i=0;i<n;i++)d+=`q${dx*.1+nx*1.5} ${dy*.1+ny*1.5} ${dx} ${dy}`;for(let i=0;i<n;i++)d+=`q${-dx*.1-nx*1.3} ${-dy*.1-ny*1.3} ${-dx} ${-dy}`;
  const X=min(x0,x1)-r*2,Y=min(y0,y1)-r*2;S(x,d+'z',[X,Y,abs(x1-x0)+r*4,abs(y1-y0)+r*4],c,{lw:.85,line:ink,rim:.7,dark:.14})};

/* ================= hands and limbs ================= */
/* A hand lies along +x from the wrist at 0,0; the thumb is on the -y side. */
function hand(x,k,s,z=1){x.save();x.scale(z,z);
  if(k==='g'){skin(x,'M-.6 -1.9C1 -3.1 4.2 -3 5 -1.2C5.7 .6 5 2.7 3 3C1.2 3.2 -.4 2.6 -.6 1.8z',[-1,-3,6.6,6],s);L(x,'M3 -1.7q1.5 .2 1.9 .5M3 -.1q1.4 .1 2.1 .4M2.9 1.5q1.1 .1 1.8 .2',alpha(INK,.55),.55);skin(x,'M.6 -1.9C1.4 -3.4 3.4 -3.3 3.7 -2.1C3.8 -1.1 2.4 -.9 1.4 -.8z',[0,-3.4,4,3],s,.85)}
  else if(k==='o'){skin(x,'M-.6 -1.8C.2 -2.1 .7 -3.3 1.2 -4.4C1.7 -5.5 3.3 -4.9 3 -3.6C2.9 -2.9 2.8 -2.5 3.1 -2.2L5.6 -3.1C6.9 -3.5 7.3 -1.9 6.1 -1.5L6.9 -1C8.1 -.7 7.8 .9 6.6 .7L6.2 1C7.2 1.6 6.4 2.9 5.4 2.4C4.6 2.9 3.6 3.1 2.6 3C1.2 2.9 .2 2.4 -.6 1.8z',[-1,-5,9,8.4],s);L(x,'M3.9 -1.1l2 -.4M4.1 .5l2.2 .2',alpha(INK,.5),.55)}
  else if(k==='p'){skin(x,'M-.6 -1.9C.8 -2.9 2.6 -2.7 3.6 -2.1L7 -2.2C8.3 -2.1 8.3 -.5 7 -.4L4.6 -.2C5 1 4.4 2.9 2.6 3C1.2 3.1 -.2 2.6 -.6 1.8z',[-1,-3,9,6],s);L(x,'M2.7 .3q1.2 0 1.8 .3M2.6 1.6q1 0 1.5 .2',alpha(INK,.55),.55);skin(x,'M.4 -1.7C1 -3.4 3 -3.5 3.3 -2.4C3.4 -1.3 2 -.9 1.2 -.7z',[0,-3.4,4,3],s,.85)}
  else{skin(x,'M-.6 -1.8C.5 -2.2 1 -2.9 1.9 -3.3C3 -3.7 3.6 -2.6 2.9 -1.9C4.4 -2 5.8 -1.2 6 .2C6.1 1.6 4.9 2.6 3.2 2.7C1.6 2.8 .2 2.4 -.6 1.8z',[-1,-3.5,7,6.4],s);L(x,'M4 .1q1 -.1 1.7 .2M3.9 1.3q.8 0 1.3 .1',alpha(INK,.45),.5)}
  x.restore()}
/* The upper half of a limb: a full capsule. The lower half: open at the joint, round fill under it. */
const cap=(l,r,q)=>`M0 ${-r}L${l} ${-q}A${q} ${q} 0 0 1 ${l} ${q}L0 ${r}A${r} ${r} 0 0 1 0 ${-r}z`;
function limbTop(x,l,r,q,col,o={}){S(x,cap(l,r,q),[-r,-r,l+r+q,2*r],col,{fill:o.fill||lin(x,0,-r,0,r,[0,lt(col,.26)],[.45,col],[1,dk(col,.26)]),rim:.4,under:.2,...o})}
function limbLow(x,l,r,q,col,o={}){const p=new Path2D(cap(l,r,q));x.fillStyle=o.fill||lin(x,0,-r,0,r,[0,lt(col,.26)],[.45,col],[1,dk(col,.26)]);x.fill(p);
  K.inside(x,p,()=>{if(o.tex)o.tex();K.grain(x,-r,-r,l+r+q,2*r,.3);L(x,`M0 ${-r+.9}L${l} ${-q+.9}`,'rgba(255,250,230,.4)',.9)});
  L(x,`M0 ${-r}L${l} ${-q}A${q} ${q} 0 0 1 ${l} ${q}L0 ${r}`,INK,LW)}
const skinFill=(x,r,s)=>lin(x,0,-r,0,r,[0,s.l],[.5,s.m],[1,s.d]);

/* ================= faces =================
   E: w,h half size of an eye, gap half distance, y, iris, lash 0..2, brow colour, bw brow width, bt its thickness,
   my mouth height, m mouth size, lip colour, blush, bag, glasses painter */
const EYE={open:{},closed:{k:'shut'},smile:{},joy:{k:'arc',by:-1},wide:{k:'wide',by:-2.4},half:{lid:.46,by:.5},sly:{lid:.4,sl:-.5,by:.6,bs:-1.9},sad:{by:-.7,tilt:.62,lid:.1,sl:.5,wet:1},
  cry:{k:'squeeze',by:-.2,tilt:.7,tears:1},angry:{by:1.3,tilt:-.62,lid:.26,sl:-.9},tired:{lid:.5,by:.1,tilt:.25,bag:1},love:{k:'heart',by:-1.2},sleep:{k:'shut',by:.6,tilt:.1},wink:{k:'wink',by:-.6}};
/* face -> [eyes, mouth] */
const FACE={smile:['open','smile'],joy:['joy','joy'],o:['wide','o'],flat:['half','flat'],sad:['sad','sad'],cry:['cry','cry'],angry:['angry','angry'],sly:['sly','sly'],tired:['tired','tired'],
  love:['love','love'],sleep:['sleep','sleep'],wink:['wink','joy'],chew:['joy','chew'],talk:['open','talk'],shout:['angry','shout'],calm:['closed','smile'],drink:['closed','none'],laugh:['joy','shout'],think:['half','side'],worry:['sad','o'],proud:['closed','sly']};
function eye(x,cx,cy,s,E,q){const w=E.w,h=E.h,out=s;                                     /* s: -1 left, 1 right on the paper */
  let k=q.k;if(k==='wink')k=s>0?'arc':'';
  if(k==='shut'){L(x,`M${cx-w*1.15} ${cy+h*.12}Q${cx} ${cy+h*.72} ${cx+w*1.15} ${cy+h*.12}`,INK,1.15);if(E.lash)L(x,`M${cx+out*w*1.05} ${cy+h*.2}l${out*1.1} ${.5}M${cx+out*w*.6} ${cy+h*.4}l${out*.8} ${1}`,INK,.8);return}
  if(k==='arc'){L(x,`M${cx-w*1.15} ${cy+h*.36}Q${cx} ${cy-h*.78} ${cx+w*1.15} ${cy+h*.36}`,INK,1.4);if(E.lash)L(x,`M${cx+out*w*1.1} ${cy+h*.25}l${out*1.2} -.7`,INK,.85);return}
  if(k==='squeeze'){L(x,`M${cx-out*-w*1.1} ${cy-h*.3}L${cx-out*w*.8} ${cy+h*.12}L${cx+out*w*1.1} ${cy+h*.5}`,INK,1.35);return}
  if(k==='heart'){const d=heart(cx,cy,h*.78);S(x,d,[cx-w*1.3,cy-h,w*2.6,h*2],'#F45F8A',{lw:.9});el(x,cx-w*.45,cy-h*.34,w*.26,h*.15,'rgba(255,255,255,.9)');return}
  if(k==='wide'){const r=h*.98;el(x,cx,cy,w*1.32,r*1.08,rad(x,cx,cy-r*.2,r*1.4,[0,'#fff'],[.7,'#fffaf4'],[1,'#e9d6e2']),INK,1);el(x,cx+.25,cy+.2,w*.56,w*.72,'#2b1026');el(x,cx,cy-.35,w*.22,w*.24,'#fff');return}
  const lid=q.lid||0,sl=(q.sl||0)*out;
  /* the lid cuts the eye along a line: y at the inner and at the outer end */
  const yl=cy-h*1.05+h*2.1*lid,y0=yl-sl*w*.9,y1=yl+sl*w*.9;
  x.save();if(lid){const p=new Path2D(`M${cx-w*2} ${y0-sl*w}L${cx+w*2} ${y1+sl*w}V${cy+h*2}H${cx-w*2}z`);x.clip(p)}
  el(x,cx,cy,w,h,lin(x,0,cy-h,0,cy+h,[0,'#2b1026'],[.45,'#43203a'],[1,dk(E.iris,.3)]));
  K.inside(x,`M${cx-w} ${cy}a${w} ${h} 0 1 0 ${2*w} 0a${w} ${h} 0 1 0 ${-2*w} 0z`,()=>{
    el(x,cx,cy+h*.42,w*.92,h*.62,rad(x,cx,cy+h*.78,h*.95,[0,lt(E.iris,.55)],[.45,E.iris],[1,alpha(E.iris,0)]));
    el(x,cx,cy+h*.02,w*.46,h*.4,'rgba(31,10,28,.85)')});
  el(x,cx-w*.3,cy-h*.4+(lid?h*lid*.75:0),w*.43,h*.27,'#fff');el(x,cx+w*.38,cy+h*.46,w*.22,h*.14,'rgba(255,255,255,.92)');
  if(q.wet)el(x,cx,cy+h*.82,w*.7,h*.17,'rgba(225,245,255,.85)');x.restore();
  if(lid){L(x,`M${cx-w*1.12} ${y0-sl*.1}Q${cx} ${(y0+y1)/2-.35} ${cx+w*1.12} ${y1+sl*.1}`,INK,1.15);if(E.lash)L(x,`M${cx+out*w*1.05} ${out>0?y1:y0}l${out*1.3} ${-.5}`,INK,.9);
    L(x,`M${cx-w*.85} ${y0-1.15}Q${cx} ${(y0+y1)/2-1.7} ${cx+w*.85} ${y1-1.15}`,'rgba(150,80,80,.45)',.5)}
  else{const o=out,f=E.lash||0;                                                                  /* upper lashes: a crescent with a flick */
    F(x,`M${cx-o*w*1.02} ${cy-h*.42}Q${cx-o*w*.5} ${cy-h*1.28} ${cx+o*w*.2} ${cy-h*1.2}Q${cx+o*w*.95} ${cy-h*1.02} ${cx+o*w*(1.12+f*.32)} ${cy-h*(.5+f*.2)}Q${cx+o*w*1.02} ${cy-h*.52} ${cx+o*w*.96} ${cy-h*.36}Q${cx+o*w*.6} ${cy-h*.86} ${cx} ${cy-h*.93}Q${cx-o*w*.6} ${cy-h*.92} ${cx-o*w*1.02} ${cy-h*.42}z`,INK);
    if(f>1)L(x,`M${cx+o*w*.85} ${cy-h*.86}l${o*1.15} ${-.95}`,INK,.75)}
  if(q.bag||E.bag)L(x,`M${cx-w*.7} ${cy+h*1.3}Q${cx+out*.2} ${cy+h*1.62} ${cx+w*.8} ${cy+h*1.28}`,q.bag?'rgba(120,70,120,.55)':'rgba(170,95,85,.4)',.6)}
function brow(x,cx,cy,s,E,q){let y=E.y-E.h-E.by0+(q.by||0),t=(q.tilt||0)*s;if(q.bs&&s>0){y+=q.bs}if(E.one&&s>0&&!q.tilt)y-=1.5;const w=E.bw,b=E.bt;
  /* tilt > 0: the inner ends go up (worry); < 0: down (anger) */
  const yi=y-(q.tilt||0)*1.7,yo=y+(q.tilt||0)*1.5,xi=cx-s*w,xo=cx+s*w;
  F(x,`M${xi} ${yi-b*.5}Q${cx} ${(yi+yo)/2-E.arch-b*.6} ${xo} ${yo}Q${cx} ${(yi+yo)/2-E.arch+b*.7} ${xi} ${yi+b*.55}Q${xi-s*.35} ${yi} ${xi} ${yi-b*.5}z`,E.brow)}
function paintEyes(x,E,st){const q=EYE[st]||EYE.open;
  if(E.blush)for(const s of[-1,1]){const cx=s*(E.gap+E.w*.95),cy=E.y+E.h*1.28,r=E.blush*(st==='love'||st==='joy'?1.15:1);x.fillStyle=rad(x,cx,cy,r,[0,'rgba(255,98,112,.58)'],[.5,'rgba(255,98,112,.3)'],[1,'rgba(255,98,112,0)']);x.fillRect(cx-r,cy-r,2*r,2*r);
    if(st==='love')L(x,`M${cx-1.3} ${cy+.7}l.7 -1.3M${cx+.2} ${cy+.8}l.7 -1.3`,'rgba(214,60,90,.6)',.5)}
  if(E.freckle)for(const s of[-1,1])for(const[a,b]of[[.2,0],[1.5,.6],[2.6,-.1]])el(x,s*(E.gap-.9+a),E.y+E.h*1.12+b,.36,.3,'rgba(196,96,52,.75)');
  for(const s of[-1,1])if(!(E.one&&s<0)||q.tilt)brow(x,s*E.gap,0,s,E,q);
  for(const s of[-1,1])eye(x,s*E.gap,E.y,s,E,q);
  if(q.tears)for(const s of[-1,1]){const cx=s*(E.gap+.5),y=E.y+E.h*.55;path(x,`M${cx-1.1} ${y}C${cx-1.6} ${y+3} ${cx-1.8+s*.8} ${y+5.6} ${cx+s*.6} ${y+7}C${cx+2+s*.4} ${y+5.6} ${cx+1.2} ${y+3} ${cx+1} ${y}z`,lin(x,0,y,0,y+7,[0,'rgba(190,232,255,.65)'],[1,'#8fd4f7']),'rgba(70,130,180,.7)',.5);L(x,`M${cx-.4} ${y+1.4}l${s*.3} 3.4`,'rgba(255,255,255,.9)',.55)}
  if(E.glasses)E.glasses(x,E)}
const dark='#7c1f3c',tongue='#ff8a94';
function paintMouth(x,E,k){const m=E.m||1,c=E.lip||INK;x.save();
  if(E.nose!==0){const n=E.ny==null?-3.4:E.ny;L(x,`M-.75 ${n}Q.1 ${n+.75} .95 ${n-.05}`,'rgba(196,104,84,.85)',.75)}x.scale(m,m);
  const open=(d,b,o={})=>{const p=path(x,d,lin(x,0,b[1],0,b[1]+b[3],[0,dk(dark,.4)],[1,dark]));K.inside(x,p,()=>{el(x,b[0]+b[2]*.52,b[1]+b[3]*1.02,b[2]*.34,b[3]*.42,tongue);if(o.teeth!==0){rr(x,b[0]+b[2]*.14,b[1]-1,b[2]*.72,1+(o.teeth||.95),.5,'#fffaf0')}if(E.gapTooth)rr(x,b[0]+b[2]*.5,b[1]-1,b[2]*.13,2.2,0,dk(dark,.4))});path(x,p,null,c,E.lip?1.15:.95)};
  const lips=(d1,d2)=>{if(E.lip){F(x,d1,E.lip);L(x,d2,dk(E.lip,.5),.6)}};
  if(k==='smile'){if(E.lip){F(x,'M-3 -.5C-1.6 -.9 -.8 -1.3 0 -.8C.8 -1.3 1.6 -.9 3 -.5C1.9 1.7 .9 2.3 0 2.3C-.9 2.3 -1.9 1.7 -3 -.5z',E.lip);L(x,'M-3.4 -.8Q0 1.5 3.4 -.8',dk(E.lip,.55),.75);el(x,.6,1.35,.8,.32,'rgba(255,255,255,.55)')}else L(x,'M-2.9 -.5Q0 2.5 2.9 -.5M-3.2 -.9l.5 .7M3.2 -.9l-.5 .7',c,1)}
  else if(k==='joy')open('M-3.7 -.9Q0 .2 3.7 -.9C3.8 2.3 2.1 4.4 0 4.4C-2.1 4.4 -3.8 2.3 -3.7 -.9z',[-3.7,-.9,7.4,5.2]);
  else if(k==='love')open('M-2.5 -.6Q0 .3 2.5 -.6C2.5 1.6 1.4 2.8 0 2.8C-1.4 2.8 -2.5 1.6 -2.5 -.6z',[-2.5,-.6,5,3.4],{teeth:.6});
  else if(k==='o')el(x,0,.7,1.5,1.95,lin(x,0,-1,0,3,[0,dk(dark,.4)],[1,dark]),c,.95);
  else if(k==='shout')open('M-3.5 -.6C-2.6 -2.1 2.6 -2.1 3.5 -.6C4.5 2.6 2.6 5.4 0 5.4C-2.6 5.4 -4.5 2.6 -3.5 -.6z',[-3.9,-1.8,7.8,7.2],{teeth:1.9});
  else if(k==='talk')open('M-2.3 -.4Q0 -.9 2.3 -.4C2.2 1.4 1.2 2.3 0 2.3C-1.2 2.3 -2.2 1.4 -2.3 -.4z',[-2.3,-.6,4.6,2.9],{teeth:.8});
  else if(k==='cry')open('M-4 1.6C-3.6 -1.2 -1.6 -1.5 0 -1.1C1.6 -1.5 3.6 -1.2 4 1.6C3.4 3.8 2.4 4.4 1.4 3.9C.6 3.5 -.6 3.5 -1.4 3.9C-2.4 4.4 -3.4 3.8 -4 1.6z',[-4,-1.4,8,5.6],{teeth:0});
  else if(k==='flat'){L(x,'M-2.4 .4Q.2 .1 2.6 .3',c,E.lip?1.5:1)}
  else if(k==='side')L(x,'M-.6 .8Q1.4 .9 2.6 -.2',c,E.lip?1.5:1);
  else if(k==='sad')L(x,'M-2.4 1.2Q0 -1.1 2.4 1.2',c,E.lip?1.5:1);
  else if(k==='angry')L(x,'M-2.7 1Q-1.4 -.9 0 -.3Q1.4 -.9 2.7 1',c,E.lip?1.5:1.1);
  else if(k==='sly'){L(x,'M-2.6 .6Q.9 2 3.1 -1.1M2.6 -1.5q.8 .1 1 .7',c,E.lip?1.5:1)}
  else if(k==='tired')L(x,'M-2.5 .7Q-1.4 -.4 -.3 .5T2.3 .4',c,E.lip?1.4:1);
  else if(k==='sleep')el(x,.2,.6,1,.85,lin(x,0,0,0,1.6,[0,dk(dark,.3)],[1,dark]),c,.8);
  else if(k==='chew'){L(x,'M-1.6 .8Q0 .2 1.7 .9',c,1.05);L(x,'M2.6 -1.4Q4.4 .2 2.8 2',alpha(INK,.6),.7)}
  else if(k==='chew2'){el(x,0,.8,1.3,.8,dk(dark,.2),c,.9);L(x,'M2.4 -1.2Q3.8 .4 2.4 2',alpha(INK,.6),.7)}
  x.restore();if(E.tache)E.tache(x,k)}

/* ================= the cast ================= */
const RIG={};
/* Shapes used by many. All bodies are painted standing, feet at 0,0. Heads round their own middle. */
const SKULL='M-11.4 -.6C-11.8 -7.6 -7 -11.8 0 -11.8C7 -11.8 11.8 -7.6 11.4 -.6C11.5 4.6 9.4 8 6 10C3.8 11.2 1.8 11.7 0 11.7C-1.8 11.7 -3.8 11.2 -6 10C-9.4 8 -11.5 4.6 -11.4 -.6z';
const ear=(x,X,Y,s=1,k=SKIN)=>{const g=s<0?-1:1;x.save();x.translate(X,Y);x.scale(g*abs(s),abs(s));skin(x,'M-.6 -2.6C.8 -3.9 3.2 -3.2 3.2 -.8C3.2 1.4 1.6 3.4 -.6 2.8z',[-1,-4,4.4,7.4],k,1.1);L(x,'M.4 -1.4Q1.9 -1.6 1.8 -.2Q1.6 .9 .7 1.2','rgba(196,104,84,.75)',.65);x.restore()};
const neck=(x,y,w=2.7,k=SKIN,b=4.5)=>{skin(x,`M${-w} ${y-2}h${2*w}v${b}Q0 ${y+b+1.6} ${-w} ${y+b-2}z`,[-w,y-2,2*w,b+3],k);soft(x,`M${-w+.6} ${y+.6}Q0 ${y+2.4} ${w-.6} ${y+.6}`,'#9c4a3c',2.2,.6)};
/* shoes: the ankle is at 0,0, the sole at +a */
const SHOE={
  flat:(c,o={})=>(x,a)=>{S(x,`M-2.9 -1.4Q-3.7 ${a} -2.7 ${a}H5C6.8 ${a} 6.6 ${a-2.6} 4.4 ${a-3}C3 ${a-3.2} 2.6 -1 1.9 -1.6z`,[-3.6,-1.6,10,a+1.6],c);
    path(x,`M-3 ${a-.55}H5.5`,null,o.sole||'#fff6e6',.9);L(x,`M-2.9 ${a+.05}H5.1`,INK,.9);if(o.strap)L(x,'M-2.6 -.2Q0 1 2.6 -.4',dk(c,.35),1.1),bead(x,2.2,.1,.55,'#FFE19A')},
  sneaker:(c,o={})=>(x,a)=>{S(x,`M-2.9 -1.8Q-3.6 ${a} -2.8 ${a}H5C7 ${a} 6.8 ${a-3} 4.4 ${a-3.3}C3 ${a-3.5} 2.6 -1.4 2 -2z`,[-3.6,-2,10.4,a+2],c);rr(x,-3.1,a-1.2,9.4,1.4,.7,'#fffaf0',INK,.8);L(x,'M2.2 -.6l1.3 -.9M3.2 .2l1.2 -.8','#fffaf0',.8);if(o.star)F(x,star(-.6,a-2.5,1.1),'#fffaf0')},
  boot:(c,o={})=>(x,a)=>{const h=o.h||4;S(x,`M-2.9 ${-h}H2.9L2.8 ${a-3.2}C4 ${a-3.4} 6.8 ${a-2.8} 6.2 ${a}H-2.7Q-3.4 ${a-2} -2.9 ${-h}z`,[-3.3,-h,9.8,h+a],c);path(x,`M-2.9 ${a-.5}H5.9`,null,o.sole||dk(c,.45),1);if(o.cuff)tufts(x,-3.2,-h,3.2,-h,4,1.1,o.cuff)},
  pump:(c,o={})=>(x,a)=>{S(x,`M-3 -2C-3.2 -.4 -2.6 .4 -2.7 ${a}H-1.7C-1.5 ${a-1.4} -.6 ${a-1.6} .4 ${a-.8}Q1.4 ${a} 3 ${a}H5.4C7 ${a} 6.6 ${a-2} 4.8 ${a-2.4}C3 ${a-2.6} 1 -1.2 -.6 .4C-1.6 .8 -2.2 -.8 -3 -2z`,[-3.2,-2,10,a+2],c,{lw:1.05});L(x,`M2.8 ${a-1.4}q1.2 -.6 2.2 -.2`,'rgba(255,255,255,.75)',.7);if(o.pom)tufts(x,1.4,a-2.6,4.4,a-2,3,1.3,o.pom)},
  oxford:(c,o={})=>(x,a)=>{S(x,`M-3 -1.6Q-3.6 ${a} -2.8 ${a}H6C7.8 ${a} 7.4 ${a-2.6} 5 ${a-3}C3.4 ${a-3.2} 2.8 -1.2 2 -1.8z`,[-3.6,-1.8,11.4,a+1.8],c);L(x,`M-2.9 ${a-.5}H6.6`,dk(c,.5),.8);L(x,`M4.4 ${a-2.1}q1.3 .1 1.7 .8`,'rgba(255,255,255,.6)',.7)}};
/* a skirted leg: skin with a sock, from the hip at 0,0 down to l */
const calf=(o={})=>(x,l)=>{const r=o.r||2.4,s=o.skin||SKIN;x.save();x.rotate(PI/2);S(x,cap(l,r,r*.86),[-r,-r,l+2*r,2*r],s.m,{fill:o.col?lin(x,0,-r,0,r,[0,dk(o.col,.24)],[.5,o.col],[1,lt(o.col,.26)]):lin(x,0,-r,0,r,[0,s.d],[.5,s.m],[1,s.l]),rim:0,under:0});x.restore();
  if(o.sock){const h=o.sockh||4.4;S(x,`M${-r-.25} ${l-h}h${2*r+.5}L${r} ${l+1}H${-r}z`,[-r,l-h,2*r,h+1],o.sock,{lw:.95,dark:.14});if(o.lace)tufts(x,-r-.5,l-h,r+.5,l-h,3,.8,o.sock)}
  if(o.plaster){x.save();x.translate(.3,l*.42);x.rotate(-.5);rr(x,-2.2,-.95,4.4,1.9,.8,'#F3C99A','#B9774E',.5);rr(x,-.7,-.95,1.4,1.9,0,'#fbe6cc');x.restore()}};
/* sleeves. up: upper half, low: lower half with the hand k */
const ARM=(o)=>({top:(x,l)=>{const r=o.r||3.1,q=o.q||2.5;limbTop(x,l,r,q,o.col);if(o.stripe)for(let i=1;i<l/2.2;i++)L(x,`M${i*2.2} ${-r+.6}V${r-.6}`,o.stripe,.9)},
  low:(x,l,k)=>{const q=o.q||2.5,w=o.w||2,s=o.skin||SKIN,H=o.hand||1;
    x.save();x.translate(l-.2,0);if(o.glove){const g={l:lt(o.glove,.6),m:o.glove,d:dk(o.glove,.2)};hand(x,k,g,H)}else hand(x,k,s,H);x.restore();
    if(o.bare){limbLow(x,l,q*.86,w*.92,s.m,{fill:skinFill(x,q,s)});const u=o.cuffw||2.4;S(x,`M-1 ${-q-.35}H${u}V${q+.35}H-1z`,[-1,-q,u+1,2*q],o.cuff||lt(o.col,.4),{lw:1,line:0});L(x,`M-.4 ${-q-.35}H${u}V${q+.35}H-.4`,INK,.95)}
    else{limbLow(x,l,q,w+.25,o.col);if(o.stripe)for(let i=0;i<l/2.2;i++)L(x,`M${i*2.2+.6} ${-q+.6}V${q-.6}`,o.stripe,.9);
      if(o.fur)tufts(x,l-.6,-w-1.1,l-.6,w+1.1,3,1.5,o.fur);else if(o.cuff)S(x,K.rd(l-1.8,-w-.7,2.6,2*w+1.4,.7),[l-1.8,-w-.7,2.6,2*w+1.4],o.cuff,{lw:.95,dark:.15})}}});

/* ----- Dasha ----- */
const HD='#5E3322';
/* kerchief patterns: painted inside the shape */
const KER={dots:['#F45F8A',(x)=>{for(const[a,b,r]of[[-9.6,-6.6,1.05],[-5.4,-10.6,1.15],[-.4,-13.6,1.05],[1,-9.8,1.2],[5.6,-12.6,1.1],[7.8,-8.2,1.15],[11.2,-4.6,1],[-11.8,-10.6,1],[-4.4,-15.4,.9],[11,-10.6,.9]])el(x,a,b,r,r,'#fff6ee')}],
  daisies:['#7FB5E0',(x)=>{for(const[a,b]of[[-9.4,-7],[-3.8,-12],[2.4,-9.8],[7.6,-12.2],[9.8,-6.4],[-10.6,-12.4],[2,-15.2]])flower(x,a,b,1.9,'#fffdf4')}],
  stripes:['#2FA9AE',(x)=>{for(let i=-3;i<=3;i++)path(x,`M${i*4.1} -18Q${i*5.2} -10 ${i*4.6} 0`,null,'#fff6e6',1.5)}],
  cherries:['#FFF1DC',(x)=>{for(const[a,b]of[[-9,-7.4],[-2.4,-11.8],[4.6,-10],[9.8,-6.6],[8.6,-13],[-8.6,-13.4]]){L(x,`M${a-1} ${b+.8}Q${a-.6} ${b-1.4} ${a+.5} ${b-1.9}Q${a+1} ${b-.6} ${a+1.2} ${b+.6}`,'#4E9A58',.55);bead(x,a-1.1,b+1,1,'#D8344F');bead(x,a+1.2,b+.9,1,'#D8344F')}}],
  stars:['#4A5CB8',(x)=>{for(const[a,b,r]of[[-9.4,-7,1.6],[-3.8,-12.6,1.9],[2.2,-9.6,1.4],[7.4,-12,1.8],[10,-6.2,1.5],[-10.4,-12.6,1.2]])F(x,star(a,b,r),'#FFD968')}],
  sky:['#8CCBEA',(x)=>{for(const[a,b,r]of[[-8.4,-8,1.9],[-1.6,-12.6,2],[6.6,-9.8,2]]){for(const q of[-1,0,1])el(x,a+q*r*.8,b-(q?0:.7),r*.72,r*.62,'#fffefa')}el(x,9.6,-13,1.7,1.7,'#FFD968')}],
  gold:['#F2B632',(x)=>{for(const[a,b]of[[-9.4,-7],[-4,-12],[1.6,-9.2],[7,-12],[10,-6.4],[2,-15]])path(x,`M${a} ${b-1.5}L${a+1} ${b}L${a} ${b+1.5}L${a-1} ${b}z`,'#FFF0B8','#B97A1E',.35)}]};
RIG.dasha={H:58,hip:-12,neck:-31,hc:-11.4,sh:[6.1,-28.4],arm:[7.4,6.4],leg:12,hx:3.7,st:4,ankle:2.7,gait:{m:1.22,duty:.42,lift:4.4,bob:2.3,lean:.1,sw:5.6},plait:1,face:'smile',
  E:{w:2.4,h:3.45,gap:4.85,y:1.1,iris:'#A8602E',lash:2,brow:'#5E3322',bw:2,bt:1,arch:1,by0:1.7,my:6.9,blush:3.7},
  arm1:ARM({col:'#FFC936',r:3.3,q:2.75,bare:1,cuff:'#fffaf0'}),leg1:calf({sock:'#fffaf0',lace:1}),shoe:SHOE.flat('#2FA9AE',{strap:1}),
  back(x){                                                                        /* tails of the kerchief and of the apron bow */
    S(x,'M-7.4 -21.4C-12.6 -25.6 -15.4 -22.4 -13.6 -19.6C-12.4 -17.8 -9.8 -18.4 -7.4 -20z',[-15,-25,8,8],'#fdf6ff',{dark:.16});S(x,'M-7.6 -20.6C-11.4 -18 -13.2 -14.6 -12.4 -11.8L-9.8 -12.8C-9 -15.8 -7.6 -17.8 -6 -19.6z',[-13,-21,7,9],'#fdf6ff',{dark:.18})},
  body(x,o){const coat=o.coat;
    if(coat){const c=typeof coat==='string'?coat:'#C4553F';F(x,'M-10 -9.6Q0 -5.4 10 -9.6L10.4 -7Q0 -3.6 -10.4 -7z','#D98F1F');
      const d='M-6.6 -30.6C-3.8 -32 3.8 -32 6.6 -30.6C8 -27 7.4 -23 7.6 -20.6C9.4 -16.4 11.4 -12.4 12 -8.6Q0 -4.8 -12 -8.6C-11.4 -12.4 -9.4 -16.4 -7.6 -20.6C-7.4 -23 -8 -27 -6.6 -30.6z';
      S(x,d,[-12,-32,24,26],c,{side:1,tex(){K.folds(x,[[-6,-20,-8.6,-6,2.4],[4.6,-19,7.2,-6,2.6]],c,.5);soft(x,'M.4 -31V-5',dk(c,.6),1.4,.6)}});L(x,'M.4 -30.6V-6.6',dk(c,.55),.8);rr(x,-7.7,-21.6,15.4,2.8,1,dk(c,.22),INK,.9);rr(x,-1,-21.9,3,3.4,.6,'#F2C777',INK,.7);
      for(const y of[-27,-16.4,-11.6])bead(x,2.6,y,.95,'#F2C777');for(const s of[-1,1])S(x,`M${s*.4} -30.8L${s*6.4} -30.6L${s*5} -25.8Q${s*2.6} -27 ${s*.4} -30.8z`,[-6,-31,12,6],lt(c,.16),{lw:1});neck(x,-31);return}
    F(x,'M-12 -9.4L-11.6 -5.6q1.9 1.6 3.8 0q1.9 1.6 3.9 0q1.9 1.6 3.9 0q2 1.6 3.9 0q2 1.6 3.9 0q1.9 1.6 3.8 0L12 -9.4z','#fffaf4');L(x,'M-11.6 -5.6q1.9 1.6 3.8 0q1.9 1.6 3.9 0q1.9 1.6 3.9 0q2 1.6 3.9 0q2 1.6 3.9 0q1.9 1.6 3.8 0',INK,.9);
    const d='M-6.4 -30.4C-4 -31.8 4 -31.8 6.4 -30.4C7.7 -27 6.7 -23.4 6.3 -21.4C8.8 -17.8 12 -12.6 13.4 -8Q11.2 -6 9 -7Q6.8 -5.2 4.5 -6.2Q2.2 -4.8 0 -5.9Q-2.2 -4.8 -4.5 -6.2Q-6.8 -5.2 -9 -7Q-11.2 -6 -13.4 -8C-12 -12.6 -8.8 -17.8 -6.3 -21.4C-6.7 -23.4 -7.7 -27 -6.4 -30.4z';
    S(x,d,[-13.4,-32,26.8,27],'#FFC936',{fill:lin(x,-11,-30,11,-5,[0,'#FFE27F'],[.42,'#FFC936'],[1,'#E3951F']),tex(){K.folds(x,[[-7,-19,-11,-5,2.6],[7,-19,11.4,-5,2.8],[9,-14,9.4,-5,1.6]],'#E8A528',.55);soft(x,'M-7 -20.6Q0 -18.6 7 -20.6','#a85a12',2,.4)}});
    /* apron */
    const ap='M-5.6 -21.8Q0 -20.6 5.6 -21.8C7.8 -18 9.8 -13.6 10.4 -10.2q-1.5 1.9 -3.4 .9q-1.5 1.9 -3.5 .8q-1.6 1.8 -3.5 .7q-1.9 1.1 -3.5 -.7q-2 1.1 -3.5 -.8q-1.9 1 -3.4 -.9C-9.8 -13.6 -7.8 -18 -5.6 -21.8z',AW=['#ffffff','#fdf6ff','#d6c8e4'];
    const wf=(X,Y,w,h)=>lin(x,X,Y,X+w*.5,Y+h,[0,AW[0]],[.55,AW[1]],[1,AW[2]]);
    S(x,ap,[-10,-22,20,14.6],'#fdf6ff',{fill:wf(-10,-22,20,14),lw:1.05,tex(){K.folds(x,[[-3.4,-20,-6.4,-8,2],[3.6,-20,6.6,-8,2.2]],'#c9b6dc',.4);path(x,'M-9.6 -12.2Q0 -8.4 9.6 -12.2',null,'#F58FB0',1.1);K.stitch(x,'M-9.2 -13.8Q0 -10 9.2 -13.8','#F58FB0',.5)}});
    S(x,'M-4.3 -29.4Q0 -28.2 4.3 -29.4L4.8 -21.6H-4.8z',[-4.8,-29.4,9.6,8],'#fdf6ff',{fill:wf(-5,-29,10,9),lw:1});
    for(const s of[-1,1])S(x,`M${s*4.1} -29.4C${s*5} -31.4 ${s*6} -31.6 ${s*7} -30.4Q${s*8.6} -29 ${s*7.6} -27.2Q${s*8.2} -25 ${s*6.8} -23.8Q${s*6.4} -22 ${s*5} -21.6z`,[s>0?4:-8.4,-31.4,4.4,10],'#fdf6ff',{lw:.95,dark:.16,rim:.2});
    rr(x,-6.7,-22.9,13.4,2.5,1,lin(x,0,-23,0,-20.4,[0,'#FF8FB0'],[1,'#E0507F']),INK,.95);
    S(x,'M-3.4 -17.8Q0 -17 3.4 -17.8L3.3 -13.6Q0 -11.6 -3.3 -13.6z',[-3.4,-17.8,6.8,5.4],'#F9759C',{lw:.95});K.stitch(x,'M-2.8 -16.7Q0 -16 2.8 -16.7','#fff6ee',.5);F(x,heart(0,-14.6,.95),'#fff6ee');
    neck(x,-31.4);
    /* round collar */
    for(const s of[-1,1])S(x,`M${s*.1} -28.7C${s*1.4} -30 ${s*3} -31.4 ${s*3.4} -32C${s*6} -32 ${s*7} -29.6 ${s*5} -27.6C${s*3} -26.4 ${s*1} -27.2 ${s*.1} -28.7z`,[s>0?0:-6.6,-32,6.6,5.6],'#fffaf6',{lw:.95,dark:.14});bead(x,0,-28,.9,'#F45F8A')},
  headv:o=>(o.kerchief||'dots')+(o.hat?'h':''),
  head(x,o){const[kc,pat]=KER[o.kerchief]||KER.dots;
    /* knot and tails of the kerchief behind the head */
    S(x,'M-9.8 5.4C-14.2 5.6 -17.6 9 -17 12.6C-14.6 12.8 -12 11.4 -9.4 8.6z',[-17.4,5,9,8],dk(kc,.1));S(x,'M-9 6.6C-12.4 9 -13.6 13 -11.8 16C-9.4 14.4 -7.6 11.6 -6.8 8.6z',[-13.4,6,7,10],kc);
    /* hair behind the cheeks */
    hair(x,'M-11.4 -4C-13 2 -12.2 7.6 -8.4 9.8L-6 4L-9 -4zM11.2 -4C12.6 1.6 11.8 6 9.4 8.4L7.4 3L8.6 -4z',[-13,-4,26,14],HD);
    skin(x,SKULL,[-11.6,-11.8,23.2,23.5]);
    /* fringe: three locks swept to one side */
    K.inside(x,SKULL,()=>soft(x,'M-11 -3.6Q-6 -7 -1 -4.4Q4 -2.4 11 -3.4','#a4503c',3,.5));
    hair(x,'M-12.2 -1.4C-12.8 -9 -8 -13 0 -13C8 -13 12.8 -9 12.2 -1.2C12.2 1 11.6 2.8 10.6 4C10.8 .4 10 -2.4 7.9 -4.4C8 -3.4 7.8 -2.7 7.4 -2.2C5.4 -3.2 3.6 -4.9 2.4 -6.7C.6 -3.9 -3.4 -2 -7.4 -1.9C-7 -2.6 -6.8 -3.3 -6.8 -4C-9.4 -2.4 -10.8 .8 -10.8 4.4C-11.8 2.8 -12.2 .8 -12.2 -1.4z',[-12.8,-13,25.6,17],HD,{shine:'M-9.6 -6.2Q-4 -8.6 1 -8.4',dark:['M1.8 -8Q-2 -4.6 -6.6 -3.4','M4 -8Q5.6 -5 7.4 -4','M-10.8 -5Q-11.6 -1 -11 2'],light:['M-.6 -8Q-4 -5.4 -8 -4.4','M9 -6Q11.4 -3 11 1']});
    /* the kerchief */
    const d='M-13 -2.4C-14.4 -10.6 -9 -16.9 0 -16.9C9 -16.9 14.4 -10.6 13 -2.4C11.6 -5.4 7 -9 0 -9C-7 -9 -11.6 -5.4 -13 -2.4z';
    S(x,d,[-13.4,-17,26.8,15],kc,{fill:rad(x,-4.4,-13.4,19,[0,lt(kc,.45)],[.42,kc],[1,dk(kc,.27)]),tex(){pat(x);soft(x,'M-12 -4Q-6.6 -9.6 0 -9.9Q6.6 -9.6 12 -4',dk(kc,.55),1.6,.45);K.folds(x,[[-3,-8,-11,-13,1.6],[7,-8,12,-11,1.4]],kc,.32);soft(x,'M-9.6 -11Q-4.6 -15.4 2.6 -15.2','#ffffff',1.8,.6)}});
    K.stitch(x,'M-12.2 -4.9Q-6.6 -10 0 -10.3Q6.6 -10 12.2 -4.9',kc==='#FFF1DC'?'#D8344F':'rgba(255,250,240,.75)',.5);
    /* one lock got away */
    L(x,'M3.4 -8.8Q6.4 -9.4 6 -12.4',HD,0)}};

/* ================= poses ================= */
const NUM='px py rot piv lie sx sy lean crouch sway hx hy hr ax ay bx by az bz as bs atr btr fx fy fr gx gy gr tail look ux uy cx cy'.split(' '),NN=NUM.length;
const rest=(P,R)=>{for(let i=0;i<NN;i++)P[NUM[i]]=0;P.sx=P.sy=1;P.ax=3.2;P.ay=12.6;P.bx=-3.2;P.by=12.6;P.ah=P.bh='r';P.at=P.bt=null;P.az=P.bz=1;P.face=null;P.eyes=null;P.mouth=null;P.sit=0;P.back=0;P.carry=0;P.cx=1;P.cy=-14.5;P.one=0;P.prop=null;return P};
const tri=v=>abs(((v%1)+1)%1*2-1),sm=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
/* walking: feet stand still on the floor while they carry weight (44 units of floor to one turn of ph) */
function gait(P,R,ph,o){const g=R.gait,m=g.m*(o.m||1),d=o.duty||g.duty,len=44/m*d,c=ph*m/TAU,l=(o.lift||g.lift);let k=0;
  for(const f of[0,.5]){const u=((c+f)%1+1)%1;let X,Y=0,r=0;
    if(u<d){const v=u/d;X=len*(.5-v);r=v<.16?-.42*(1-v/.16):v>.72?(v-.72)/.28*.55:0;Y=v>.72?-(v-.72)/.28*1.1:0}
    else{const v=(u-d)/(1-d);X=len*(sm(v)-.5);Y=-1.1*(1-v)-l*sin(v*PI)*(1-.25*v);r=.55*(1-v*1.9);if(r<-.42)r=-.42}
    if(f){P.gx=X+R.st*.55;P.gy=Y;P.gr=r}else{P.fx=X-R.st*.55;P.fy=Y;P.fr=r}k=k}
  const s=sin(c*TAU),b=o.bob==null?g.bob:o.bob;P.py-=b*abs(cos(c*TAU+.5))-b*.25;P.sy*=1+.018*cos(2*c*TAU+1);P.sx*=1-.012*cos(2*c*TAU+1);
  P.lean+=(o.lean==null?g.lean:o.lean)+.02*s;P.sway+=-.1*(R.skirt||1)+.07*sin(2*c*TAU);P.hr+=-.05+.045*sin(c*TAU+.6);P.hy+=.5*cos(2*c*TAU+.4);P.tail+=.42+.16*sin(2*c*TAU-.8);
  const w=o.sw==null?g.sw:o.sw;P.ax=2.2-w*s;P.ay=12-abs(s)*1.4;P.bx=-1.6+w*s;P.by=12-abs(s)*1.4;return s}
const breathe=(P,t,a=1)=>{const s=sin(t*2.2);P.sy*=1+.011*a*s;P.sx*=1-.006*a*s;P.hy-=.28*a*s;P.ay-=.3*a*s;P.by-=.3*a*s;P.tail+=.035*sin(t*1.1)};
const both=(P,x,y,z)=>{P.ax=x;P.ay=y;P.bx=-x;P.by=y;if(z)P.az=P.bz=z};
/* sitting: the seat is 11 units high under a grown-up */
const seat=(P,R,h=1)=>{P.sit=1;P.crouch=R.sitd==null?1.5:R.sitd;P.fx=6.5;P.gx=6;P.fr=-.12;P.gr=-.05;P.sway=.12};
const ANIM={
  idle(P,t,R){breathe(P,t);const s=sin(t*.62);P.px=.7*s;P.lean=.018*s;P.hr=-.03*s+.02*sin(t*.31);P.fx=-.7*s*0;if(R.idle)R.idle(P,t,R)},
  walk(P,t,R,ph,p,o){gait(P,R,ph,o.carrying?{sw:2.5}:{});if(R.walk&&!o.carrying)R.walk(P,t,ph)},
  run(P,t,R,ph){const s=gait(P,R,ph,{m:.86,duty:.27,lift:7,bob:4,lean:.24});P.ax=4.5-7*s;P.ay=7.5;P.bx=.5+7*s;P.by=7.5;P.ah=P.bh='g';P.tail+=.5;P.hr-=.1},
  carry(P,t,R,ph,p,o){if(o.moving!==false)gait(P,R,ph,{sw:0,lean:-.04,bob:1.7});else breathe(P,t);P.ax=.4;P.ay=9.6;P.bx=1.6;P.by=9.6;P.ah=P.bh='g';P.lean-=.05;P.hy-=.4;P.carry=1;P.cy=-19.2+.0*t;P.ax-=.2},
  wipe(P,t){const a=t*9;P.ax=9.2+2.4*cos(a);P.ay=3.6+2.2*sin(a);P.ah='g';P.at='rag';P.bx=-1.4;P.by=8.6;P.lean=.13+.02*cos(a);P.hr=.06;P.px=.8*cos(a);P.look=1;P.tail=.1*sin(a);P.sway=.05*cos(a);P.uy=.3},
  mop(P,t){const a=t*7.2,s=sin(a);P.prop='mop';P.ux=13+7*s;P.uy=0;P.lean=.12+.07*s;P.px=1.6*s;P.sway=-.12*s;P.hr=-.06*s+.05;P.ax=6+3.2*s;P.ay=8.4;P.bx=5.4+2.2*s;P.by=1.2;P.ah=P.bh='g';P.gx=-2;P.fx=1.6;P.tail=.2-.24*cos(a);P.az=P.bz=1},
  dust(P,t){const a=t*11,s=sin(a);P.py=-2.4;P.fy=P.gy=0;P.fr=P.gr=.62;P.fx=-1;P.gx=1;P.lean=.05;P.ax=7+2.4*s;P.ay=-10.4+cos(a);P.ah='g';P.at='duster';P.atr=.55+.42*s;P.az=2;P.bx=-7;P.by=7.6;P.bh='o';P.hr=-.13;P.hy=-.6;P.look=-1;P.tail=-.12+.08*s;P.sway=.06*s},
  kneel(P,t){const a=t*8.5,s=sin(a);P.crouch=6.2;P.fx=6;P.gx=-6;P.gr=1.1;P.gy=-.4;P.lean=.3;P.ax=7.4+1.6*s;P.ay=14.4-1.6*max(0,s);P.bx=9.4-1.6*s;P.by=14.4-1.6*max(0,-s);P.hr=-.1+.03*s;P.look=1;P.tail=-.24;P.sway=-.1},
  shake(P,t){const a=t*9,s=sin(a);P.prop='blanket';P.ux=s;P.uy=cos(a);P.py=-1.2*max(0,s);P.ax=6.6;P.ay=2-5.4*s;P.bx=9;P.by=2.6-5.4*s;P.ah=P.bh='g';P.az=P.bz=1;P.lean=-.05+.06*s;P.hr=-.05*s;P.fr=P.gr=.12*max(0,s);P.tail=.22*cos(a)},
  pour(P,t,R,ph,p){const k=p==null?.5-.5*cos(t*1.6):sm(min(1,p*3));P.ax=9;P.ay=.2-.6*k;P.ah='g';P.at='kettle';P.atr=.62*k;P.bx=7.6;P.by=9.6;P.bh='g';P.bt='glass';P.lean=.05;P.hr=.1;P.look=1;P.tail=.05*sin(t*2)},
  stir(P,t){const a=t*5;P.ax=9+2.2*cos(a);P.ay=7+1.1*sin(a);P.ah='g';P.at='spoon';P.atr=.16*cos(a);P.bx=-4.6;P.by=8.4;P.bh='g';P.bz=1;P.lean=.07+.02*cos(a);P.hr=.07+.03*sin(a*.5);P.look=1;P.tail=.06*cos(a);P.sway=.03*cos(a)},
  clap(P,t){const k=abs(sin(t*7.5)),q=1.6+4.6*k;P.ax=-1.6+q*.7;P.ay=5;P.bx=5+(-q*.4);P.bx=1.6+2.4-q*.9+2;P.by=5;P.ah=P.bh='o';P.az=P.bz=2;P.py=-1.3*k;P.hr=.03*sin(t*7.5);P.tail=.1*k;P.sy=1+.02*k},
  shout(P,t){const k=.5+.5*sin(t*13);P.ax=5.4;P.ay=-6.6;P.ah='o';P.az=2;P.bx=-4.6;P.by=8.6;P.bh='g';P.lean=.13+.02*k;P.hx=.8;P.hy=-.4-.3*k;P.hr=-.09;P.tail=.24;P.sway=-.06;P.mouth=k>.35?'shout':'talk';P.sy=1+.012*k},
  hug(P,t){const s=sin(t*2.4);P.ax=5.2;P.ay=5.4;P.bx=10.4;P.by=8.2;P.az=P.bz=2;P.ah=P.bh='r';P.lean=.12+.03*s;P.hr=.17+.03*s;P.hx=1;P.eyes='joy';P.mouth='smile';P.px=.8*s;P.sway=.04*s},
  sit(P,t,R){seat(P,R);breathe(P,t);P.ax=.6;P.ay=10.4;P.bx=3;P.by=10.4;P.az=P.bz=1;P.hr=.02*sin(t*.7);P.fr+=.1*sin(t*2.2);P.gr+=.1*sin(t*2.2+1.4)},
  /* she lifts the mug, breathes the steam... and somebody shouts. With o.drink nobody does. */
  tea(P,t,R,ph,p,o){const q=p==null?(t/6.5)%1:p,up=o.drink?sm(q*4):sm(q*3.2)*(1-sm((q-.66)*12)),h=o.drink?1-.0*q:0;breathe(P,t,.8);P.ax=.4-3*up*.2;P.ay=8.4-10.2*up;P.bx=3.2;P.by=8.8-9.4*up;P.ah=P.bh='g';P.at='mug';P.az=P.bz=up>.25?2:1;P.hr=.09*up;P.hy=.3*up;
    if(q>.3&&q<.64)P.eyes='joy',P.mouth='smile';if(o.drink&&q>.35){P.eyes='closed';P.mouth=q>.75?'smile':'none'}else if(!o.drink&&q>=.66&&q<.9){P.eyes='wide';P.mouth='o';P.hr=-.09;P.hy=-1.1;P.look=-1;P.sy=1.03}},
  sleep(P,t,R){const s=sin(t*1.5);if(R.sleep)return R.sleep(P,t,R);P.lie=1;P.rot=-1.42;P.piv=R.lie||9;P.crouch=-1;P.hr=.36;P.hx=.6;P.sy=1;P.sx=1+.02*s;P.ax=4;P.ay=-1.6;P.bx=8;P.by=-2.4;P.az=P.bz=2;P.fx=7;P.fy=-5;P.gx=9.5;P.gy=-2;P.fr=.5;P.gr=.5;P.eyes='sleep';P.mouth='sleep';P.tail=-.3},
  doze(P,t,R){const s=sin(t*1.5);seat(P,R);P.sy=1+.016*s;P.hr=.3+.02*s;P.hx=1.4;P.hy=1.2+.4*s;P.ax=.2;P.ay=10.6;P.bx=3;P.by=10;P.eyes='sleep';P.mouth='sleep';P.lean=.05},
  /* in a bed seen from its foot: only the head on the pillow and two hands; X,Y is the edge of the blanket */
  inbed(P,t){P.sy=1+.012*sin(t*1.5);P.hr=.14+.015*sin(t*1.5);P.eyes='sleep';P.mouth='sleep'},
  dance(P,t,R){if(R.dance)return R.dance(P,t,R);const a=t*5.6,s=sin(a),c=abs(cos(a));P.px=3*s;P.py=-2.6*c;P.lean=.09*s;P.hr=-.13*s;P.ax=8+2*s;P.ay=1-6*s;P.bx=-8+2*s;P.by=1+6*s;P.ah=P.bh='o';P.sway=.2*sin(a+.8);P.fx=1+2*max(0,s);P.gx=-1+2*min(0,s);P.fy=-3.4*max(0,s);P.gy=-3.4*max(0,-s);P.fr=.3*max(0,s);P.gr=.3*max(0,-s);P.tail=.34*sin(a-.9);P.eyes='joy';P.mouth='joy'},
  cry(P,t,R){if(R.cry)return R.cry(P,t,R);const s=sin(t*11);P.ax=-2.2;P.ay=-3.2;P.bx=2.2;P.by=-3.2;P.ah=P.bh='g';P.az=P.bz=2;P.hy=1+.4*s;P.hr=.06*sin(t*3);P.py=.3*s;P.lean=.05;P.eyes='cry';P.mouth='cry';P.tail=.04*s},
  tantrum(P,t,R){if(R.tantrum)return R.tantrum(P,t,R);const a=t*15,s=sin(a),c=cos(a);P.lie=1;P.rot=-1.5;P.piv=8.5;P.crouch=-1;P.hr=.2+.06*s;P.hy=.6*c;P.ax=7+1*s;P.ay=-4-6*max(0,s);P.bx=-8;P.by=-3-5*max(0,-s);P.ah=P.bh='g';P.az=2;P.bz=1;P.fx=6*max(0,c)+1;P.fy=-3*max(0,c);P.gx=6*max(0,-c)-1;P.gy=-3*max(0,-c);P.eyes='cry';P.mouth='shout';P.tail=.2*s;P.py=-.8*abs(s)},
  wave(P,t){const s=sin(t*9);breathe(P,t);P.ax=8.4+2.2*s;P.ay=-10.6-.6*abs(s);P.ah='o';P.az=2;P.lean=-.03;P.hr=.08+.03*s;P.tail=.1*s;P.bx=-3.8;P.by=11.6},
  salute(P,t,R,ph,p){const k=p==null?1:sm(p*5);P.ax=lerp(3,3.4,k);P.ay=lerp(12.6,-10.4,k);P.az=k>.4?2:1;P.ah='r';P.bx=-1.4;P.by=13;P.sy=1+.02*k;P.hy=-.8*k;P.hr=-.04;P.lean=-.04;breathe(P,t,.5)},
  tiptoe(P,t,R,ph,p,o){const s=gait(P,R,ph,{m:1,duty:.56,lift:7.6,bob:1.4,lean:.16});P.py-=1.4;P.fr=max(P.fr,.4);P.gr=max(P.gr,.4);P.ax=6.4;P.ay=2.4+1.6*s;P.bx=7.4;P.by=4.6-1.6*s;P.ah=P.bh='r';P.az=P.bz=1;P.hy=1;P.hx=1;P.tail*=.4;P.sway*=.5},
  freeze(P,t,R){if(R.freeze)return R.freeze(P,t,R);P.fx=5;P.fy=-6;P.fr=-.2;P.gr=.25;P.ax=9.6;P.ay=.4;P.bx=-9.4;P.by=2.6;P.ah=P.bh='o';P.lean=.1;P.hr=-.09;P.px=.24*sin(t*17);P.eyes='wide';P.mouth='flat';P.tail=.5},
  shiver(P,t){const s=sin(t*31);P.px=.55*s;P.ax=-3.6;P.ay=6;P.bx=3.6;P.by=6.8;P.az=P.bz=1;P.ah=P.bh='r';P.hy=1.6;P.hr=.02*sin(t*27);P.crouch=.8;P.sy=.985;P.fx=-1.6;P.gx=1.6;P.fr=.1*s;P.gr=-.1*s;P.eyes='sad';P.mouth='tired'},
  bow(P,t,R,ph,p){const k=p==null?.5-.5*cos(t*1.7):sin(clamp(p,0,1)*PI);P.lean=.62*k;P.hr=.2*k;P.ax=-6+3*(1-k);P.ay=6+5*(1-k);P.bx=-8.6*k-3*(1-k);P.by=12-7*k;P.bh='o';P.az=1;P.gx=-3.6*k;P.crouch=1.4*k;P.eyes=k>.5?'closed':null;P.sway=-.3*k;P.tail=-.5*k},
  faint(P,t,R,ph,p){const q=p==null?min(1,(t*.45)%1.6):p,a=sm(q*3),b=sm((q-.38)*2.1),w=sin(q*14)*(1-b);P.ax=lerp(3,-3.6,a);P.ay=lerp(12.6,-9.6,a);P.ah='r';P.az=2;P.bx=-3-6*a;P.by=12.6-3*a-3*b;P.bh='o';P.hr=-.2*a+.45*b;P.lean=-.08*a*(1-b)+.03*w;P.px=1.6*w-4*b;P.rot=-1.5*b;P.piv=9*b;P.lie=b;P.eyes=q>.2?'closed':'wide';P.mouth=b>.9?'sleep':'o';P.fx=2*w+4*b;P.fy=-4*b;P.gx=6*b;P.tail=-.3*b;P.sway=.1*w},
  climb(P,t,R,ph){const c=ph*1.2,s=sin(c);P.ax=4.6;P.ay=-5-4.6*s;P.bx=-3.4;P.by=-5+4.6*s;P.ah=P.bh='g';P.az=P.bz=2;P.fx=-1;P.gx=1;P.fy=-3.4-3*s;P.gy=-3.4+3*s;P.fr=P.gr=.2;P.py=-1+.6*abs(s);P.px=.8*s;P.hr=-.07;P.hy=-.4;P.tail=.1*s;P.look=-1;P.sway=.08*s},
  talk(P,t){breathe(P,t);const a=t*4.2;P.ax=7.2+1.4*sin(a);P.ay=3.4+1.8*cos(a*1.3);P.ah='o';P.bx=-4;P.by=11.4;P.hr=.05*sin(a*.7);P.mouth=sin(t*15)>-.1?'talk':'smile';P.lean=.02*sin(a*.5)},
  point(P,t){breathe(P,t);P.ax=13;P.ay=-1.4;P.ah='p';P.bx=-4.6;P.by=8.4;P.bh='g';P.lean=.06;P.hr=-.02},
  hips(P,t){breathe(P,t);P.ax=4.4;P.ay=8.4;P.bx=-4.4;P.by=8.4;P.ah=P.bh='g';P.as=P.bs=1;P.lean=-.03;P.hr=.03*sin(t*.9)},
  think(P,t){breathe(P,t);P.ax=-1;P.ay=-1.6;P.ah='r';P.az=2;P.bx=5.4;P.by=7.4;P.bz=1;P.hr=.09+.02*sin(t);P.look=-1;P.eyes='half';P.mouth='side'},
  photo(P,t){breathe(P,t,.5);P.at='camera';P.ax=-1.2;P.ay=-6.4;P.bx=5.6;P.by=-5.4;P.ah=P.bh='g';P.az=P.bz=2;P.lean=.09;P.crouch=.8;P.hr=.03;P.gx=-1.4;P.fx=1.4;P.eyes='closed';P.mouth='side'},
  write(P,t){breathe(P,t,.5);P.bt='board';P.bx=5.2;P.by=6.2;P.bh='g';P.at='pencil';P.ax=2.2+1.2*sin(t*9);P.ay=4+.7*sin(t*21);P.ah='g';P.hr=.12;P.look=1;P.az=P.bz=1},
  read(P,t){breathe(P,t,.7);P.at='book';P.ax=.6;P.ay=5.6;P.bx=5.6;P.by=5.6;P.ah=P.bh='g';P.hr=.1;P.look=1},
  hang(P,t){const s=sin(t*6);P.ax=5;P.ay=-11.6;P.bx=3+1.4*s;P.by=-11;P.ah=P.bh='g';P.az=P.bz=2;P.py=-1.6;P.fr=P.gr=.45;P.fx=-.8;P.gx=.8;P.hr=-.13;P.look=-1;P.tail=-.1},
  brush(P,t){const s=sin(t*12);P.crouch=5.4;P.fx=5;P.gx=-6;P.gr=1;P.lean=.3;P.at='brush';P.ax=10+2.6*s;P.ay=10.4;P.bx=6;P.by=12;P.ah='g';P.az=1;P.hr=-.08+.03*s;P.look=1;P.px=.7*s;P.tail=-.2},
  sweep(P,t){const s=sin(t*8);P.crouch=5.6;P.fx=5.4;P.gx=-6;P.gr=1;P.lean=.27;P.at='brushlet';P.ax=6.4+2.4*s;P.ay=13;P.bt='pan';P.bx=12.4;P.by=13.6;P.ah=P.bh='g';P.hr=-.08;P.look=1;P.tail=-.2},
  hose(P,t){const s=sin(t*20);P.at='hose';P.ax=9.4;P.ay=3+.3*s;P.bx=6;P.by=6.4;P.ah=P.bh='g';P.lean=-.05+.01*s;P.gx=-2;P.fx=1.6;P.hr=-.03;P.px=.2*s},
  lantern(P,t){breathe(P,t);P.at='lantern';P.ax=8.6;P.ay=-1.6;P.ah='g';P.atr=.05*sin(t*2);P.az=1},
  cheer(P,t){const c=abs(sin(t*6));P.py=-4*c;P.ax=6.4;P.ay=-11;P.bx=-6.4;P.by=-11;P.az=P.bz=2;P.ah=P.bh='o';P.fr=P.gr=.4*c;P.sy=1+.03*c;P.eyes='joy';P.mouth='joy';P.tail=.2-.4*c;P.sway=.02},
  scoop(P,t){const s=sin(t*7);P.crouch=4.6;P.fx=5;P.gx=-5;P.gr=.9;P.lean=.24;P.at='scoop';P.ax=9+1.4*s;P.ay=9-1.6*s;P.atr=.3+.4*s;P.bx=5;P.by=13;P.ah='g';P.hr=-.06;P.look=1},
  wind(P,t){const a=t*9;P.ax=6+2.2*cos(a);P.ay=6+2.2*sin(a);P.bx=6.4;P.by=6;P.ah=P.bh='g';P.at='coil';P.lean=.05;P.hr=.08;P.look=1},
  fan(P,t){ANIM.idle(P,t,{});const s=sin(t*9);P.ax=5;P.ay=-2+.5*s;P.ah='g';P.at='fan';P.atr=.4*s;P.az=2}
};
ANIM.search=ANIM.kneel;ANIM.lie=ANIM.sleep;ANIM.nap=ANIM.doze;ANIM.push=function(P,t){const s=sin(t*6);P.ax=12;P.ay=2;P.bx=11;P.by=4;P.ah=P.bh='o';P.lean=.24+.03*s;P.gx=-6;P.gr=.4;P.fx=1;P.hr=-.1};
ANIM.bye=ANIM.wave;ANIM.giggle=function(P,t){const s=sin(t*14);P.ax=-1;P.ay=-2;P.az=2;P.bx=3;P.by=8;P.py=-.5*abs(s);P.hr=.08;P.eyes='joy';P.mouth='smile'};

/* ================= things in hands =================
   Painted round the fist at 0,0, upright. [w,h,ax,ay,painter] */
const steel='#B9C6D2',woodc='#C98350';
const pole=(x,y0,y1,w,c)=>S(x,K.rd(-w/2,y0,w,y1-y0,w/2),[-w/2,y0,w,y1-y0],c,{side:1,lw:.9,rim:0,under:0});
const TOOL={
  rag:[16,14,8,5,x=>S(x,'M-5.6 -1C-3 -3.4 3.4 -3.2 5.8 -.8C6.8 2.4 5 5.4 6.2 7.4Q3 5.6 1.4 7.8Q-1 5.8 -3.4 7.6Q-4.4 5 -6 5C-5 3 -6.6 1.4 -5.6 -1z',[-6.6,-3.4,13.4,11.2],'#8ED0D6',{lw:1.05,tex(){K.folds(x,[[-2,-2,-4,7,1.6],[2,-2,3.4,7,1.6]],'#8ED0D6',.5);K.stitch(x,'M-5 4.6Q0 3 5.4 5')}})],
  duster:[20,30,10,25,x=>{pole(x,-10,5,1.8,woodc);for(const[a,b,r]of[[-3.6,-13,3],[3.6,-13,3],[-2.8,-17.4,3],[2.8,-17.4,3],[0,-20.4,3],[0,-14.6,3.6]])el(x,a,b,r+.95,r+1.1,INK);
    for(const[a,b,r,c]of[[-3.6,-13,3,'#EE7FA2'],[3.6,-13,3,'#E4668E'],[-2.8,-17.4,3,'#F79DB9'],[2.8,-17.4,3,'#EE7FA2'],[0,-20.4,3,'#FFB3C9'],[0,-14.6,3.6,'#F58FB0']])el(x,a,b,r,r+.2,rad(x,a-r*.4,b-r*.5,r*1.7,[0,lt(c,.4)],[1,dk(c,.14)]));
    L(x,'M-1.4 -19.6L-.2 -11M1.8 -18.4L.4 -11M-4.6 -14.6L-1 -10.6M4.6 -14.4L1 -10.6','rgba(255,250,240,.6)',.6);rr(x,-1.8,-10.8,3.6,2,.8,'#F2C14E',INK,.8)}],
  spoon:[8,24,4,8,x=>{pole(x,-7,11,1.7,'#D9A066');S(x,'M-2.2 12C-2.2 9.6 2.2 9.6 2.2 12C2.2 15 -2.2 15 -2.2 12z',[-2.2,10,4.4,4.6],'#D9A066',{lw:.9})}],
  kettle:[24,22,10,8,x=>{L(x,'M-3.4 3.4C-5 -4.6 5 -4.6 3.6 3.4',INK,2.7);L(x,'M-3.4 3.4C-5 -4.6 5 -4.6 3.6 3.4','#7A5038',1.5);S(x,'M-5.4 5C-6.8 10.4 -5 12.6 -4 12.8H4.6C5.8 12.4 7 10.6 6 6.4L10.6 3.2L9.4 2L4.8 4C2 2.6 -3 2.4 -5.4 5z',[-6.6,2.4,17,10.4],'#E4576F',{rim:.7});L(x,'M-4.4 6.4Q-5 9 -4.2 10.8','rgba(255,255,255,.8)',1.1);bead(x,0,2.8,1,'#FFE19A');for(const[a,b]of[[-1,8],[2.4,7],[1.4,10.6]])el(x,a,b,.8,.8,'#fff6ee')}],
  glass:[12,14,6,8,x=>{S(x,'M-3 -5.4H3L2.6 3H-2.6z',[-3,-5.4,6,8.4],'#D8954A',{fill:lin(x,-3,0,3,0,[0,'#F3C27C'],[.5,'#C9742E'],[1,'#8E4A1E']),lw:.9});L(x,'M-1.8 -4.4L-1.6 1.6','rgba(255,255,255,.8)',.7);rr(x,-3.4,-1,6.8,4.6,1,K.metal?lin(x,-3.4,0,3.4,0,[0,'#8D9AA6'],[.35,'#F2F6F8'],[1,'#7C8894']):steel,INK,.9);L(x,'M3.4 0C6.2 0 6 3 3.4 3',INK,1.1);L(x,'M-2 1.2h4','rgba(90,80,110,.5)',.5)}],
  mug:[16,14,7,8,x=>{L(x,'M3.6 -3.4C7.6 -3.8 7.4 2.2 3.4 1.8',INK,2.9);L(x,'M3.6 -3.4C7.6 -3.8 7.4 2.2 3.4 1.8','#FFF6E6',1.3);S(x,'M-4 -5.2L-3 -4.6L-2.4 -5.2H4C4.2 -1 4 2 3.2 3.6H-3.2C-4 2 -4.2 -1 -4 -5.2z',[-4.2,-5.2,8.4,8.8],'#FFF6E6',{dark:.18});F(x,heart(-.2,-.6,1.6),'#F45F8A');L(x,'M-3.4 -5.2H3.6','#8E4A1E',.9)}],
  suitcase:[30,26,15,3,x=>{L(x,'M-4 4C-4 -1.6 4 -1.6 4 4',INK,2.8);L(x,'M-4 4C-4 -1.6 4 -1.6 4 4','#7A4A32',1.5);S(x,K.rd(-12,3.4,24,17,3),[-12,3.4,24,17],'#C98350',{tex(){K.fibres(x,-12,3.4,24,17,SN.rng(3),'h',.08);for(const a of[-8.4,6])rr(x,a,3,2.6,18,0,'rgba(110,56,40,.55)')}});for(const[a,b]of[[-12,3.4],[9,3.4],[-12,17.4],[9,17.4]])rr(x,a,b,3,3,.8,'#E9B04F',INK,.6);rr(x,-1.8,5.6,3.6,2.4,.6,'#F2C777',INK,.7);
    x.save();x.translate(1.6,14);x.rotate(-.12);rr(x,-4.4,-2.4,8.4,5,.6,'#8ED0D6','#4F8F99',.5);F(x,'M-3.6 2L-1.4 -1L.2 .8L1.4 -.6L3.4 2z','#fffaf0');x.restore()}],
  camera:[20,16,10,9,x=>{S(x,K.rd(-6.4,-5.4,12.8,9,1.8),[-6.4,-5.4,12.8,9],'#4A4458',{lw:1.1,rim:.35});rr(x,-3,-7.4,5,2.6,.8,'#6B647C',INK,.9);rr(x,-6,-3.4,12,2.2,0,'#8A6A54');el(x,.4,-.8,3.6,3.6,rad(x,-.6,-2,5,[0,'#C8CEDA'],[1,'#6B7082']),INK,1);el(x,.4,-.8,2.3,2.3,rad(x,-.2,-1.6,3,[0,'#8FC5DE'],[.6,'#2E4A78'],[1,'#1B1B38']));el(x,-.4,-1.7,.7,.6,'#fff');rr(x,3.6,-4.8,1.9,1.2,.3,'#FFE9A8',INK,.4)}],
  board:[18,20,5,10,x=>{x.rotate(.1);S(x,K.rd(-5,-9,13,16.4,1.2),[-5,-9,13,16.4],'#B97A4E',{lw:1.05});rr(x,-3.8,-7.2,10.6,13.4,.4,'#FFFDF4','#C9B3A6',.4);for(let i=0;i<4;i++)L(x,`M-2.6 ${-4+i*2.4}h${i===3?4:8}`,'rgba(74,31,61,.45)',.55);F(x,heart(5,4.4,1),'#F45F8A');rr(x,-1,-10,5,2.4,.8,steel,INK,.8)}],
  pencil:[8,16,4,9,x=>{x.rotate(-.5);S(x,'M-.9 -8H.9V3L0 5.4L-.9 3z',[-.9,-8,1.8,13.4],'#FFC936',{lw:.75,rim:0,under:0});rr(x,-.9,-8.4,1.8,1.8,.5,'#F58FB4',INK,.6)}],
  book:[24,18,9,9,x=>{S(x,'M-7 -6.4Q-2.4 -8 2.4 -6Q7.6 -8 12 -6.4V4Q7.6 2.6 2.4 4.4Q-2.4 2.6 -7 4z',[-7,-8,19,12.4],'#7B5AA6',{lw:1.1});F(x,'M-6 -6.6Q-2 -7.8 2.4 -5.4V3.2Q-2 1.6 -6 2.8zM11 -6.6Q7 -7.8 2.4 -5.4V3.2Q7 1.6 11 2.8z','#FFFDF4');L(x,'M2.4 -5.4V3.4M-4.6 -4.4q3 -.6 5.4 .5M-4.6 -2.2q3 -.6 5.4 .5M4 -3.9q2.6 -1.1 5.4 -.5M4 -1.7q2.6 -1.1 5.4 -.5','rgba(74,31,61,.4)',.5)}],
  brush:[16,12,8,4,x=>{S(x,K.rd(-6,-.6,12,3.6,1.6),[-6,-.6,12,3.6],'#5E9BC4',{lw:1});for(let i=0;i<7;i++)L(x,`M${-5+i*1.66} 3.2v3`,i%2?'#F3EBDD':'#E6CDB0',1.5);L(x,'M-5.6 3H5.6',INK,.7)}],
  brushlet:[14,20,7,7,x=>{x.rotate(-.6);pole(x,-6,3,1.9,'#E4576F');S(x,'M-3 3H3L3.8 9Q0 10 -3.8 9z',[-3.8,3,7.6,6.8],'#F2D29A',{lw:.95});L(x,'M-1.6 4.4L-2 8.6M.2 4.4V9M1.8 4.4L2.2 8.6','#B98A4A',.6)}],
  pan:[20,14,5,7,x=>{pole(x,-6,0,2,'#2FA9AE');S(x,'M-3.6 -.4H11L13.4 5.4H-4.4z',[-4.4,-.4,17.8,5.8],'#2FA9AE',{lw:1.05});F(x,'M-2.4 1H10L11.6 4.2H-3z','rgba(20,70,90,.35)')}],
  scoop:[14,18,5,6,x=>{pole(x,-4,3,2,'#F07F5A');S(x,'M-3.2 3H4C6 6 5 9.6 .6 9.8C-3.8 9.6 -5 6 -3.2 3z',[-4.6,3,10,7],steel,{lw:1})}],
  coil:[20,20,7,7,x=>{for(const[r,c]of[[5.6,INK],[4.2,INK]])el(x,3,3,r,r*.86,null,c,3);for(const r of[5.6,4.2])el(x,3,3,r,r*.86,null,'#7B5AA6',1.6);L(x,'M7 7Q10 9 9 12',INK,2.6);L(x,'M7 7Q10 9 9 12','#7B5AA6',1.4)}],
  hose:[26,18,6,8,x=>{L(x,'M-5 8Q-6 1 1 .6',INK,4);L(x,'M-5 8Q-6 1 1 .6','#5AA85C',2.6);S(x,'M0 -2H9L11 -2.8V3L9 2.2H0z',[0,-2.8,11,5.8],'#F2C14E',{lw:1})}],
  lantern:[20,28,10,3,x=>{L(x,'M-4 5C-4 -1.4 4 -1.4 4 5',INK,1.5);S(x,'M-3.6 7L-2 3.6H2L3.6 7z',[-3.6,3.6,7.2,3.4],'#D9A441',{lw:.95});rr(x,-4,7,8,10,1.4,rad(x,0,12,8,[0,'#FFF6D0'],[.5,'#FFD773'],[1,'#F0A03C']),INK,1.05);F(x,'M0 8.8C2 11.4 1.6 14.8 0 15.2C-1.6 14.8 -2 11.4 0 8.8z','#FF8A3C');L(x,'M-2.6 8.4v6.6','rgba(255,255,255,.8)',.8);rr(x,-4.8,16.6,9.6,2.8,.9,'#D9A441',INK,1)}],
  candle:[12,18,6,13,x=>{rr(x,-4.6,1.6,9.2,2,1,'#F2C777',INK,.9);rr(x,-1.6,-4.6,3.2,6.6,.8,'#FFFAF0',INK,.9);F(x,'M0 -11.6C2.4 -8.6 2 -5.8 0 -5.4C-2 -5.8 -2.4 -8.6 0 -11.6z','#FFB03A');F(x,'M0 -9.4C1.1 -7.6 1 -6.2 0 -5.9C-1 -6.2 -1.1 -7.6 0 -9.4z','#FFF6D0')}],
  megaphone:[26,22,7,11,x=>{x.rotate(-.12);L(x,'M-.4 1V5',INK,2.8);S(x,'M-4 -2.6L2 -3L12.6 -8.4C14.6 -4 14.6 2.4 12.6 6.6L2 1.6L-4 1.4z',[-4,-8.4,18.4,15],'#FFF6E6',{dark:.2});S(x,'M12.4 -8.4C15.2 -8 15.8 5.8 12.4 6.6C10.6 5 10.4 -6.4 12.4 -8.4z',[10.6,-8.4,5,15],'#E4475D',{lw:1.05});rr(x,-5.6,-3.4,2.6,5.4,1,'#E4475D',INK,1);path(x,'M4 -4L4.4 2.7',null,'#E4475D',1.6)}],
  script:[14,18,6,9,x=>{x.rotate(.12);S(x,K.rd(-4.6,-8,9.6,13.4,.8),[-4.6,-8,9.6,13.4],'#FFFDF4',{lw:1});for(let i=0;i<5;i++)L(x,`M-2.8 ${-5.4+i*2}h${i%2?5:6}`,'rgba(74,31,61,.45)',.55);rr(x,-4.6,-8,1.8,13.4,.4,'#E4475D')}],
  umbrella:[52,46,26,36,x=>{pole(x,-30,5,1.4,'#7A5038');L(x,'M0 4.6q0 3 2.6 2.4','#7A5038',1.6);const d='M-23 -20C-20 -34 20 -34 23 -20Q19 -23 15.4 -19.8Q11 -23.6 7.6 -19.8Q3.6 -23.6 0 -19.8Q-3.6 -23.6 -7.6 -19.8Q-11 -23.6 -15.4 -19.8Q-19 -23 -23 -20z';S(x,d,[-23,-33,46,14],'#5E8FB4',{tex(){L(x,'M0 -31Q-9 -28 -7.6 -19M0 -31Q-17 -29 -15.4 -19M0 -31Q9 -28 7.6 -19M0 -31Q17 -29 15.4 -19',dk('#5E8FB4',.4),.7)}});pole(x,-34,-31,1.4,'#F2C777')}],
  fan:[24,20,12,16,x=>{const n=7;for(let i=0;i<n;i++){const a=-1.15+i*2.3/n,b=-1.15+(i+1)*2.3/n,r=14;S(x,`M0 1L${sin(a)*r} ${-cos(a)*r}Q${sin((a+b)/2)*r*1.12} ${-cos((a+b)/2)*r*1.12} ${sin(b)*r} ${-cos(b)*r}z`,[-13,-15,26,16],i%2?'#F7C6D3':'#F9E3D8',{lw:.7,rim:.2,under:.1})}el(x,0,0,1.3,1.3,'#F2C14E',INK,.8)}],
  tray:[34,16,17,4,x=>{S(x,'M-14 0H14Q13 3.4 9.4 3.4H-9.4Q-13 3.4 -14 0z',[-14,0,28,3.4],steel,{lw:1.05});L(x,'M-11.6 .9H10','rgba(255,255,255,.9)',.7)}],
  phone:[10,16,5,9,x=>{S(x,K.rd(-2.8,-7.4,5.8,10.6,1.3),[-2.8,-7.4,5.8,10.6],'#3A3550',{lw:.95});rr(x,-2,-6.2,4.2,7.8,.5,'#9FD8EA')}],
  whistle:[10,8,5,4,x=>{S(x,'M-3.6 -1.6H2.6V.2C2.8 3 -1.6 3.4 -1.8 .4H-3.6z',[-3.6,-1.6,6.4,5],'#F2C777',{lw:.9})}],
  flag:[22,20,3,15,x=>{pole(x,-12,5,1.4,woodc);S(x,'M.8 -12Q5 -14 9 -12T17 -12V-4Q13 -2.4 9 -4T.8 -4z',[.8,-13,16.2,10],'#E4475D',{lw:1})}],
  notebook:[16,18,6,9,x=>{x.rotate(.08);S(x,K.rd(-4.6,-7.4,10,13,1),[-4.6,-7.4,10,13],'#2FA9AE',{lw:1.05});rr(x,-3.2,-6,7.6,10.4,.4,'#FFFDF4');for(let i=0;i<4;i++)L(x,`M-2 ${-4+i*2.2}h5`,'rgba(74,31,61,.45)',.5);for(let i=0;i<4;i++)el(x,-3+i*2.2,-7.4,.6,.9,steel,INK,.4)}],
  cactus:[20,26,10,18,x=>{K.path(x,'M-4.6 1H4.6L3.6 7H-3.6z','#DC7F52',INK,1);S(x,'M-3.6 1C-4.4 -5 -3.4 -11 0 -11C3.4 -11 4.4 -5 3.6 1z',[-4,-11,8,12],'#5AA85C',{lw:1.05});S(x,'M-3.4 -3.4C-7.6 -2.8 -8 -7 -6.6 -8C-5 -8.4 -5.4 -5.6 -3.4 -6z',[-8,-8.2,5,5.4],'#5AA85C',{lw:.95});L(x,'M-1.4 -8.6l-.6 -.8M1.4 -6.6l.9 -.6M-1 -3.8l-.8 -.5M1.6 -2l.9 -.4M0 -9.4v-1','#EAF6D8',.55);flower(x,.6,-11.6,2.3,'#F58FB4');rr(x,-5.4,-.4,10.8,2.4,.8,'#F0A070',INK,.95)}],
  steam:[10,16,5,14,x=>{soft(x,'M0 0C-3 -4 2.6 -6 .4 -11','#ffffff',2,.8)}]
};
const PROP={
  mop:[26,48,13,42,x=>{pole(x,-40,-3,1.9,'#D9A066');rr(x,-1.4,-41,2.8,3,1.2,'#F45F8A',INK,.8);const d='M-2.4 -5.4H2.4C6 -4.6 9 -2 10.6 2Q8.6 3.6 7.2 1.8Q5.8 4 4 2.2Q2.4 4.4 .4 2.4Q-1.4 4.4 -3.2 2.2Q-5 4 -6.8 1.8Q-8.6 3.6 -10.6 2C-9 -2 -6 -4.6 -2.4 -5.4z';S(x,d,[-10.6,-5.4,21.2,9],'#F7F2FA',{dark:.22,tex(){for(let i=-4;i<5;i++)L(x,`M${i*.5} -5Q${i*1.3} -1 ${i*2.2} 3`,i%2?'rgba(120,100,160,.35)':'rgba(255,255,255,.8)',.8)}});rr(x,-3,-7.4,6,2.8,1,'#2FA9AE',INK,.95)}],
  blanket:[34,30,17,4,x=>{K.cloth(x,-12,-1,24,20,{col:'#5C9BD8',pattern:'check',step:4,hem:'wave',folds:3,flare:1.6,ink:1,lw:1.15})}]
};
/* ================= things on heads =================  0,0 = middle of the head, 12 = its half width */
const HAT={
  nightcap:x=>{S(x,'M-12.4 -4C-12 -12 -6 -16.6 .4 -16.4C8 -17.4 15 -12 17.6 -3.4C14.6 -5 12 -5.6 11 -5.6Q0 -10.6 -12.4 -4z',[-12.6,-17,30,13.4],'#8FC0E6',{tex(){for(let i=0;i<5;i++)L(x,`M${-9+i*5} -16.6Q${-10+i*5.6} -10 ${-8+i*5.4} -4`,'rgba(255,250,240,.65)',1.3)}});S(x,'M-13.4 -2.6Q0 -10.4 13.4 -2.6L12.8 -6Q0 -13.6 -12.8 -6z',[-13.4,-12,26.8,9.4],'#FFFAF0',{lw:1.1});tufts(x,15.6,-4,19.4,-1,3,2.2,'#FFFAF0')},
  santa:x=>{S(x,'M-12.4 -5C-11 -14 -5 -19 2 -18.4C9 -18 15 -13 17 -5C13 -8 12 -8 11 -6Q0 -11 -12.4 -5z',[-12.6,-19,30,14],'#E0384F',{});tufts(x,-13,-4.4,13,-4.4,8,2.3,'#FFFAF0');el(x,17,-3.6,3.2,3.2,rad(x,16,-5,4.6,[0,'#fff'],[1,'#DCD2EA']),INK,1)},
  knit:x=>{S(x,'M-12.8 -4.4C-13 -13.4 -7 -17.6 0 -17.6C7 -17.6 13 -13.4 12.8 -4.4Q0 -9.4 -12.8 -4.4z',[-13,-17.6,26,13.4],'#E3A93B',{tex(){for(let r=0;r<5;r++)for(let q=-9;q<9;q++)L(x,`M${q*1.6+(r%2)*.8} ${-16+r*2.4}l.5 1.4l.5 -1.4`,'rgba(255,248,225,.45)',.45)}});S(x,'M-13.6 -2.2Q0 -8.4 13.6 -2.2L13 -6.6Q0 -12.4 -13 -6.6z',[-13.6,-10,27.2,8],'#C4683F',{lw:1.1,tex(){for(let q=-12;q<13;q+=1.6)L(x,`M${q} -12V0`,'rgba(255,240,215,.35)',.6)}});tufts(x,-2.4,-18.6,2.6,-18.6,3,2.6,'#FFF1DC')},
  pirate:x=>{S(x,'M-15.4 -4.4C-13 -8 -9.4 -17 0 -17.4C9.4 -17 13 -8 15.4 -4.4Q8 -9 0 -9Q-8 -9 -15.4 -4.4z',[-15.4,-17.4,30.8,13],'#3A3550',{rim:.4});L(x,'M-14.4 -5.6Q-8 -10.4 0 -10.4Q8 -10.4 14.4 -5.6','#F2C777',.9);el(x,0,-13.2,2.1,1.9,'#fffaf0');rr(x,-1.2,-12,2.4,1.5,.4,'#fffaf0');el(x,-.8,-13.3,.5,.6,'#3A3550');el(x,.8,-13.3,.5,.6,'#3A3550')},
  party:x=>{S(x,'M-6 -10.4L1.6 -25L7 -9.4Q.6 -12.6 -6 -10.4z',[-6,-25,13,15],'#2FA9AE',{tex(){for(const[a,b]of[[-2,-13],[2,-16],[3.6,-12],[.6,-20]])el(x,a,b,1,1,'#FFE19A')}});tufts(x,.2,-25,3.2,-25,3,1.8,'#F45F8A')},
  crown:x=>{S(x,'M-8.4 -9L-9.6 -17.4L-4.6 -13.4L0 -19.6L4.6 -13.4L9.6 -17.4L8.4 -9Q0 -12.4 -8.4 -9z',[-9.6,-19.6,19.2,10.6],'#F2C14E',{rim:.8});for(const[a,b,c]of[[0,-13.6,'#D8344F'],[-5.4,-12.4,'#2FA9AE'],[5.4,-12.4,'#2FA9AE']])bead(x,a,b,1.05,c);for(const[a,b]of[[-9.6,-17.4],[0,-19.6],[9.6,-17.4]])bead(x,a,b,1,'#FFF1C4')},
  chef:x=>{for(const p of[1.1,0]){for(const[a,b,r]of[[-6,-16,5],[6,-16,5],[0,-18.4,6]])el(x,a,b,r+p,r*.86+p,p?INK:rad(x,a-1.4,b-2,r*1.6,[0,'#fff'],[1,'#E3D9EC']))}S(x,'M-9 -15Q0 -17.4 9 -15L9.4 -7.8Q0 -11.4 -9.4 -7.8z',[-9.4,-16,18.8,8.4],'#FFFDF8',{dark:.14})},
  cone:x=>HAT.party(x),
  ushanka:x=>{for(const s of[-1,1])S(x,`M${s*9.6} -6C${s*15} -5 ${s*15.4} 5 ${s*12.4} 8.6C${s*9.6} 7 ${s*9.4} -1 ${s*9.6} -6z`,[s>0?9:-15.4,-6,6.4,14.6],'#7A5038',{});S(x,'M-12.6 -5C-13 -13.6 -8 -17 0 -17C8 -17 13 -13.6 12.6 -5Q0 -9.4 -12.6 -5z',[-13,-17,26,12],'#5E7C8C',{});S(x,'M-13 -3.6Q0 -8.8 13 -3.6L12 -10.6Q0 -15.4 -12 -10.6z',[-13,-13,26,10],'#8A6048',{tex(){for(let i=0;i<60;i++){const a=-12+(i*7.3)%24,b=-12+(i*3.1)%9;L(x,`M${a} ${b}l.5 1.4`,'rgba(255,235,205,.35)',.45)}}})},
  sailor:x=>{S(x,'M-11 -9C-13 -14 -8 -17 0 -17C8 -17 13 -14 11 -9Q0 -13 -11 -9z',[-12,-17,24,8],'#FFFDF8',{dark:.16});S(x,'M-11.6 -5.6Q0 -10.4 11.6 -5.6L11 -9.6Q0 -13.8 -11 -9.6z',[-11.6,-12,23.2,6.4],'#2E4A78',{lw:1.1})},
  beanie:x=>HAT.knit(x)
};
const TACHE=[null,
  x=>S(x,'M0 -.8C-1.4 -2.4 -4 -2.4 -5.4 -.8C-6.6 .6 -8 .8 -9 0C-8.6 2.6 -4 3.6 0 1.2C4 3.6 8.6 2.6 9 0C8 .8 6.6 .6 5.4 -.8C4 -2.4 1.4 -2.4 0 -.8z',[-9,-2.4,18,5.6],'#4A3026',{lw:.9}),
  x=>S(x,'M0 -1.4C-2 -2.4 -6 -1.8 -7 2.4C-4.6 1.4 -2.4 2.8 0 1.4C2.4 2.8 4.6 1.4 7 2.4C6 -1.8 2 -2.4 0 -1.4z',[-7,-2.4,14,5.2],'#8A4A2A',{lw:.9}),
  x=>S(x,'M-5.4 -.8Q0 -2.8 5.4 -.8L5 1.4Q0 -.2 -5 1.4z',[-5.4,-2,10.8,3.4],'#2E2430',{lw:.9}),
  x=>S(x,'M0 -1.2C-2.6 -2.6 -6 -1.4 -7.6 -4.4C-10 -3.4 -8.8 .8 -5.4 1.4C-3 1.8 -1 1.6 0 .8C1 1.6 3 1.8 5.4 1.4C8.8 .8 10 -3.4 7.6 -4.4C6 -1.4 2.6 -2.6 0 -1.2z',[-9.4,-4.4,18.8,6.2],'#B86A2E',{lw:.9}),
  x=>S(x,'M0 -1.6C-3 -3 -7.4 -2 -8 1.8C-7.6 5 -4.6 5.6 -3.6 3.8C-2.6 5.2 -1 4.6 0 3C1 4.6 2.6 5.2 3.6 3.8C4.6 5.6 7.6 5 8 1.8C7.4 -2 3 -3 0 -1.6z',[-8,-3,16,8.4],'#A79C94',{lw:.9})];

/* ================= putting a person together ================= */
const now=()=>SN.cast.clock==null?performance.now()/1000:SN.cast.clock;
const TIERS=[1.4,2,2.75,3.6,4.8,6.4,8.6,11];
const tierOf=q=>{for(const t of TIERS)if(t>=q*.94)return t;return 11};
/* handles are kept here; SN.spr owns the pictures and repaints one that was thrown out */
const bank={};
function part(id,tier,key,w,h,ax,ay,fn){const a=bank[id]||(bank[id]={}),b=a[tier]||(a[tier]=Object.create(null));return b[key]||(b[key]=SN.spr('cast/'+id+'/'+key+'@'+tier,w,h,ax,ay,fn,tier))}
const tool=(tier,k)=>{const t=TOOL[k];return t&&part('tool',tier,k,t[0]+4,t[1]+4,t[2]+2,t[3]+2,t[4])};
const shadow=()=>SN.spr('cast/shadow',40,16,20,8,x=>K.contact(x,0,0,19,7,.5),2);

const memo=new Map(),P={from:null};
/* smooth change from one anim to the next, and the paper turning round when the direction changes */
function blend(id,anim,X,Y,dir,ph,t){let m=memo.get(id);
  if(!m){m={anim,X,Y,t:-9,dir,ds:dir,ph,at:-9,v:new Float64Array(NN),f:new Float64Array(NN),moved:-9,hx:1,hy:0,said:0};memo.set(id,m)}
  const dt=t-m.t,near=abs(X-m.X)+abs(Y-m.Y)<26;m.snap=!(dt>0&&dt<.3&&near);
  if(m.snap){m.at=-9;m.ds=dir;m.anim=anim;m.moved=ph!==m.ph?t:-9;if(!(dt===0&&near)){m.hx=1;m.hy=0}}
  else{if(anim!==m.anim){m.anim=anim;m.at=t;m.f.set(m.v)}
    if(m.ph!==ph)m.moved=t;const d=hypot(X-m.X,Y-m.Y);if(d>.05){const k=min(1,dt*10);m.hx=lerp(m.hx,abs(X-m.X)/d,k);m.hy=lerp(m.hy,(Y-m.Y)/d,k)}
    if(m.ds!==dir){const s=dt/.11*2;m.ds=dir>m.ds?min(dir,m.ds+s):max(dir,m.ds-s)}}
  m.X=X;m.Y=Y;m.t=t;m.ph=ph;return m}

/* two bones from sx,sy to tx,ty; the elbow or knee goes towards hint. Answer in B */
const B={ex:0,ey:0,a:0,b:0,k:1,hx:0,hy:0};
function bones(sx,sy,tx,ty,l1,l2,gx,gy,force){let dx=tx-sx,dy=ty-sy,d=hypot(dx,dy)||.01;const L=l1+l2;B.k=1;
  if(d>L){B.k=min(1.2,d/L);const q=L*B.k/d;if(q<1){dx*=q;dy*=q;d*=q}l1*=B.k;l2*=B.k}
  const mn=abs(l1-l2)+.6;if(d<mn){dx*=mn/d;dy*=mn/d;d=mn}
  const c=clamp((l1*l1+d*d-l2*l2)/(2*d),-l1,l1),h=sqrt(max(0,l1*l1-c*c)),ux=dx/d,uy=dy/d;let nx=-uy,ny=ux;
  if(force?force<0===(nx*gx+ny*gy>0):nx*gx+ny*gy<0){nx=-nx;ny=-ny}
  B.ex=sx+ux*c+nx*h;B.ey=sy+uy*c+ny*h;B.a=atan2(B.ey-sy,B.ex-sx);B.hx=sx+dx;B.hy=sy+dy;B.b=atan2(B.hy-B.ey,B.hx-B.ex)}
function put(x,s,X,Y,r,sx,sy){x.save();x.translate(X,Y);if(r)x.rotate(r);if(sx!==1||sy!==1)x.scale(sx,sy);SN.put(x,s,0,0);x.restore()}

function drawArm(x,id,R,T,side,tier,t,o){const a=side==='a',f=a?1:-1,u=R.u,sx=R.sh[0]*f,sy=R.sh[1],A=(a&&R.arm1a)||R.arm1,l1=R.arm[0],l2=R.arm[1];
  bones(sx,sy,sx+(a?P.ax:P.bx)*u,sy+(a?P.ay:P.by)*u,l1,l2,f*.62,.78,a?P.as:P.bs);
  const tp=part(id,tier,'up'+T,l1+12,12,6,6,z=>A.top(z,l1)),k=(a?P.ah:P.bh)||'r',lw=part(id,tier,'lo'+k+T,l2+20,20,7,10,z=>A.low(z,l2,k)),tl=a?P.at:P.bt;
  const c=cos(B.b),s=sin(B.b),hx=B.hx+c*2.6,hy=B.hy+s*2.6;
  if(tl){const ts=tool(tier,tl);if(ts)put(x,ts,hx,hy,a?P.atr:P.btr,1,1);if(tl==='mug'&&(o.drink||P.eyes==='joy')||o.steam&&tl==='mug'){const sp=tool(tier,'steam');for(const q of[0,.5]){const v=((t*.42+q)%1);SN.put(x,sp,hx-1+q*3,hy-6-v*7,{a:sin(v*PI)*.8,sx:1,sy:.7+v*.4})}}}
  if(P.held===side)held(x,o,hx,hy+2.4);
  put(x,tp,sx,sy,B.a,B.k,1);
  /* the thumb looks forward and up */
  const flip=a?(c<-.3?-1:1)*(R.thumb||1):(c<-.2||s>.6?-1:1);
  put(x,lw,B.ex,B.ey,B.b,B.k,flip)}
const held=(x,o,X,Y)=>{x.save();x.translate(X,Y);if(o.dir<0)x.scale(-1,1);SN.items.held(x,o.hold,0,0);x.restore()};
const SMALL={mug:1,bottle:1,scarf:1,glass:1,glasses:1,tea:1,cup:1,ornament:1,egg:1,sock:1,bear:1,water:1,moustache:1,key:1,candle:1,letter:1,phone:1,ticket:1,note:1,lantern:1,find:1,fuse:1};
const TWO={idle:1,walk:1,run:1,tiptoe:1,carry:1};
const ALIAS={mop:'mop',blanket:'blanket'};

function draw(x,who,X,Y,o){o=o||{};let R=RIG[who]||RIG.guest1||RIG.dasha;const id=who,of=o.outfit||NONE,k=(o.k||1)*(R.k||1),t=o.t==null?now():o.t,dir=o.dir<0?-1:1,ph=o.ph||0;
  if(who==='violetta'&&(o.disguise||of.disguise))return disguise(x,o.disguise||of.disguise,X,Y,o);
  const M=x.getTransform(),tier=tierOf(hypot(M.a,M.b)*k);
  let anim=o.anim||'idle';if(!ANIM[anim])anim='idle';
  const m=blend(o.id||who,anim,X,Y,dir,ph,t),tt=t+R.off;
  /* ----- the pose ----- */
  rest(P,R);P.held='';const hold=o.hold&&(o.hold.k||o.hold),small=hold&&SMALL[hold],big=hold&&!small&&TWO[anim];
  OPT.moving=m.snap?o.mv!==0:t-m.moved<.12;OPT.carrying=!!hold;OPT.drink=o.drink;
  ANIM[anim](P,tt,R,ph,o.p==null?null:o.p,OPT);
  if(big&&anim!=='carry'){const c=abs(sin(ph*R.gait.m));P.ax=.2;P.ay=9.6;P.bx=1.6;P.by=9.6;P.ah=P.bh='g';P.at=P.bt=null;P.az=P.bz=1;P.carry=1;P.cy=-19.2;if(anim!=='idle')P.lean-=.1;P.hy-=.3*c}
  else if(small&&TWO[anim]){P.ax=4.6;P.ay=5.6;P.ah='g';P.at=null;P.az=1;P.held='a';P.carry=0}
  else if(small&&!P.at){P.held='a';P.ah='g'}
  if(o.sit&&!P.sit){const c=P.crouch;seat(P,R);P.crouch=max(c,P.crouch)}
  if(o.tool){if(PROP[o.tool]){if(P.prop!==o.tool&&TWO[anim]){P.at=null}}else if(P.at&&!TWO[anim])P.at=o.tool;else if(!P.held){P.at=o.tool;P.ah='g';if(TWO[anim]||anim==='sit'||anim==='talk'){const H=R.hold&&R.hold[o.tool]||CARRY[o.tool]||CARRY._;P.ax=H[0];P.ay=H[1];P.atr=H[2];P.az=H[3]||1}}}
  else if(anim==='shout'&&R.mega){P.at='megaphone';P.ax=6.6;P.ay=-3.4;P.ah='g'}
  if(m.hy&&(anim==='walk'||anim==='run'||anim==='carry')){const v=m.hy*dir*0,h=m.hx;P.fx*=.35+.65*h;P.gx*=.35+.65*h;P.fy+=(P.fy>-1.2?1:0)*0+v}
  /* blend from the last pose */
  const w=(t-m.at)/.17;if(w<1&&w>=0){const e=sm(w);for(let i=0;i<NN;i++)P[NUM[i]]=lerp(m.f[i],P[NUM[i]],e);P.sy*=1-.05*sin(w*PI);P.sx*=1+.035*sin(w*PI)}
  for(let i=0;i<NN;i++)m.v[i]=P[NUM[i]];
  /* where the eyes go */
  let lx=0,ly=0;if(o.look){lx=o.look[0]*dir;ly=o.look[1];const q=hypot(lx,ly);if(q>1){lx/=q;ly/=q}}
  if(anim!=='inbed'&&o.shadow!==false)SN.put(x,shadow(),X+(P.lie?0:P.px*.5*k*dir),Y,{sx:k*(R.w||1)*(.78+P.lie*.7)*(1+min(0,P.py)*.02),sy:k*(R.w||1)*.84,a:1+min(0,P.py)*.05});

  x.save();x.translate(X,Y);let ds=m.ds;if(abs(ds)<.22)ds=ds<0?-.22:.22;x.scale(k*ds*P.sx,k*P.sy);
  if(P.rot){x.translate(0,-P.piv);x.rotate(P.rot)}
  if(P.px||P.py)x.translate(P.px,P.py);
  const v=R.vkey?R.vkey(of):'',T=v,hip=R.hip+P.crouch;
  const headAt=()=>{x.save();x.translate(P.hx,R.neck+P.hy);if(P.hr)x.rotate(P.hr);x.translate(0,R.hc)};
  if(anim==='inbed'){x.translate(0,-R.neck-1.4);headAt();head();x.restore();x.restore();return}
  /* legs */
  const lean=()=>{x.translate(0,hip);if(P.lean)x.rotate(P.lean);if(P.sway)x.transform(1,0,-P.sway,1,P.sway*(R.sh[1]-R.hip),0);x.translate(0,-R.hip)};
  if(R.back||R.plait||R.tail){x.save();lean();if(R.behind)R.behind(x,P,tier,tt,of);if(R.back)SN.put(x,part(id,tier,'back'+v,60,64,30,60,z=>R.back(z,of)),0,0);x.restore()}
  if(!R.noleg){leg(-1);leg(1)}
  /* body, props, arms, head */
  x.save();lean();
  if(P.bz===0)drawArm(x,id,R,T,'b',tier,t,o);if(P.az===0)drawArm(x,id,R,T,'a',tier,t,o);
  SN.put(x,part(id,tier,'body'+v,60,66,30,58,z=>R.body(z,of)),0,0);
  if(R.plait)plait(x,tier,tt);
  if(R.over)R.over(x,P,tier,tt,of,o);
  if(P.prop==='mop')mop(x,R,tier,hip);
  if(P.prop==='blanket'){const s=part('tool',tier,'blanket',38,34,19,6,PROP.blanket[4]),bx=(R.sh[0]*0+(P.ax*u0(R)+R.sh[0]+P.bx*u0(R)-R.sh[0])/2)+2;x.save();x.translate(bx,R.sh[1]+P.ay*u0(R));x.transform(1,0,.22*P.uy,1-.24*P.ux,0,0);SN.put(x,s,0,0);x.restore()}
  if(P.carry)held(x,o,P.cx+1.4,R.sh[1]+(P.cy+28.4)*u0(R)+(R.cyo||0));
  if(P.bz===1)drawArm(x,id,R,T,'b',tier,t,o);if(P.az===1)drawArm(x,id,R,T,'a',tier,t,o);
  headAt();head();x.restore();
  if(P.bz>1)drawArm(x,id,R,T,'b',tier,t,o);if(P.az>1)drawArm(x,id,R,T,'a',tier,t,o);
  x.restore();x.restore();

  function leg(f){const a=f>0,hx=R.hx*f+(R.hxo||0),fx=R.st*f+(a?P.fx:P.gx)*(R.lu||1),fy=-R.ankle+(a?P.fy:P.gy)*(R.lu||1),r=a?P.fr:P.gr,l=R.leg;
    if(typeof l==='number'){const dx=fx-hx,dy=fy-hip,d=hypot(dx,dy)||1;put(x,part(id,tier,'leg'+v,12,l+8,6,4,z=>R.leg1(z,l,of)),hx,hip,atan2(dy,dx)-PI/2,1,d/l)}
    else{bones(hx,hip,fx,fy,l[0],l[1],1,.1,0);put(x,part(id,tier,'th'+v,l[0]+14,14,7,7,z=>R.leg1.top(z,l[0],of)),hx,hip,B.a,B.k,1);put(x,part(id,tier,'sh'+v,l[1]+14,14,7,7,z=>R.leg1.low(z,l[1],of)),B.ex,B.ey,B.b,B.k,1)}
    put(x,part(id,tier,'shoe'+v,20,18,8,11,z=>R.shoe(z,R.ankle,of)),fx,fy,r,1,1)}
  function plait(x,tier,t){ /* five lobes and a bow, each hanging from the one above */
    let X=-9.4+P.hx+P.hr*9,Y=-34.6+P.hy,a=.16+P.tail*.5+P.hr*.4;const n=5;
    for(let i=0;i<n;i++){const s=part(id,tier,'lobe'+i,16,14,8,4,z=>lobe(z,i));put(x,s,X,Y,a,1,1);X-=sin(a)*3.5;Y+=cos(a)*3.5;a+=(P.tail*.42+.05*sin(t*1.3-i*.7))*(.5+i*.16)}
    put(x,part(id,tier,'bow',18,20,9,6,bow),X,Y,a,1,1)}
  function head(){const hv=R.headv?R.headv(of):'';SN.put(x,part(id,tier,'head'+hv,76,76,38,44,z=>R.head(z,of)),0,0);
    const f=o.face||R.face,F2=FACE[f]||FACE.smile;let e=P.eyes||F2[0],mo=P.mouth||F2[1];
    if(o.talk)mo=sin(t*15)+sin(t*9.3)>-.2?'talk':(mo==='joy'?'smile':mo);if(mo==='chew'&&sin(t*13)>0)mo='chew2';
    if(EYE[e]&&(!EYE[e].k||EYE[e].k==='wide')){const c=(t+R.off*3.7)%3.7;if(c<.12||(R.off>2&&c>.3&&c<.4))e+='~'}
    const gx=(R.fo==null?1.25:R.fo)+lx*1.1+(P.lean>.08&&anim!=='bow'?.5:0),gy=ly*.9+P.look*.8;
    SN.put(x,part(id,tier,'eye'+e,34,34,17,17,z=>paintEyes(z,R.E,e)),gx+lx*.35,gy+ly*.3);
    if(mo!=='none'||R.E.tache)SN.put(x,part(id,tier,'mo'+mo,30,22,15,9,z=>paintMouth(z,R.E,mo)),gx*.85,R.E.my+gy*.8);
    if(R.front)SN.put(x,part(id,tier,'front'+hv,76,76,38,44,z=>R.front(z,of)),0,0);
    if(of.moustache){const n=of.moustache===true?1:clamp(of.moustache,1,5);put(x,part('tool',tier,'tache'+n,24,14,12,6,TACHE[n]),gx*.9+(of.tacheX||0),R.E.my-2+gy*.8+(of.tacheY||0),of.tacheR||0,1,1)}
    if(of.hat&&HAT[of.hat])put(x,part('tool',tier,'hat'+of.hat,54,48,24,34,HAT[of.hat]),R.hat?R.hat[0]:0,R.hat?R.hat[1]:0,0,R.hat?R.hat[2]:1,R.hat?R.hat[2]:1)}
}
const u0=R=>R.u,NONE={},OPT={};
/* how a tool is carried about: x, y, turn, layer */
const CARRY={_:[5.4,6,0,1],umbrella:[2.6,1.6,0,2],suitcase:[4.6,11.6,0,1],lantern:[7.8,2,0,1],candle:[7,3,0,1],camera:[2.4,6.4,0,1],megaphone:[4.4,10,.5,1],mug:[5,5.4,0,1],board:[1.4,7,0,1],tray:[7,3,0,1],mop:[6,4,0,1],duster:[6,5,.2,1],flag:[7,-6,0,1],phone:[3.4,1,0,1],notebook:[2,6,0,1],cactus:[2.6,7,0,1],book:[-1,6.4,0,1],fan:[4,-1,0,2],script:[3.4,7.6,0,1]};
function lobe(z,i){const w=3.9-i*.32;hair(z,`M${-w*.5} -2.6C${-w*1.25} -1 ${-w*1.1} 3 ${-w*.1} 5.4C${w*1.1} 3 ${w*1.25} -1 ${w*.5} -2.6z`,[-w,-3,2*w,8],HD,{lw:1.05,dark:[`M${w*.4} -1.6Q${-w*.2} 1 ${-w*.1} 4.4`],light:[`M${-w*.6} -.6Q${-w*.7} 1.6 ${-w*.3} 3`]});L(z,`M${w*.7} -1.4Q${-w*.1} .8 ${-w*.1} 4.6`,alpha(INK,.75),.7)}
function bow(z){const c='#FF6F96';S(z,'M-1.8 2.8C-2.6 5 -2.6 7.4 -1.2 9.4C.6 8.6 2.2 6 1.8 2.6z',[-2.4,2.6,4.4,7],HD,{lw:1.05});S(z,'M-.6 .6C-3 1.8 -5.4 4.6 -5 7L-2.6 6L-1.2 7.4L.4 1.4z',[-5.2,.6,6,7],dk(c,.12),{lw:.95});for(const s of[-1,1])S(z,`M${s*.4} .4C${s*2.4} -3.4 ${s*6.6} -4 ${s*6.8} -.8C${s*7} 2.6 ${s*3} 3.4 ${s*.4} .8z`,[s>0?0:-7,-3.6,7,7],c,{lw:1.05});el(z,0,.4,1.6,1.7,rad(z,-.4,-.2,2.4,[0,lt(c,.4)],[1,dk(c,.15)]),INK,.95)}
/* the pole goes through the front hand to the floor; the back hand holds it higher up */
function mop(x,R,tier,hip){const u=R.u,hx=R.sh[0]+P.ax*u+1,hy=R.sh[1]+P.ay*u+2,ca=cos(P.lean),sa=sin(P.lean),ry=hy-R.hip,gx=hx*ca-ry*sa,gy=hy*0+hip+hx*sa+ry*ca;
  const fx=P.ux*(R.H/58),dx=gx-fx,dy=gy,a=atan2(dx,-dy)-P.lean;let bx=hx+sin(a)*8.4-1,by=hy-cos(a)*8.4-2;P.bx=(bx+R.sh[0])/u;P.by=(by-R.sh[1])/u;
  /* the floor point in the frame of the body */
  const qx=fx,qy=-hip,lx=qx*ca+qy*sa,ly=-qx*sa+qy*ca+R.hip;put(x,part('tool',tier,'mop',30,52,15,45,PROP.mop[4]),lx,ly-1.6,a,1,1)}

function disguise(){}
for(const w in RIG){const R=RIG[w];R.u=R.u||(R.arm[0]+R.arm[1])/13.8;R.off=(SN.hash(w)%1000)/300}
SN.cast={rig:RIG,anims:Object.keys(ANIM),faces:Object.keys(FACE),kerchiefs:Object.keys(KER),hats:Object.keys(HAT),
  H:who=>(RIG[who]||RIG.dasha).H, draw,
  /* a bust, filling the canvas. o: face, k, outfit, dir, look */
  portrait(cv,who,o={}){const x=cv.getContext('2d'),R=RIG[who]||RIG.dasha,h=cv.height,k=(o.k||1)*h/46;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,h);x.imageSmoothingQuality='high';
    draw(x,who,cv.width/2,h*.5-(R.neck+R.hc-1)*k,{anim:'idle',shadow:false,t:1,...o,k})},
  /* forget who stood where (after a cut in a scene) */
  reset(){memo.clear()}};
})(globalThis.SN=globalThis.SN||{});
