/* Portraits (DESIGN 5): head and shoulders for the gauge, the shop and the cards. One painter; what a person looks like is a config in FACE
   (the villa and the visitors below, the others in houses/<id>/cast.js). Skin, hair and clothes take their colours from LOOK in people.js.
   Units: the eyes lie at y 0, the chin of a grown-up at 80, the picture is 270 wide; the light comes from the upper left. Nothing has an outline:
   form comes from soft light and shade, hair from strands between two edges. No filters: Safari on the phone does not know them. */
(function(SN){'use strict';
const P=SN.people,FACE=P.FACE,{mix,al,path}=SN.iso,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min;
let x=null,F=null,E=null,S=null,H=null,seed=1,turn=0;
/* always the same chance, so that a face never changes from picture to picture */
const R=()=>(seed=seed*16807%2147483647)/2147483647,lerp=(a,b,t)=>a+(b-a)*t;

/* ================= brushes ================= */
const lay=d=>typeof d==='string'?path(d)(x):d(),fill=(d,c)=>{lay(d);x.fillStyle=c;x.fill()},line=(d,c,w=1.2)=>{lay(d);x.strokeStyle=c;x.lineWidth=w;x.stroke()};
const lin=(a,b,c,d,...s)=>{const g=x.createLinearGradient(a,b,c,d);for(const[o,k]of s)g.addColorStop(o,k);return g};
/* a spot of light or shade that fades out */
const soft=(X,Y,rx,ry,c,a,r=0)=>{x.save();x.translate(X,Y);x.rotate(r);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,al(c,a));g.addColorStop(.35,al(c,a*.72));g.addColorStop(.7,al(c,a*.24));g.addColorStop(1,al(c,0));x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,TAU);x.fill();x.restore()};
const within=(d,fn)=>{x.save();lay(d);x.clip();fn();x.restore()},side=(s,fn)=>{x.save();x.scale(s,1);fn(s);x.restore()},both=fn=>{side(-1,fn);side(1,fn)};
/* a colour with its light and its deep shade; cloth: how it falls from light to shade */
const tone=c=>({c,l:mix(c,'#FFF1D8',.40),d:mix(c,'#3A1838',.42)}),cloth=(d,c,l=-90,r=90)=>{const t=tone(c);fill(d,lin(l,96,r,146,[0,mix(c,t.l,.55)],[.45,c],[1,mix(c,t.d,.62)]));line(d,al(t.d,.42),1.1)};
const oval=(X,Y,a,b,c,e,w)=>{x.beginPath();x.ellipse(X,Y,a,b,0,0,TAU);x.fillStyle=c;x.fill();if(e){x.strokeStyle=e;x.lineWidth=w||1.1;x.stroke()}};
/* a ball: pearl, button, pompon */
const ball=(X,Y,r,c,e)=>{const g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.05,X,Y,r*1.05);g.addColorStop(0,mix(c,'#FFFFFF',.8));g.addColorStop(.45,c);g.addColorStop(1,e||mix(c,'#3A1838',.42));x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};

/* what sits on the face goes along when the head of a figure is turned a little: d units to the side at full turn */
const turned=(fn,d=27)=>{x.save();x.translate(turn*d,0);fn();x.restore()};

/* ---------- hair ----------
   A and B are the two edges of a mass, each a chain of curves [x,y, c,c,c,c,x,y, ...] of the same length, both from the root to the tip. Strands lie
   between them. o: n strands, hi where between A and B the light falls (0..1), c other hair, cast 1: throws a shade on the face;
   across: the strands run from A over to B instead (beards, hair combed back), bend: how far they lean over to the right on their way */
const chain=(q,on)=>{if(!on)x.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=6)x.bezierCurveTo(q[i],q[i+1],q[i+2],q[i+3],q[i+4],q[i+5])},flip=q=>{const r=[];for(let i=q.length-2;i>=0;i-=2)r.push(q[i],q[i+1]);return r};
const edge=(A,B)=>()=>{x.beginPath();chain(A);const r=flip(B);x.lineTo(r[0],r[1]);chain(r,1);x.closePath()};
const at=(q,u)=>{const n=(q.length-2)/6,i=min(n-1,u*n|0),t=u*n-i,k=i*6,v=1-t,p=j=>v*v*v*q[k+j]+3*v*v*t*q[k+2+j]+3*v*t*t*q[k+4+j]+t*t*t*q[k+6+j];return[p(0),p(1)]};
let face0=null;
function mass(A,B,o={}){const h=o.c||H,n=o.n||44,d=edge(A,B),hi=o.hi==null?.36:o.hi,xs=A.concat(B).filter((v,i)=>!(i%2)),ys=A.concat(B).filter((v,i)=>i%2),a=min(...xs),b=max(...xs),t0=min(...ys),t1=max(...ys);
  if(o.cast&&face0)within(face0,()=>{for(const[p,q,k]of[[1.5,3,.2],[2.5,6,.13],[3.5,10,.08]]){x.save();x.translate(p,q);fill(d,al(S.d,k));x.restore()}});
  fill(d,lin(a,t0,b,t1,[0,mix(h.c,h.l,.25)],[.5,mix(h.c,h.d,.12)],[1,mix(h.c,h.d,.6)]));
  /* broad ones give the form, fine ones the hair */
  const wide=o.across?6:(o.w||5);for(const[m,w,al_,wild]of[[n*.45,wide,.30,.5],[n,wide*.36,.42,1],[n*.5,wide*.16,.62,1.5]]){x.save();if(w===wide){d();x.clip()}for(let i=0;i<m;i++){const t=(i+R())/m,l=max(0,1-abs(t-hi)*2.1)*.75+(R()-.5)*wild*.62;x.globalAlpha=al_*(.55+.45*R());x.strokeStyle=l>0?mix(h.c,h.l,min(1,l*1.35)):mix(h.c,h.d,min(1,-l*1.5+.15));x.lineWidth=w*(.6+R()*.7);x.beginPath();
      if(o.across){const p=at(A,t),q=at(B,min(1,max(0,t+(R()-.5)*.05))),k=(R()-.5)*8+(o.bend||0);x.moveTo(p[0],p[1]);x.quadraticCurveTo((p[0]+q[0])/2+k,(p[1]+q[1])/2+2,q[0],q[1])}
      else{const j=(R()-.5)*1.6,g=[];for(let k=0;k<A.length;k++)g.push(lerp(A[k],B[k],t)+j+(R()-.5)*1.2);chain(g)}x.stroke()}x.restore()}
  x.globalAlpha=1}
/* a lock from root to tip, w its half width, b how far it bends to its left */
const lock=(X,Y,X2,Y2,w,b=0,o)=>{const dx=X2-X,dy=Y2-Y,L=Math.hypot(dx,dy)||1,nx=dy/L,ny=-dx/L,e=s=>[X+nx*w*s,Y+ny*w*s,X+dx*.35+nx*(w*1.15*s+b),Y+dy*.35+ny*(w*1.15*s+b),X+dx*.72+nx*(w*.7*s+b),Y+dy*.72+ny*(w*.7*s+b),X2,Y2];mass(e(1),e(-1),Object.assign({n:max(8,w*1.6|0),w:max(2,w*.34)},o))};
const locks=(l,o)=>{for(const q of l)lock(...q,o)};
/* single hairs that stand off: they take the edge from the shape */
const wisps=(l,c,w=.7)=>{x.strokeStyle=c||al(H.l,.7);x.lineWidth=w;for(const q of l){x.beginPath();chain(q);x.stroke()}};
/* light on hair or cloth, only inside the shape */
const curls=(l,h=H)=>{for(const[X,Y,r]of l){ball(X,Y,r,mix(h.c,h.l,.12),mix(h.c,h.d,.75));for(let i=0;i<5;i++){x.beginPath();x.arc(X+(R()-.5)*r*.3,Y+(R()-.5)*r*.3,r*(.35+.13*i),i*1.3+R()*2,i*1.3+2.4+R()*1.6);x.strokeStyle=al(i%2?h.l:h.d,.5);x.lineWidth=.9;x.stroke()}}};
/* small curls: each a coil of strands, darker towards the lower right */
const ringlets=(l,h=H)=>{for(const[X,Y,r]of l){const g=x.createRadialGradient(X-r*.3,Y-r*.4,r*.1,X,Y,r*1.1);g.addColorStop(0,mix(h.c,h.l,.3));g.addColorStop(.5,mix(h.c,h.d,.1));g.addColorStop(1,mix(h.c,h.d,.8));x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();
  const a0=R()*TAU,s=R()<.5?-1:1;for(let i=0;i<6;i++){const a=a0+i*1.05*s,q=r*(1.1-R()*.2),u=max(0,-cos(a+s*1.2-.9));x.beginPath();for(let j=0;j<7;j++){const b=a+j*.42*s,k=q*(1-j*.115);x.lineTo(X+cos(b)*k,Y+sin(b)*k)}x.strokeStyle=al(i%3?mix(h.c,h.l,.35+.65*u):h.d,.3+.35*R());x.lineWidth=r*(.09+R()*.1);x.stroke()}}};
