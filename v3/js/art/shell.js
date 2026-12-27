/* What never moves: garden, floors, rugs, back walls and what hangs there, contact shadows; and the kerbs.
   At the top SN.kit: brushes shared with furn-a.js and furn-b.js.
   SN.shell.steps: the world picture as a list of painters fn(x), each of them well under 30 ms, so that nothing stalls while it is painted.
   All of them draw in units of the house: X -640..820, Y -230..700.
   Things in the garden in front of the house: h units high means at least h/24+.2 cells away from the kerb, or the kerb cuts them. */
(function(SN){'use strict';
const{lt,dk,al,mix,grad,poly,rr,el,box,onL,onR,onT,floorShadow}=SN.iso,P=SN.P,H=SN.house,WH=108,TAU=Math.PI*2,U=33.94;

/* ================= brushes ================= */
/* a plan in cells: the oval, and a polygon with soft corners */
const oval=(a,b,rx,ry,n=28)=>{const p=[];for(let i=0;i<n;i++)p.push([a+Math.cos(i/n*TAU)*rx,b+Math.sin(i/n*TAU)*ry]);return p};
const smooth=(pts,n=5)=>{const o=[],k=pts.length;for(let i=0;i<k;i++){const a=pts[i],b=pts[(i+1)%k],c=pts[(i+2)%k],p=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=[(b[0]+c[0])/2,(b[1]+c[1])/2];for(let j=0;j<n;j++){const t=j/n,u=1-t;o.push([u*u*p[0]+2*u*t*b[0]+t*t*q[0],u*u*p[1]+2*u*t*b[1]+t*t*q[1]])}}return o};
const line=(x,c,w=.9)=>{x.strokeStyle=c;x.lineWidth=w;x.lineJoin='round';x.lineCap='round';x.stroke()};
/* any plan, extruded: pts in cells, z bottom, h height, taper: how much narrower the bottom is (0..1) round its middle. o: c, top, line, gloss */
function prism(x,pts,z,h,o={}){const c=o.c||'#cccccc',n=pts.length,T=o.top||lt(c,.3),k=1-(o.taper||0);let mx=0,my=0,A=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];mx+=a[0]/n;my+=a[1]/n;A+=a[0]*b[1]-b[0]*a[1]}
  const s=A<0?-1:1,up=pts.map(p=>P(p[0],p[1],z+h)),lo=pts.map(p=>P(mx+(p[0]-mx)*k,my+(p[1]-my)*k,z)),vis=[],L=lt(c,.1);
  for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];let nx=(b[1]-a[1])*s,ny=-(b[0]-a[0])*s;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;vis[i]=nx+ny>.02;if(!vis[i])continue;const j=(i+1)%n,t=SN.clamp(.5+(nx-ny)*.5,0,1),f=mix(L,dk(c,.24),Math.round(t*20)/20);
    x.beginPath();x.moveTo(...up[i]);x.lineTo(...up[j]);x.lineTo(...lo[j]);x.lineTo(...lo[i]);x.closePath();x.fillStyle=f;x.fill();x.strokeStyle=f;x.lineWidth=.5;x.stroke()}
  if(o.line!==0){x.beginPath();for(let i=0;i<n;i++)if(vis[i]){const j=(i+1)%n;if(!vis[(i+n-1)%n]){x.moveTo(...up[i]);x.lineTo(...lo[i])}x.lineTo(...lo[j]);if(!vis[j])x.lineTo(...up[j])}line(x,o.line||dk(c,.62),o.lw||.9)}
  poly(x,up);x.fillStyle=T;x.fill();if(o.line!==0){line(x,o.line||dk(c,.62),o.lw||.9)}
  if(o.lit!==0){x.beginPath();let on=0;for(let i=0;i<n;i++)if(vis[i]){const j=(i+1)%n;if(!on){x.moveTo(up[i][0],up[i][1]+1);on=1}x.lineTo(up[j][0],up[j][1]+1)}else on=0;line(x,'rgba(255,255,255,.6)',.9)}}
/* round body: r0 cells at the bottom, r1 at the top; o: c, top, open (hollow, its inside colour), line */
function cyl(x,gx,gy,z,r0,h,r1=r0,o={}){const c=o.c||'#cccccc',[X,Y]=P(gx,gy,z),a=r0*U,b=r1*U,m=Math.max(a,b);x.beginPath();x.moveTo(X-b,Y-h);x.lineTo(X-a,Y);x.ellipse(X,Y,a,a/2,0,Math.PI,0,true);x.lineTo(X+b,Y-h);x.closePath();
  x.fillStyle=grad(x,[X-m,0],[X+m,0],[0,lt(c,.12)],[.3,lt(c,.28)],[.62,c],[1,dk(c,.26)]);x.fill();if(o.line!==0)line(x,o.line||dk(c,.6),o.lw||.8);
  if(b>.5){x.beginPath();x.ellipse(X,Y-h,b,b/2,0,0,TAU);x.fillStyle=o.top||lt(c,.35);x.fill();if(o.line!==0)line(x,o.line||dk(c,.6),o.lw||.8);
    if(o.open){x.beginPath();x.ellipse(X,Y-h+.4,b*.8,b*.38,0,0,TAU);x.fillStyle=o.open;x.fill()}}}
const ball=(x,X,Y,r,c,o=0)=>{x.beginPath();x.arc(X,Y,r,0,TAU);const g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.1,X,Y,r*1.05);g.addColorStop(0,lt(c,.55));g.addColorStop(.45,c);g.addColorStop(1,dk(c,.22));x.fillStyle=g;x.fill();if(!o)line(x,dk(c,.6),.7)};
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
  const g=x.createRadialGradient(-a*.3,-b*.4,1,0,0,Math.max(a,b)*1.5);g.addColorStop(0,lt(c,.38));g.addColorStop(.5,c);g.addColorStop(1,dk(c,.26));x.fillStyle=g;x.fill();x.save();x.clip();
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
SN.kit={U,oval,smooth,line,prism,cyl,ball,soft,leaf,frond,bush,flower,cush,flat,paper,book,mug,spilt,plate,crumbs,wrap,sock,vase,shine,steam};

/* ================= the world outside ================= */
const quad=(x,a,b,c,d,col,r)=>{poly(x,[P(a,b),P(c,b),P(c,d),P(a,d)],r);x.fillStyle=col;x.fill()};
const segs=(x,l,col,w)=>{x.beginPath();for(const s of l){x.moveTo(...P(s[0],s[1]));x.lineTo(...P(s[2],s[3]))}line(x,col,w)};
const blot=(x,gx,gy,r,a=.2)=>{const p=P(gx,gy);x.beginPath();x.ellipse(p[0]+r*8,p[1]+r*2,r*U,r*U*.46,0,0,TAU);x.fillStyle=`rgba(30,60,50,${a})`;x.fill()};

function sea(x){const R=SN.rng('sea');x.fillStyle=grad(x,[-400,-230],[-200,330],[0,'#2E9CCB'],[.45,'#38B4D4'],[1,'#5AD0DC']);x.fillRect(-640,-230,860,440);x.fillRect(300,-230,520,270);
  const wave=(n,col,w,f)=>{x.beginPath();for(let i=0;i<n;i++){const p=f(),l=8+R()*14;x.moveTo(p[0],p[1]);x.quadraticCurveTo(p[0]+l*.5,p[1]-4.5,p[0]+l,p[1]);x.quadraticCurveTo(p[0]+l*1.4,p[1]-3,p[0]+l*1.75,p[1]-.5)}line(x,col,w)},left=()=>P(-10.5-R()*18,-24+R()*54),right=()=>P(R()*40-2,-21-R()*12);
  wave(90,'rgba(20,110,160,.28)',1.6,left);wave(70,'rgba(255,255,255,.55)',1.5,left);wave(30,'rgba(255,255,255,.55)',1.5,right);
  /* boats */
  for(const[X,Y,s,c]of[[-470,-95,1,'#E9702F'],[-255,-165,.7,'#C2433C'],[735,-190,.85,'#2E6FD0']]){x.save();x.translate(X,Y);x.scale(s,s);el(x,4,7,30,5,'rgba(255,255,255,.4)');x.beginPath();x.moveTo(-1,-46);x.lineTo(-1,-3);x.lineTo(-22,-3);x.quadraticCurveTo(-8,-20,-1,-46);x.fillStyle='#FFFFFF';x.fill();line(x,'#5B7488',.9);x.beginPath();x.moveTo(2,-40);x.quadraticCurveTo(18,-20,20,-4);x.lineTo(2,-4);x.closePath();x.fillStyle=c;x.fill();line(x,dk(c,.5),.9);x.beginPath();x.moveTo(-24,0);x.lineTo(24,0);x.quadraticCurveTo(18,9,8,9);x.lineTo(-14,9);x.quadraticCurveTo(-22,7,-24,0);x.fillStyle='#FFF8EC';x.fill();line(x,'#5B4638',.9);x.fillStyle=c;x.fillRect(-20,3,40,1.8);x.restore()}
  /* gulls */
  x.beginPath();for(const[X,Y,s]of[[-380,20,1],[-350,8,.8],[-560,40,.9],[640,-150,.8],[610,-168,.7],[-140,-190,.8]]){x.moveTo(X-8*s,Y-3*s);x.quadraticCurveTo(X-4*s,Y-7*s,X,Y);x.quadraticCurveTo(X+4*s,Y-7*s,X+8*s,Y-3*s)}line(x,'#4F6D80',2.6);line(x,'#FFFFFF',1.7)}

