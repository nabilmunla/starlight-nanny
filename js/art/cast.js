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
const LW=1.06;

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
  const hot=mix(col,o.hot||'#ffb25a',.42);
  return S(x,d,b,col,{fill:lin(x,X+w*.3,Y,X+w*.5,Y+h,[0,mix(col,hot,.55)],[.34,col],[1,dk(col,.32)]),rim:.16,under:.26,lw:o.lw||LW,line:o.line==null?INK:o.line,tex(){
    for(const s of o.dark||[])soft(x,s,dk(col,.55),1.1,.55);for(const s of o.light||[])soft(x,s,mix(hot,'#fff0cf',.25),.95,.7);
    if(o.shine)soft(x,o.shine,mix(hot,'#fff3d6',.45),o.sw||1.7,.6)}})}
/* a small round metal or stone thing */
const bead=(x,X,Y,r,c='#F2C14E')=>el(x,X,Y,r,r,rad(x,X-r*.35,Y-r*.4,r*1.6,[0,lt(c,.75)],[.5,c],[1,dk(c,.35)]),dk(c,.6),max(.35,r*.28));
const flower=(x,X,Y,r,c,m='#FFC936',n=5)=>{for(let i=0;i<n;i++){const a=i*TAU/n-1.57;x.beginPath();x.ellipse(X+cos(a)*r*.62,Y+sin(a)*r*.62,r*.5,r*.4,a,0,TAU);x.fillStyle=c;x.fill()}el(x,X,Y,r*.32,r*.32,m)};
const star=(X,Y,r,q=.45,a0=-1.57)=>{let d='';for(let i=0;i<10;i++){const a=a0+i*PI/5,z=i%2?r*q:r;d+=(i?'L':'M')+(X+cos(a)*z).toFixed(2)+' '+(Y+sin(a)*z).toFixed(2)}return d+'z'};
const heart=(X,Y,r)=>`M${X} ${Y+r}C${X-r*1.7} ${Y-r*.2} ${X-r*.9} ${Y-r*1.3} ${X} ${Y-r*.4}C${X+r*.9} ${Y-r*1.3} ${X+r*1.7} ${Y-r*.2} ${X} ${Y+r}z`;
/* fur, feathers, wool: a row of short tufts along a line from A to B */
const tufts=(x,x0,y0,x1,y1,n,r,c,ink=INK)=>{let d='';const dx=(x1-x0)/n,dy=(y1-y0)/n,l=hypot(dx,dy)||1,nx=-dy/l*r,ny=dx/l*r;
  d=`M${x0} ${y0}`;for(let i=0;i<n;i++)d+=`q${dx*.1+nx*1.5} ${dy*.1+ny*1.5} ${dx} ${dy}`;for(let i=0;i<n;i++)d+=`q${-dx*.1-nx*1.3} ${-dy*.1-ny*1.3} ${-dx} ${-dy}`;
  const X=min(x0,x1)-r*2,Y=min(y0,y1)-r*2;S(x,d+'z',[X,Y,abs(x1-x0)+r*4,abs(y1-y0)+r*4],c,{lw:.85,line:ink,rim:.7,dark:.14})};

/* feathers and fur: a string of puffs from A to B, bending by b; ink only round the outside */
function puffs(x,x0,y0,x1,y1,n,r,c,b=0){const mx=(x0+x1)/2-(y1-y0)*b,my=(y0+y1)/2+(x1-x0)*b,at=i=>{const t=n>1?i/(n-1):.5,q=1-t;return[q*q*x0+2*q*t*mx+t*t*x1,q*q*y0+2*q*t*my+t*t*y1]};
  for(let i=0;i<n;i++){const[a,q]=at(i);el(x,a,q,r+.8,r+.8,INK)}
  for(let i=0;i<n;i++){const[a,q]=at(i);el(x,a,q,r,r,rad(x,a-r*.4,q-r*.5,r*1.9,[0,lt(c,.6)],[.5,c],[1,dk(c,.16)]))}
  for(let i=0;i<n;i++){const[a,q]=at(i);for(const v of[-.9,-.2,.5])L(x,`M${a+v*r*.3} ${q-r*.2}q${v*r*.4} ${r*.5} ${v*r*.9} ${r*.9}`,v<0?alpha(lt(c,.8),.8):alpha(dk(c,.5),.4),.45)}}

/* ================= hands and limbs ================= */
/* A hand lies along +x from the wrist at 0,0; the thumb is on the -y side. */
const HL=.85;
function hand(x,k,s,z=1){x.save();x.scale(z,z);
  if(k==='g'){skin(x,'M-.6 -1.9C1 -3.1 4.2 -3 5 -1.2C5.7 .6 5 2.7 3 3C1.2 3.2 -.4 2.6 -.6 1.8z',[-1,-3,6.6,6],s,HL);L(x,'M3 -1.7q1.5 .2 1.9 .5M3 -.1q1.4 .1 2.1 .4M2.9 1.5q1.1 .1 1.8 .2',alpha(INK,.55),.55);skin(x,'M.6 -1.9C1.4 -3.4 3.4 -3.3 3.7 -2.1C3.8 -1.1 2.4 -.9 1.4 -.8z',[0,-3.4,4,3],s,.75)}
  else if(k==='o'){skin(x,'M-.6 -1.8C.2 -2.1 .7 -3.3 1.2 -4.4C1.7 -5.5 3.3 -4.9 3 -3.6C2.9 -2.9 2.8 -2.5 3.1 -2.2L5.6 -3.1C6.9 -3.5 7.3 -1.9 6.1 -1.5L6.9 -1C8.1 -.7 7.8 .9 6.6 .7L6.2 1C7.2 1.6 6.4 2.9 5.4 2.4C4.6 2.9 3.6 3.1 2.6 3C1.2 2.9 .2 2.4 -.6 1.8z',[-1,-5,9,8.4],s,HL);L(x,'M3.9 -1.1l2 -.4M4.1 .5l2.2 .2',alpha(INK,.5),.55)}
  else if(k==='p'){skin(x,'M-.6 -1.9C.8 -2.9 2.6 -2.7 3.6 -2.1L7 -2.2C8.3 -2.1 8.3 -.5 7 -.4L4.6 -.2C5 1 4.4 2.9 2.6 3C1.2 3.1 -.2 2.6 -.6 1.8z',[-1,-3,9,6],s,HL);L(x,'M2.7 .3q1.2 0 1.8 .3M2.6 1.6q1 0 1.5 .2',alpha(INK,.55),.55);skin(x,'M.4 -1.7C1 -3.4 3 -3.5 3.3 -2.4C3.4 -1.3 2 -.9 1.2 -.7z',[0,-3.4,4,3],s,.85)}
  else{skin(x,'M-.6 -1.8C.5 -2.2 1 -2.9 1.9 -3.3C3 -3.7 3.6 -2.6 2.9 -1.9C4.4 -2 5.8 -1.2 6 .2C6.1 1.6 4.9 2.6 3.2 2.7C1.6 2.8 .2 2.4 -.6 1.8z',[-1,-3.5,7,6.4],s,HL);L(x,'M4 .1q1 -.1 1.7 .2M3.9 1.3q.8 0 1.3 .1',alpha(INK,.45),.5)}
  x.restore()}
/* The upper half of a limb: a full capsule. The lower half: open at the joint, round fill under it. */
const cap=(l,r,q)=>`M0 ${-r}L${l} ${-q}A${q} ${q} 0 0 1 ${l} ${q}L0 ${r}A${r} ${r} 0 0 1 0 ${-r}z`;
function limbTop(x,l,r,q,col,o={}){S(x,cap(l,r,q),[-r,-r,l+r+q,2*r],col,{fill:o.fill||lin(x,0,-r,0,r,[0,lt(col,.26)],[.45,col],[1,dk(col,.26)]),rim:0,under:.2,...o,line:0});L(x,`M${r*.4} ${-r+.95}L${l} ${-q+.95}`,'rgba(255,250,230,.42)',.9);
  /* the shoulder end stays open: the sleeve grows out of the dress */
  if(o.shut)L(x,`M${1.2} ${-r}L0 ${-r}A${r} ${r} 0 0 0 0 ${r}L1.2 ${r}`,INK,.85);
  L(x,`M${o.open==null?1.4:o.open} ${-r}L${l} ${-q}A${q} ${q} 0 0 1 ${l} ${q}L${o.open==null?.4:o.open} ${r}`,INK,LW)}
function limbLow(x,l,r,q,col,o={}){const p=new Path2D(cap(l,r,q));x.fillStyle=o.fill||lin(x,0,-r,0,r,[0,lt(col,.26)],[.45,col],[1,dk(col,.26)]);x.fill(p);
  K.inside(x,p,()=>{if(o.tex)o.tex();K.grain(x,-r,-r,l+r+q,2*r,.3);L(x,`M0 ${-r+.9}L${l} ${-q+.9}`,'rgba(255,250,230,.4)',.9)});
  L(x,`M.9 ${-r}L${l} ${-q}M${l} ${q}L.9 ${r}`,INK,LW)}
const skinFill=(x,r,s)=>lin(x,0,-r,0,r,[0,s.l],[.5,s.m],[1,s.d]);

/* ================= faces =================
   E: w,h half size of an eye, gap half distance, y, iris, lash 0..2, brow colour, bw brow width, bt its thickness,
   my mouth height, m mouth size, lip colour, blush, bag, glasses painter */