/* a star; a flower with five petals, m its middle */
const star=(X,Y,r)=>{const d=()=>{x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*TAU/10,q=i%2?r*.46:r;x.lineTo(X+cos(a)*q,Y+sin(a)*q)}x.closePath()};fill(d,lin(X-r,Y-r,X+r,Y+r,[0,'#FFFBD8'],[.5,'#FFE27A'],[1,'#E9A41E']));line(d,'rgba(110,74,18,.7)',1)};
const petals=(X,Y,r,c,m,deep=.2)=>{for(let i=0;i<5;i++){x.save();x.translate(X,Y);x.rotate(i*TAU/5-1.2);fill(`M0 0C${r*.3} ${-r*.8} ${r} ${-r*.8} ${r*1.05} 0C${r} ${r*.8} ${r*.3} ${r*.8} 0 0z`,lin(0,0,r,0,[0,mix(c,'#3A1838',deep)],[.6,c],[1,mix(c,'#FFFFFF',.35)]));line(`M${r*.3} 0L${r*.8} 0`,al(mix(c,'#3A1838',.4),.3),1);x.restore()}ball(X,Y,r*.3,m)};
/* a whole head of them, arch by arch: [y of its foot, half width, height, how many, size] */
const mop=l=>{const q=[],[y0,w0,h0]=l[0];x.beginPath();x.ellipse(0,y0,w0,h0,0,Math.PI,TAU);x.fillStyle=mix(H.c,H.d,.6);x.fill();for(const[y,w,h,n,r]of l)for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n;q.push([-w*cos(a)+(R()-.5)*r*.5,y-h*Math.pow(sin(a),.75)+(R()-.5)*r*.5,r*(.86+R()*.28)])}ringlets(q)};
/* where hair begins: fine hairs over the edge q, so that skin turns into hair little by little; they point to X,Y, len long */
const roots=(q,X,Y,o={})=>{const n=o.n||60,len=o.len||9,h=o.c||H;for(let i=0;i<n;i++){const[a,b]=at(q,(i+R())/n),d=Math.hypot(X-a,Y-b)||1,u=(X-a)/d,v=(Y-b)/d,k=len*(.4+R()*.5);x.strokeStyle=al(R()<.4?h.l:mix(h.c,h.d,.4),.2+R()*.4);x.lineWidth=.6+R()*.6;x.beginPath();x.moveTo(a-u*k,b-v*k);x.quadraticCurveTo(a+(R()-.5)*3,b,a+u*len*1.6,b+v*len*1.6);x.stroke()}};
/* links one over the other along a chain; ends in a ribbon */
function braid(q,r,ribbon,n=9){const L=[];for(let i=0;i<=n;i++){const p=at(q,i/n),p2=at(q,min(1,i/n+.02)),p1=at(q,max(0,i/n-.02));L.push([p[0],p[1],Math.atan2(p2[1]-p1[1],p2[0]-p1[0])-Math.PI/2])}const e=L[n];
  for(let i=0;i<5;i++)lock(e[0]+(i-2)*r*.2,e[1],e[0]+(i-2)*r*.55,e[1]+r*(2.2-abs(i-2)*.25),r*.26,0);
  L.forEach(([X,Y,t],i)=>{const s=i%2?1:-1,k=r*(1-.3*i/n);x.save();x.translate(X,Y);x.rotate(t);x.scale(s,1);mass([-k*.95,-k*.72,-k*.1,-k*1.15,k*1.15,-k*.8,k*.98,k*.12],[-k*.75,k*.3,-k*.3,k*.72,k*.3,k*.85,k*.98,k*.12],{n:12,w:k*.3,hi:.36});line(edge([-k*.95,-k*.72,-k*.1,-k*1.15,k*1.15,-k*.8,k*.98,k*.12],[-k*.75,k*.3,-k*.3,k*.72,k*.3,k*.85,k*.98,k*.12]),al(H.d,.55),1);x.restore()});
  if(ribbon){x.save();x.translate(e[0],e[1]+r*.2);x.rotate(e[2]);fill(`M${-r*.72} -2.6Q0 .4 ${r*.72} -2.6L${r*.66} 3Q0 6 ${-r*.66} 3z`,lin(-r,0,r,0,[0,tone(ribbon).l],[.4,ribbon],[1,tone(ribbon).d]));x.restore()}}

/* ================= the face ================= */
/* what a face does. o upper lid (1 open, 0 shut), l lower lid (small: pushed up by a smile), gx gy where he looks, bi bo inner and outer end of the
   brow, bh both; up: corners of the mouth, open, q its width, joy: cheeks. A pair is [left, right] on the picture */
const EXP={
  smile:{tilt:-.035,o:.98,l:.74,gx:0,gy:0,bi:.5,bo:1.2,bh:2,up:6.4,open:0,q:1.06,joy:1},
  beaming:{tilt:-.06,o:.92,l:.36,gx:0,gy:-.4,bi:.6,bo:.6,bh:3.4,up:8.4,open:10.5,q:1.16,joy:1.6},
  worried:{tilt:.04,o:1.07,l:.96,gx:.6,gy:-.4,bi:7,bo:-2.2,bh:2.6,up:-2.2,open:5,q:.7,joy:0,teeth:.02,sweat:1},
  sad:{tilt:.07,o:.74,l:.9,gx:0,gy:1.9,bi:7.6,bo:-3.2,bh:-.6,up:-6,open:0,q:.8,joy:0,pout:1},
  cheeky:{tilt:-.075,o:[.74,.98],l:[.5,.66],gx:2.8,gy:-.2,bi:[-2,2.4],bo:[-1,1.6],bh:[-1.8,5.4],up:[2,11],open:0,q:1.02,joy:1.2},
  asleep:{tilt:.06,o:0,l:.95,gx:0,gy:0,bi:1,bo:-1,bh:-1.4,up:3.6,open:0,q:.82,joy:.35},
  howl:{tilt:0,o:0,l:.5,gx:0,gy:0,bi:6,bo:-1,bh:-1,up:-8,open:15,q:1.05,joy:.8,teeth:.1,tears:1},
  talk:{tilt:-.02,o:1.02,l:.84,gx:0,gy:0,bi:1.6,bo:0,bh:2.2,up:4,open:8.5,q:.92,joy:.6}};
EXP.sorry=EXP.sad;
const two=(v,s)=>typeof v==='number'?v:v[s>0?1:0];
/* temple, cheekbone, jaw [half width, height], chin [half width, height] */
const outline=([tw,cw,jw,jy,qw,ch],drop)=>{ch+=drop;jy+=drop*.5;const u=jy-10;return()=>{x.beginPath();x.moveTo(-tw,-40);x.bezierCurveTo(-tw-2,-22,-cw,-10,-cw+1,10);x.bezierCurveTo(-cw+2,10+u*.55,-jw-u*.12,jy-u*.3,-jw,jy);x.bezierCurveTo(-jw+6,jy+10,-qw-6,ch,0,ch);x.bezierCurveTo(qw+6,ch,jw-6,jy+10,jw,jy);x.bezierCurveTo(jw+u*.12,jy-u*.3,cw-2,10+u*.55,cw-1,10);x.bezierCurveTo(cw,-10,tw+2,-22,tw,-40);x.bezierCurveTo(tw-1,-F.dome,-tw+1,-F.dome,-tw,-40);x.closePath()}};
function skin(){const[,cw,jw,jy,,ch]=F.f,m=F.model,j=E.joy,n=F.nose[0],my=F.mouth[0];
  fill(face0,lin(-40,-56,44,64,[0,S.l],[.42,S.c],[1,mix(S.c,S.s,.6)]));
  within(face0,()=>{soft(cw+4,12,30,80,S.d,.40*m);soft(-cw-8,26,22,64,S.s,.5*m);soft(0,-82,64,30,S.d,.28);
    /* below the cheekbones, the sockets, under the lip and the chin */
    soft(cw*.76,n+8,20,28,S.s,.34*m);soft(-cw*.8,n+12,15,26,S.s,.27*m);both(()=>{soft(F.eye[0],(F.eyeY||0)-F.eye[2]-1,F.eye[1]*1.5,F.eye[2]*1.6,S.d,.24*m+.04);soft(F.eye[0]*.48,-5,8,13,S.d,.2*m)});
    soft(0,ch+8,jw,17,S.d,.42);soft(0,my+F.mouth[3]+5,F.mouth[1]*.72,4.6,S.d,.30*m+.05);
    /* light: forehead, cheeks pushed up by a smile, chin */
    soft(-10,-42,34,20,S.l,.75);soft(-cw*.57,n-11-j*2.5,17,11+j,S.l,.85-.4*m,-.4);soft(cw*.5,n-11-j*2.5,14,10+j,S.l,.55-.25*m,.4);soft(-2,ch-10,11,7,S.l,.55);
    both(s=>soft(cw*.62,n-3-j*2,18,12.5,F.blush||'#F0706A',(F.rouge==null?.36:F.rouge)*(.8+.2*j)))});
  /* only the jaw has a line, and it fades into the cheeks */
  line(face0,lin(0,-10,0,ch,[0,al(S.d,0)],[.35,al(S.d,.34)],[1,al(S.d,.5)]),1.1)}