/* the shore runs along gx=-8 and gy=-17.5, with a round corner */
const shore=(k,R,seed)=>{const p=[];for(let j=44;j>=-10;j-=1.5)p.push([-8.4-k+Math.sin(j*.9+seed)*.28,j]);p.push([-8.2-k,-13],[-7.4-k*.9,-15.4-k*.4],[-5.6-k*.5,-17-k*.8],[-3,-17.8-k]);for(let i=-1;i<46;i+=1.5)p.push([i,-17.8-k+Math.sin(i*.8+seed)*.28]);return p};
const land=(x,k,col,seed=0)=>{const s=shore(k,0,seed);x.beginPath();x.moveTo(...P(...s[0]));for(let i=1;i<s.length-1;i++)x.quadraticCurveTo(...P(...s[i]),...P((s[i][0]+s[i+1][0])/2,(s[i][1]+s[i+1][1])/2));/* only a band along the water: the rest is covered anyway */for(const p of[[46,-14.8],[-2,-14.8],[-2,-2.2],[-5.6,-2.2],[-5.6,44]])x.lineTo(...P(...p));x.closePath();if(col){x.fillStyle=col;x.fill()}};
function beach(x){const R=SN.rng('sand');land(x,1.5,'rgba(150,235,235,.45)',1);land(x,.75,'rgba(255,255,255,.75)',2);land(x,.5,'#7FDDE0',2);land(x,.18,'rgba(255,255,255,.9)',.4);land(x,0,'#E3C78C');land(x,-.5,'#F2DDA6',.7);x.save();x.clip();x.beginPath();for(let i=0;i<420;i++){const p=i%3?P(-8+R()*2.4,R()*44-14):P(R()*42-6,-17.4+R()*2.8);x.rect(p[0],p[1],1.6,1)}x.fillStyle='rgba(150,110,60,.4)';x.fill();
  /* shells, a star, tracks */
  x.beginPath();for(let i=0;i<16;i++){const p=P(-6.9+Math.sin(i*.7)*.25+(i%2)*.24,-4+i*.62);x.moveTo(p[0]+2,p[1]);x.ellipse(p[0],p[1],2,1.1,.5,0,TAU)}x.fillStyle='rgba(160,115,60,.5)';x.fill();
  for(const[a,b,c]of[[-7.3,3.2,'#F08A6A'],[-7,8.4,'#FFFFFF'],[4,-16.7,'#F7B8A8'],[24,-16.6,'#FFFFFF']]){const p=P(a,b);el(x,p[0],p[1],3,2,c);line(x,'#8a6a4a',.6)}
  const s=P(-6.9,11.4);x.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.57,r=i%2?2.2:5.4;x[i?'lineTo':'moveTo'](s[0]+Math.cos(a)*r,s[1]+Math.sin(a)*r*.6)}x.closePath();x.fillStyle='#F0703F';x.fill();line(x,'#7a3018',.8);x.restore()}

/* lawn: everything between the beach and the terrace, and all in front */
const lawnPath=x=>poly(x,[P(-5.8,-2.4),P(48,-2.4),P(48,46),P(-5.8,46)]);
function lawn(x){lawnPath(x);x.fillStyle='#8CC75A';x.fill();line(x,'#5E9A3E',1.4);x.save();x.clip();for(let j=-2;j<46;j+=4)quad(x,-6,j,48,j+2,'#9AD367',0);x.restore()}
function grass(x){const R=SN.rng('lawn');lawnPath(x);x.clip();
  x.beginPath();for(let i=0;i<950;i++){const f=i%5,g=f<2?P(R()*42-6,20+R()*24):f<4?P(28+R()*18,R()*34-2):P(-6+R()*5.5,R()*24-3);x.moveTo(g[0]-1.8,g[1]-2.6);x.lineTo(g[0],g[1]);x.lineTo(g[0]+1.4,g[1]-3.2)}line(x,'rgba(62,130,48,.42)',.8);
  x.beginPath();for(let i=0;i<340;i++){const g=i%2?P(R()*42-6,20+R()*24):P(28+R()*18,R()*34-2);x.moveTo(g[0]-1.4,g[1]-2);x.lineTo(g[0],g[1]);x.lineTo(g[0]+1.6,g[1]-2.4)}line(x,'rgba(235,255,170,.55)',.8);
  for(let i=0;i<60;i++){const g=i%2?P(R()*40-6,23+R()*18):P(31+R()*12,R()*30);el(x,g[0],g[1],1.7,1.4,i%3?'#FFFFFF':'#FFE27A');el(x,g[0],g[1],.6,.5,i%3?'#F2B632':'#E98A2F')}}

function terrace(x){quad(x,-2.3,-15.3,46,.2,'#C9B28C',0);quad(x,-2,-15,46,0,'#EADFC9',0);x.save();x.clip();const R=SN.rng('terrace');for(let i=0;i<130;i++){const a=-2+Math.floor(R()*24)*2,b=-14+Math.floor(R()*7)*2;quad(x,a,b-1,a+2,b+1,R()<.5?'rgba(255,255,255,.35)':'rgba(190,160,115,.2)',0)}
  const l=[];for(let i=-2;i<46;i+=2)l.push([i,-15,i,0]);for(let i=-15;i<=0;i+=2)l.push([-2,i,46,i]);segs(x,l,'rgba(150,125,95,.42)',.8);x.restore()}

function pool(x){const A=5.4,B=-13.6,C=16.2,D=-5.8;floorShadow(x,A,B,C-A,D-B,.16);quad(x,A,B,C,D,'#FFFFFF',12);line(x,'#B9A98F',1);const R=SN.rng('pool');x.save();quad(x,A+.7,B+.7,C-.7,D-.7,'#4CCBE8',9);x.clip();
  /* the far sides of the basin, tiled */
  const side=(p,q)=>{poly(x,[P(...p),P(...q),[P(...q)[0],P(...q)[1]+13],[P(...p)[0],P(...p)[1]+13]]);x.fillStyle='#2E9FCF';x.fill();x.beginPath();for(let i=0;i<36;i++){const t=i/36,a=P(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t);x.moveTo(a[0],a[1]);x.lineTo(a[0],a[1]+13)}line(x,'rgba(255,255,255,.3)',.7)};side([A+.7,B+.7],[C-.7,B+.7]);side([A+.7,B+.7],[A+.7,D-.7]);
  const a=P(A+.7,B+.7),b=P(C-.7,D-.7);x.fillStyle=grad(x,[0,a[1]+13],[0,b[1]],[0,'rgba(20,130,190,.55)'],[.5,'rgba(76,203,232,.1)'],[1,'rgba(190,250,250,.5)']);poly(x,[[P(A+.7,D-.7)[0],P(A+.7,D-.7)[1]+13],[a[0],a[1]+13],[P(C-.7,B+.7)[0],P(C-.7,B+.7)[1]+13],b]);x.fill();
  /* steps in the near corner */
  for(let i=0;i<3;i++)quad(x,A+.7,D-2.6+i*.55,A+2.6-i*.4,D-.7,'rgba(255,255,255,.22)',4);
  /* light on the ground of the pool */
  x.beginPath();for(let i=0;i<46;i++){const p=P(A+1.6+R()*8.5,B+1.8+R()*5),w=7+R()*9;x.moveTo(p[0]-w,p[1]);x.quadraticCurveTo(p[0]-w*.4,p[1]-5,p[0],p[1]-1);x.quadraticCurveTo(p[0]+w*.4,p[1]+4,p[0]+w,p[1]-1)}line(x,'rgba(255,255,255,.55)',1.3);
  /* a rubber ring and a ball */
  const r=P(11,-8.7);el(x,r[0]+3,r[1]+9,19,9,'rgba(10,90,150,.3)');x.beginPath();x.ellipse(r[0],r[1],18,10,0,0,TAU);x.ellipse(r[0],r[1]-1,8.4,4,0,0,TAU,true);x.fillStyle='#FF8FA8';x.fill('evenodd');x.save();x.clip('evenodd');for(let i=0;i<6;i++){x.beginPath();x.moveTo(...r);x.arc(r[0],r[1],26,i*1.047,i*1.047+.5);x.closePath();x.fillStyle='#FFFFFF';x.fill()}x.restore();x.beginPath();x.ellipse(r[0],r[1],18,10,0,0,TAU);x.moveTo(r[0]+8.4,r[1]-1);x.ellipse(r[0],r[1]-1,8.4,4,0,0,TAU);line(x,'#8C3A50',.9);
  x.restore();const p=P(7.4,-9.7);el(x,p[0]+1,p[1]+4,8,3,'rgba(10,90,150,.3)');ball(x,p[0],p[1]-2,7,'#F2B632');x.beginPath();x.arc(p[0],p[1]-2,7,-2.4,.6);x.closePath();x.fillStyle='rgba(47,163,191,.9)';x.fill();
  /* the ladder */
  for(const d of[0,.55]){const p=P(C-.75,-10+d);x.beginPath();x.moveTo(p[0]-9,p[1]+7);x.lineTo(p[0]-9,p[1]-9);x.quadraticCurveTo(p[0]-7,p[1]-15,p[0]-1,p[1]-12);x.lineTo(p[0]+5,p[1]-1);line(x,'#6F8494',3);line(x,'#F4F8FB',1.7)}
  line(x,'rgba(0,0,0,0)',0)}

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

