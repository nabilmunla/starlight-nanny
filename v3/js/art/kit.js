/* The box of bricks for every house: brushes, and the parts a world picture is made of. A house (houses/<id>/shell.js) puts them together.
   All of it draws in units of the house: X -640..820, Y -230..700; plans are in cells. Nothing here knows a house: what is asked of the
   present one (rooms, kerbs, length of the walls) is read from SN.house while painting. */
(function(SN){'use strict';
const{lt,dk,al,mix,grad,poly,rr,el,box,onL,onR,floorShadow}=SN.iso,P=SN.P,WH=108,TAU=Math.PI*2,U=33.94;

/* ================= brushes ================= */
/* a plan in cells: the oval, and a polygon with soft corners */
const oval=(a,b,rx,ry,n=28)=>{const p=[];for(let i=0;i<n;i++)p.push([a+Math.cos(i/n*TAU)*rx,b+Math.sin(i/n*TAU)*ry]);return p};
const smooth=(pts,n=5)=>{const o=[],k=pts.length;for(let i=0;i<k;i++){const a=pts[i],b=pts[(i+1)%k],c=pts[(i+2)%k],p=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=[(b[0]+c[0])/2,(b[1]+c[1])/2];for(let j=0;j<n;j++){const t=j/n,u=1-t;o.push([u*u*p[0]+2*u*t*b[0]+t*t*q[0],u*u*p[1]+2*u*t*b[1]+t*t*q[1]])}}return o};
const line=(x,c,w=.9)=>{x.strokeStyle=c;x.lineWidth=w;x.lineJoin='round';x.lineCap='round';x.stroke()};
/* any plan, extruded: pts in cells, z bottom, h height, taper: how much narrower the bottom is (0..1) round its middle. o: c, top, line, gloss */
function prism(x,pts,z,h,o={}){const c=o.c||'#cccccc',n=pts.length,T=o.top||lt(c,.3),k=1-(o.taper||0);let mx=0,my=0,A=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];mx+=a[0]/n;my+=a[1]/n;A+=a[0]*b[1]-b[0]*a[1]}
  const s=A<0?-1:1,up=pts.map(p=>P(p[0],p[1],z+h)),lo=pts.map(p=>P(mx+(p[0]-mx)*k,my+(p[1]-my)*k,z)),vis=[],L=lt(c,.1);
  for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];let nx=(b[1]-a[1])*s,ny=-(b[0]-a[0])*s;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;vis[i]=nx+ny>.02;if(!vis[i])continue;const j=(i+1)%n,t=SN.clamp(.5+(nx-ny)*.5*SN.iso.flip,0,1),f=mix(L,dk(c,.24),Math.round(t*20)/20);
    x.beginPath();x.moveTo(...up[i]);x.lineTo(...up[j]);x.lineTo(...lo[j]);x.lineTo(...lo[i]);x.closePath();x.fillStyle=f;x.fill();x.strokeStyle=f;x.lineWidth=.5;x.stroke()}
  if(o.line!==0){x.beginPath();for(let i=0;i<n;i++)if(vis[i]){const j=(i+1)%n;if(!vis[(i+n-1)%n]){x.moveTo(...up[i]);x.lineTo(...lo[i])}x.lineTo(...lo[j]);if(!vis[j])x.lineTo(...up[j])}line(x,o.line||dk(c,.62),o.lw||.9)}
  poly(x,up);x.fillStyle=T;x.fill();if(o.line!==0){line(x,o.line||dk(c,.62),o.lw||.9)}
  if(o.lit!==0){x.beginPath();let on=0;for(let i=0;i<n;i++)if(vis[i]){const j=(i+1)%n;if(!on){x.moveTo(up[i][0],up[i][1]+1);on=1}x.lineTo(up[j][0],up[j][1]+1)}else on=0;line(x,'rgba(255,255,255,.6)',.9)}}
/* round body: r0 cells at the bottom, r1 at the top; o: c, top, open (hollow, its inside colour), line */
function cyl(x,gx,gy,z,r0,h,r1=r0,o={}){const c=o.c||'#cccccc',[X,Y]=P(gx,gy,z),a=r0*U,b=r1*U,m=Math.max(a,b);x.beginPath();x.moveTo(X-b,Y-h);x.lineTo(X-a,Y);x.ellipse(X,Y,a,a/2,0,Math.PI,0,true);x.lineTo(X+b,Y-h);x.closePath();
  x.fillStyle=grad(x,[X-m*SN.iso.flip,0],[X+m*SN.iso.flip,0],[0,lt(c,.12)],[.3,lt(c,.28)],[.62,c],[1,dk(c,.26)]);x.fill();if(o.line!==0)line(x,o.line||dk(c,.6),o.lw||.8);
  if(b>.5){x.beginPath();x.ellipse(X,Y-h,b,b/2,0,0,TAU);x.fillStyle=o.top||lt(c,.35);x.fill();if(o.line!==0)line(x,o.line||dk(c,.6),o.lw||.8);
    if(o.open){x.beginPath();x.ellipse(X,Y-h+.4,b*.8,b*.38,0,0,TAU);x.fillStyle=o.open;x.fill()}}}
const ball=(x,X,Y,r,c,o=0)=>{x.beginPath();x.arc(X,Y,r,0,TAU);const g=x.createRadialGradient(X-r*.35*SN.iso.flip,Y-r*.4,r*.1,X,Y,r*1.05);g.addColorStop(0,lt(c,.55));g.addColorStop(.45,c);g.addColorStop(1,dk(c,.22));x.fillStyle=g;x.fill();if(!o)line(x,dk(c,.6),.7)};
/* closed soft outline through the middles of the given points (screen units) */
const soft=(x,pts)=>{const n=pts.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];x.beginPath();x.moveTo(...m(pts[n-1],pts[0]));for(let i=0;i<n;i++)x.quadraticCurveTo(...pts[i],...m(pts[i],pts[(i+1)%n]));x.closePath()};
/* a leaf from a to b, w wide, bent by k */
function leaf(x,ax,ay,bx,by,w,c,k=0,rib=1){const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,mx=(ax+bx)/2+nx*k,my=(ay+by)/2+ny*k;x.beginPath();x.moveTo(ax,ay);x.quadraticCurveTo(mx+nx*w,my+ny*w,bx,by);x.quadraticCurveTo(mx-nx*w,my-ny*w,ax,ay);x.fillStyle=c;x.fill();line(x,dk(c,.5),.6);if(rib){x.beginPath();x.moveTo(ax,ay);x.quadraticCurveTo(mx,my,bx,by);line(x,al(lt(c,.55),.8),.6)}}
/* a palm frond: from X,Y in direction a, l long, hanging by d */
function frond(x,X,Y,a,l,d,c,w=.24){const ex=X+Math.cos(a)*l,ey=Y+Math.sin(a)*l+d,mx=X+Math.cos(a)*l*.55,my=Y+Math.sin(a)*l*.95-d*.35,n=9,q=t=>{const u=1-t;return[u*u*X+2*u*t*mx+t*t*ex,u*u*Y+2*u*t*my+t*t*ey]},up=[],lo=[];
  for(let i=0;i<=n;i++){const t=i/n,p=q(t),b=q(Math.min(1,t+.05)),g=q(Math.max(0,t-.05)),dx=b[0]-g[0],dy=b[1]-g[1],L=Math.hypot(dx,dy)||1,s=l*w*Math.sin(Math.PI*Math.min(1,t*.86+.12))*.62,nx=-dy/L,ny=dx/L,sg=ny>0?1:-1;
    up.push([p[0]-nx*sg*s*.55,p[1]-ny*sg*s*.55]);if(i<n)up.push([p[0]-nx*sg*s*.28+dx/L*s*.4,p[1]-ny*sg*s*.28+dy/L*s*.4]);lo.push([p[0]+nx*sg*s*.8,p[1]+ny*sg*s*.9+s*.25]);if(i<n)lo.push([p[0]+nx*sg*s*.35+dx/L*s*.55,p[1]+ny*sg*s*.35+dy/L*s*.55])}
  x.beginPath();x.moveTo(X,Y);for(const p of up)x.lineTo(...p);x.lineTo(ex,ey);for(const p of lo.reverse())x.lineTo(...p);x.closePath();x.fillStyle=c;x.fill();line(x,dk(c,.52),.7);x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(mx,my,ex,ey);line(x,al(lt(c,.5),.9),.9)}
