/* Brushes and materials. Everything here is slow and rich: use it to paint sprites and
   backgrounds once, never inside a frame. In a frame use SN.put (and K.rr / K.el for a ring).

   Conventions
   - Materials are called (x, X, Y, w, h, o): X,Y is the top left corner of the thing, in units.
     Exceptions: leaf (X,Y = where it grows from, w = length, h = width, o.rot) and
     books (they stand on Y+h).
   - o.col main colour, o.col2 second colour, o.rnd random source. Without o.rnd the randomness
     comes from the position, so a repaint gives the same picture.
   - Outlines: scenery gets a darker shade of its own colour. o.ink:true gives the plum line
     of things that can be tapped. o.line / o.lw set it by hand, o.line:0 removes it.
   - o.shadow:true puts a contact shadow on the floor under a standing thing.
   - Shade goes towards plum, light towards cream: SN.dk, SN.lt. Never towards black or white. */
(function(SN){'use strict';
const INK='#4A1F3D', INK2='#5B2744', TAU=Math.PI*2;
SN.INK=INK; SN.INK2=INK2;

/* ================= colour ================= */
const seen=new Map();
function rgb(c){let v=seen.get(c);if(v)return v;
  if(c[0]==='#')v=c.length<6?[1,2,3].map(i=>parseInt(c[i]+c[i],16)):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  else v=(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number);
  if(seen.size>4000)seen.clear();seen.set(c,v);return v}
const h2=v=>(v<16?'0':'')+v.toString(16);
const mix=SN.mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+h2(Math.round(a[0]+(b[0]-a[0])*t))+h2(Math.round(a[1]+(b[1]-a[1])*t))+h2(Math.round(a[2]+(b[2]-a[2])*t))};
const dk=SN.dk=(c,t)=>mix(c,'#3a1238',t);
const lt=SN.lt=(c,t)=>mix(c,'#fff3d6',t);
const alpha=SN.alpha=(c,a)=>{c=rgb(c);return`rgba(${c[0]},${c[1]},${c[2]},${a})`};

/* ================= brushes ================= */
const stops=(g,s)=>{for(const[o,c]of s)g.addColorStop(o,c);return g};
const lin=(x,x0,y0,x1,y1,...s)=>stops(x.createLinearGradient(x0,y0,x1,y1),s);
const rad=(x,cx,cy,r,...s)=>stops(x.createRadialGradient(cx,cy,0,cx,cy,r),s);
const P2=d=>typeof d==='string'?new Path2D(d):d;
/* returns the Path2D, ready for K.inside */
function path(x,d,fill,stroke,lw=1){const p=P2(d);if(fill){x.fillStyle=fill;x.fill(p)}
  if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.lineCap=x.lineJoin='round';x.stroke(p)}return p}
/* a rounded rectangle as path text; r is a number or [tl,tr,br,bl] */
function rd(X,Y,w,h,r=0){let[a,b,c,d]=Array.isArray(r)?r:[r,r,r,r];const m=Math.min(w,h)/2;a=Math.min(a,m);b=Math.min(b,m);c=Math.min(c,m);d=Math.min(d,m);
  return`M${X+a} ${Y}H${X+w-b}q${b} 0 ${b} ${b}V${Y+h-c}q0 ${c} ${-c} ${c}H${X+d}q${-d} 0 ${-d} ${-d}V${Y+a}q0 ${-a} ${a} ${-a}z`}
function rr(x,X,Y,w,h,r,fill,stroke,lw=1){x.beginPath();
  if(x.roundRect)x.roundRect(X,Y,w,h,r);else{const q=Math.min(typeof r==='number'?r:r[0],w/2,h/2);x.moveTo(X+q,Y);x.arcTo(X+w,Y,X+w,Y+h,q);x.arcTo(X+w,Y+h,X,Y+h,q);x.arcTo(X,Y+h,X,Y,q);x.arcTo(X,Y,X+w,Y,q);x.closePath()}
  if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.stroke()}}
function el(x,cx,cy,a,b,fill,stroke,lw=1){x.beginPath();x.ellipse(cx,cy,a,b,0,0,TAU);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw;x.stroke()}}
/* blur without a filter: the same path in five widths */
function soft(x,d,col,w,a){const p=P2(d);x.save();x.lineCap=x.lineJoin='round';x.strokeStyle=col;
  for(let i=5;i>0;i--){x.globalAlpha=a/5;x.lineWidth=w*i/5*1.6;x.stroke(p)}x.restore()}
/* the soft shadow under everything that touches a floor */
function contact(x,cx,cy,a,b,al=.45){x.save();x.translate(cx,cy);x.scale(1,b/a);
  x.fillStyle=rad(x,0,0,a,[0,`rgba(58,18,56,${al})`],[.55,`rgba(58,18,56,${al*.55})`],[1,'rgba(58,18,56,0)']);x.fillRect(-a,-a,2*a,2*a);x.restore()}
/* paint inside a shape */
function inside(x,d,fn){x.save();x.clip(P2(d));fn();x.restore()}
let noise=null;
/* The paper's tooth. It paints grey on empty pixels, so on a sprite give the shape as `d`. */
function grain(x,X,Y,w,h,a=.5,d){
  if(!noise){const R=SN.rng(7),c=noise=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),i=g.createImageData(128,128);
    for(let k=0;k<i.data.length;k+=4){i.data[k]=i.data[k+1]=i.data[k+2]=R()*255;i.data[k+3]=26}g.putImageData(i,0,0)}
  x.save();if(d)x.clip(P2(d));x.globalAlpha=a;x.globalCompositeOperation='overlay';x.translate(X,Y);x.scale(.35,.35);
  x.fillStyle=x.createPattern(noise,'repeat');x.fillRect(0,0,w/.35,h/.35);x.restore()}
const rndOf=(o,X,Y,w,h)=>o.rnd||SN.rng(Math.round(X*7919+Y*104729+w*31+h));
const lineOf=(o,c,t=.45)=>o.line===0?null:o.line||(o.ink?INK:dk(c,t));
const lwOf=(o,d=.8)=>o.lw||(o.ink?1.3:d);

/* Any solid thing with volume: gradient, tooth, lit upper edge, shaded lower edge, outline.
   X,Y,w,h is its bounding box. o: col, fill, light .3, dark .24, side (light from the left),
   round (radial: balls, heads), rim .6, under .3, grain .45, tex(fn painted inside). */
function shape(x,d,X,Y,w,h,o={}){const p=P2(d),c=o.col||'#C98350',L=o.light==null?.3:o.light,D=o.dark==null?.24:o.dark;
  x.fillStyle=o.fill||(o.round?rad(x,X+w*.34,Y+h*.28,Math.max(w,h)*.85,[0,lt(c,L+.12)],[.5,c],[1,dk(c,D)])
    :o.side?lin(x,X,Y,X+w,Y+h*.25,[0,lt(c,L*.7)],[.3,lt(c,L*.35)],[.62,c],[1,dk(c,D)])
    :lin(x,X,Y,X+w*.12,Y+h,[0,lt(c,L)],[.24,c],[1,dk(c,D)]));
  x.fill(p);x.save();x.clip(p);
  if(o.tex)o.tex(x,X,Y,w,h);
  if(o.grain!==0)grain(x,X,Y,w,h,o.grain||.45);
  const r=o.rim==null?.6:o.rim,u=o.under==null?.3:o.under;x.lineJoin='round';
  if(u){x.save();x.translate(-.5,-1.1);x.strokeStyle=alpha(dk(c,.6),u*.5);x.lineWidth=3.2;x.stroke(p);x.lineWidth=1.8;x.stroke(p);x.restore()}
  if(r){x.save();x.translate(.35,1);x.strokeStyle=`rgba(255,250,230,${r})`;x.lineWidth=1.3;x.stroke(p);x.restore()}
  x.restore();
  const s=lineOf(o,c);if(s){x.strokeStyle=s;x.lineWidth=lwOf(o);x.lineJoin=x.lineCap='round';x.stroke(p)}return p}
/* one fold: a valley that starts at nothing in x0,y0 and is w wide in x1,y1, bending by b */
function fold(x,x0,y0,x1,y1,w,col,a,b=0){const mx=(x0+x1)/2+b,my=(y0+y1)/2;x.save();x.fillStyle=col;x.globalAlpha=a/5;
  for(let i=1;i<=5;i++){const h=w*i/5*.8;x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(mx-h*.45,my,x1-h,y1);x.lineTo(x1+h,y1);x.quadraticCurveTo(mx+h*.45,my,x0,y0);x.fill()}x.restore()}
/* folds in cloth, list of [x0,y0,x1,y1,width,bend]: a dark valley with a light ridge beside it */
function folds(x,list,col,a=.42){for(const[x0,y0,x1,y1,w=2.6,b=0]of list){fold(x,x0,y0,x1,y1,w,dk(col,.6),a,b);fold(x,x0+w*.4,y0+2,x1+w*1.05,y1,w*.6,'#fff3d6',a*1.1,b)}}
function stitch(x,d,col='rgba(255,250,235,.6)',lw=.5){x.save();x.setLineDash([1.3,1.3]);path(x,d,null,col,lw);x.restore()}
/* fibres running along a board; dir 'h' or 'v' */
function fibres(x,X,Y,w,h,R,dir='h',a=.1){const L=dir==='h'?w:h,B=dir==='h'?h:w,n=Math.max(2,Math.round(B/1.7));x.lineCap='round';
  for(let i=0;i<n;i++){const b=(i+R())/n*B,k=R()*1.6-.8;x.strokeStyle=R()<.55?`rgba(84,36,24,${a})`:`rgba(255,240,205,${a*1.15})`;x.lineWidth=.3+R()*.5;x.beginPath();
    if(dir==='h'){x.moveTo(X,Y+b);x.bezierCurveTo(X+L*.33,Y+b+k,X+L*.66,Y+b-k,X+L,Y+b+k*.5)}else{x.moveTo(X+b,Y);x.bezierCurveTo(X+b+k,Y+L*.33,X+b-k,Y+L*.66,X+b+k*.5,Y+L)}x.stroke()}
  if(L*B>420&&R()<.4){const f=.2+R()*.6,g=.25+R()*.5,cx=X+(dir==='h'?L*f:B*g),cy=Y+(dir==='h'?B*g:L*f);for(let i=3;i>0;i--)el(x,cx,cy,(dir==='h'?1.9:1)*i*.7,(dir==='h'?1:1.9)*i*.7,null,`rgba(84,36,24,${a*1.2})`,.4)}}

/* ================= furniture ================= */
/* Any solid piece. o: r, mat 'wood' (default) | 'paint', dir, doors n, drawers n, knob colour,
   top (thickness of an overhanging top board), feet. Also box(x,X,Y,w,h,r,col). */
function box(x,X,Y,w,h,o={},col){if(typeof o==='number')o={r:o,col:col||'#C98350'};
  const c=o.col||'#C98350',r=o.r==null?2:o.r,R=rndOf(o,X,Y,w,h),wood=o.mat!=='paint',t=o.top||0,f=o.feet||0,dir=o.dir||(w>=h?'h':'v');
  if(o.shadow)contact(x,X+w/2,Y+h+.5,w*.62,Math.max(3,w*.13),.5);
  for(const q of f?[X+w*.12,X+w*.88]:[])shape(x,rd(q-1.6,Y+h-f-1,3.2,f+1,1),q-1.6,Y+h-f-1,3.2,f+1,{col:dk(c,.18),lw:.6,grain:0,rim:0});
  const b=h-f-t*.6,y=Y+t*.6;
  shape(x,rd(X,y,w,b,r),X,y,w,b,{...o,col:c,tex:g=>{if(wood)fibres(g,X,y,w,b,R,dir,.1)}});
  const n=o.drawers||o.doors||0,m=2.6,iy=y+m+t*.5,ih=b-m*2-t*.5,kn=o.knob||'#ffe19a';
  for(let i=0;i<n;i++){const v=!!o.drawers,pw=v?w-m*2:(w-m*(n+1))/n,ph=v?(ih-1.6*(n-1))/n:ih,px=v?X+m:X+m+i*(pw+m),py=v?iy+i*(ph+1.6):iy;
    inset(x,px,py,pw,ph,{col:c,r:1.4});const kx=v?px+pw/2:i%2?px+2.4:px+pw-2.4,ky=v?py+ph/2:py+ph*.48;
    el(x,kx+.3,ky+.6,1.3,1.3,'rgba(58,18,56,.35)');el(x,kx,ky,1.2,1.2,rad(x,kx-.4,ky-.5,1.8,[0,'#fff8df'],[.5,kn],[1,dk(kn,.35)]))}
  if(t)shape(x,rd(X-1.8,Y,w+3.6,t,Math.min(1.6,t/2)),X-1.8,Y,w+3.6,t,{col:lt(c,.12),ink:o.ink,line:o.line,lw:o.lw,under:.2,tex:g=>{if(wood)fibres(g,X-2,Y,w+4,t,R,'h',.1)}});
  if(t)soft(x,`M${X+1} ${Y+t+.9}H${X+w-1}`,'#3a1238',1.3,.3)}
/* a sunken panel: dark above, light below */
function inset(x,X,Y,w,h,o={}){const c=o.col||'#C98350';rr(x,X,Y,w,h,o.r||1.4,lin(x,0,Y,0,Y+h,[0,alpha(dk(c,.5),.26)],[.35,alpha(dk(c,.5),.1)],[1,alpha(lt(c,.5),.16)]),alpha(dk(c,.6),.42),.5);
  x.fillStyle='rgba(255,250,230,.4)';x.fillRect(X+1,Y+h+.15,w-2,.5)}