function terraceBack(x){/* flowers and a white railing towards the beach */
  hedge(x,-1.9,-15,1,14.6,11,['#FFFFFF','#FFB3C6']);for(let i=0;i<5;i++)hedge(x,1+i*6.6,-15.2,4.9,.9,12,['#F45F8A','#FFFFFF','#FFB3C6']);for(let i=0;i<6;i++){pot(x,.1+i*6.6,-14.7,'#FFFFFF',13,.4);const p=P(.1+i*6.6,-14.7,20);bush(x,p[0],p[1],11,'#5DB356',i,.95)}}
function terraceMid(x){palm(x,3.4,-13.3,78,1,1);palm(x,18.4,-13.4,84,1.05,2);palm(x,-3.6,-6.4,70,.95,3);palm(x,-4.6,3.6,72,.95,5);
  lounger(x,17.6,-11.2,'#FF8A5C','x');parasol(x,18.6,-9.3,46,'#E9702F','#FFFFFF');lounger(x,17.6,-8.4,'#FF8A5C','x');
  /* a small table with juice */
  const j=P(20.9,-9.2);el(x,j[0]+3,j[1]+1,12,5,'rgba(60,35,50,.2)');cyl(x,20.9,-9.2,0,.06,11,.06,{c:'#D7DDE2'});cyl(x,20.9,-9.2,11,.33,2,.33,{c:'#FFFFFF'});cyl(x,20.8,-9.25,13,.07,7,.1,{c:'#F9A23B'});
  /* towel by the pool, slippers */
  flat(x,3.9,-11.4,0,.12,q=>{q.fillStyle='rgba(60,35,50,.2)';q.fillRect(-.55,-1.2,1.4,2.6);q.fillStyle='#FFFFFF';q.fillRect(-.7,-1.3,1.4,2.6);q.fillStyle='#2FA3BF';for(let i=0;i<5;i++)q.fillRect(-.7,-1.2+i*.52,1.4,.24);q.strokeStyle='#5b7f8c';q.lineWidth=.03;q.strokeRect(-.7,-1.3,1.4,2.6)})}
function terraceFront(x){/* breakfast table between hedge and pool; pots and sun beds at the right end */
  parasol(x,2.2,-8.2,50,'#2FA3BF','#FFFFFF',1.7);const seat=(a,b)=>{floorShadow(x,a,b,.9,.9,.2);for(const[u,v]of[[.08,.72],[.72,.72],[.72,.08]])box(x,a+u,b+v,0,.1,.1,13,{c:'#FFFFFF'});box(x,a,b,13,.9,.9,4,{c:'#58C1D8',r:2.4})};seat(.5,-8.8);cyl(x,2.2,-6.9,0,.3,2,.26,{c:'#DDD6CC'});cyl(x,2.2,-6.9,2,.06,24,.06,{c:'#DDD6CC'});cyl(x,2.2,-6.9,26,.8,2.4,.8,{c:'#FFFFFF',top:'#F3FAFC'});plate(x,1.9,-6.9,28.4,.2);mug(x,2.5,-7.2,28.4,'#E9702F');vase(x,2.4,-6.6,28.4,'#2FA3BF',['#F45F8A','#FFFFFF','#FFD34E'],{h:6,s:.7,w:1.2});seat(2.7,-6.2);
  for(const[a,b]of[[22,-6],[30.4,-7.4],[34,-12]]){pot(x,a,b,'#E9702F',15,.42);const p=P(a,b,14);for(let i=0;i<9;i++)frond(x,p[0],p[1],-1.57+(i-4)*.42,27-Math.abs(i-4)*1.6,4+Math.abs(i-4)*3,i%2?'#4BAE4E':'#3C9546',.3)}
  lounger(x,25.4,-6.6,'#58C1D8','x');lounger(x,25.4,-4.9,'#58C1D8','x')}

/* ---------- in front of the house ---------- */
function bed(x,a,b,w,d,seed,cols){/* flower bed with a stone edge */
  quad(x,a-.14,b-.14,a+w+.14,b+d+.14,'#6f8f4a',6);quad(x,a-.08,b-.08,a+w+.08,b+d+.08,'#F1EBDF',6);line(x,'#A2937F',.9);quad(x,a+.08,b+.08,a+w-.08,b+d-.08,'#7A5238',5);const R=SN.rng('bed'+seed),l=[],n=Math.round(w*d*9);for(let i=0;i<n;i++)l.push([a+.2+R()*(w-.4),b+.2+R()*(d-.4)]);l.sort((p,q)=>p[0]+p[1]-q[0]-q[1]);
  x.beginPath();for(const[p,q]of l){const s=P(p,q);for(let k=-2;k<3;k++){x.moveTo(s[0],s[1]+1);x.quadraticCurveTo(s[0]+k,s[1]-3,s[0]+k*2.4,s[1]-3.6+Math.abs(k)*.8)}}line(x,'#2F7A3A',1.9);line(x,'#5DB356',1);const z=w>d?w:d;l.forEach(([p,q],i)=>{const s=P(p,q,3+R()*3),g=Math.floor(((w>d?p-a:q-b)/z)*cols.length*2)%cols.length;flower(x,s[0],s[1],cols[g],1.9+R()*.8,cols[g]==='#FFD34E'?'#8A5A3A':'#FFE27A')})}
const FL=['#F45F8A','#FFFFFF','#FFD34E','#E9702F','#B48BE6'];
function bedsLeft(x){bed(x,8,21.45,8.6,1.05,1,FL);bed(x,17.6,21.45,10,1.05,2,['#FFFFFF','#E3452F','#FFD34E','#F45F8A'])}
function bedsRight(x){bed(x,28.45,14.2,1.05,6.4,3,['#B48BE6','#FFFFFF','#F45F8A']);bed(x,28.45,.6,1.05,4.6,4,FL);bed(x,28.45,6,1.05,4.2,5,['#FFD34E','#E9702F','#FFFFFF'])}
function path(x){const R=SN.rng('path');/* stone slabs from the door to the drive */
  quad(x,28.12,10.8,37,13.2,'#D8C6A2',0);for(let i=0;i<7;i++)for(let j=0;j<2;j++){const a=28.2+i*1.26,b=10.92+j*1.12+(i%2?.02:0);quad(x,a,b,a+1.16,b+1.02,R()<.5?'#F3EBDA':'#E6DAC3',3);line(x,'#A9977C',.8)}
  /* the drive with a white edge */
  quad(x,36.6,-3,43.4,46,'#F1EBDF',0);quad(x,36.9,-3,43.1,46,'#C9C3C0',0);x.save();x.clip();const l=[];for(let j=-3;j<46;j+=.8)l.push([36.9,j,43.1,j]);x.save();segs(x,l,'rgba(120,108,115,.35)',.7);const m=[];for(let j=-3,r=0;j<46;j+=.8,r++)for(let i=0;i<5;i++)m.push([36.9+i*1.3+(r%2)*.65,j,36.9+i*1.3+(r%2)*.65,j+.8]);segs(x,m,'rgba(120,108,115,.35)',.7);x.restore();x.restore();
  /* stepping stones round the corner */
  for(const[a,b]of[[30.6,14.2],[31,15.5],[31,16.9],[30.8,18.3],[30.6,19.7],[30,21.1],[29,22.4],[27.8,23.4],[26.4,24.1],[24.9,24.5],[23.4,24.6],[21.9,24.6],[20.4,24.5]]){poly(x,smooth(oval(a,b,.52,.42,7).map((p,i)=>[p[0]+Math.sin(i*3+a)*.07,p[1]+Math.cos(i*2+b)*.07]),3).map(p=>P(...p)));x.fillStyle='#EFE6D4';x.fill();line(x,'#8FA060',1)}}