function nose(){const[n,w,b=0]=F.nose,m=F.model;soft(w*.75,n-20,w*.6,22,S.d,.26*m,-.10);soft(-w*.75,-5,4.4,12,S.d,.15*m);soft(0,n+6.4,w*1.6,4.8,S.d,.34);soft(w*.95,n-1,6,7,S.d,.24*m+.04);
  soft(-1,n-26,3.4,25,'#FFFFFF',.36*m);if(b)soft(0,n-4,w+b,8+b,S.c,.9);soft(0,n-2,w*1.15+b,8+b*.7,F.blush||'#F0706A',.14+(F.red||0));soft(-w*.15,n-5,w*.55,5+b*.4,'#FFFFFF',.5);
  both(s=>{line(`M${w} ${n-3.4}C${w*1.26} ${n+.8} ${w} ${n+4.4} ${w*.66} ${n+3.2}`,al(S.d,(s>0?.6:.42)*(.45+.55*m)),1.15);x.fillStyle=al(S.n,.42+.26*m);x.beginPath();x.ellipse(w*.54,n+3,w*.25,1.25,-.32,0,TAU);x.fill()});line(`M${-w*.36} ${n+4.5}Q0 ${n+6.2} ${w*.36} ${n+4.5}`,al(S.d,.4),1.1)}