const EYE={open:{},closed:{k:'shut'},smile:{},joy:{k:'arc',by:-1},wide:{k:'wide',by:-2.4},half:{lid:.46,by:.5},sly:{lid:.4,sl:-.16,by:.7,bs:-2},sad:{by:-.7,tilt:.62,lid:.1,sl:.5,wet:1},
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
  if(E.blush)for(const s of[-1,1]){const cx=s*(E.gap+1.5),cy=E.y+E.h*1.22,r=E.blush*(st==='love'||st==='joy'?1.15:1);x.fillStyle=rad(x,cx,cy,r,[0,'rgba(255,98,112,.58)'],[.5,'rgba(255,98,112,.3)'],[1,'rgba(255,98,112,0)']);x.fillRect(cx-r,cy-r,2*r,2*r);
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
  else if(k==='sly'){L(x,'M-2.6 .6Q.9 2 3.1 -1.1M2.6 -1.5q.8 .1 1 .7',c,E.lip?1.3:1)}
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
  boot:(c,o={})=>(x,a)=>{const h=o.h||4;S(x,`M-2.9 ${-h}H2.9L2.8 ${a-3.2}C4 ${a-3.4} 6.8 ${a-2.8} 6.2 ${a}H-2.7Q-3.4 ${a-2} -2.9 ${-h}z`,[-3.3,-h,9.8,h+a],c);path(x,`M-2.9 ${a-.5}H5.9`,null,o.sole||dk(c,.45),1);if(o.cuff)puffs(x,-2.4,-h,2.4,-h,3,1.4,o.cuff)},
  pump:(c,o={})=>(x,a)=>{S(x,`M-3 -2C-3.2 -.4 -2.6 .4 -2.7 ${a}H-1.7C-1.5 ${a-1.4} -.6 ${a-1.6} .4 ${a-.8}Q1.4 ${a} 3 ${a}H5.4C7 ${a} 6.6 ${a-2} 4.8 ${a-2.4}C3 ${a-2.6} 1 -1.2 -.6 .4C-1.6 .8 -2.2 -.8 -3 -2z`,[-3.2,-2,10,a+2],c,{lw:1.05});L(x,`M2.8 ${a-1.4}q1.2 -.6 2.2 -.2`,'rgba(255,255,255,.75)',.7);if(o.pom)puffs(x,2,a-2.9,4.6,a-2.3,2,1.35,o.pom)},
  oxford:(c,o={})=>(x,a)=>{S(x,`M-3 -1.6Q-3.6 ${a} -2.8 ${a}H6C7.8 ${a} 7.4 ${a-2.6} 5 ${a-3}C3.4 ${a-3.2} 2.8 -1.2 2 -1.8z`,[-3.6,-1.8,11.4,a+1.8],c);L(x,`M-2.9 ${a-.5}H6.6`,dk(c,.5),.8);L(x,`M4.4 ${a-2.1}q1.3 .1 1.7 .8`,'rgba(255,255,255,.6)',.7)}};
/* a skirted leg: skin with a sock, from the hip at 0,0 down to l */
const calf=(o={})=>(x,l)=>{const r=o.r||2.4,s=o.skin||SKIN;x.save();x.rotate(PI/2);S(x,cap(l,r,r*.86),[-r,-r,l+2*r,2*r],s.m,{fill:o.col?lin(x,0,-r,0,r,[0,dk(o.col,.24)],[.5,o.col],[1,lt(o.col,.26)]):lin(x,0,-r,0,r,[0,s.d],[.5,s.m],[1,s.l]),rim:0,under:0});x.restore();
  if(o.sock){const h=o.sockh||4.4;S(x,`M${-r-.25} ${l-h}h${2*r+.5}L${r} ${l+1}H${-r}z`,[-r,l-h,2*r,h+1],o.sock,{lw:.95,dark:.14});if(o.lace)tufts(x,-r-.5,l-h,r+.5,l-h,3,.8,o.sock)}
  if(o.plaster){x.save();x.translate(.3,l*.42);x.rotate(-.5);rr(x,-2.2,-.95,4.4,1.9,.8,'#F3C99A','#B9774E',.5);rr(x,-.7,-.95,1.4,1.9,0,'#fbe6cc');x.restore()}};
/* sleeves. up: upper half, low: lower half with the hand k */
const ARM=(o)=>({top:(x,l)=>{const r=o.r||3.1,q=o.q||2.5;limbTop(x,l,r,q,o.col,{shut:o.shut});if(o.stripe)for(let i=1;i<l/2.2;i++)L(x,`M${i*2.2} ${-r+.6}V${r-.6}`,o.stripe,.9)},
  low:(x,l,k)=>{const q=o.q||2.5,w=o.w||2,s=o.skin||SKIN,H=o.hand||1;
    x.save();x.translate(l-.2,0);if(o.glove){const g={l:lt(o.glove,.6),m:o.glove,d:dk(o.glove,.2)};hand(x,k,g,H)}else hand(x,k,s,H);x.restore();
    if(o.bare){limbLow(x,l,q*.86,w*.92,s.m,{fill:skinFill(x,q,s)});const u=o.cuffw||2.4;const cc=o.cuff||lt(o.col,.4);path(x,`M-1.2 ${-q-.3}H${u}V${q+.3}H-1.2z`,lin(x,0,-q,0,q,[0,'#ffffff'],[.4,cc],[1,dk(cc,.2)]));L(x,`M.2 ${-q-.3}H${u}V${q+.3}H.2`,INK,.9)}
    else{limbLow(x,l,q,w+.25,o.col);if(o.stripe)for(let i=0;i<l/2.2;i++)L(x,`M${i*2.2+.6} ${-q+.6}V${q-.6}`,o.stripe,.9);
      if(o.fur)puffs(x,l-.4,-w-.3,l-.4,w+.3,3,1.75,o.fur);else if(o.cuff)S(x,K.rd(l-1.7,-w-.5,2.5,2*w+1,.7),[l-1.7,-w-.5,2.5,2*w+1],o.cuff,{lw:.8,dark:.15,under:.1})}}});

/* ----- Dasha ----- */
const DASHA={
  idle(P,t,ph,p,f){const k=RIG.dasha.mood[f];
    if(k==='joy'){const c=abs(sin(t*4.6));P.py=-2.6*c;P.sy=1+.03*c;P.ax=5;P.ay=-1.4-2*c;P.bx=-5;P.by=-1.4-2*c;P.ah=P.bh='g';P.az=P.bz=1;P.fr=P.gr=.3*c;P.tail=.3-.5*c;P.hr=.09*sin(t*2.3);P.lean=0;P.look=0}
    else if(k==='tired'){const s=sin(t*1.3);P.lean=.17+.012*s;P.hx=1.8;P.hy=2.6+.5*s;P.hr=.2+.02*s;P.crouch=1.6;P.sy=.975+.012*s;P.ax=5.4;P.ay=12.6;P.bx=2.2;P.by=12.8;P.az=P.bz=1;P.ah=P.bh='r';P.tail=-.3;P.look=1;P.sway=-.08;P.gx=-1}},
  walk(P,t,ph){P.lean+=.06;P.sway-=.05;P.tail+=.1;P.hr-=.05},
  run(P,t,ph){const c=ph*1.22*.86;P.lean=.36;P.hr=-.24;P.hx+=1.6;P.tail+=.3;P.sway-=.26;P.ax*=1.3;P.bx*=1.3;P.ay-=2.4;P.by-=2.4;P.ah=P.bh='g'},
  carry(P,t,ph){const c=abs(sin(ph*1.22));P.lean-=.13;P.sway+=.1;P.hr+=.07;P.hx-=.8;P.cx=3;P.cy=-20.4-.8*c;P.ax=2.4;P.ay=8.2;P.bx=3.6;P.by=8.2;P.tail-=.12},
  mop(P,t){const s=sin(t*7.2);P.lean=.2+.17*s;P.px=3.6*s;P.sway=-.22*s;P.ux=15+10*s;P.hr=-.14*s+.04;P.gx=-6;P.gr=.3;P.fx=4;P.crouch=1.8;P.tail=.35-.5*cos(t*7.2)},
  wipe(P,t){const a=t*9,s=sin(a),c=cos(a);P.lean=.3+.05*c;P.px=2+1.8*c;P.ax=11+3*c;P.ay=1.6+4*s;P.bx=-8.4;P.by=2.4;P.bh='o';P.gx=-7.4;P.gy=-2.6;P.gr=.95;P.hr=-.09;P.tail=.35+.2*s;P.sway=-.12},
  dust(P,t){const s=sin(t*11);P.sy*=1.05;P.py=-3.4;P.lean=.16+.05*s;P.ax=7.6+3.4*s;P.ay=-12;P.bx=-9.4;P.by=3.4;P.gx=-6.4;P.gy=-5;P.gr=1;P.fx=1.6;P.hr=-.2;P.tail=.35+.15*s},
  shake(P,t){const s=sin(t*9);P.py=-3.6*max(0,s);P.lean=-.12+.2*-s;P.ay=1.4-8*s;P.by=2-8*s;P.sway=.14*s;P.fr=P.gr=.35*max(0,s);P.crouch=1.6*max(0,-s);P.hr=.12*s;P.tail=.3+.5*cos(t*9)},
  stir(P,t){const a=t*5,s=sin(a),c=cos(a);P.px=1.8*c;P.lean=.16+.09*c;P.ax=10+3*c;P.ay=5.4+2*s;P.bx=-6.4;P.by=8;P.bs=1;P.sway=-.14*c;P.tail=.2-.3*s;P.gx=-2.6;P.fx=1.6},
  pour(P){P.ax=9.6;P.ay-=5.2;P.lean=-.05;P.hr=.13;P.az=2;P.bx=9.4;P.by=10.4;P.gx=-2.4},
  shout(P,t){const k=.5+.5*sin(t*13);P.lean=.26+.03*k;P.ax=7.4;P.ay=-6.4;P.bx=-9;P.by=3;P.bh='g';P.az=2;P.gx=-6;P.gr=.6;P.gy=-1.4;P.py=-1.2*k;P.tail=.8;P.sway=-.2;P.hr=-.2},
  hug(P,t){const s=sin(t*2.4);P.lean=.22+.05*s;P.gx=-5;P.gr=.7;P.gy=-1.6;P.tail=.35;P.sway=-.1},
  clap(P,t){const k=abs(sin(t*7.5));P.py=-2.8*k;P.ay-=3;P.by-=3;P.hr=.1*sin(t*3.7);P.tail=.5*k},
  hang(P,t){P.gx=-3.4;P.gy=-4;P.gr=.9;P.sy*=1.04;P.tail=.2},
  wave(P,t){P.lean=-.1;P.sy*=1.03;P.px=.8*sin(t*9);P.tail+=.2},
  kneel(P,t){P.lean=.42;P.tail=.1;P.hr=-.22}, brush(P,t){P.lean=.42;P.tail=.2;P.hr=-.22}, sweep(P,t){P.lean=.4;P.tail=.1;P.hr=-.22}, scoop(P,t){P.lean=.36;P.tail=.1;P.hr=-.18}
};
const HD='#7A4629';
/* kerchief patterns: painted inside the shape */
const KER={dots:['#FA6C95',(x)=>{for(const[a,b,r]of[[-9.6,-6.6,1.05],[-5.4,-10.6,1.15],[-.4,-13.6,1.05],[1,-9.8,1.2],[5.6,-12.6,1.1],[7.8,-8.2,1.15],[11.2,-4.6,1],[-11.8,-10.6,1],[-4.4,-15.4,.9],[11,-10.6,.9]])el(x,a,b,r,r,'#fff6ee')}],
  daisies:['#7FB5E0',(x)=>{for(const[a,b]of[[-9.4,-7],[-3.8,-12],[2.4,-9.8],[7.6,-12.2],[9.8,-6.4],[-10.6,-12.4],[2,-15.2]])flower(x,a,b,1.9,'#fffdf4')}],
  stripes:['#2FA9AE',(x)=>{for(let i=-3;i<=3;i++)path(x,`M${i*4.1} -18Q${i*5.2} -10 ${i*4.6} 0`,null,'#fff6e6',1.5)}],
  cherries:['#FFF1DC',(x)=>{for(const[a,b]of[[-9,-7.4],[-2.4,-11.8],[4.6,-10],[9.8,-6.6],[8.6,-13],[-8.6,-13.4]]){L(x,`M${a-1} ${b+.8}Q${a-.6} ${b-1.4} ${a+.5} ${b-1.9}Q${a+1} ${b-.6} ${a+1.2} ${b+.6}`,'#4E9A58',.55);bead(x,a-1.1,b+1,1,'#D8344F');bead(x,a+1.2,b+.9,1,'#D8344F')}}],
  stars:['#4A5CB8',(x)=>{for(const[a,b,r]of[[-9.4,-7,1.6],[-3.8,-12.6,1.9],[2.2,-9.6,1.4],[7.4,-12,1.8],[10,-6.2,1.5],[-10.4,-12.6,1.2]])F(x,star(a,b,r),'#FFD968')}],
  sky:['#8CCBEA',(x)=>{for(const[a,b,r]of[[-8.4,-8,1.9],[-1.6,-12.6,2],[6.6,-9.8,2]]){for(const q of[-1,0,1])el(x,a+q*r*.8,b-(q?0:.7),r*.72,r*.62,'#fffefa')}el(x,9.6,-13,1.7,1.7,'#FFD968')}],
  gold:['#F2B632',(x)=>{for(const[a,b]of[[-9.4,-7],[-4,-12],[1.6,-9.2],[7,-12],[10,-6.4],[2,-15]])path(x,`M${a} ${b-1.5}L${a+1} ${b}L${a} ${b+1.5}L${a-1} ${b}z`,'#FFF0B8','#B97A1E',.35)}]};
RIG.dasha={H:58,waist:-21.4,hem:-6.4,mood:{joy:'joy',love:'joy',laugh:'joy',tired:'tired',sad:'tired',worry:'tired'},
  /* she is on stage all the time and small: every pose must be read from her outline alone */
  act:DASHA,hip:-12,neck:-31,hc:-11.4,sh:[6.1,-28.4],arm:[7.4,6.4],leg:12,hx:3.7,st:4,ankle:2.7,gait:{m:1.22,duty:.42,lift:4.4,bob:2.3,lean:.1,sw:5.6},plait:1,face:'smile',
  /* now and then she wipes her forehead, or straightens the apron */
  idle(P,t){const c=t%13,a=c>5&&c<7?sm(min(c-5,7-c)*3):0,b=c>10&&c<11.6?sm(min(c-10,11.6-c)*4):0;if(a){P.ax=lerp(P.ax,3.6+1.6*sin(t*5),a);P.ay=lerp(P.ay,-9.4,a);P.az=a>.3?2:1;P.hr+=.05*a;if(a>.6){P.eyes='closed'}}if(b){P.ax=lerp(P.ax,1,b);P.bx=lerp(P.bx,-1,b);P.ay=lerp(P.ay,9+1.4*sin(t*14),b);P.by=P.ay;P.look=b;P.hr+=.06*b;P.sway+=.05*sin(t*14)*b}},
  E:{w:2.5,h:3.55,gap:4.8,y:1.7,iris:'#A8602E',lash:2,brow:'#4a2418',bw:2,bt:1,arch:1,by0:1.35,my:7.4,blush:3.3},
  vkey:o=>o.coat?'c'+(o.coat===true?'':o.coat):'',arms:o=>o.coat?(RIG.dasha.armC=RIG.dasha.armC||ARM({col:typeof o.coat==='string'?o.coat:'#C4553F',r:3.4,q:3,w:2.4,cuff:'#A8412F'})):RIG.dasha.arm1,
  arm1:ARM({col:'#FFD348',r:3.3,q:2.75,bare:1,cuff:'#fffaf0'}),leg1:calf({sock:'#fffaf0'}),shoe:SHOE.flat('#2FA9AE',{strap:1}),
  back(x,o){if(o.coat)return;                                                                        /* the bow of the apron */
    S(x,'M-6.4 -21.6C-10.6 -25.4 -13.6 -23 -12.4 -20.4C-11.4 -18.6 -9 -18.8 -6.6 -20.2z',[-13.4,-25,8,7],'#fdf6ff',{dark:.16,lw:.95});S(x,'M-7 -20.8C-10 -18.6 -11.8 -15.4 -11.2 -12.6L-9 -13.4C-8.2 -16.2 -7 -18 -5.6 -19.6z',[-12,-21,7,9],'#fdf6ff',{dark:.18,lw:.95})},
  body(x,o){const coat=o.coat;
    if(coat){const c=typeof coat==='string'?coat:'#C4553F';F(x,'M-10 -9.6Q0 -5.4 10 -9.6L10.4 -7Q0 -3.6 -10.4 -7z','#D98F1F');
      const d='M-6.6 -30.6C-3.8 -32 3.8 -32 6.6 -30.6C8 -27 7.4 -23 7.6 -20.6C9.4 -16.4 11.4 -12.4 12 -8.6Q0 -4.8 -12 -8.6C-11.4 -12.4 -9.4 -16.4 -7.6 -20.6C-7.4 -23 -8 -27 -6.6 -30.6z';
      S(x,d,[-12,-32,24,26],c,{side:1,tex(){K.folds(x,[[-6,-20,-8.6,-6,2.4],[4.6,-19,7.2,-6,2.6]],c,.5);soft(x,'M.4 -31V-5',dk(c,.6),1.4,.6)}});L(x,'M.4 -30.6V-6.6',dk(c,.55),.8);rr(x,-7.7,-21.6,15.4,2.8,1,dk(c,.22),INK,.9);rr(x,-1,-21.9,3,3.4,.6,'#F2C777',INK,.7);
      for(const y of[-27,-16.4,-11.6])bead(x,2.6,y,.95,'#F2C777');for(const s of[-1,1])S(x,`M${s*.4} -30.8L${s*6.4} -30.6L${s*5} -25.8Q${s*2.6} -27 ${s*.4} -30.8z`,[-6,-31,12,6],lt(c,.16),{lw:1});neck(x,-31);return}
    /* petticoat, dress, apron */
    const hem=(y,w,q)=>{let d='';const n=6,s=2*w/n;for(let i=0;i<n;i++)d+=`q${-s/2} ${q} ${-s} 0`;return d};
    S(x,`M-11 -12L11 -12L12.6 -8.2${hem(0,12.6,2.6)}z`,[-12.6,-12,25.2,6],'#fffaf4',{lw:.95,dark:.16});
    const d=`M-6.4 -30.4C-4 -31.8 4 -31.8 6.4 -30.4C7.7 -27 6.7 -23.8 6.2 -22C8.8 -18.4 12 -14 13.6 -9.6${hem(0,13.6,2.4)}C-12 -14 -8.8 -18.4 -6.2 -22C-6.7 -23.8 -7.7 -27 -6.4 -30.4z`;
    S(x,d,[-13.6,-32,27.2,25],'#FFD348',{fill:lin(x,-11,-30,11,-7,[0,'#FFEC9E'],[.42,'#FFD348'],[1,'#EDA62E']),tex(){K.folds(x,[[-7,-19,-11.4,-7,2.4],[7,-19,11.8,-7,2.6],[9.4,-15,10,-7,1.4]],'#E8A528',.5);soft(x,'M-7 -20.8Q0 -19 7 -20.8','#a85a12',2,.4)}});
    const ap='M-5.4 -22Q0 -20.8 5.4 -22C7 -18.6 8.4 -15.4 9 -12.4q-1.4 1.8 -3 .9q-1.5 1.7 -3 .7q-1.5 1.6 -3 .4q-1.5 1.2 -3 -.4q-1.5 1 -3 -.7q-1.6 .9 -3 -.9C-8.4 -15.4 -7 -18.6 -5.4 -22z',AW=['#ffffff','#fffcff','#e9def0'];
    const wf=(X,Y,w,h)=>lin(x,X,Y,X+w*.5,Y+h,[0,AW[0]],[.55,AW[1]],[1,AW[2]]);
    S(x,ap,[-9,-22,18,12.6],'#fdf6ff',{fill:wf(-9,-22,18,12.6),lw:.95,tex(){K.folds(x,[[-3.4,-20,-6,-10,1.8],[3.6,-20,6.2,-10,2]],'#c9b6dc',.4);path(x,'M-8.6 -13.6Q0 -10.6 8.6 -13.6',null,'#F58FB0',.9)}});
    S(x,'M-4.3 -29.4Q0 -28.2 4.3 -29.4L4.8 -21.6H-4.8z',[-4.8,-29.4,9.6,8],'#fdf6ff',{fill:wf(-5,-29,10,9),lw:1});
    for(const s of[-1,1])S(x,`M${s*4.1} -29.4C${s*5} -31.4 ${s*6} -31.6 ${s*7} -30.4Q${s*8.6} -29 ${s*7.6} -27.2Q${s*8.2} -25 ${s*6.8} -23.8Q${s*6.4} -22 ${s*5} -21.6z`,[s>0?4:-8.4,-31.4,4.4,10],'#fdf6ff',{lw:.95,dark:.16,rim:.2});
    rr(x,-6.5,-23,13,2.2,1,lin(x,0,-23,0,-20.4,[0,'#FF8FB0'],[1,'#E0507F']),INK,.95);
    S(x,'M-2.9 -19Q0 -18.3 2.9 -19L2.8 -15.4Q0 -13.6 -2.8 -15.4z',[-2.9,-19,5.8,5],'#F9759C',{lw:.85});K.stitch(x,'M-2.3 -18Q0 -17.4 2.3 -18','#fff6ee',.45);F(x,heart(0,-16.1,.8),'#fff6ee');
    neck(x,-31.4);
    /* round collar */
    for(const s of[-1,1])S(x,`M${s*.1} -28.7C${s*1.4} -30 ${s*3} -31.4 ${s*3.4} -32C${s*6} -32 ${s*7} -29.6 ${s*5} -27.6C${s*3} -26.4 ${s*1} -27.2 ${s*.1} -28.7z`,[s>0?0:-6.6,-32,6.6,5.6],'#fffaf6',{lw:.95,dark:.14});bead(x,0,-28,.9,'#F45F8A')},
  headv:o=>(o.kerchief||'dots')+(o.hat?'h':''),
  head(x,o){const[kc,pat]=KER[o.kerchief]||KER.dots;
    /* knot and tails of the kerchief behind the head */
    S(x,'M-10.4 3.4C-13.6 2.4 -16.8 4 -17.4 7.4C-14.8 8.4 -12 7.8 -9.6 6.2z',[-17.4,2.6,8,6],dk(kc,.08),{lw:1});S(x,'M-9.8 5C-12.6 6.6 -14 9.8 -13 12.8C-10.4 12 -8.4 9.6 -7.6 6.8z',[-13.4,5,6,8],kc,{lw:1});
    /* hair behind the cheeks */
    hair(x,'M-11.6 -4C-13 1 -12.6 6.4 -9.6 9.4C-8.6 8 -8.4 6 -9 3.4L-9.4 -4zM11.4 -4C12.8 .6 12.4 5 10.4 7.8C9.4 6.4 9.2 4.6 9.6 2.6L9 -4z',[-13,-4,26,14],HD,{lw:1});
    skin(x,SKULL,[-11.6,-11.8,23.2,23.5]);
    K.inside(x,SKULL,()=>soft(x,'M-11 -5Q-6 -8 -1 -6Q4 -4 11 -5','#a4503c',2.6,.5));
    /* fringe: locks swept to one side */
    hair(x,'M-12 -1.6C-12.8 -9 -8 -13 0 -13C8 -13 12.8 -9 12 -1.8C12.1 .4 11.8 2.2 11.2 3.8C11 .8 10.2 -2.2 8.6 -4.4C8.6 -3.6 8.4 -3 8 -2.6C6 -3.9 4 -5.8 2.6 -7.8C.4 -5.4 -3 -3.8 -6.6 -3.4C-6.4 -4 -6.4 -4.6 -6.6 -5.2C-9.2 -3.4 -10.8 0 -11 3.8C-11.8 2.2 -12.1 .4 -12 -1.6z',[-12.8,-13,25.6,17],HD,{lw:1,shine:'M-9.6 -7.4Q-5 -9.6 0 -9.8',sw:1.2,dark:['M2 -9Q-1.6 -6 -6 -4.6','M4 -9Q6 -6 8 -4.4','M-11 -5Q-11.7 -1 -11.2 2'],light:['M-1 -9Q-4 -6.8 -7.6 -5.8','M9.6 -6.6Q11.4 -3.4 11.4 .4']});
    /* the kerchief */
    const d='M-12.9 -3C-14.4 -10.8 -9 -17.2 0 -17.2C9 -17.2 14.4 -10.8 12.9 -3C11.4 -6.4 7 -9.9 0 -9.9C-7 -9.9 -11.4 -6.4 -12.9 -3z';
    S(x,d,[-13.4,-17,26.8,15],kc,{fill:rad(x,-4.4,-13.4,19,[0,lt(kc,.45)],[.42,kc],[1,dk(kc,.27)]),tex(){soft(x,'M-12 -4.4Q-6.6 -10.4 0 -10.7Q6.6 -10.4 12 -4.4',dk(kc,.55),1.4,.4);pat(x);soft(x,'M-9.6 -11Q-4.6 -15.4 2.6 -15.2','#ffffff',1.8,.6)}});
    K.stitch(x,'M-12.2 -5.7Q-6.6 -11 0 -11.3Q6.6 -11 12.2 -5.7',kc==='#FFF1DC'?'#D8344F':'rgba(255,250,240,.75)',.5);
  }};

/* ----- pieces shared by the others ----- */
/* a trouser leg */
const TR=(col,o={})=>({top:(x,l)=>limbTop(x,l,o.r||3.4,o.q||3,col,{open:-1}),low:(x,l)=>{const q=o.q||3,w=o.w||2.9;limbLow(x,l,q,w,col);
  if(o.cuff){path(x,`M${l-2.2} ${-w-.4}H${l+.6}V${w+.4}H${l-2.2}z`,lin(x,0,-w,0,w,[0,lt(o.cuff,.2)],[1,dk(o.cuff,.25)]),INK,.85)}}});
const kidsSkull='M-11.2 -.6C-11.8 -7.6 -7 -11.8 0 -11.8C7 -11.8 11.8 -7.6 11.2 -.6C11.8 4.8 9.8 8.6 6 10.4C3.8 11.4 1.8 11.7 0 11.7C-1.8 11.7 -3.8 11.4 -6 10.4C-9.8 8.6 -11.8 4.8 -11.2 -.6z';
const jaw='M-11.2 -1.6C-11.6 -8 -7 -11.8 0 -11.8C7 -11.8 11.6 -8 11.2 -1.6C11.4 4 10.4 8.4 7.4 10.6C5 12 2.4 12.3 0 12.3C-2.4 12.3 -5 12 -7.4 10.6C-10.4 8.4 -11.4 4 -11.2 -1.6z';
const face=(x,d=SKULL,s=SKIN,sh='#a4503c')=>{skin(x,d,[-11.6,-11.8,23.2,24],s);K.inside(x,d,()=>soft(x,'M-11 -5Q-6 -8 -1 -6.4Q4 -5 11 -5.4',sh,2.6,.42))};
/* a torso of straight cloth: a list of buttons, folds at the waist */
const btn=(x,list,c='#F2C777',r=.85)=>{for(const[a,b]of list)bead(x,a,b,r,c)};

/* ----- Gloria: always a little on stage ----- */
const HG='#F2BE4C';
RIG.gloria={waist:-24,hem:-3.4,H:65,sitx:3.4,hip:-14,neck:-33.6,hc:-11.3,sh:[5.9,-31],arm:[7.8,6.8],leg:13,hx:3,st:3.4,ankle:2.7,w:1.02,face:'smile',gait:{m:1.16,duty:.4,lift:4.4,bob:1.5,lean:.03,sw:4},
  E:{w:2.45,h:3.5,gap:4.75,y:1.5,iris:'#2C8FA6',lash:2,brow:'#A8702A',bw:2.1,bt:.85,arch:1.4,by0:1.7,my:7.3,blush:3,lip:'#D8344F'},hat:[0,-3.4,1.12],
  vkey:o=>(o.coat||'')+(o.scarf?'s':''),headv:()=>'',
  arms:o=>o.coat==='evening'?RIG.gloria.armE:RIG.gloria.armH,armH:ARM({col:'#D8344F',r:3.1,q:3,w:2.9,fur:'#FBAFBE'}),armE:ARM({col:'#ffdcc0',r:2.4,q:2.1,w:1.7,glove:'#B52844'}),
  leg1:calf({}),shoe:SHOE.pump('#E4668E',{pom:'#FFE3DC'}),
  idle(P,t){const s=sin(t*.9);P.ax=8.6+.4*s;P.ay=-6.4+.6*s;P.ah='o';P.az=2;P.bx=-3.8;P.by=8.6;P.bh='g';P.lean=-.04+.02*s;P.hr=.06-.02*s;P.px=.6*s;P.fx=1;P.gx=-.4;P.bs=1},
  walk(P,t,ph){P.ax=8.6;P.ay=-1.6+sin(ph*1.1);P.ah='o';P.az=1;P.hr+=.05},
  freeze(P,t){P.ax=3;P.ay=-11.6;P.az=2;P.ah='o';P.bx=-9;P.by=4;P.bh='o';P.lean=-.1;P.hr=.12;P.fx=3;P.fr=.3;P.eyes='wide';P.mouth='smile';P.px=.2*sin(t*17)},
  dance(P,t){const a=t*3.4,s=sin(a);P.px=2.4*s;P.lean=.1*s;P.hr=-.12*s;P.ax=6+3*s;P.ay=-9+2*s;P.bx=-6+3*s;P.by=-1-3*s;P.ah=P.bh='o';P.az=2;P.sway=.16*sin(a+.7);P.py=-1*abs(cos(a));P.eyes='joy';P.mouth='smile'},
  hback(x){hair(x,'M-6 -11C-17 -11 -20 -1 -17 5.4C-20.4 9.4 -19 17.4 -12.6 17.6C-9.6 21 -3.4 19.6 -2.4 15L6 9C10.6 13.4 16.8 9.6 14.8 3.4C17.6 -4 14 -11 6 -11.4z',[-20,-11,37,31],HG,{dark:['M-15 -3Q-18 3 -14.4 7Q-17.6 12 -12 15.6','M-10 4Q-13 9 -8.6 12Q-9.6 15.6 -5.4 16.6','M12.6 -2Q15.6 3 11.6 7'],light:['M-16.4 -2Q-19 3 -15.6 6.4','M-16.6 9.6Q-16.6 14 -12.4 15']})},
  body(x,o){if(o.coat==='evening'){
      const d='M-5.6 -32.6C-3 -31 3 -31.4 5.6 -33C6.4 -29.4 5.8 -26.6 4.6 -24C6.4 -20.4 6.8 -16 5.8 -12C8.4 -9 11.6 -6 13.4 -2.4Q6 -.4 0 -1.4Q-8 .4 -16 -2.4C-11.4 -5.6 -8 -8.6 -6 -12C-7 -16 -6.4 -20.4 -4.6 -24C-5.8 -26.6 -6.4 -29.4 -5.6 -32.6z';
      neck(x,-34,2.4);S(x,d,[-16,-33,30,33],'#D8344F',{side:1,tex(){K.folds(x,[[2,-22,9,-2,2.4],[-2,-22,-9,-2,2.6],[0,-14,1,-2,2]],'#D8344F',.55);const R=SN.rng(5);for(let i=0;i<46;i++){const a=R()*24-13,b=-31+R()*30;F(x,star(a,b,.35+R()*.5,.3),'rgba(255,236,190,.85)')}}});
      S(x,'M-6.6 -32.4C-3 -36 2 -34 7 -33.8C5 -30 1.4 -30.4 -1 -29.4C-3 -28.4 -5.4 -29.6 -6.6 -32.4z',[-7,-35,14,6],'#E8506A',{lw:.9});
      if(o.scarf)RIG.gloria.scarf(x);return}
    const d='M-6 -33C-3.6 -34.6 3.6 -34.6 6 -33C7.2 -29.6 6.2 -26.4 5 -24C7.4 -20 10 -12 11.6 -4.4Q0 -1.8 -13.4 -4.4C-10.6 -12 -7.6 -20 -5 -24C-6.2 -26.4 -7.2 -29.6 -6 -33z';
    S(x,d,[-13.4,-34,25,31],'#D8344F',{side:1,tex(){K.folds(x,[[-4,-21,-9.6,-4,2.6],[4.4,-21,8.4,-4,2.4],[-1.4,-20,-3.4,-4,1.6]],'#D8344F',.5);for(const[a,b]of[[-8,-9],[6.4,-10],[-5.6,-15],[3.6,-28],[7.6,-15.6]])F(x,star(a,b,1),'rgba(255,214,150,.75)')}});
    L(x,'M1.4 -23.6C3 -17 3.4 -10 3 -4',dk('#D8344F',.45),.8);
    skin(x,'M-3 -35H3L1.4 -29.4L.2 -27.4L-1.2 -29.4z',[-3,-35,6,8]);soft(x,'M-2.4 -33.4Q0 -31.8 2.4 -33.4','#9c4a3c',2,.55);
    puffs(x,-12.4,-3.8,10.8,-3.8,11,1.9,'#FBAFBE',.05);
    S(x,'M-5.8 -25.4Q0 -23.4 5.6 -25.4L5.8 -22.6Q0 -20.6 -5.8 -22.6z',[-6,-25.6,12,5],'#F2BE4C',{lw:.9});S(x,'M2 -23C.6 -19 .8 -16 2 -13.4L4.4 -14.4C3.6 -17 3.8 -20 3.8 -22.6z',[.6,-23,4,10],'#F2BE4C',{lw:.9});
    puffs(x,-7,-32.4,-.6,-26.4,5,1.9,'#FBAFBE',.08);puffs(x,7,-32.4,.6,-26.2,5,1.9,'#FBAFBE',-.08);if(o.scarf)RIG.gloria.scarf(x)},
  scarf(x){const c='#8ED0D6';S(x,'M4 -30C6.4 -24 5 -18 7.6 -12.4L3.4 -11.4C1.6 -17 2.2 -24 1 -29z',[1,-30,7,19],c,{lw:1,tex(){K.folds(x,[[3,-28,5,-12,1.6]],c,.5);for(const y of[-14.6,-16.4])L(x,`M2 ${y}l6 -1`,'#fff6e6',.7)}});S(x,'M-6.4 -33.6Q0 -29.6 6.4 -33.6C7.4 -31 6.6 -28.8 4.6 -28.2Q0 -26.4 -4.6 -28.2C-6.6 -28.8 -7.4 -31 -6.4 -33.6z',[-7,-34,14,7],c,{lw:1})},
  head(x){face(x);el(x,5.6,6.2,.42,.42,'#5B2744');
    hair(x,'M5 -11.4C8.4 -16.4 15.6 -12 14.6 -3.4C14.2 0 17 3 15 7C14.2 9.6 12 10.4 10.4 9.4C12 6.6 10 4 10.2 .8C10.4 -3.4 8.8 -7 5 -11.4z',[5,-15,12,25],HG,{lw:1.05,dark:['M9 -11Q13.4 -7 12.2 -1Q12 3 13.4 6'],light:['M11.4 -11.6Q14.4 -7 13.2 -2']});
    hair(x,'M6 -10.6C5.6 -19.4 -5.6 -21.4 -12 -15.4C-18.6 -9.4 -17 .4 -14 4.4C-12.4 7.4 -14 9.6 -16.4 9.8C-13.4 12.6 -8.4 10.4 -9.2 5C-9.8 1 -9.4 -1.8 -6 -4C-2 -6.2 4 -5.8 6 -10.6z',[-18,-20,24.6,32],HG,{lw:1.12,shine:'M-14 -8Q-9.6 -15 -1.4 -15.4',sw:2,dark:['M4.4 -11.4Q-2.6 -8 -8.4 -6Q-13 -3 -12 3','M2 -14.6Q-7 -13 -12 -7Q-14.6 -2 -13 2.4','M-11.4 3Q-10 8 -13.4 10'],light:['M3 -13Q-5.4 -10.8 -10.6 -6.4','M-4 -18Q-11 -16 -14.6 -9']});
    F(x,star(10.2,-9.4,4.6,.5,-1.3),INK);S(x,star(10.2,-9.4,3.6,.5,-1.3),[6,-13,8,8],'#FFE08A',{lw:0,line:0,rim:.9});bead(x,10.2,-9.3,1,'#8ED0D6');
    bead(x,-10.6,8.4,1.1,'#FFF1DC')}};

/* ----- Rex: a tall rectangle that sees everything through a frame ----- */
const HR='#6A4632';
RIG.rex={act:{wipe(P,t,ph,p,f){if(f==='flat'||f==='joy'||f==='proud'){rest(P,RIG.rex);ANIM.feet(P,t,RIG.rex)}}},H:69,hip:-19.5,neck:-38.4,hc:-11.4,sh:[8.7,-35.4],arm:[9,8],leg:[8.6,8.2],hx:4.3,st:4.7,ankle:2.8,w:1.15,mega:1,face:'smile',gait:{m:1.06,duty:.42,lift:5.4,bob:1.8,lean:.05,sw:6.4},
  E:{w:2.15,h:3,gap:4.7,y:.6,iris:'#6B4A2A',brow:'#4E3020',bw:2.7,bt:1.7,arch:1,by0:1.5,my:7.6,ny:-3.6,blush:2.8,
    tache(x,k){const u=k==='joy'||k==='shout'?-.7:0;x.save();x.translate(0,-1.5+u);hair(x,'M0 -1C-1.6 -2.8 -5 -2.6 -6.6 -.6C-7.6 .8 -9.2 .8 -10 -.8C-10.6 2.2 -8.4 4 -5.6 3.6C-3 3.4 -1.2 2.4 0 1C1.2 2.4 3 3.4 5.6 3.6C8.4 4 10.6 2.2 10 -.8C9.2 .8 7.6 .8 6.6 -.6C5 -2.6 1.6 -2.8 0 -1z',[-10,-2.6,20,6.6],'#5A3826',{lw:.95,light:['M-1.6 -1Q-4.6 -1.6 -6.4 .6','M1.8 -1Q4.4 -1.4 6 0']});x.restore()}},hat:[0,-2.4,1.02],
  arm1:ARM({col:'#FFFDF6',shut:1,r:3.5,q:3.1,w:2.3,bare:1,cuff:'#FFFDF6',hand:1.1}),leg1:TR('#6A4A3A',{r:4,q:3.4,w:3.2,cuff:'#7C5A48'}),shoe:(x,a,o)=>(o.shoes===0?SHOE.flat('#E4475D',{sole:'#E4475D'}):SHOE.oxford('#4A2E2A'))(x,a),vkey:o=>o.shoes===0?'n':'',
  hold:{megaphone:[5,10.4,.7,1]},
  idle(P,t){const s=sin(t*.8);P.at='megaphone';P.ax=4.6;P.ay=11+.2*s;P.ah='g';P.atr=.75;P.bx=-2.6;P.by=8.8;P.bh='g';P.lean=-.025;P.hr=.02*s;P.px=.5*s},
  walk(P){P.at='megaphone';P.ah='g';P.atr=.75;P.az=1},
  freeze(P,t){P.ax=9.6;P.ay=-9;P.bx=-9.6;P.by=-9;P.az=P.bz=1;P.ah=P.bh='g';P.eyes='wide';P.mouth='flat';P.px=.15*sin(t*17)},
  body(x){neck(x,-39,3.6);
    S(x,'M-9 -37.4C-5 -39.4 5 -39.4 9 -37.4C10.4 -33 10 -24 9.4 -17.4Q0 -15.6 -9.4 -17.4C-10 -24 -10.4 -33 -9 -37.4z',[-10,-39,20,23],'#FFFDF6',{dark:.16});
    S(x,'M-9 -20.6Q0 -18.8 9 -20.6L9 -15.6Q0 -13.8 -9 -15.6z',[-9,-20.6,18,6],'#6A4A3A',{lw:1});
    const d='M-7.6 -37.8L-3 -38.6L.4 -29.4L3.4 -38.6L7.6 -37.8C8.4 -33 8.6 -26 9 -19.6L4.4 -18.8L.6 -21L-3.6 -18.6L-9 -19.6C-8.6 -26 -8.4 -33 -7.6 -37.8z';
    S(x,d,[-9,-38.6,18,20.4],'#E8912D',{tex(){for(let i=-5;i<6;i++)L(x,`M${i*1.9} -39L${i*1.9+.4} -17`,'rgba(140,70,20,.22)',.55);K.folds(x,[[-6,-34,-7,-19,1.8],[6,-34,7.4,-19,2]],'#E8912D',.4)}});L(x,'M.4 -29.4V-20.8',dk('#E8912D',.5),.7);btn(x,[[-1,-27.4],[-1,-24.6],[-1,-22]],'#FFE3A6',.75);
    /* the cravat and the folded script */
    S(x,'M-3.6 -38.8Q0 -36.4 3.6 -38.8C4.4 -36.6 3.4 -35.2 1.6 -34.8L2.8 -30.4L-.4 -29L-2.4 -30.8L-1.6 -34.8C-3.4 -35.2 -4.4 -36.6 -3.6 -38.8z',[-4,-39,8,10],'#2FA9AE',{lw:.95,tex(){for(const[a,b]of[[-1.4,-36.6],[1.4,-36.4],[0,-33],[1,-30.8]])el(x,a,b,.5,.5,'#fff6e6')}});
    x.save();x.translate(5.4,-27);x.rotate(.12);S(x,K.rd(-1.9,-4.8,4.2,6,.5),[-1.9,-4.8,4.2,6],'#FFFDF4',{lw:.8});L(x,'M-.8 -3.4h2M-.8 -2h2','rgba(74,31,61,.5)',.45);x.restore();S(x,'M2.6 -26.4L8.2 -26.8L8.4 -22.4L3 -22z',[2.6,-26.8,5.8,5],'#E8912D',{lw:.8,rim:.8})},
  head(x){ear(x,-11.2,1.4,-1);ear(x,11,1.4,1);face(x,jaw);
    hair(x,'M-11.8 -1C-13.6 -8.4 -12 -14 -6 -15.4C-1 -19.4 9 -18.6 12 -12.6C13.6 -8.4 12.6 -4 11.6 -.8C11 -3.4 10.6 -5.4 9.4 -7C3.6 -6 -3.4 -7 -7 -10.4C-9 -7.6 -10.6 -4.4 -11.8 -1z',[-13,-19,26.4,18],HR,{shine:'M-7 -13Q1 -17 9 -12.6',sw:1.5,dark:['M-7 -11Q-1 -15.6 8.6 -13.4','M-4 -9Q3 -12 11 -9.4'],light:['M-6 -13.6Q1 -17.4 8 -15','M-2 -8.6Q4 -10 10 -7.6']});
    for(const s of[-1,1])soft(x,`M${s*11.4} -3.4L${s*11.2} -.6`,'#E6DAD0',1.3,.9)}};

/* ----- Max: an explosion in a jumper ----- */
const HM='#D06A28';
RIG.max={waist:-10.4,hem:-5.6,H:51,hip:-10.4,neck:-20.4,hc:-11,sh:[5.7,-18.2],arm:[5.7,5],leg:9.8,hx:3.4,st:3.8,ankle:2.7,w:.92,face:'smile',gait:{m:1.45,duty:.42,lift:4.6,bob:2.7,lean:.12,sw:6},
  E:{w:2.6,h:3.55,gap:4.95,y:1.9,iris:'#3F8F5A',brow:'#A84E1A',bw:2.1,bt:1.2,arch:1,by0:1.5,my:7.3,m:1.05,blush:3,freckle:1,gapTooth:1},hat:[0,-3,1.05],
  arm1:ARM({col:'#2F9E5B',r:2.9,q:2.7,w:2.3,cuff:'#F2C14E',hand:.92}),leg1:calf({r:2.3,sock:'#fffaf0',sockh:3,plaster:1}),shoe:SHOE.sneaker('#E4475D',{star:1}),
  idle(P,t){const c=abs(sin(t*3));P.py=-.7*c;P.ax=3.4;P.ay=11.4-.6*c;P.bx=-4;P.by=9.4;P.bh='g';P.hr=.05*sin(t*1.7);P.look=0},
  body(x){for(const s of[-1,1])S(x,`M${s*.2} -11.4H${s*6.6}L${s*7} -6.2Q${s*3.4} -5 ${s*.4} -6.4z`,[s>0?0:-7,-11.4,7,6],'#8A5A3C',{lw:1.05});
    S(x,'M-5.6 -19.8C-3 -21.2 3 -21.2 5.6 -19.8C7 -16.6 7.2 -12.6 7 -9.4Q0 -7.4 -7 -9.4C-7.2 -12.6 -7 -16.6 -5.6 -19.8z',[-7,-21,14,13],'#2F9E5B',{tex(){for(let r=0;r<6;r++)for(let q=-6;q<7;q++)L(x,`M${q*1.5+(r%2)*.7} ${-20+r*2}l.5 1.1l.5 -1.1`,'rgba(255,248,225,.16)',.45)}});
    S(x,'M-7.1 -11Q0 -9 7.1 -11L7 -8.8Q0 -6.8 -7 -8.8z',[-7,-11,14,4],'#F2C14E',{lw:.95});S(x,'M-3.6 -20.8Q0 -18.6 3.6 -20.8L3.8 -19Q0 -16.8 -3.8 -19z',[-4,-21,8,4],'#F2C14E',{lw:.9});
    /* a rocket on the chest */
    F(x,'M.2 -18C1.9 -16.4 1.9 -14 1.3 -12.4H-.9C-1.5 -14 -1.5 -16.4 .2 -18z','#FFF6E6');F(x,'M-1.1 -13.6L-2.4 -11.8L-.9 -12.2zM1.5 -13.6L2.8 -11.8L1.3 -12.2z','#E4475D');el(x,.2,-15.4,.65,.65,'#2FA9AE');F(x,'M-.6 -12.1L.2 -10.2L1 -12.1z','#FF9A3C')},
  hback(x){hair(x,'M-10 6L-14.6 7.4L-12.4 3.4L-17.4 3L-13.4 -.6L-18 -4.6L-12.6 -5.4L-14.6 -11.6L-8.4 -9L6 -10L13.6 -11.4L12.4 -5L17.4 -3.6L13.4 .2L16.8 3.6L12 4L13.4 7.8L8.4 6z',[-18,-12,36,20],dk(HM,.12))},
  head(x){ear(x,-11,2.4,-1.05);ear(x,10.8,2.4,1.05);face(x,kidsSkull);
    hair(x,'M-11.6 -1L-14.8 -4L-12.2 -5.6L-15.4 -11L-10.4 -10.4L-10.6 -17L-5.6 -13.4L-2.6 -19.8L1.2 -14L6.6 -19L7.4 -12.8L13.2 -14.6L11.6 -8.6L15.6 -6L11.8 -3.8L11.6 -.6C10.8 -2.6 10 -4.2 8.6 -5.4L7.4 -2.8L4.4 -6.2L2.4 -3L-1 -6.4L-3.6 -3L-6 -6.2L-8.4 -3C-9.8 -3.2 -11 -2.4 -11.6 -1z',[-15.4,-19.8,31,19.4],HM,{lw:1.1,dark:['M-8 -11L-9.6 -6','M-2 -14L-2.4 -7','M5 -13L3.6 -7','M10 -10L8.6 -6'],light:['M-9 -14L-7.4 -8.6','M-3 -17L-1 -10','M6 -16.4L5 -10','M11.6 -12.6L9 -8.6']});
    /* goggles */
    S(x,'M-12.6 -8.4Q0 -13.4 12.6 -8.4L12.4 -5.6Q0 -10.8 -12.4 -5.6z',[-12.6,-12,25.2,7],'#5B4638',{lw:.95});
    for(const s of[-1,1]){el(x,s*4.6+.4,-10,4.7,4.1,rad(x,s*4.6-1,-11.6,6,[0,'#F6D79A'],[.6,'#D9A441'],[1,'#8E5F22']),INK,1.05);el(x,s*4.6+.4,-10,3.2,2.7,rad(x,s*4.6-.6,-11,4.4,[0,'#DDF6FA'],[.5,'#7CC9DC'],[1,'#2F7F9E']),INK,.75);path(x,`M${s*4.6-1.6} -10.4l2.4 -1.6`,null,'rgba(255,255,255,.95)',1)}rr(x,-.8,-11,2.4,1.8,.8,'#D9A441',INK,.8)}};

/* ----- Ruby: two buns, a tutu and a complaint ----- */
const HU='#8E4430';
RIG.ruby={waist:-14.6,hem:-7.6,H:50,hip:-13,neck:-23,hc:-11,sh:[5,-20.8],arm:[5.9,5.2],leg:11.2,hx:3,st:3.4,ankle:2.5,w:.95,face:'flat',gait:{m:1.4,duty:.4,lift:5,bob:2.2,lean:.02,sw:4},
  E:{w:2.55,h:3.6,gap:4.8,y:1.9,iris:'#8A5AA8',lash:2,brow:'#5E2A22',bw:2,bt:1,arch:1.1,by0:1.4,my:7.2,blush:3.2},hat:[0,-2,1],
  arm1:ARM({col:'#F58FB4',r:2.6,q:2.3,w:1.95,hand:.9}),leg1:calf({r:2.15,col:'#7B5AA6'}),shoe:(x,a)=>{SHOE.flat('#F58FB4',{sole:'#F7C6D3'})(x,a);L(x,'M-2.4 -3.2L2.2 -1M2.4 -3.2L-2.2 -1','#F7A6C4',.9)},
  idle(P,t){P.bt='board';P.bx=4.4;P.by=6.4;P.bh='g';P.at='pencil';P.ax=2;P.ay=5.6+.3*sin(t*2);P.ah='g';P.atr=.2;P.fr=-.05;P.gx=.8;P.fx=-.2;P.hr=.03*sin(t*.9);P.lean=-.03},
  walk(P,t,ph){P.fr=max(P.fr,.3);P.gr=max(P.gr,.3);P.ax=7;P.ay=6.4+sin(ph);P.bx=-7;P.by=6.4-sin(ph);P.ah=P.bh='o';P.hr*=.4},
  dance(P,t){const a=t*3.2,s=sin(a),u=.5+.5*sin(a*.5);P.py=-2.2-1.2*abs(s);P.fr=.75;P.fx=-3.2;P.gx=-7-3*u;P.gy=-7-3*u;P.gr=1.2;P.ax=6;P.ay=-11+1.4*s;P.bx=-9;P.by=-1+2*s;P.az=2;P.ah=P.bh='o';P.lean=.12;P.hr=-.12;P.eyes='closed';P.mouth='smile'},
  freeze(P,t){P.py=-2;P.fr=.75;P.fx=-3;P.gx=2.4;P.gy=-7;P.gr=.9;P.ax=6.6;P.ay=-11.6;P.bx=-6.6;P.by=-11.6;P.az=P.bz=1;P.eyes='wide';P.mouth='flat';P.px=.25*sin(t*17)},
  body(x){neck(x,-23.6,2);
    const lay=(y,w,h,n,c)=>{let d=`M-4 ${y}H4L${w} ${y+h}`;for(let i=0;i<n;i++)d+=`q${-w/n} ${2} ${-2*w/n} 0`;S(x,d+'z',[-w,y,2*w,h+2],c,{lw:.85,rim:.4,dark:.12,under:.16,tex(){for(let i=-4;i<5;i++)L(x,`M${i*.8} ${y}L${i*w/4.4} ${y+h+1}`,i%2?'rgba(255,255,255,.4)':'rgba(170,50,110,.22)',.7)}})};
    lay(-15.6,13.2,6.2,6,'#F39BBC');lay(-16,11.6,3.8,5,'#FFD3E1');
    S(x,'M-4.6 -22.6C-3.4 -21 3.4 -21 4.6 -22.6C5.4 -20 4.9 -17.6 4.3 -15Q0 -13.6 -4.3 -15C-4.9 -17.6 -5.4 -20 -4.6 -22.6z',[-5,-22.6,10,9],'#F58FB4',{lw:1.05});S(x,'M-4.4 -16Q0 -14.4 4.4 -16L4.4 -14.2Q0 -12.6 -4.4 -14.2z',[-4.4,-16,8.8,3],'#7B5AA6',{lw:.85});F(x,heart(.2,-19,1.1),'#FFF1F6')},
  hback(x){for(const s of[-1,1]){const cx=s*9.2,cy=-10.6;S(x,`M${cx-s*2} ${cy+3}L${cx+s*5.6} ${cy+5.4}L${cx+s*4} ${cy+2.6}L${cx+s*7} ${cy+1.6}L${cx} ${cy}z`,[cx-7,cy,14,6],'#F58FB4',{lw:.95});
      hair(x,`M${cx-5} ${cy}a5 4.9 0 1 0 10 0a5 4.9 0 1 0 -10 0z`,[cx-5,cy-5,10,10],HU,{dark:[`M${cx-3} ${cy+2}q3 -5 6 -2`],light:[`M${cx-3} ${cy-1.4}q2.4 -3.4 5.4 -1.4`,`M${cx-1.6} ${cy+2}q2 1.4 3.6 -.6`]})}},
  head(x){ear(x,-11,2.6,-.95);ear(x,10.8,2.6,.95);bead(x,-12.6,5.4,.8,'#F2C14E');bead(x,12.6,5.4,.8,'#F2C14E');face(x,kidsSkull);
    hair(x,'M-11.6 1.4C-13.4 -7.6 -9 -13.8 0 -13.8C9 -13.8 13.4 -7.6 11.6 1.4C10.8 -1 10.6 -2.8 10 -4C7.6 -2.6 4.6 -2.2 3.2 -3.4C1 -1.8 -3.6 -1.8 -5.2 -3.4C-6.8 -2.2 -8.8 -2.8 -10 -4C-10.6 -2.8 -10.8 -1 -11.6 1.4z',[-12.6,-13.8,25.2,15.4],HU,{lw:1.05,shine:'M-9 -8.6Q0 -12 9 -8.6',sw:1.4,dark:['M-3 -12Q-5.6 -7 -5.2 -4','M2 -12.4Q3.6 -8 3.2 -4','M-7.6 -10Q-9.8 -7 -10 -4.6'],light:['M0 -12Q-1.6 -7.6 -1.2 -3.2','M6 -11.4Q7.6 -7.6 7 -3.6']});L(x,'M0 -13.8Q-.4 -11 0 -9.4',dk(HU,.5),.7)}};

/* ----- Coco: a comma and a volume knob ----- */
RIG.coco={H:31,crawl:1,ts:.68,k:.88,hip:-5,neck:-9.6,hc:-10.2,hs:.78,sh:[4.5,-8.6],arm:[3.5,3.2],leg:4.2,hx:3.2,st:3.4,ankle:1.6,w:.72,lu:.4,face:'smile',gait:{m:1.9,duty:.55,lift:1.6,bob:.7,lean:0,sw:0},thumb:1,
  E:{w:2.95,h:3.7,gap:5.1,y:2.6,iris:'#4C8FB8',lash:1,brow:'#D9A24E',bw:1.5,bt:.9,arch:.8,by0:1.6,my:8,m:.95,blush:3.6},hat:[0,-3,1],
  arm1:ARM({col:'#A5E8D0',r:2.3,q:2.1,w:1.8,hand:.78}),leg1:calf({r:2.4,col:'#A5E8D0'}),shoe:(x,a)=>{x.scale(1.25,1.25);S(x,`M-2.4 -1.6C-3 .6 -2.6 ${a} -1.6 ${a}H2.8C4.6 ${a} 4.6 -1 3 -1.8C1.4 -2.6 -1.2 -2.6 -2.4 -1.6z`,[-2.8,-2.4,7.4,4.2],'#FFF6E6',{lw:.85,dark:.14});L(x,'M-2.2 -1.2Q0 -.4 2.8 -1.4','#F58FB4',.8);el(x,1.6,-1.9,.8,.8,'#F58FB4',INK,.5)},
  idle(P,t){const s=sin(t*2.6);P.legz=1;P.crouch=4.4;P.fx=2.6;P.gx=-2.6;P.fr=-1.05+.14*sin(t*3);P.gr=-2+.14*sin(t*3+1);P.fy=P.gy=-.9;P.ax=4.6+.6*s;P.ay=.6+1.2*s;P.bx=-4.6+.6*s;P.by=.6-1.2*s;P.ah=P.bh='o';P.hr=.07*sin(t*1.3);P.lean=.04*sin(t*1.3)},
  body(x){S(x,'M-4.4 -11.4C-2 -12.6 2 -12.6 4.4 -11.4C7 -8.6 8 -4.6 6.8 -1.8C5 -.2 -5 -.2 -6.8 -1.8C-8 -4.6 -7 -8.6 -4.4 -11.4z',[-7.6,-12.4,15.2,12.4],'#A5E8D0',{dark:.13,under:.2,tex(){for(const[a,b]of[[-4.6,-4],[4.4,-5],[0,-2.4],[-4,-8.6]])F(x,star(a,b,1),'rgba(255,255,255,.75)')}});btn(x,[[0,-8.6],[0,-6]],'#FFC936',.7);
    S(x,'M-4.2 -11.6Q0 -9 4.2 -11.6C6 -9.8 5 -7.8 3.4 -8Q1.8 -6.6 0 -8Q-1.8 -6.6 -3.4 -8C-5 -7.8 -6 -9.8 -4.2 -11.6z',[-5.6,-11.6,11.2,5],'#FFFAF0',{lw:.9,dark:.14})},
  head(x){ear(x,-11,3.4,-.9);ear(x,10.8,3.4,.9);face(x,'M-11.2 0C-11.8 -7.8 -7 -12 0 -12C7 -12 11.8 -7.8 11.2 0C12.6 5 10.6 9 6.4 10.8C4 11.8 1.8 12 0 12C-1.8 12 -4 11.8 -6.4 10.8C-10.6 9 -12.6 5 -11.2 0z',SKIN,'#e0a080');
    K.inside(x,'M-11.2 0C-11.8 -7.8 -7 -12 0 -12C7 -12 11.8 -7.8 11.2 0z',()=>soft(x,'M-7 -10Q0 -13 7 -10','#F2C46A',2.4,.5));hair(x,'M-1.6 -10.6C-5 -14.6 -1.6 -20.4 3.4 -18.6C7.6 -17 6.6 -11.8 3 -12.4C.8 -12.8 1.4 -15.4 3 -15C.6 -16.6 -1 -13.6 1.4 -10.4z',[-4,-19,11,9],'#F2C46A',{lw:1,light:['M-1.6 -13Q-1.4 -17 2.4 -17.4']})}};
/* she does not walk, she sets out */
Object.assign(RIG.coco,{
  crawlSh:[4,-7.4],
  crawlBody(x){S(x,'M-9 -3.4C-11.4 -8 -9 -13.6 -3.4 -13.2C0 -13 3 -11.6 6 -11.4C8.6 -10.4 8.6 -5.6 6 -4C2.6 -2.4 -2 -1.6 -5 -1.8C-7 -1.8 -8.2 -2 -9 -3.4z',[-10.6,-13.4,19.4,11.8],'#A5E8D0',{dark:.14,under:.2,tex(){for(const[a,b]of[[-5.4,-9.4],[-1,-6],[2,-9.4],[-7,-5]])F(x,star(a,b,1),'rgba(255,255,255,.75)');L(x,'M-9.6 -6.4Q-6 -4 -5.4 -1.6',dk('#A5E8D0',.35),.7)}})},
  walk(P,t,ph){const s=sin(ph*1.55),q=cos(ph*1.55);P.crawl=1;P.lean=.05*s;P.fx=2.2*s;P.gx=-2.2*s;P.fy=-.8*max(0,q);P.gy=-.8*max(0,-q);P.fr=.25;P.gr=.25;P.ax=3-2.4*s;P.ay=6.6-1.2*max(0,-q);P.bx=3+2.4*s;P.by=6.6-1.2*max(0,q);P.az=P.bz=1;P.hr=.05*s;P.hy=.3*q;P.py=0},
  cry(P,t){const s=sin(t*17);RIG.coco.idle(P,t);P.ax=4.4;P.ay=-3+1.2*s;P.bx=-4.4;P.by=-3-1.2*s;P.ah=P.bh='g';P.hr=.05*s;P.hy=-.4+.4*s;P.sy=1+.02*s;P.fr-=.2*s;P.gr-=.2*s;P.eyes='cry';P.mouth='shout'},
  tantrum(P,t,R){RIG.coco.cry(P,t)},
  sleep(P,t){const s=sin(t*1.5);P.crawl=1;P.lean=.2+.012*s;P.sy=1+.03*s;P.hr=.5;P.hx=1.6;P.hy=4.6;P.fr=P.gr=.3;P.gx=1;P.ax=6.4;P.ay=6;P.bx=1;P.by=6;P.ah=P.bh='r';P.az=2;P.eyes='sleep';P.mouth='sleep'},
  dance(P,t){const s=sin(t*7);RIG.coco.idle(P,t);P.py=-1.2*abs(s);P.ax=5;P.ay=-3-1.4*s;P.bx=-5;P.by=-3+1.4*s;P.ah=P.bh='o';P.eyes='joy';P.mouth='joy';P.lean=.1*s},
  freeze(P,t){RIG.coco.idle(P,t);P.eyes='wide';P.mouth='o';P.hr=0},
  run(P,t,ph){RIG.coco.walk(P,t,ph*1.1)},tiptoe(P,t,ph){RIG.coco.walk(P,t,ph)}});

/* ----- Tim: long, thin, bent at the top, with a hedge in his hair ----- */
const ivy=(x,X,Y,r,a,c='#5AA85C')=>{x.save();x.translate(X,Y);x.rotate(a);x.scale(r/3,r/3);S(x,'M0 2.6C-1 1.8 -3 2.6 -3.4 1C-3.4 -.2 -2.6 -.6 -2.4 -1.4C-2.4 -2.4 -1 -2.6 0 -3.8C1 -2.6 2.4 -2.4 2.4 -1.4C2.6 -.6 3.4 -.2 3.4 1C3 2.6 1 1.8 0 2.6z',[-3.4,-3.8,6.8,6.4],c,{lw:.95*3/r});L(x,'M0 2.6V-2M0 1L-1.8 0M0 1L1.8 0',lt(c,.6),.5);x.restore()};
RIG.tim={waist:-22.8,hem:-9,H:69,hip:-21,neck:-39,nx:2.6,hc:-11,sh:[5.7,-36],arm:[9.8,8.8],leg:[9.5,9],hx:3.1,st:3.8,ankle:2.6,w:.95,face:'smile',gait:{m:1.04,duty:.42,lift:6,bob:1.7,lean:.07,sw:5},
  E:{w:2.35,h:3.35,gap:4.75,y:1.5,iris:'#5F8F4E',brow:'#5E4028',bw:2.2,bt:1.25,arch:1.2,by0:1.7,my:7.3,blush:3},hat:[0,-2.6,1.04],
  arm1:ARM({col:'#6E8B5A',r:2.8,q:2.6,w:2.2,cuff:'#5C7749',hand:1.04}),leg1:TR('#5B5470',{r:2.7,q:2.5,w:2.4}),shoe:SHOE.boot('#8A5A3C',{h:3.4}),
  idle(P,t){const s=sin(t*.8);P.ax=-1.4;P.ay=10.4;P.ah='g';P.bx=3.4;P.by=10.2;P.bh='g';P.lean=.05+.015*s;P.hr=.09+.02*s;P.hy=.6;P.gx=-.4;P.fx=.4},
  walk(P){P.hr+=.08;P.hy+=.6},
  freeze(P,t){P.at='camera';P.ax=-1.2;P.ay=-6;P.bx=5.8;P.by=-5;P.ah=P.bh='g';P.az=P.bz=2;P.gx=-3;P.gy=-6;P.gr=.7;P.lean=.12;P.eyes='wide';P.px=.2*sin(t*17)},
  vkey:(o,P)=>P.at==='camera'?'c':'',
  body(x,o,v){neck(x,-39.4,2.6);
    const d='M-6 -37.4C-3 -39.4 4 -39.4 7 -37.2C8.4 -33 7.4 -28 7.2 -24C8 -19 9 -15 9.6 -10.6Q0 -8 -9 -10.6C-8.8 -15 -8.4 -19 -7.4 -24C-8 -29 -7.6 -33.6 -6 -37.4z';
    S(x,d,[-9,-39,18.6,30],'#6E8B5A',{side:1,tex(){K.folds(x,[[-5,-24,-6.6,-9,2],[5,-24,7,-9,2.2],[2,-36,3,-26,1.4]],'#6E8B5A',.5)}});L(x,'M.6 -38V-9.4',dk('#6E8B5A',.5),.8);
    btn(x,[[2.2,-28],[2.2,-22.6],[2.2,-17.2]],'#D9A441',.8);
    for(const s of[-1,1]){S(x,`M${s*3+.4} -20.4h${s*4}l${s*.4} 4.4h${-s*4.2}z`,[s>0?3:-8,-20.4,5,4.4],'#7A9864',{lw:.85})}
    S(x,'M-7.4 -25Q0 -23.4 7.2 -25L7.2 -22.8Q0 -21.2 -7.4 -22.8z',[-7.4,-25,14.6,4],'#5C7749',{lw:.9});
    /* camera on its strap */
    if(v!=='c'){L(x,'M-3.4 -37L-.4 -30M5.4 -37L3.4 -30','#4A3030',1.1);x.save();x.translate(1.4,-28.2);x.scale(.72,.72);TOOL.camera[4](x);x.restore()}
    S(x,'M-5.6 -40Q1 -36.2 7 -40C8.4 -37.4 7.6 -35.4 5.4 -34.8Q1 -33.2 -4 -34.8C-6.2 -35.4 -7 -37.6 -5.6 -40z',[-7,-40,15,7],'#C4683F',{lw:1,tex(){for(let i=-5;i<8;i+=1.6)L(x,`M${i} -40V-33`,'rgba(255,230,205,.35)',.5)}});
    S(x,'M-5 -35.6C-7 -31 -5.6 -27 -7.4 -22.4L-3.4 -21.6C-2 -26 -3 -31 -1.6 -35z',[-7.4,-35.6,6,14],'#C4683F',{lw:1,tex(){for(let i=0;i<3;i++)L(x,`M-7.6 ${-24.4+i*1.6}l5 .9`,'rgba(255,240,215,.6)',.7)}});L(x,'M-6.8 -22.2l-.3 1.6M-5.4 -22l-.2 1.7M-4 -21.7l-.1 1.6','#C4683F',.8)},
  headv:o=>o.wet?'w':'',
  head(x,o){const H='#80583A';ear(x,-11,2,-1);ear(x,10.8,2,1);face(x,jaw);
    hair(x,'M-11.8 1C-14.6 -2 -15 -7 -12 -10.4C-13 -13 -10.4 -14.8 -8.2 -14C-6.4 -17.6 -1.6 -18 .4 -15.8C4 -18.4 8.6 -16.6 9.4 -13.4C12.8 -13 14.4 -9 12.8 -6C13.8 -3.4 13 -.4 11.6 1.4C11.2 -1.4 10.8 -3 9.4 -4.6C9 -2.8 7.6 -1.6 6 -1.4C6.4 -3 6 -4.4 5 -5.6C3 -3 -.4 -1.6 -3.2 -1.8C-2.4 -3 -2.4 -4 -2.8 -5C-5.4 -4.2 -7.4 -2.6 -8.4 -.4C-9 -1.6 -9.2 -2.6 -9 -4C-10.6 -2.6 -11.4 -1 -11.8 1z',[-15,-18,29.4,19.4],H,{dark:['M-6 -13Q-9 -9 -9 -4.6','M1 -14.6Q-.6 -9 -2.4 -5.4','M7 -13Q7.6 -9 5.6 -5.8'],light:['M-9 -12Q-12 -8 -11.4 -4','M-2 -15.4Q-4 -10.6 -5.6 -6.4','M4 -15Q5 -11 3 -6.4']});
    ivy(x,-9.4,-13.4,4,-.6);ivy(x,-5,-16.4,3.2,.2,'#7CB85E');ivy(x,10.4,-10.6,3.4,.8,'#7CB85E');
    if(o.wet)for(const[a,b]of[[-7,-1],[4,-3.4],[9.6,3.4],[-10,5.4]]){path(x,`M${a} ${b-1.8}C${a+1.6} ${b+.4} ${a+1.2} ${b+1.8} ${a} ${b+1.8}C${a-1.2} ${b+1.8} ${a-1.6} ${b+.4} ${a} ${b-1.8}z`,'#A9E0F7','#4F9AC4',.45);el(x,a-.35,b+.5,.3,.45,'#fff')}}};

/* ----- Violetta: a column with one eyebrow ----- */
const HV='#2B2440',VP='#5B3A8C';
RIG.violetta={waist:-24.2,hem:-2.2,H:63,sitx:2.6,hip:-16,neck:-36.4,hc:-11.4,sh:[5.7,-34],arm:[8.4,7.4],leg:14.6,hx:2.4,st:2.7,ankle:2.7,w:.86,face:'sly',gait:{m:1.24,duty:.38,lift:4.6,bob:.8,lean:0,sw:2.4},skirt:.5,
  E:{w:2.35,h:3.3,gap:4.75,y:1.5,iris:'#8E5AC8',lash:2,brow:'#2B2440',bw:2.6,bt:1.2,arch:1.7,by0:-.2,one:1,my:7.3,blush:2.2,lip:'#9C2F6A'},hat:[0,-2,1.02],
  arm1:ARM({col:VP,r:2.7,q:2.5,w:2.2,cuff:'#FFFDF8'}),leg1:calf({col:'#2B2440',r:2}),shoe:SHOE.pump('#2B2440'),
  idle(P,t){const s=sin(t*.8);P.ax=-2.4;P.ay=8;P.ah='r';P.bx=4.4;P.by=6.4;P.bh='r';P.hr=-.07+.02*s;P.lean=-.02;P.hy=-.3},
  walk(P,t,ph){P.hr=-.09;P.ax=5.4;P.ay=8.4+.6*sin(ph);P.bx=-4.6;P.by=8.6-.6*sin(ph);P.ah=P.bh='r';P.az=1},
  freeze(P,t){both(P,6.4,-10.4,1);P.ah=P.bh='o';P.fx=-1.6;P.gx=1.6;P.eyes='wide';P.mouth='flat';P.hr=0;P.px=.1*sin(t*17)},
  body(x){
    neck(x,-37,2.3);
    const d='M-5.6 -35.6C-3 -37 3 -37 5.6 -35.6C7.2 -32 6.4 -28 5.2 -25C7 -18 7.4 -10 8.6 -3Q0 -.6 -8.6 -3C-7.4 -10 -7 -18 -5.2 -25C-6.4 -28 -7.2 -32 -5.6 -35.6z';
    S(x,d,[-8.6,-37,17.2,35],VP,{side:1,tex(){K.folds(x,[[-3,-23,-5.6,-3,2.2],[3.4,-23,6,-3,2.2],[.4,-20,.6,-3,1.6]],VP,.55);soft(x,'M-5 -34Q-6 -28 -4.4 -25Q-6.4 -14 -7 -4','#B79AE8',1.3,.5)}});
    S(x,'M-5.6 -26.2Q0 -24.6 5.6 -26.2L5.7 -24.2Q0 -22.6 -5.7 -24.2z',[-5.7,-26.2,11.4,3.6],'#C9CEDC',{lw:.85});
    for(const s of[-1,1])S(x,`M${s*3} -2.6Q${s*6} -4.6 ${s*8.6} -3`,[0,-4,8,2],VP,{lw:.01,line:0})},
  /* the collar comes over the shoulders, wider than its owner */
  yoke(x){soft(x,'M-6 -26.4Q0 -24.4 6 -26.4','#2a1240',2.6,.4);for(const s of[-1,1]){S(x,`M${s*.1} -25.6C${s*1} -30 ${s*2} -34 ${s*2.6} -38.6C${s*8} -38 ${s*13} -39.4 ${s*18} -42.4C${s*17.4} -36.4 ${s*14.6} -30.6 ${s*11.4} -27.2C${s*7.6} -28 ${s*3.6} -27.4 ${s*.1} -25.6z`,[s>0?0:-18,-42,18,17],'#FFFDFA',{lw:1.05,dark:.2,tex(){soft(x,`M${s*3} -36.4Q${s*9} -36 ${s*13.4} -38.4`,'#A996CC',2,.6);soft(x,`M${s*3} -31Q${s*9} -31.6 ${s*13} -35`,'#C9B8E0',1.4,.45)}});K.stitch(x,`M${s*1.4} -27.2Q${s*6} -29.2 ${s*11} -28.4Q${s*14.8} -32.6 ${s*16.6} -39.4`,'#8E5AC8',.45)}bead(x,0,-26.6,1.7,'#B24F9A')},
  hback(x){hair(x,'M-12.4 -6C-14.6 0 -14.4 4 -13 8.4L-6 7L6 7L13 8.4C14.4 4 14.6 0 12.4 -6z',[-14.6,-6,29.2,14.6],HV,{hot:'#8E6AD8'})},
  head(x){face(x,SKULL,{l:'#fff6ee',m:'#ffe4d2',d:'#efbfae',line:INK});
    for(const s of[-1,1]){hair(x,`M${s*9} -5C${s*12} -2 ${s*13.4} 3 ${s*12.4} 9C${s*10} 8.4 ${s*8.8} 6.6 ${s*9} 4C${s*9.2} 1.6 ${s*8.4} -2 ${s*9} -5z`,[s>0?8:-14,-5,6,17],HV,{lw:1,hot:'#8E6AD8'});el(x,s*10.4,9.6,1.1,1.9,rad(x,s*10.4-.4,9,2,[0,'#fff'],[1,'#B9C6D2']),INK,.7)}
    hair(x,'M-12.6 0C-14.4 -8.6 -9 -14.6 0 -14.6C9 -14.6 14.4 -8.6 12.6 -1C11.4 -3 10.8 -5 10.4 -6.8Q0 -4.6 -10.4 -6.8C-10.8 -5 -11.4 -3 -12.6 -1z',[-13.6,-14.6,27.2,14.6],HV,{hot:'#9A78E8',shine:'M-9.6 -9.4Q0 -12.6 9.6 -9.4',sw:1.5,dark:['M-4 -13Q-6 -8 -5.6 -3.4','M4 -13Q6 -8 5.6 -3.4'],light:[]})}};

/* ----- Granny Zoya: small and square ----- */
RIG.zoya={waist:-10.8,hem:-4,H:51,hip:-10.4,neck:-23.6,hc:-10.6,sh:[8.3,-21.6],arm:[6.4,5.6],leg:9.6,hx:4.4,st:4.6,ankle:2.8,w:1.12,face:'smile',gait:{m:1.38,duty:.46,lift:4,bob:1.5,lean:.05,sw:3.6},
  E:{w:2.05,h:2.8,gap:4.7,y:.7,iris:'#5E7C8C',brow:'#A79C94',bw:1.9,bt:1.2,arch:.9,by0:2.3,my:7.4,m:.92,blush:3.4,
    glasses(x,E){for(const s of[-1,1]){el(x,s*4.5,4.4,3.7,2.6,'rgba(225,245,255,.28)','#8A5A2E',.95);L(x,`M${s*4.5-1.7} 5l1.6 -1.8`,'rgba(255,255,255,.85)',.6)}L(x,'M-1 4Q0 3.2 1 4','#8A5A2E',.95);L(x,'M-8.1 3.8L-11 2.2M8.1 3.8L11 2.2','#8A5A2E',.75);for(const s of[-1,1])L(x,`M${s*8.4} ${-.2}l${s*1.5} -.7M${s*8.5} 1l${s*1.6} .1`,'rgba(170,95,85,.55)',.5)}},hat:[0,-3,1.08],
  arm1:ARM({col:'#A63A3F',r:3.3,q:3.1,w:2.5,cuff:'#8A2C34'}),leg1:calf({r:2.6,col:'#7A6A78'}),shoe:(x,a)=>{S(x,`M-3.4 -4.6H3.6L3.6 ${a-3.4}C5.4 ${a-3.6} 6.6 ${a-2} 6.2 ${a}H-3.2Q-4 ${a-2} -3.4 -4.6z`,[-3.8,-4.6,10,a+4.6],'#8C8A96',{lw:1});F(x,`M-3.4 ${a-1.8}H6.2L6.2 ${a}H-3.2z`,'#4A4258');L(x,`M-3.3 ${a}H6.2`,INK,.8)},
  idle(P,t){const s=sin(t*.9);P.ax=3.6;P.ay=7;P.bx=-3.6;P.by=7;P.ah=P.bh='g';P.as=P.bs=1;P.hr=.03*s;P.lean=-.02+.01*s},
  body(x){S(x,'M-10.4 -13C-11.4 -9.6 -11.8 -7.4 -11.6 -5Q0 -2.4 11.6 -5C11.8 -7.4 11.4 -9.6 10.4 -13z',[-11.8,-13,23.6,10],'#5E7C8C',{tex(){K.folds(x,[[-5,-13,-7,-4,2],[5,-13,7,-4,2],[0,-13,0,-3,1.8]],'#5E7C8C',.5);path(x,'M-11.6 -6.6Q0 -4 11.6 -6.6',null,'#F0CF8E',.9)}});
    neck(x,-24,2.8);S(x,'M-3 -23L3 -23L5 -10H-5z',[-5,-23,10,13],'#FBE9D2',{lw:.9,tex(){for(const[a,b]of[[-2,-19],[1.6,-16.6],[-1.4,-14],[2,-12.6],[.8,-20.6]])flower(x,a,b,1.1,'#E98AA2')}});
    for(const s of[-1,1])S(x,`M${s*2.6} -24.2C${s*6} -25 ${s*9} -24 ${s*10} -21.6C${s*11} -17.6 ${s*11.2} -13.6 ${s*10.8} -10.6Q${s*6} -8.8 ${s*2.2} -9.4C${s*3.4} -14 ${s*3.6} -19.6 ${s*2.6} -24.2z`,[s>0?2:-11.2,-25,9.2,16],'#A63A3F',{tex(){for(let r=0;r<8;r++)for(let q=-7;q<8;q++)L(x,`M${q*1.6+(r%2)*.8} ${-24+r*2}l.5 1.2l.5 -1.2`,'rgba(255,235,215,.17)',.5);path(x,`M${s*3} -24C${s*3.8} -19 ${s*3.6} -14 ${s*2.6} -9.4`,null,'#C75A5C',1.1)}});
    btn(x,[[-3.4,-18.4],[-3.5,-15],[-3.1,-11.8]],'#F0CF8E',.8);S(x,'M5 -14.6h4.4l.2 3.6h-4.4z',[5,-14.6,4.6,3.6],'#96323A',{lw:.8})},
  head(x){const c='#F3E3C8';/* the kerchief: a corner down the back of the neck, the knot, and two ends with a will of their own */
    S(x,'M-10.6 1C-14 6 -15.4 12 -14.4 18.4C-10.4 16.4 -6 13 -4 9z',[-15.4,1,12,18],dk(c,.12),{lw:1,tex(){flower(x,-10.6,11,1.9,'#D8344F','#FFC936')}});
    S(x,'M-11.4 4.4C-15.4 .6 -20 -1 -23.4 .6C-21.6 4.6 -17 7.6 -12 7.4z',[-23.4,-.6,12,8],c,{lw:1});S(x,'M-12 5.6C-16.4 7 -20.4 10 -21.6 13.6C-17.4 14 -12.8 11.4 -10.6 7.6z',[-21.6,5.6,11,8.4],dk(c,.05),{lw:1});S(x,'M-14 3.8C-11.4 2.6 -9 4 -9.2 6.4C-9.6 8.8 -13 9 -14.2 7.2C-14.8 6 -14.8 4.6 -14 3.8z',[-14.6,3,5.6,6],c,{lw:1});
    face(x,'M-11 -1C-11.4 -7.6 -7 -11.8 0 -11.8C7 -11.8 11.4 -7.6 11 -1C12.2 4 11 8 7 10.2C4.6 11.4 2.4 11.6 0 11.6C-2.4 11.6 -4.6 11.4 -7 10.2C-11 8 -12.2 4 -11 -1z');
    hair(x,'M-10.8 -.8C-11 -4 -10 -7 -7.4 -9H7.4C10 -7 11 -4 10.8 -.8C9 -2.4 8 -4 7.4 -5.4C4 -3.8 .8 -4.4 -.6 -6.4C-2 -4 -5.6 -3.4 -8 -4.6C-8.6 -3 -9.6 -1.6 -10.8 -.8z',[-11,-9,22,8.6],'#C9C2C6',{hot:'#ffffff',lw:.95,light:['M-8 -7Q-5 -5.4 -2.4 -6.6','M2 -6.6Q5 -5.2 8 -6.6']});
    S(x,'M-12.4 -.4C-14.6 -9.6 -9 -16.4 0 -16.4C9 -16.4 14.6 -9.6 12.4 -.4C11.2 -4.8 7 -8 0 -8C-7 -8 -11.2 -4.8 -12.4 -.4z',[-13.6,-16.4,27.2,16],c,{fill:rad(x,-4,-13,19,[0,'#FFFDF4'],[.5,c],[1,dk(c,.22)]),tex(){for(const[a,b,r,k]of[[-8.6,-8.4,2.4,'#D8344F'],[-1,-12.4,2.6,'#D8344F'],[7.4,-10.4,2.4,'#D8344F'],[-5,-14.6,1.5,'#E98AA2'],[3.4,-15,1.4,'#E98AA2'],[11.2,-5.6,1.7,'#E98AA2']]){flower(x,a,b,r,k,'#FFC936');for(const s of[-1,1])el(x,a+s*r*1.2,b+r*.7,.75,.45,'#5AA85C')}
      path(x,'M-12.2 -2C-10.6 -6 -7 -9.2 0 -9.2C7 -9.2 10.6 -6 12.2 -2',null,'#A63A3F',.8)}})}};

/* ----- Captain Kapitonov: round ----- */
RIG.captain={H:60,hip:-13.4,neck:-31.4,hc:-10.6,sh:[10.2,-28],arm:[7.4,6.4],leg:[5.8,5.2],hx:4.6,st:5,ankle:2.7,w:1.3,face:'smile',gait:{m:1.3,duty:.5,lift:3.4,bob:1.8,lean:-.03,sw:4},
  E:{w:1.95,h:2.7,gap:4.8,y:-.2,iris:'#2E5F94',brow:'#C4B9C4',bw:2.8,bt:2,arch:1.3,by0:1.7,my:8.2,ny:-5.4,blush:3.2,
    tache(x,k){const u=k==='joy'||k==='shout'?-.8:0;x.save();x.translate(0,-2.4+u);hair(x,'M0 -1.6C-3 -4.4 -7 -3.4 -9.6 -.6C-11.6 1.4 -13.6 1 -15 -1.4C-16.6 2.6 -14 6.6 -9.6 6.4C-5.6 6.4 -2.4 4.6 0 1.8C2.4 4.6 5.6 6.4 9.6 6.4C14 6.6 16.6 2.6 15 -1.4C13.6 1 11.6 1.4 9.6 -.6C7 -3.4 3 -4.4 0 -1.6z',[-16,-4.4,32,11],'#EDE8EC',{hot:'#fff',lw:1,dark:['M-1.6 .4Q-5 3.6 -10 3.6','M1.6 .4Q5 3.6 10 3.6'],light:['M-3 -1.6Q-6.6 -.6 -9.6 2','M3 -1.6Q6.6 -.6 9.6 2']});bead(x,0,-3.4,2,'#F2A08C');x.restore()}},hat:[0,-3,1],
  arm1:ARM({col:'#FFFDF8',shut:1,r:3.5,q:3.2,w:2.6,cuff:'#F2C14E'}),leg1:TR('#2E4A78',{r:3.7,q:3.3,w:3.1}),shoe:SHOE.oxford('#2B2440'),
  idle(P,t){const s=sin(t*.8);P.ax=-3.6;P.ay=9.6;P.bx=4;P.by=9.8;P.ah=P.bh='r';P.lean=.03*s;P.hr=-.03*s;P.px=.8*s},
  walk(P,t,ph){P.lean+=.07*sin(ph*1.3);P.hr-=.06*sin(ph*1.3)},
  freeze(P,t){P.ax=4;P.ay=-10.6;P.az=2;P.ah='r';P.bx=-5;P.by=10;P.fx=2;P.eyes='wide';P.mouth='flat';P.px=.16*sin(t*17)},
  body(x){neck(x,-32,3.4);
    S(x,'M-8.6 -30.8C-4 -32.6 4 -32.6 8.6 -30.8C13.6 -27.6 15.4 -21.4 14.4 -15.6C13.6 -11.4 8 -9.4 0 -9.4C-8 -9.4 -13.6 -11.4 -14.4 -15.6C-15.4 -21.4 -13.6 -27.6 -8.6 -30.8z',[-15,-32.4,30,23],'#FFFDF8',{dark:.2,fill:rad(x,-5,-25,25,[0,'#ffffff'],[.5,'#FBF6FB'],[1,'#CFC4DC']),tex(){soft(x,'M-13 -15Q0 -9 13 -15','#8f7fb0',2.4,.4)}});
    L(x,'M0 -31V-9.6',alpha(INK,.5),.7);btn(x,[[-3,-26],[3,-26],[-3.4,-21.6],[3.4,-21.6],[-3.4,-17.2],[3.4,-17.2]],'#F2C14E',1.05);
    S(x,'M-14 -15.6Q0 -10.4 14 -15.6L13.4 -13Q0 -8 -13.4 -13z',[-14,-15.6,28,7],'#2E4A78',{lw:.95});rr(x,-2.2,-12.6,4.4,3,.6,'#F2C14E',INK,.8);
    S(x,'M-6.4 -31.8L0 -28.4L6.4 -31.8L4 -26.8L0 -28L-4 -26.8z',[-6.4,-32,12.8,5.4],'#2E4A78',{lw:.9});
    for(const s of[-1,1]){S(x,`M${s*6.4} -31.8L${s*12.4} -28.6L${s*11} -26.6L${s*5.6} -29.6z`,[s>0?5:-12.4,-32,7,5.4],'#F2C14E',{lw:.9})}},
  head(x){ear(x,-11.2,.6,-1);ear(x,11,.6,1);face(x,'M-11.2 -1C-11.6 -8 -7 -11.8 0 -11.8C7 -11.8 11.6 -8 11.2 -1C12.8 4.6 11 9 7 10.8C4.6 11.8 2.4 12 0 12C-2.4 12 -4.6 11.8 -7 10.8C-11 9 -12.8 4.6 -11.2 -1z',{l:'#ffeede',m:'#ffd0b2',d:'#e8a084',line:INK});
    for(const s of[-1,1])hair(x,`M${s*11.4} -3.6C${s*13} -5 ${s*12.4} -8.6 ${s*9.6} -9.4L${s*8.8} -5.6C${s*9.8} -3.4 ${s*10.4} -2.4 ${s*11.4} -3.6z`,[s>0?8:-13,-9.4,5,7],'#EDE8EC',{lw:.95,hot:'#fff'});
    /* the cap is two sizes too small */
    S(x,'M-6.6 -11.4C-9.4 -14.6 -7 -18 .4 -18C7.6 -18 10 -14.6 7.2 -11.4Q.4 -13.4 -6.6 -11.4z',[-9,-18,18,7],'#FFFDF8',{dark:.16});S(x,'M-6.8 -9.4Q.4 -12 7.4 -9.4L7.2 -12.4Q.4 -14.8 -6.6 -12.4z',[-6.8,-14.8,14,5.6],'#2E4A78',{lw:.95});S(x,'M-6.4 -9.4Q.6 -11.8 7.2 -9.4Q4.4 -7.4 .6 -7.4Q-3.6 -7.4 -6.4 -9.4z',[-6.4,-11.4,13.6,4],'#2B2440',{lw:.9});
    x.save();x.translate(.4,-12.6);x.scale(.5,.5);L(x,'M0 -2.6V3M-2 -1h4M-3 .8Q-2.4 3.2 0 3.2Q2.4 3.2 3 .8','#F2C14E',1.6);x.restore()}};

/* ----- Raisa Lvovna: a monument with a whistle ----- */
RIG.raisa={waist:-14,hem:-4.4,H:69,sitx:3.4,hip:-15,neck:-35.4,hc:-11,sh:[9,-32.8],arm:[8.6,7.4],leg:13.8,hx:3.8,st:4.2,ankle:2.8,w:1.15,face:'flat',gait:{m:1.18,duty:.42,lift:4.6,bob:.9,lean:-.02,sw:4},skirt:.5,
  E:{w:2.25,h:3.05,gap:4.75,y:1.1,iris:'#5B6B3A',lash:1,brow:'#5E2E28',bw:2.3,bt:1.1,arch:1.5,by0:1.6,my:7.4,blush:3.2,lip:'#E0604F'},hat:[0,-2.4,1.02],
  arm1:ARM({col:'#34495E',r:3.4,q:3.1,w:2.5,cuff:'#F2C14E'}),leg1:calf({col:'#6E5B66',r:2.6}),shoe:SHOE.pump('#2B2440'),
  idle(P,t){const s=sin(t*.7);P.ax=2.6;P.ay=13.4;P.bx=-2.6;P.by=13.4;P.sy*=1.005;P.hr=.012*s;P.hy=-.4},
  freeze(P,t){P.ax=-3.4;P.ay=-1.6;P.at='whistle';P.ah='g';P.az=2;P.bx=-9;P.by=1;P.bh='o';P.eyes='wide';P.px=.12*sin(t*17)},
  body(x){neck(x,-36,3);
    S(x,'M-8 -17C-9 -12 -9.4 -8.6 -9 -5.4Q0 -3 9 -5.4C9.4 -8.6 9 -12 8 -17z',[-9.4,-17,18.8,13.6],'#2C3E52',{side:1,tex(){K.folds(x,[[3,-16,4,-4,1.8]],'#34495E',.5)}});
    S(x,'M-9.6 -34.4C-5 -36.6 5 -36.6 9.6 -34.4C12 -30.4 10.6 -25 8.8 -21.6C9.4 -19.4 9.8 -17.2 9.8 -15Q0 -12.6 -9.8 -15C-9.8 -17.2 -9.4 -19.4 -8.8 -21.6C-10.6 -25 -12 -30.4 -9.6 -34.4z',[-11.4,-36.4,22.8,23],'#34495E',{side:1,tex(){K.folds(x,[[-6,-32,-6.6,-22,2],[6,-32,6.6,-22,2]],'#34495E',.5)}});
    S(x,'M-3.4 -36.4L0 -28L3.4 -36.4z',[-3.4,-36.4,6.8,8.4],'#FFFDF8',{lw:.85});for(const s of[-1,1])S(x,`M${s*.2} -27L${s*3} -36.6L${s*6} -35.4L${s*5} -30.4z`,[s>0?0:-6,-36.6,6,9.6],'#40586F',{lw:.9});
    S(x,'M-1.4 -34.6L0 -29L1.4 -34.6L0 -35.6z',[-1.4,-35.6,2.8,6.6],'#C93A57',{lw:.8});
    btn(x,[[-2.4,-24.6],[2.4,-24.6],[-2.6,-20.8],[2.6,-20.8],[-2.6,-17.2],[2.6,-17.2]],'#F2C14E',1);
    for(const s of[-1,1])rr(x,s*8.4-2.6,-35.4,5.2,2.2,.8,'#F2C14E',INK,.8);
    L(x,'M-4 -34Q-6.4 -29 -5.4 -25.6','#F2E3C0',.8);x.save();x.translate(-5,-24.6);x.scale(.8,.8);TOOL.whistle[4](x);x.restore();S(x,'M4.4 -30.4h4l-.2 3.4h-3.6z',[4.4,-30.4,4,3.4],'#C93A57',{lw:.7})},
  head(x){const H='#96503A';hair(x,'M-6.4 -13C-9 -18.4 -5 -23 0 -23C5 -23 9 -18.4 6.4 -13C4 -11 -4 -11 -6.4 -13z',[-7.6,-23,15.2,12],H,{lw:1.05,dark:['M-5 -14Q-4 -20 2 -20.6','M-1 -13Q3 -15 4.4 -19'],light:['M-5.4 -17Q-3 -21.4 1.4 -21.6','M2 -14.4Q4.6 -16 5 -18.4']});S(x,'M-6 -13.6Q0 -11.4 6 -13.6L6 -11.4Q0 -9.4 -6 -11.4z',[-6,-14,12,4.6],'#34495E',{lw:.9});
    ear(x,-11.2,2,-1);ear(x,11,2,1);bead(x,-12.8,5,.95,'#F2C14E');bead(x,12.8,5,.95,'#F2C14E');face(x,jaw);
    hair(x,'M-11.8 .4C-13.4 -8 -9 -13.2 0 -13.2C9 -13.2 13.4 -8 11.8 .4C10.6 -3 8.6 -6 5.4 -7.8C3 -6 -2 -5.6 -5.6 -7C-8.6 -5.4 -10.8 -2.8 -11.8 .4z',[-12.8,-13.2,25.6,13.6],H,{lw:1.05,shine:'M-9 -7.6Q-3 -11 5 -10.4',sw:1.3,dark:['M5 -8.6Q-1 -9.4 -4 -12','M-5.4 -8Q-7.6 -9 -8.6 -10.6'],light:['M9 -8Q11 -5 11 -2.4']})}};

/* ================= poses ================= */
const NUM='px py rx rot piv lie sx sy lean crouch sway hx hy hr ax ay bx by az bz as bs atr btr fx fy fr gx gy gr tail look gl ux uy cx cy legz kn'.split(' '),NN=NUM.length;
const rest=(P,R)=>{for(let i=0;i<NN;i++)P[NUM[i]]=0;P.sx=P.sy=1;P.ax=3.2;P.ay=12.6;P.bx=-3.2;P.by=12.6;P.ah=P.bh='r';P.at=P.bt=null;P.az=P.bz=1;P.face=null;P.eyes=null;P.mouth=null;P.sit=0;P.back=0;P.carry=0;P.cx=1;P.cy=-14.5;P.crawl=0;P.prop=null;return P};
const tri=v=>abs(((v%1)+1)%1*2-1),sm=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
/* walking: feet stand still on the floor while they carry weight (44 units of floor to one turn of ph) */
function gait(P,R,ph,o){const g=R.gait,m=g.m*(o.m||1),d=o.duty||g.duty,len=44/m*d,c=ph*m/TAU,l=(o.lift||g.lift);let k=0;
  for(const f of[0,.5]){const u=((c+f)%1+1)%1;let X,Y=0,r=0;
    if(u<d){const v=u/d;X=len*(.5-v);r=v<.16?-.42*(1-v/.16):v>.72?(v-.72)/.28*.55:0;Y=v>.72?-(v-.72)/.28*1.1:0}
    else{const v=(u-d)/(1-d);const n=-min(.8,(1-d)/d)*len,w=v*v,z=w*v;X=len*(-2*z+3*w-.5)+n*(2*z-3*w+v);Y=-1.1*(1-v)-l*sin(v*PI)*(1-.25*v);r=.55*(1-v*1.9);if(r<-.42)r=-.42}
    if(f){P.gx=X+R.st*.55;P.gy=Y;P.gr=r}else{P.fx=X-R.st*.55;P.fy=Y;P.fr=r}k=k}
  const s=sin(c*TAU),b=o.bob==null?g.bob:o.bob;P.py-=b*abs(cos(c*TAU+.5))-b*.25;P.sy*=1+.018*cos(2*c*TAU+1);P.sx*=1-.012*cos(2*c*TAU+1);
  P.lean+=(o.lean==null?g.lean:o.lean)+.02*s;P.sway+=-.1*(R.skirt||1)+.07*sin(2*c*TAU);P.hr+=-.05+.045*sin(c*TAU+.6);P.hy+=.5*cos(2*c*TAU+.4);P.tail+=.42+.16*sin(2*c*TAU-.8);
  const w=o.sw==null?g.sw:o.sw;/* arms against the legs: the one in front comes up, the one behind goes behind the body */
  const q=-cos(c*TAU+.15);P.ax=2.6+w*q;P.ay=12-2.6*max(0,q)-.6*abs(q);P.az=q<-.35?0:1;P.bx=-2.2-w*q;P.by=12-2.6*max(0,-q)-.6*abs(q);P.bz=1;return q}
const breathe=(P,t,a=1)=>{const s=sin(t*2.2);P.sy*=1+.011*a*s;P.sx*=1-.006*a*s;P.hy-=.28*a*s;P.ay-=.3*a*s;P.by-=.3*a*s;P.tail+=.035*sin(t*1.1)};
const both=(P,x,y,z)=>{P.ax=x;P.ay=y;P.bx=-x;P.by=y;if(z)P.az=P.bz=z};
/* sitting: the seat is 11 units high under a grown-up */
const seat=(P,R,h=1)=>{P.sit=1;P.crouch=max(1.5,-R.hip-11)/R.lu;P.fx=R.sitx||6.5;P.gx=(R.sitx||6.5)-.5;P.fr=-.12;P.gr=-.05;P.sway=.12};
/* down on the floor: a skirt or a long coat (R.waist, R.hem) sinks and spreads, trousers bend */
const down=P=>{P.kn=1};
const ANIM={
  idle(P,t,R){breathe(P,t);const s=sin(t*.62);P.px=.7*s;P.lean=.018*s;P.hr=-.03*s+.02*sin(t*.31);const g=(t*.19)%1;P.gl=g>.4&&g<.62?sm(min(g-.4,.62-g)*22)*(g*5%1>.5?1:-1):0;if(R.idle)R.idle(P,t,R)},
  walk(P,t,R,ph,p,o){if(!R.crawl)gait(P,R,ph,o.carrying?{sw:2.5}:{});if(R.walk&&!o.carrying)R.walk(P,t,ph)},
  run(P,t,R,ph){if(R.run)return R.run(P,t,ph);const s=gait(P,R,ph,{m:.86,duty:.27,lift:7,bob:4,lean:.24});P.ax=3.4+6.6*s;P.ay=8-3*s;P.bx=1-6.6*s;P.by=8+3*s;P.ah=P.bh='g';P.tail+=.5;P.hr-=.1},
  carry(P,t,R,ph,p,o){if(o.moving!==false)gait(P,R,ph,{sw:0,lean:-.04,bob:1.7});else breathe(P,t);P.ax=.4;P.ay=9.6;P.bx=1.6;P.by=9.6;P.ah=P.bh='g';P.lean-=.05;P.hy-=.4;P.carry=1;P.cy=-19.2+.0*t;P.ax-=.2},
  wipe(P,t){const a=t*9;P.ax=9.2+2.4*cos(a);P.ay=3.6+2.2*sin(a);P.ah='g';P.at='rag';P.bx=-1.4;P.by=8.6;P.lean=.13+.02*cos(a);P.hr=.06;P.px=.8*cos(a);P.look=1;P.tail=.1*sin(a);P.sway=.05*cos(a);P.uy=.3},
  mop(P,t){const a=t*7.2,s=sin(a);P.prop='mop';P.ux=13+7*s;P.uy=0;P.lean=.12+.07*s;P.px=1.6*s;P.sway=-.12*s;P.hr=-.06*s+.05;P.ax=6+3.2*s;P.ay=8.4;P.bx=5.4+2.2*s;P.by=1.2;P.ah=P.bh='g';P.gx=-2;P.fx=1.6;P.tail=.2-.24*cos(a);P.az=P.bz=1},
  dust(P,t){const a=t*11,s=sin(a);P.py=-2.4;P.fy=P.gy=0;P.fr=P.gr=.62;P.fx=-1;P.gx=1;P.lean=.05;P.ax=7+2.4*s;P.ay=-10.4+cos(a);P.ah='g';P.at='duster';P.atr=.55+.42*s;P.az=2;P.bx=-7;P.by=7.6;P.bh='o';P.hr=-.13;P.hy=-.6;P.look=-1;P.tail=-.12+.08*s;P.sway=.06*s},
  kneel(P,t){const a=t*8.5,s=sin(a);down(P);P.crouch=6.8;P.fx=6;P.gx=-6;P.gr=1.1;P.gy=-.4;P.lean=.3;P.ax=7.4+1.6*s;P.ay=13-1.6*max(0,s);P.bx=9.4-1.6*s;P.by=13-1.6*max(0,-s);P.hr=-.1+.03*s;P.look=1;P.tail=-.24;P.sway=-.1},
  shake(P,t){const a=t*9,s=sin(a);P.prop='blanket';P.ux=s;P.uy=cos(a);P.py=-1.2*max(0,s);P.ax=6.6;P.ay=2-5.4*s;P.bx=9;P.by=2.6-5.4*s;P.ah=P.bh='g';P.az=P.bz=1;P.lean=-.05+.06*s;P.hr=-.05*s;P.fr=P.gr=.12*max(0,s);P.tail=.22*cos(a)},
  pour(P,t,R,ph,p){const k=p==null?.5-.5*cos(t*1.6):sm(min(1,p*3));P.ax=9;P.ay=.2-.6*k;P.ah='g';P.at='kettle';P.atr=.62*k;P.bx=7.6;P.by=9.6;P.bh='g';P.bt='glass';P.lean=.05;P.hr=.1;P.look=1;P.tail=.05*sin(t*2)},
  stir(P,t){const a=t*5;P.ax=9+2.2*cos(a);P.ay=7+1.1*sin(a);P.ah='g';P.at='spoon';P.atr=.16*cos(a);P.bx=-4.6;P.by=8.4;P.bh='g';P.bz=1;P.lean=.07+.02*cos(a);P.hr=.07+.03*sin(a*.5);P.look=1;P.tail=.06*cos(a);P.sway=.03*cos(a)},
  clap(P,t){const k=abs(sin(t*7.5)),q=1.4+4.4*k;P.ax=-4.6+q;P.ay=4.4;P.bx=7-q;P.by=4.6;P.ah=P.bh='r';P.az=P.bz=2;P.py=-1.3*k;P.hr=.03*sin(t*7.5);P.tail=.1*k;P.sy=1+.02*k},
  shout(P,t){const k=.5+.5*sin(t*13);P.ax=5.4;P.ay=-6.6;P.ah='o';P.az=2;P.bx=-4.6;P.by=8.6;P.bh='g';P.lean=.13+.02*k;P.hx=.8;P.hy=-.4-.3*k;P.hr=-.09;P.tail=.24;P.sway=-.06;P.mouth=k>.35?'shout':'talk';P.sy=1+.012*k},
  hug(P,t){const s=sin(t*2.4);P.ax=5.2;P.ay=5.4;P.bx=10.4;P.by=8.2;P.az=P.bz=2;P.ah=P.bh='r';P.lean=.12+.03*s;P.hr=.17+.03*s;P.hx=1;P.eyes='joy';P.mouth='smile';P.px=.8*s;P.sway=.04*s},
  sit(P,t,R){seat(P,R);breathe(P,t);P.ax=.6;P.ay=10.4;P.bx=3;P.by=10.4;P.az=P.bz=1;P.hr=.02*sin(t*.7);P.fr+=.1*sin(t*2.2);P.gr+=.1*sin(t*2.2+1.4)},
  /* she lifts the mug, breathes the steam... and somebody shouts. With o.drink nobody does. */
  tea(P,t,R,ph,p,o){const q=p==null?(t/6.5)%1:p,up=o.drink?sm(q*4):sm(q*3.2)*(1-sm((q-.66)*12)),h=o.drink?1-.0*q:0;breathe(P,t,.8);P.ax=1.2-2.6*up;P.ay=7.4-7.6*up;P.bx=1.6;P.by=9.6-6.6*up;P.ah='g';P.bh='r';P.at='mug';P.az=P.bz=up>.25?2:1;P.hr=.09*up;P.hy=.3*up;
    if(q>.3&&q<.64)P.eyes='joy',P.mouth='smile';if(o.drink&&q>.35){P.eyes='closed';P.mouth=q>.75?'smile':'none'}else if(!o.drink&&q>=.66&&q<.9){P.eyes='wide';P.mouth='o';P.hr=-.09;P.hy=-1.1;P.look=-1;P.sy=1.03}},
  sleep(P,t,R){const s=sin(t*1.5);if(R.sleep)return R.sleep(P,t,R);P.lie=1;P.rx=.44;P.rot=-1.42;P.piv=R.lie||9;P.crouch=-1;P.hr=.36;P.hx=.6;P.sy=1;P.sx=1+.02*s;P.ax=4;P.ay=-1.6;P.bx=8;P.by=-2.4;P.az=P.bz=2;P.fx=7;P.fy=-5;P.gx=9.5;P.gy=-2;P.fr=.5;P.gr=.5;P.eyes='sleep';P.mouth='sleep';P.tail=-.3},
  doze(P,t,R){const s=sin(t*1.5);seat(P,R);P.sy=1+.016*s;P.hr=.3+.02*s;P.hx=1.4;P.hy=1.2+.4*s;P.ax=.2;P.ay=10.6;P.bx=3;P.by=10;P.eyes='sleep';P.mouth='sleep';P.lean=.05},
  /* in a bed seen from its foot: only the head on the pillow and two hands; X,Y is the edge of the blanket */
  inbed(P,t){P.sy=1+.012*sin(t*1.5);P.hr=.14+.015*sin(t*1.5);P.eyes='sleep';P.mouth='sleep'},
  dance(P,t,R){if(R.dance)return R.dance(P,t,R);const a=t*5.6,s=sin(a),c=abs(cos(a));P.px=3*s;P.py=-2.6*c;P.lean=.09*s;P.hr=-.13*s;P.ax=8+2*s;P.ay=1-6*s;P.bx=-8+2*s;P.by=1+6*s;P.ah=P.bh='o';P.sway=.2*sin(a+.8);P.fx=1+2*max(0,s);P.gx=-1+2*min(0,s);P.fy=-3.4*max(0,s);P.gy=-3.4*max(0,-s);P.fr=.3*max(0,s);P.gr=.3*max(0,-s);P.tail=.34*sin(a-.9);P.eyes='joy';P.mouth='joy'},
  cry(P,t,R){if(R.cry)return R.cry(P,t,R);const s=sin(t*11);P.ax=-2.2;P.ay=-3.2;P.bx=2.2;P.by=-3.2;P.ah=P.bh='g';P.az=P.bz=2;P.hy=1+.4*s;P.hr=.06*sin(t*3);P.py=.3*s;P.lean=.05;P.eyes='cry';P.mouth='cry';P.tail=.04*s},
  tantrum(P,t,R){if(R.tantrum)return R.tantrum(P,t,R);const a=t*15,s=sin(a),c=cos(a);P.lie=1;P.rx=.44;P.rot=-1.5;P.piv=8.5;P.crouch=-1;P.hr=.2+.06*s;P.hy=.6*c;P.ax=7+1*s;P.ay=-4-6*max(0,s);P.bx=-8;P.by=-3-5*max(0,-s);P.ah=P.bh='g';P.az=2;P.bz=1;P.fx=6*max(0,c)+1;P.fy=-3*max(0,c);P.gx=6*max(0,-c)-1;P.gy=-3*max(0,-c);P.eyes='cry';P.mouth='shout';P.tail=.2*s;P.py=-.8*abs(s)},
  wave(P,t){const s=sin(t*9);breathe(P,t);P.ax=8.4+2.2*s;P.ay=-10.6-.6*abs(s);P.ah='o';P.az=2;P.lean=-.03;P.hr=.08+.03*s;P.tail=.1*s;P.bx=-3.8;P.by=11.6},
  salute(P,t,R,ph,p){const k=p==null?1:sm(p*5);P.ax=lerp(3,7,k);P.ay=lerp(12.6,-7.6,k);P.az=k>.4?2:1;P.ah='r';P.bx=-1.4;P.by=13;P.sy=1+.02*k;P.hy=-.8*k;P.hr=-.04;P.lean=-.04;breathe(P,t,.5)},
  tiptoe(P,t,R,ph,p,o){if(R.tiptoe)return R.tiptoe(P,t,ph);const s=gait(P,R,ph,{m:1,duty:.56,lift:7.6,bob:1.4,lean:.16});P.py-=1.4;P.fr=max(P.fr,.4);P.gr=max(P.gr,.4);P.ax=6.4;P.ay=2.4+1.6*s;P.bx=7.4;P.by=4.6-1.6*s;P.ah=P.bh='r';P.az=P.bz=1;P.hy=1;P.hx=1;P.tail*=.4;P.sway*=.5},
  freeze(P,t,R){if(R.freeze)return R.freeze(P,t,R);P.fx=5;P.fy=-6;P.fr=-.2;P.gr=.25;P.ax=9.6;P.ay=.4;P.bx=-9.4;P.by=2.6;P.ah=P.bh='o';P.lean=.1;P.hr=-.09;P.px=.24*sin(t*17);P.eyes='wide';P.mouth='flat';P.tail=.5},
  shiver(P,t){const s=sin(t*31);P.px=.55*s;P.ax=-3.6;P.ay=6;P.bx=3.6;P.by=6.8;P.az=P.bz=1;P.ah=P.bh='r';P.hy=1.6;P.hr=.02*sin(t*27);P.crouch=.8;P.sy=.985;P.fx=-1.6;P.gx=1.6;P.fr=.1*s;P.gr=-.1*s;P.eyes='sad';P.mouth='tired'},
  bow(P,t,R,ph,p){const k=p==null?.5-.5*cos(t*1.7):sin(clamp(p,0,1)*PI);P.lean=.62*k;P.hr=.2*k;P.ax=-6+3*(1-k);P.ay=6+5*(1-k);P.bx=-8.6*k-3*(1-k);P.by=12-7*k;P.bh='o';P.az=1;P.gx=-3.6*k;P.crouch=1.4*k;P.eyes=k>.5?'closed':null;P.sway=-.3*k;P.tail=-.5*k},
  faint(P,t,R,ph,p){const q=p==null?min(1,(t*.45)%1.6):p,a=sm(q*3),b=sm((q-.38)*2.1),w=sin(q*14)*(1-b);P.ax=lerp(3,-3.6,a);P.ay=lerp(12.6,-9.6,a);P.ah='r';P.az=2;P.bx=-3-6*a;P.by=12.6-3*a-3*b;P.bh='o';P.hr=-.2*a+.45*b;P.lean=-.08*a*(1-b)+.03*w;P.px=1.6*w-4*b;P.rot=-1.5*b;P.piv=9*b;P.lie=b;P.rx=.2*b;P.eyes=q>.2?'closed':'wide';P.mouth=b>.9?'sleep':'o';P.fx=2*w+4*b;P.fy=-4*b;P.gx=6*b;P.tail=-.3*b;P.sway=.1*w},
  climb(P,t,R,ph){const c=ph*1.2,s=sin(c);P.ax=7;P.ay=-5-4.6*s;P.bx=-7;P.by=-5+4.6*s;P.ah=P.bh='g';P.az=P.bz=1;P.fx=-1;P.gx=1;P.fy=-3.4-3*s;P.gy=-3.4+3*s;P.fr=P.gr=.2;P.py=-1+.6*abs(s);P.px=.8*s;P.hr=-.07;P.hy=-.4;P.tail=.1*s;P.look=-1;P.sway=.08*s},
  talk(P,t){breathe(P,t);const a=t*4.2;P.ax=7.2+1.4*sin(a);P.ay=3.4+1.8*cos(a*1.3);P.ah='o';P.bx=-4;P.by=11.4;P.hr=.05*sin(a*.7);P.mouth=sin(t*15)>-.1?'talk':'smile';P.lean=.02*sin(a*.5)},
  point(P,t){breathe(P,t);P.ax=13;P.ay=-1.4;P.ah='p';P.bx=-4.6;P.by=8.4;P.bh='g';P.lean=.06;P.hr=-.02},
  hips(P,t){breathe(P,t);P.ax=4.4;P.ay=8.4;P.bx=-4.4;P.by=8.4;P.ah=P.bh='g';P.as=P.bs=1;P.lean=-.03;P.hr=.03*sin(t*.9)},
  think(P,t){breathe(P,t);P.ax=-1;P.ay=-1.6;P.ah='r';P.az=2;P.bx=5.4;P.by=7.4;P.bz=1;P.hr=.09+.02*sin(t);P.look=-1;P.eyes='half';P.mouth='side'},
  photo(P,t){breathe(P,t,.5);P.at='camera';P.ax=-1.2;P.ay=-6.4;P.bx=5.6;P.by=-5.4;P.ah=P.bh='g';P.az=P.bz=2;P.lean=.09;P.crouch=.8;P.hr=.03;P.gx=-1.4;P.fx=1.4;P.eyes='closed';P.mouth='side'},
  write(P,t){breathe(P,t,.5);P.bt='board';P.bx=5.2;P.by=6.2;P.bh='g';P.at='pencil';P.ax=2.2+1.2*sin(t*9);P.ay=4+.7*sin(t*21);P.ah='g';P.hr=.12;P.look=1;P.az=P.bz=1},
  read(P,t){breathe(P,t,.7);P.at='book';P.ax=.6;P.ay=5.6;P.bx=5.6;P.by=5.6;P.ah=P.bh='g';P.hr=.1;P.look=1},
  hang(P,t){const s=sin(t*6);P.ax=8.6+.6*s;P.ay=-10.4;P.bx=-8.6-.6*s;P.by=-10.2;P.ah=P.bh='g';P.az=P.bz=1;P.py=-1.6;P.fr=P.gr=.45;P.fx=-.8;P.gx=.8;P.hr=-.13;P.look=-1;P.tail=-.1},
  brush(P,t){const s=sin(t*12);down(P);P.crouch=5.8;P.fx=5;P.gx=-6;P.gr=1;P.lean=.3;P.at='brush';P.ax=10+2.6*s;P.ay=10.4;P.bx=6;P.by=12;P.ah='g';P.az=1;P.hr=-.08+.03*s;P.look=1;P.px=.7*s;P.tail=-.2},
  sweep(P,t){const s=sin(t*8);down(P);P.crouch=6;P.fx=5.4;P.gx=-6;P.gr=1;P.lean=.27;P.at='brushlet';P.ax=6.4+2.4*s;P.ay=13;P.bt='pan';P.bx=12.4;P.by=13.6;P.ah=P.bh='g';P.hr=-.08;P.look=1;P.tail=-.2},
  hose(P,t){const s=sin(t*20);P.at='hose';P.ax=9.4;P.ay=3+.3*s;P.bx=6;P.by=6.4;P.ah=P.bh='g';P.lean=-.05+.01*s;P.gx=-2;P.fx=1.6;P.hr=-.03;P.px=.2*s},
  lantern(P,t){breathe(P,t);P.at='lantern';P.ax=8.6;P.ay=-1.6;P.ah='g';P.atr=.05*sin(t*2);P.az=1},
  cheer(P,t){const c=abs(sin(t*6));P.py=-4*c;P.ax=6.4;P.ay=-11;P.bx=-6.4;P.by=-11;P.az=P.bz=2;P.ah=P.bh='o';P.fr=P.gr=.4*c;P.sy=1+.03*c;P.eyes='joy';P.mouth='joy';P.tail=.2-.4*c;P.sway=.02},
  scoop(P,t){const s=sin(t*7);down(P);P.crouch=5;P.fx=5;P.gx=-5;P.gr=.9;P.lean=.24;P.at='scoop';P.ax=9+1.4*s;P.ay=9-1.6*s;P.atr=.3+.4*s;P.bx=5;P.by=13;P.ah='g';P.hr=-.06;P.look=1},
  wind(P,t){const a=t*9;P.ax=6+2.2*cos(a);P.ay=6+2.2*sin(a);P.bx=6.4;P.by=6;P.ah=P.bh='g';P.at='coil';P.lean=.05;P.hr=.08;P.look=1},
  fan(P,t){ANIM.idle(P,t,{});const s=sin(t*9);P.ax=5;P.ay=-2+.5*s;P.ah='g';P.at='fan';P.atr=.4*s;P.az=2}
};
/* wiping one's shoes on the mat, first one, then the other */
ANIM.feet=function(P,t,R){const c=(t*1.5)%2,a=c<1,s=sin(t*17);breathe(P,t,.5);P.px=a?-1.2:1.2;P.lean=a?-.05:.05;P.hr=-.1;P.hy=-.4;P.ax=5.4;P.ay=8.6;P.bx=-5.4;P.by=8.6;P.ah=P.bh='g';if(a){P.fx=2.6+2.8*s;P.fy=-.7;P.fr=-.12}else{P.gx=-1+2.8*s;P.gy=-.7;P.gr=-.12}};
ANIM.search=ANIM.kneel;ANIM.lie=ANIM.sleep;ANIM.nap=ANIM.doze;ANIM.push=function(P,t){const s=sin(t*6);P.ax=12;P.ay=2;P.bx=11;P.by=4;P.ah=P.bh='o';P.lean=.24+.03*s;P.gx=-6;P.gr=.4;P.fx=1;P.hr=-.1};
ANIM.bye=ANIM.wave;ANIM.giggle=function(P,t){const s=sin(t*14);P.ax=-1;P.ay=-2;P.az=2;P.bx=3;P.by=8;P.py=-.5*abs(s);P.hr=.08;P.eyes='joy';P.mouth='smile'};

/* ================= things in hands =================
   Painted round the fist at 0,0, upright. [w,h,ax,ay,painter] */
const steel='#B9C6D2',woodc='#C98350';
const pole=(x,y0,y1,w,c)=>S(x,K.rd(-w/2,y0,w,y1-y0,w/2),[-w/2,y0,w,y1-y0],c,{side:1,lw:.9,rim:0,under:0});
const TOOL={
  get cloth(){return TOOL.rag},get broom(){return TOOL.brushlet},
  rag:[16,14,8,5,x=>S(x,'M-5.6 -1C-3 -3.4 3.4 -3.2 5.8 -.8C6.8 2.4 5 5.4 6.2 7.4Q3 5.6 1.4 7.8Q-1 5.8 -3.4 7.6Q-4.4 5 -6 5C-5 3 -6.6 1.4 -5.6 -1z',[-6.6,-3.4,13.4,11.2],'#8ED0D6',{lw:1.05,tex(){K.folds(x,[[-2,-2,-4,7,1.6],[2,-2,3.4,7,1.6]],'#8ED0D6',.5);K.stitch(x,'M-5 4.6Q0 3 5.4 5')}})],
  duster:[20,30,10,25,x=>{pole(x,-10,5,1.8,woodc);for(const[a,b,r]of[[-3.6,-13,3],[3.6,-13,3],[-2.8,-17.4,3],[2.8,-17.4,3],[0,-20.4,3],[0,-14.6,3.6]])el(x,a,b,r+.95,r+1.1,INK);
    for(const[a,b,r,c]of[[-3.6,-13,3,'#EE7FA2'],[3.6,-13,3,'#E4668E'],[-2.8,-17.4,3,'#F79DB9'],[2.8,-17.4,3,'#EE7FA2'],[0,-20.4,3,'#FFB3C9'],[0,-14.6,3.6,'#F58FB0']])el(x,a,b,r,r+.2,rad(x,a-r*.4,b-r*.5,r*1.7,[0,lt(c,.4)],[1,dk(c,.14)]));
    L(x,'M-1.4 -19.6L-.2 -11M1.8 -18.4L.4 -11M-4.6 -14.6L-1 -10.6M4.6 -14.4L1 -10.6','rgba(255,250,240,.6)',.6);rr(x,-1.8,-10.8,3.6,2,.8,'#F2C14E',INK,.8)}],
  spoon:[8,24,4,8,x=>{pole(x,-7,11,1.7,'#D9A066');S(x,'M-2.2 12C-2.2 9.6 2.2 9.6 2.2 12C2.2 15 -2.2 15 -2.2 12z',[-2.2,10,4.4,4.6],'#D9A066',{lw:.9})}],
  kettle:[24,22,10,8,x=>{L(x,'M-3.4 3.4C-5 -4.6 5 -4.6 3.6 3.4',INK,2.7);L(x,'M-3.4 3.4C-5 -4.6 5 -4.6 3.6 3.4','#7A5038',1.5);S(x,'M-5.4 5C-6.8 10.4 -5 12.6 -4 12.8H4.6C5.8 12.4 7 10.6 6 6.4L10.6 3.2L9.4 2L4.8 4C2 2.6 -3 2.4 -5.4 5z',[-6.6,2.4,17,10.4],'#E4576F',{rim:.7});L(x,'M-4.4 6.4Q-5 9 -4.2 10.8','rgba(255,255,255,.8)',1.1);bead(x,0,2.8,1,'#FFE19A');for(const[a,b]of[[-1,8],[2.4,7],[1.4,10.6]])el(x,a,b,.8,.8,'#fff6ee')}],
  glass:[12,14,6,8,x=>{S(x,'M-3 -5.4H3L2.6 3H-2.6z',[-3,-5.4,6,8.4],'#D8954A',{fill:lin(x,-3,0,3,0,[0,'#F3C27C'],[.5,'#C9742E'],[1,'#8E4A1E']),lw:.9});L(x,'M-1.8 -4.4L-1.6 1.6','rgba(255,255,255,.8)',.7);rr(x,-3.4,-1,6.8,4.6,1,K.metal?lin(x,-3.4,0,3.4,0,[0,'#8D9AA6'],[.35,'#F2F6F8'],[1,'#7C8894']):steel,INK,.9);L(x,'M3.4 0C6.2 0 6 3 3.4 3',INK,1.1);L(x,'M-2 1.2h4','rgba(90,80,110,.5)',.5)}],
  mug:[18,16,8,9,x=>{x.scale(1.16,1.16);L(x,'M3.6 -3.4C7.6 -3.8 7.4 2.2 3.4 1.8',INK,2.9);L(x,'M3.6 -3.4C7.6 -3.8 7.4 2.2 3.4 1.8','#FFF6E6',1.3);S(x,'M-4 -5.2L-3 -4.6L-2.4 -5.2H4C4.2 -1 4 2 3.2 3.6H-3.2C-4 2 -4.2 -1 -4 -5.2z',[-4.2,-5.2,8.4,8.8],'#FFF6E6',{dark:.18});F(x,heart(-.2,-.6,1.6),'#F45F8A');L(x,'M-3.4 -5.2H3.6','#8E4A1E',.9)}],
  suitcase:[30,26,15,3,x=>{x.scale(.82,.82);L(x,'M-4 4C-4 -1.6 4 -1.6 4 4',INK,2.8);L(x,'M-4 4C-4 -1.6 4 -1.6 4 4','#7A4A32',1.5);S(x,K.rd(-12,3.4,24,17,3),[-12,3.4,24,17],'#C98350',{tex(){K.fibres(x,-12,3.4,24,17,SN.rng(3),'h',.08);for(const a of[-8.4,6])rr(x,a,3,2.6,18,0,'rgba(110,56,40,.55)')}});for(const[a,b]of[[-12,3.4],[9,3.4],[-12,17.4],[9,17.4]])rr(x,a,b,3,3,.8,'#E9B04F',INK,.6);rr(x,-1.8,5.6,3.6,2.4,.6,'#F2C777',INK,.7);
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
  nightcap:x=>{S(x,'M-12.4 -4C-12 -12 -6 -16.6 .4 -16.4C8 -17.4 15 -12 17.6 -3.4C14.6 -5 12 -5.6 11 -5.6Q0 -10.6 -12.4 -4z',[-12.6,-17,30,13.4],'#8FC0E6',{tex(){for(let i=0;i<5;i++)L(x,`M${-9+i*5} -16.6Q${-10+i*5.6} -10 ${-8+i*5.4} -4`,'rgba(255,250,240,.65)',1.3)}});S(x,'M-13.4 -2.6Q0 -10.4 13.4 -2.6L12.8 -6Q0 -13.6 -12.8 -6z',[-13.4,-12,26.8,9.4],'#FFFAF0',{lw:1.1});puffs(x,17,-2.6,19,-1.4,2,2.4,'#FFFAF0')},
  santa:x=>{S(x,'M-12.4 -5C-11 -14 -5 -19 2 -18.4C9 -18 15 -13 17 -5C13 -8 12 -8 11 -6Q0 -11 -12.4 -5z',[-12.6,-19,30,14],'#E0384F',{});puffs(x,-12.4,-3.2,12.4,-3.2,10,2.2,'#FFFAF0',-.22);el(x,17,-3.6,3.2,3.2,rad(x,16,-5,4.6,[0,'#fff'],[1,'#DCD2EA']),INK,1)},
  knit:x=>{S(x,'M-12.8 -4.4C-13 -13.4 -7 -17.6 0 -17.6C7 -17.6 13 -13.4 12.8 -4.4Q0 -9.4 -12.8 -4.4z',[-13,-17.6,26,13.4],'#E3A93B',{tex(){for(let r=0;r<5;r++)for(let q=-9;q<9;q++)L(x,`M${q*1.6+(r%2)*.8} ${-16+r*2.4}l.5 1.4l.5 -1.4`,'rgba(255,248,225,.45)',.45)}});S(x,'M-13.6 -2.2Q0 -8.4 13.6 -2.2L13 -6.6Q0 -12.4 -13 -6.6z',[-13.6,-10,27.2,8],'#C4683F',{lw:1.1,tex(){for(let q=-12;q<13;q+=1.6)L(x,`M${q} -12V0`,'rgba(255,240,215,.35)',.6)}});puffs(x,-1.8,-18.4,1.8,-18.4,2,2.6,'#FFF1DC')},
  pirate:x=>{S(x,'M-15.4 -4.4C-13 -8 -9.4 -17 0 -17.4C9.4 -17 13 -8 15.4 -4.4Q8 -9 0 -9Q-8 -9 -15.4 -4.4z',[-15.4,-17.4,30.8,13],'#3A3550',{rim:.4});L(x,'M-14.4 -5.6Q-8 -10.4 0 -10.4Q8 -10.4 14.4 -5.6','#F2C777',.9);el(x,0,-13.2,2.1,1.9,'#fffaf0');rr(x,-1.2,-12,2.4,1.5,.4,'#fffaf0');el(x,-.8,-13.3,.5,.6,'#3A3550');el(x,.8,-13.3,.5,.6,'#3A3550')},
  party:x=>{S(x,'M-6 -10.4L1.6 -25L7 -9.4Q.6 -12.6 -6 -10.4z',[-6,-25,13,15],'#2FA9AE',{tex(){for(const[a,b]of[[-2,-13],[2,-16],[3.6,-12],[.6,-20]])el(x,a,b,1,1,'#FFE19A')}});puffs(x,.6,-25,2.6,-25,2,1.8,'#F45F8A')},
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
  x=>S(x,'M0 -1.6C-3 -3 -7.4 -2 -8 1.8C-7.6 5 -4.6 5.6 -3.6 3.8C-2.6 5.2 -1 4.6 0 3C1 4.6 2.6 5.2 3.6 3.8C4.6 5.6 7.6 5 8 1.8C7.4 -2 3 -3 0 -1.6z',[-8,-3,16,8.4],'#E0A844',{lw:.9})];

/* ----- the press, the visitors, the neighbours: built from the same few blocks, each with one thing nobody else has ----- */
/* a jacket or a dress as one shape; o: w shoulders, m waist, h hem half width, y0 shoulder, ym waist, y1 hem */
const suit=(x,c,o,tex)=>{const{w,m,h,y0,ym,y1}=o;S(x,`M${-w+.6} ${y0+.4}C${-w*.5} ${y0-1.6} ${w*.5} ${y0-1.6} ${w-.6} ${y0+.4}C${w+1.4} ${y0+4} ${m+.8} ${ym-3} ${m} ${ym}C${m+(h-m)*.5} ${lerp(ym,y1,.3)} ${h-.4} ${lerp(ym,y1,.7)} ${h} ${y1}Q0 ${y1+2.6} ${-h} ${y1}C${-h+.4} ${lerp(ym,y1,.7)} ${-m-(h-m)*.5} ${lerp(ym,y1,.3)} ${-m} ${ym}C${-m-.8} ${ym-3} ${-w-1.4} ${y0+4} ${-w+.6} ${y0+.4}z`,[-max(w,h)-1,y0-1.4,2*max(w,h)+2,y1-y0+3],c,{side:1,tex(){K.folds(x,[[-m*.6,ym,-h*.7,y1,2.2],[m*.6,ym,h*.74,y1,2.2]],c,.5);if(tex)tex()}})};
const lapels=(x,c,y,w=5,d=8,in_='#FFFDF8')=>{S(x,`M-3 ${y}L0 ${y+d}L3 ${y}z`,[-3,y,6,d],in_,{lw:.8});for(const s of[-1,1])S(x,`M${s*.2} ${y+d+1}L${s*2.8} ${y-.6}L${s*w} ${y+.6}L${s*(w-.6)} ${y+d*.6}z`,[s>0?0:-w,y-.6,w,d+2],c,{lw:.85})};
const base=(o)=>Object.assign({H:62,hip:-16,neck:-34.6,hc:-11,sh:[6.8,-32],arm:[8.2,7],leg:[6.8,6.6],hx:3.5,st:4,ankle:2.7,w:1,face:'smile',gait:{m:1.12,duty:.46,lift:4,bob:1.7,lean:.04,sw:5}},o,{E:Object.assign({w:2.3,h:3.2,gap:4.75,y:1.4,iris:'#6B4A2A',brow:'#5E4028',bw:2.2,bt:1.2,arch:1,by0:1.5,my:7.3,blush:3},o.E)});
const beard=(x,c,l=0)=>hair(x,`M-11.4 1C-11.6 6 -10 ${11+l*.5} -5 ${13+l}Q0 ${15+l*1.3} 5 ${13+l}C10 ${11+l*.5} 11.6 6 11.4 1C9.6 3.6 8 4.4 5.4 4.2Q0 2.6 -5.4 4.2C-8 4.4 -9.6 3.6 -11.4 1z`,[-11.6,1,23.2,15+l],c,{lw:1,dark:[`M-5 8Q-4 ${11+l} -2.6 ${13+l}`,`M5 8Q4 ${11+l} 2.6 ${13+l}`],light:[`M-8 6Q-7 ${10+l*.6} -5 ${11.4+l}`,`M0 9V${13+l}`]});

RIG.cameraman=base({H:64,hold:{},leg1:TR('#5B6478',{r:3.5}),shoe:SHOE.sneaker('#E8912D'),arm1:ARM({col:'#5E8FB4',r:3.3,q:2.9,bare:1,cuff:'#7FA9C9'}),hat:[0,-2,1],
  E:{y:.9,my:7,brow:'#7A4A26',iris:'#4E7A8C'},
  idle(P,t){P.at='bigcam';P.ax=1.6;P.ay=-4.6;P.ah='g';P.az=2;P.atr=.02*sin(t);P.bx=4.6;P.by=6.6;P.bh='g';P.hr=-.07},
  walk(P){P.at='bigcam';P.ax=1.6;P.ay=-4.6;P.ah='g';P.az=2},
  body(x){neck(x,-35.4,3.2);suit(x,'#5E8FB4',{w:7.8,m:7.4,h:7.8,y0:-33.6,ym:-22,y1:-14});
    for(const s of[-1,1])S(x,`M${s*2.4} -34.4L${s*7.4} -33.4C${s*8.6} -28 ${s*8.4} -21 ${s*8.2} -15.6L${s*2} -14.8z`,[s>0?2:-8.6,-34.4,6.6,20],'#E3A93B',{lw:.95});for(const[a,b]of[[-6.8,-22],[3,-22],[-6.8,-28],[3,-28]])S(x,`M${a} ${b}h4v4h-4z`,[a,b,4,4],'#D6962A',{lw:.7});rr(x,-1.6,-30,3.2,4.6,.5,'#FFFDF4',INK,.7);L(x,'M-.8 -28h1.6M-.8 -26.8h1.6','#E4475D',.6)},
  head(x){ear(x,-11,2,-1);face(x,jaw);beard(x,'#8A5530',-1.6);S(x,'M-11.8 -3C-13 -11.6 -8 -16 0 -16C8 -16 13 -11.6 11.8 -3Q0 -8.6 -11.8 -3z',[-12.6,-16,25.2,13],'#E4576F',{});S(x,'M-11.6 -5L-17 -3.4C-17.6 -1.6 -15 -.4 -11.4 -1.4z',[-17,-5,6,4.4],'#C93A57',{lw:.95});
    L(x,'M-12 0C-14.6 -20.6 14.6 -20.6 12 0',INK,3.2);L(x,'M-12 0C-14.6 -20.6 14.6 -20.6 12 0','#4A5262',1.5);for(const s of[-1,1])S(x,K.rd(s*12.2-2.4,-2.4,4.8,7.4,2.2),[s*12.2-2.4,-2.4,4.8,7.4],'#4A5262',{lw:1})}});
RIG.editor=base({waist:-17.6,hem:-8.2,H:64,hip:-16.4,leg:15,sh:[5.8,-32.6],hx:2.8,st:3.2,hat:[0,-2,1],sitx:3.4,leg1:calf({col:'#5B4A66',r:2}),shoe:SHOE.pump('#D8344F'),arm1:ARM({col:'#E0604F',r:2.9,q:2.6,cuff:'#FFFDF8'}),face:'half',gait:{m:1.2,duty:.38,lift:4.8,bob:1,lean:0,sw:3},
  E:{y:1.7,iris:'#2F6F6A',lash:2,brow:'#A8482A',lip:'#C93A57',by0:1.8,glasses(x,E){for(const s of[-1,1]){path(x,`M${s*1.4} .4C${s*3} -2.6 ${s*7} -3 ${s*10.4} -4.2C${s*10} .4 ${s*8.6} 5 ${s*5} 5C${s*2.4} 5 ${s*1.2} 2.6 ${s*1.4} .4z`,'rgba(255,255,255,.2)','#2B2440',1.15);bead(x,s*9.4,-3.4,.55,'#FFE19A')}L(x,'M-1.4 .6Q0 -.4 1.4 .6','#2B2440',1)}},
  idle(P,t){P.bt='notebook';P.bx=5;P.by=5.8;P.bh='g';P.at='pencil';P.ax=2+.8*sin(t*7);P.ay=4.4;P.ah='g';P.hr=-.05+.02*sin(t);P.lean=-.02},
  walk(P){P.bt='notebook';P.bx=5;P.by=5.8;P.bh='g'},
  body(x){neck(x,-35.4,2.3);suit(x,'#4A3F63',{w:4,m:5,h:7,y0:-24,ym:-20,y1:-9});suit(x,'#E0604F',{w:6.8,m:5,h:7.6,y0:-34,ym:-24,y1:-17});lapels(x,'#C94A3E',-35.4,5.4,8);btn(x,[[.2,-24],[.4,-20.6]],'#2B2440',.85);S(x,'M-5 -36Q0 -33 5 -36C6 -34 5 -32.6 3.4 -32.4Q0 -31 -3.4 -32.4C-5 -32.6 -6 -34 -5 -36z',[-5.6,-36,11.2,5],'#F2C14E',{lw:.9})},
  hback(x){hair(x,'M-12 -6C-14.6 1 -14 6 -11 9.4L11 9.4C14 6 14.6 1 12 -6z',[-14,-6,28,15.4],'#C4683F')},
  head(x){face(x);for(const s of[-1,1])hair(x,`M${s*8.6} -6C${s*13} -4 ${s*14.4} 5 ${s*10.6} 9.6C${s*8.2} 8.6 ${s*9.2} 4 ${s*9} 1C${s*8.8} -2 ${s*8} -4 ${s*8.6} -6z`,[s>0?8:-14,-6,6,16],'#C4683F',{lw:1});
    hair(x,'M-12 -2C-13 -10 -8 -13.4 0 -13.4C8 -13.4 13 -10 12 -2C10 -4.4 8.6 -5.8 7.4 -7Q-2 -3.4 -9.8 -6C-10.8 -4.8 -11.4 -3.4 -12 -2z',[-12.6,-13.4,25,11.4],'#C4683F',{lw:1,shine:'M-8 -8.6Q0 -11 8 -9'});
    S(x,'M-12.4 -8.6C-17 -12 -13 -19 -3 -19C7 -19.6 14.4 -15 11.4 -9.2Q0 -13.6 -12.4 -8.6z',[-15.4,-19.4,28,11],'#2B2440',{});L(x,'M-1 -19l.4 -2.4',INK,1.6)}});

/* 1 Gena, the postman */
RIG.guest1=base({H:63,leg1:TR('#3F5A86'),shoe:SHOE.boot('#5B4638'),arm1:ARM({col:'#4C78B4',r:3,q:2.8,cuff:'#F2C14E'}),E:{freckle:1,gapTooth:1,brow:'#B8682A',iris:'#3F8F5A'},
  idle(P,t){P.bx=-1.4;P.by=9;P.bh='g';P.ax=7.4+.6*sin(t*2);P.ay=2;P.ah='g';P.at='letter'},
  body(x){neck(x,-35.4,2.8);suit(x,'#4C78B4',{w:7.4,m:6.8,h:7.8,y0:-33.6,ym:-23,y1:-13.6});lapels(x,'#3F6699',-35,5,6);btn(x,[[0,-26],[0,-22],[0,-18]],'#F2C14E',.85);L(x,'M6 -34L-8 -17','#5B3A28',2.6);L(x,'M6 -34L-8 -17','#A8683E',1.3);
    S(x,K.rd(-15.4,-19.4,11.6,10,2),[-15.4,-19.4,11.6,10],'#B9774A',{});S(x,'M-15.8 -19.4H-3.4L-4.6 -14Q-9.6 -11.8 -14.6 -14z',[-15.8,-19.4,12.4,7],'#C98A5C',{lw:.95});bead(x,-9.6,-13.6,.9);rr(x,-13.6,-22.4,5,4,.3,'#FFFDF4',INK,.7)},
  head(x){ear(x,-11,2,-1.1);ear(x,10.8,2,1.1);face(x,jaw);hair(x,'M-11.6 -.6C-12.6 -7 -10 -10.6 -4 -10.6H5C10.6 -10.6 12.6 -7 11.6 -.6C10.4 -3 9.4 -4.4 8 -5.4L6 -3L3 -5.6L0 -3L-3 -5.6L-6 -3L-8.4 -5.4C-9.6 -4.4 -10.6 -3 -11.6 -.6z',[-12,-10.6,24,10],'#D0742E',{lw:.95});
    S(x,'M-12.4 -8C-14 -15.6 -8 -18.4 0 -18.4C8 -18.4 14 -15.6 12.4 -8Q0 -11.8 -12.4 -8z',[-13,-18.4,26,10.4],'#4C78B4',{});S(x,'M-11.6 -5.6Q0 -10 11.8 -5.6L12.2 -9Q0 -13.4 -12.4 -9z',[-12.4,-13,24.8,7.4],'#F2C14E',{lw:.9});S(x,'M-9.4 -6.4Q1 -10.4 13 -6.2Q8 -3 1 -3.6Q-6 -4 -9.4 -6.4z',[-9.4,-9,22.4,5.6],'#2B3A5C',{lw:.95});F(x,'M-2.4 -15.4h5v3.4h-5z','#FFFDF4');L(x,'M-2.4 -15.4l2.5 2l2.5 -2',INK,.5)}});
/* 2 Aunt Valya: curlers and a shawl */
RIG.guest2=base({waist:-18,hem:-6,H:58,hip:-12,neck:-30,sh:[7.8,-27.4],leg:11,hx:4,st:4.6,w:1.15,leg1:calf({r:2.6,sock:'#8ED0D6'}),shoe:SHOE.flat('#D8344F'),arm1:ARM({col:'#F2A65A',r:3.4,q:3,bare:1,cuff:'#FFFDF8'}),E:{iris:'#4C8FB8',lash:1,brow:'#8A4A2A',lip:'#E0507F'},gait:{m:1.28,duty:.47,lift:4.2,bob:2,lean:.04,sw:4},
  idle(P,t){P.ax=-1;P.ay=6;P.ah='r';P.bx=3;P.by=8;P.hr=.06*sin(t*1.4)},
  body(x){suit(x,'#F2A65A',{w:9,m:9.4,h:12.4,y0:-29,ym:-18,y1:-7.4},()=>{for(const[a,b]of[[-6,-10],[0,-13],[6,-9.6],[-3,-17],[4,-18],[9,-13],[-9,-14],[-2,-22],[3,-23]])flower(x,a,b,1.7,'#FFFDF4','#D8344F')});neck(x,-31,3);
    S(x,'M-9.4 -28.6C-5 -31.4 5 -31.4 9.4 -28.6C11.4 -25 9 -22 6 -20.6L1.4 -13.4L-1.6 -13.6L-5 -20C-9 -22 -11.4 -25 -9.4 -28.6z',[-11,-31,22,18],'#8E2F42',{tex(){for(const[a,b]of[[-6.6,-26],[6.6,-26],[0,-19.4],[-2.6,-24],[3,-23.4]])flower(x,a,b,1.6,'#F58FB4');}});L(x,'M-3.4 -30.6Q0 -25 3.4 -30.6',dk('#8E2F42',.5),.8);for(let i=0;i<5;i++)L(x,`M${-1.6+i*.8} -13.4v2.4`,'#C75A5C',.6)},
  head(x){ear(x,-11,2,-1);ear(x,10.8,2,1);bead(x,-12.6,5.6,1.1,'#2FA9AE');bead(x,12.6,5.6,1.1,'#2FA9AE');face(x,kidsSkull);hair(x,'M-12 -1C-13.4 -9 -8.6 -13.6 0 -13.6C8.6 -13.6 13.4 -9 12 -1C10.6 -4 9 -5.8 7 -7Q0 -4.4 -7 -7C-9 -5.8 -10.6 -4 -12 -1z',[-12.8,-13.6,25.6,12.6],'#B8633A',{lw:1});
    for(const[a,b,z]of[[-10.6,-9.4,-.7],[-4.4,-13.6,-.25],[4.4,-13.6,.25],[10.6,-9.4,.7],[0,-9.6,0]]){x.save();x.translate(a,b);x.rotate(z);S(x,K.rd(-3.6,-2.3,7.2,4.6,2),[-3.6,-2.3,7.2,4.6],'#F58FB4',{lw:.95});for(const q of[-1.6,0,1.6])L(x,`M${q} -2v4`,'#C9577C',.55);hair(x,'M-2.6 -2.9H2.6V-1.4H-2.6z',[-2.6,-2.9,5.2,1.6],'#B8633A',{lw:.6});x.restore()}}});
/* 3 Grandpa Matvey: ushanka, beard, stick */
RIG.guest3=base({H:60,neck:-31,hip:-13.6,nx:1.6,sh:[7.2,-28.4],leg:[5.6,5.6],w:1.05,leg1:TR('#5B5470',{r:3.5}),shoe:(x,a)=>RIG.zoya.shoe(x,a),arm1:ARM({col:'#7A6A4E',r:3.4,q:3.1,w:2.6}),E:{iris:'#5E7C8C',brow:'#E3DDE0',bt:1.9,bw:2.6,y:.2,h:2.7,w:1.95,my:6.6},gait:{m:1.32,duty:.5,lift:4,bob:1.2,lean:.08,sw:2},
  idle(P,t){P.at='cane';P.ax=6.4;P.ay=7.4;P.ah='g';P.bx=-1.6;P.by=11;P.lean=.06;P.hr=.04*sin(t)},walk(P,t,ph){P.at='cane';P.ax=6.4+2*sin(ph*1.3);P.ay=7.4;P.ah='g';P.atr=.12*sin(ph*1.3)},
  body(x){neck(x,-32,3);suit(x,'#7A6A4E',{w:8.4,m:8.6,h:9.4,y0:-30,ym:-20,y1:-11.6},()=>{for(let i=-2;i<3;i++)L(x,`M${i*3.6} -31V-9`,'rgba(255,235,200,.2)',.6);for(const y of[-26,-21,-16])L(x,`M-10 ${y}H10`,'rgba(58,18,56,.25)',.7)});L(x,'M0 -30V-11',dk('#7A6A4E',.5),.8);btn(x,[[1.6,-24],[1.6,-18.6],[1.6,-14]],'#C9B08A',.9)},
  head(x){face(x);beard(x,'#EDE6EA',4);HAT.ushanka(x)},hat:[0,-3,1]});
/* 4 the singing teacher: a tower of hair, one hand on her heart */
RIG.guest4=base({waist:-25,hem:-3.4,H:84,hip:-17,neck:-36.4,leg:15.4,sh:[5.7,-33.8],hx:2.6,st:3,sitx:3,leg1:calf({r:2}),shoe:SHOE.pump('#5B3A8C'),arm1:ARM({col:'#2F8F86',r:2.8,q:2.6,cuff:'#F3E3C8'}),E:{iris:'#8A5A3C',lash:2,brow:'#6E3A4A',lip:'#C93A57'},gait:{m:1.16,duty:.38,lift:4.8,bob:1.2,lean:-.02,sw:3},
  idle(P,t){const s=sin(t*1.3);P.ax=8.4;P.ay=-2+s;P.ah='o';P.bx=5.4;P.by=4.4;P.bh='r';P.hr=-.06+.05*s;P.mouth=s>0?'talk':null;P.eyes=s>.5?'closed':null},
  body(x){suit(x,'#2F8F86',{w:6.8,m:5.2,h:9.6,y0:-35.4,ym:-25,y1:-4.4},()=>{path(x,'M-10 -7Q0 -4 10 -7',null,'#F2C14E',1)});neck(x,-37,2.3);S(x,'M-6.6 -35.4C-3 -33 3 -33 6.6 -35.4C9.4 -32 8 -27.6 5.4 -27L0 -29.4L-5.4 -27C-8 -27.6 -9.4 -32 -6.6 -35.4z',[-8.6,-35.4,17.2,9],'#F3E3C8',{lw:.95});for(let i=0;i<9;i++){const a=-1+i*.25;bead(x,sin(a)*5,-36.4+cos(a)*6.2,1.05,i%2?'#D8344F':'#F2C14E')}},
  /* a tower in four storeys, with a peak, and a pencil that has been missing since Tuesday */
  head(x){const H='#7A3E58';L(x,'M-12.6 -23L13 -15.6',INK,3);L(x,'M-12.6 -23L13 -15.6','#FFC936',1.6);el(x,-12.8,-23,1.3,1.3,'#F58FB4',INK,.7);
    S(x,'M-1.6 -29C-2.6 -33.6 1 -37 5.4 -36.4C3.4 -34.6 3.6 -31.6 3 -28.6z',[-2.4,-37,8,9],H,{lw:1.05});for(const[y,w,h]of[[-28,4,3.6],[-23.4,6.4,3.8],[-18.2,8.4,4],[-12.8,10,4.2]])hair(x,`M${-w} ${y}C${-w-1} ${y-h*1.1} ${-w*.6} ${y-h} 0 ${y-h}C${w*.6} ${y-h} ${w+1} ${y-h*1.1} ${w} ${y}C${w+.4} ${y+h*.8} ${w*.6} ${y+h*.8} 0 ${y+h*.8}C${-w*.6} ${y+h*.8} ${-w-.4} ${y+h*.8} ${-w} ${y}z`,[-w-1,y-h,2*w+2,h*2],H,{hot:'#F58FB4',lw:1.05,light:[`M${-w*.7} ${y-h*.35}Q0 ${y-h*.8} ${w*.6} ${y-h*.3}`],dark:[`M${-w*.6} ${y+h*.4}Q0 ${y+h*.2} ${w*.6} ${y+h*.4}`]});ear(x,-11,2,-1);ear(x,10.8,2,1);for(const s of[-1,1])S(x,`M${s*12.4} 4.4l1.6 4h-3.2z`,[s*12.4-1.6,4.4,3.2,4],'#F2C14E',{lw:.7});face(x);
    hair(x,'M-11.8 0C-13.4 -8 -9 -13 0 -13C9 -13 13.4 -8 11.8 0C11 -4 8 -7.6 0 -8C-8 -7.6 -11 -4 -11.8 0z',[-12.8,-13,25.6,13],'#7A3E58',{hot:'#F58FB4',lw:1.05,shine:'M-8 -9.6Q0 -11.6 8 -9.6',sw:1.1})}});
/* 5 Lyosha and his accordion */
RIG.guest5=base({H:64,leg1:TR('#3A3550'),shoe:SHOE.boot('#2B2440',{h:5}),arm1:ARM({col:'#D8344F',shut:1,r:3.2,q:2.9,cuff:'#FFFDF8'}),E:{iris:'#3F6699',brow:'#B8864A',my:7.2},hat:[0,-2.6,1.02],
  idle(P,t){const s=sin(t*2.6);P.ax=6.8+2.6*s;P.ay=6.6;P.bx=-6.8-2.6*s;P.by=6.6;P.ah=P.bh='g';P.az=P.bz=1;P.lean=.06*s;P.fx=2.4;P.gx=-2.4;P.fr=-.3*abs(cos(t*5.2));P.hr=-.07*s;P.ux=s;P.py=-.5*abs(cos(t*2.6))},
  walk(P,t,ph){const s=sin(ph);P.ax=6.8+2.4*s;P.ay=6.6;P.bx=-6.8-2.4*s;P.by=6.6;P.ah=P.bh='g';P.az=1;P.ux=s},
  over(x,P,tier){const w=1.62+.3*P.ux,n=tool(tier,'accordion');put(x,n,0,-23.6,0,w,1.2);for(const s of[-1,1])put(x,tool(tier,s<0?'accL':'accR'),s*7.6*w,-23.6,s*.07*(1+P.ux),1.24,1.24)},
  body(x){neck(x,-35.4,2.8);suit(x,'#D8344F',{w:7.4,m:6.6,h:8.2,y0:-33.6,ym:-23,y1:-13.4});S(x,'M-1.4 -34.4h3v10h-3z',[-1.4,-34.4,3,10],'#FFFDF8',{lw:.8,tex(){for(let i=0;i<4;i++)L(x,`M-1 ${-32.6+i*2.4}l2.2 1.6`,'#D8344F',.6)}});L(x,'M-7.4 -19Q0 -16.8 7.4 -19','#F2C14E',1.6)},
  head(x){ear(x,-11,2,-1);ear(x,10.8,2,1);face(x,jaw);hair(x,'M-11.6 -.4C-13 -7 -10 -11.6 -4 -12L7 -11.4C11.6 -10 12.6 -6 11.6 -.8C10.4 -3 9 -5 7.4 -6.2C7.8 -2.6 5 -.4 1.6 -1.2C3.6 -3 2.6 -5.4 .6 -6.4C-3 -4.4 -8.4 -4.8 -9.4 -5.6C-10.4 -4 -11 -2.4 -11.6 -.4z',[-12.4,-12,25,12],'#D9A24E',{lw:1,light:['M-6 -9Q0 -7.6 3 -3','M8 -9Q10.6 -6.6 10.6 -3.4']});
    S(x,'M-13 -8.4C-14.4 -16 -7 -18.4 1 -18C10 -17.6 14 -13.4 12.6 -9Q0 -13 -13 -8.4z',[-14,-18.2,27.4,10],'#4A4458',{});S(x,'M-9 -9.4Q2 -13 13.4 -9Q9.6 -6.4 2 -6.8Q-6 -7.2 -9 -9.4z',[-9,-11.6,22.4,5],'#36304A',{lw:.95});flower(x,-9.4,-12,3,'#D8344F');L(x,'M-7.6 -10.4l2 2','#5AA85C',1)}});
/* 6 the chess player */
RIG.guest6=base({H:64,sh:[6,-32.6],leg1:TR('#6A5A4E',{r:3}),shoe:SHOE.oxford('#4A2E2A'),arm1:ARM({col:'#4E7A6A',r:2.8,q:2.5,cuff:'#3E6256'}),face:'think',E:{iris:'#4E7A8C',brow:'#8A6A54',y:1,my:7.8,glasses(x){for(const s of[-1,1]){el(x,s*4.8,1.3,4.4,4.3,'rgba(225,245,255,.22)','#3A3550',.95);L(x,`M${s*4.8-2.6} 1l2.4 -2.8`,'rgba(255,255,255,.9)',.75)}L(x,'M-.5 .8Q0 .2 .5 .8M-9.2 1L-11 .4M9.2 1L11 .4','#3A3550',.9)}},
  idle(P,t){breathe(P,t,.4);P.ax=-1.4;P.ay=-1;P.ah='p';P.az=2;P.bt='chess';P.bx=2.4;P.by=9;P.bh='g';P.hr=.07;P.look=.6},
  body(x){neck(x,-35.6,2.5);suit(x,'#4E7A6A',{w:6.6,m:6,h:7,y0:-33.8,ym:-24,y1:-14},()=>{for(let i=-4;i<4;i++)for(let r=0;r<3;r++)if((i+r)%2){x.fillStyle='rgba(255,246,220,.75)';x.fillRect(i*2,-28+r*2,2,2)}});lapels(x,'#FFFDF8',-35.4,4.4,5.4);S(x,'M-1.6 -31.6L0 -30.6L1.6 -31.6L1.6 -29L0 -30L-1.6 -29z',[-2,-32,4,3],'#D8344F',{lw:.8})},
  head(x){ear(x,-11.2,1.6,-1.1);ear(x,11,1.6,1.1);face(x,jaw);soft(x,'M-5 -9.6Q0 -11.4 4 -10.6','#ffffff',1.6,.7);for(const s of[-1,1])hair(x,`M${s*11.2} 1C${s*14.8} 0 ${s*16} -4 ${s*13.6} -6.4C${s*14} -9 ${s*11.4} -10.4 ${s*9.4} -9C${s*9.8} -5.6 ${s*10.4} -2 ${s*11.2} 1z`,[s>0?9:-16,-10.4,7,11.4],'#B9A9A0',{lw:.95,hot:'#fff'})}});
/* 7 the lady with the cactus */
RIG.guest7=base({waist:-23,hem:-7.4,H:66,hip:-15,leg:14,sh:[6.2,-31.6],hx:3,st:3.4,leg1:calf({col:'#7E9460',r:2.1}),shoe:SHOE.boot('#8A5A3C',{h:4}),arm1:ARM({col:'#D6A13C',r:3,q:2.8,cuff:'#7E9460'}),E:{iris:'#7E6A3C',lash:2,brow:'#6E4A3A',lip:'#C4683F'},
  idle(P,t){P.at='cactus';P.ax=-1.6;P.ay=7;P.ah='g';P.bx=4.6;P.by=9.4;P.bh='g';P.hr=.07+.03*sin(t);P.look=.4},walk(P,t,ph){P.at='cactus';P.ax=-1.6;P.ay=7;P.ah='g';P.bx=4.6;P.by=9.4;P.bh='g'},
  body(x){neck(x,-35,2.4);suit(x,'#D6A13C',{w:7,m:6.6,h:10,y0:-33.4,ym:-23,y1:-8.4});L(x,'M.6 -33V-7.6',dk('#D6A13C',.5),.8);btn(x,[[2.6,-28],[2.6,-22],[2.6,-16]],'#7E9460',1.05);S(x,'M-5.6 -36Q0 -32.6 5.6 -36C7 -33.6 6 -31.8 4 -31.4Q0 -30 -4 -31.4C-6 -31.8 -7 -33.6 -5.6 -36z',[-6.6,-36,13.2,6],'#7E9460',{lw:.95})},
  hback(x){hair(x,'M-11.6 -6C-16 0 -15 9 -11 12.4C-8 13.6 -5 11 -5 8H5C5 11 8 13.6 11 12.4C15 9 16 0 11.6 -6z',[-15.4,-6,30.8,19],'#8A5A3C',{dark:['M-12 0Q-13 7 -9.6 11','M12 0Q13 7 9.6 11']})},
  head(x){face(x);hair(x,'M-11.8 2C-13 -6 -9 -12 0 -12C9 -12 13 -6 11.8 2C11 -2 9 -5 5 -7.6C3 -4.6 -6 -3 -9.4 -5.4C-10.6 -3.4 -11.4 -1 -11.8 2z',[-12.4,-12,24.8,14],'#8A5A3C',{lw:1});
    S(x,'M-9 -9.4C-10 -16.6 -6 -19 0 -19C6 -19 10 -16.6 9 -9.4z',[-9.6,-19,19.2,9.6],'#C4683F',{});S(x,'M-17 -6.4C-13 -11.6 13 -11.6 17 -6.4C12 -4.6 6 -9 0 -9C-6 -9 -12 -4.6 -17 -6.4z',[-17,-11,34,6],'#C4683F',{});L(x,'M-9 -10.8Q0 -13 9 -10.8','#7E9460',2);path(x,'M7 -12.6C11 -20 16 -20.6 18 -19C15.6 -16 12 -12 7.6 -11.4z','#8ED0D6',INK,.9);L(x,'M8 -12Q12.6 -16 16.4 -18.4','#fff',.5)}});
Object.assign(TOOL,{
  bigcam:[34,24,14,12,x=>{S(x,K.rd(-11,-9,18,11,2),[-11,-9,18,11],'#4A5262',{});S(x,K.rd(7,-7,6.4,7,1),[7,-7,6.4,7],'#5E6880',{lw:1});el(x,13.4,-3.4,1.8,3.4,rad(x,13,-5,5,[0,'#9FD8EA'],[1,'#2E4A78']),INK,.9);S(x,K.rd(-9,-12.6,12,3.4,1.4),[-9,-12.6,12,3.4],'#36304A',{lw:.95});rr(x,-9,-7,7,5,.8,'#8ED0D6',INK,.7);bead(x,4,-6.6,1.1,'#FF4A4A');pole(x,1,6,2,'#36304A')}],
  letter:[14,12,5,8,x=>{x.rotate(-.12);S(x,K.rd(-4,-6.6,11,7.6,.8),[-4,-6.6,11,7.6],'#FFFDF4',{lw:.95});L(x,'M-3.6 -6L1.5 -2L6.6 -6',alpha(INK,.7),.7);bead(x,1.5,-1.6,1,'#D8344F')}],
  cane:[12,32,6,5,x=>{x.scale(1,.84);L(x,'M-3.4 -.4C-3.4 -4 2 -4 1 0L1 21',INK,3);L(x,'M-3.4 -.4C-3.4 -4 2 -4 1 0L1 21','#A8683E',1.6)}],
  chess:[22,14,11,4,x=>{S(x,'M-9 0H8L10.4 5H-7z',[-9,0,19.4,5],'#C98350',{lw:1});for(let i=0;i<6;i++)for(let r=0;r<2;r++)if((i+r)%2){F(x,`M${-7.6+i*2.5+r*.9} ${.7+r*1.8}h2.4l.8 1.7h-2.4z`,'#FFF6E6')}for(const[a,c]of[[-4,'#FFF6E6'],[1,'#3A3550'],[5,'#FFF6E6']]){S(x,`M${a-1.4} 1.6L${a-.6} -1.6H${a+.6}L${a+1.4} 1.6z`,[a-1.4,-1.6,2.8,3.2],c,{lw:.75});el(x,a,-2.4,1.1,1.1,c,INK,.75)}}],
  accordion:[22,18,11,8,x=>{S(x,'M-8 -5.6L8 -5.6L8 6.4L-8 6.4z',[-8,-5.6,16,12],'#F2D9B0',{lw:1,tex(){for(let i=-7;i<8;i+=2)L(x,`M${i} -6V7`,i%4?'#C9577C':'rgba(58,18,56,.4)',.9)}})}],
  accL:[12,20,6,10,x=>{S(x,K.rd(-3.4,-7.4,6,15,1.6),[-3.4,-7.4,6,15],'#2FA9AE',{lw:1});for(let i=0;i<4;i++)for(let r=0;r<2;r++)el(x,-1.4+r*2.2,-4.4+i*2.9,.6,.6,'#FFF6E6')}],
  accR:[12,20,6,10,x=>{S(x,K.rd(-2.6,-7.4,6,15,1.6),[-2.6,-7.4,6,15],'#2FA9AE',{lw:1});rr(x,-.6,-5.8,2.8,12,.5,'#FFFDF4',INK,.6);for(let i=0;i<5;i++)rr(x,-.6,-4.6+i*2.3,1.6,.9,0,INK)}]
});

/* ================= Violetta in disguise =================
   Bad ones: the shoes always show. [w, h, ax, ay, painter, x, y and size of the eyes] */
const frond=(x,X,Y,l,a,c)=>{x.save();x.translate(X,Y);x.rotate(a);S(x,`M0 0C${l*.3} -5 ${l*.7} -5.4 ${l} 1.6L${l*.9} 1.2L${l*.86} 3.2L${l*.74} .8L${l*.68} 3.2L${l*.56} .6L${l*.48} 2.8L${l*.38} .6L${l*.28} 2.4L${l*.2} .6z`,[0,-5,l,9],c,{lw:1});L(x,`M1 -.2C${l*.3} -3 ${l*.7} -3 ${l*.94} .8`,lt(c,.6),.6);x.restore()};
const DIS={
  palm:[70,86,35,82,x=>{for(const[l,a]of[[25,-2.6],[25,-.5],[22,-2.1],[22,-1]])frond(x,0,-50,l,a,'#3E8A56');for(const[l,a]of[[27,-3.05],[27,-.1],[22,-1.56]])frond(x,0,-50,l,a,'#5AA85C');
    S(x,'M-6.4 -12L-5.4 -52Q0 -56 5.4 -52L6.4 -12z',[-6.4,-54,12.8,42],'#B98A5A',{side:1,tex(){for(let i=0;i<8;i++)path(x,`M-7 ${-17-i*4.6}Q0 ${-13.6-i*4.6} 7 ${-17-i*4.6}`,null,'rgba(90,44,30,.5)',.9)}});for(const s of[-1,1])frond(x,s*1,-49,19,s>0?.55:2.6,'#6CBB63');
    S(x,'M-11 -15H11L8.4 -3H-8.4z',[-11,-15,22,12],'#DC7F52',{});S(x,K.rd(-12.4,-18.6,24.8,4.8,1.8),[-12.4,-18.6,24.8,4.8],'#EE9A6C',{lw:1})},0,-39,.7],
  light:[60,84,30,80,x=>{for(const s of[-1,0,1]){L(x,`M0 -30L${s*13} -2`,INK,3.6);L(x,`M0 -30L${s*13} -2`,'#5E6880',1.9)}rr(x,-3,-39,6,14,1.4,'#4A5262',INK,1);
    for(const s of[-1,1])S(x,`M${s*12} -61L${s*22} -66V${-36}L${s*12} -41z`,[s>0?12:-22,-66,10,30],'#36304A',{});S(x,'M-12 -63L-17 -72H17L12 -63z',[-17,-72,34,9],'#36304A',{});
    S(x,K.rd(-14,-65,28,28,8),[-14,-65,28,28],'#4A5262',{});el(x,0,-51,11.6,11.6,rad(x,-2,-54,16,[0,'#FFFDF0'],[.6,'#FFE9A8'],[1,'#F2BE4C']),INK,1.1)},0,-50,.88],
  figurehead:[60,86,30,80,x=>{S(x,'M-17 -4C-20 -14 -12 -20 -4 -21L10 -20C18 -17 16 -6 8 -4z',[-19,-21,36,18],'#A8683E',{tex(){K.fibres(x,-19,-21,36,18,SN.rng(4),'h',.12)}});L(x,'M-13 -9C-14 -16 -6 -17 -6 -12C-6 -9 -10 -9 -10 -11.6M6 -8C5 -14 12 -15 12 -11','#F2C777',1.4);
    S(x,'M-7 -20C-9 -28 -8.4 -33 -7 -36C-5 -38 -2.6 -38 -2.6 -41H2.6C2.6 -38 5 -38 7 -36C8.4 -33 9 -28 7 -20Q0 -17 -7 -20z',[-9,-41,18,22],'#E3B23E',{rim:.8,tex(){for(let r=0;r<4;r++)for(let i=-3;i<4;i++)path(x,`M${i*3+(r%2)*1.5-1.5} ${-20-r*3}q1.5 -2.6 3 0`,null,'rgba(140,84,20,.6)',.7)}});
    S(x,'M-11 -58C-18 -50 -14 -42 -18 -34C-12 -32 -8 -36 -8 -42H8C8 -36 12 -32 18 -34C14 -42 18 -50 11 -58z',[-18,-58,36,26],'#D49A2C',{});S(x,'M-10.6 -50C-11 -58 -6 -61 0 -61C6 -61 11 -58 10.6 -50C10.6 -44 6 -39.4 0 -39.4C-6 -39.4 -10.6 -44 -10.6 -50z',[-11,-61,22,22],'#F2C860',{rim:.9});
    S(x,'M-12 -52C-14 -62 -6 -67 1 -66C10 -66 14 -60 12 -52C8 -56 4 -58 0 -58C-5 -58 -9 -56 -12 -52z',[-13,-66,26,14],'#D49A2C',{});F(x,star(0,-63.4,3.4),'#FFF1C4');L(x,'M-2.6 -43.4Q0 -41.6 2.8 -43.8','#8E5F22',1)},0,-49.6,.86],
  sail:[44,84,22,80,x=>{S(x,'M-9 -6C-12 -20 -11 -52 -8 -66Q0 -71 8 -66C11 -52 12 -20 9 -6Q0 -2 -9 -6z',[-12,-70,24,66],'#F7EEDC',{side:1,tex(){K.folds(x,[[-5,-66,-6,-6,2.4],[0,-68,1,-6,2.4],[5,-66,6,-6,2.2]],'#D9C6A8',.55);S(x,'M-9 -46C-4 -52 5 -52 8 -46C9 -38 6 -34 0 -34C-6 -34 -10 -38 -9 -46z',[-9,-51,18,17],'#5B4A5E',{lw:1})}});
    for(const y of[-60,-28,-14]){L(x,`M-10.8 ${y}Q0 ${y+5} 10.8 ${y}`,INK,3.4);L(x,`M-10.8 ${y}Q0 ${y+5} 10.8 ${y}`,'#C98F56',1.8)}L(x,'M9 -58C14 -52 12 -46 15 -42','#C98F56',1.6)},-.4,-43,.8],
  buoy:[50,84,25,80,x=>{S(x,'M-6 -4C-7 -14 -6 -24 -4 -30H4C6 -24 7 -14 6 -4z',[-7,-30,14,26],VP,{side:1});face1(x,0,-46);const p='M-19 -46a19 19 0 1 0 38 0a19 19 0 1 0 -38 0zM-10.6 -46a10.6 10.6 0 1 1 21.2 0a10.6 10.6 0 1 1 -21.2 0z';x.fillStyle=rad(x,-5,-54,34,[0,'#fff'],[.6,'#FBF3EE'],[1,'#CDBFD8']);const q=new Path2D(p);x.fill(q,'evenodd');
      for(let i=0;i<4;i++){const a=i*PI/2+.4;path(x,`M${cos(a)*10.6} ${-46+sin(a)*10.6}L${cos(a)*19} ${-46+sin(a)*19}A19 19 0 0 1 ${cos(a+.8)*19} ${-46+sin(a+.8)*19}L${cos(a+.8)*10.6} ${-46+sin(a+.8)*10.6}A10.6 10.6 0 0 0 ${cos(a)*10.6} ${-46+sin(a)*10.6}z`,rad(x,-5,-54,34,[0,'#FF8A7A'],[.5,'#E4475D'],[1,'#A82C48']),INK,.8)}
      el(x,0,-46,19,19,null,INK,1.2);el(x,0,-46,10.6,10.6,null,INK,1.1);L(x,'M-14 -55Q-9 -62 0 -62.6','rgba(255,255,255,.8)',1.6)},0,-45.4,.72],
  wave:[70,72,35,68,x=>{const d='M-28 -3C-28 -24 -20 -46 0 -54C14 -59 27 -50 25 -38C23 -31 14 -31 14 -37C14 -40 17 -41 19 -40C18 -46 10 -46 7 -38C4 -28 14 -16 29 -14L29 -3z';S(x,d,[-28,-56,57,53],'#3F9CC4',{lw:1.3,tex(){for(const q of[0,7,14])path(x,`M${-22+q} -2C${-20+q} ${-22+q*.6} ${-12+q*.6} ${-40+q} ${2+q*.3} ${-46+q}`,null,'rgba(235,250,255,.6)',1.6)}});
      L(x,'M-14 -40C-8 -50 0 -54 8 -54.6','#fffef6',3);for(const[a,b,r]of[[4,-58,2.4],[12,-58.6,1.8],[-4,-55,1.7],[21,-55,1.5]])el(x,a,b,r,r,'#fffef6',INK,.8);L(x,'M-28 -3.4H29','#C99A5E',2);for(let i=0;i<14;i++)L(x,`M${-26+i*4} -4.4l1.6 1.8`,'#8E5F32',.6);rr(x,-22,-12,8,5,.4,'#EAD2A0','#A8814A',.6)},-6,-27,.95],
  hatstand:[60,90,30,86,x=>{for(const s of[-1,1]){L(x,`M0 -8Q${s*6} -6 ${s*12} -1.6`,INK,3.8);L(x,`M0 -8Q${s*6} -6 ${s*12} -1.6`,'#A8683E',2.2)}pole(x,-70,-4,3.4,'#A8683E');
      for(const s of[-1,1]){L(x,`M0 -60Q${s*10} -60 ${s*13} -66`,INK,3.4);L(x,`M0 -60Q${s*10} -60 ${s*13} -66`,'#A8683E',1.9);bead(x,s*13,-66.4,1.8,'#D9A441')}
      S(x,'M-9 -54C-12 -40 -12.6 -26 -11 -12Q0 -8 11 -12C12.6 -26 12 -40 9 -54Q0 -59 -9 -54z',[-12.6,-57,25.2,47],VP,{side:1,tex(){K.folds(x,[[-5,-48,-7,-10,2.4],[5,-48,7,-10,2.4]],VP,.55);L(x,'M0 -40V-9',dk(VP,.5),.9)}});btn(x,[[2.4,-32],[2.4,-24],[2.4,-16]],'#F2C14E',1.1);puffs(x,-8,-54,8,-54,6,2.2,'#FFFDFA',.12);
      x.save();x.translate(0,-59);x.scale(.8,.8);S(x,'M-12 -4C-13 -13 -8 -16 0 -16C8 -16 13 -13 12 -4z',[-13,-16,26,12],'#3A3550',{});S(x,'M-18 -4Q0 -9 18 -4Q9 1 0 1Q-9 1 -18 -4z',[-18,-8,36,9],'#3A3550',{});L(x,'M-12 -6Q0 -9 12 -6','#D8344F',2.4);x.restore();
      x.save();x.translate(-14,-68);x.rotate(-.3);S(x,'M-7 0Q0 -4 7 0Q6 -8 0 -8Q-6 -8 -7 0z',[-7,-8,14,8],'#E3A93B',{lw:1});x.restore();L(x,'M13 -64C17 -56 13 -48 16 -40','#8ED0D6',3)},0,-46,.74],
  scarecrow:[78,84,39,80,x=>{pole(x,-40,-2,3,'#A8814A');L(x,'M-28 -34H28',INK,4);L(x,'M-28 -34H28','#B98A5A',2.4);for(const s of[-1,1])tufts(x,s*28,-37,s*28,-31,3,2.6,'#F2D27A');
      S(x,'M-24 -38L-8 -40H8L24 -38V-30L10 -28L11 -12Q0 -9 -11 -12L-10 -28L-24 -30z',[-24,-40,48,30],'#7B5AA6',{tex(){for(let i=-6;i<7;i++)L(x,`M${i*4} -42V-8`,'rgba(255,240,220,.2)',.8);for(const y of[-36,-30,-24,-18,-12])L(x,`M-26 ${y}H26`,'rgba(40,10,60,.25)',.8)}});S(x,'M-8 -24h7v7h-7z',[-8,-24,7,7],'#F2A65A',{lw:.8});K.stitch(x,'M-7 -23h5v5h-5z','#fff6e6',.6);tufts(x,-10,-12,10,-12,7,2.6,'#F2D27A');
      S(x,'M-10.6 -50C-11 -57 -6 -60 0 -60C6 -60 11 -57 10.6 -50C10.6 -44 6 -39.4 0 -39.4C-6 -39.4 -10.6 -44 -10.6 -50z',[-11,-60,22,21],'#E6C592',{tex(){x.strokeStyle='rgba(120,80,40,.18)';x.lineWidth=.4;for(let i=-11;i<11;i+=1.4)L(x,`M${i} -61V-39M-11 ${-50+i}H11`,'rgba(120,80,40,.2)',.4)}});F(x,'M-1.4 -47L1.6 -47L.2 -44.6z','#E8762A');L(x,'M-3.6 -42.8h7.2M-2.4 -43.6v1.6M0 -43.6v1.6M2.4 -43.6v1.6','#5B3A28',.7);
      for(const s of[-1,1])hair(x,`M${s*8} -56L${s*13} -44L${s*8.6} -45z`,[s>0?8:-13,-56,5,12],HV,{lw:.9,hot:'#8E6AD8'});
      S(x,'M-8 -58L-3 -70Q1 -72 4 -68L8 -58z',[-8,-71,16,13],'#E3B95C',{});S(x,'M-18 -55Q-6 -61 0 -61Q6 -61 18 -55Q9 -55 0 -56Q-9 -55 -18 -55z',[-18,-61,36,6],'#E3B95C',{tex(){for(let i=-9;i<10;i++)L(x,`M${i*2} -54L${i} -62`,'rgba(130,84,20,.35)',.5)}})},0,-50.6,.82],
  snowman:[56,84,28,80,x=>{const b=(y,r)=>S(x,`M${-r} ${y}a${r} ${r*.94} 0 1 0 ${2*r} 0a${r} ${r*.94} 0 1 0 ${-2*r} 0z`,[-r,y-r,2*r,2*r],'#FBFBFF',{fill:rad(x,-r*.4,y-r*.5,r*1.9,[0,'#fff'],[.5,'#EEF3FC'],[1,'#A9B9E0'])});b(-15,14.4);b(-34,11.4);for(const s of[-1,1]){L(x,`M${s*9} -37L${s*21} -45M${s*17} -42.6l${s*1} -4M${s*18} -43l${s*4.4} .4`,INK,2.4);L(x,`M${s*9} -37L${s*21} -45M${s*17} -42.6l${s*1} -4M${s*18} -43l${s*4.4} .4`,'#7A5038',1.1)}b(-51,10.6);
      for(const y of[-37,-31.4,-18,-11.6])bead(x,.6,y,1.35,'#3A3550');S(x,'M.6 -49L10 -46.4L.8 -45.8z',[.6,-49,9.6,3.4],'#F58A2C',{lw:.85});S(x,'M-9 -44Q0 -39 9 -44C11 -41 9.6 -39.4 7.6 -38.6Q0 -35.6 -7.6 -38.6C-9.6 -39.4 -11 -41 -9 -44z',[-10,-44,20,8],VP,{lw:1});S(x,'M3 -39.4L8 -28L3.4 -27L.4 -38.6z',[.4,-39.4,8,12.4],VP,{lw:1});
      x.save();x.rotate(.06);S(x,'M-7.6 -59L-9 -71H9L7.6 -59z',[-9,-71,18,12],'#8D9AA6',{fill:lin(x,-9,0,9,0,[0,'#76838F'],[.3,'#E6EDF2'],[1,'#6C7884'])});rr(x,-9.8,-60.4,19.6,2.6,1.2,'#B9C6D2',INK,.95);x.restore()},0,-53,.74],
  lamp:[52,88,26,84,x=>{S(x,'M-10 -3.4Q0 -8 10 -3.4Q0 0 -10 -3.4z',[-10,-7,20,6],'#D9A441',{});S(x,'M-4.4 -5C-6 -16 -4.6 -28 -3.4 -40H3.4C4.6 -28 6 -16 4.4 -5Q0 -3 -4.4 -5z',[-6,-40,12,37],VP,{side:1,tex(){K.folds(x,[[-1,-38,-2,-5,1.8],[1.6,-38,2.6,-5,1.6]],VP,.5)}});face1(x,0,-47);
      S(x,'M-8.6 -74H8.6L18 -48Q0 -43 -18 -48z',[-18,-74,36,30],'#FFE1A0',{fill:lin(x,-18,0,18,0,[0,'#FFEEC2'],[.5,'#FFE1A0'],[1,'#EEBB72']),tex(){for(let i=-4;i<5;i++)L(x,`M${i*1.9} -75L${i*4} -44`,'rgba(168,104,52,.28)',.7)}});for(let i=0;i<9;i++){const a=-16+i*4;L(x,`M${a} ${-47.6+2.6*(1-(a/17)*(a/17))}v3.4`,'#D8344F',1.1)}L(x,'M12 -45V-34','#D9A441',.8);bead(x,12,-33.4,1.3,'#D9A441')},0,-43.2,.74]
};
function face1(x,X,Y){x.save();x.translate(X,Y);x.scale(.78,.78);RIG.violetta.hback(x);RIG.violetta.head(x);x.translate(0,7.3);paintMouth(x,{lip:'#9C2F6A',m:1},'side');x.restore()}
const DALIAS={filmlight:'light',spotlight:'light',lifebuoy:'buoy',ring:'buoy',hat:'hatstand',hatStand:'hatstand',floorlamp:'lamp',statue:'figurehead'};
/* o: eyes 0..1 (left out: they blink out every 4 s), anim 'idle' | 'walk' | 'run' (fleeing) | 'sneeze', p, ph, dir */
function disguise(x,k,X,Y,o){o=o||{};k=DALIAS[k]||k;const D=DIS[k]||DIS.palm,t=o.t!=null?o.t:o.clock!=null?o.clock:now(),R=RIG.violetta,z=o.k||1,dir=o.dir<0?-1:1;
  const tier=tierOf(resOf(x,o)*z),go=o.anim==='run'||o.anim==='walk',sn=o.anim==='sneeze',p=o.p||0;rest(P,R);let sq=1+.006*sin(t*2),ro=.018*sin(t*1.7),y=0,dx=0,e='sly';
  if(go){gait(P,R,o.ph||0,{m:1.2,lift:5});y=P.py*1.6-1;ro=.13+.05*sin((o.ph||0)*1.2)}
  if(sn){const u=p<.6?sm(p/.6):0;sq=p<.6?1+.09*u:.86+.14*sm((p-.6)/.4);ro=p<.6?-.09*u:.12*(1-(p-.6)/.4);e=p<.6?'closed':'cry'}
  let v=o.eyes;if(v==null){const c=(t+.8)%4;v=go||sn?1:c<1.1?sm(c*6)*sm((1.1-c)*6):0}if(go)e='wide';
  if(o.shadow!==false)SN.put(x,shadow(),X,Y,{sx:z*1.1,sy:z*.95});
  x.save();x.translate(X,Y);x.scale(z*dir,z);
  for(const f of[-1,1]){const r=f>0?P.fr:P.gr;put(x,part('violetta',tier,'shoe'+'',20,18,8,11,g=>R.shoe(g,R.ankle,NONE)),f*(go?2.4:4.4)+(go?(f>0?P.fx:P.gx):0),-R.ankle+(go?(f>0?P.fy:P.gy):0),go?r:0,f<0&&!go?-1:1,1)}
  x.translate(dx,y-2.2);x.rotate(ro);x.scale(2-sq,sq);SN.put(x,part('disguise',tier,k,D[0],D[1],D[2],D[3],D[4]),0,0);
  const shut=(k==='buoy'||k==='figurehead')&&v<.35;if(shut){e='closed';v=1}
  if(v>.02){const s=part('violetta',tier,'eye'+e,34,34,17,17,g=>paintEyes(g,R.E,e));put(x,s,D[5],D[6],0,D[7],D[7]*(.2+.8*min(1,v)))}
  x.restore()}

/* ================= putting a person together ================= */
const now=()=>SN.cast.clock==null?performance.now()/1000:SN.cast.clock;
const TIERS=[1.4,2,2.75,3.6,4.8,6.4,8.6,11];
const tierOf=q=>{for(const t of TIERS)if(t>=q*.94)return t;return 11};
/* pixels per unit: the renderer knows them (o.res), everybody else asks the canvas, which makes an object each time */
const resOf=(x,o)=>{if(o.res)return o.res;const M=x.getTransform();return hypot(M.a,M.b)};
/* handles are kept here; SN.spr owns the pictures and repaints one that was thrown out */
const bank={};
function part(id,tier,key,w,h,ax,ay,fn){const a=bank[id]||(bank[id]={}),b=a[tier]||(a[tier]=Object.create(null));if(b[key])return b[key];
  const m=a.box||(a.box=Object.create(null)),t=m[key]||(m[key]=trim(w,h,ax,ay,fn));return b[key]=SN.spr('cast/'+id+'/'+key+'@'+tier,t[0],t[1],t[2],t[3],fn,tier)}
/* paints a part once, small, to see how much of its sheet is really used: empty margins cost time in every frame */
let scrap=null;
function trim(w,h,ax,ay,fn){const c=scrap||(scrap=document.createElement('canvas')),W=Math.ceil(w),H=Math.ceil(h);c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.translate(ax,ay);fn(x);
  const d=x.getImageData(0,0,W,H).data;let l=W,r=-1,t=H,b=-1;for(let y=0;y<H;y++)for(let i=0;i<W;i++)if(d[(y*W+i)*4+3]>2){if(i<l)l=i;if(i>r)r=i;if(y<t)t=y;b=y}
  if(r<0)return[1,1,0,0];l=max(0,l-1);t=max(0,t-1);r=min(W,r+2);b=min(H,b+2);return[r-l,b-t,ax-l,ay-t]}
const tool=(tier,k)=>{const t=TOOL[k];return t&&part('tool',tier,k,t[0]+4,t[1]+4,t[2]+2,t[3]+2,t[4])};
const shadow=()=>SN.spr('cast/shadow',40,16,20,8,x=>K.contact(x,0,0,19,7,.5),2);

const memo=new Map(),P={from:null};
/* smooth change from one anim to the next, and the paper turning round when the direction changes */
function blend(id,anim,X,Y,dir,ph,t){let m=memo.get(id);
  if(!m){m={anim,X,Y,t:-9,dir,ds:dir,ph,at:-9,v:new Float64Array(NN),f:new Float64Array(NN),moved:-9,hx:1,hy:0,said:0};memo.set(id,m)}
  if(t===m.t&&X===m.X&&Y===m.Y&&anim===m.anim&&ph===m.ph&&dir===m.dir)return m;   // the same picture once more, for its silhouette
  m.dir=dir;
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
/* some 200 times in a frame: moved, turned and scaled in one call */
function put(x,s,X,Y,r=0,sx=1,sy=1){x.save();if(r){const c=cos(r),n=sin(r);x.transform(c*sx,n*sx,-n*sy,c*sy,X,Y)}else x.transform(sx,0,0,sy,X,Y);SN.put(x,s,0,0);x.restore()}

let SH=null;
function drawArm(x,id,R,T,side,tier,t,o){const a=side==='a',f=a?1:-1,u=R.u,sx=SH?SH[0]+f*.9:R.sh[0]*f,sy=SH?SH[1]:R.sh[1],A=R.arms?R.arms(o.outfit||NONE):R.arm1,l1=R.arm[0],l2=R.arm[1];
  bones(sx,sy,sx+(a?P.ax:P.bx)*u,sy+(a?P.ay:P.by)*u,l1,l2,f*.62,.78,a?P.as:P.bs);
  const tp=part(id,tier,'up'+T,l1+12,12,6,6,z=>A.top(z,l1)),k=(a?P.ah:P.bh)||'r',lw=part(id,tier,'lo'+k+T,l2+20,20,7,10,z=>A.low(z,l2,k)),tl=a?P.at:P.bt;
  const c=cos(B.b),s=sin(B.b),hx=B.hx+c*2.6,hy=B.hy+s*2.6;
  if(tl){const ts=tool(tier,tl);if(ts)put(x,ts,hx,hy,a?P.atr:P.btr,R.ts||1,R.ts||1);if(tl==='mug'&&(o.drink||P.eyes==='joy')||o.steam&&tl==='mug'){const sp=tool(tier,'steam');const by=hy<R.neck+4,X0=by?max(hx+7,P.hx+(R.nx||0)+15.5):hx-1,Y0=by?hy+2:hy-6;for(const q of[0,.5]){const v=((t*.42+q)%1);SN.put(x,sp,X0+q*(by?2:3),Y0-v*8,{a:sin(v*PI)*.8,sx:1,sy:.7+v*.4})}}}
  if(P.held===side)held(x,o,hx,hy+2.4);
  put(x,tp,sx,sy,B.a,B.k,1);
  /* the thumb looks forward and up */
  const flip=a?(c<-.3?-1:1)*(R.thumb||1):(c<-.2||s>.6?-1:1);
  put(x,lw,B.ex,B.ey,B.b,B.k,flip)}
const held=(x,o,X,Y)=>{x.save();x.translate(X,Y);if(o.dir<0)x.scale(-1,1);SN.items.held(x,o.hold,0,0);x.restore()};
const SMALL={mug:1,bottle:1,scarf:1,glass:1,glasses:1,tea:1,cup:1,ornament:1,egg:1,sock:1,bear:1,water:1,moustache:1,key:1,candle:1,letter:1,phone:1,ticket:1,note:1,lantern:1,find:1,fuse:1};
const NOTBABY={mop:1,shake:1,sweep:1,brush:1,scoop:1,climb:1,stir:1,pour:1,wind:1,hose:1,dust:1,carry:1,hang:1,photo:1,write:1};
const TWO={idle:1,walk:1,run:1,tiptoe:1,carry:1};
/* these happen once; without a p they take so many seconds from the moment they start */
const ONCE={faint:2.4,salute:.8,bow:1.6};

function draw(x,who,X,Y,o){o=o||{};let R=RIG[who]||RIG.guest1||RIG.dasha;const id=who,of=o.outfit||NONE,k=(o.k||1)*(R.k||1),t=o.t!=null?o.t:o.clock!=null?o.clock:now(),dir=o.dir<0?-1:1,ph=o.ph||0;
  if(who==='violetta'&&(o.disguise||of.disguise))return disguise(x,o.disguise||of.disguise,X,Y,o);
  const tier=tierOf(resOf(x,o)*k);
  let anim=o.anim||'idle';if(!ANIM[anim]||R.crawl&&NOTBABY[anim])anim='idle';
  const m=blend(o.id||who,anim==='idle'&&R.mood&&R.mood[o.face]?'idle '+R.mood[o.face]:anim,X,Y,dir,ph,t),tt=t+R.off;
  /* ----- the pose ----- */
  rest(P,R);P.held='';const hold=o.hold&&(o.hold.k||o.hold),small=hold&&SMALL[hold],big=hold&&!small&&TWO[anim];
  OPT.moving=m.snap?o.mv!==0:t-m.moved<.12;OPT.carrying=!!hold;OPT.drink=o.drink;if(m.at0==null||m.anim0!==anim||m.snap){m.at0=m.snap?-9:t;m.anim0=anim}
  {const pp=o.p||(ONCE[anim]&&o.p!=null?min(1,(t-m.at0)/ONCE[anim]):null);ANIM[anim](P,tt,R,ph,pp,OPT);if(R.act&&R.act[anim])R.act[anim](P,tt,ph,pp,o.face);if(P.kn&&R.waist){P.ay-=R.act?3.6:2.8;P.by-=R.act?3.6:2.8}}if(o.lean&&!P.lie){P.lean+=o.lean*.22;P.px+=o.lean*1.5;P.hr-=o.lean*.1}
  if(big&&anim!=='carry'){const c=abs(sin(ph*R.gait.m));P.ax=.2;P.ay=9.6;P.bx=1.6;P.by=9.6;P.ah=P.bh='g';P.at=P.bt=null;P.az=P.bz=1;P.carry=1;P.cy=-19.2;if(anim!=='idle')P.lean-=.1;P.hy-=.3*c}
  else if(small&&TWO[anim]){P.ax=4.6;P.ay=5.6;P.ah='g';P.at=null;P.az=1;P.held='a';P.carry=0}
  else if(small&&!P.at){P.held='a';P.ah='g'}
  if(o.sit&&!P.sit){const c=P.crouch;seat(P,R);P.crouch=max(c,P.crouch)}
  if(o.tool&&!TOOL[o.tool]&&!PROP[o.tool]){}else if(o.tool){if(PROP[o.tool]){if(P.prop!==o.tool&&TWO[anim]){P.at=null}}else if(P.at&&!TWO[anim])P.at=o.tool;else if(!P.held){P.at=o.tool;P.ah='g';if(TWO[anim]||anim==='sit'||anim==='talk'){const H=R.hold&&R.hold[o.tool]||CARRY[o.tool]||CARRY._;P.ax=H[0];P.ay=H[1];P.atr=H[2];P.az=H[3]||1}}}
  else if(anim==='shout'&&R.mega){P.at='megaphone';P.ax=6.6;P.ay=-3.4;P.ah='g'}
  if(m.hy&&(anim==='walk'||anim==='run'||anim==='carry')){const v=m.hy*dir*0,h=m.hx;P.fx*=.35+.65*h;P.gx*=.35+.65*h;P.fy+=(P.fy>-1.2?1:0)*0+v}
  /* blend from the last pose */
  const w=(t-m.at)/.17;if(w<1&&w>=0){const e=sm(w);for(let i=0;i<NN;i++)P[NUM[i]]=lerp(m.f[i],P[NUM[i]],e);P.sy*=1-.05*sin(w*PI);P.sx*=1+.035*sin(w*PI)}
  for(let i=0;i<NN;i++)m.v[i]=P[NUM[i]];
  /* where the eyes go */
  let lx=0,ly=0;if(o.look){lx=o.look[0]*dir;ly=o.look[1];const q=hypot(lx,ly);if(q>1){lx/=q;ly/=q}}
  if(anim!=='inbed'&&o.shadow!==false)SN.put(x,shadow(),X+(P.lie?(P.rx-.44*P.lie)*R.H*k*dir:P.px*.5*k*dir),Y,{sx:k*(R.w||1)*(.78+P.lie*.7)*(1+min(0,P.py)*.02),sy:k*(R.w||1)*.84,a:1+min(0,P.py)*.05});

  x.save();x.translate(X,Y);let ds=m.ds;if(abs(ds)<.22)ds=ds<0?-.22:.22;x.scale(k*ds*P.sx,k*P.sy);
  if(P.rx)x.translate(P.rx*R.H,0);
  if(P.rot){x.translate(0,-P.piv);x.rotate(P.rot)}
  if(P.px||P.py)x.translate(P.px,P.py);
  const v=R.vkey?R.vkey(of,P):'',T=v,kn=R.waist?P.kn:0,HH=R.hem-R.waist,ks=lerp(1,clamp(9/HH,.48,.86),kn),kb=lerp(R.hem,-.8,kn),pv=lerp(R.hip,R.waist||0,kn),top=pv+(kn?kb-HH*ks-R.waist:0)+P.crouch*R.lu*(1-kn),hip=lerp(top,-3.4,kn);
  const headAt=()=>{x.save();x.translate((R.nx||0)+P.hx,R.neck+P.hy);if(P.hr)x.rotate(P.hr);x.translate(0,R.hc);if(R.hs)x.scale(R.hs,R.hs)};
  if(anim==='inbed'){x.translate(0,-R.neck-1.4);headAt();if(R.hback)SN.put(x,part(id,tier,'hb'+(R.headv?R.headv(of):''),76,76,38,38,z=>R.hback(z,of)),0,0);head();x.restore();x.restore();return}
  /* a baby on all fours, or asleep with her behind in the air */
  if(P.crawl&&R.crawlBody){const boot=(X,Y,r)=>put(x,part(id,tier,'shoe'+v,20,18,8,11,z=>R.shoe(z,R.ankle,of)),X,Y,r,1,1);SH=R.crawlSh;boot(-6.4+P.gx,-2.6+P.gy,P.gr);drawArm(x,id,R,T,'b',tier,t,o);x.save();x.translate(0,-6);x.rotate(P.lean);x.translate(0,6);SN.put(x,part(id,tier,'crawl',34,24,17,18,R.crawlBody),0,0);x.restore();boot(-4.2+P.fx,-1.8+P.fy,P.fr);
    const hd=()=>{x.save();x.translate(R.crawlSh[0]+2.4+P.hx,R.crawlSh[1]-1.6+P.hy);x.rotate(P.hr);x.translate(0,R.hc*.86);x.scale(R.hs,R.hs);head();x.restore()};if(P.az>1){hd();drawArm(x,id,R,T,'a',tier,t,o)}else{drawArm(x,id,R,T,'a',tier,t,o);hd()}SH=null;x.restore();return}
  /* legs */
  const lean=()=>{x.translate(0,top);if(P.lean)x.rotate(P.lean);if(P.sway)x.transform(1,0,-P.sway,1,P.sway*(R.sh[1]-R.hip),0);x.translate(0,-pv)};
  if(R.back||R.plait||R.tail){x.save();lean();if(R.behind)R.behind(x,P,tier,tt,of);if(R.back)SN.put(x,part(id,tier,'back'+v,60,64,30,60,z=>R.back(z,of)),0,0);x.restore()}
  if(R.hback){x.save();lean();headAt();SN.put(x,part(id,tier,'hb'+(R.headv?R.headv(of):''),76,76,38,38,z=>R.hback(z,of)),0,0);x.restore();x.restore()}
  if(!P.legz){leg(-1);leg(1)}
  /* body, props, arms, head */
  x.save();lean();
  if(P.bz===0)drawArm(x,id,R,T,'b',tier,t,o);if(P.az===0)drawArm(x,id,R,T,'a',tier,t,o);
  if(kn>.01){const cut=(z,y,h)=>{z.beginPath();z.rect(-40,y,80,h);z.clip();R.body(z,of,v)};
    x.restore();x.save();x.translate(0,kb);x.scale(1+.17*kn,ks);x.translate(0,-R.hem);SN.put(x,part(id,tier,'low'+v,60,66,30,58,z=>cut(z,R.waist-.7,60)),0,0);x.restore();
    x.save();lean();SN.put(x,part(id,tier,'top'+v,60,66,30,58,z=>cut(z,-60,60+R.waist+.9)),0,0)}
  else SN.put(x,part(id,tier,'body'+v,60,66,30,58,z=>R.body(z,of,v)),0,0);
  if(P.legz){x.restore();leg(-1);leg(1);x.save();lean()}
  if(R.over)R.over(x,P,tier,tt,of,o);
  if(P.prop==='mop')mop(x,R,tier,hip);
  if(P.prop==='blanket'){const s=part('tool',tier,'blanket',38,34,19,6,PROP.blanket[4]),bx=(R.sh[0]*0+(P.ax*u0(R)+R.sh[0]+P.bx*u0(R)-R.sh[0])/2)+2;x.save();x.translate(bx,R.sh[1]+P.ay*u0(R));x.transform(1,0,.22*P.uy,1-.24*P.ux,0,0);SN.put(x,s,0,0);x.restore()}
  if(P.carry)held(x,o,P.cx+1.4,R.sh[1]+(P.cy+28.4)*u0(R)+(R.cyo||0));
  if(P.bz===1)drawArm(x,id,R,T,'b',tier,t,o);if(P.az===1)drawArm(x,id,R,T,'a',tier,t,o);
  if(R.plait)plait(x,tier,tt);
  if(R.yoke)SN.put(x,part(id,tier,'yoke',60,40,30,54,z=>R.yoke(z,of)),0,0);
  headAt();head();x.restore();
  if(P.bz>1)drawArm(x,id,R,T,'b',tier,t,o);if(P.az>1)drawArm(x,id,R,T,'a',tier,t,o);
  x.restore();x.restore();

  function leg(f){const a=f>0,hx=R.hx*f+(R.hxo||0),fx=R.st*f+(a?P.fx:P.gx),fy=-R.ankle+(a?P.fy:P.gy),r=a?P.fr:P.gr,l=R.leg;
    if(typeof l==='number'){const dx=fx-hx,dy=fy-hip,d=hypot(dx,dy)||1;put(x,part(id,tier,'leg'+v,12,l+8,6,4,z=>R.leg1(z,l,of)),hx,hip,atan2(dy,dx)-PI/2,1,d/l)}
    else if(kn<.6){bones(hx,hip,fx,fy,l[0],l[1],1,.1,0);put(x,part(id,tier,'th'+v,l[0]+14,14,7,7,z=>R.leg1.top(z,l[0],of)),hx,hip,B.a,B.k,1);put(x,part(id,tier,'sh'+v,l[1]+14,14,7,7,z=>R.leg1.low(z,l[1],of)),B.ex,B.ey,B.b,B.k,1)}
    put(x,part(id,tier,'shoe'+v,20,18,8,11,z=>R.shoe(z,R.ankle,of)),fx,fy,r,1,1)}
  function plait(x,tier,t){ /* five lobes and a bow, each hanging from the one above */
    let X=-11.2+P.hx+P.hr*9,Y=-34.4+P.hy,a=.82+min(1.05,P.tail)*.6+P.hr*.4;const n=5;
    for(let i=0;i<n;i++){const s=part(id,tier,'lobe'+i,16,14,8,4,z=>lobe(z,i));put(x,s,X,Y,a,1,1);X-=sin(a)*3.5;Y+=cos(a)*3.5;a+=(min(1.05,P.tail)*.42+.05*sin(t*1.3-i*.7))*(.5+i*.16)-.17}
    put(x,part(id,tier,'bow',18,20,9,6,bow),X,Y,a,.86,.86)}
  function head(){const hv=R.headv?R.headv(of):'';SN.put(x,part(id,tier,'head'+hv,76,76,38,44,z=>R.head(z,of)),0,0);
    const f=o.face||R.face,F2=FACE[f]||FACE.smile;let e=P.eyes||F2[0],mo=P.mouth||F2[1];
    if(o.talk)mo=sin(t*15)+sin(t*9.3)>-.2?'talk':(mo==='joy'?'smile':mo);if(mo==='chew'&&sin(t*13)>0)mo='chew2';
    if(EYE[e]&&(!EYE[e].k||EYE[e].k==='wide')){const c=(t+R.off*3.7)%3.7;if(c<.12||(R.off>2&&c>.3&&c<.4))e+='~'}
    const gx=(R.fo==null?1.25:R.fo)+(o.look?lx:P.gl)*1.1+(P.lean>.08&&anim!=='bow'?.5:0),gy=ly*.9+P.look*.8;
    SN.put(x,part(id,tier,'eye'+e,34,34,17,17,z=>paintEyes(z,R.E,e)),gx+lx*.35,gy+ly*.3);
    if(mo!=='none'||R.E.tache)SN.put(x,part(id,tier,'mo'+mo,40,24,20,11,z=>paintMouth(z,R.E,mo)),gx*.85,R.E.my+gy*.8);
    if(R.front)SN.put(x,part(id,tier,'front'+hv,76,76,38,44,z=>R.front(z,of)),0,0);
    if(of.moustache){const n=of.moustache===true?1:clamp(of.moustache,1,5);put(x,part('tool',tier,'tache'+n,24,14,12,6,TACHE[n]),gx*.9+(of.tacheX||0),R.E.my-2+gy*.8+(of.tacheY||0),of.tacheR||0,1,1)}
    if(of.hat&&HAT[of.hat])put(x,part('tool',tier,'hat'+of.hat,54,48,24,34,HAT[of.hat]),R.hat?R.hat[0]:0,R.hat?R.hat[1]:0,0,R.hat?R.hat[2]:1,R.hat?R.hat[2]:1)}
}
const u0=R=>R.u,NONE={},OPT={};
/* how a tool is carried about: x, y, turn, layer */
const CARRY={_:[5.4,6,0,1],umbrella:[2.6,1.6,0,2],suitcase:[5.4,8.6,0,1],lantern:[7.8,2,0,1],candle:[7,3,0,1],camera:[2.4,6.4,0,1],megaphone:[4.4,10,.5,1],mug:[5,5.4,0,1],board:[1.4,7,0,1],tray:[7,3,0,1],mop:[6,4,0,1],duster:[6,5,.2,1],flag:[7,-6,0,1],phone:[3.4,1,0,1],notebook:[2,6,0,1],cactus:[2.6,7,0,1],book:[-1,6.4,0,1],fan:[4,-1,0,2],script:[3.4,7.6,0,1]};
function lobe(z,i){const w=4.1-i*.3;hair(z,`M${-w*.5} -2.6C${-w*1.25} -1 ${-w*1.1} 3 ${-w*.1} 5.4C${w*1.1} 3 ${w*1.25} -1 ${w*.5} -2.6z`,[-w,-3,2*w,8],HD,{lw:1.05,dark:[`M${w*.4} -1.6Q${-w*.2} 1 ${-w*.1} 4.4`],light:[`M${-w*.6} -.6Q${-w*.7} 1.6 ${-w*.3} 3`]});L(z,`M${w*.7} -1.4Q${-w*.1} .8 ${-w*.1} 4.6`,alpha(INK,.75),.7)}
function bow(z){const c='#FF6F96';S(z,'M-1.8 2.8C-2.6 5 -2.6 7.4 -1.2 9.4C.6 8.6 2.2 6 1.8 2.6z',[-2.4,2.6,4.4,7],HD,{lw:1.05});S(z,'M-.6 .6C-3 1.8 -5.4 4.6 -5 7L-2.6 6L-1.2 7.4L.4 1.4z',[-5.2,.6,6,7],dk(c,.12),{lw:.95});for(const s of[-1,1])S(z,`M${s*.4} .4C${s*2.4} -3.4 ${s*6.6} -4 ${s*6.8} -.8C${s*7} 2.6 ${s*3} 3.4 ${s*.4} .8z`,[s>0?0:-7,-3.6,7,7],c,{lw:1.05});el(z,0,.4,1.6,1.7,rad(z,-.4,-.2,2.4,[0,lt(c,.4)],[1,dk(c,.15)]),INK,.95)}
/* the pole goes through the front hand to the floor; the back hand holds it higher up */
function mop(x,R,tier,hip){const u=R.u,hx=R.sh[0]+P.ax*u+1,hy=R.sh[1]+P.ay*u+2,ca=cos(P.lean),sa=sin(P.lean),ry=hy-R.hip,gx=hx*ca-ry*sa,gy=hy*0+hip+hx*sa+ry*ca;
  const fx=P.ux*(R.H/58),dx=gx-fx,dy=gy,a=atan2(dx,-dy)-P.lean;let bx=hx+sin(a)*8.4-1,by=hy-cos(a)*8.4-2;P.bx=(bx+R.sh[0])/u;P.by=(by-R.sh[1])/u;
  /* the floor point in the frame of the body */
  const qx=fx,qy=-hip,lx=qx*ca+qy*sa,ly=-qx*sa+qy*ca+R.hip;put(x,part('tool',tier,'mop',30,52,15,45,PROP.mop[4]),lx,ly-1.6,a,1,1)}

for(const w in RIG){const R=RIG[w];R.u=R.u||(R.arm[0]+R.arm[1])/13.8;R.lu=R.lu||-R.hip/12;R.off=(SN.hash(w)%1000)/300}
/* SN.cast.draw(x, who, X, Y, o): X,Y = the floor under the feet.
     anim   one of SN.cast.anims; an unknown one stands idle. Without p the one-off ones (faint, bow, salute) run by themselves.
     ph     angle that grows by 1 every 7 units walked;  p  0..1 of a one-off;  t or clock  seconds
     dir    1 | -1;  k  size;  face  one of SN.cast.faces;  talk:true  the mouth moves;  look [dx,dy]
     hold   what is carried (drawn by SN.items.held);  tool  one of SN.cast.tools
     sit:true  sits while doing anything;  drink:true  with anim 'tea': nobody interrupts;  steam:true
     lean   -1..1 when the ship heels;  shadow:false;  id  needed only when one `who` is on stage twice
     res    pixels per unit of the canvas, when the caller knows them
     outfit kerchief (dots daisies stripes cherries stars sky gold), hat (SN.cast.hats), moustache 1..5, coat (Dasha: true or
            a colour; Gloria: 'evening'), scarf (Gloria), shoes:0 (Rex in socks), wet (Tim), disguise (Violetta)
   anim 'inbed': only the head on a pillow; X,Y is the edge of the blanket. 'sleep' lies on the floor, 'doze' sits.
   SN.cast.disguise(x, name, X, Y, {eyes:0..1, anim:'idle'|'run'|'sneeze', p, ph, dir, k}) */
SN.cast={rig:RIG,anims:Object.keys(ANIM),faces:Object.keys(FACE),kerchiefs:Object.keys(KER),hats:Object.keys(HAT),tools:[...Object.keys(TOOL),...Object.keys(PROP)],
  H:who=>RIG[who]?RIG[who].H:SN.animals.is(who)?SN.animals.H(who):RIG.dasha.H, draw,
  /* a bust, filling the canvas. o: face, k, outfit, dir, look */
  portrait(cv,who,o={}){const x=cv.getContext('2d'),R=RIG[who]||RIG.dasha,h=cv.height,tall=min(1,56/(R.H+(R.neck+R.hc)+34)),z=(R.hs||1)*(R.k||1),k=(o.k||1)*h/46/Math.pow(z,.8)*tall;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,h);x.imageSmoothingQuality='high';
    draw(x,who,cv.width/2,h*(.5+(1-tall)*.55)-(R.neck+R.hc-1)*(R.k||1)*k,{anim:'idle',shadow:false,t:1,...o,k})},
  disguise, disguises:Object.keys(DIS),
  /* for animals.js */
  brush:{S,L,F,skin,hair,bead,star,heart,puffs,flower,hand,part,put,tool,tierOf,resOf,shadow,eye,HAT,TACHE,TOOL,PROP,now,sm,INK,LW},
  /* paint ahead of time (behind a day card): warm(['dasha','max'], scale) */
  warm(list,q){const c=document.createElement('canvas'),x=c.getContext('2d');q=q||SN.view&&SN.view.q||2;x.scale(q,q);for(const w of list)if(RIG[w])for(const a of['walk','idle','carry'])for(const f of['smile','joy'])draw(x,w,0,0,{anim:a,face:f,t:1,id:'warm'});memo.delete('warm')},
  /* the numbers behind a pose, for tests and for hanging things on people */
  pose(who,anim,ph=0,t=1){const R=RIG[who];rest(P,R);ANIM[anim](P,t+R.off,R,ph,null,{moving:true});return{fx:P.fx,fy:P.fy,gx:P.gx,gy:P.gy,ax:P.ax,ay:P.ay,bx:P.bx,by:P.by}},
  /* forget who stood where (after a cut in a scene) */
  reset(){memo.clear()}};
})(globalThis.SN=globalThis.SN||{});