function gate(x){/* balls of box and lamps beside the path */
  for(const[a,b]of[[31,9.6],[30.2,14.1],[34,9.6],[33.2,14.1]]){if(b>14&&a<31)continue;pot(x,a,b,'#FFFFFF',11,.36);const p=P(a,b,20);bush(x,p[0],p[1],11.5,'#58A94E',a+b,1)}
  for(const[a,b]of[[36,9.9],[35.6,14],[31.8,20.4],[18.6,25.4]]){const p=P(a,b);el(x,p[0]+4,p[1]+1,9,4,'rgba(30,60,50,.2)');x.beginPath();x.moveTo(...p);x.lineTo(p[0],p[1]-24);line(x,'#3A4653',3);box(x,a-.14,b-.14,24,.28,.28,9,{c:'#FFE9A8',line:'#3A4653'});box(x,a-.19,b-.19,33,.38,.38,2,{c:'#3A4653'})}}
/* a small open car. It stands along gy */
function car(x){const X=38.6,Y=8.6,c='#E8505B',w=2.3,L=4.9;floorShadow(x,X,Y,w,L,.34);const wheel=(a,b)=>{x.save();x.transform(1,-.5,0,1,...P(a,b,8));el(x,0,0,8.4,8.4,'#33303a');line(x,'#1d1a22',.9);el(x,0,0,5,5,'#E7ECF0');line(x,'#7a828c',.8);x.beginPath();for(let i=0;i<5;i++){x.moveTo(0,0);x.lineTo(Math.cos(i*1.257)*4.6,Math.sin(i*1.257)*4.6)}line(x,'#8b95a0',.9);x.restore()};
  box(x,X,Y,5,w,L,14,{c,r:7,top:lt(c,.22),right:dk(c,.1)});box(x,X+.2,Y+1.05,16,w-.4,2.1,4,{c:'#5A3A33',top:'#7A4B3C',r:3});for(const a of[.3,1.2])box(x,X+a,Y+1.15,18,.8,.35,13,{c:'#F6E7CF',r:4});
  /* windscreen */
  poly(x,[P(X+.16,Y+3.05,19),P(X+w-.16,Y+3.05,19),P(X+w-.3,Y+2.75,32),P(X+.3,Y+2.75,32)],2);x.fillStyle='rgba(190,235,250,.75)';x.fill();line(x,'#F4F7F9',2);line(x,'#6b7782',.6);const s=P(X+.75,Y+2.7,24);el(x,s[0],s[1],4.6,3.4);line(x,'#33303a',1.5);
  wheel(X+w,Y+4);wheel(X+w,Y+.95);
  onL(x,X,Y+L,5,14,q=>{for(const u of[9,w*U-9]){q.beginPath();q.arc(u,5.5,3.6,0,TAU);q.fillStyle='#FFF7D6';q.fill();q.strokeStyle='#8E99A5';q.lineWidth=1.3;q.stroke()}rr(q,19,4,w*U-38,5.5,2.5);q.fillStyle='#3a3540';q.fill();q.strokeStyle='#E7ECF0';q.lineWidth=1.2;q.stroke();rr(q,4,10.5,w*U-8,2.6,1.3);q.fillStyle='#EEF2F5';q.fill();q.strokeStyle='#7a828c';q.lineWidth=.6;q.stroke()});
  onR(x,X+w,Y+L,5,14,q=>{q.beginPath();q.moveTo(64,1.5);q.lineTo(64,10);q.moveTo(100,1.5);q.lineTo(100,10);q.moveTo(46,10.5);q.lineTo(118,10.5);q.strokeStyle='rgba(90,20,30,.55)';q.lineWidth=.8;q.stroke();q.fillStyle='#F4F7F9';q.fillRect(68,4,7,1.5)});flat(x,X+w/2,Y+4.1,19.4,0,q=>{q.fillStyle='rgba(255,255,255,.35)';q.fillRect(-.8,-.5,.32,1)})}
function patio(x){/* the small terrace below the laundry */
  quad(x,.5,19.5,6.5,23.6,'#C9B28C',8);quad(x,.6,19.4,6.4,23.4,'#F6F1E6',8);line(x,'#B9A98F',.9);x.save();x.clip();segs(x,[1,2,3,4,5,6].map(i=>[i+.4,19,i+.4,24]).concat([20.4,21.4,22.4].map(i=>[0,i,7,i])),'rgba(150,125,95,.35)',.7);x.restore();lounger(x,1.3,20.2,'#8FD16A');lounger(x,4.4,20.2,'#8FD16A');cyl(x,3.35,20.9,0,.3,9,.3,{c:'#FFFFFF'});cyl(x,3.2,20.75,9,.07,7,.1,{c:'#F45F8A'});mug(x,3.48,21,9,'#2FA3BF','#7A4A2C',.08)}
function play(x){/* sand pit, slide, ball: the children's corner */
  const s=P(12,26.4);el(x,s[0]+3,s[1]+3,72,37,'rgba(30,70,40,.25)');cyl(x,12,26.4,0,2,6,2,{c:'#C98A4A',top:'#E0AC6A',open:'#F2DDA6'});x.beginPath();x.ellipse(s[0],s[1]-5.4,54,25.5,0,0,TAU);x.fillStyle='#F2DDA6';x.fill();line(x,'#A8804A',.8);x.beginPath();x.ellipse(s[0]-3,s[1]-2,40,17,0,0,TAU);x.fillStyle='#E9CF90';x.fill();
  /* castle, bucket, spade */
  const k=(a,b,r,h)=>cyl(x,a,b,5,r*1.1,h,r,{c:'#E3BE78'});k(11.6,26,.5,9);k(11.2,26.4,.22,14);k(12.1,25.8,.22,14);k(11.75,26.55,.22,14);const f=P(11.75,26.55,19);x.beginPath();x.moveTo(...f);x.lineTo(f[0],f[1]-13);line(x,'#6b4a35',1.2);x.beginPath();x.moveTo(f[0],f[1]-13);x.lineTo(f[0]+9,f[1]-10);x.lineTo(f[0],f[1]-7);x.fillStyle='#E3452F';x.fill();line(x,'#7a2018',.7);
  cyl(x,12.9,26.6,5,.16,8,.22,{c:'#2E6FD0',open:'#E3BE78'});const e=P(12.4,27.3,5);x.beginPath();x.moveTo(e[0]-8,e[1]-3);x.lineTo(e[0]+4,e[1]+1);line(x,'#8a2f1a',3.6);line(x,'#F2B632',2.2);el(x,e[0]+7,e[1]+2,5,2.8,'#E3452F');line(x,'#7a2018',.7);
  /* the slide */
  const q=P(7.6,28.4);el(x,q[0]-6,q[1]+22,58,18,'rgba(30,70,40,.2)');for(const[a,b]of[[7,27],[7,28.1],[8,27],[8,28.1]])box(x,a,b,0,.13,.13,46,{c:'#F2B632'});box(x,6.95,26.95,34,1.25,1.3,3,{c:'#E3452F'});/* the ladder, on the right side */for(const b of[27.12,28.02]){x.beginPath();x.moveTo(...P(9.3,b,0));x.lineTo(...P(8.22,b,36));line(x,'#8a641a',3.4);line(x,'#F2B632',2)}for(let i=0;i<4;i++){const a=9.12-i*.24,z=6+i*8;x.beginPath();x.moveTo(...P(a,27.12,z));x.lineTo(...P(a,28.02,z));line(x,'#7a2018',4);line(x,'#F0705A',2.6)}
  x.beginPath();x.moveTo(...P(7.05,28.3,36));x.bezierCurveTo(...P(7.05,29.4,28),...P(7.05,30.6,8),...P(7.05,32,4));x.lineTo(...P(8.15,32,4));x.bezierCurveTo(...P(8.15,30.6,8),...P(8.15,29.4,28),...P(8.15,28.3,36));x.closePath();x.fillStyle=grad(x,P(7,28.3,36),P(8,32,4),[0,'#5CC7E8'],[1,'#2E9BD0']);x.fill();line(x,'#1C5F86',1);for(const a of[7.05,8.15]){x.beginPath();x.moveTo(...P(a,28.3,40));x.bezierCurveTo(...P(a,29.4,32),...P(a,30.6,12),...P(a,32,7));line(x,'#1C5F86',4);line(x,'#8FE0F5',2.6)}
  /* football */
  const b=P(16.6,28);el(x,b[0]+3,b[1]+1,9,4,'rgba(30,60,40,.25)');ball(x,b[0],b[1]-6,6.6,'#FFFFFF');el(x,b[0],b[1]-6,2.2,2,'#3B2A33');for(const[u,v]of[[-5,-8],[4.6,-9],[-3,-1.2],[4.6,-2.4]])el(x,b[0]+u,b[1]+v,1.4,1.3,'#3B2A33')}