/* one eye, seen with the outer corner to the right */
function eye(s){const[X,w,t,r]=F.eye,o=two(E.o,s)*(F.lid||1),l=two(E.l,s),mv=(a,b)=>lerp(b,a,o),L=F.lash||0,c0=F.round||0;x.save();x.translate(s*X,F.eyeY||0);x.scale(s*(1-.34*s*turn),1);
  /* upper edge from the inner to the outer corner, k further up; lower edge back */
  const U=(k,m=mv)=>[-w*(.55+c0*.4),m(-t*(.95-c0*.1),t*.50*l)-k*.8,w*(.1-c0*.3),m(-t*1.42,t*.96*l)-k*1.1,w*.55,m(-t*.98,t*.66*l)-k,w*(.8+c0*.08),m(-t*.74,t*.44*l)-k,w*(.95+c0*.07),m(-3-c0*2,1)-k*.6,w+1,-1.4-k*.3],D=k=>[w*(.75+c0*.22),t*.60*l+k,w*(.2+c0*.3),t*.9*l+k,-w*.2,t*.80*l+k,-w*(.6+c0*.2),t*.72*l+k,-w*(.86+c0*.12),(3.2+c0*2)*l+k*.6,-w,2.2],to=q=>{for(let i=0;i<12;i+=6)x.bezierCurveTo(...q.slice(i,i+6))};
  const up=U(0),ball_=()=>{x.beginPath();x.moveTo(-w,2.2);to(up);to(D(0));x.closePath()};
  /* the lid: skin between its fold and the lashes */
  const fold=U(3.4+(1-min(1,o))*1.5,(a,b)=>lerp(b,a,.62+.38*o));x.beginPath();x.moveTo(-w-1,1);to(fold);{const q=flip(up);x.lineTo(q[0],q[1]);x.bezierCurveTo(...q.slice(2,8));x.bezierCurveTo(...q.slice(8),-w,2.2)}x.closePath();x.fillStyle=F.shadow?al(F.shadow,.34):al(o<.3?S.l:S.s,o<.3?.35:.3);x.fill();
  if(o>.05){x.save();ball_();x.fillStyle='#F8F3EF';x.fill();x.clip();soft(-w,2,5,4,'#E59A8E',.55);const ix=s*two(E.gx,s)-.9+(E.gx?0:.6),iy=-.7+two(E.gy,s),c=F.iris;
    const g=x.createRadialGradient(ix,iy+r*.3,r*.1,ix,iy,r);g.addColorStop(0,mix(c,'#FFFFFF',.38));g.addColorStop(.5,mix(c,'#FFFFFF',.08));g.addColorStop(.84,mix(c,'#1A1018',.42));g.addColorStop(1,mix(c,'#1A1018',.75));x.fillStyle=g;x.beginPath();x.arc(ix,iy,r,0,TAU);x.fill();
    x.lineWidth=.45;for(let i=0;i<20;i++){const a=i/20*TAU+R()*.1;x.strokeStyle=i%2?'rgba(255,255,255,.2)':'rgba(26,18,22,.15)';x.beginPath();x.moveTo(ix+cos(a)*r*.45,iy+sin(a)*r*.45);x.lineTo(ix+cos(a)*r*.86,iy+sin(a)*r*.86);x.stroke()}
    x.fillStyle='#140E12';x.beginPath();x.arc(ix,iy,r*.46,0,TAU);x.fill();
    /* the lid throws a shade; two lights */
    const y0=min(up[3],up[5]);x.fillStyle=lin(0,y0,0,y0+t*.95,[0,'rgba(60,30,44,.58)'],[1,'rgba(60,30,44,0)']);x.fillRect(-w-2,y0-3,w*2+4,t+3);
    x.fillStyle='rgba(255,255,255,.96)';x.beginPath();x.ellipse(ix-s*r*.32,iy-r*.30,r*.25,r*.29,0,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.42)';x.beginPath();x.arc(ix+s*r*.34,iy+r*.4,r*.14,0,TAU);x.fill();x.restore()}
  /* lashes: a line that swells outwards */
  const c='#3A2622',k=max(.7+L*.9,o>.3?0:1.3);x.beginPath();x.moveTo(-w,2.2);to(up);const ey=-1.4-L*2*(o>.3?1:-.7);x.lineTo(w+1+L*2.6,ey);{const q=U(k);x.bezierCurveTo(w+.4,(o>.3?-3.4:1)-k,w*.8,q[7]-k*.2,w*.55,q[5]);x.bezierCurveTo(w*.1,q[3],-w*.55,q[1]+k*.3,-w,2.2)}x.closePath();x.fillStyle=c;x.fill();
  if(L>.6){x.strokeStyle=c;x.lineWidth=.8;for(let i=0;i<5;i++){const u=i/4,X=lerp(w*.35,w*.98,u),q=o>.3?lerp(up[3]*.86,-2.2,u*u):lerp(up[3]*.9,0,u*u);x.beginPath();x.moveTo(X,q);x.quadraticCurveTo(X+1.4+u,q+(o>.3?-1.8:1.8),X+2+u*2.4,q+(o>.3?-3.2+u:3+u*-.8));x.stroke()}}
  x.beginPath();x.moveTo(-w+1,fold[1]*.6);x.bezierCurveTo(...fold.slice(0,6));x.bezierCurveTo(...fold.slice(6));x.strokeStyle=al(S.d,.5*F.model+.1);x.lineWidth=1;x.stroke();
  if(o>.05){x.beginPath();x.moveTo(w,-.4);x.bezierCurveTo(...D(.7).slice(0,6));x.strokeStyle=al(S.d,.45);x.lineWidth=.8;x.stroke()}
  /* the little cushion a smile pushes up; years */
  const j=E.joy,b=F.age||0;if(j||b)line(`M${-w*.7} ${t*1.06}C${-w*.2} ${t*1.4} ${w*.4} ${t*1.3} ${w*.9} ${t*.74}`,al(S.d,min(.4,.08*j+.26*b)),1);
  if(b){for(const[p,q]of[[-4,-4],[1,0],[5.4,4.4]])line(`M${w+4.4} ${p*.55}Q${w+8} ${p*.7} ${w+10.5} ${q*1.25+p*.1}`,al(S.d,.26*b+.08*j*b),.9)}
  x.restore()}
function brow(s){const[X,w,t]=F.eye,[b,h,arch=3]=F.brow,bi=two(E.bi,s),bo=two(E.bo,s),y=(F.eyeY||0)-t*1.1-h-two(E.bh,s),c=F.browC||mix(H.c,H.d,.45);x.save();x.translate(s*X,0);x.scale(s*(1-.34*s*turn),1);
  const I=[-w-1.5,y+1.2-bi],M=[w*.32,y-arch-bi*.3-bo*.35],O=[w+6.5,y+3.4-bo];
  x.beginPath();x.moveTo(I[0],I[1]);x.bezierCurveTo(lerp(I[0],M[0],.5),lerp(I[1],M[1],.72),lerp(M[0],O[0],.1),M[1],M[0]+w*.3,M[1]+.5);x.quadraticCurveTo(w*.9,M[1]+1.6,O[0],O[1]);x.quadraticCurveTo(w*.8,M[1]+1.8+b*.8,M[0]+w*.2,M[1]+b);x.bezierCurveTo(M[0]-w*.2,M[1]+b,lerp(I[0],M[0],.4),lerp(I[1],M[1],.6)+b,I[0]+.6,I[1]+b*.95);x.closePath();x.fillStyle=al(c,F.browA||.66);x.fill();
  x.strokeStyle=al(c,min(.6,F.browA||.6));x.lineWidth=.7;for(let i=0;i<24;i++){const u=i/23,q=lerp(I[0],O[0],u),z=u<.55?lerp(I[1],M[1],sin(u/.55*1.57)):lerp(M[1],O[1],((u-.55)/.45)**1.5),k=b*(1-u*.75);x.beginPath();x.moveTo(q,z+k*(.5+R()*.5));x.lineTo(q+2+u*2,z+k*(.1-.35*R())+u*1.4);x.stroke()}x.restore()}
function mouth(){const[m,Q,T,L]=F.mouth,q=Q*E.q,a=two(E.up,-1),b=two(E.up,1),op=E.open*(F.big||1),c=F.lip||mix(S.c,'#B4523F',.52),k=(a+b)/2,y=m+(k<0?k*.35:1)-(op?1.4:0),A=[-q,m-a],B=[q,m-b],s=S.d;
  /* the line between the lips; op opens it */
  const top=()=>{x.bezierCurveTo(-q*.58,y+1.2-a*.12,-q*.22,y-.2,0,y+.5);x.bezierCurveTo(q*.22,y-.2,q*.58,y+1.2-b*.12,B[0],B[1])},low=v=>{x.bezierCurveTo(q*.78,lerp(B[1],y+v,.82),q*.36,y+v+1,0,y+v+1.2);x.bezierCurveTo(-q*.36,y+v+1,-q*.78,lerp(A[1],y+v,.82),A[0],A[1])};
  both(e=>{const Y=e>0?B[1]:A[1];soft(q+1.6,Y,4,4,s,.34);if(E.joy&&F.crease!==0)line(`M${F.nose[1]*1.45} ${F.nose[0]+2}C${lerp(F.nose[1]*1.45,q+6,.55)} ${F.nose[0]+4} ${q+6.5} ${lerp(F.nose[0],Y,.45)} ${q+5.6+E.joy} ${Y-2}`,lin(0,F.nose[0],0,Y,[0,al(s,(F.crease||.12)*(.4+.4*E.joy))],[.6,al(s,(F.crease||.12)*(.7+.4*E.joy))],[1,al(s,0)]),1.4+(F.age||0)*.5)});
  /* upper lip with its bow */
  x.beginPath();x.moveTo(A[0],A[1]);x.bezierCurveTo(-q*.55,y-T-a*.22,-q*.28,y-T-1.6,0,y-T+.4);x.bezierCurveTo(q*.28,y-T-1.6,q*.55,y-T-b*.22,B[0],B[1]);x.bezierCurveTo(q*.58,y+1.2-b*.12,q*.22,y-.2,0,y+.5);x.bezierCurveTo(-q*.22,y-.2,-q*.58,y+1.2-a*.12,A[0],A[1]);x.fillStyle=mix(c,s,.24);x.fill();
  if(op){x.save();x.beginPath();x.moveTo(A[0],A[1]);top();low(op);x.closePath();x.fillStyle=F.gums?'#A03E4C':'#6E2430';x.fill();x.clip();soft(1,y+op+3,q*.62,op*(F.gums?.95:.55),F.gums?'#F09AA0':'#E8808A',1);
    /* teeth: one soft white band, never single ones */
    const e=E.teeth==null?.46:E.teeth;x.beginPath();x.moveTo(A[0],A[1]-4);x.lineTo(B[0],B[1]-4);x.lineTo(B[0]-1,B[1]+1);x.bezierCurveTo(q*.6,y+op*e+2,q*.3,y+op*e+2.3,0,y+op*e+2.3);x.bezierCurveTo(-q*.3,y+op*e+2.3,-q*.6,y+op*e+2,A[0]+1,A[1]+1);x.closePath();if(!F.gums){x.fillStyle='#FFFCF7';x.fill()};x.fillStyle=lin(0,y-2,0,y+4,[0,'rgba(110,50,60,.42)'],[1,'rgba(110,50,60,0)']);x.fillRect(-q,y-9,q*2,13);both(()=>soft(q*.94,y-k*.5,q*.24,op*.7,'#6E2430',.55));x.restore()}
  /* lower lip */
  const f=E.pout?1.35:1;x.beginPath();x.moveTo(A[0]+.6,A[1]+.3);if(op){x.bezierCurveTo(-q*.78,lerp(A[1],y+op,.82),-q*.36,y+op+1,0,y+op+1.2);x.bezierCurveTo(q*.36,y+op+1,q*.78,lerp(B[1],y+op,.82),B[0]-.6,B[1]+.3)}else top();x.bezierCurveTo(q*.74,lerp(B[1],y+op+L*f,.9),q*.36,y+op+L*f+.8,0,y+op+L*f+.8);x.bezierCurveTo(-q*.36,y+op+L*f+.8,-q*.74,lerp(A[1],y+op+L*f,.9),A[0]+.6,A[1]+.3);x.closePath();x.fillStyle=lin(0,y+op,0,y+op+L+1,[0,mix(c,s,.1)],[.55,c],[1,mix(c,S.c,.4)]);x.fill();
  soft(-q*.14,y+op+L*.6,q*.42,L*.3,'#FFFFFF',F.gloss==null?.18:F.gloss);
  if(!op){x.beginPath();x.moveTo(A[0]-.6,A[1]-.2);top();x.strokeStyle=al(S.n,.82);x.lineWidth=1.25;x.stroke()}}
const drop=(X,Y,r)=>{fill(`M${X} ${Y-r*2}C${X+r*.5} ${Y-r*.8} ${X+r} ${Y-r*.4} ${X+r} ${Y+r*.2}C${X+r} ${Y+r*1.4} ${X-r} ${Y+r*1.4} ${X-r} ${Y+r*.2}C${X-r} ${Y-r*.4} ${X-r*.5} ${Y-r*.8} ${X} ${Y-r*2}z`,lin(X-r,Y-r,X+r,Y+r,[0,'#D9F4FF'],[.5,'#8AD3F4'],[1,'#4C9FCC']));oval(X-r*.32,Y+r*.1,r*.2,r*.36,'rgba(255,255,255,.9)')};
function ears(){const e=F.ear;if(!e)return;side(-1,ear);side(1,ear);function ear(s){const d=`M${e} -8C${e+7} -15 ${e+12} -8 ${e+10} 4C${e+8} 15 ${e+4} 24 ${e-2} 22z`;fill(d,s<0?mix(S.c,S.s,.2):mix(S.c,S.s,.7));line(d,al(S.d,.4),1);line(`M${e+2} -6C${e+8} -8 ${e+7} 4 ${e+3} 10`,al(S.d,.45),1.3);soft(e+3,6,4,8,S.d,.3)}}

const DEFAULT={size:270,at:.47,dome:114,model:.85,neck:20,f:[49,51.5,39.5,45,14,77],ear:48,eye:[24.2,13.4,8.4,8.4],brow:[3.9,8.6,3.2],nose:[28,9.2],mouth:[47.5,19.5,2.9,6.6],lash:1.1};
/* skin: warm light, warm shade, its deep shade and the dark of a nostril */
const skinOf=c=>({c,l:mix(c,'#FFF4E2',.46),s:mix(c,'#C8694A',.40),d:mix(c,'#8E3F30',.62),n:mix(c,'#4A1A1C',.78)});
/* cv: the whole portrait. part: only a head for a figure, its eyes in the middle at 6/10 of the height: 1 all of it, 2 without and 3 only the hair behind */
function paint(cv,who,f,part=0,side_=0){turn=side_;const o=P.LOOK[who]&&P.LOOK[who].skin?P.LOOK[who]:Object.assign({},P.LOOK.sonya,P.LOOK[who]);F=Object.assign({iris:o.iris},DEFAULT,FACE[who]||BABY);E=Object.assign({},EXP[f]||EXP.smile,F.exp&&F.exp[f]);S=skinOf(F.skin||o.skin.c);H=tone(F.hair||o.hair.c);H.l=F.hairL||mix(H.c,'#FFCF9A',.36);if(F.hairD)H.d=F.hairD;seed=77;
  x=cv.getContext('2d');const w=cv.width,h=cv.height,k=part?w/HEAD:min(w,h)/F.size;if(part)F.model=min(1.25,F.model*1.3);/* small, and beside strong colours */x.save();x.setTransform(k,0,0,k,w/2,part?h*.6:h/2+(F.at-.5)*min(w,h));x.lineCap=x.lineJoin='round';
  const nod=()=>{x.save();x.translate(0,70);x.rotate(E.tilt);x.translate(0,-70)};E.drop=E.open*.42;face0=outline(F.f,E.drop);
  if(part!==2){nod();if(F.back)F.back(o);x.restore()}if(part===3){x.restore();return}
  if(!part){x.save();x.translate(0,-(F.high||0));
  /* the neck, dark below the chin */
  const n=F.neck,d=`M${-n} 40C${-n} 78 ${-n-2} 98 ${-n-18} 124L${n+18} 124C${n+2} 96 ${n} 78 ${n} 40z`,ch=F.f[5]+(F.high||0);fill(d,lin(-n,0,n,0,[0,S.c],[.45,mix(S.c,S.s,.5)],[1,mix(S.s,S.d,.35)]));within(d,()=>{soft(5,ch-4,n*2.1,26,S.d,.72);soft(8,ch-14,n*1.9,18,S.d,.45)});line(`M${-n+4} 100Q-8 106 -3 112M${n-3} 98Q9 105 5 112`,al(S.d,.22),1.4);
  if(F.wear)F.wear(o);x.restore()}
  nod();ears();if(F.ring)F.ring(o);skin();if(F.skinned)within(face0,()=>F.skinned(o));turned(nose,38);turned(()=>{for(const s of[-1,1])eye(s)});if(F.beard)turned(()=>F.beard(o),15);turned(()=>{mouth();for(const s of[-1,1])brow(s)});if(F.front)F.front(o);if(E.tears)for(const[a,b,r]of[[-34,18,4.6],[37,14,4.6],[-43,42,5.6],[45,44,5.4],[-58,8,4],[60,2,4]])drop(a,b,r);if(E.sweat)drop(-(F.f[1]-5),-26,5.4);x.restore();x.restore()}

/* ================= clothes that several wear ================= */
/* a shirt or jumper with a round neck: w half the shoulders, n half the neck, y how low the neck lies */
const crew=(c,w=96,n=33,y=118)=>{const t=tone(c),d=`M${-w-5} 190L${-w-4} 152C${-w} 124 ${-w*.8} 111 ${-n} 101C${-n*.6} ${y} ${n*.6} ${y} ${n} 101C${w*.8} 111 ${w} 124 ${w+4} 152L${w+5} 190z`;cloth(d,c,-w,w);within(d,()=>{soft(w*.7,140,w*.42,32,t.d,.32);soft(-w*.55,122,w*.32,14,t.l,.5,-.4)});line(`M${-n} 101C${-n*.6} ${y} ${n*.6} ${y} ${n} 101`,al(t.d,.55),2.6);line(`M${-n-.6} 104C${-n*.62} ${y+4} ${n*.62} ${y+4} ${n+.6} 104`,al(t.l,.6),1.1);line(`M${-w*.72} 152Q${-w*.74} 138 ${-w*.62} 128M${w*.72} 152Q${w*.74} 138 ${w*.62} 128`,al(t.d,.4),1.6);return d};
/* shoulders without a sleeve, w half as wide: the neck goes over into them, no seam */
const bare=w=>{const n=F.neck+2,d=`M${-w} 160C${-w-2} 132 ${-w*.84} 118 ${-w*.5} 111C-34 109 ${-n-2} 106 ${-n} 98C${-n+4} 118 ${n-4} 118 ${n} 98C${n+2} 106 34 109 ${w*.5} 111C${w*.84} 118 ${w+2} 132 ${w} 160z`;fill(d,lin(-w,0,w,0,[0,S.l],[.38,S.c],[.62,mix(S.c,S.s,.45)],[1,mix(S.c,S.s,.9)]));within(d,()=>{soft(3,108,34,17,S.d,.34);soft(w*.85,140,20,34,S.d,.3);soft(-w*.6,124,w*.3,10,S.l,.6,-.3)});soft(0,115,26,7,mix(S.c,S.s,.6),.7);line('M-38 122Q-16 118 -6 127M38 122Q16 118 6 127',al(S.d,.32),1.7);line('M-36 124.5Q-16 121 -8 129',al(S.l,.5),1.4)};
/* a shirt collar, open (n how far) */
const collar=(c,n=14,y=0)=>{const t=tone(c);both(s=>{const d=`M30 ${90+y}C24 ${101+y} 12 ${113+y} ${n*.3} ${119+y}L${n+9} ${137+y}C${n+22} ${128+y} 38 ${114+y} 43 ${103+y}z`;x.save();x.translate(0,3);fill(d,al(t.d,.3));x.restore();fill(d,lin(10,95,40,130,[0,mix(c,t.l,s<0?.7:.35)],[1,mix(c,t.d,s<0?.1:.3)]));line(d,al(t.d,.5),1.1)})};
const buttons=(l,c)=>{for(const[a,b]of l)ball(a,b,2.6,c||'#F4EFE8')};
const freckles=(c,l)=>turned(()=>{x.fillStyle=c;for(const[a,b,r]of l)for(const s of[-1,1]){x.beginPath();x.ellipse(a*s+(s>0?1.4:0),b+(s>0?.8:0),r,r*.8,0,0,TAU);x.fill()}});
const FRECKLES=[[22,17,1.3],[29,15,1.1],[17,21,1.1],[26,22,1.2],[34,20,1],[11,13,.9]];
/* short dark points on chin, lip and cheeks */
const stubble=(o,c,a=.3)=>{const[,cw,jw,jy,,ch]=F.f,m=F.mouth[0]+E.drop;soft(0,ch-2,jw*1.25,32,c,a);soft(0,F.nose[0]+12,20,8,c,a*.6);both(()=>soft(cw*.92,jy-2,17,44,c,a*.7));x.strokeStyle=al(c,.30);x.lineWidth=.55;for(let i=0;i<420;i++){const u=(R()+R()-1)*1.05,X=u*cw,top=abs(u)>.5?jy-2-(abs(u)-.5)*76:m+12,Y=lerp(top,ch,R());x.beginPath();x.moveTo(X,Y);x.lineTo(X+(R()-.5)*.6,Y+1);x.stroke()}};
/* short hair at the temples and over the ears, down to y */
const temples=(y=4,o)=>both(s=>mass([22,-104,50,-104,62,-60,57,-26,56,-14,55,-4,52,y],[24,-86,38,-76,48,-52,50,-34,51,-20,50,-8,49,y],Object.assign({n:26,hi:s<0?.3:.75,w:4},o)));
const cap0=(y=8,top=-114)=>mass([-59,y,-68,-60,-46,top,0,top],[59,y,68,-60,46,top,0,top],{n:8});

/* ================= who =================
   f temple, cheek, jaw [half width, height], chin [half width, height]; ear where it begins, 0: covered; eye [x, half width, height, iris];
   brow [thick, height over the eye, arch]; nose [lower edge, half width, round]; mouth [y, half width, upper lip, lower lip]; lash 0..1.3, model how
   strongly the face is shaped, age 0..1, lid <1 heavier lids, crease beside the mouth. Painters: back wear ring skinned beard front */
/* a baby: all cheek and eyes */
const BABY={round:.9,size:228,at:.49,model:.15,neck:15,high:42,gums:1,dome:86,f:[54,59,48,35,25,54],ear:56,eyeY:8,eye:[25.5,12.6,11.4,10.9],brow:[2,6.4,1.6],browA:.15,nose:[25.5,4.4,2.6],mouth:[37,11.5,1.1,2.4],lip:'#E39A8C',big:.9,lash:.5,rouge:.66,crease:0,
  exp:{smile:{open:5.4,up:6,bh:2.4,l:.86},beaming:{l:.6,up:7.4,q:1.3},asleep:{tilt:.05,up:2.6,q:.85},sad:{o:.86,up:-3.4},worried:{up:-1.4}},
  back(o){H=tone(o.baby&&o.baby.hair||'#9A6238')},
  wear(o){const c=o.baby&&o.baby.suit||'#F796B4';crew(c,70,30,110);line('M-30 101C-17 111 17 111 30 101','#FFFFFF',5);line('M-30 104C-17 114 17 114 30 104',al(tone(c).d,.35),1);buttons([[0,120],[0,133],[0,146]])},
  skinned(){soft(0,-66,50,22,H.c,.26);soft(-6,-36,28,13,S.l,.6);both(()=>soft(39,29,15,11,S.l,.5))},
  front(o){const s=o.baby&&o.baby.curl||1;x.save();x.translate(0,28);x.scale(s,1);
    /* down, and one curl that no brush has ever beaten */
    for(let i=0;i<70;i++){const u=(R()-.5)*2,X=u*47,Y=-99+u*u*27+R()*9;x.strokeStyle=al(H.c,.17);x.lineWidth=1;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+u*7,Y+5,X+u*12+2,Y+13+R()*7);x.stroke()}
    lock(-9,-90,4,-113,6,7,{hi:.4});lock(-2,-110,18,-101,6,-8,{hi:.4});lock(15,-106,6,-94,4.6,-6,{hi:.4});lock(8,-92,24,-90,4,5);lock(-6,-92,-22,-88,4,-5);x.restore()}};