/* ================= walls ================= */
const motifs={
  flower(x,X,Y){for(let k=0;k<5;k++){const a=k*1.2566-1.57;x.moveTo(X,Y);x.ellipse(X+Math.cos(a)*1.3,Y+Math.sin(a)*1.3,1.05,.8,a,0,7)}},
  dot(x,X,Y){x.moveTo(X+1,Y);x.arc(X,Y,1,0,7)},
  star(x,X,Y){for(let k=0;k<8;k++){const a=k*.7854-1.57,r=k%2?.7:2;x[k?'lineTo':'moveTo'](X+Math.cos(a)*r,Y+Math.sin(a)*r)}x.closePath()},
  leaf(x,X,Y){for(const s of[-1,1]){x.moveTo(X,Y+2.4);x.quadraticCurveTo(X+s*2.6,Y+.6,X+s*1.7,Y-1.6);x.quadraticCurveTo(X+s*.2,Y-.4,X,Y+2.4)}x.moveTo(X,Y);x.ellipse(X,Y-2,.8,1.4,0,0,7)},
  diamond(x,X,Y){x.moveTo(X,Y-2.4);x.lineTo(X+1.5,Y);x.lineTo(X,Y+2.4);x.lineTo(X-1.5,Y);x.closePath()},
  damask(x,X,Y){x.moveTo(X,Y-5);x.quadraticCurveTo(X+1.7,Y-2.6,X,Y-.4);x.quadraticCurveTo(X-1.7,Y-2.6,X,Y-5);
    for(const s of[-1,1]){x.moveTo(X+s*.5,Y+.6);x.quadraticCurveTo(X+s*1.6,Y-3.2,X+s*4,Y-3);x.quadraticCurveTo(X+s*2.4,Y-1.6,X+s*3.2,Y-.2);x.quadraticCurveTo(X+s*1.6,Y-.6,X+s*.5,Y+.6);
      x.moveTo(X+s*.4,Y+1.4);x.quadraticCurveTo(X+s*2.4,Y+.4,X+s*3.4,Y+2.2);x.quadraticCurveTo(X+s*1.6,Y+2,X+s*.4,Y+3.6)}
    x.moveTo(X+.7,Y+4.8);x.arc(X,Y+4.8,.7,0,7)}
};
/* o: motif 'flower'|'dot'|'star'|'leaf'|'diamond'|'damask'|'stripe'|'none', rail = height of the
   panelling (20; 0 = a skirting board only), step [dx,dy] of the motif */