function trees(x){const tree=(a,b,r,c,seed,fr)=>{const p=P(a,b);el(x,p[0]+r*.4,p[1]+4,r*1.2,r*.46,'rgba(30,70,50,.24)');x.beginPath();x.moveTo(p[0]-4,p[1]+1);x.lineTo(p[0]-2.6,p[1]-r);x.lineTo(p[0]+3,p[1]-r);x.lineTo(p[0]+5,p[1]+1);x.closePath();x.fillStyle='#9A6A44';x.fill();line(x,'#53351f',1);bush(x,p[0],p[1]-r*1.55,r,c,seed,.92);if(fr){const R=SN.rng('f'+seed);for(let i=0;i<9;i++){const u=R()*TAU,d=Math.sqrt(R())*r*.75;ball(x,p[0]+Math.cos(u)*d,p[1]-r*1.55+Math.sin(u)*d*.9,3,fr)}}};
  palm(x,33.6,16.6,84,1,7);palm(x,24.6,28.6,80,1,8);palm(x,34,3.4,80,.95,4);tree(1.2,27,30,'#5FB04E',1,'#F9A23B');tree(33.4,7,20,'#6DBB55',2,'#F45F8A');tree(20.4,30.8,24,'#5FB04E',3,'#FFD34E');tree(3.6,32,26,'#6DBB55',4);
  for(const[a,b,r,c,s]of[[28.6,28.4,15,'#58A94E',5],[27.6,29.4,11,'#79C25F',6],[31,25.6,12,'#6DBB55',7],[34.6,18.8,12,'#58A94E',8],[-.2,23,11,'#6DBB55',9],[-2.6,19.6,14,'#58A94E',10],[-4.6,15.6,12,'#79C25F',12],[-4.7,9.6,13,'#58A94E',13],[16.8,32,14,'#58A94E',14]]){const p=P(a,b);el(x,p[0]+4,p[1]+r*.5,r*1.15,r*.5,'rgba(30,70,50,.22)');bush(x,p[0],p[1]-r*.35,r,c,s,.78);if(s%2)for(let i=0;i<7;i++)flower(x,p[0]+Math.cos(i*2.4)*r*.6,p[1]-r*.4+Math.sin(i*2.4)*r*.42,s%3?'#F45F8A':'#FFFFFF',2.2)}}

/* ================= floors ================= */
const FLOOR={kitchen:['tile','#E3B978'],living:['tile','#DDB47E'],hall:['wood','#D2925A'],hallk:['tile','#E3B978'],bath:['small','#F3EBCB'],laundry:['check','#CFE6DF'],passage:['wood','#D2925A'],nursery:['carpet','#38AEE0'],bedroom:['wood','#A98BD6']};
function floor(r){return function floor(x){const[k,col]=FLOOR[r.id],a=r.x0,b=r.y0,w=r.x1-a+1,h=r.y1-b+1,S=SN.rng('floor'+r.id);poly(x,[P(a,b),P(a+w,b),P(a+w,b+h),P(a,b+h)]);x.fillStyle=col;x.fill();x.clip();
  if(k==='tile'){const seam=[],lit=[];for(let j=b;j<b+h;j++)for(let i=a;i<a+w;i++){const q=S();quad(x,i,j,i+1,j+1,q<.25?lt(col,.22):q<.5?dk(col,.07):q<.75?lt(col,.08):col,0);if(q>.6||q<.2){quad(x,i+.12,j+.55,i+.34,j+.88,'rgba(255,255,255,.12)',2)}}
    for(let i=a;i<=a+w;i++){seam.push([i,b,i,b+h]);lit.push([i+.035,b,i+.035,b+h])}for(let j=b;j<=b+h;j++){seam.push([a,j,a+w,j]);lit.push([a,j+.035,a+w,j+.035])}segs(x,lit,'rgba(255,255,255,.28)',.7);segs(x,seam,al(dk(col,.4),.5),.9)}
  if(k==='small'||k==='check'){const s=k==='small'?.5:1,seam=[];for(let j=0;j<h/s;j++)for(let i=0;i<w/s;i++){const c=k==='check'?(i+j)%2?'#F4FBF8':'#BFDFD6':(i%4===0&&j%4===0)?'#7CCBC4':S()<.3?dk(col,.05):lt(col,S()*.3);quad(x,a+i*s,b+j*s,a+i*s+s,b+j*s+s,c,0)}for(let i=0;i<=w/s;i++)seam.push([a+i*s,b,a+i*s,b+h]);for(let j=0;j<=h/s;j++)seam.push([a,b+j*s,a+w,b+j*s]);segs(x,seam,k==='small'?'rgba(170,150,110,.5)':'rgba(110,155,145,.45)',.7)}
  if(k==='wood'){for(let j=b*2;j<(b+h)*2;j++){let i=a-S()*3;while(i<a+w){const l=2+S()*3,q=S();quad(x,i,j/2,i+l,j/2+.5,q<.5?lt(col,q*.35):dk(col,(q-.5)*.22),0);line(x,al(dk(col,.4),.45),.6);x.beginPath();for(let g=0;g<2;g++){const u=i+.2+S()*l*.5,v=j/2+.13+g*.2;x.moveTo(...P(u,v));x.lineTo(...P(u+.5+S()*l*.4,v))}line(x,al(dk(col,.35),.22),.6);x.beginPath();x.moveTo(...P(i+.05,j/2+.045));x.lineTo(...P(i+l-.05,j/2+.045));line(x,'rgba(255,255,255,.16)',.7);i+=l}}}
  if(k==='carpet'){x.beginPath();for(let i=0;i<620;i++){const p=P(a+S()*w,b+S()*h);x.moveTo(p[0],p[1]);x.lineTo(p[0]+1.6,p[1]-1.4)}line(x,'rgba(255,255,255,.24)',.8);x.beginPath();for(let i=0;i<620;i++){const p=P(a+S()*w,b+S()*h);x.moveTo(p[0],p[1]);x.lineTo(p[0]-1.6,p[1]-1.2)}line(x,'rgba(15,95,150,.22)',.8);quad(x,a+.28,b+.28,a+w-.28,b+h-.28,'rgba(0,0,0,0)',4);line(x,'rgba(255,255,255,.75)',2);
    for(const[u,v,s]of[[10.4,16.6,1],[16.9,16.4,.9],[10.2,19.3,.8],[16.6,20.3,.8]])flat(x,u,v,0,-.785,q=>{q.scale(s,s);q.beginPath();q.arc(-.32,.02,.2,0,TAU);q.arc(0,-.1,.28,0,TAU);q.arc(.33,.03,.19,0,TAU);q.rect(-.34,0,.68,.22);q.fillStyle='rgba(255,255,255,.34)';q.fill()})}}}

function rugsA(x){const fringe=(a,b,w,d,c)=>{x.beginPath();for(let i=0;i<=d*7;i++){const v=b+i/7;x.moveTo(...P(a,v));x.lineTo(...P(a-.22,v));x.moveTo(...P(a+w,v));x.lineTo(...P(a+w+.22,v))}line(x,c,1.1)},rug=(a,b,w,h,c,c2,fr)=>{floorShadow(x,a,b,w,h,.12,.05);if(fr)fringe(a,b,w,h,fr);quad(x,a,b,a+w,b+h,c2,3);line(x,dk(c2,.45),.9);quad(x,a+.3,b+.3,a+w-.3,b+h-.3,c,2)};
  /* dining: woven */
  rug(3,2.6,6,4.6,'#DCC7A6','#B08A5E','#EADBC0');quad(x,3.15,2.75,8.85,7.05,'rgba(0,0,0,0)',2);line(x,'#F1E3C6',1);segs(x,[...Array(13)].map((_,i)=>[3.3,3+i*.33,8.7,3+i*.33]),'rgba(140,100,60,.2)',1.1);quad(x,3.6,3.2,8.4,6.6,'rgba(0,0,0,0)',2);line(x,'#A9764A',1.3);
  /* living: blue with diamonds */
  rug(13,2.6,5.6,4,'#8FA6C4','#5F7BA3','#DDE6F1');quad(x,13.15,2.75,18.45,6.45,'rgba(0,0,0,0)',2);line(x,'#C9D8EA',1.1);const dia=(u,v,r,c)=>{poly(x,[P(u-r,v),P(u,v-r),P(u+r,v),P(u,v+r)]);x.fillStyle=c;x.fill()};for(let i=0;i<6;i++)for(let j=0;j<4;j++){const u=13.75+i*.82,v=3.35+j*.83;dia(u,v,.36,(i+j)%2?'#A9BDD6':'#7F98BA');dia(u,v,.15,(i+j)%2?'#E9EFF6':'#F2D9A0')}
  /* round, under the piano */const ring=(r,c,l)=>{poly(x,oval(24.5,6.1,r,r,44).map(p=>P(...p)));x.fillStyle=c;x.fill();if(l)line(x,l,.9)};ring(2.36,'rgba(60,35,50,.16)');ring(2.28,'#2F7D74','#1d4f4a');ring(2.05,'#E9DDBE');ring(1.94,'#4FA397');ring(1.2,'#E9DDBE');ring(1.1,'#3E8E84');x.beginPath();for(let i=0;i<24;i++){const a=i*TAU/24,p=P(24.5+Math.cos(a)*1.56,6.1+Math.sin(a)*1.56);x.moveTo(p[0]+3,p[1]);x.ellipse(p[0],p[1],3,1.6,0,0,TAU)}x.fillStyle='#E9DDBE';x.fill();
  /* hall runner */
  rug(9.3,10.75,11.4,1.5,'#3E8E96','#235E6B','#EBD8B8');quad(x,9.5,10.95,20.5,12.05,'rgba(0,0,0,0)',1);line(x,'#EBC98A',1);for(let i=0;i<14;i++){const u=10+i*.77;dia(u,11.5,.26,'#6FB5B4');dia(u,11.5,.1,'#F3DCA6')}}