const GIRL={round:.35,size:258,model:.45,neck:16,high:19,f:[53,57,43,37,15,63],ear:53,eye:[25.4,13.4,10.2,9.8],brow:[3,8.6,2.8],nose:[22,6.8,1.4],mouth:[39.5,15.5,1.8,4],lash:.75,rouge:.46,crease:.03,at:.52};
const BOY=Object.assign({},GIRL,{f:[53,57,45,38,17,64],lash:.3,brow:[3.6,8.2,2.4]});
/* under a moustache a smile needs teeth to be seen */
const GRIN={smile:{open:4.6,up:8.4,q:1.08},talk:{open:10}};
const MAN={model:1,neck:29,f:[50,51.5,43.5,50,20,86],ear:49,eye:[24.4,12.7,7.5,7.6],brow:[5.2,8,3],browA:.74,nose:[31,11],mouth:[53.5,21.5,1.9,5],lash:.2,rouge:.3,crease:.17,at:.465,exp:{smile:{up:8,q:1.1,l:.68}}};
Object.assign(FACE,{button:BABY,
 dasha:{hair:'#DDB676',hairL:'#FBE9BC',hairD:'#A67C49',browC:'#A07447',iris:'#4C9364',lip:'#D2616A',gloss:.5,shadow:'#C98F7A',lash:1.2,rouge:.4,crease:0,
  back(){/* the tail, over her shoulder: high, soft, a turn at the end */
    mass([-58,12,-68,-58,-48,-114,0,-114],[58,12,68,-58,48,-114,0,-114],{n:10});
    mass([34,-96,58,-116,96,-96,94,-54,92,-22,82,-4,90,26,98,56,92,82,72,112],[24,-72,46,-66,60,-50,60,-26,60,0,50,18,57,46,63,72,74,86,72,112],{n:60,hi:.42,w:6});
    mass([46,-90,72,-92,86,-60,82,-30,76,-2,68,14,76,40,84,62,90,72,96,84],[36,-80,58,-74,68,-52,66,-26,60,0,56,16,64,40,72,60,82,76,96,84],{n:26,hi:.5,w:4.4});
    wisps([[80,-70,102,-30,86,0,98,40],[60,30,56,60,66,80,58,100],[88,20,102,50,98,70,88,92]]);
    const b=P.band();fill('M33 -104C42 -109 51 -101 50 -90C49 -79 41 -74 35 -79C28 -86 27 -99 33 -104z',lin(30,-104,52,-76,[0,mix(b.c,'#FFFFFF',.45)],[.5,b.c],[1,b.k]))},
  wear(o){crew(o.top.c,100,34,119);const a=P.apronOf();
    both(s=>{const d='M42 104L57 108L55 152L34 152z';x.save();x.translate(2,2);fill(d,'rgba(120,30,70,.25)');x.restore();fill(d,lin(34,0,58,0,[0,'#FFFFFF'],[1,s>0?'#E6DDE8':'#FBF7FA']));line(d,'rgba(130,115,150,.5)',1)});
    fill('M-36 137Q0 143 36 137L37 154L-37 154z',lin(-36,0,37,0,[0,'#FFFFFF'],[1,'#EAE2EC']));line('M-36 137Q0 143 36 137',a.sign==='heart'?'rgba(130,115,150,.5)':a.hem,a.sign==='heart'?1.1:3)},
  ring(){both(()=>ball(54.6,24.6,3.4,'#F7EBDD','#B99C86'))},
  front(){const b=P.band();
    mass([8,-113,36,-114,58,-88,60,-38,61,-14,57,4,50,16],[14,-65,24,-52,38,-43,44,-32,49,-20,49,-4,49,14],{n:40,hi:.45,cast:1});
    mass([10,-113,-32,-114,-59,-88,-60,-36,-61,-14,-56,6,-50,20],[15,-63,4,-50,-24,-42,-38,-28,-47,-18,-49,-2,-49,18],{n:54,hi:.42,cast:1});
    /* a few hairs that fly */
    wisps([[12,-70,-6,-50,-28,-42,-42,-22],[4,-112,-20,-118,-44,-104,-56,-76],[16,-70,26,-52,40,-44,47,-24],[10,-114,34,-119,52,-98,60,-66],[-52,-10,-60,8,-60,20,-57,34]]);
    /* the band, its ends under the hair that goes back over the ears */const d='M-56 -16C-62 -66 -42 -98 3 -98C46 -98 63 -66 56.5 -18',q=[-56,-16,-62,-66,-42,-98,3,-98,46,-98,63,-66,56.5,-18];x.lineCap='butt';x.save();x.translate(0,4);line(d,al(H.d,.5),10);x.restore();line(d,b.k,9.4);line(d,lin(-60,-80,60,-40,[0,mix(b.c,'#FFFFFF',.35)],[.4,b.c],[1,mix(b.c,b.k,.55)]),8);line('M-55.4 -48C-51 -78 -30 -96.4 3 -97','rgba(255,255,255,.62)',1.7);x.lineCap='round';
    mass([-34,-46,-52,-50,-68,-34,-62,4],[-43,-26,-48,-18,-54,-6,-54,12],{n:26,w:4});mass([36,-46,53,-50,68,-34,62.5,3],[44,-27,49,-18,54,-6,54.5,11],{n:24,w:4,hi:.6});wisps([[-55,8,-58,20,-56,34,-50,44],[-54,6,-55,20,-54,32,-51,40],[55,8,58,18,56,30,51,38]],al(H.c,.9),1);
    if(b.dot)for(let i=2;i<13;i++){const[X,Y]=at(q,i/14);if(b.dot===1)ball(X,Y,3.7,'#FBF4F4','#A893B4');else oval(X,Y,1.9,1.9,'#FFFFFF')}
    if(b.star===2){/* an anchor instead of the star */const[X,Y]=at(q,.7),a=()=>{x.beginPath();x.arc(0,-8.6,3,0,TAU);x.moveTo(0,-5.6);x.lineTo(0,10);x.moveTo(-5.6,-2.4);x.lineTo(5.6,-2.4);x.moveTo(-9,3);x.quadraticCurveTo(-7,10.6,0,10.6);x.quadraticCurveTo(7,10.6,9,3)};x.save();x.translate(X,Y);x.rotate(.42);x.lineCap=x.lineJoin='round';for(const[c,w]of[[b.k,7.4],['#FFE27A',3.6]]){a();x.strokeStyle=c;x.lineWidth=w;x.stroke()}x.restore()}
    else if(b.star){const[X,Y]=at(q,.7);x.beginPath();for(let i=0;i<10;i++){const a=-1.35+i*TAU/10,r=i%2?5.6:12.4;x.lineTo(X+cos(a)*r,Y+sin(a)*r)}x.closePath();x.fillStyle=lin(X-9,Y-9,X+9,Y+9,[0,'#FFFBD8'],[.5,'#FFE27A'],[1,'#E9A41E']);x.fill();x.strokeStyle=b.k;x.lineWidth=1.2;x.stroke()}}},
 mark:Object.assign({},MAN,{hair:'#54382A',iris:'#7A5638',
  back(){cap0()},wear(o){const c=o.top.c;crew(c,108,38,122);line('M0 122L0 152',al(tone(c).d,.5),1.4);fill('M-24 96C-10 112 10 112 24 96L0 124z',mix(S.c,S.d,.3));collar(c,12);buttons([[3,136],[3,150]])},
  skinned(o){stubble(o,'#5A3A2E',.24)},
  front(){temples(2);
    mass([34,-92,50,-86,56,-70,53,-46],[24,-84,38,-74,46,-62,50,-44],{n:20,cast:1,hi:.4});
    /* swept over from his left */mass([36,-100,14,-124,-46,-118,-57,-58,-57,-50,-55,-42,-52,-34],[34,-78,14,-62,-18,-66,-34,-62,-44,-58,-48,-48,-50,-34],{n:60,hi:.42,cast:1,w:6});
    mass([32,-104,4,-128,-40,-118,-52,-76],[36,-84,14,-82,-24,-90,-46,-66],{n:28,hi:.3});wisps([[34,-80,16,-64,-16,-68,-36,-60]])}}),
 lina:{hair:'#D99A3E',hairL:'#FFDF94',hairD:'#8F5A20',browC:'#8F6030',iris:'#4C86B8',lip:'#CC3F48',gloss:.55,shadow:'#B98A86',lash:1.3,ear:0,f:[48,50.5,36,46,12,81],
  back(){both(s=>mass([4,-114,66,-116,74,-44,67,10,60,46,88,74,66,132],[4,-90,30,-60,40,-10,38,30,34,66,56,90,30,128],{n:58,hi:s<0?.3:.6,w:6}))},
  wear(o){fill('M-26 114L26 114L11 152L-11 152z',lin(-24,0,24,0,[0,mix(S.c,S.s,.12)],[1,mix(S.c,S.s,.8)]));cloth('M-98 152C-96 124 -78 112 -34 101C-26 122 -14 138 -6 152z','#F6F1F6',-90,10);cloth('M98 152C96 124 78 112 34 101C26 122 14 138 6 152z','#EFE8F2',10,90);both(s=>{const d='M27 96C36 98 42 102 46 108C38 124 24 138 12 150C10 146 9 144 8 141C18 128 25 112 27 96z';fill(d,s<0?'#FFFFFF':'#F3EDF5');line(d,'rgba(130,115,150,.55)',1.1)});line('M-26 108C-14 124 14 124 26 108','#E5B64A',1.4);ball(0,120.5,3.4,'#FFE08A','#A8740E')},
  ring(){both(()=>ball(50,29,4,'#FFE08A','#A8740E'))},
  front(){mass([-6,-114,48,-116,66,-70,60,-18,54,30,80,56,64,104],[-12,-72,8,-54,36,-46,45,-26,56,14,58,60,62,104],{n:56,hi:.5,cast:1,w:6});
    mass([-8,-114,-46,-116,-68,-80,-61,-24,-54,26,-80,52,-65,104],[-14,-72,-26,-60,-42,-44,-46,-22,-56,14,-58,58,-63,104],{n:50,hi:.34,cast:1,w:6});wisps([[-10,-112,-50,-116,-70,-70,-64,-10],[-6,-114,50,-119,72,-64,64,0],[64,40,84,66,72,84,76,112],[-64,44,-86,70,-72,90,-76,112]])}},
 theo:Object.assign({},BOY,{hair:'#CC6C30',hairL:'#F9B56E',iris:'#5A9150',exp:{},
  back(){cap0()},wear(o){crew(o.top.c,82,30,104);x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*TAU/10,r=i%2?8:17;x.lineTo(cos(a)*r,136+sin(a)*r)}x.closePath();x.lineWidth=4;x.strokeStyle=x.fillStyle='#FFE27A';x.stroke();x.fill()},
  skinned(){freckles('rgba(176,92,52,.5)',FRECKLES)},
  front(){both(s=>mass([20,-108,54,-104,66,-60,60,-22,59,-8,57,2,53,12],[24,-80,42,-70,50,-50,52,-32,53,-18,52,-6,50,8],{n:26,hi:s<0?.3:.7}));
    /* it was combed on Sunday */
    locks([[-42,-84,-68,-104,8,5],[-34,-94,-56,-120,8,6],[-22,-100,-34,-132,9,5],[-6,-104,-10,-132,9,4],[10,-104,16,-136,9,-4],[24,-100,40,-128,9,-5],[36,-92,60,-114,8,-6],[46,-80,70,-92,8,-5]],{hi:.35});
    mass([-48,-78,-34,-118,36,-120,50,-76],[-48,-62,-20,-86,24,-84,50,-60],{n:30,hi:.3});
    locks([[-42,-84,-50,-34,10,-6],[-30,-92,-38,-40,10,-7],[-16,-96,-23,-37,10,-6],[-2,-98,-5,-42,10,-5],[12,-96,14,-36,10,5],[26,-92,31,-41,10,6],[40,-84,48,-36,9,5]],{hi:.35,cast:1})}}),
 sonya:Object.assign({},GIRL,{hair:'#73472D',hairL:'#C48A5C',iris:'#7E5232',
  back(){side(-1,()=>tailOf(40));tailOf(40);cap0()},
  wear(o){crew(o.top.c,76,30,104);both(s=>{const d='M0 106C10 104 22 98 28 91C44 94 54 104 50 116C36 124 12 122 0 106z';x.save();x.translate(1,3);fill(d,'rgba(120,70,10,.25)');x.restore();fill(d,s<0?'#FFFFFF':'#F6F0F6');line(d,'rgba(130,115,150,.5)',1.1)});ball(0,108,3.8,'#E8435A','#8A1F35')},
  front(){mass([-1,-113,-36,-112,-46,-70,-42,-32],[0,-113,-8,-90,-8,-60,-6,-31],{n:30,hi:.45,cast:1});mass([1,-113,36,-112,46,-70,42,-32],[-1,-113,-6,-90,-9,-60,-7,-31],{n:32,hi:.5,cast:1});
both(s=>{mass([2,-113,36,-113,60,-88,61,-36,61,-24,59,-12,55,2],[0,-112,24,-100,39,-66,43,-34,48,-24,52,-8,52,4],{n:44,hi:s<0?.35:.6,cast:1})});
    both(()=>{oval(58,-62,7.6,8.6,lin(50,-70,66,-54,[0,'#FF8A9A'],[.5,'#E8435A'],[1,'#9A1F38']));ball(58,-62,4,'#F2667A','#9A1F38')})}}),
 photo:Object.assign({},MAN,{hair:'#4C3426',iris:'#7A5638',age:.55,nose:[33,13.6,5],red:.2,f:[48.5,51.5,41,50,18,86],brow:[5.4,10,4],crease:.22,rouge:.34,exp:GRIN,
  back(){cap0()},wear(o){crew(o.collar,104,37,122);both(s=>cloth(`M22 118C34 112 44 106 48 105C74 110 96 122 104 152L26 152C22 140 20 128 22 118z`,o.top.c,10,110));both(()=>{line('M52 128L80 134M56 128L55 152',al(tone(o.top.c).d,.5),1.4)});collar(o.collar,10);line('M-40 104C-34 128 -20 144 -8 152M40 104C34 128 20 144 8 152','#4A2C24',4.4);line('M-41 104C-35 128 -21 144 -9 152','rgba(255,230,200,.35)',1)},
  skinned(o){stubble(o,'#5A3A2E',.14)},
  front(o){temples(6);tash('#4C3426');flat(o.cap.c)},size:284,at:.5}),
 courier:Object.assign({},MAN,{hair:'#2C2228',iris:'#6A4630',f:[49.5,51,42,50,18,84],
  back(){cap0()},wear(o){crew(o.top.c,106,38,122);fill('M-24 96C-10 112 10 112 24 96L0 126z',mix(S.c,S.d,.3));line('M0 124L0 152',al(tone(o.top.c).d,.6),1.4);collar(o.top.c,12);buttons([[3,138]])},
  skinned(o){stubble(o,'#33222A',.16)},
  front(o){temples(0);peak(o.cap.c,'#FFFFFF');ball(0,-88,6,'#F2B632','#A8740E')},size:284,at:.5})});