/* a lump of leaves */
function bush(x,X,Y,r,c,seed=1,s=.8){const R=SN.rng('b'+seed),lump=(X,Y,r,c,ln)=>{const n=9;x.beginPath();for(let i=0;i<=n;i++){const a=i/n*TAU,b=(i-.5)/n*TAU,k=r*1.16;if(!i)x.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r*s);else x.quadraticCurveTo(X+Math.cos(b)*k*1.08,Y+Math.sin(b)*k*s*1.08,X+Math.cos(a)*r,Y+Math.sin(a)*r*s)}x.fillStyle=c;x.fill();if(ln)line(x,dk(c,.5),.9)};
  lump(X,Y,r,dk(c,.16),1);lump(X-r*.08,Y-r*.14,r*.82,c);lump(X-r*.24,Y-r*.3,r*.5,lt(c,.18));x.beginPath();for(let i=0;i<r*1.1;i++){const a=R()*TAU,d=Math.sqrt(R())*r*.85,p=X+Math.cos(a)*d,q=Y+Math.sin(a)*d*s;x.moveTo(p-1.3,q);x.quadraticCurveTo(p,q-1.6,p+1.3,q)}line(x,al(dk(c,.4),.45),.7)}
const flower=(x,X,Y,c,r=2,m='#FFE27A')=>{x.beginPath();for(let i=0;i<5;i++){const a=i*1.2566-1.57,p=X+Math.cos(a)*r*.72,q=Y+Math.sin(a)*r*.62;x.moveTo(p+r*.62,q);x.arc(p,q,r*.62,0,TAU)}x.fillStyle=c;x.fill();line(x,al(dk(c,.5),.6),.35);el(x,X,Y,r*.42,r*.36,m)};
/* a plump cushion, leaning: middle X,Y. o: pat stripes, dot, btn button, puff how much it swells */
function cush(x,X,Y,w,h,rot,c,o={}){x.save();x.translate(X,Y);x.rotate(rot);const a=w/2*.94,b=h/2*.94,k=(o.puff||1)*.9,out=()=>{x.beginPath();x.moveTo(-a,-b);x.bezierCurveTo(-a*.5,-b-k*2,a*.5,-b-k*2,a,-b);x.bezierCurveTo(a+k*1.6,-b*.4,a+k*1.6,b*.4,a,b);x.bezierCurveTo(a*.5,b+k*2,-a*.5,b+k*2,-a,b);x.bezierCurveTo(-a-k*1.6,b*.4,-a-k*1.6,-b*.4,-a,-b);x.closePath()};out();
  const g=x.createRadialGradient(-a*.3*SN.iso.flip,-b*.4,1,0,0,Math.max(a,b)*1.5);g.addColorStop(0,lt(c,.38));g.addColorStop(.5,c);g.addColorStop(1,dk(c,.26));x.fillStyle=g;x.fill();x.save();x.clip();
  if(o.pat){x.beginPath();for(let i=-1;i<2;i++){const t=i*a*.62;x.moveTo(t*.8,-b*1.4);x.quadraticCurveTo(t*1.35,0,t*.8,b*1.4)}line(x,o.pat,w*.12)}if(o.dot){for(let i=0;i<9;i++)el(x,(i%3-1)*a*.62,((i/3|0)-1)*b*.62,1.3,1.3,o.dot)}
  /* dents from the corners */x.beginPath();for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){x.moveTo(u*a,v*b);x.lineTo(u*a*.68,v*b*.62)}line(x,al(dk(c,.5),.4),1);el(x,-a*.32,-b*.5,a*.34,b*.17,'rgba(255,255,255,.4)',-.12);x.restore();out();line(x,dk(c,.6),.95);if(o.btn)el(x,0,0,1.2,1.1,dk(c,.4));x.restore()}