function rugsB(x){
  /* parents: thick and creamy */
  floorShadow(x,20,14,7.9,5.4,.12,.05);quad(x,20,14,27.9,19.4,'#7C5BC2',5);line(x,'#47307c',.9);quad(x,20.3,14.3,27.6,19.1,'#F3EDE2',4);const R=SN.rng('fur');x.beginPath();for(let i=0;i<420;i++){const p=P(20.45+R()*7,14.45+R()*4.5);x.moveTo(p[0]-2,p[1]);x.quadraticCurveTo(p[0],p[1]-2.2,p[0]+2,p[1])}line(x,'rgba(170,145,120,.32)',.9);quad(x,20.65,14.65,27.25,18.75,'rgba(0,0,0,0)',4);line(x,'#C9B6E8',1.6);
  /* bath mat, door mat */
  floorShadow(x,2.4,10.6,2.4,1.5,.12,.05);quad(x,2.4,10.6,4.8,12.1,'#F2B632',6);line(x,'#8a641a',.9);x.beginPath();for(let i=0;i<120;i++){const p=P(2.52+R()*2.1,10.72+R()*1.2);x.moveTo(p[0]-1.4,p[1]);x.lineTo(p[0]+.4,p[1]-1.4)}line(x,'rgba(255,255,255,.7)',.9);quad(x,2.62,10.82,4.58,11.88,'rgba(0,0,0,0)',5);line(x,'#FFF1C4',1.3);
  floorShadow(x,25.7,10.9,2,2,.1,.05);quad(x,25.7,10.95,27.6,12.95,'#8f2f2b',3);quad(x,25.88,11.13,27.42,12.77,'#C2433C',2);x.beginPath();for(let i=0;i<9;i++){x.moveTo(...P(26,11.25+i*.175));x.lineTo(...P(27.3,11.25+i*.175))}line(x,'rgba(110,25,25,.4)',1);const h=P(26.65,11.95);x.beginPath();x.moveTo(h[0],h[1]+5);x.bezierCurveTo(h[0]-13,h[1]-1,h[0]-6,h[1]-7,h[0],h[1]-2.4);x.bezierCurveTo(h[0]+6,h[1]-7,h[0]+13,h[1]-1,h[0],h[1]+5);x.fillStyle='#FFE9C4';x.fill();
  /* laundry: a small striped mat */
  quad(x,1.35,14.4,2.45,16.2,'#FFFFFF',3);line(x,'#8ba39c',.7);for(let i=0;i<4;i++)quad(x,1.35,14.55+i*.45,2.45,14.75+i*.45,'#58C1B4',0);
  /* nursery: a cloud, five rounds in one outline. [along the picture, towards us, radius] in cells round its middle */
  flat(x,14,18.3,0,-.785,q=>{const cloud=k=>{q.beginPath();for(const[u,v,r]of[[-1.9,.2,.9],[-.95,-.7,1.2],[.8,-.8,1.4],[2.1,.3,1.15],[.1,.9,1.6]]){q.moveTo(u+r+k,v);q.arc(u,v,r+k,0,TAU)}},fill=(k,c)=>{cloud(k);q.fillStyle=c;q.fill()};
    q.translate(.08,.1);fill(.12,'rgba(20,50,100,.25)');q.translate(-.08,-.1);fill(.04,'#7C6BB0');fill(0,'#CDBDF0');fill(-.2,'#FFF6E4');q.clip();
    q.beginPath();for(let i=0;i<460;i++){const u=R()*6.4-3.2,v=R()*4.7-2.2;q.moveTo(u-.06,v);q.quadraticCurveTo(u,v-.12,u+.06,v)}line(q,'rgba(170,145,120,.34)',.028);
    for(const[u,v,c]of[[-2.15,.6,'#FF8FB1'],[.25,1.9,'#58C1D8'],[1.7,1.05,'#FFC93A']]){q.beginPath();q.arc(u,v,.2,0,TAU);q.fillStyle=c;q.fill();line(q,al(dk(c,.4),.6),.03)}})}

/* ================= the back walls ================= */
const uR=gy=>(19-gy)*U,uL=gx=>gx*U;
const L=(x,f)=>onL(x,0,0,0,WH,f),R=(x,f)=>onR(x,0,19,0,WH,f);          // flat: L along gy=0, R along gx=0; v runs down from the top
const paint=[[0,9,'#F0D9B0'],[9,14,'#8FD3C9'],[14,19,'#F6D79A']],paintR=[[0,12,'#F0D9B0'],[12,28,'#8CCBDD']];
function wallLeft(x){R(x,q=>{for(const[a,b,c]of paint){const u=uR(b),w=(b-a)*U;q.fillStyle=grad(q,[0,0],[0,WH],[0,lt(c,.16)],[1,c]);q.fillRect(u,0,w,WH);
    if(a===0){q.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<w;i+=17)q.fillRect(u+i,0,8.5,WH)}
    if(a===9){q.fillStyle='#F3EADB';q.fillRect(u,0,w,48);q.fillStyle='#FFFFFF';q.fillRect(u,46,w,3.4);q.fillStyle='#4FB3A8';q.fillRect(u,49.4,w,1.6);q.beginPath();for(let v=58;v<WH;v+=8){q.moveTo(u,v);q.lineTo(u+w,v)}for(let i=0,r=0;i<w;i+=11,r++){q.moveTo(u+i,51);q.lineTo(u+i,WH)}q.strokeStyle='rgba(255,255,255,.55)';q.lineWidth=.8;q.stroke();const S=SN.rng('bt');q.fillStyle='rgba(255,255,255,.28)';for(let i=0;i<34;i++)q.fillRect(u+Math.floor(S()*w/11)*11+1,51+Math.floor(S()*7)*8,9.4,6.4)}
    if(a===14){q.fillStyle='rgba(255,255,255,.35)';for(let i=6;i<w;i+=26)q.fillRect(u+i,0,3,WH);q.fillStyle='#FFFDF7';q.fillRect(u,66,w,42);q.fillStyle='#EFE4CF';for(let i=4;i<w;i+=14)q.fillRect(u+i,70,.9,34);q.fillStyle='#E3D3B8';q.fillRect(u,65,w,1.4)}}
  for(const gy of[9,14]){q.fillStyle='#FFFDF7';q.fillRect(uR(gy)-3,0,6,WH);q.fillStyle='rgba(120,95,80,.35)';q.fillRect(uR(gy)+3,0,1,WH);q.fillRect(uR(gy)-4,0,1,WH)}})}
function wallRight(x){L(x,q=>{for(const[a,b,c]of paintR){const u=uL(a),w=(b-a)*U;q.fillStyle=grad(q,[0,0],[0,WH],[0,lt(c,.14)],[1,dk(c,.06)]);q.fillRect(u,0,w,WH);q.fillStyle=a?'rgba(255,255,255,.13)':'rgba(255,255,255,.12)';for(let i=0;i<w;i+=a?22:17)q.fillRect(u+i,0,a?11:8.5,WH)}
  q.fillStyle='#FFFDF7';q.fillRect(uL(12)-3,0,6,WH);q.fillStyle='rgba(90,75,80,.35)';q.fillRect(uL(12)+3,0,1,WH);q.fillRect(uL(12)-4,0,1,WH);
  /* a white dado in the living room */
  q.fillStyle='#F4F7F6';q.fillRect(uL(12)+3,74,16*U-3,34);q.fillStyle='#FFFFFF';q.fillRect(uL(12)+3,72,16*U-3,3);q.strokeStyle='rgba(90,120,140,.35)';q.lineWidth=.8;for(let i=0;i<16;i++){rr(q,uL(12)+8+i*U,79,U-8,18,1);q.stroke()}})}