/* hair combed back from the forehead: y its lower edge in the middle, low where it ends at the ears */
const swept=(y=-66,top=-117,o,low=-2)=>both(s=>{const q=[51.5,low,50,-32,32,y,0,y];mass(q,[56,low+4,68,-62,46,top,0,top],Object.assign({n:80,across:1,hi:s<0?.62:.42,cast:1},o));roots(q,8,top-10,{n:44})});
/* a full beard, len below the chin; the mouth stays free. o.slim: close to the cheeks, the ears stay free */
const beard=(len,c,o)=>{const e=o&&o.slim?1:0;const[,cw,jw,jy,,c0]=F.f,[m,q0,,L]=F.mouth,q=q0*E.q,ch=c0+E.drop,l=m+L+E.open*.9+5,h=c?tone(c):H;both(s=>mass([cw-4,-12,cw-5,12,q+17,m-17,q+7,m-8,q+8,m+4,q*.7,l,0,l],[cw+2-e*2,-12,cw+8-e*7,20,jw+13-e*4,jy-8,jw+7-e*2,jy+10,jw-2,ch+len*.7,17,ch+len,0,ch+len],Object.assign({n:110,across:1,hi:s<0?.45:.2,c:h},o)));soft(0,l+4,q*.6,5,h.d,.5)};
/* spectacles: r the glass, c the rim, y how far down the nose */
const glasses=(r,c,y=2,w=2.4)=>turned(()=>{const X=F.eye[0]+.6,t=tone(c),hi=mix(c,'#FFFFFF',.55);both(s=>{oval(X,y,r,r*.95,'rgba(225,242,250,.14)');line(`M${X+r-1} ${y-4}L${F.f[1]-1} ${y-7}`,c,w*.8);x.beginPath();x.ellipse(X,y,r,r*.95,0,0,TAU);x.strokeStyle=t.d;x.lineWidth=w+.8;x.stroke();x.strokeStyle=c;x.lineWidth=w;x.stroke();x.beginPath();x.ellipse(X,y-.4,r,r*.95,0,s<0?-1.9:-2.9,s<0?-.6:-1.7);x.strokeStyle=hi;x.lineWidth=w*.4;x.stroke()});line(`M${-X+r-.4} ${y-2}Q0 ${y-7} ${X-r+.4} ${y-2}`,t.d,w+.6);line(`M${-X+r-.4} ${y-2}Q0 ${y-7} ${X-r+.4} ${y-2}`,c,w*.8);for(const s of[-1,1])line(`M${s*X-r*.62} ${y-r*.1}Q${s*X-r*.52} ${y-r*.55} ${s*X-r*.14} ${y-r*.66}`,'rgba(255,255,255,.75)',1.7)});
/* a bunch of hair at the side, down from its ribbon at x */
const tailOf=X=>{mass([X+14,-72,X+42,-88,X+58,-52,X+52,-18,X+48,6,X+58,20,X+44,44],[X+14,-52,X+20,-40,X+16,-20,X+20,0,X+22,20,X+36,30,X+44,44],{n:36,hi:.35})};
/* a moustache: two wings */
const tash=(c,w=30,y=0,o)=>turned(()=>{const n=F.nose[0]+4+y,h=tone(c);both(s=>mass([0,n+2,w*.35,n-1,w*.75,n+4,w,n+16+(o||0)],[0,n+13,w*.3,n+17,w*.65,n+19,w,n+16+(o||0)],{n:26,hi:s<0?.3:.25,c:h,w:4}))},15+15*!F.beard);
/* a soft flat cap; a cap with a peak and, l, its front */
const flat=c=>{const d='M-60 -58C-78 -84 -54 -124 4 -126C62 -128 84 -92 62 -60C30 -66 -30 -66 -60 -58z';shadeOn();cloth(d,c,-70,70);const t=tone(c);within(d,()=>{soft(-24,-104,40,20,t.l,.6,-.3);soft(50,-82,30,40,t.d,.5)});line('M4 -126C-14 -112 -28 -96 -34 -72M4 -126C24 -112 38 -96 42 -72',al(t.d,.45),1.4);
  const p='M-55 -54C-34 -76 34 -76 55 -54C64 -44 46 -44 32 -50C12 -58 -12 -58 -32 -50C-46 -44 -64 -44 -55 -54z';fill(p,lin(0,-74,0,-44,[0,mix(c,t.l,.4)],[.6,mix(c,t.d,.4)],[1,mix(c,t.d,.9)]));line(p,al(t.d,.6),1.1);ball(4,-125,5,c)};