/* flat things lying on a plane at height z, turned: fn draws in cells */
function flat(x,gx,gy,z,rot,fn){x.save();x.transform(24,12,-24,12,...P(gx,gy,z));x.rotate(rot);fn(x);x.restore()}
/* a sheet of paper with lines. w,h cells */
const paper=(x,gx,gy,z,rot,w=.34,h=.46,c='#FFFFFF',ink='#8FA0B4')=>flat(x,gx,gy,z,rot,q=>{q.fillStyle='rgba(50,30,50,.22)';q.fillRect(-w/2+.03,-h/2+.03,w,h);q.fillStyle=c;q.fillRect(-w/2,-h/2,w,h);q.strokeStyle='rgba(70,60,80,.75)';q.lineWidth=.022;q.strokeRect(-w/2,-h/2,w,h);if(ink){q.strokeStyle=ink;q.lineWidth=.022;q.beginPath();for(let i=1;i<5;i++){q.moveTo(-w*.36,-h/2+i*h*.19);q.lineTo(w*(i===4?.05:.36),-h/2+i*h*.19)}q.stroke()}});
const book=(x,gx,gy,z,c,w=.42,d=.32,h=2.6)=>{box(x,gx,gy,z,w,d,h,{c:'#F4EEDF',top:c,lw:.7,line:dk(c,.55)});x.beginPath();const a=P(gx,gy+d,z+h),b=P(gx+w,gy+d,z+h),e=P(gx,gy+d,z);x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);line(x,c,1);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(e[0],e[1]);line(x,c,1.2)};
const mug=(x,gx,gy,z,c,drink='#6B4028',r=.1)=>{const p=P(gx,gy,z);x.beginPath();x.ellipse(p[0]+r*U+1,p[1]-3.4,2,2.2,0,0,TAU);line(x,dk(c,.5),1.6);x.beginPath();x.ellipse(p[0]+r*U+1,p[1]-3.4,2,2.2,0,0,TAU);line(x,c,.9);cyl(x,gx,gy,z,r*.9,6,r,{c,open:drink,top:lt(c,.6),lw:.7})};
/* a cup on its side with what ran out of it */
const spilt=(x,gx,gy,z,c,drink='#7A4A2C',s=1)=>{flat(x,gx,gy,z,0,q=>{q.beginPath();q.ellipse(.22*s,.12*s,.3*s,.16*s,.4,0,TAU);q.ellipse(.45*s,.3*s,.12*s,.09*s,0,0,TAU);q.fillStyle=drink;q.fill();q.strokeStyle=dk(drink,.4);q.lineWidth=.02;q.stroke();q.beginPath();q.ellipse(.16*s,.06*s,.1*s,.035*s,.4,0,TAU);q.fillStyle='rgba(255,255,255,.5)';q.fill()});const p=P(gx,gy,z);x.save();x.translate(p[0]-1,p[1]-2.6);x.rotate(1.25);rr(x,-3.4,-3.4,6.8,6.4,1.6);x.fillStyle=grad(x,[-3,0],[3,0],[0,lt(c,.3)],[1,dk(c,.15)]);x.fill();line(x,dk(c,.6),.8);x.beginPath();x.ellipse(0,-3.4,3.4,1.4,0,0,TAU);x.fillStyle=dk(c,.35);x.fill();line(x,dk(c,.6),.7);x.restore()};
const plate=(x,gx,gy,z,r=.2,c='#FFFFFF',in_='#E6EEF4')=>{const p=P(gx,gy,z);x.beginPath();x.ellipse(p[0],p[1]-.6,r*U,r*U/2,0,0,TAU);x.fillStyle=c;x.fill();line(x,'#7C8796',.7);x.beginPath();x.ellipse(p[0],p[1]-.4,r*U*.64,r*U*.3,0,0,TAU);x.fillStyle=in_;x.fill()};
const crumbs=(x,seed,gx,gy,w,d,z,n,cols)=>{const R=SN.rng(seed);for(let i=0;i<n;i++){const p=P(gx+R()*w,gy+R()*d,z),r=.7+R()*1.1;x.beginPath();x.ellipse(p[0],p[1],r*1.3,r*.8,R()*3,0,TAU);x.fillStyle=cols[i%cols.length];x.fill();line(x,'rgba(60,35,30,.5)',.35)}};
/* a scrunched wrapper */
const wrap=(x,gx,gy,z,c,s=1)=>{const p=P(gx,gy,z);x.beginPath();const k=[[-6,-1],[-3,-5],[0,-3.4],[4,-6],[6.5,-1.5],[4.5,1.6],[.6,.4],[-3,2]];k.forEach((q,i)=>x[i?'lineTo':'moveTo'](p[0]+q[0]*s,p[1]+q[1]*s));x.closePath();x.fillStyle=c;x.fill();line(x,dk(c,.6),.8);x.beginPath();x.moveTo(p[0]-3*s,p[1]-3*s);x.lineTo(p[0]+.5*s,p[1]-.8*s);x.lineTo(p[0]+4*s,p[1]-4*s);line(x,al(lt(c,.7),.9),.9)};
/* the sock, always one */
const sock=(x,X,Y,c,rot=0,s=1)=>{x.save();x.translate(X,Y);x.rotate(rot);x.scale(s,s);x.beginPath();x.moveTo(-2.2,-6);x.lineTo(2.2,-6);x.lineTo(2.2,-.5);x.quadraticCurveTo(3,1,7,1.2);x.quadraticCurveTo(8.6,3.6,6,4.6);x.lineTo(0,4.4);x.quadraticCurveTo(-3,3,-2.2,-1);x.closePath();x.fillStyle=c;x.fill();line(x,dk(c,.6),.8);x.fillStyle='rgba(255,255,255,.75)';x.fillRect(-2,-4.6,4,1.3);x.fillRect(-2,-2.2,4,1.1);x.restore()};
/* flowers in a vase; h: bent heads */
const vase=(x,gx,gy,z,c,fl,o={})=>{const p=P(gx,gy,z),h=o.h||9,s=o.s||1;const l=fl.length;for(let i=0;i<l;i++){const a=-1.57+(i-(l-1)/2)*.42,k=(11+(i%2)*4)*s,X=p[0]+Math.cos(a)*k*(o.sad?1.25:1),Y=p[1]-h+Math.sin(a)*k*(o.sad?.45:1)+(o.sad?5:0);x.beginPath();x.moveTo(p[0],p[1]-h+1);x.quadraticCurveTo(p[0]+(X-p[0])*.5,p[1]-h-k*(o.sad?.9:.5),X,Y);line(x,o.sad?'#8B7A35':'#3E8E45',1.2);if(o.sad){el(x,X,Y+1,2.2*s,2.8*s,dk(fl[i],.25));line(x,dk(fl[i],.6),.5)}else flower(x,X,Y,fl[i],3.1*s)}
  if(!o.sad)for(const k of[-1,1])leaf(x,p[0],p[1]-h+1,p[0]+k*8*s,p[1]-h-6*s,1.8,'#4BA653',k*-1.5,0);cyl(x,gx,gy,z,.07*(o.w||1.3),h,.09*(o.w||1.3),{c,top:dk(c,.4)})};
/* white bands over glass: in the units of the face */
const shine=(q,u,v,w,h,a=.3)=>{q.fillStyle=`rgba(255,255,255,${a})`;q.beginPath();q.moveTo(u+w*.2,v);q.lineTo(u+w*.42,v);q.lineTo(u+w*.2,v+h);q.lineTo(u,v+h);q.lineTo(u,v+h*.7);q.closePath();q.fill();q.beginPath();q.moveTo(u+w*.5,v);q.lineTo(u+w*.57,v);q.lineTo(u+w*.35,v+h);q.lineTo(u+w*.28,v+h);q.closePath();q.fill()};
const steam=(x,X,Y,clock,s=1)=>{for(let i=0;i<3;i++){const t=(clock*.45+i/3)%1;x.beginPath();x.moveTo(X-3*s+i*3*s,Y-t*14*s);x.quadraticCurveTo(X-6*s+i*3*s+Math.sin(clock*2+i)*3,Y-5*s-t*14*s,X-2*s+i*3*s,Y-9*s-t*16*s);x.strokeStyle=`rgba(255,255,255,${(Math.sin(t*Math.PI)*.85).toFixed(2)})`;x.lineWidth=2.4*s;x.lineCap='round';x.stroke()}};