function trims(x){const at=(r,i,z)=>r?P(i,0,z):P(0,i,z);
  /* tiles over the kitchen counters */
  const tiles=(q,u,w)=>{q.fillStyle='#F7F9FA';q.fillRect(u,48,w,26);q.beginPath();for(let r=0;r<4;r++){const v=48+r*6.5;q.moveTo(u,v);q.lineTo(u+w,v);for(let i=(r%2)*6;i<w;i+=12){q.moveTo(u+i,v);q.lineTo(u+i,v+6.5)}}q.strokeStyle='rgba(120,145,160,.45)';q.lineWidth=.7;q.stroke();const S=SN.rng('ti'+u);q.fillStyle='rgba(47,163,191,.3)';for(let i=0;i<w/16;i++){const r=Math.floor(S()*4);q.fillRect(u+(r%2)*6+Math.floor(S()*(w/12-1))*12+.6,48+r*6.5+.6,10.8,5.3)}q.fillStyle='#D8E2E8';q.fillRect(u,47,w,1.4)};
  L(x,q=>tiles(q,0,8*U));R(x,q=>tiles(q,uR(6),6*U));
  for(const r of[0,1]){const len=r?28:19,th=.35;
    /* skirting, cornice, top, shadow in the corner to the floor */
    for(const[z0,z1,c]of[[8,0,'#FFFDF7'],[WH,WH-5,'#FFFDF7']]){poly(x,[at(r,0,z0),at(r,len,z0),at(r,len,z1),at(r,0,z1)]);x.fillStyle=c;x.fill();line(x,'rgba(120,95,80,.4)',.6)}x.beginPath();x.moveTo(...at(r,0,6));x.lineTo(...at(r,len,6));line(x,'rgba(120,95,80,.25)',.7);
    const q=r?[P(-th,-th,WH),P(len,-th,WH),P(len,0,WH),P(0,0,WH)]:[P(-th,-th,WH),P(0,0,WH),P(0,len,WH),P(-th,len,WH)];poly(x,q);x.fillStyle='#FFFDF7';x.fill();line(x,'#B7A896',.8);
    const e=r?[P(len,-th,WH),P(len,0,WH),P(len,0),P(len,-th)]:[P(-th,len,WH),P(0,len,WH),P(0,len),P(-th,len)];poly(x,e);x.fillStyle=r?'#D9CBB8':'#F3EADB';x.fill();line(x,'#B7A896',.8)}
  const c=P(0,0),t=P(0,0,WH);x.fillStyle=grad(x,[c[0]-14,0],[c[0]+14,0],[0,'rgba(90,55,60,0)'],[.5,'rgba(90,55,60,.22)'],[1,'rgba(90,55,60,0)']);x.fillRect(c[0]-14,t[1],28,WH)}

/* ---------- windows, curtains, pictures ---------- */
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

function windowsLeft(x){R(x,q=>{win(q,uR(2.95),15,1.9*U,34,{val:'#E3452F',view:'sea',palm:.9});win(q,uR(11.5),13,1.9*U,28,{frost:1,n:2});win(q,uR(17.9),14,1.8*U,40,{val:'#F2A93B',view:'garden'});
  /* a roller blind over the bath */
  const u=uR(11.5);rr(q,u-3,9,1.9*U+6,12,1);q.fillStyle='#FFFFFF';q.fill();line(q,'#A8998A',.7);q.fillStyle='#58C1B4';for(let i=0;i<3;i++)q.fillRect(u-3,11+i*3.6,1.9*U+6,1.4);
  /* towels on a rail, behind the tub */
  const r=uR(9.85);q.fillStyle='#8E99A5';q.fillRect(r-2,55,26,1.6);for(const[a,c]of[[0,'#F45F8A'],[12,'#FFFFFF']]){rr(q,r+a,54,10,24,1);q.fillStyle=c;q.fill();line(q,dk(c,.5),.7);q.fillStyle=al(dk(c,.3),.4);q.fillRect(r+a,72,10,2)}
  /* laundry: a broom and a hook with an apron */
  const b=uR(18.55);q.beginPath();q.moveTo(b,34);q.lineTo(b,90);line(q,'#6b4a35',2.8);line(q,'#D79A5B',1.6);q.beginPath();q.moveTo(b-6,88);q.lineTo(b+6,88);q.lineTo(b+8,101);q.lineTo(b-8,101);q.closePath();q.fillStyle='#E3452F';q.fill();line(q,'#7a2018',.8);q.fillStyle='#F2D28A';q.fillRect(b-8,97,16,4)})}
function windowsRight(x){L(x,q=>{win(q,uL(5.9),15,2.1*U,42,{val:'#E3452F',view:'garden',palm:.12,n:2});win(q,uL(14.35),15,3.3*U,58,{cur:'#2FA3BF',tie:'#F2B632',view:'garden',palm:.94,n:3,cw:22,len:84});
  /* the kitchen wall by the plant: paintings of the children, a clock */
  art(q,uL(8.75),20,24,19,4,'#F2B632');art(q,uL(9.7),30,18,22,2,'#E3452F');art(q,uL(9.6),12,20,14,4,'#2E6FD0');
  const c=[uL(11.15),30];q.beginPath();q.arc(c[0]+1.5,c[1]+2,13.5,0,TAU);q.fillStyle='rgba(60,35,50,.2)';q.fill();q.beginPath();q.arc(...c,13,0,TAU);q.fillStyle='#E9702F';q.fill();line(q,'#7a3414',.9);q.beginPath();q.arc(...c,10,0,TAU);q.fillStyle='#FFFFFF';q.fill();q.beginPath();for(let i=0;i<12;i++){const a=i*TAU/12;q.moveTo(c[0]+Math.cos(a)*8,c[1]+Math.sin(a)*8);q.lineTo(c[0]+Math.cos(a)*9.2,c[1]+Math.sin(a)*9.2)}q.moveTo(...c);q.lineTo(c[0]+4.4,c[1]-3);q.moveTo(...c);q.lineTo(c[0]-1,c[1]-7);line(q,'#3B2A33',1.1);
  /* living room */
  art(q,uL(12.45),16,38,30,3,'#D79A5B');art(q,uL(18.25),18,26,32,2,'#FFFFFF');art(q,uL(19.2),14,50,40,1,'#A8683A')})}
function wallThings(x){const cup=(a,b,z,c)=>cyl(x,a,b,z,.07,5,.09,{c,open:dk(c,.4),lw:.6}),jar=(a,b,z,c,h=8)=>{cyl(x,a,b,z,.09,h,.09,{c,lw:.6});cyl(x,a,b,z+h,.095,2,.095,{c:'#A8683A',lw:.6})};
  /* open shelves over the warmer */
  for(const z of[66,84]){floorShadowWall(x,.55,z,2.35);box(x,.5,0,z,2.4,.34,2.4,{c:'#D79A5B'})}
  for(const[i,c]of[[.75,'#2FA3BF'],[1,'#F2B632'],[1.25,'#E3452F'],[1.5,'#2FA3BF']])cup(i,.18,68.4,c);jar(1.95,.18,68.4,'#F6E3B0');jar(2.25,.18,68.4,'#C98A4A');jar(2.55,.18,68.4,'#E3452F',6);
  for(let i=0;i<4;i++){const p=P(.8+i*.13,.12,86.4);x.beginPath();x.ellipse(p[0]+3,p[1]-6,4.6,6.4,.2,0,TAU);x.fillStyle=i%2?'#FFFFFF':'#CFE6F2';x.fill();line(x,'#7C8796',.7)}vase(x,1.75,.18,86.4,'#FFFFFF',['#F45F8A','#FFD34E','#F45F8A'],{h:6,s:.6,w:1});jar(2.15,.18,86.4,'#7DB83A',7);jar(2.5,.18,86.4,'#F2B632',7);
  /* the hood */
  const st='#C9D2DB';box(x,3.55,0,80,.9,.42,28,{c:st});prism(x,[[3.05,0],[4.95,0],[4.95,.62],[3.05,.62]],66,5,{c:st});poly(x,[P(3.05,.62,71),P(4.95,.62,71),P(4.45,.42,81),P(3.55,.42,81)]);x.fillStyle=lt(st,.3);x.fill();line(x,'#5d6b78',.8);poly(x,[P(4.95,.62,71),P(4.95,0,71),P(4.45,0,81),P(4.45,.42,81)]);x.fillStyle=dk(st,.12);x.fill();line(x,'#5d6b78',.8);onL(x,3.05,.62,66,5,q=>{for(const[u,c]of[[8,'#E3452F'],[13,'#46B95A'],[18,'#46B95A']]){q.fillStyle=c;q.fillRect(u,1.7,2.6,1.6)}});
  /* cupboards on the left wall between window and fridge */
  box(x,0,3.25,66,.5,2.6,34,{c:'#5A6675',top:'#8A96A5'});onR(x,.5,5.85,66,34,q=>{for(let i=0;i<3;i++){rr(q,i*29.4+2,2,25.4,30,1.5);q.fillStyle='rgba(255,255,255,.09)';q.fill();q.strokeStyle='rgba(16,22,31,.6)';q.lineWidth=.8;q.stroke();q.fillStyle='#E7ECF0';q.fillRect(i*29.4+6,25,10,1.7)}});
  /* laundry: a board with bottles over the machines */
  box(x,0,14.15,70,.4,1.75,2.4,{c:'#D79A5B'});for(const[b,c,h]of[[14.4,'#2E6FD0',12],[14.75,'#E9702F',10],[15.05,'#FFFFFF',13],[15.4,'#8FD16A',9]]){cyl(x,.2,b,72.4,.1,h,.085,{c,lw:.6});cyl(x,.2,b,72.4+h,.045,3,.045,{c:'#FFFFFF',lw:.6})}box(x,.06,15.55,72.4,.28,.3,7,{c:'#F45F8A'})}