const peak=(c,l)=>{const t=tone(c),d='M-58 -46C-66 -98 -40 -126 0 -126C40 -126 66 -98 58 -46C30 -64 -30 -64 -58 -46z';shadeOn();cloth(d,c,-60,60);within(d,()=>{if(l){fill('M-32 -52C-36 -100 -18 -122 0 -122C18 -122 36 -100 32 -52z',lin(-30,0,34,0,[0,l],[1,mix(l,'#7A6A8A',.22)]));line('M-32 -52C-36 -100 -18 -122 0 -122C18 -122 36 -100 32 -52',al(t.d,.4),1.2)}soft(-28,-102,26,20,'#FFFFFF',.3,-.5);soft(52,-80,24,44,t.d,.5)});ball(0,-126,4,c);
  const p='M-56 -46C-40 -70 40 -70 56 -46C64 -30 42 -36 28 -42C10 -48 -10 -48 -28 -42C-42 -36 -64 -30 -56 -46z';fill(p,lin(-20,-66,20,-36,[0,mix(c,t.l,.55)],[.5,mix(c,t.d,.2)],[1,mix(c,t.d,.85)]));line(p,al(t.d,.6),1.1)};
/* a hat with a brim all round. o: w half the brim, r half the crown, h its height, y where it sits, band its ribbon, t how high that is, straw: plaited */
const brim=(c,o={})=>{const w=o.w||78,r=o.r||47,h=o.h||62,y=o.y||-60,t=o.t||9,T=tone(c),b=`M${-w} ${y+5}C${-w*.72} ${y-17} ${w*.72} ${y-17} ${w} ${y+5}C${w*.84} ${y+22} ${w*.4} ${y+15} 0 ${y+15}C${-w*.4} ${y+15} ${-w*.84} ${y+22} ${-w} ${y+5}z`,d=`M${-r} ${y}C${-r-2} ${y-h*.72} ${-r*.66} ${y-h} 0 ${y-h}C${r*.66} ${y-h} ${r+2} ${y-h*.72} ${r} ${y}C${r*.4} ${y+7} ${-r*.4} ${y+7} ${-r} ${y}z`,low=k=>`M${-r} ${y-k}C${-r*.4} ${y+7-k} ${r*.4} ${y+7-k} ${r} ${y-k}`;shadeOn();
  fill(b,lin(-w,y-14,w,y+18,[0,mix(c,T.l,.75)],[.5,c],[1,mix(c,T.d,.7)]));within(b,()=>{if(o.straw)for(let i=1;i<7;i++)line(`M${-w+i*5} ${y+4}C${-w*.7+i*4} ${y-15+i*3} ${w*.7-i*4} ${y-15+i*3} ${w-i*5} ${y+4}M${-w+i*5} ${y+5}C${-w*.8+i*4} ${y+20-i*2.6} ${w*.8-i*4} ${y+20-i*2.6} ${w-i*5} ${y+5}`,al(i%2?T.d:T.l,.42),1);soft(6,y+3,r*1.25,9,T.d,.75)});line(`M${-w} ${y+5}C${-w*.84} ${y+22} ${-w*.4} ${y+15} 0 ${y+15}C${w*.4} ${y+15} ${w*.84} ${y+22} ${w} ${y+5}`,al(T.d,.55),1.4);
  fill(d,lin(-r,y-h,r,y,[0,mix(c,T.l,.7)],[.45,c],[1,mix(c,T.d,.75)]));within(d,()=>{if(o.straw)for(let i=1;i<9;i++)line(low(i*7+2),al(i%2?T.d:T.l,.42),1);soft(-r*.4,y-h*.72,r*.4,h*.2,T.l,.6,-.4);soft(r*.9,y-h*.4,r*.4,h*.5,T.d,.55);if(o.band){const q=tone(o.band);x.lineCap='butt';line(low(t/2),lin(-r,0,r,0,[0,mix(o.band,q.l,.45)],[.4,o.band],[1,mix(o.band,q.d,.7)]),t);line(low(t+.6),al(q.d,.5),1.1);x.lineCap='round'}})};