/* ================= on the ground ================= */
const quad=(x,a,b,c,d,col,r)=>{poly(x,[P(a,b),P(c,b),P(c,d),P(a,d)],r);x.fillStyle=col;x.fill()};
const segs=(x,l,col,w)=>{x.beginPath();for(const s of l){x.moveTo(...P(s[0],s[1]));x.lineTo(...P(s[2],s[3]))}line(x,col,w)};
const blot=(x,gx,gy,r,a=.2)=>{const p=P(gx,gy);x.beginPath();x.ellipse(p[0]+r*8,p[1]+r*2,r*U,r*U*.46,0,0,TAU);x.fillStyle=`rgba(30,60,50,${a})`;x.fill()};
/* a sun bed: head at the small gx or gy end. along: 'x' | 'y' */
function lounger(x,a,b,c,along='y'){const X=along==='x';floorShadow(x,a,b,X?2.6:1,X?1:2.6,.22);const B=(p,q,z,w,d,h,o)=>X?box(x,a+q,b+p,z,d,w,h,o):box(x,a+p,b+q,z,w,d,h,o);
  B(.05,2.35,0,.12,.12,6,{c:'#C98A4A'});B(.83,2.35,0,.12,.12,6,{c:'#C98A4A'});B(0,0,6,1,2.6,2.5,{c:'#D79A5B'});B(.06,.75,8.5,.88,1.8,4,{c,r:3});B(.06,.1,8.5,.88,.62,15,{c,r:4});B(.2,.62,12.5,.6,.36,4,{c:'#FFFFFF',r:3})}
function parasol(x,a,b,h,c1,c2,r=1.9){blot(x,a+.6,b+.5,r*.9,.2);cyl(x,a,b,0,.28,3,.24,{c:'#DDD6CC'});const p=P(a,b);x.beginPath();x.moveTo(p[0],p[1]-3);x.lineTo(p[0],p[1]-h);line(x,'#8A6A50',3);line(x,'#E8D8C4',1.6);const n=8,R=r*U,t=[p[0],p[1]-h-17],e=[];for(let i=0;i<n;i++){const u=i/n*TAU+.2;e.push([p[0]+Math.cos(u)*R,p[1]-h+Math.sin(u)*R*.5+4])}
  for(const i of[5,6,4,7,3,0,2,1]){const q=e[i],s=e[(i+1)%n],m=[(q[0]+s[0])/2,(q[1]+s[1])/2-2.5];x.beginPath();x.moveTo(...t);x.lineTo(...q);x.quadraticCurveTo(...m,...s);x.closePath();const c=i%2?c1:c2,k=(m[0]-p[0])/R;x.fillStyle=k>0?dk(c,.16*k):lt(c,-k*.12);x.fill();line(x,dk(c1,.5),.8)}ball(x,t[0],t[1]-1,2,'#FFFFFF')}
function pot(x,a,b,c,h=14,r=.36){blot(x,a,b,r*1.1,.22);cyl(x,a,b,0,r*.72,h,r,{c,top:lt(c,.25),open:'#5A3A2A'})}
function palm(x,a,b,h,s=1,seed=0){const p=P(a,b);el(x,p[0]+26*s,p[1]+7,44*s,15*s,'rgba(30,70,50,.22)');const bx=p[0]+12*s,ty=p[1]-h;x.beginPath();x.moveTo(p[0]-5*s,p[1]+1);x.quadraticCurveTo(p[0]-3,p[1]-h*.55,bx-3*s,ty);x.lineTo(bx+3*s,ty);x.quadraticCurveTo(p[0]+6*s,p[1]-h*.5,p[0]+6*s,p[1]+1);x.closePath();x.fillStyle=grad(x,[p[0]-5,0],[p[0]+11,0],[0,'#D9AE78'],[1,'#8F6440']);x.fill();line(x,'#5B3B28',1);x.beginPath();for(let i=1;i<h/7;i++){const t=i*7/h,X=p[0]+12*s*t*t;x.moveTo(X-4.4*s,p[1]-i*7+1);x.quadraticCurveTo(X,p[1]-i*7+3.4,X+4.6*s,p[1]-i*7)}line(x,'rgba(91,59,40,.6)',.9);
  const L=46*s,g='#4BAE4E';for(const[a,l,d,c]of[[-1.2,.8,8,dk(g,.2)],[-2.2,.85,10,dk(g,.2)],[-.55,.95,14,dk(g,.12)],[-2.75,1,16,dk(g,.12)],[.05,1,16,g],[3.2,1,17,g],[.75,.86,14,lt(g,.06)],[2.4,.86,13,lt(g,.06)],[1.55,.62,12,lt(g,.14)],[-1.65,.6,10,lt(g,.1)]])frond(x,bx,ty,a+Math.sin(seed+a)*.12,L*l,d*s*1.3,c,.27);
  for(const[u,v]of[[-3,3],[3,4],[0,6]])ball(x,bx+u*s,ty+v*s,2.8*s,'#8A5A34')}
function hedge(x,a,b,w,d,h,fl){floorShadow(x,a,b,w,d,.2);const c='#4E9E48';box(x,a,b,0,w,d,h,{c,top:'#72BE5A',right:'#3C8443',r:3});const R=SN.rng('h'+a+b),n=(w+d)*7;const dab=(fn,W,V,col)=>fn(q=>{q.beginPath();for(let i=0;i<n;i++){const u=R()*W,v=1.5+R()*(V-3);q.moveTo(u-1.4,v);q.quadraticCurveTo(u,v-1.8,u+1.4,v)}q.strokeStyle=col;q.lineWidth=.8;q.stroke()});dab(f=>onL(x,a,b+d,0,h,f),w*U,h,'rgba(28,80,40,.6)');dab(f=>onR(x,a+w,b+d,0,h,f),d*U,h,'rgba(18,60,40,.6)');
  x.beginPath();for(let i=0;i<w*d*16;i++){const p=P(a+.08+R()*(w-.16),b+.08+R()*(d-.16),h);x.moveTo(p[0]-1.5,p[1]);x.quadraticCurveTo(p[0],p[1]-2,p[0]+1.5,p[1])}line(x,'rgba(40,110,45,.6)',.8);if(fl)for(let i=0;i<(w+d)*1.6;i++){const p=P(a+.15+R()*(w-.3),b+.15+R()*(d-.3),h-R()*3);flower(x,p[0],p[1],fl[i%fl.length],2.1)}}
function bed(x,a,b,w,d,seed,cols){/* flower bed with a stone edge */
  quad(x,a-.14,b-.14,a+w+.14,b+d+.14,'#6f8f4a',6);quad(x,a-.08,b-.08,a+w+.08,b+d+.08,'#F1EBDF',6);line(x,'#A2937F',.9);quad(x,a+.08,b+.08,a+w-.08,b+d-.08,'#7A5238',5);const R=SN.rng('bed'+seed),l=[],n=Math.round(w*d*9);for(let i=0;i<n;i++)l.push([a+.2+R()*(w-.4),b+.2+R()*(d-.4)]);l.sort((p,q)=>p[0]+p[1]-q[0]-q[1]);
  x.beginPath();for(const[p,q]of l){const s=P(p,q);for(let k=-2;k<3;k++){x.moveTo(s[0],s[1]+1);x.quadraticCurveTo(s[0]+k,s[1]-3,s[0]+k*2.4,s[1]-3.6+Math.abs(k)*.8)}}line(x,'#2F7A3A',1.9);line(x,'#5DB356',1);const z=w>d?w:d;l.forEach(([p,q],i)=>{const s=P(p,q,3+R()*3),g=Math.floor(((w>d?p-a:q-b)/z)*cols.length*2)%cols.length;flower(x,s[0],s[1],cols[g],1.9+R()*.8,cols[g]==='#FFD34E'?'#8A5A3A':'#FFE27A')})}