const floorShadowWall=(x,a,z,w)=>{poly(x,[P(a,0,z),P(a+w,0,z),P(a+w+.1,0,z-6),P(a+.1,0,z-6)]);x.fillStyle='rgba(70,45,60,.16)';x.fill()};
function chimney(x){/* the breast over the fireplace, with a painting of the sea */
  box(x,21.25,0,58,2.5,.42,WH-58,{c:'#E9E1D6',top:'#FFFDF7'});onL(x,21.25,.42,58,WH-58,q=>{q.fillStyle='#FFFDF7';q.fillRect(0,0,2.5*U,5);const S=SN.rng('ch');q.strokeStyle='rgba(140,115,95,.4)';q.lineWidth=.7;for(let r=0;r<6;r++)for(let i=0;i<5;i++)if(S()<.6){rr(q,2+i*17+(r%2)*6,7+r*7.4,15,6,1);q.stroke()}art(q,17,9,51,30,0,'#D9A62E')});
  /* books over the desk */
  for(const[z,a,w]of[[64,24.3,2.5],[84,24.8,2.1]]){floorShadowWall(x,a+.05,z,w);box(x,a,0,z,w,.34,2.4,{c:'#A8683A'})}const S=SN.rng('books'),C=['#C2433C','#2FA3BF','#F2B632','#2F9E62','#7C5BC2','#F1E3BE','#E9702F','#2E6FD0'];
  for(const[z,a,b]of[[66.4,24.4,25.75],[86.4,25.6,26.8]])for(let i=a;i<b;){const w=.09+S()*.08;box(x,i,.04,z,w,.24,10+S()*5,{c:C[Math.floor(S()*8)],lw:.6});i+=w+.01}
  const g=P(26.3,.2,66.4);ball(x,g[0],g[1]-7,6,'#3FA7D6');el(x,g[0]-1,g[1]-8,2.6,2,'#7DC36A');el(x,g[0]+2.6,g[1]-4.8,1.7,1.4,'#7DC36A');x.beginPath();x.moveTo(g[0]-3,g[1]);x.lineTo(g[0]+3,g[1]);line(x,'#8A5A3A',2);
  vase(x,25.1,.18,86.4,'#2FA3BF',['#FFFFFF','#FFD34E','#FFFFFF'],{h:7,s:.6,w:1});
  /* a hanging plant in the corner */
  const p=P(27.55,.2,86);x.beginPath();x.moveTo(p[0],p[1]-18);x.lineTo(p[0]-5,p[1]);x.moveTo(p[0],p[1]-18);x.lineTo(p[0]+5,p[1]);line(x,'#8A5A3A',.9);for(let i=0;i<9;i++){const k=(i-4)*2.2,l=12+((i*5)%9)*1.6;x.beginPath();x.moveTo(p[0]+k*.5,p[1]);x.quadraticCurveTo(p[0]+k*1.6,p[1]-4,p[0]+k*1.5,p[1]+l);line(x,'#3C9546',1);for(let j=1;j<4;j++)el(x,p[0]+k*1.5+(j%2?1.4:-1.4),p[1]+l*j/3,2.1,1.5,j%2?'#58B95A':'#7CCB68',.5)}cyl(x,27.55,.2,84,.12,7,.17,{c:'#FFFFFF'})}

/* daylight on the floor, and the dark line where the walls meet it */
function light(x){const strip=(a,b,n)=>{poly(x,a);x.fillStyle=grad(x,b,n,[0,'rgba(80,40,50,.30)'],[1,'rgba(80,40,50,0)']);x.fill()};strip([P(0,0),P(28,0),P(28,.9),P(0,.9)],P(10,0),[P(10,0)[0]-9,P(10,0)[1]+18]);strip([P(0,0),P(0,19),P(.9,19),P(.9,0)],P(0,10),[P(0,10)[0]+9,P(0,10)[1]+18]);
  const sun=(a,b,w,d,k,n,right)=>{for(let i=0;i<n;i++){const g=.08;if(right){const u=a+i*w/n,e=w/n-g;poly(x,[P(u,b),P(u+e,b),P(u+e+k,b+d),P(u+k,b+d)])}else{const u=b+i*d/n,e=d/n-g;poly(x,[P(a,u),P(a,u+e),P(a+w,u+e+k),P(a+w,u+k)])}x.fillStyle='rgba(255,250,215,.26)';x.fill()}};
  sun(14.8,2.7,3.3,3.6,.7,3,1);sun(6.6,1.6,2.1,3.2,.6,2,1);sun(1.4,1.2,3.4,1.9,.7,2,0);sun(2.3,9.6,3,1.9,.6,2,0);sun(1.4,16.3,2.8,1.8,.4,2,0)}

/* how far the shadow keeps inside the footprint */
const IN={chair:.18,plant:.2,bin:.22,coatstand:.2,stool:.18,toilet:.12,table:.1,coffeetable:.08,basket:.1,sidetable:.1,ironboard:.15};
const shadows=x=>{for(const l of[0,1,2,3])shade(l)(x)};
const shade=k=>function shade(x){H.f.forEach((f,i)=>{if(i%4!==k)return;const n=IN[f.kind]||0;if(f.kind==='piano'){floorShadow(x,f.x+.1,f.y+.1,2.8,1.1);floorShadow(x,f.x+1.2,f.y+1,1.7,.9,.2);return}floorShadow(x,f.x+n,f.y+n,f.w-2*n,f.d-2*n)})};
function kerbShade(x){for(const[a,l,p,q]of H.low){if(a==='x')quad(x,l+.1,p,l+.5,q+.25,'rgba(70,40,55,.15)',0);else quad(x,p,l+.1,q+.25,l+.4,'rgba(70,40,55,.13)',0)}}

/* a kerb run, one box: k={x,y,w,d,h}, in units of the house (no origin of its own). Painted live in every frame, so flat colours and
   what is computed is kept on k */
function kerb(x,k){if(!k.g){const f=SN.iso.face,a=[k.x,k.y,0,k.w,k.d,k.h];k.g=[f.sil(...a),f.R(...a),f.top(...a)]}
  const[s,r,t]=k.g,lay=p=>{x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)x.lineTo(p[i][0],p[i][1]);x.closePath()};
  lay(s);x.fillStyle='#EFE7DA';x.fill();x.strokeStyle='#8E7F78';x.lineWidth=1.2;x.lineJoin='round';x.stroke();lay(r);x.fillStyle='#D3C6B4';x.fill();lay(t);x.fillStyle='#FFFDF7';x.fill()}

const list=[sea,beach,lawn,grass,terrace,pool,terraceBack,terraceMid,terraceFront,path,bedsLeft,bedsRight,gate,car,patio,play,trees,...H.rooms.map(floor),rugsA,rugsB,wallLeft,wallRight,trims,windowsLeft,windowsRight,wallThings,chimney,light,kerbShade,...[0,1,2,3].map(shade)];
/* A canvas only notes down what is drawn and paints it later, all at once: half a second in one go. So each step ends by asking for one
   pixel (of a small copy, the big picture itself stays where it is): then it has really been painted, and prepare() can count its time */
let dot=null;const done=x=>{if(!dot){const c=document.createElement('canvas');c.width=c.height=1;dot=c.getContext('2d',{willReadFrequently:true})}dot.drawImage(x.canvas,0,0,1,1,0,0,1,1);dot.getImageData(0,0,1,1)};
const steps=list.map(f=>x=>{x.save();f(x);x.restore();done(x)});
SN.shell={steps,world:x=>{for(const f of steps){x.save();f(x);x.restore()}},shadows,kerb};
})(globalThis.SN=globalThis.SN||{});