/* what a hat does to a forehead */
const shadeOn=()=>within(face0,()=>{soft(0,-52,58,24,S.d,.62)});

/* ================= painted once, then kept =================
   for each face, expression and size (and what state() of a person says, if he changes from level to level); the oldest go when all together take more than KEEP */
const HEAD=290,KEEP=6e6,kept=new Map();let bytes=0;
function picture(who,f,w,h,part=0,turn=0){const a=P.outfit,own=FACE[who]&&FACE[who].state,key=[who,f||'smile',w,h,part,turn,who==='dasha'?a.band+a.apron:own?own():''].join();let c=kept.get(key);if(c)kept.delete(key);else{c=document.createElement('canvas');c.width=w;c.height=h;paint(c,who,f,part,turn);bytes+=w*h*4}kept.set(key,c);
  for(const[k,o]of kept){if(bytes<=KEEP||o===c)break;bytes-=o.width*o.height*4;o.width=0;kept.delete(k)}return c}
/* face: smile worried beaming sad (sorry) cheeky asleep talk. The canvas may have any size and shape; picture gives one that is not to be painted on */
P.picture=picture;P.portrait=(cv,who,f)=>{if(!cv.width||!cv.height)return;const c=picture(who,f,cv.width,cv.height),y=cv.getContext('2d');y.save();y.setTransform(1,0,0,1,0,0);y.globalAlpha=1;y.clearRect(0,0,cv.width,cv.height);y.drawImage(c,0,0);y.restore()};
P.pictures=()=>bytes;
/* the head of a large figure, at 0,0 of c as people.js draws it: t how far it is turned (sine), part as in paint, u how many units of c to one here, px pixels to a unit of c */
P.head=(c,who,f,t,part,u,px)=>{const n=max(12,Math.ceil(HEAD*u*px/2))*2,m=Math.ceil(n*1.1),k=picture(who,f,n,m,part,Math.round(t*12)/12),w=HEAD*u,y=7-(FACE[who].f||DEFAULT.f)[5]*u-m/n*w*.6;/* the far half is narrower */for(const s of[-1,1]){const q=t*s>0?1-.3*t*s:1-.06*t*s,e=s<0?2:0;c.drawImage(k,s<0?0:n/2,0,n/2+e,m,s<0?-w/2*q:0,y,w/2*q*(1+2*e/n),m/n*w)}};
P.paint={get x(){return x},get S(){return S},get H(){return H},get F(){return F},get E(){return E},R,fill,line,lin,soft,within,both,side,tone,cloth,oval,ball,mass,lock,locks,wisps,curls,ringlets,mop,roots,bare,star,petals,braid,at,edge,crew,collar,buttons,freckles,FRECKLES,stubble,temples,cap0,swept,beard,glasses,tailOf,tash,flat,peak,brim,shadeOn,drop,turned,GIRL,BOY,MAN,GRIN};
})(globalThis.SN=globalThis.SN||{});