/* a round tree, with fruit or blossom fr */
const tree=(x,a,b,r,c,seed,fr)=>{const p=P(a,b);el(x,p[0]+r*.4,p[1]+4,r*1.2,r*.46,'rgba(30,70,50,.24)');x.beginPath();x.moveTo(p[0]-4,p[1]+1);x.lineTo(p[0]-2.6,p[1]-r);x.lineTo(p[0]+3,p[1]-r);x.lineTo(p[0]+5,p[1]+1);x.closePath();x.fillStyle='#9A6A44';x.fill();line(x,'#53351f',1);bush(x,p[0],p[1]-r*1.55,r,c,seed,.92);if(fr){const R=SN.rng('f'+seed);for(let i=0;i<9;i++){const u=R()*TAU,d=Math.sqrt(R())*r*.75;ball(x,p[0]+Math.cos(u)*d,p[1]-r*1.55+Math.sin(u)*d*.9,3,fr)}}};
/* a lamp beside the path */
function lantern(x,a,b){const p=P(a,b);el(x,p[0]+4,p[1]+1,9,4,'rgba(30,60,50,.2)');x.beginPath();x.moveTo(...p);x.lineTo(p[0],p[1]-24);line(x,'#3A4653',3);box(x,a-.14,b-.14,24,.28,.28,9,{c:'#FFE9A8',line:'#3A4653'});box(x,a-.19,b-.19,33,.38,.38,2,{c:'#3A4653'})}

/* ================= floors =================
   floor(room,[kind,colour,over]): one step. Kinds: tile, small, check, wood, carpet; over(x) paints on top, inside the room */
const floor=(r,[k,col,over])=>function floor(x){const a=r.x0,b=r.y0,w=r.x1-a+1,h=r.y1-b+1,S=SN.rng('floor'+r.id);poly(x,[P(a,b),P(a+w,b),P(a+w,b+h),P(a,b+h)]);x.fillStyle=col;x.fill();x.clip();
  if(k==='tile'){const seam=[],lit=[];for(let j=b;j<b+h;j++)for(let i=a;i<a+w;i++){const q=S();quad(x,i,j,i+1,j+1,q<.25?lt(col,.22):q<.5?dk(col,.07):q<.75?lt(col,.08):col,0);if(q>.6||q<.2){quad(x,i+.12,j+.55,i+.34,j+.88,'rgba(255,255,255,.12)',2)}}
    for(let i=a;i<=a+w;i++){seam.push([i,b,i,b+h]);lit.push([i+.035,b,i+.035,b+h])}for(let j=b;j<=b+h;j++){seam.push([a,j,a+w,j]);lit.push([a,j+.035,a+w,j+.035])}segs(x,lit,'rgba(255,255,255,.28)',.7);segs(x,seam,al(dk(col,.4),.5),.9)}
  if(k==='small'||k==='check'){const s=k==='small'?.5:1,seam=[];for(let j=0;j<h/s;j++)for(let i=0;i<w/s;i++){const c=k==='check'?(i+j)%2?'#F4FBF8':'#BFDFD6':(i%4===0&&j%4===0)?'#7CCBC4':S()<.3?dk(col,.05):lt(col,S()*.3);quad(x,a+i*s,b+j*s,a+i*s+s,b+j*s+s,c,0)}for(let i=0;i<=w/s;i++)seam.push([a+i*s,b,a+i*s,b+h]);for(let j=0;j<=h/s;j++)seam.push([a,b+j*s,a+w,b+j*s]);segs(x,seam,k==='small'?'rgba(170,150,110,.5)':'rgba(110,155,145,.45)',.7)}
  if(k==='wood'){for(let j=b*2;j<(b+h)*2;j++){let i=a-S()*3;while(i<a+w){const l=2+S()*3,q=S();quad(x,i,j/2,i+l,j/2+.5,q<.5?lt(col,q*.35):dk(col,(q-.5)*.22),0);line(x,al(dk(col,.4),.45),.6);x.beginPath();for(let g=0;g<2;g++){const u=i+.2+S()*l*.5,v=j/2+.13+g*.2;x.moveTo(...P(u,v));x.lineTo(...P(u+.5+S()*l*.4,v))}line(x,al(dk(col,.35),.22),.6);x.beginPath();x.moveTo(...P(i+.05,j/2+.045));x.lineTo(...P(i+l-.05,j/2+.045));line(x,'rgba(255,255,255,.16)',.7);i+=l}}}
  if(k==='carpet'){x.beginPath();for(let i=0;i<620;i++){const p=P(a+S()*w,b+S()*h);x.moveTo(p[0],p[1]);x.lineTo(p[0]+1.6,p[1]-1.4)}line(x,'rgba(255,255,255,.24)',.8);x.beginPath();for(let i=0;i<620;i++){const p=P(a+S()*w,b+S()*h);x.moveTo(p[0],p[1]);x.lineTo(p[0]-1.6,p[1]-1.2)}line(x,'rgba(15,95,150,.22)',.8);quad(x,a+.28,b+.28,a+w-.28,b+h-.28,'rgba(0,0,0,0)',4);line(x,'rgba(255,255,255,.75)',2);}
  if(over)over(x)};
/* one floor for each room of the house: map={id:[kind,colour,over]} */
const floors=map=>SN.house.rooms.map(r=>floor(r,map[r.id]));
/* a rug with a border: c inside, c2 the border, fr the colour of its fringe */
function rug(x,a,b,w,h,c,c2,fr){floorShadow(x,a,b,w,h,.12,.05);if(fr){x.beginPath();for(let i=0;i<=h*7;i++){const v=b+i/7;x.moveTo(...P(a,v));x.lineTo(...P(a-.22,v));x.moveTo(...P(a+w,v));x.lineTo(...P(a+w+.22,v))}line(x,fr,1.1)}
  quad(x,a,b,a+w,b+h,c2,3);line(x,dk(c2,.45),.9);quad(x,a+.3,b+.3,a+w-.3,b+h-.3,c,2)}

/* ================= the back walls =================
   L along gy=0, R along gx=0: flat, u in units along the wall, v down from the top. uL(gx), uR(gy): cells to u */