function wall(x,X,Y,w,h,o={}){const c=o.col||'#BCDFE3',c2=o.col2||lt(c,.75),rail=o.rail==null?20:o.rail,m=o.motif||'flower',R=rndOf(o,X,Y,w,h);
  x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
  x.fillStyle=lin(x,0,Y,0,Y+h,[0,dk(c,.16)],[.35,c],[1,lt(c,.12)]);x.fillRect(X,Y,w,h);
  x.fillStyle=c2;x.globalAlpha=.5;
  if(m==='stripe'){const s=o.step?o.step[0]:10;for(let q=s*.25;q<w;q+=s){x.globalAlpha=.34;x.fillRect(X+q,Y,s*.5,h);x.globalAlpha=.5;x.fillRect(X+q-1.1,Y,.5,h);x.fillRect(X+q+s*.5+.6,Y,.5,h)}}
  else if(motifs[m]){const[sx,sy]=o.step||(m==='damask'?[15,13]:[13,9]);x.beginPath();
    for(let r=0;r*sy<h;r++)for(let q=-1;q*sx<w+sx;q++)motifs[m](x,X+q*sx+(r%2)*sx/2+2,Y+r*sy+6);x.fill()}
  x.globalAlpha=1;
  /* a wall is never evenly lit: two broad, faint clouds and the darker corners */
  for(let i=0;i<2;i++){const cx=X+w*(.2+R()*.6),cy=Y+h*(.2+R()*.5),r=h*.8;x.fillStyle=rad(x,cx,cy,r,[0,'rgba(255,246,220,.13)'],[1,'rgba(255,246,220,0)']);x.fillRect(X,Y,w,h)}
  const e=Math.min(14,w*.1);x.fillStyle=lin(x,X,0,X+w,0,[0,'rgba(58,18,56,.17)'],[e/w,'rgba(58,18,56,0)'],[1-e/w,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.17)']);x.fillRect(X,Y,w,h);
  x.fillStyle=lin(x,0,Y,0,Y+9,[0,'rgba(58,18,56,.30)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y,w,9);
  grain(x,X,Y,w,h,.5);x.restore();
  if(rail)panelling(x,X,Y+h-rail,w,rail,{col:o.railCol});
  else if(o.skirt!==0){const s=o.skirt||4.5;rr(x,X,Y+h-s,w,s,0,lin(x,0,Y+h-s,0,Y+h,[0,'#fffaf0'],[1,'#dccabd']));x.fillStyle='rgba(90,50,70,.28)';x.fillRect(X,Y+h-s-.5,w,.5);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(X,Y+h-s,w,.6)}}
/* o.step = width of one panel (about 20) */
function panelling(x,X,Y,w,h,o={}){const c=o.col||'#fffaf0';x.save();x.beginPath();x.rect(X,Y-3.2,w,h+3.2);x.clip();
  x.fillStyle=lin(x,0,Y,0,Y+h,[0,c],[1,dk(c,.12)]);x.fillRect(X,Y,w,h);grain(x,X,Y,w,h,.45);
  const n=Math.max(1,Math.round(w/(o.step||20))),s=w/n,b=Math.max(1.8,h*.13),t=3.6;
  for(let i=0;i<n;i++){const px=X+i*s+3,py=Y+t,pw=s-6,ph=h-t-b-2.4;if(ph<3)continue;
    x.fillStyle=lin(x,0,py,0,py+ph,[0,alpha(dk(c,.6),.15)],[1,alpha(dk(c,.6),.05)]);x.fillRect(px,py,pw,ph);
    x.strokeStyle=alpha(dk(c,.7),.3);x.lineWidth=.5;x.strokeRect(px,py,pw,ph);
    x.fillStyle='rgba(255,255,255,.85)';x.fillRect(px,py+ph,pw,.6);x.fillStyle=alpha(dk(c,.7),.16);x.fillRect(px,py,pw,1)}
  x.fillStyle=lin(x,0,Y+h-b,0,Y+h,[0,lt(c,.2)],[1,dk(c,.16)]);x.fillRect(X,Y+h-b,w,b);x.fillStyle=alpha(dk(c,.7),.3);x.fillRect(X,Y+h-b-.4,w,.5);
  rr(x,X-2,Y-2.6,w+4,3.4,1.2,lin(x,0,Y-2.6,0,Y+.8,[0,lt(c,.4)],[1,dk(c,.12)]),alpha(dk(c,.5),.6),.5);
  x.fillStyle=lin(x,0,Y+.9,0,Y+3.2,[0,'rgba(90,50,70,.24)'],[1,'rgba(90,50,70,0)']);x.fillRect(X,Y+.9,w,2.3);x.restore()}
/* a wall of round logs. o.size = thickness of a log, o.ends 'l'|'r'|'lr' shows cut ends */
function log(x,X,Y,w,h,o={}){const c=o.col||'#B98254',R=rndOf(o,X,Y,w,h),n=Math.max(1,Math.round(h/(o.size||12))),s=h/n;
  for(let i=0;i<n;i++){const y=Y+i*s,k=mix(dk(c,R()*.1),lt(c,.2),R()*.35);
    x.save();x.beginPath();x.rect(X,y,w,s);x.clip();
    x.fillStyle=lin(x,0,y,0,y+s,[0,dk(k,.24)],[.16,lt(k,.2)],[.34,lt(k,.12)],[.62,k],[.9,dk(k,.3)],[1,dk(k,.55)]);x.fillRect(X,y,w,s);
    fibres(x,X,y+s*.1,w,s*.76,R,'h',.13);
    for(let q=0;q<w/70;q++)if(R()<.6){const cx=X+R()*w,l=8+R()*16;path(x,`M${cx} ${y+s*.5}q${l/2} ${R()*2-1} ${l} 0`,null,'rgba(70,28,24,.4)',.5)}
    /* moss between the logs */
    x.strokeStyle='rgba(120,104,58,.55)';x.lineWidth=.6;x.beginPath();for(let q=0;q<w;q+=1.6+R()*2){x.moveTo(X+q,y+s);x.lineTo(X+q+R()*2-1,y+s-1.2)}x.stroke();
    grain(x,X,y,w,s,.5);x.restore()}
  for(const e of(o.ends||'')){const cx=e==='l'?X:X+w;for(let i=0;i<n;i++){const cy=Y+(i+.5)*s,r=s*.49;el(x,cx,cy,r,r,rad(x,cx-r*.3,cy-r*.35,r*1.5,[0,lt(c,.5)],[.6,lt(c,.18)],[1,dk(c,.2)]),dk(c,.5),.8);
    for(const q of[.72,.46,.2])el(x,cx+.2,cy,r*q,r*q*.95,null,alpha(dk(c,.5),.45),.45);path(x,`M${cx} ${cy}l${r*.7} ${-r*.3}`,null,alpha(dk(c,.6),.5),.5)}}}
/* o.size [length,height] */
function brick(x,X,Y,w,h,o={}){const c=o.col||'#C9694A',g=o.col2||'#E6CDB8',R=rndOf(o,X,Y,w,h),[bw,bh]=o.size||[15,6.6];
  x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=lin(x,0,Y,0,Y+h,[0,dk(g,.1)],[1,dk(g,.24)]);x.fillRect(X,Y,w,h);
  for(let r=0;r*bh<h;r++)for(let q=-1;q*bw<w;q++){const px=X+q*bw+(r%2)*bw/2+.45,py=Y+r*bh+.45,W=bw-.9,H=bh-.9,k=mix(dk(c,R()*.2),lt(c,.3),R()*.4);
    rr(x,px+.3,py+.5,W,H,1,'rgba(58,18,56,.28)');rr(x,px,py,W,H,1,lin(x,0,py,0,py+H,[0,lt(k,.2)],[.3,k],[1,dk(k,.2)]));
    x.fillStyle='rgba(255,240,215,.38)';x.fillRect(px+1,py+.35,W-2,.5);
    for(let i=0;i<3;i++){x.fillStyle=R()<.5?'rgba(70,20,30,.2)':'rgba(255,235,210,.22)';x.fillRect(px+1+R()*(W-2.5),py+1+R()*(H-2),.5+R()*.9,.5)}}
  grain(x,X,Y,w,h,.6);x.restore()}
/* poured concrete and plaster: broad clouds, form marks, a few pinholes. o.marks:0 = plaster */
function concrete(x,X,Y,w,h,o={}){const c=o.col||'#D7DEE6',R=rndOf(o,X,Y,w,h);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
  x.fillStyle=lin(x,X,Y,X+w*.15,Y+h,[0,dk(c,.12)],[.3,c],[1,lt(c,.18)]);x.fillRect(X,Y,w,h);
  for(let i=0;i<9;i++){const cx=X+R()*w,cy=Y+R()*h,r=10+R()*h*.5,l=R()<.5;x.fillStyle=rad(x,cx,cy,r,[0,l?'rgba(255,252,240,.2)':'rgba(70,50,90,.075)'],[1,l?'rgba(255,252,240,0)':'rgba(70,50,90,0)']);x.fillRect(X,Y,w,h)}
  if(o.marks!==0){const sx=o.step||46;for(let q=sx;q<w-4;q+=sx){x.fillStyle=alpha(dk(c,.5),.24);x.fillRect(X+q,Y,.5,h);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(X+q+.5,Y,.5,h);
      for(const f of[.25,.75])for(const s of[-5,5]){el(x,X+q+s,Y+h*f,.9,.9,alpha(dk(c,.55),.34));el(x,X+q+s,Y+h*f+.5,.8,.5,'rgba(255,255,255,.45)')}}}
  for(let i=0;i<w*h/160;i++){x.fillStyle=alpha(dk(c,.5),.2);x.fillRect(X+R()*w,Y+R()*h,.5,.4)}
  x.fillStyle=lin(x,0,Y,0,Y+7,[0,'rgba(58,18,56,.2)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y,w,7);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(X,Y,w,.5);
  grain(x,X,Y,w,h,.6);x.restore()}

/* ================= floors ================= */
const floorShade=(x,X,Y,w,h)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,'rgba(80,30,50,.30)'],[.14,'rgba(80,30,50,.10)'],[.5,'rgba(80,30,50,0)'],[1,'rgba(255,240,200,.10)']);x.fillRect(X,Y,w,h)};
/* Boards that go away from you. o: vp = how far above the floor's top edge they meet (168),
   n boards; flat 'h'|'v' = plain planks (decks, doors, ceilings, plank walls) */
function boards(x,X,Y,w,h,o={}){const c=o.col||'#D9A066',R=rndOf(o,X,Y,w,h);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
  if(o.flat){const v=o.flat==='v',L=v?h:w,B=v?w:h,n=o.n||Math.max(1,Math.round(B/9)),s=B/n;
    for(let i=0;i<n;i++){const k=mix(dk(c,R()*.09),lt(c,.25),R()*.3),px=v?X+i*s:X,py=v?Y:Y+i*s,pw=v?s:w,ph=v?h:s;
      x.fillStyle=v?lin(x,px,0,px+s,0,[0,lt(k,.14)],[.2,k],[1,dk(k,.1)]):lin(x,0,py,0,py+s,[0,lt(k,.16)],[.2,k],[1,dk(k,.12)]);x.fillRect(px,py,pw,ph);
      fibres(x,px,py,pw,ph,R,v?'v':'h',.09);
      x.fillStyle=alpha(dk(c,.55),.42);v?x.fillRect(px,Y,.55,h):x.fillRect(X,py,w,.55);x.fillStyle='rgba(255,240,205,.4)';v?x.fillRect(px+.55,Y,.45,h):x.fillRect(X,py+.55,w,.45);
      if(L>60){const q=(.2+R()*.6)*L;x.fillStyle=alpha(dk(c,.6),.45);v?x.fillRect(px,Y+q,s,.5):x.fillRect(X+q,py,.5,s);for(const e of[-2,2])for(const f of[.28,.72])el(x,v?px+s*f:X+q+e,v?Y+q+e:py+s*f,.45,.45,alpha(dk(c,.7),.5))}}
    grain(x,X,Y,w,h,.55);x.restore();return}
  const n=o.n||Math.max(3,Math.round(w/11.6)),vx=X+w/2,t=(o.vp||168)/((o.vp||168)+h),H=Y+h,ex=Math.ceil(n*(1/t-1)/2)+1,wd=w/n;
  for(let i=-ex;i<n+ex;i++){const a=X+i*wd,b=a+wd,ax=vx+(a-vx)*t,bx=vx+(b-vx)*t,k=mix(dk(c,R()*.09),lt(c,.25),R()*.27);
    x.beginPath();x.moveTo(ax,Y);x.lineTo(bx+.1,Y);x.lineTo(b+.1,H);x.lineTo(a,H);x.closePath();x.fillStyle=k;x.fill();
    for(let g=0;g<5;g++){const f=(g+R())/5,x0=ax+(bx-ax)*f,x1=a+wd*f;x.strokeStyle=R()<.5?'rgba(110,55,30,.09)':'rgba(255,240,200,.1)';x.lineWidth=.35+R()*.4;x.beginPath();x.moveTo(x0,Y);x.bezierCurveTo(x0+R()*1.6-.8,Y+h*.3,x1+R()*2-1,Y+h*.62,x1,H);x.stroke()}
    x.strokeStyle='rgba(92,42,34,.27)';x.lineWidth=.55;x.beginPath();x.moveTo(ax,Y);x.lineTo(a,H);x.stroke();x.strokeStyle='rgba(255,240,205,.36)';x.lineWidth=.42;x.beginPath();x.moveTo(ax+.6,Y);x.lineTo(a+.7,H);x.stroke();
    for(let j=0,m=Math.max(1,Math.round(h/48));j<m;j++){const f=(j+.15+R()*.7)/m,yy=Y+h*f,l=ax+(a-ax)*f,r=bx+(b-bx)*f;x.strokeStyle='rgba(92,42,34,.38)';x.lineWidth=.5;x.beginPath();x.moveTo(l,yy);x.lineTo(r,yy);x.stroke();x.strokeStyle='rgba(255,240,205,.3)';x.beginPath();x.moveTo(l,yy+.5);x.lineTo(r,yy+.5);x.stroke()}}
  floorShade(x,X,Y,w,h);grain(x,X,Y,w,h,.6);x.restore()}
/* Tiles. o: col, col2 (checker), size 15, flat:true = on a wall, gloss .5 */
function tiles(x,X,Y,w,h,o={}){const c=o.col||'#EDEFE8',c2=o.col2||c,R=rndOf(o,X,Y,w,h),s=o.size||(o.flat?8:16),G=lt(mix(c,c2,.5),.55);
  x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=o.grout||G;x.fillRect(X,Y,w,h);
  const jit=k=>R()<.5?dk(k,R()*.035):lt(k,R()*.12);
  if(o.flat){const nx=Math.max(1,Math.round(w/s)),ny=Math.max(1,Math.round(h/s)),tw=w/nx,th=h/ny;
    for(let r=0;r<ny;r++)for(let q=0;q<nx;q++){const px=X+q*tw+.25,py=Y+r*th+.25,k=jit((q+r)%2?c2:c),W=tw-.5,H=th-.5;
      rr(x,px,py,W,H,.6,lin(x,px,py,px+W*.4,py+H,[0,lt(k,.16)],[.4,k],[1,dk(k,.05)]));x.fillStyle='rgba(255,255,255,.42)';x.fillRect(px+.8,py+.4,W-2,.4);x.fillStyle=alpha(dk(k,.6),.13);x.fillRect(px+.4,py+H-.3,W-.5,.4);
      if(R()<.05){x.fillStyle='rgba(255,255,255,.26)';x.beginPath();x.moveTo(px+W*.55,py+.8);x.lineTo(px+W*.8,py+.8);x.lineTo(px+W*.45,py+H-.8);x.lineTo(px+W*.2,py+H-.8);x.fill()}}
    x.fillStyle=lin(x,0,Y,0,Y+h,[0,'rgba(58,18,56,.2)'],[.18,'rgba(58,18,56,0)'],[.8,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.08)']);x.fillRect(X,Y,w,h);grain(x,X,Y,w,h,.35);x.restore();return}
  const n=Math.max(2,Math.round(w/s)),vx=X+w/2,vp=o.vp||168,t=vp/(vp+h),wd=w/n,m=Math.max(2,Math.round(h/(s*.62))),ex=Math.ceil(n*(1/t-1)/2)+1;
  const g=1.1,fy=i=>(Math.pow(g,i)-1)/(Math.pow(g,m)-1),px=(i,f)=>{const a=X+i*wd,b=vx+(a-vx)*t;return b+(a-b)*f};
  for(let r=0;r<m;r++){const f0=fy(r),f1=fy(r+1),y0=Y+h*f0+.3,y1=Y+h*f1-.3;
    for(let q=-ex;q<n+ex;q++){const k=jit((q+r)&1?c2:c),a=px(q,f0)+.35,b=px(q+1,f0)-.35,d=px(q+1,f1)-.35,e=px(q,f1)+.35;if(b<X-2&&d<X-2||a>X+w+2&&e>X+w+2)continue;
      x.beginPath();x.moveTo(a,y0);x.lineTo(b,y0);x.lineTo(d,y1);x.lineTo(e,y1);x.closePath();x.fillStyle=lin(x,0,y0,0,y1,[0,dk(k,.05)],[1,lt(k,.2)]);x.fill();
      x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=.5;x.beginPath();x.moveTo(a+.5,y0+.4);x.lineTo(b-.5,y0+.4);x.stroke();x.strokeStyle=alpha(dk(k,.55),.22);x.beginPath();x.moveTo(e+.3,y1);x.lineTo(d-.2,y1);x.lineTo(b,y0+.5);x.stroke();
      if(R()<.1*(o.gloss==null?1:o.gloss*2)){x.fillStyle='rgba(255,255,255,.3)';const u=(b-a)*.25;x.beginPath();x.moveTo(a+u,y0+1);x.lineTo(a+u*2,y0+1);x.lineTo(e+u*1.6,y1-1);x.lineTo(e+u*.6,y1-1);x.closePath();x.fill()}}}
  floorShade(x,X,Y,w,h);grain(x,X,Y,w,h,.45);x.restore()}
/* Carpet. o.kind: 'floor' wall to wall (default) | 'rug' rectangle with a fringe | 'oval' |
   'runner' long strip with a border. o.col2 border and pattern colour */
function carpet(x,X,Y,w,h,o={}){const c=o.col||'#C9577C',c2=o.col2||lt(c,.7),kind=o.kind||'floor',R=rndOf(o,X,Y,w,h),cx=X+w/2,cy=Y+h/2,tau=[];
  const oval=kind==='oval',shp=k=>oval?`M${cx-w/2*k} ${cy}a${w/2*k} ${h/2*k} 0 1 0 ${w*k} 0a${w/2*k} ${h/2*k} 0 1 0 ${-w*k} 0z`:rd(X+w/2*(1-k),Y+(w/2*(1-k)),w*k,h-w*(1-k),kind==='floor'?0:1.4);
  if(kind==='rug'||oval)contact(x,cx,cy+1.5,w*.53,oval?h*.55:h*.62,.32);
  if(oval)for(let i=0,n=Math.round((w+h)*.75);i<n;i++){const t=i/n*TAU;tau.push([cx+Math.cos(t)*w/2,cy+Math.sin(t)*h/2,Math.cos(t)*2.4,Math.sin(t)*2])}
  if(kind==='rug')for(let q=0;q<h;q+=1.7)tau.push([X,Y+q,-2.8,R()*.8-.2],[X+w,Y+q,2.8,R()*.8-.2]);
  x.lineCap='round';x.strokeStyle=dk(c2,.12);x.lineWidth=.75;x.beginPath();for(const[a,b,p,q]of tau){x.moveTo(a,b);x.lineTo(a+p,b+q)}x.stroke();
  const f=path(x,shp(1),lin(x,0,Y,0,Y+h,[0,dk(c,kind==='floor'?.14:.1)],[.4,c],[1,lt(c,.13)]));x.save();x.clip(f);
  if(oval)for(const[k,z]of[[.88,c2],[.79,lt(c,.18)],[.5,c2],[.42,lt(c,.1)]])path(x,shp(k),z);
  else if(kind==='runner'){for(const s of[0,1]){x.fillStyle=c2;x.fillRect(s?X+w-4.2:X+2.8,Y,1.4,h);x.fillStyle=alpha(c2,.55);x.fillRect(s?X+w-6.2:X+5.6,Y,.6,h)}
    x.fillStyle=alpha(c2,.26);x.beginPath();for(let q=8;q<h;q+=16)motifs.damask(x,cx,Y+q);x.fill()}
  else if(kind==='rug'){path(x,rd(X+3,Y+2.4,w-6,h-4.8,1),null,c2,1.6);path(x,rd(X+6,Y+4.8,w-12,h-9.6,1),null,alpha(c2,.6),.6);
    path(x,`M${cx} ${Y+7}L${X+w*.8} ${cy}L${cx} ${Y+h-7}L${X+w*.2} ${cy}z`,alpha(c2,.32),alpha(c2,.7),.6);path(x,`M${cx} ${Y+h*.32}L${X+w*.62} ${cy}L${cx} ${Y+h*.68}L${X+w*.38} ${cy}z`,alpha(dk(c,.3),.35),alpha(c2,.7),.5);
    x.fillStyle=alpha(c2,.6);x.beginPath();for(const s of[.13,.87])for(const v of[.24,.76])motifs.star(x,X+w*s,Y+h*v);x.fill()}
  /* the pile: short upright strokes, light ones and dark ones */
  const n=Math.min(9000,w*h/2.4|0);for(const l of[0,1]){x.strokeStyle=l?alpha(lt(c,.8),kind==='floor'?.2:.24):alpha(dk(c,.5),kind==='floor'?.1:.17);x.lineWidth=.42;x.beginPath();
    for(let i=0;i<n/2;i++){const a=X+R()*w,b=Y+R()*h;x.moveTo(a,b);x.lineTo(a+R()*.7-.35,b-.95)}x.stroke()}
  if(kind==='floor')for(let i=0;i<w/18;i++){const a=X+R()*w,b=Y+(.25+R()*.7)*h,q=9+R()*14;x.save();x.translate(a,b);x.scale(1,.28);x.fillStyle=rad(x,0,0,q,[0,R()<.5?alpha(dk(c,.5),.09):'rgba(255,248,230,.2)'],[1,'rgba(255,248,230,0)']);x.fillRect(-q,-q,2*q,2*q);x.restore()}
  if(kind==='floor')floorShade(x,X,Y,w,h);else{x.save();x.translate(0,.9);path(x,shp(1),null,'rgba(255,245,220,.5)',1.1);x.restore();x.save();x.translate(0,-1);path(x,shp(1),null,alpha(dk(c,.6),.3),1.8);x.restore()}
  grain(x,X,Y,w,h,.6);x.restore();if(kind!=='floor')path(x,shp(1),null,dk(c,.38),.6)}

/* ================= cloth ================= */
/* A hanging or lying piece: blanket, towel, tablecloth, flag. o: pattern 'check'|'stripe'|'dot'|
   'patch'|'none', col2, stitch, turn = width of the turned-down upper edge (turnCol),
   hem 'flat'|'wave'|'lace', folds n, flare = how much wider the lower edge is */
function cloth(x,X,Y,w,h,o={}){const c=o.col||(o.pattern==='patch'?'#C98A96':'#5C9BD8'),c2=o.col2||'#fffaf0',R=rndOf(o,X,Y,w,h),fl=o.flare==null?1:o.flare,n=o.folds==null?Math.max(2,Math.round(w/14)):o.folds,m=Math.max(2,Math.round(w/8));
  let hem='';const l=X-fl,W=w+2*fl,B=Y+h;
  if(o.hem==='wave'||o.hem==='lace'){for(let i=0;i<m;i++)hem+=`q${-W/m/2} ${o.hem==='lace'?3:2.4} ${-W/m} 0`}else hem=`Q${X+w/2} ${B+Math.min(3,h*.08)} ${l} ${B}`;
  const d=`M${X} ${Y+1}Q${X+w/2} ${Y-Math.min(2.4,h*.07)} ${X+w} ${Y+1}Q${X+w+fl*.4} ${Y+h*.5} ${X+w+fl} ${B}${hem}Q${X-fl*.4} ${Y+h*.5} ${X} ${Y+1}z`;
  if(o.shadow)soft(x,`M${X+2} ${B+1.6}H${X+w-2}`,'#3a1238',3,.35);
  const p=path(x,d,lin(x,X,Y,X+w*.6,Y+h,[0,lt(c,.35)],[.45,c],[1,dk(c,.26)]));
  inside(x,p,()=>{const s=o.step||7,pt=o.pattern||'none';
    if(pt==='check')for(let a=0;a<W;a+=s*2){x.fillStyle=alpha(c2,.2);x.fillRect(l+a,Y-3,s,h+9)}
    if(pt==='check')for(let b=0;b<h+6;b+=s*2){x.fillStyle=alpha(c2,.2);x.fillRect(l,Y+b,W,s)}
    if(pt==='stripe')for(let a=0;a<W;a+=s*1.6){x.fillStyle=alpha(c2,.6);x.beginPath();x.moveTo(l+a+fl,Y-3);x.lineTo(l+a+s*.6+fl,Y-3);x.lineTo(l+a+s*.6,B+5);x.lineTo(l+a,B+5);x.fill()}
    if(pt==='dot'){x.fillStyle=alpha(c2,.85);x.beginPath();for(let r=0;r*s<h+6;r++)for(let a=0;a<W;a+=s)motifs.dot(x,l+a+(r%2)*s/2+1,Y+r*s*.8+2);x.fill()}
    if(pt==='patch'){const cs=o.cols||['#E98AA2','#F2C14E','#7FB77A','#5C9BD8','#F07F5A','#F7E3C8','#9A7BC4'],z=o.step||8;
      for(let r=0;r*z<h+6;r++)for(let q=0;q*z<W;q++){const k=cs[R()*cs.length|0],a=l+q*z,b=Y+r*z-1;x.fillStyle=lin(x,a,b,a+z,b+z,[0,lt(k,.3)],[1,dk(k,.08)]);x.fillRect(a,b,z,z);
        x.fillStyle='rgba(255,250,235,.55)';x.beginPath();const u=R()*4|0;if(u<3)motifs[['dot','flower','star'][u]](x,a+z/2,b+z/2);x.fill();
        if(!q&&!r)continue;stitch(x,`M${a+.7} ${b+.7}h${z-1.4}v${z-1.4}h${-z+1.4}z`,'rgba(255,250,235,.75)',.45)}}
    /* weave: a fine cross-hatch, only felt */
    x.strokeStyle='rgba(255,250,235,.10)';x.lineWidth=.35;x.beginPath();for(let b=0;b<h+5;b+=1.3){x.moveTo(l,Y+b);x.lineTo(l+W,Y+b)}x.stroke();x.strokeStyle='rgba(58,18,56,.06)';x.beginPath();for(let a=0;a<W;a+=1.3){x.moveTo(l+a,Y);x.lineTo(l+a,B+4)}x.stroke();
    const top=Y+(o.turn||0);folds(x,Array.from({length:n},(_,i)=>{const a=l+W*(i+.55+R()*.35-.15)/n,e=(a-X-w/2)/w*fl*2;return[a-e*.6+R()*3-1.5,top+(B-top)*R()*.3,a+e,B+2,2.6+R()*1.8,R()*3-1.5]}),c,.5);
    if(o.stitch!==0&&pt!=='patch')stitch(x,`M${l} ${B-2.2}Q${X+w/2} ${B+.3} ${l+W} ${B-2.2}`,alpha(c2,.7));
    if(o.turn){const t=o.turn,k=o.turnCol||'#ffffff';soft(x,`M${X} ${Y+t+1}Q${X+w/2} ${Y+t-1.6} ${X+w} ${Y+t+1}`,'#3a1238',2,.4);path(x,`M${X-2} ${Y-3}H${X+w+2}V${Y+t}Q${X+w/2} ${Y+t-2.4} ${X-2} ${Y+t}z`,lin(x,0,Y,0,Y+t,[0,k],[1,dk(k,.14)]),dk(c,.4),.6)}
    x.save();x.translate(.2,1);path(x,p,null,'rgba(255,250,232,.5)',1.1);x.restore();
    grain(x,l,Y-3,W,h+9,.45)});
  if(o.hem==='lace')for(let i=0;i<m;i++){el(x,l+W/m*(i+.5),B+.2,.55,.55,alpha(dk(c,.5),.5))}
  const s=lineOf(o,c,.5);if(s)path(x,p,null,s,lwOf(o));return p}
/* Curtains round a window hole X,Y,w,h. o: side 0 both | -1 left | 1 right, tie colour (0 = hang
   straight), rod colour (0 = none), pattern 'dot'|'stripe', wide = share of the window covered */
function curtain(x,X,Y,w,h,o={}){const c=o.col||'#EC819C',top=Y-5,B=Y+h+(o.drop==null?10:o.drop),k=o.wide||.32;
  for(const s of o.side?[o.side]:[-1,1]){const e=s<0?X-7:X+w+7,W=7+w*k,i=e-s*W,tie=o.tie!==0,ty=Y+h*.62;
    const d=tie?`M${e} ${top}H${i}C${i} ${Y+h*.3} ${e-s*W*.62} ${Y+h*.5} ${e-s*W*.38} ${ty}Q${e-s*W*.6} ${Y+h*.86} ${e-s*W*.52} ${B}Q${e-s*W*.26} ${B+1.6} ${e+s*.6} ${B}Q${e+s*2} ${Y+h*.5} ${e} ${top}z`
      :`M${e} ${top}H${i}Q${i+s*1.5} ${Y+h*.5} ${i-s*.6} ${B}q${s*W*.17} 1.8 ${s*W*.34} 0t${s*W*.34} 0t${s*W*.34} 0Q${e+s*1.4} ${Y+h*.5} ${e} ${top}z`;
    x.save();x.translate(1.4,1.8);path(x,d,'rgba(58,18,56,.16)');x.restore();
    const p=path(x,d,lin(x,e,0,i,0,[0,dk(c,.2)],[.3,lt(c,.16)],[.5,c],[.72,lt(c,.28)],[1,dk(c,.12)]));
    inside(x,p,()=>{if(o.pattern){x.fillStyle=o.col2||'rgba(255,250,240,.8)';x.beginPath();for(let r=0;r*6<h+16;r++)for(let q=0;q<W+4;q+=6)o.pattern==='stripe'?x.rect(Math.min(e,i)+q,top,1.6,h+20):motifs.dot(x,Math.min(e,i)+q+(r%2)*3,top+r*6+3);x.fill()}
      for(let q=1;q<5;q++){const a=e-s*W*q/5,m1=tie?e-s*W*.38*q/5:a,z=tie?e-s*W*.5*q/5:a,f=t=>!tie?`M${a+t} ${top}Q${a+t+s} ${Y+h*.5} ${a+t-s*.4} ${B+2}`:`M${a+t} ${top}C${a+t} ${Y+h*.3} ${m1+t} ${Y+h*.45} ${m1+t*.5} ${ty}Q${z+t} ${Y+h*.85} ${z+t} ${B+2}`;soft(x,f(0),dk(c,.45),1.9,.42);soft(x,f(1.5),lt(c,.8),1.1,.5)}
      soft(x,`M${e} ${top+2.4}H${i}`,'#3a1238',2.6,.3);x.fillStyle=lin(x,0,B-9,0,B+2,[0,alpha(dk(c,.5),0)],[1,alpha(dk(c,.5),.3)]);x.fillRect(Math.min(e,i)-2,B-9,W+4,12);grain(x,Math.min(e,i)-3,top,W+6,B-top+3,.45)});
    const ln=lineOf(o,c,.42);if(ln)path(x,p,null,ln,lwOf(o,.7));
    if(tie){const t=o.tie||'#F2C14E',a=e-s*W*.42,b=e+s*1.2;rr(x,Math.min(a,b),ty-1.3,Math.abs(a-b),2.6,1.2,lin(x,0,ty-1.3,0,ty+1.3,[0,lt(t,.5)],[1,dk(t,.2)]),dk(t,.45),.45)}}
  if(o.rod!==0){const m=o.rod||'#C98350',a=X-11,W=w+22;soft(x,`M${a+2} ${top-.2}H${a+W-2}`,'#3a1238',2,.2);rr(x,a,Y-7.6,W,2.6,1.3,lin(x,0,Y-7.6,0,Y-5,[0,lt(m,.55)],[.5,m],[1,dk(m,.25)]),dk(m,.5),.5);
    for(const q of[a,a+W])el(x,q,Y-6.3,2.1,2.1,rad(x,q-.7,Y-7.1,3,[0,lt(m,.65)],[.6,m],[1,dk(m,.3)]),dk(m,.5),.5)}}
/* knitted: rows of little v's. o: d (path to fill, else the rectangle), size 2.4, stripe colour */
function knit(x,X,Y,w,h,o={}){const c=o.col||'#2F9E5B',s=o.size||2.4,d=o.d||rd(X,Y,w,h,o.r==null?2:o.r),p=path(x,d,lin(x,X,Y,X+w*.3,Y+h,[0,lt(c,.26)],[.4,c],[1,dk(c,.26)]));
  inside(x,p,()=>{const v=s*.8,half=s/2;let r=0;
    if(o.stripe)for(let b=o.size?s*2:5;b<h;b+=v*6){x.fillStyle=alpha(o.stripe,.85);x.fillRect(X,Y+b,w,v*2)}
    for(const pass of[0,1]){x.strokeStyle=pass?alpha(lt(c,.7),.62):alpha(dk(c,.55),.5);x.lineWidth=pass?s*.25:s*.3;x.lineCap='round';x.beginPath();const oy=pass?0:s*.24;
      for(r=-1;r*v<h+v;r++)for(let q=-1;q*s<w+s;q++){const a=X+q*s+half,b=Y+r*v+oy;x.moveTo(a-half*.66,b-v*.5);x.lineTo(a-half*.16,b+v*.42);x.moveTo(a+half*.66,b-v*.5);x.lineTo(a+half*.16,b+v*.42)}x.stroke()}
    x.save();x.translate(-.6,-1.4);path(x,p,null,alpha(dk(c,.6),.24),4);x.restore();x.save();x.translate(.3,1);path(x,p,null,'rgba(255,250,230,.45)',1.2);x.restore();grain(x,X,Y,w,h,.45)});
  const l=lineOf(o,c,.5);if(l)path(x,p,null,l,lwOf(o));return p}

/* ================= windows ================= */
/* Frame round the hole X,Y,w,h. The hole itself is cut out of the picture so that the sky drawn
   underneath shows through (o.hole:false keeps what is there). o: kind 'rect'|'arch'|'round',
   bars 'cross'|'grid'|'one'|'none', sill, frost 0..1, col */
function windowFrame(x,X,Y,w,h,o={}){const c=o.col||'#FFF6E6',kind=o.kind||'rect',R=rndOf(o,X,Y,w,h),line=dk(c,.32),r=w/2;
  const shp=g=>kind==='round'?`M${X-g} ${Y+h/2}a${r+g} ${h/2+g} 0 1 0 ${w+2*g} 0a${r+g} ${h/2+g} 0 1 0 ${-w-2*g} 0z`
    :kind==='arch'?`M${X-g} ${Y+h+g}V${Y+r}a${r+g} ${r+g} 0 0 1 ${w+2*g} 0V${Y+h+g}z`:rd(X-g,Y-g,w+2*g,h+2*g,g?1.8:0);
  const hole=P2(shp(0));x.save();x.translate(.8,1.8);soft(x,shp(3),'#3a1238',2.4,.3);x.restore();
  if(kind==='round'){const m=o.col||'#D9A441';path(x,shp(3.6),lin(x,X-4,Y-4,X+w+4,Y+h+4,[0,lt(m,.65)],[.3,m],[.55,lt(m,.35)],[.75,m],[1,dk(m,.35)]),dk(m,.5),.7);path(x,shp(.8),null,alpha(dk(m,.6),.5),1.2);
    for(let i=0;i<8;i++){const t=i/8*TAU+.39,a=X+r+Math.cos(t)*(r+2.1),b=Y+h/2+Math.sin(t)*(h/2+2.1);el(x,a,b,.8,.8,rad(x,a-.3,b-.3,1.1,[0,'#fff6d8'],[1,dk(m,.4)]))}}
  else shape(x,shp(3.4),X-3.4,Y-3.4,w+6.8,h+6.8,{col:c,line,lw:.6,light:.3,dark:.12,under:.12});
  if(o.hole!==false){x.save();x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.fill(hole);x.restore()}
  inside(x,hole,()=>{x.fillStyle='rgba(235,248,255,.10)';x.fillRect(X,Y,w,h);
    for(const[a,b]of[[.08,.17],[.32,.06]])path(x,`M${X+w*a} ${Y+h}L${X+w*(a+.24)} ${Y}h${w*b}L${X+w*(a+b)} ${Y+h}z`,'rgba(255,255,255,.17)');
    if(o.frost){for(const[a,b]of[[X,Y+h],[X+w,Y+h],[X,Y],[X+w,Y]]){const q=Math.min(w,h)*(b>Y?.62:.36);x.fillStyle=rad(x,a,b,q,[0,`rgba(245,250,255,${.85*o.frost})`],[1,'rgba(245,250,255,0)']);x.fillRect(X,Y,w,h);
        for(let i=0;i<7;i++){const t=Math.atan2(Y+h/2-b,X+w/2-a)+R()*1.5-.75,l=q*(.5+R()*.5);path(x,`M${a} ${b}l${Math.cos(t)*l} ${Math.sin(t)*l}`,null,`rgba(255,255,255,${.55*o.frost})`,.4);for(const f of[.45,.7])for(const s of[-.7,.7])path(x,`M${a+Math.cos(t)*l*f} ${b+Math.sin(t)*l*f}l${Math.cos(t+s)*l*.2} ${Math.sin(t+s)*l*.2}`,null,`rgba(255,255,255,${.5*o.frost})`,.35)}}}
    /* reveal: the wall is thick, its upper edge shades the glass */
    x.fillStyle=lin(x,0,Y,0,Y+4,[0,'rgba(58,18,56,.28)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y,w,4)});
  const b=o.bars||(kind==='round'?'none':'cross'),bar=(a,q,W,H)=>rr(x,a,q,W,H,.3,W<H?lin(x,a,0,a+W,0,[0,lt(c,.3)],[1,dk(c,.16)]):lin(x,0,q,0,q+H,[0,lt(c,.3)],[1,dk(c,.16)]),line,.35);
  inside(x,hole,()=>{if(b!=='none')for(const f of b==='grid'?[1/3,2/3]:[.5])bar(X+w*f-.9,Y,1.8,h);if(b==='cross'||b==='grid')for(const f of b==='grid'?[.36,.68]:[.42])bar(X,Y+h*f,w,1.7)});
  path(x,hole,null,alpha(dk(c,.55),.5),.5);
  if(o.sill!==0&&kind!=='round'){soft(x,`M${X-4} ${Y+h+8}H${X+w+4}`,'#5a2a48',3,.25);shape(x,rd(X-6,Y+h+2.4,w+12,4.2,1),X-6,Y+h+2.4,w+12,4.2,{col:c,line,lw:.5,dark:.18})}}
/* 25% fill, one streak, a bright rim. o: r, d (own path), liquid colour, level 0..1, lid colour */
function glass(x,X,Y,w,h,o={}){const c=o.col||'#CDEBEF',L=o.lid?Math.min(4,h*.16):0,y=Y+L*.7,H=h-L*.7,d=o.d||rd(X,y,w,H,o.r==null?Math.min(w,H)*.18:o.r),p=P2(d);
  if(o.shadow)contact(x,X+w/2,Y+h,w*.62,Math.max(2,w*.16),.36);
  path(x,p,lin(x,X,0,X+w,0,[0,alpha(lt(c,.5),.5)],[.25,alpha(c,.2)],[.7,alpha(c,.18)],[1,alpha(dk(c,.2),.4)]));
  inside(x,p,()=>{if(o.liquid){const q=o.liquid,t=y+H*(1-(o.level==null?.75:o.level));x.fillStyle=lin(x,X,0,X+w,0,[0,alpha(lt(q,.35),.95)],[.4,alpha(q,.93)],[1,alpha(dk(q,.3),.95)]);x.fillRect(X,t,w,y+H-t);el(x,X+w/2,t,w/2,Math.min(1.6,w*.1),lt(q,.4));
      if(o.bits)for(let i=0,R=rndOf(o,X,Y,w,h);i<w*H/14;i++){const a=X+1+R()*(w-2),b=t+2+R()*(y+H-t-2);el(x,a,b,1.5,1.4,rad(x,a-.5,b-.5,2,[0,lt(o.bits,.5)],[1,dk(o.bits,.2)]))}}
    x.fillStyle=lin(x,0,y+H*.72,0,y+H,[0,alpha(dk(c,.6),0)],[1,alpha(dk(c,.6),.26)]);x.fillRect(X,y+H*.7,w,H*.3);
    const s=Math.min(w*.2,6);path(x,`M${X+w*.2} ${y+H*.92}L${X+w*.2+Math.min(H*.3,w*.42)} ${y+H*.06}h${s}L${X+w*.2+s} ${y+H*.92}z`,'rgba(255,255,255,.36)');
    grain(x,X,y,w,H,.2)});
  x.save();x.clip(p);x.translate(.7,.8);path(x,p,null,'rgba(255,255,255,.85)',1);x.restore();
  path(x,p,null,o.ink?INK:alpha(dk(c,.42),.75),lwOf(o,.6));
  if(L)metal(x,X-.6,Y,w+1.2,L,{col:o.lid,r:1,ink:o.ink})}

/* ================= metal ================= */
/* Bands across the light: dark, bright, dark, a hard highlight. o: d (own path), r, dir 'h'
   (highlight runs down, default) | 'v', copper:true, dull:true for enamel and plastic */
function metal(x,X,Y,w,h,o={}){const c=o.copper?'#D07C4C':o.col||'#B9C4CE',D=o.dull?.5:1,v=o.dir==='v',d=o.d||rd(X,Y,w,h,o.r==null?2:o.r),R=rndOf(o,X,Y,w,h);
  if(o.shadow)contact(x,X+w/2,Y+h,w*.6,Math.max(2,w*.14),.45);
  const lo=o.copper?'#8E4A2C':dk(c,.42),hi=o.copper?'#FFD9B0':'#FFFDF4';
  const p=path(x,d,lin(x,X,Y,v?X:X+w,v?Y+h:Y,[0,mix(c,lo,.7*D)],[.1,mix(c,hi,.18*D)],[.17,mix(c,hi,.5*D)],[.19,mix(c,hi,.95*D)],[.27,mix(c,hi,.95*D)],[.3,mix(c,hi,.4*D)],[.5,c],[.8,mix(c,lo,.75*D)],[.9,mix(c,lo,.95*D)],[.96,mix(c,hi,.3*D)],[1,mix(c,lo,.4*D)]));
  inside(x,p,()=>{x.lineWidth=.3;for(let i=0,n=(v?h:w)*1.1;i<n;i++){x.strokeStyle=R()<.5?'rgba(255,255,255,.08)':'rgba(58,18,56,.045)';x.beginPath();const q=R();if(v){x.moveTo(X,Y+q*h);x.lineTo(X+w,Y+q*h)}else{x.moveTo(X+q*w,Y);x.lineTo(X+q*w,Y+h)}x.stroke()}
    if(!v){x.fillStyle=lin(x,0,Y,0,Y+h,[0,'rgba(255,250,235,.25)'],[.2,'rgba(255,250,235,0)'],[.7,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.25)']);x.fillRect(X,Y,w,h)}
    x.save();x.translate(.2,.9);path(x,p,null,'rgba(255,255,245,.75)',1);x.restore();grain(x,X,Y,w,h,.3)});
  const l=lineOf(o,c,.5);if(l)path(x,p,null,l,lwOf(o,.7));return p}

/* ================= shelves, books, pictures ================= */
const SPINES=['#C9577C','#2FA9AE','#E3A93B','#5B7FB8','#7FA36A','#A65B4A','#7B5AA6','#E8D9BE','#3F6B7A'];
/* books standing on the line Y+h. o: cols, full = share of the width used, lean:true */
function books(x,X,Y,w,h,o={}){const cs=o.cols||SPINES,R=rndOf(o,X,Y,w,h),end=X+w*(o.full||1),B=Y+h;let a=X;
  while(a<end-1.6){const bw=Math.min(end-a,1.9+R()*2.7),bh=h*(.68+R()*.3),c=mix(cs[R()*cs.length|0],'#c9a98a',.18),lean=o.lean!==false&&R()<.1&&a+bw+3<end;x.save();x.translate(a,B);if(lean){x.translate(bh*.17,0);x.rotate(-.17)}
    rr(x,0,-bh,bw,bh,[.7,.7,.2,.2],lin(x,0,0,bw,0,[0,dk(c,.12)],[.3,lt(c,.3)],[.6,c],[1,dk(c,.26)]),dk(c,.5),.4);x.fillStyle='rgba(255,235,190,.75)';
    if(bw>2.6){x.fillRect(.4,-bh*.84,bw-.8,.5);x.fillRect(.4,-bh*.78,bw-.8,.35);if(R()<.5)rr(x,bw*.22,-bh*.62,bw*.56,bh*.26,.3,'rgba(255,244,214,.6)')}x.fillRect(.4,-bh*.14,bw-.8,.45);
    x.fillStyle='rgba(255,250,232,.6)';x.fillRect(.4,-bh+.25,bw-.8,.45);x.restore();a+=bw+(lean?bh*.18:.15)}}
/* an open case. o: rows, fill false | true (books and small things), back colour */
function shelf(x,X,Y,w,h,o={}){const c=o.col||'#C98350',R=rndOf(o,X,Y,w,h),n=o.rows||Math.max(1,Math.round(h/20)),t=2.4,bk=o.back||dk(c,.34);
  if(o.shadow)contact(x,X+w/2,Y+h+.5,w*.6,Math.max(3,w*.11),.5);
  shape(x,rd(X,Y,w,h,1.6),X,Y,w,h,{col:c,ink:o.ink,line:o.line,lw:o.lw,tex:g=>fibres(g,X,Y,w,h,R,'v',.1)});
  const s=(h-t)/n;for(let i=0;i<n;i++){const a=X+t,b=Y+t+i*s,W=w-2*t,H=s-t;
    x.fillStyle=lin(x,0,b,0,b+H,[0,dk(bk,.42)],[.4,dk(bk,.1)],[1,bk]);x.fillRect(a,b,W,H);inside(x,rd(a,b,W,H),()=>fibres(x,a,b,W,H,R,'v',.12));
    if(o.fill!==false){let q=a+.8;const z=a+W-.8;while(q<z-4){const u=R(),room=z-q;
        if(u<.62||room<9){const bw=Math.min(room,8+R()*14);contact(x,q+bw/2,b+H,bw*.55,1.6,.4);books(x,q,b+H*.12,bw,H*.88,{rnd:R});q+=bw+1}
        else if(u<.78){const r=Math.min(3.6,H*.3),k=SPINES[R()*SPINES.length|0];contact(x,q+r,b+H,r*1.3,1.4,.4);shape(x,`M${q+r*.6} ${b+H-r*2.6}h${r*.8}q-.2 ${r*.7} ${r*.6} ${r*1.2}q.6 ${r*1.1} ${-r*.7} ${r*1.4}h${-r*.6}q${-r*1.3} ${-r*.3} ${-r*.7} ${-r*1.4}q${r*.8} ${-r*.5} ${r*.6} ${-r*1.2}z`,q,b+H-r*2.6,r*2,r*2.6,{col:k,side:true,lw:.5,rim:.3});q+=r*2+1.6}
        else if(u<.9){for(let j=0;j<3;j++){const bw=8-j*.8,k=mix(SPINES[R()*SPINES.length|0],'#c9a98a',.18);rr(x,q+j*.3,b+H-(j+1)*2.1,bw,2,.4,lin(x,0,b+H-(j+1)*2.1,0,b+H-j*2.1,[0,lt(k,.3)],[1,dk(k,.16)]),dk(k,.5),.4)}q+=9.5}
        else{const m=Math.min(H*.7,9);frame(x,q+.5,b+H-m,m*.8,m,{col:'#F2C777',rnd:R,shadow:0,lw:.4});q+=m*.8+2}}}
    x.fillStyle=lin(x,0,b,0,b+4.5,[0,'rgba(58,18,56,.5)'],[1,'rgba(58,18,56,0)']);x.fillRect(a,b,W,4.5);x.fillStyle=lin(x,a,0,a+3,0,[0,'rgba(58,18,56,.4)'],[1,'rgba(58,18,56,0)']);x.fillRect(a,b,3,H);
    x.strokeStyle=alpha(dk(c,.6),.6);x.lineWidth=.5;x.strokeRect(a,b,W,H);x.fillStyle=lt(c,.42);x.fillRect(a,b+H,W,.7)}}
const pics={
  hills(x,X,Y,w,h,R){x.fillStyle=lin(x,0,Y,0,Y+h,[0,'#A9D5E2'],[1,'#FCEBCB']);x.fillRect(X,Y,w,h);el(x,X+w*.72,Y+h*.3,h*.1,h*.1,'#F7C45E');for(const[t,c]of[[.55,'#A8C9A0'],[.72,'#7FB07E'],[.88,'#5B9268']])path(x,`M${X} ${Y+h}V${Y+h*t}Q${X+w*(.2+R()*.2)} ${Y+h*(t-.2)} ${X+w*.55} ${Y+h*t}T${X+w} ${Y+h*(t-.04)}V${Y+h}z`,c)},
  sea(x,X,Y,w,h){x.fillStyle=lin(x,0,Y,0,Y+h,[0,'#BFE3EA'],[.55,'#FBE6C8'],[.56,'#4FA9BC'],[1,'#2C7892']);x.fillRect(X,Y,w,h);path(x,`M${X+w*.32} ${Y+h*.62}h${w*.34}l${-w*.06} ${h*.1}h${-w*.22}z`,'#8E4A3A');path(x,`M${X+w*.5} ${Y+h*.58}V${Y+h*.16}q${w*.2} ${h*.2} ${w*.14} ${h*.42}z`,'#FFF9EC');path(x,`M${X+w*.47} ${Y+h*.58}V${Y+h*.26}q${-w*.12} ${h*.16} ${-w*.1} ${h*.32}z`,'#F0705C');for(let i=0;i<4;i++)path(x,`M${X+w*(.1+i*.2)} ${Y+h*(.8+i%2*.09)}h${w*.12}`,null,'rgba(255,255,255,.6)',.5)},
  flower(x,X,Y,w,h){x.fillStyle=lin(x,0,Y,0,Y+h,[0,'#F6E6CF'],[1,'#EACBB0']);x.fillRect(X,Y,w,h);const cx=X+w/2,b=Y+h*.88;path(x,`M${cx} ${b}V${Y+h*.4}`,null,'#5AA85C',.9);leaf(x,cx,Y+h*.72,w*.26,w*.12,{rot:-.5});leaf(x,cx,Y+h*.78,w*.26,w*.12,{rot:-2.7});for(let k=0;k<7;k++){const a=k/7*TAU;el(x,cx+Math.cos(a)*w*.13,Y+h*.36+Math.sin(a)*w*.13,w*.095,w*.095,k%2?'#E98AA2':'#D9657F')}el(x,cx,Y+h*.36,w*.08,w*.08,'#F2C14E')},
  portrait(x,X,Y,w,h){x.fillStyle=lin(x,0,Y,0,Y+h,[0,'#6E5B86'],[1,'#3F6B7A']);x.fillRect(X,Y,w,h);const cx=X+w/2,cy=Y+h*.44,r=Math.min(w,h)*.2;path(x,`M${cx-r*1.9} ${Y+h}q0 ${-r*1.9} ${r*1.9} ${-r*1.9}t${r*1.9} ${r*1.9}z`,'#D8344F');el(x,cx,cy-r*.2,r*1.4,r*1.45,'#F2C75C');el(x,cx,cy,r,r*1.05,'#FFDCC0');path(x,`M${cx-r*1.1} ${cy-r*.1}q${r*.2} ${-r*1.2} ${r*1.4} ${-r*.9}q${r*.9} ${r*.1} ${r*.8} ${r}q${-r*.6} ${-r*.7} ${-r*1.1} ${-r*.6}t${-r*1.1} ${r*.5}z`,'#F2C75C');for(const q of[-.38,.38])el(x,cx+q*r,cy+r*.1,r*.1,r*.16,INK);path(x,`M${cx-r*.25} ${cy+r*.5}q${r*.25} ${r*.22} ${r*.5} 0`,null,'#C9376B',r*.14)}};
/* a picture on the wall. o: pic 'hills'|'sea'|'flower'|'portrait'|function(x,X,Y,w,h), mount, oval, tilt */
function frame(x,X,Y,w,h,o={}){const c=o.col||'#E0A94F',b=Math.max(1.2,Math.min(w,h)*.1),m=o.mount===0?0:b*.8,R=rndOf(o,X,Y,w,h),pic=typeof o.pic==='function'?o.pic:pics[o.pic||'hills'],ov=(g)=>o.oval?`M${X+g} ${Y+h/2}a${w/2-g} ${h/2-g} 0 1 0 ${w-2*g} 0a${w/2-g} ${h/2-g} 0 1 0 ${2*g-w} 0z`:rd(X+g,Y+g,w-2*g,h-2*g,g?.3:1.2);
  x.save();if(o.tilt){x.translate(X+w/2,Y);x.rotate(o.tilt);x.translate(-X-w/2,-Y)}
  if(o.shadow!==0){x.save();x.translate(1.2,2.2);soft(x,ov(1),'#3a1238',2.6,.36);x.restore()}
  shape(x,ov(0),X,Y,w,h,{col:c,lw:o.lw||.6,line:o.line,ink:o.ink,light:.45,tex:g=>fibres(g,X,Y,w,h,R,'h',.08)});
  if(m){path(x,ov(b),'#FFF8EA',alpha(dk(c,.6),.6),.5)}
  inside(x,ov(b+m),()=>{pic(x,X+b+m,Y+b+m,w-2*(b+m),h-2*(b+m),R);grain(x,X,Y,w,h,.6)});path(x,ov(b+m),null,'rgba(90,40,50,.45)',.4);
  inside(x,ov(b),()=>{path(x,`M${X+w*.1} ${Y+h}L${X+w*.52} ${Y}h${w*.16}L${X+w*.26} ${Y+h}z`,'rgba(255,255,255,.13)');x.fillStyle=lin(x,0,Y+b,0,Y+b+2,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y+b,w,2)});x.restore()}

/* ================= plants ================= */
/* grows from X,Y; w = length, h = greatest width; o: rot, col, back:true for the darker ones behind */
function leaf(x,X,Y,w,h,o={}){const c=o.back?dk(o.col||'#5AA85C',.3):o.col||'#5AA85C';x.save();x.translate(X,Y);if(o.rot)x.rotate(o.rot);
  path(x,`M0 0Q${w*.42} ${-h*.98} ${w} 0Q${w*.42} ${h*.9} 0 0z`,lin(x,0,-h*.5,0,h*.5,[0,lt(c,.38)],[.5,c],[1,dk(c,.34)]),lineOf(o,c,.42),lwOf(o,.5));
  if(w>7&&!o.back)path(x,`M${w*.08} 0Q${w*.5} ${-h*.14} ${w*.9} 0`,null,'rgba(236,255,205,.55)',.5);x.restore()}
function pot(x,cx,B,w,h,c){shape(x,`M${cx-w*.44} ${B-h}h${w*.88}l${-w*.12} ${h-1}q${-w*.32} 1.8 ${-w*.64} 0z`,cx-w*.44,B-h,w*.88,h,{col:c,side:true,lw:.7});soft(x,`M${cx-w*.38} ${B-h*.76}h${w*.76}`,'#3a1238',1.6,.3);shape(x,rd(cx-w/2,B-h-1,w,h*.3,1.2),cx-w/2,B-h-1,w,h*.3,{col:lt(c,.1),side:true,lw:.7})}
/* A plant in a pot filling the box. o.kind 'sword'|'fern'|'ficus'|'geranium'|'palm'|'cactus'|
   'ivy' (hangs down from a pot at the top), pot colour (0 = none), col, col2 = flowers */
function plant(x,X,Y,w,h,o={}){const k=o.kind||'sword',c=o.col||(k==='cactus'?'#5E9E6A':'#5AA85C'),R=rndOf(o,X,Y,w,h),cx=X+w/2,B=Y+h,pw=Math.min(w*.62,h*.42),ph=o.pot===0?0:k==='ivy'?Math.min(h*.2,9):Math.min(h*.34,pw*.95),top=B-ph,pc=o.pot||'#DC7F52',G=h-ph,ink=o.ink;
  if(o.shadow!==false&&k!=='ivy')contact(x,cx,B+.3,pw*.85,Math.max(2.4,pw*.2),.48);
  const jag=n=>c&&mix(dk(c,R()*.14),lt(c,.2),R()*n);
  if(k==='ivy'){const n=Math.max(4,Math.round(w/5));for(let i=0;i<n;i++){const a=X+w*(.12+.76*i/(n-1)),l=(h-ph)*(.45+R()*.55);let px=cx+(a-cx)*.5,py=Y+ph*.7;for(let q=0;q<l;q+=3.4){const nx=px+(a-px)*.35+Math.sin(q*.5+i)*1.1,ny=py+3.4;path(x,`M${px} ${py}L${nx} ${ny}`,null,dk(c,.35),.6);leaf(x,nx,ny,4.4+R()*1.6,4.2,{rot:(q/3.4|0)%2?.5:2.6,col:jag(.8)});px=nx;py=ny}}
    if(ph)pot(x,cx,Y+ph+1,pw*.9,ph,pc);for(let i=0;i<9;i++)leaf(x,cx+(R()-.5)*pw*.7,Y+1.5,5,4.4,{rot:R()*3.4-.1,col:jag(.8)});return}
  if(k==='cactus'){const W=pw*.62,t=Y+G*.04,rib=(X0,Y0,w0,h0)=>{shape(x,rd(X0,Y0,w0,h0,w0/2),X0,Y0,w0,h0,{col:c,side:true,ink,tex:g=>{for(let i=1;i<5;i++)soft(g,`M${X0+w0*i/5} ${Y0}v${h0}`,dk(c,.5),.8,.42)}});x.strokeStyle='rgba(255,250,225,.9)';x.lineWidth=.4;x.beginPath();const z=Math.min(.55,w0*.055);for(let q=2,j=0;q<h0-2;q+=1.9,j++)for(let i=1+j%2;i<5;i+=2){const a=X0+w0*i/5;x.moveTo(a-z,Y0+q-z);x.lineTo(a,Y0+q);x.lineTo(a+z,Y0+q-z)}x.stroke()};
    const ab=W*.6,ay=Y+G*.42;rib(cx-W*.5-ab*1.1,ay-W*.55,ab,W*1.05);rib(cx-W*.5-ab*.9,ay+W*.1,W*.7,ab*.85);rib(cx-W/2,t,W,G+2-G*.04);for(let q=0;q<6;q++){const a=q/6*TAU;el(x,cx+Math.cos(a)*1.7,t+Math.sin(a)*1.2,1.5,1.2,o.col2||'#F58FB4',dk(o.col2||'#F58FB4',.3),.3)}el(x,cx,t,1,.8,'#FFE19A')}
  else if(k==='sword'||k==='palm'){const n=k==='palm'?11:9,L=[];for(let i=0;i<n;i++){const t=i/(n-1)*2-1,s=k==='palm'?1.45:1.1;L.push([-1.5708+t*s+(R()-.5)*.12,G*(1-.3*Math.abs(t))*(k==='palm'?1:.94+R()*.06),Math.abs(t)])}
    L.sort((a,b)=>b[2]-a[2]);
    if(k==='sword'){for(const[a,l,t]of L)if(t>.15)leaf(x,cx,top+1,l*.86,w*.17,{rot:a+.14,col:c,back:true});for(const[a,l]of L){const fit=Math.abs(Math.cos(a))>.01?Math.min(l,(w/2)/Math.abs(Math.cos(a))):l;leaf(x,cx,top+1,fit,w*.19,{rot:a,col:jag(.5),ink})}}
    else for(const[a,l]of L){const ex=cx+Math.cos(a)*Math.min(l,w*.52),ey=top+Math.sin(a)*l*.92+Math.abs(Math.cos(a))*G*.22,qx=cx+Math.cos(a)*l*.3,qy=top-l*.86;path(x,`M${cx} ${top+1}Q${qx} ${qy} ${ex} ${ey}`,null,dk(c,.3),.9);
      for(let i=2;i<10;i++){const t=i/10,u=1-t,px=u*u*cx+2*u*t*qx+t*t*ex,py=u*u*(top+1)+2*u*t*qy+t*t*ey,an=Math.atan2(2*u*(qy-top)+2*t*(ey-qy),2*u*(qx-cx)+2*t*(ex-qx)),z=(1-Math.abs(t-.55))*w*.19;for(const s of[-1,1])leaf(x,px,py,z,z*.3,{rot:an+s*.75,col:jag(.7),line:dk(c,.4),lw:.35})}leaf(x,ex,ey,w*.1,w*.035,{rot:Math.atan2(ey-qy,ex-qx),col:jag(.7),line:dk(c,.4),lw:.35})}}
  else if(k==='fern'){const n=12;for(let i=0;i<n;i++){const back=i<5,m=back?5:7,u=(back?i:i-5)/(m-1)*2-1,s=u<0?-1:1,A=Math.abs(u),rch=w*.5*(.2+.76*A)*s*(back?.92:1),
        ex=cx+rch,ey=top-G*(back?.86:.7)*(1-A*A*.95)+(back?0:G*.1*A),qx=cx+rch*.42,qy=top-G*(back?1.12:1)*(1-A*.18),g=back?dk(c,.26):c;
      path(x,`M${cx} ${top+1}Q${qx} ${qy} ${ex} ${ey}`,null,dk(c,.36),.7);
      for(let q=2;q<=15;q++){const v=q/15,z1=1-v,px=z1*z1*cx+2*z1*v*qx+v*v*ex,py=z1*z1*(top+1)+2*z1*v*qy+v*v*ey,an=Math.atan2(2*z1*(qy-top)+2*v*(ey-qy),2*z1*(qx-cx)+2*v*(ex-qx)),z=w*.125*Math.sin(Math.PI*Math.pow(v,.75)*.94+.08)+.9;
        for(const e of[-1,1])leaf(x,px,py,z,z*.5,{rot:an+e*(1.15-.35*v),col:mix(dk(g,R()*.1),lt(g,.25),R()*.8*(e*s<0?1:.45)),line:dk(c,.4),lw:.28})}
      leaf(x,ex,ey,2.4,1.2,{rot:Math.atan2(ey-qy,ex-qx),col:g,line:dk(c,.4),lw:.28})}}
  else{const fl=k==='geranium',n=fl?26:34,H=fl?G*.62:G,cy=top-H*.5;for(const a of[-.35,0,.35])path(x,`M${cx} ${top+1}Q${cx+a*w*.3} ${top-H*.3} ${cx+a*w} ${top-H*.6}`,null,fl?dk(c,.25):'#7A5138',1.2);
    for(const back of[1,0])for(let i=0;i<n/(back?1.6:1);i++){const a=R()*TAU,r=Math.sqrt(R()),px=cx+Math.cos(a)*r*w*.4,py=cy+Math.sin(a)*r*H*.44,z=w*(fl?.17:.2)*(.8+R()*.4);
        if(fl){const k2=back?dk(c,.28):jag(.6);x.save();x.translate(px,py);x.rotate(R()-.5);path(x,`M0 ${z*.45}Q${-z*.75} ${z*.5} ${-z*.6} 0Q${-z*.65} ${-z*.5} ${-z*.2} ${-z*.42}Q0 ${-z*.7} ${z*.25} ${-z*.42}Q${z*.7} ${-z*.45} ${z*.6} 0Q${z*.75} ${z*.5} 0 ${z*.45}z`,rad(x,-z*.2,-z*.2,z,[0,lt(k2,.35)],[.6,k2],[1,dk(k2,.25)]),dk(c,.42),.4);path(x,`M0 ${z*.4}L${-z*.35} ${-z*.1}M0 ${z*.4}L0 ${-z*.35}M0 ${z*.4}L${z*.35} ${-z*.1}`,null,'rgba(236,255,205,.4)',.4);x.restore()}
        else leaf(x,px,py,z,z*.62,{rot:a*.6+R()*1.2-2.2,col:jag(.6),back:!!back})}
    if(fl){const f=o.col2||'#E4475D';for(const[a,b]of[[-.3,.16],[.02,.02],[.32,.12],[-.06,.3]]){const px=cx+a*w,py=Y+G*b+w*.12,r=w*.13;path(x,`M${px} ${py}Q${px-a*4} ${py+G*.2} ${cx+a*w*.4} ${cy}`,null,dk(c,.15),.7);for(let i=0;i<12;i++){const t=i*2.4,q=Math.sqrt(i/12)*r;motif5(x,px+Math.cos(t)*q,py+Math.sin(t)*q*.85,r*.36,mix(dk(f,R()*.2),lt(f,.4),R()*.6))}}}}
  if(ph)pot(x,cx,B,pw,ph,pc)}
const motif5=(x,X,Y,r,c)=>{for(let k=0;k<5;k++){const a=k*1.2566-1.57;el(x,X+Math.cos(a)*r*.55,Y+Math.sin(a)*r*.55,r*.52,r*.46,c)}el(x,X,Y,r*.24,r*.24,'#FFE9B0')};
/* a clipped or loose green mass standing on Y+h. o: square:true, flowers colour, step = leaf size */
function bush(x,X,Y,w,h,o={}){const c=o.col||'#6FA55C',R=rndOf(o,X,Y,w,h),s=o.step||4.6;
  if(o.shadow!==false)contact(x,X+w/2,Y+h,w*.58,Math.max(3,w*.09),.42);
  let d;if(o.square)d=rd(X,Y,w,h,3);else{const n=Math.max(3,Math.round(w/11));d=`M${X} ${Y+h}q${-w*.03} ${-h*.5} ${w*.06} ${-h*.62}`;for(let i=0;i<n;i++){const u=(w*.88)/n,t0=i/n,t1=(i+1)/n,y=t=>-Math.sin(t*Math.PI)*h*.3;d+=`q${u*.1} ${(y(t1)-y(t0))/2-h*.2-R()*2} ${u} ${y(t1)-y(t0)}`}d+=`Q${X+w*1.03} ${Y+h*.5} ${X+w} ${Y+h}z`}
  const p=path(x,d,lin(x,X,Y,X+w*.1,Y+h,[0,lt(c,.18)],[.45,c],[1,dk(c,.42)]));
  inside(x,p,()=>{ /* clumps from back to front, each a ball lit from above and covered in leaves */
    const m=Math.max(4,Math.round(w*h/150)),B=[];for(let i=0;i<m;i++)B.push([X+w*(.04+.92*((i*.618)%1)),Y+h*(.16+.8*i/m),Math.min(w,h)*(.2+R()*.12)+2]);
    for(const[a,b,r]of B){x.fillStyle=rad(x,a,b+r*.3,r*1.5,[0,alpha(dk(c,.55),.42)],[1,alpha(dk(c,.55),0)]);x.fillRect(a-r*1.5,b-r*1.2,r*3,r*3);
      const l=Math.round(r*r/(s*s)*9)+8;for(let i=0;i<l;i++){const f=i/l,an=R()*TAU,q=Math.sqrt(1-f*.8)*r*(.55+R()*.5),px=a+Math.cos(an)*q,py=b+Math.sin(an)*q*.85,u=SN.clamp((py-b)/r*.5+.5,0,1),dn=(b-Y)/h*.16,k=u<.45?lt(c,.42*(1-u/.45)+.03):dk(c,.38*(u-.45)/.55+dn);
        leaf(x,px,py,s*(.75+R()*.35),s*.62,{rot:-1.57+Math.cos(an)*1.1+R()*.8-.4,col:k,line:alpha(dk(c,.6),.35),lw:.3})}}
    if(o.flowers)for(let i=0;i<w*h/90;i++)motif5(x,X+R()*w,Y+R()*h*.8,1.5,R()<.5?o.flowers:lt(o.flowers,.4));
    x.save();x.translate(.3,1.1);path(x,p,null,'rgba(248,255,214,.42)',1.6);x.restore();grain(x,X-3,Y-4,w+6,h+6,.45)});
  const l=lineOf(o,c,.42);if(l)path(x,p,null,l,lwOf(o,.7))}
/* ground cover, darker far away. o: tufts, flowers colour */
function grass(x,X,Y,w,h,o={}){const c=o.col||'#8FBF6A',R=rndOf(o,X,Y,w,h);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
  x.fillStyle=lin(x,0,Y,0,Y+h,[0,dk(c,.16)],[.3,c],[1,lt(c,.16)]);x.fillRect(X,Y,w,h);
  for(let i=0;i<w/16;i++){const cx=X+R()*w,cy=Y+R()*h,r=12+R()*18;x.save();x.translate(cx,cy);x.scale(1,.35);x.fillStyle=rad(x,0,0,r,[0,R()<.5?alpha(dk(c,.4),.16):alpha(lt(c,.6),.24)],[1,alpha(c,0)]);x.fillRect(-r,-r,2*r,2*r);x.restore()}
  for(const l of[0,1,2]){x.strokeStyle=l?l===1?alpha(lt(c,.55),.5):alpha(mix(c,'#f4e27a',.4),.4):alpha(dk(c,.4),.34);x.lineWidth=.5+l*.08;x.lineCap='round';x.beginPath();for(let i=0;i<w*h/26;i++){const f=R(),a=X+R()*w,b=Y+f*h,z=1.4+f*2.4;for(const q of[-1,0,1]){x.moveTo(a+q*.6,b);x.quadraticCurveTo(a+q*.8,b-z*.6,a+q*1.5,b-z*(q?.8:1))}}x.stroke()}
  if(o.flowers)for(let i=0;i<w*h/220;i++)motif5(x,X+R()*w,Y+R()*h,1.1+R()*.6,R()<.6?o.flowers:'#FFF9EC');
  grain(x,X,Y,w,h,.5);x.restore()}

/* ================= lamps ================= */
/* A lamp filling the box; returns the point that shines: {x,y}. o: kind 'table'|'floor'|
   'pendant'|'sconce'|'lantern'|'bulb', col shade, col2 stand, lit:true paints a warm shade */
function lamp(x,X,Y,w,h,o={}){const k=o.kind||'table',c=o.col||'#FFE1A0',s=o.col2||(k==='table'?'#4F9D9B':'#B98A4A'),cx=X+w/2,ink=o.ink;
  const shade=(y,W,H,t=.55)=>{const d=`M${cx-W*t/2} ${y}h${W*t}L${cx+W/2} ${y+H}Q${cx} ${y+H+W*.08} ${cx-W/2} ${y+H}z`;const p=path(x,d,lin(x,cx-W/2,0,cx+W/2,0,[0,lt(c,.5)],[.45,c],[1,dk(mix(c,'#E08A3A',.35),.08)]));
    inside(x,p,()=>{for(let i=1;i<7;i++){const a=(i/7-.5);soft(x,`M${cx+a*W*t} ${y}L${cx+a*W} ${y+H+2}`,dk(c,.4),.7,.24)}x.fillStyle=rad(x,cx,y+H*.62,W*.55,[0,'rgba(255,252,225,.75)'],[1,'rgba(255,240,190,0)']);x.fillRect(cx-W,y,2*W,H+3);x.fillStyle=alpha(dk(c,.35),.45);x.fillRect(cx-W,y,2*W,1);grain(x,cx-W/2,y,W,H+3,.4);
      path(x,`M${cx-W/2-1} ${y+H-1.4}Q${cx} ${y+H+W*.08-1.4} ${cx+W/2+1} ${y+H-1.4}`,null,alpha(dk(c,.4),.5),1.1)});path(x,p,null,ink?INK:dk(c,.42),ink?1.2:.7);path(x,`M${cx-W*t/2+1} ${y+.9}h${W*t-2}`,null,'rgba(255,255,245,.8)',.6);return{x:cx,y:y+H*.62}};
  if(k==='table'){const sh=h*.46,bw=w*.42,by=Y+sh+h*.1;if(o.shadow!==false)contact(x,cx,Y+h,w*.42,2.4,.42);metal(x,cx-.8,Y+sh-1,1.6,h*.18,{col:'#B98A4A',r:0,lw:.4});
    shape(x,`M${cx-bw*.22} ${by}h${bw*.44}q${bw*.5} ${h*.1} ${bw*.28} ${h*.24}q${-bw*.1} ${h*.05} ${bw*.05} ${Y+h-by-h*.27}h${-bw*1.1}q${bw*.15} ${-(Y+h-by-h*.29)} ${bw*.05} ${-(Y+h-by-h*.27)}q${-bw*.22} ${-h*.14} ${bw*.28} ${-h*.24}z`,cx-bw*.6,by,bw*1.2,Y+h-by,{col:s,side:true,light:.6,lw:.6,ink});el(x,cx-bw*.2,by+h*.14,bw*.08,h*.04,'rgba(255,255,255,.75)');return shade(Y,w,sh)}
  if(k==='floor'){const sh=Math.min(h*.26,w*.8);if(o.shadow!==false)contact(x,cx,Y+h,w*.4,2.6,.45);metal(x,cx-.9,Y+sh-1,1.8,h-sh,{col:s,r:.6,lw:.45});metal(x,cx-w*.27,Y+h-2.4,w*.54,2.6,{col:s,r:1.2,lw:.5,ink});el(x,cx,Y+sh+h*.1,1.6,1.3,lt(s,.3),dk(s,.5),.4);path(x,`M${cx+w*.2} ${Y+sh}v${h*.12}`,null,dk(s,.2),.4);el(x,cx+w*.2,Y+sh+h*.12+.8,.8,.9,s);return shade(Y,w,sh)}
  if(k==='pendant'){const sh=Math.min(h*.5,w*.55);path(x,`M${cx} ${Y}V${Y+h-sh}`,null,dk(s,.4),.8);metal(x,cx-w*.1,Y+h-sh-2,w*.2,3,{col:s,r:1,lw:.4});const p={x:cx,y:Y+h-1};shape(x,`M${cx-w*.1} ${Y+h-sh}q${w*.1} -1.6 ${w*.2} 0Q${X+w*.94} ${Y+h-sh*.75} ${X+w} ${Y+h-2.4}Q${cx} ${Y+h+1.6} ${X} ${Y+h-2.4}Q${X+w*.06} ${Y+h-sh*.75} ${cx-w*.1} ${Y+h-sh}z`,X,Y+h-sh,w,sh,{col:c,side:true,ink,light:.5});path(x,`M${X} ${Y+h-2.4}Q${cx} ${Y+h+1.6} ${X+w} ${Y+h-2.4}Q${cx} ${Y+h-3.4} ${X} ${Y+h-2.4}z`,'#FFF2C6',dk(c,.4),.4);el(x,cx,Y+h-1.2,w*.1,w*.07,'#FFFDF0');return p}
  if(k==='sconce'){metal(x,cx-w*.12,Y+h*.45,w*.24,h*.5,{col:s,r:w*.12,lw:.5});path(x,`M${cx} ${Y+h*.75}q${w*.05} ${-h*.14} 0 ${-h*.28}`,null,dk(s,.2),1.4);return shade(Y,w,h*.52)}
  if(k==='lantern'){const b=Y+h*.24,H=h*.62;path(x,`M${cx-w*.26} ${b}q0 ${-h*.24} ${w*.26} ${-h*.24}t${w*.26} ${h*.24}`,null,dk(s,.25),.9);if(o.shadow!==false)contact(x,cx,Y+h,w*.5,2.2,.42);
    path(x,rd(X+w*.16,b,w*.68,H,1.5),rad(x,cx,b+H*.55,H*.7,[0,'#FFF6CC'],[.5,alpha('#FFC774',.85)],[1,alpha('#E08A3A',.55)]),dk(s,.4),.5);path(x,`M${cx} ${b+H*.28}q${w*.13} ${H*.24} 0 ${H*.46}q${-w*.13} ${-H*.22} 0 ${-H*.46}z`,'#FFFDF0');path(x,`M${X+w*.26} ${b+H-1}L${X+w*.38} ${b+1}h${w*.08}L${X+w*.36} ${b+H-1}z`,'rgba(255,255,255,.4)');for(const q of[.16,.5,.84])metal(x,X+w*q-.55,b,1.1,H,{col:s,r:0,line:0});metal(x,X+w*.06,b-h*.08,w*.88,h*.1,{col:s,r:1.4,lw:.5,ink});metal(x,X+w*.04,Y+h*.86,w*.92,h*.14,{col:s,r:1,lw:.5,ink});return{x:cx,y:b+H*.5}}
  path(x,`M${cx} ${Y}V${Y+h*.5}`,null,'#5B4650',1);path(x,`M${cx-.25} ${Y}V${Y+h*.5}`,null,'rgba(255,240,215,.45)',.3);metal(x,cx-w*.17,Y+h*.46,w*.34,h*.16,{col:'#8C8890',r:.8,lw:.45});const by=Y+h*.79,r=Math.min(w*.4,h*.21);el(x,cx,by,r,r,rad(x,cx-r*.25,by-r*.2,r*1.2,[0,'#FFFFF4'],[.55,'#FFEFB8'],[1,'#E9B96A']),'#B98A4A',.5);path(x,`M${cx-r*.3} ${by+r*.1}l${r*.2} ${-r*.4} ${r*.15} ${r*.4} ${r*.2} ${-r*.4}`,null,'#E08A3A',.5);return{x:cx,y:by}}

/* ================= snow and water ================= */
/* o.kind: 'drift' a heap whose foot is at Y+h (default) | 'cap' lies on something, its underside
   hangs a little | 'field' covers the whole box */
function snow(x,X,Y,w,h,o={}){const c=o.col||'#F4F7FD',sh=o.col2||'#A9B8DC',k=o.kind||'drift',R=rndOf(o,X,Y,w,h),B=Y+h;let d,top='';
  if(k==='field')d=rd(X,Y,w,h,0);
  else if(k==='drift'){ /* two or three humps that run out to nothing at both ends */
    const n=Math.max(3,Math.round(w/24)),pk=Array.from({length:n},(_,i)=>[X+w*(i+.5+R()*.3-.15)/n,Y+h*(.06+R()*.2+.42*Math.abs((i+.5)/n*2-1)**2)]);top=`M${X} ${B}C${X+w/n*.2} ${B} ${pk[0][0]-w/n*.36} ${pk[0][1]} ${pk[0][0]} ${pk[0][1]}`;
    for(let i=1;i<n;i++){const a=pk[i-1],b=pk[i],mx=(a[0]+b[0])/2,my=Math.max(a[1],b[1])+h*.07;top+=`C${a[0]+w/n*.2} ${a[1]} ${mx-w/n*.2} ${my} ${mx} ${my}S${b[0]-w/n*.22} ${b[1]} ${b[0]} ${b[1]}`}
    top+=`C${pk[n-1][0]+w/n*.36} ${pk[n-1][1]} ${X+w-w/n*.2} ${B} ${X+w} ${B}`;d=top+'z';contact(x,X+w/2,B,w*.52,Math.max(1.6,h*.09),.13)}
  else{const m=Math.max(3,Math.round(w/6)),e=h*.5,u=w/m;d=`M${X} ${Y+e}Q${X-1} ${Y+h*.16} ${X+w*.16} ${Y+h*.1}Q${X+w*.34} ${Y-h*.04} ${X+w*.52} ${Y+h*.08}T${X+w*.86} ${Y+h*.1}Q${X+w+1} ${Y+h*.18} ${X+w} ${Y+e}`;
    for(let i=0;i<m;i++){const q=h*(.12+R()*.5);d+=`c0 ${q} ${-u*.18} ${q} ${-u*.5} ${q}s${-u*.5} ${-q*.4} ${-u*.5} ${-q}`}d+='z'}
  const p=path(x,d,lin(x,X,Y,X+w*.06,B,[0,'#FFFFFF'],[.45,c],[1,mix(c,sh,k==='field'?.3:k==='cap'?.6:.5)]));
  inside(x,p,()=>{const m=k==='field'?w*h/700:n2(w);for(let i=0;i<m;i++){const a=X+R()*w,b=Y+h*(k==='field'?.08+R()*.85:.4+R()*.45),l=(k==='field'?9:5)+R()*w*.14;
      soft(x,`M${a-l} ${b+l*.1}Q${a-l*.2} ${b-l*.22} ${a+l} ${b+l*.12}`,sh,Math.min(5,h*.2),.3);soft(x,`M${a-l} ${b+l*.1-2.2}Q${a-l*.2} ${b-l*.22-2.2} ${a+l} ${b+l*.12-2.2}`,'#ffffff',2.4,.75)}
    if(k!=='field'){x.save();x.translate(0,1.1);path(x,k==='drift'?top:p,null,'rgba(255,255,255,.9)',k==='drift'?1.3:2);x.restore()}
    if(k==='cap'){x.save();x.translate(0,-1);path(x,p,null,alpha(sh,.5),1.6);x.restore()}
    for(let i=0;i<w*h/30;i++){x.fillStyle=R()<.4?alpha(mix(sh,'#6a74a8',.4),.35):'#ffffff';x.fillRect(X+R()*w,Y+R()*h,.5,.5)}
    for(let i=0;i<w*h/560+1;i++){const a=X+w*(.1+R()*.8),b=Y+h*(.35+R()*.55),z=.8+R()*.7;path(x,`M${a-z} ${b}h${2*z}M${a} ${b-z}v${2*z}`,null,'rgba(255,255,255,.9)',.35)}
    grain(x,X,Y,w,h,.35)});
  if(k!=='field'&&o.line!==0)path(x,k==='drift'?top:p,null,o.line||alpha(mix(sh,'#6a74a8',.5),.75),o.lw||.55)}
const n2=w=>Math.max(2,Math.round(w/16));
/* o.kind: 'sea' (default) | 'pool' still, with reflections | 'deep' lit from above, with caustics */
function water(x,X,Y,w,h,o={}){const k=o.kind||'sea',c=o.col||(k==='pool'?'#7CC4CC':k==='deep'?'#2C6E92':'#3FA6B8'),c2=o.col2||(k==='deep'?'#123F63':dk(c,.3)),R=rndOf(o,X,Y,w,h);
  x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=lin(x,0,Y,0,Y+h,[0,lt(c,k==='deep'?.18:.42)],[.25,c],[1,c2]);x.fillRect(X,Y,w,h);
  if(k==='deep'){
    for(let i=0;i<w/26+1;i++){const a=X+R()*w*1.2,b=8+R()*14;for(const q of[1,.6,.3])path(x,`M${a-b*q/2} ${Y}h${b*q}l${-h*.25+b*.4*q} ${h}h${-b*1.8*q}z`,lin(x,0,Y,0,Y+h,[0,'rgba(210,250,245,.09)'],[1,'rgba(210,250,245,0)']))}
    /* caustics: a loose net of light, brighter where its threads meet, gone by the middle */
    const s=10,H=h*.62,pt=(i,j)=>{const q=SN.rng(i*71+j*977+13);return[X+i*s+(q()-.5)*s*.95,Y+j*s*.6+(q()-.5)*s*.5]},seg=(a,b)=>{const f=1-SN.clamp((a[1]-Y)/H,0,1);if(f<=0)return;const mx=(a[0]+b[0])/2+(R()-.5)*3.4,my=(a[1]+b[1])/2+(R()-.5)*2.6;for(const[l,al]of[[2.1,.07],[1.1,.13],[.5,.3]])path(x,`M${a[0]} ${a[1]}Q${mx} ${my} ${b[0]} ${b[1]}`,null,`rgba(222,254,247,${al*f})`,l*(.5+f*.6))};
    for(let j=0;j*s*.6<H;j++)for(let i=-1;i*s<w+s;i++){const a=pt(i,j);seg(a,pt(i+1,j));if((i+j)&1)seg(a,pt(i,j+1));const f=1-SN.clamp((a[1]-Y)/H,0,1),r=1.5+f;if(f>0){x.fillStyle=rad(x,a[0],a[1],r,[0,`rgba(235,255,250,${.42*f})`],[1,'rgba(235,255,250,0)']);x.fillRect(a[0]-r,a[1]-r,2*r,2*r)}}
    for(let i=0;i<w*h/300;i++){const r=.35+R()*.8,a=X+R()*w,b=Y+R()*h;el(x,a,b,r,r,'rgba(230,255,252,.16)','rgba(235,255,252,.5)',.28);el(x,a-r*.3,b-r*.35,r*.25,r*.25,'rgba(255,255,255,.8)')}}
  else{const pool=k==='pool',rows=Math.max(3,Math.round(h/(pool?6:4.2)));
    if(pool)for(let i=0;i<w/20;i++){const a=X+R()*w,b=5+R()*9,l=R()<.5?'255,255,250':'20,70,90';for(let q=0,y=Y;y<Y+h*.8;q++,y+=2.4){const u=b*(1-(y-Y)/h)*(.6+R()*.5);x.fillStyle=`rgba(${l},${.13*(1-(y-Y)/h)})`;x.beginPath();x.ellipse(a+Math.sin(q*1.7)*1.2,y,u/2,1.3,0,0,TAU);x.fill()}}
    for(let j=0;j<rows;j++){const f=Math.pow((j+.5)/rows,1.3),y0=Y+h*f,L=4+f*(pool?22:17);
      for(let a=X-R()*L*2;a<X+w;a+=L*(pool?3.2:1.7)*(.7+R()*.9)){const l=L*(.55+R()*.7),y=y0+(R()-.5)*3*f,u=(pool?.4:.9)*(.35+f*1.3)*(.6+R()*.8);
        /* a wave seen from the side: a light back, a dark hollow under it */
        path(x,`M${a} ${y+u*.5}C${a+l*.25} ${y-u} ${a+l*.45} ${y-u*1.1} ${a+l*.6} ${y-u*.2}S${a+l*.9} ${y+u*.6} ${a+l} ${y+u*.4}C${a+l*.7} ${y+u*1.9} ${a+l*.3} ${y+u*1.8} ${a} ${y+u*.5}z`,alpha(dk(c,.45),pool?.12:.2));
        path(x,`M${a} ${y+u*.5}C${a+l*.25} ${y-u} ${a+l*.45} ${y-u*1.1} ${a+l*.6} ${y-u*.2}S${a+l*.9} ${y+u*.6} ${a+l} ${y+u*.4}`,null,`rgba(240,255,250,${(pool?.5:.62)-.25*f})`,.35+f*.55)}}
    if(!pool)for(let i=0;i<w*h/200;i++){const f=R(),a=X+R()*w,b=Y+f*f*h*.7;x.fillStyle='rgba(255,255,240,.85)';x.beginPath();x.ellipse(a,b,.5+f*1.1,.22+f*.12,0,0,TAU);x.fill()}
    x.fillStyle=lin(x,0,Y,0,Y+2.5,[0,'rgba(255,255,250,.7)'],[1,'rgba(255,255,250,0)']);x.fillRect(X,Y,w,2.5)}
  grain(x,X,Y,w,h,.45);x.restore()}

/* ================= sprites ================= */
/* A sprite is a handle that stays valid: after free() or a change of size it paints itself again
   the next time it is drawn. Over 45 MB the ones not drawn for longest are dropped. */
const bank=new Map(), LIMIT=45e6;let bytes=0,tick=0;
const free1=s=>{if(s.c){bytes-=s.c.width*s.c.height*4;s.c.width=s.c.height=0;s.c=null}};
function render(s){const q=s.q=s.fix||SN.view&&SN.view.q||2,c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(s.w*q));c.height=Math.max(1,Math.ceil(s.h*q));
  const x=c.getContext('2d');x.scale(q,q);x.translate(s.ax,s.ay);s.paint(x);s.c=c;s.dw=c.width/q;s.dh=c.height/q;bytes+=c.width*c.height*4;
  if(bytes>LIMIT){const l=[...bank.values()].filter(t=>t.c&&t!==s).sort((a,b)=>a.used-b.used);for(const t of l){if(bytes<LIMIT*.85)break;free1(t)}}}
/* paint(x) draws round 0,0, which lies ax,ay from the sprite's upper left corner.
   fix = own resolution in px per unit (soft things need only 1) */
SN.spr=(key,w,h,ax,ay,paint,fix)=>{let s=bank.get(key);if(!s){s={key,w,h,ax,ay,paint,fix:fix||0,c:null,q:0,dw:0,dh:0,used:0};bank.set(key,s)}if(!s.c)render(s);s.used=++tick;return s};
SN.spr.free=prefix=>{for(const[k,s]of bank)if(!prefix||k.startsWith(prefix)){free1(s);bank.delete(k)}};
SN.spr.bytes=()=>bytes;SN.spr.count=()=>bank.size;
const again=s=>{if(!bank.has(s.key))bank.set(s.key,s);render(s)};
SN.put=(x,s,X,Y,o)=>{if(!s.c)again(s);s.used=++tick;
  if(!o){x.drawImage(s.c,X-s.ax,Y-s.ay,s.dw,s.dh);return}
  const al=o.a==null?1:o.a,ga=x.globalAlpha;if(al<=0)return;if(al<1)x.globalAlpha=ga*al;
  const sx=o.sx==null?1:o.sx,sy=o.sy==null?1:o.sy;
  if(!o.rot&&sx>0&&sy>0)x.drawImage(s.c,X-s.ax*sx,Y-s.ay*sy,s.dw*sx,s.dh*sy);
  else{const r=o.rot||0,c=Math.cos(r),n=Math.sin(r);x.save();x.transform(c*sx,n*sx,-n*sy,c*sy,X,Y);x.drawImage(s.c,-s.ax,-s.ay,s.dw,s.dh);x.restore()}
  if(al<1)x.globalAlpha=ga};
/* only what of a sprite lies between l, t, r and b: cheaper than a clip, on every machine */
SN.putIn=(x,s,X,Y,l,t,r,b)=>{if(!s.c)again(s);s.used=++tick;const x0=X-s.ax,y0=Y-s.ay;if(l<x0)l=x0;if(t<y0)t=y0;const w=Math.min(r,x0+s.dw)-l,h=Math.min(b,y0+s.dh)-t,q=s.q;if(w>0&&h>0)x.drawImage(s.c,(l-x0)*q,(t-y0)*q,w*q,h*q,l,t,w,h)};
/* a round light for 'screen': bright middle, long tail */
const lamps=Object.create(null);
const glow=(r,col='#FF9A45')=>{const m=lamps[col]||(lamps[col]=new Map()),s=m.get(r);if(s){if(!s.c)again(s);s.used=++tick;return s}
  const n=SN.spr('glow/'+r+col,r*2,r*2,r,r,x=>{x.fillStyle=rad(x,0,0,r,[0,col],[.35,alpha(col,.33)],[.7,alpha(col,.08)],[1,alpha(col,0)]);x.fillRect(-r,-r,2*r,2*r)},1);m.set(r,n);return n};

SN.kit={INK,INK2,lin,rad,path,rd,rr,el,soft,contact,inside,grain,glow,shape,fold,folds,stitch,fibres,inset,motifs,
  box,wall,panelling,boards,tiles,carpet,cloth,curtain,windowFrame,shelf,books,frame,plant,leaf,lamp,metal,glass,knit,log,brick,snow,water,
  concrete,bush,grass,pot};
})(globalThis.SN=globalThis.SN||{});