const wall=()=>SN.house.wall,uR=gy=>(wall().L-gy)*U,uL=gx=>gx*U;
const L=(x,f)=>onL(x,0,0,0,WH,f),R=(x,f)=>onR(x,0,wall().L,0,WH,f);
/* tiles over a counter, w long from u */
const tiles=(q,u,w)=>{q.fillStyle='#F7F9FA';q.fillRect(u,48,w,26);q.beginPath();for(let r=0;r<4;r++){const v=48+r*6.5;q.moveTo(u,v);q.lineTo(u+w,v);for(let i=(r%2)*6;i<w;i+=12){q.moveTo(u+i,v);q.lineTo(u+i,v+6.5)}}q.strokeStyle='rgba(120,145,160,.45)';q.lineWidth=.7;q.stroke();const S=SN.rng('ti'+u);q.fillStyle='rgba(47,163,191,.3)';for(let i=0;i<w/16;i++){const r=Math.floor(S()*4);q.fillRect(u+(r%2)*6+Math.floor(S()*(w/12-1))*12+.6,48+r*6.5+.6,10.8,5.3)}q.fillStyle='#D8E2E8';q.fillRect(u,47,w,1.4)};
/* skirting, cornice, the tops of the walls and the shadow in the corner. o: c the white of them, end its two ends (left wall, right wall) */
function trims(x,o={}){const c=o.c||'#FFFDF7',end=o.end||['#F3EADB','#D9CBB8'],th=.35,at=(r,i,z)=>r?P(i,0,z):P(0,i,z);
  for(const r of[0,1]){const len=r?wall().R:wall().L;
    for(const[z0,z1]of[[8,0],[WH,WH-5]]){poly(x,[at(r,0,z0),at(r,len,z0),at(r,len,z1),at(r,0,z1)]);x.fillStyle=c;x.fill();line(x,'rgba(120,95,80,.4)',.6)}x.beginPath();x.moveTo(...at(r,0,6));x.lineTo(...at(r,len,6));line(x,'rgba(120,95,80,.25)',.7);
    const q=r?[P(-th,-th,WH),P(len,-th,WH),P(len,0,WH),P(0,0,WH)]:[P(-th,-th,WH),P(0,0,WH),P(0,len,WH),P(-th,len,WH)];poly(x,q);x.fillStyle=c;x.fill();line(x,'#B7A896',.8);
    const e=r?[P(len,-th,WH),P(len,0,WH),P(len,0),P(len,-th)]:[P(-th,len,WH),P(0,len,WH),P(0,len),P(-th,len)];poly(x,e);x.fillStyle=end[r];x.fill();line(x,'#B7A896',.8)}
  const t=P(0,0,WH);x.fillStyle=grad(x,[-14,0],[14,0],[0,'rgba(90,55,60,0)'],[.5,'rgba(90,55,60,.22)'],[1,'rgba(90,55,60,0)']);x.fillRect(-14,t[1],28,WH)}
/* o: view 'sea'|'garden', cur colour of the curtains, tie, val: only a short striped one on top, n panes, frost */
function win(q,u,v,w,h,o={}){q.fillStyle='rgba(70,45,60,.2)';q.fillRect(u-3,v-2,w+9,h+11);rr(q,u-4,v-4,w+8,h+8,1.5);q.fillStyle='#FFFFFF';q.fill();line(q,'#A8998A',.9);q.save();q.beginPath();q.rect(u,v,w,h);q.clip();
  if(o.frost){q.fillStyle=grad(q,[0,v],[0,v+h],[0,'#E4F6FA'],[1,'#BFE6EE']);q.fillRect(u,v,w,h);q.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<7;i++){q.beginPath();q.arc(u+6+i*13,v+h*.4+(i%3)*9,4+(i%2)*2.5,0,TAU);q.fill()}}
  else{const hz=v+h*.52;q.fillStyle=grad(q,[0,v],[0,hz],[0,'#7CCBF0'],[1,'#D3F1FA']);q.fillRect(u,v,w,h);q.fillStyle='#FFFFFF';for(const[a,b,s]of[[.2,.2,1],[.68,.3,.8]]){q.beginPath();q.arc(u+w*a,v+h*b,4.4*s,0,TAU);q.arc(u+w*a+5*s,v+h*b-2*s,5*s,0,TAU);q.arc(u+w*a+10*s,v+h*b,4*s,0,TAU);q.rect(u+w*a,v+h*b,10*s,4*s);q.fill()}
    q.fillStyle='#79B7A6';q.beginPath();q.moveTo(u+w*.55,hz);q.quadraticCurveTo(u+w*.72,hz-9,u+w*.86,hz-3);q.quadraticCurveTo(u+w*.95,hz-6,u+w+2,hz);q.fill();q.fillStyle=grad(q,[0,hz],[0,v+h],[0,'#2394C2'],[1,'#53CBDC']);q.fillRect(u,hz,w,h);q.strokeStyle='rgba(255,255,255,.75)';q.lineWidth=.9;q.beginPath();for(let i=0;i<9;i++){const a=u+(i*37%w),b=hz+3+(i*5)%(h*.3);q.moveTo(a,b);q.lineTo(a+6,b)}q.stroke();
    q.beginPath();q.moveTo(u+w*.3,hz+2);q.lineTo(u+w*.3,hz-11);q.lineTo(u+w*.3+7,hz+2);q.fillStyle='#FFFFFF';q.fill();
    if(o.view==='garden'){q.fillStyle='#F2DDA6';q.fillRect(u,v+h*.82,w,h);q.fillStyle='#4E9E48';for(let i=0;i<w/7;i++){q.beginPath();q.arc(u+i*7.5,v+h+1,7+(i%3)*1.4,0,TAU);q.fill()}for(let i=0;i<w/12;i++)flower(q,u+5+i*12,v+h-5+(i%2)*2,i%2?'#F45F8A':'#FFFFFF',1.9)}else{q.fillStyle='#F2DDA6';q.beginPath();q.moveTo(u,v+h);q.lineTo(u,v+h*.86);q.quadraticCurveTo(u+w*.5,v+h*.8,u+w,v+h*.93);q.lineTo(u+w,v+h);q.fill()}
    if(o.palm)for(let i=0;i<5;i++)frond(q,u+w*o.palm,v-3,.15+i*.68,24,8,i%2?'#4BAE4E':'#3C9546',.26)}
  shine(q,u,v,w,h,.26);q.restore();const n=o.n||2;q.fillStyle='#FFFFFF';for(let i=1;i<n;i++)q.fillRect(u+w*i/n-1.4,v,2.8,h);q.fillStyle='rgba(120,100,90,.35)';for(let i=1;i<n;i++)q.fillRect(u+w*i/n+1.4,v,.7,h);q.strokeStyle='rgba(120,100,90,.55)';q.lineWidth=.7;q.strokeRect(u,v,w,h);
  /* the sill */
  rr(q,u-7,v+h+3,w+14,4.4,1);q.fillStyle='#FFFFFF';q.fill();line(q,'#A8998A',.8);q.fillStyle='rgba(120,95,80,.25)';q.fillRect(u-6,v+h+7.6,w+12,2);
  if(o.val){const k=Math.round(w/8);for(let i=0;i<=k;i++){const a=u-4+i*(w+8)/(k+1),b=(w+8)/(k+1);q.beginPath();q.moveTo(a,v-6);q.lineTo(a+b,v-6);q.lineTo(a+b,v+9);q.quadraticCurveTo(a+b/2,v+14.5,a,v+9);q.closePath();q.fillStyle=i%2?'#FFFFFF':o.val;q.fill()}q.strokeStyle='rgba(90,40,30,.45)';q.lineWidth=.7;q.beginPath();for(let i=0;i<=k;i++){const a=u-4+i*(w+8)/(k+1),b=(w+8)/(k+1);q.moveTo(a,v+9);q.quadraticCurveTo(a+b/2,v+14.5,a+b,v+9)}q.stroke();rr(q,u-6,v-8,w+12,3,1.4);q.fillStyle='#A8683A';q.fill()}
  if(o.cur){const c=o.cur,W=o.cw||17,bot=o.len||h+18;for(const s of[0,1]){const a=s?u+w+7:u-7,d=s?-1:1;q.beginPath();q.moveTo(a,v-8);q.lineTo(a+d*W*1.25,v-8);q.quadraticCurveTo(a+d*W*1.1,v+h*.45,a+d*W*.45,v+h*.62);q.quadraticCurveTo(a+d*W*.75,v+h*.8,a+d*W*.8,v-8+bot);q.lineTo(a-d*2,v-8+bot);q.closePath();q.fillStyle=grad(q,[a,0],[a+d*W,0],[0,dk(c,.12)],[.35,lt(c,.25)],[.6,c],[.8,lt(c,.18)],[1,dk(c,.12)]);q.fill();line(q,dk(c,.5),.8);q.beginPath();for(const t of[.3,.62,.9]){q.moveTo(a+d*W*t,v-7);q.quadraticCurveTo(a+d*W*t*.95,v+h*.4,a+d*W*(.1+t*.32),v+h*.6);q.lineTo(a+d*W*t*.7,v-9+bot)}line(q,al(dk(c,.4),.4),.8);rr(q,a+(s?-W*.55:-1),v+h*.59,W*.55+1,3.6,1.5);q.fillStyle=o.tie||'#F2B632';q.fill();line(q,dk(o.tie||'#F2B632',.5),.6)}
    rr(q,u-14,v-11,w+28,3.4,1.7);q.fillStyle='#A8683A';q.fill();line(q,'#5b3b28',.7);for(const a of[u-14,u+w+14]){q.beginPath();q.arc(a,v-9.3,3,0,TAU);q.fillStyle='#D79A5B';q.fill();line(q,'#5b3b28',.7)}}}
/* a picture on the wall: n which one */
function art(q,u,v,w,h,n,fr='#8A5A3A'){q.fillStyle='rgba(60,35,50,.22)';q.fillRect(u+1.5,v+2,w+2,h+2);q.fillStyle=fr;q.fillRect(u,v,w,h);line(q,dk(fr,.55),.8);q.fillStyle=lt(fr,.35);q.fillRect(u+.8,v+.8,w-1.6,1);const m=2.6;q.fillStyle='#FFFDF7';q.fillRect(u+m,v+m,w-2*m,h-2*m);const a=u+m+1.8,b=v+m+1.8,W=w-2*m-3.6,G=h-2*m-3.6;q.save();q.beginPath();q.rect(a,b,W,G);q.clip();
  if(n===0){q.fillStyle=grad(q,[0,b],[0,b+G],[0,'#FFB45C'],[.55,'#FFE0A0'],[.56,'#2E8FC4'],[1,'#1E6A9E']);q.fillRect(a,b,W,G);el(q,a+W*.7,b+G*.5,G*.16,G*.16,'#FFF4C8');q.fillStyle='#FFF4C8';for(let i=0;i<4;i++)q.fillRect(a+W*(.66-i*.02),b+G*(.62+i*.1),W*(.1+i*.03),1);q.fillStyle='#FFFFFF';q.beginPath();q.moveTo(a+W*.36,b+G*.16);q.lineTo(a+W*.36,b+G*.66);q.lineTo(a+W*.14,b+G*.66);q.fill();q.fillStyle='#E3452F';q.beginPath();q.moveTo(a+W*.4,b+G*.26);q.lineTo(a+W*.4,b+G*.66);q.lineTo(a+W*.55,b+G*.66);q.fill();q.fillStyle='#5B3A2E';q.beginPath();q.moveTo(a+W*.1,b+G*.7);q.lineTo(a+W*.6,b+G*.7);q.lineTo(a+W*.52,b+G*.83);q.lineTo(a+W*.18,b+G*.83);q.fill()}
  if(n===1){q.fillStyle='#FBE9CF';q.fillRect(a,b,W,G);el(q,a+W*.32,b+G*.4,G*.3,G*.3,'#E9702F');q.fillStyle='#2FA3BF';q.beginPath();q.moveTo(a+W*.35,b+G);q.lineTo(a+W*.65,b+G*.2);q.lineTo(a+W,b+G);q.fill();q.fillStyle='#F2B632';q.fillRect(a+W*.62,b+G*.08,W*.26,G*.26);q.strokeStyle='#3B2A33';q.lineWidth=1.2;q.beginPath();q.moveTo(a+W*.05,b+G*.85);q.quadraticCurveTo(a+W*.4,b+G*.5,a+W*.95,b+G*.62);q.stroke()}
  if(n===2){q.fillStyle='#BFE3DA';q.fillRect(a,b,W,G);q.fillStyle='#E9C48C';q.fillRect(a,b+G*.76,W,G);q.fillStyle='#2E6FD0';rr(q,a+W*.4,b+G*.56,W*.2,G*.3,2);q.fill();for(const[i,j,c]of[[.3,.36,'#F45F8A'],[.5,.2,'#FFD34E'],[.7,.36,'#FFFFFF'],[.42,.44,'#E9702F'],[.6,.46,'#F45F8A']]){q.beginPath();q.moveTo(a+W*.5,b+G*.6);q.lineTo(a+W*i,b+G*j);line(q,'#2F9E62',.9);flower(q,a+W*i,b+G*j,c,Math.min(W,G)*.11)}}
  if(n===3){q.fillStyle=grad(q,[0,b],[0,b+G],[0,'#A6D8F2'],[1,'#EAF6E6']);q.fillRect(a,b,W,G);q.fillStyle='#8AA2C8';q.beginPath();q.moveTo(a,b+G*.7);q.lineTo(a+W*.3,b+G*.2);q.lineTo(a+W*.55,b+G*.7);q.fill();q.fillStyle='#6C86B4';q.beginPath();q.moveTo(a+W*.35,b+G*.72);q.lineTo(a+W*.68,b+G*.3);q.lineTo(a+W,b+G*.72);q.fill();q.fillStyle='#FFFFFF';q.beginPath();q.moveTo(a+W*.3,b+G*.2);q.lineTo(a+W*.22,b+G*.34);q.lineTo(a+W*.3,b+G*.31);q.lineTo(a+W*.37,b+G*.35);q.fill();q.fillStyle='#6DBB55';q.fillRect(a,b+G*.68,W,G);q.fillStyle='#3C8443';for(let i=0;i<7;i++){q.beginPath();q.arc(a+W*i/6,b+G*.82,G*.1,0,TAU);q.fill()}}
  if(n===4){q.fillStyle='#FFFFFF';q.fillRect(a,b,W,G);q.lineCap='round';q.strokeStyle='#F2B632';q.lineWidth=1.4;q.beginPath();q.arc(a+W*.8,b+G*.22,G*.12,0,TAU);q.stroke();q.strokeStyle='#E3452F';q.strokeRect(a+W*.16,b+G*.48,W*.32,G*.34);q.beginPath();q.moveTo(a+W*.1,b+G*.48);q.lineTo(a+W*.32,b+G*.22);q.lineTo(a+W*.54,b+G*.48);q.stroke();q.strokeStyle='#2F9E62';q.beginPath();q.moveTo(a,b+G*.86);q.lineTo(a+W,b+G*.86);q.stroke();q.strokeStyle='#2E6FD0';q.beginPath();q.arc(a+W*.72,b+G*.54,1.8,0,TAU);q.moveTo(a+W*.72,b+G*.6);q.lineTo(a+W*.72,b+G*.76);q.moveTo(a+W*.62,b+G*.66);q.lineTo(a+W*.82,b+G*.66);q.stroke()}
  q.restore();q.strokeStyle='rgba(60,40,40,.35)';q.lineWidth=.6;q.strokeRect(a,b,W,G)}
/* the shade a board throws on the right wall */
const boardShade=(x,a,z,w)=>{poly(x,[P(a,0,z),P(a+w,0,z),P(a+w+.1,0,z-6),P(a+.1,0,z-6)]);x.fillStyle='rgba(70,45,60,.16)';x.fill()};
/* the dark line where the walls meet the floor */
function foot(x){const{L:l,R:r}=wall(),strip=(a,b,n)=>{poly(x,a);x.fillStyle=grad(x,b,n,[0,'rgba(80,40,50,.30)'],[1,'rgba(80,40,50,0)']);x.fill()};strip([P(0,0),P(r,0),P(r,.9),P(0,.9)],P(10,0),[P(10,0)[0]-9,P(10,0)[1]+18]);strip([P(0,0),P(0,l),P(.9,l),P(.9,0)],P(0,10),[P(0,10)[0]+9,P(0,10)[1]+18]);}
/* sun through a window: n strips; right: from the right wall, else from the left; k how far it leans */
const sun=(x,a,b,w,d,k,n,right)=>{for(let i=0;i<n;i++){const g=.08;if(right){const u=a+i*w/n,e=w/n-g;poly(x,[P(u,b),P(u+e,b),P(u+e+k,b+d),P(u+k,b+d)])}else{const u=b+i*d/n,e=d/n-g;poly(x,[P(a,u),P(a,u+e),P(a+w,u+e+k),P(a+w,u+k)])}x.fillStyle='rgba(255,250,215,.26)';x.fill()}};

/* ================= contact shadows ================= */
/* how far the shadow keeps inside the footprint; a house adds its own kinds */
const inset={chair:.18,plant:.2,bin:.22,coatstand:.2,stool:.18,toilet:.12,table:.1,coffeetable:.08,basket:.1,sidetable:.1,ironboard:.15};
const shade=k=>function shade(x){SN.house.f.forEach((f,i)=>{if(i%4!==k||f.open)return;const n=inset[f.kind]||0;if(f.kind==='piano'){const p=(a,b,w,d,s)=>f.w<f.d?floorShadow(x,f.x+b,f.y+a,d,w,s):floorShadow(x,f.x+a,f.y+b,w,d,s);p(.1,.1,2.8,1.1);p(1.2,1,1.7,.9,.2);return}floorShadow(x,f.x+n,f.y+n,f.w-2*n,f.d-2*n)})};
/* all of them, in four steps */
const shades=[0,1,2,3].map(shade);
function kerbShade(x){for(const[a,l,p,q]of SN.house.low){if(a==='x')quad(x,l+.1,p,l+.5,q+.25,'rgba(70,40,55,.15)',0);else quad(x,p,l+.1,q+.25,l+.4,'rgba(70,40,55,.13)',0)}}

/* ================= the world picture of the present house ================= */
/* a kerb run, one box: k={x,y,w,d,h}, in units of the house (no origin of its own). Painted live in every frame, so flat colours and
   what is computed is kept on k */
const kerb=({side,right,top,line})=>(x,k)=>{if(!k.g){const f=SN.iso.face,a=[k.x,k.y,0,k.w,k.d,k.h];k.g=[f.sil(...a),f.R(...a),f.top(...a)]}
  const[s,r,t]=k.g,lay=p=>{x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)x.lineTo(p[i][0],p[i][1]);x.closePath()};
  lay(s);x.fillStyle=side;x.fill();x.strokeStyle=line;x.lineWidth=1.2;x.lineJoin='round';x.stroke();lay(r);x.fillStyle=right;x.fill();lay(t);x.fillStyle=top;x.fill()};

/* A canvas only notes down what is drawn and paints it later, all at once: half a second in one go. So each step ends by asking for one
   pixel (of a small copy, the big picture itself stays where it is): then it has really been painted, and prepare() can count its time */
let dot=null;const done=x=>{if(!dot){const c=document.createElement('canvas');c.width=c.height=1;dot=c.getContext('2d',{willReadFrequently:true})}dot.drawImage(x.canvas,0,0,1,1,0,0,1,1);dot.getImageData(0,0,1,1)};
/* a house: steps(stage) -> its painters, asked when they are needed; kerb(x,k), or colours for the one above; live(x,S,clock); light: its own hours of the day (render.js);
   stages: which worlds it has (the ship: river, pier, lock), the first one is the usual one; ways(x,S,clock): what opens and shuts in the world, in every frame, also on a slow phone;
   air(x,S,clock): weather over the house, under the signs. stage: which world is wanted; render.js paints it anew when it changes */
const all={},now=()=>{const h=all[SN.house.id],k=stage();if(!h.list||h.of!==k){h.of=k;h.list=h.steps(k).map(f=>x=>{x.save();f(x);x.restore();done(x)})}return h};
const stage=()=>{const h=all[SN.house.id];return h.stages?h.stages.includes(h.stage)?h.stage:h.stages[0]:null};
SN.shell={add(id,o){all[id]={steps:o.steps,kerb:typeof o.kerb==='function'?o.kerb:kerb(o.kerb),live:o.live||null,light:o.light||null,ways:o.ways||null,air:o.air||null,stages:o.stages||null,stage:null}},
  get steps(){return now().list},get live(){return now().live},get light(){return now().light},get ways(){return now().ways},get air(){return now().air},get stage(){return stage()},set stage(v){all[SN.house.id].stage=v||null},kerb:(x,k)=>all[SN.house.id].kerb(x,k)};

SN.kit={U,WH,oval,smooth,line,prism,cyl,ball,soft,leaf,frond,bush,flower,cush,flat,paper,book,mug,spilt,plate,crumbs,wrap,sock,vase,shine,steam,
  quad,segs,blot,lounger,parasol,pot,palm,hedge,bed,tree,lantern,floor,floors,rug,L,R,uL,uR,tiles,trims,win,art,boardShade,foot,sun,inset,shades,kerbShade};
})(globalThis.SN=globalThis.SN||{});
