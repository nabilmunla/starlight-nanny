/* Penthouse "Cloud Nine": the world picture. Evening sun over a big city far below, the tower we stand on, the pool deck that hangs out
   over the edge, floors, rugs, back walls. DESIGN 15. Bricks: SN.kit.
   The wall pieces of the map (lift, windows, portraits) are painted here in their clean state, exactly on their cells; what moves on them,
   and the dusty portraits, comes from furn.js: SN.shell.portrait(q,'pic1'|'pic2',u,v,w,h) paints one again, .patch the bare wall behind it. */
(function(SN){'use strict';
const{lt,dk,mix,al,grad,poly,rr,el,box,onL,onR,floorShadow}=SN.iso,P=SN.P,TAU=Math.PI*2;
const{U,WH,oval,smooth,line,prism,cyl,ball,leaf,frond,bush,flower,flat,plate,vase,shine,quad,segs,lounger,parasol,pot,palm,hedge,floors,L,R,uL,uR,trims,boardShade,foot,shades,kerbShade}=SN.kit;
const IV='#F4EFE6',BR='#D9A441',EM='#1F7A5C',CO='#F2706B',SKY='#8FC9F0',PEACH='#FFD9B8',BLUE='#A9BEDD',INK='#5C6B8C';
const lay=(x,pts,c,l,w)=>{poly(x,pts);x.fillStyle=c;x.fill();if(l)line(x,l,w||.8)},brass=(q,v,h)=>grad(q,[0,v],[0,v+h],[0,'#F7DC92'],[.5,BR],[1,'#A97524']);

/* ================= the world outside =================
   The city is a real one: a plan in blocks seen from above, Q(r,f,h): r to the right, f away from us, h up -> units. Everything upright
   leans away from the point far below us, the tower too: that makes the height. */
const NX=84,NY=1900,HZ=-20,Q=(r,f,h=0)=>{const s=820/f,X=90+r*s,Y=s-160;return[X+(X-NX)/(NY-Y)*h*s,Y-h*s]};
const down=(p,t)=>[p[0]+(NX-p[0])*t,p[1]+(NY-p[1])*t];
/* what house and tower hide anyway */
const hid=(X,Y)=>{if(Y<Math.abs(X)/2-92)return false;const a=Y>252?-504+(NX+504)*(Y-252)/(NY-252):-504,b=Y>336?672+(NX-672)*(Y-336)/(NY-336):672;return X>a+5&&X<b-5};
/* the river: middle and half width for a height of the picture */
const RIV=[[-20,470,5],[8,560,11],[40,540,17],[80,612,26],[140,742,40],[210,880,62],[300,1010,90]];
const river=Y=>{for(let i=1;i<RIV.length;i++)if(Y<=RIV[i][0]){const a=RIV[i-1],b=RIV[i];let t=(Y-a[0])/(b[0]-a[0]);const m=a[2]+(b[2]-a[2])*t;t=t*t*(3-2*t);return[a[1]+(b[1]-a[1])*t,m]}return[1100,90]};

function sky(x){x.fillStyle=grad(x,[0,-230],[0,HZ+6],[0,'#69B4EA'],[.42,SKY],[.68,'#FFE6C6'],[.86,'#FFCB98'],[1,'#FFB57E']);x.fillRect(-640,-230,1460,230);
  /* the sun and its light */
  const s=[262,-74],g=x.createRadialGradient(...s,20,...s,260);g.addColorStop(0,'rgba(255,208,112,.95)');g.addColorStop(.22,'rgba(255,205,130,.6)');g.addColorStop(1,'rgba(255,205,150,0)');x.fillStyle=g;x.fillRect(-60,-230,700,300);el(x,...s,34,34,'rgba(255,240,190,.5)');el(x,...s,24,24,'#FFFBE6');line(x,'#FFE7A0',1.6);
  for(const[X,Y,s]of[[-430,-92,.62],[-190,-134,.8],[60,-162,.6],[470,-108,.85],[700,-134,.62]])cloud(x,X,Y,s,1);skyline(x,-640,820,HZ+8,1)}
/* white above, the evening on its flat underside */
function cloud(x,X,Y,s,a=.94){x.save();x.translate(X,Y);x.scale(s,s);const B=[[-62,6,15],[-44,-3,21],[-18,-13,27],[14,-9,25],[42,0,20],[62,8,13]];x.beginPath();for(const[u,v,r]of B){x.moveTo(u+r,v);x.ellipse(u,v,r,r*.78,0,0,TAU)}x.rect(-62,0,124,19);x.fillStyle=grad(x,[0,-34],[0,21],[0,`rgba(255,255,255,${a})`],[.5,`rgba(255,250,243,${a})`],[1,`rgba(255,200,166,${a})`]);x.fill();x.beginPath();for(const[u,v,r,p,q]of[[-44,-1,15,2.6,4.9],[-16,-8,20,3.1,5.4],[16,-5,18,4.2,6],[44,4,13,4.4,6.2]]){x.moveTo(u+Math.cos(p)*r,v+Math.sin(p)*r*.78);x.ellipse(u,v,r,r*.78,0,p,q)}line(x,'rgba(255,214,186,.75)',1.6);x.restore()}
/* towers against the sky, three depths. s: size */
function skyline(x,a,b,Y,s,seed='line'){const S=SN.rng(seed);for(const[c,lo,hi,w0,d]of[['#EBC3BE',10,34,16,-5],['#B5B6DA',14,56,20,0],['#8399CB',8,38,24,6]]){const lit=[];x.beginPath();for(let X=a;X<b;){const w=(w0*.6+S()*w0)*s,h=(lo+S()*S()*(hi-lo)*1.25)*s,k=S(),y=Y+d*s;
      x.moveTo(X,y+40);x.lineTo(X,y-h);if(k<.14&&h>lo*1.3*s){x.lineTo(X+w*.35,y-h-5*s);x.lineTo(X+w*.46,y-h-10*s);x.lineTo(X+w*.5,y-h-24*s);x.lineTo(X+w*.54,y-h-10*s);x.lineTo(X+w*.65,y-h-5*s)}else if(k<.26&&(s<1||X<215||X>300)){x.quadraticCurveTo(X+w*.5,y-h-w*.6,X+w,y-h)}else if(k<.45){x.lineTo(X+w*.25,y-h);x.lineTo(X+w*.25,y-h-6*s);x.lineTo(X+w*.75,y-h-6*s);x.lineTo(X+w*.75,y-h)}else if(k<.55)x.lineTo(X+w,y-h-8*s);
      x.lineTo(X+w,y-h);x.lineTo(X+w,y+40);lit.push([X,y-h,w,h]);X+=w*(S()<.3?1.25:.96)}x.fillStyle=c;x.fill();
    x.fillStyle=lt(c,.3);for(const[X,t,w,h]of lit)x.fillRect(X,t,w*.3,h+30);x.beginPath();for(const[X,t,w,h]of lit)for(let v=5*s;v<h;v+=5*s)if(w>8*s){x.moveTo(X+w*.4,t+v);x.lineTo(X+w*.85,t+v)}line(x,'rgba(255,255,255,.35)',.8*s)}}

function ground(x){x.fillStyle=grad(x,[0,HZ],[0,560],[0,'#FFD3B4'],[.12,'#DCCBD2'],[.4,'#B4C2DA'],[1,'#A2B3CF']);x.fillRect(-640,HZ+10,1460,720);
  /* the river with the sun on it, two banks */
  for(const[m,c]of[[5,'#E9E2DA'],[0,0]]){const a=[],b=[];for(let Y=HZ+8;Y<=300;Y+=8){const[c,w]=river(Y),k=w+m*(Y+60)/160;a.push([c-k,Y]);b.unshift([c+k,Y])}poly(x,a.concat(b));x.fillStyle=c||grad(x,[0,HZ],[0,200],[0,'#FFE2B0'],[.35,'#8FC4E2'],[1,'#4FA6D2']);x.fill()}
  const S=SN.rng('glit');x.beginPath();for(let i=0;i<110;i++){const Y=HZ+10+S()*S()*230,[c,w]=river(Y),k=2+(Y+30)*.045,X=c+(S()*1.7-.85)*(w-k);x.moveTo(X-k,Y);x.lineTo(X+k,Y)}line(x,'rgba(255,246,214,.85)',1.3);
  /* two boats */
  for(const[X,Y,s]of[[596,62,.7],[700,128,1.15]]){el(x,X-10*s,Y+3*s,17*s,2*s,'rgba(255,255,255,.7)');x.beginPath();x.moveTo(X-9*s,Y);x.lineTo(X+10*s,Y-2*s);x.lineTo(X+6*s,Y+3*s);x.lineTo(X-7*s,Y+3*s);x.closePath();x.fillStyle='#FFFFFF';x.fill();line(x,INK,.7);x.fillStyle=CO;x.fillRect(X-4*s,Y-4*s,7*s,3.4*s)}}

/* the blocks, worked out once: base a,b (streets run along both), size, height, colour. Nearest last */
const TOWN=['#FBEBD3','#F6CFA8','#EFA985','#E6EEF6','#A9CDE6','#FFF6E8','#DE8F78','#F5DC9E','#F3BFA6','#BFE0D8'];
/* trees and cars in the streets at our feet, some of them yellow taxis: [a,b,which way,size,what] */
function street(x,[a,b,A,e,q]){const m=G(a,b,0);if(q<.45){el(x,m[0]+1,m[1]+1,e*1.1,e*.8,'rgba(50,70,110,.25)');el(x,m[0],m[1]-e*.5,e,e*.9,'#5FA75A');el(x,m[0]-e*.25,m[1]-e*.8,e*.55,e*.45,'#97CF78');return}
  const c=q<.52?'#FFCB2E':['#FFFFFF','#F58E86','#5AA7D8','#FFFFFF'][q*90%4|0],l=.0125,w=.0052,C=(u,v,h)=>A?G(a+u*l,b+v*w,h):G(a+v*w,b+u*l,h);lay(x,[C(-1,-1,0),C(1,-1,0),C(1,1,0),C(-1,1,0)],dk(c,.3),'rgba(60,60,90,.6)',.6);lay(x,[C(-1,-1,.006),C(1,-1,.006),C(1,1,.006),C(-1,1,.006)],c);lay(x,[C(-.45,-.8,.009),C(.4,-.8,.009),C(.4,.8,.009),C(-.45,.8,.009)],lt(c,.45))}
let blocks=null;
function town(){if(blocks)return blocks;const S=SN.rng('town');blocks=[];const add=(p,lo,hi)=>{for(let a=-5;a<9;a+=p)for(let b=-5;b<9;b+=p){const f=(a+b)*.7071;if(f<lo||f>=hi)continue;const r=(a-b)*.7071,q=S(),v=S(),h0=S(),c=TOWN[S()*10|0],m=Q(r,f+p*.5);if(m[0]<-690||m[0]>870||m[1]>760)continue;
      const[rc,rw]=river(m[1]);if(Math.abs(m[0]-rc)<rw+p*400/f)continue;const w=p*(.62+S()*.16),d=p*(.62+S()*.16);let h=p*(.35+h0*.9);if(q>.9)h=p*(1.7+v*1.6);const park=q<.1;
      const c0=Q(r,f),t=Q(r,f+p*.7,h);if(hid(...c0)&&hid(...t)&&hid(...Q((a-b-p)*.7071,(a+b+p)*.7071,h))&&hid(...Q((a-b+p)*.7071,(a+b+p)*.7071,h)))continue;blocks.push({a,b,w,d,h,c,f,park,k:v,p})}};
  add(.17,3.1,6.2);add(.125,1.95,3.1);add(.1,.9,1.95);
  const p=.1,put=(a,b,A)=>{const f=(a+b)*.7071,m=G(a,b,0),q=S(),[c,w]=river(m[1]);if(q<.68&&f>.92&&f<1.95&&m[0]>-660&&m[0]<840&&!hid(...m)&&Math.abs(m[0]-c)>w+20)blocks.push({f:f-.04,go:[a,b,A,9/f,q],k:0})};
  for(let a=-3;a<3;a+=p)for(let b=-3;b<3;b+=p){put(a+p*.88,b+p*.5,0);put(a+p*.4,b+p*.88,1);put(a+p*.86,b+p*.12,0)}
  blocks.sort((m,n)=>n.f-m.f);return blocks}
const G=(a,b,h)=>Q((a-b)*.7071,(a+b)*.7071,h);
function blockAt(x,o){if(o.go)return street(x,o.go);const{a,b,w,d,h,f}=o,t=SN.clamp((f-1)/4.3,0,1),hz=c=>mix(mix(c,'#B4C8E6',.12+.16*Math.min(1,t*2.2)),'#FFD2B0',Math.max(0,t-.2)*.72),s=820/f;
  if(o.park){lay(x,[G(a,b,0),G(a+w,b,0),G(a+w,b+d,0),G(a,b+d,0)],hz('#93CC68'));const S=SN.rng('p'+a+b);for(let i=0;i<7;i++){const m=G(a+w*(.15+S()*.7),b+d*(.15+S()*.7),0),r=s*.014;el(x,m[0]+r*.3,m[1],r,r*.7,hz('#4E8F52'));el(x,m[0]-r*.1,m[1]-r*.7,r*.9,r*.85,hz('#79B65C'))}return}
  const lo=[G(a,b+d,0),G(a,b,0),G(a+w,b,0)],up=[G(a,b+d,h),G(a,b,h),G(a+w,b,h),G(a+w,b+d,h)],c=hz(o.c),near=f<2.6,L=mix(c,'#FFE3AE',.3*(1-t)),D=mix(c,'#8C86BE',.36-.16*t);
  lay(x,[up[0],up[1],lo[1],lo[0]],L);lay(x,[up[1],up[2],lo[2],lo[1]],D);lay(x,up,lt(c,.45));
  /* rows of windows; on the sunny side some of them flash */
  const n=Math.max(2,Math.round(h*s/(near?7.5:5)));if(h*s>8){x.save();if(near)x.setLineDash([s*.009,s*.006]);for(const k of[0,1]){x.beginPath();for(let i=1;i<n;i++){const z=h*i/n;if(k){x.moveTo(...G(a+w*.1,b,z));x.lineTo(...G(a+w*.92,b,z))}else{x.moveTo(...G(a,b+d*.92,z));x.lineTo(...G(a,b+d*.08,z))}}x.strokeStyle=k?al(dk(D,.34),near?.6:.32):al(mix(dk(L,.4),'#4E7FB0',.5),near?.55:.28);x.lineWidth=near?s*.0042:1;x.lineCap='butt';x.stroke()}
    if(o.k>.55){x.beginPath();const z=h*(.35+o.k*.5);x.moveTo(...G(a,b+d*.8,z));x.lineTo(...G(a,b+d*.3,z));x.strokeStyle='#FFE27A';x.lineWidth=near?s*.0042:1.2;x.stroke()}x.restore()}
  if(near){x.beginPath();x.moveTo(...lo[0]);x.lineTo(...up[0]);x.lineTo(...up[3]);x.lineTo(...up[2]);x.lineTo(...lo[2]);x.moveTo(...up[0]);x.lineTo(...up[1]);x.lineTo(...up[2]);x.moveTo(...up[1]);x.lineTo(...lo[1]);line(x,al(mix(dk(o.c,.5),BLUE,.35),.8),.7);
    /* on the roof: a garden, a pool, a box */
    const k=o.k,i=(u,v)=>G(a+w*u,b+d*v,h);if(k<.24)lay(x,[i(.15,.15),i(.85,.15),i(.85,.85),i(.15,.85)],hz('#9CD072'));else if(k<.34)lay(x,[i(.25,.2),i(.75,.2),i(.75,.8),i(.25,.8)],'#6FD0E6','#FFFFFF',1.2);else{const e=k<.7?[[.4,.4],[.78,.4],[.78,.75],[.4,.75]]:[[.2,.45],[.5,.45],[.5,.8],[.2,.8]],z=h+.012;const q=e.map(v=>G(a+w*v[0],b+d*v[1],z)),r=e.map(v=>i(...v));lay(x,[q[3],q[0],r[0],r[3]],L);lay(x,[q[0],q[1],r[1],r[0]],D);lay(x,q,lt(c,.7))}}}
/* in slices that take about the same time: near ones cost three times as much */
const part=(n,m)=>function town_(x){const l=town(),k=l.map(o=>o.go?.5:o.f<2.6?3:1),all=k.reduce((a,b)=>a+b,0);let u=0;l.forEach((o,i)=>{if(u>=all*n/m&&u<all*(n+1)/m)blockAt(x,o);u+=k[i]})};

/* the bridge: red, two gates, hanging ropes */
function bridge(x){const a=[546,112],b=[716,62],at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],c='#E8705E';
  x.beginPath();x.moveTo(a[0],a[1]+5);x.lineTo(b[0],b[1]+4);line(x,'rgba(40,70,110,.25)',7);x.beginPath();x.moveTo(...a);x.lineTo(...b);line(x,'#8F3F3A',5.6);line(x,c,4);line(x,'#FFE4CE',1.2);
  const T=[.24,.74],H=34;x.beginPath();for(const t of T){const p=at(t);for(const d of[-2.4,2.4]){x.moveTo(p[0]+d,p[1]+9+d);x.lineTo(p[0]+d,p[1]-H+d)}x.moveTo(p[0]-2.4,p[1]-H+4);x.lineTo(p[0]+2.4,p[1]-H+7)}line(x,'#8F3F3A',3.6);line(x,c,2.4);
  x.beginPath();const top=t=>{const p=at(t);return[p[0],p[1]-H]},p1=top(T[0]),p2=top(T[1]),m=at(.49);x.moveTo(...a);x.quadraticCurveTo(at(.14)[0],at(.14)[1]-6,...p1);x.quadraticCurveTo(m[0],m[1]+20,...p2);x.quadraticCurveTo(at(.86)[0],at(.86)[1]-6,...b);for(let i=1;i<9;i++){const t=T[0]+(T[1]-T[0])*i/9,p=at(t),w=(i/9-.5)*2;x.moveTo(...p);x.lineTo(p[0],p[1]-6-(H-8)*w*w)}line(x,c,1)}

/* two neighbours that come nearly up to us: the left one with a garden on its roof, the right one with a landing place */
function shaft(x,X,Y,w,d,n,c,glass){const A=[X-d,Y-d/2],B=[X,Y],C=[X+w,Y-w/2],D=[X+w-d,Y-w/2-d/2],t=n/(n+22);for(const[p,q,g,i]of[[A,B,glass,0],[B,C,dk(glass,.2),1]]){const P2=down(p,t),Q2=down(q,t);lay(x,[p,q,Q2,P2],g);x.beginPath();for(let k=1;k<n;k++){const s=k/(k+22);x.moveTo(...down(p,s));x.lineTo(...down(q,s))}line(x,i?dk(c,.14):c,4);x.beginPath();for(let k=0;k<6;k++){const u=k/5,m=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];x.moveTo(...m);x.lineTo(...down(m,t))}line(x,i?dk(c,.18):c,2);poly(x,[p,q,Q2,P2]);x.fillStyle=grad(x,[0,p[1]],[0,P2[1]],[0,'rgba(200,214,236,.1)'],[1,'rgba(214,214,230,.6)']);x.fill();line(x,dk(c,.45),.9)}
  lay(x,[A,B,C,D],lt(c,.4),dk(c,.45),1);return(u,v)=>[B[0]+(C[0]-B[0])*u+(A[0]-B[0])*v,B[1]+(C[1]-B[1])*u+(A[1]-B[1])*v]}
const TIP=[0,0];
function neighbours(x){
  let g=shaft(x,-452,46,92,78,14,'#F3E8DA','#8FC0DC');lay(x,[g(.06,.06),g(.94,.06),g(.94,.94),g(.06,.94)],'#A9D67C','#6E9A50');lay(x,[g(.1,.12),g(.5,.12),g(.5,.5),g(.1,.5)],'#5CCBE4','#FFFFFF',2.4);lay(x,[g(.58,.08),g(.9,.08),g(.9,.5),g(.58,.5)],'#E3C49A','#A88458');
  for(const[u,v,r]of[[.9,.9,10],[.7,.9,8],[.5,.92,9],[.28,.9,10],[.1,.88,8],[.9,.68,8],[.1,.64,7]]){const p=g(u,v);el(x,p[0]+3,p[1]+2,r,r*.5,'rgba(50,80,60,.25)');bush(x,p[0],p[1]-r*.6,r,'#63AE55',u*9+v,.9)}
  const p=g(.74,.3);x.beginPath();x.moveTo(...p);x.lineTo(p[0],p[1]-16);line(x,'#8A6A50',1.6);x.beginPath();x.moveTo(p[0]-15,p[1]-13);x.quadraticCurveTo(p[0],p[1]-30,p[0]+15,p[1]-13);x.quadraticCurveTo(p[0],p[1]-8,p[0]-15,p[1]-13);x.fillStyle='#FFFFFF';x.fill();line(x,'#8F5A4A',.8);x.beginPath();x.moveTo(p[0]-5,p[1]-11);x.quadraticCurveTo(p[0]-4,p[1]-19,p[0],p[1]-21.5);x.quadraticCurveTo(p[0]+4,p[1]-19,p[0]+5,p[1]-11);x.fillStyle=CO;x.fill();
  g=shaft(x,520,112,74,88,12,'#EBD3BC','#7FA8CC');const m=g(.5,.5);el(x,...m,36,18,'#5F7396');el(x,...m,31,15.5);line(x,'#FFFFFF',2);x.beginPath();x.moveTo(m[0]-11,m[1]-1);x.lineTo(m[0]+1,m[1]-7);x.moveTo(m[0]-1,m[1]+7);x.lineTo(m[0]+11,m[1]+1);x.moveTo(m[0]-5,m[1]-4);x.lineTo(m[0]+5,m[1]+4);line(x,'#FFFFFF',3);
  /* a slim one with a crown, further off */
  g=shaft(x,392,18,22,22,9,'#D9B9B0','#B59DB6');const q=g(.5,.5);for(const[k,h,c]of[[1,0,'#E9CFC2'],[.68,12,'#F1DCCB'],[.38,24,'#F8E9D8']]){const w=20*k;lay(x,[[q[0]-w,q[1]-h],[q[0],q[1]-h+w/2],[q[0],q[1]-h+w/2-12],[q[0]-w,q[1]-h-12]],c);lay(x,[[q[0]+w,q[1]-h],[q[0],q[1]-h+w/2],[q[0],q[1]-h+w/2-12],[q[0]+w,q[1]-h-12]],dk(c,.16));lay(x,[[q[0]-w,q[1]-h-12],[q[0],q[1]-h-12-w/2],[q[0]+w,q[1]-h-12],[q[0],q[1]-h-12+w/2]],lt(c,.4))}x.beginPath();x.moveTo(q[0],q[1]-34);x.lineTo(q[0],q[1]-66);line(x,'#C08A7A',2);TIP[0]=q[0];TIP[1]=q[1]-68}

/* clouds that float lower than the house */
const cloudsBack=x=>{cloud(x,-566,214,.95);cloud(x,-596,470,1.05);cloud(x,772,262,.9)},cloudsFront=x=>{cloud(x,-330,640,1.35,.9);cloud(x,-150,690,1,.85);cloud(x,700,664,1.15,.9)};

/* ---------- our own tower: storeys that get smaller on their way down ---------- */
const tn=n=>n/(n+24);
function face(x,left){const S=SN.rng(left?'fl':'fr'),n0=left?0:28,len=left?28:21,at=(i,t)=>down(left?P(i,21):P(28,21-i),t),G0=left?'#7DBCE2':'#5690BE';
  lay(x,[at(0,0),at(len,0),at(len,.31),at(0,.31)],G0);
  for(let n=0;n<11;n++){const a=tn(n+.24),b=tn(n+1);if(at(left?28:0,a)[1]>705)break;for(let i=0;i<len;i+=1.75){if(at(i,a)[1]>705&&at(i+1.75,a)[1]>705)continue;const q=S(),j=Math.min(len,i+1.75),c=q<.12?'#FFE3A6':q<.2?'#F9C99A':q<.5?lt(G0,.16):q<.7?dk(G0,.07):G0,z=[at(i,a),at(j,a),at(j,b),at(i,b)];lay(x,z,c);
      if(q>.2&&q<.36){/* curtains */lay(x,[at(i,a),at(i+.5,a),at(i+.4,b),at(i,b)],'rgba(255,250,240,.75)');lay(x,[at(j-.5,a),at(j,a),at(j,b),at(j-.4,b)],'rgba(255,250,240,.75)')}else if(q>.86){lay(x,[at(i,a),at(j,a),at(j,a+(b-a)*.45),at(i,a+(b-a)*.45)],'rgba(255,250,240,.7)')}}
    /* the sills between them */
    const e=tn(n+.24),f=tn(n);lay(x,[at(0,f),at(len,f),at(len,e),at(0,e)],left?'#F7F1E7':'#D3CBC6');x.beginPath();x.moveTo(...at(0,e));x.lineTo(...at(len,e));line(x,'rgba(70,80,110,.45)',1)}
  x.beginPath();for(let i=0;i<=len;i+=1.75){x.moveTo(...at(i,0));x.lineTo(...at(i,.31))}line(x,left?'#F7F1E7':'#D3CBC6',2.6);
  /* evening light goes across it, the depth turns to mist */
  if(left){lay(x,[at(3,0),at(9,0),at(16,.31),at(9.5,.31)],'rgba(255,238,206,.42)');lay(x,[at(11,0),at(12.4,0),at(20,.31),at(18.4,.31)],'rgba(255,240,210,.42)');lay(x,[at(19,0),at(24,0),at(33,.31),at(28,.31)],'rgba(255,238,206,.3)')}
  poly(x,[at(0,0),at(len,0),at(len,.31),at(0,.31)]);x.fillStyle=grad(x,[0,left?320:420],[0,720],[0,'rgba(214,222,240,0)'],[1,'rgba(226,224,238,.5)']);x.fill();line(x,'#7F7A8C',1)}
/* balconies on the left face: i along it, n which storey */
function balcony(x,i,n,w,k){const g=1.15,t=tn(n+1),u=tn(n+.62),A=(a,b,t)=>down(P(a,21+b),t);lay(x,[A(i,0,t),A(i+w,0,t),A(i+w,g,t),A(i,g,t)],'#E9DDCB');lay(x,[A(i,g,t),A(i+w,g,t),A(i+w,g,tn(n+1.13)),A(i,g,tn(n+1.13))],'#FFFDF7','#94899A',.7);lay(x,[A(i+w,0,t),A(i+w,g,t),A(i+w,g,tn(n+1.13)),A(i+w,0,tn(n+1.13))],'#CFC6C2','#94899A',.7);
  const p=A(i+.7,.5,t),q=A(i+w-.7,.5,t),s=1-t*1.5;bush(x,p[0],p[1]-12*s,11*s,'#5DAA52',i,1);if(k){x.save();x.translate(q[0],q[1]);x.beginPath();x.moveTo(0,0);x.lineTo(0,-30*s);line(x,'#8A6A50',2);x.beginPath();x.moveTo(-24*s,-24*s);x.quadraticCurveTo(0,-50*s,24*s,-24*s);x.quadraticCurveTo(0,-15*s,-24*s,-24*s);x.fillStyle=k;x.fill();line(x,dk(k,.45),.8);x.restore()}else bush(x,q[0],q[1]-10*s,9*s,'#79BF62',i+3,1);
  lay(x,[A(i,g,u),A(i+w,g,u),A(i+w,g,t),A(i,g,t)],'rgba(214,238,248,.5)','#E8EEF2',1.4);lay(x,[A(i+w,0,u),A(i+w,g,u),A(i+w,g,t),A(i+w,0,t)],'rgba(170,205,225,.5)','#E8EEF2',1.4)}
function towerLeft(x){face(x,true)}
function towerMore(x){balcony(x,3.6,.55,4.4,CO);balcony(x,12.2,1.55,4.4,0);balcony(x,1.8,3.55,4.4,'#FFD25E');balcony(x,20.2,.55,4.2,'#FFFFFF');
  /* the edge of our floor: a white band with brass, and boxes of flowers outside of the kerb */
  onL(x,0,21.12,-13,13,q=>{q.fillStyle=grad(q,[0,0],[0,13],[0,'#FFFDF7'],[1,'#E3D8C8']);q.fillRect(-4,0,28*U+4,13);q.fillStyle=BR;q.fillRect(-4,9.6,28*U+4,1.6)});onR(x,28.12,21.12,-13,13,q=>{q.fillStyle=grad(q,[0,0],[0,13],[0,'#DCD2C6'],[1,'#BFB3AA']);q.fillRect(0,0,21*U+4,13);q.fillStyle='#A97524';q.fillRect(0,9.6,21*U+4,1.6)});
  const S=SN.rng('box');for(const[a,w]of[[1.2,3.4],[7.4,3.4],[13.6,3.8],[20.4,5.6]]){box(x,a,21.2,-15,w,.6,11,{c:'#FFFFFF',top:'#6A4A38'});for(let i=0;i<w*5;i++){const p=P(a+.12+i*(w-.24)/(w*5),21.5,-4),h=8+S()*13;if(i%3===0){x.beginPath();x.moveTo(p[0],p[1]);x.quadraticCurveTo(p[0]-3,p[1]+h*.4+6,p[0]-2+S()*4,p[1]+h+9);line(x,'#4E9E48',1.6);for(let k=1;k<4;k++)el(x,p[0]-2+(k%2)*3,p[1]+6+(h)*k/3,2.6,1.9,k%2?'#6DBB55':'#58A94E',.5)}else el(x,p[0],p[1]+S()*3,4,3.2,i%2?'#5DB356':'#4E9E48')}
    for(let i=0;i<w*3.4;i++){const p=P(a+.15+S()*(w-.3),21.3+S()*.4,-3);flower(x,p[0],p[1]+S()*4,[CO,'#FFFFFF','#FFD34E',CO][i&3],2.3)}}}
const towerRight=x=>face(x,false);

/* ---------- the pool deck: one flight down, it hangs out of the right side of the tower. D: how far below our floor ---------- */
const D=46,X0=28.12,X1=34,Y0=1.2,Y1=18.6,PX=31,PY=3,PZ=13.6;
const low=(x,f)=>{x.save();x.translate(0,D);f(x);x.restore()};
function deck(x){low(x,x=>{poly(x,[P(X0,Y1),P(X1,Y1),P(X1,Y1,-22),P(X0,Y1,-22)]);x.fillStyle=grad(x,[0,P(X0,Y1)[1]],[0,P(X1,Y1)[1]+22],[0,'#FFFDF7'],[1,'#E3D8C8']);x.fill();line(x,'#8E7F78',1);lay(x,[P(X1,Y0),P(X1,Y1),P(X1,Y1,-22),P(X1,Y0,-22)],'#CFC3B6','#8E7F78',1);
    quad(x,X0,Y0,X1,Y1,'#DDB98C',0);x.save();x.clip();const S=SN.rng('deck'),l=[];for(let i=0;i<14;i++)for(let j=Y0-S()*3;j<Y1;){const n=2.5+S()*3;quad(x,X0+i*.45,j,X0+i*.45+.45,j+n,S()<.5?lt('#DDB98C',S()*.3):dk('#DDB98C',S()*.1),0);l.push([X0+i*.45,j,X0+i*.45+.45,j]);j+=n}for(let i=0;i<14;i++)l.push([X0+i*.45,Y0,X0+i*.45,Y1]);segs(x,l,'rgba(120,80,50,.4)',.8);
    /* the shadow of the house */quad(x,X0,Y0,X0+1.1,Y1,'rgba(80,50,70,.2)',0);x.restore();quad(x,X0,Y0,X1,Y1,'rgba(0,0,0,0)',0);line(x,'#8E7F78',1)});
  /* the wall between the two floors: windows of the storey below, lit already */
  onR(x,X0,21.12,-D,D-13,q=>{q.fillStyle='#E9DFD2';q.fillRect(0,0,20.3*U,D-13);for(let i=0;i<9;i++){const u=(i+1.35)*2*U;q.fillStyle=i%3===1?'#FFE3A6':'#7FB0D0';q.fillRect(u,4,1.65*U,D-17);q.strokeStyle='#A97524';q.lineWidth=1.2;q.strokeRect(u,4,1.65*U,D-17);shine(q,u,4,1.65*U,D-17,.3)}});
}
function pool(x){low(x,x=>{quad(x,PX-.4,PY-.4,X1+.04,PZ+.4,'#FFFFFF',3);line(x,'#A99C94',1);const A=PX,B=PY,C=X1-.06,E=PZ,S=SN.rng('pw');x.save();quad(x,A,B,C,E,'#44C6E4',4);x.clip();
    const side=(p,q)=>{const a=P(...p),b=P(...q);lay(x,[a,b,[b[0],b[1]+13],[a[0],a[1]+13]],'#2E9FCF');x.beginPath();for(let i=0;i<40;i++){const t=i/40;x.moveTo(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);x.lineTo(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+13)}line(x,'rgba(255,255,255,.3)',.7)};side([A,B],[C,B]);side([A,B],[A,E]);
    const u=P(C,B),v=P(A,E);x.fillStyle=grad(x,[v[0],0],[u[0],0],[0,'rgba(255,226,170,.45)'],[.35,'rgba(255,220,170,.05)'],[1,'rgba(20,130,190,.35)']);x.fillRect(v[0],u[1]-60,u[0]-v[0]+90,400);
    for(let i=0;i<3;i++)quad(x,A,E-1.7+i*.5,A+1.5-i*.35,E,'rgba(255,255,255,.24)',3);
    x.beginPath();for(let i=0;i<44;i++){const p=P(A+.7+S()*1.9,B+1+S()*9.2),w=6+S()*8;x.moveTo(p[0]-w,p[1]);x.quadraticCurveTo(p[0]-w*.4,p[1]-5,p[0],p[1]-1);x.quadraticCurveTo(p[0]+w*.4,p[1]+4,p[0]+w,p[1]-1)}line(x,'rgba(255,255,255,.6)',1.3);
    /* a mattress on the water */const k=P(32.5,8);el(x,k[0]+2,k[1]+8,26,10,'rgba(10,90,150,.3)');x.restore();flat(x,32.5,7.9,3,.12,q=>{q.beginPath();q.roundRect(-.5,-1.05,1,2.1,.2);q.fillStyle='#FFD25E';q.fill();line(q,'#94661A',.035);q.fillStyle='#FFFFFF';for(let i=0;i<4;i++)q.fillRect(-.46,-.62+i*.42,.92,.18);q.beginPath();q.roundRect(-.4,-1,.8,.34,.14);q.fillStyle=CO;q.fill();line(q,'#8F3F3A',.03)});
    /* the far side is glass: one looks into the water from outside, and it runs over a little */
    onR(x,X1+.02,PZ+.3,-24,25,q=>{const w=(PZ-PY+.6)*U;q.fillStyle=grad(q,[0,0],[0,25],[0,'#8FE6F2'],[.3,'#4CC4E2'],[1,'#2A8FC2']);q.fillRect(0,0,w,25);q.beginPath();for(let i=0;i<26;i++){const a=S()*w,b=5+S()*17;q.moveTo(a-8,b);q.quadraticCurveTo(a-3,b-4,a,b);q.quadraticCurveTo(a+3,b+3,a+8,b)}line(q,'rgba(255,255,255,.5)',1.1);for(let i=0;i<5;i++)shine(q,i*w/5+8,1,w/7,23,.2);q.fillStyle='#FFFFFF';q.fillRect(0,0,w,2);q.fillRect(0,22.6,w,3);for(let i=0;i<6;i++)q.fillRect(i*(w-3)/5,0,3,25);q.strokeStyle='#5E87A8';q.lineWidth=.9;q.strokeRect(0,0,w,25.6)});
    /* the ladder */for(const d of[0,.6]){const p=P(PX+.05,9+d);x.beginPath();x.moveTo(p[0]+8,p[1]+9);x.lineTo(p[0]+8,p[1]-9);x.quadraticCurveTo(p[0]+6,p[1]-15,p[0],p[1]-12);x.lineTo(p[0]-5,p[1]);line(x,'#6F8494',3);line(x,'#F4F8FB',1.7)}})}
function deckThings(x){low(x,x=>{
  for(const[a,b]of[[28.6,1.7],[33.4,1.7]]){pot(x,a,b,'#FFFFFF',14,.42);const p=P(a,b,14);for(let i=0;i<9;i++)frond(x,p[0],p[1],-1.57+(i-4)*.42,30-Math.abs(i-4)*1.6,4+Math.abs(i-4)*3,i%2?'#4BAE4E':'#3C9546',.3)}
  lounger(x,28.75,4.4,CO,'x');parasol(x,29.5,6.3,46,CO,'#FFFFFF',1.55);lounger(x,28.75,7.1,CO,'x');lounger(x,28.75,10.4,'#FFFFFF','x');
  /* towel, table with two glasses */
  cyl(x,29.6,12.5,0,.06,12,.06,{c:'#D7DDE2'});cyl(x,29.6,12.5,12,.42,2,.42,{c:'#FFFFFF'});cyl(x,29.45,12.5,14,.07,8,.1,{c:'#F9A23B'});cyl(x,29.8,12.6,14,.07,8,.1,{c:CO});
  /* glass rail and pots at the near end */
  const rail=(p,q)=>{const a=P(...p),b=P(...q);lay(x,[[a[0],a[1]-15],[b[0],b[1]-15],b,a],'rgba(214,238,248,.5)');x.beginPath();x.moveTo(a[0],a[1]-15);x.lineTo(b[0],b[1]-15);line(x,'#7E8C99',3.2);line(x,'#F4F8FB',1.8)};rail([X1,Y0],[X1,PY-.4]);
  parasol(x,31.6,16.2,48,'#FFFFFF','#FFD25E',1.5);cyl(x,31.6,17.2,0,.07,16,.07,{c:'#DDD6CC'});for(const[a,b]of[[30.3,16.9],[32.6,17.5]]){floorShadow(x,a-.35,b-.35,.8,.8,.2);cyl(x,a,b,0,.3,9,.36,{c:EM,top:'#FFFFFF'})}cyl(x,31.6,17.2,16,.62,2.4,.62,{c:'#FFFFFF'});plate(x,31.45,17.1,18.4,.17);cyl(x,31.9,17.3,18.4,.06,7,.09,{c:'#F9A23B'});
  pot(x,29,17.8,'#FFFFFF',13,.42);let p=P(29,17.8,20);bush(x,p[0],p[1],14,'#5DB356',2,.95);for(let i=0;i<8;i++)flower(x,p[0]+Math.cos(i*2.4)*9,p[1]-2+Math.sin(i*2.4)*6,i%2?'#FFFFFF':CO,2.4);
  rail([X0,Y1],[X1,Y1]);rail([X1,PZ+.5],[X1,Y1]);})}

/* ================= floors ================= */
const pile=(x,a,b,w,h,n,l='rgba(255,255,255,.3)',d='rgba(60,40,90,.14)')=>{const S=SN.rng('pile'+a+b);for(const[k,c]of[[1,l],[-1,d]]){x.beginPath();for(let i=0;i<n;i++){const p=P(a+S()*w,b+S()*h);x.moveTo(p[0],p[1]);x.lineTo(p[0]+1.6*k,p[1]-1.4)}line(x,c,.8)}};
/* herringbone: planks W wide and four times as long, in turns along both walls */
const herring=(a,b,w,h,c)=>x=>{const W=.42,N=4,S=SN.rng('hb'+a+b),I=Math.ceil(w/W),J=Math.ceil(h/W),tone=k=>{const q=S();return k?q<.4?lt(c,.2):q<.8?lt(c,.12):lt(c,.04):q<.4?dk(c,.05):q<.8?c:dk(c,.1)},ln=[],gr=[];
  const plank=(i,j,m,n,k)=>{if(i+m<=0||j+n<=0||i>=I||j>=J)return;const u=a+i*W,v=b+j*W;quad(x,u,v,u+m*W,v+n*W,tone(k),0);ln.push([u,v,u+m*W,v],[u,v,u,v+n*W]);const e=.1+S()*.14,o=S()*.8;gr.push(k?[u+.15+o*.4,v+e,u+m*W-.3-o*.4,v+e]:[u+e,v+.15+o*.4,u+e,v+n*W-.3-o*.4])};
  for(let j=0;j<J;j++)for(let i=j%8-8;i<I;i+=8)plank(i,j,N,1,1);for(let i=0;i<I;i++)for(let j=(i+1)%8-8;j<J;j+=8)plank(i,j,1,N,0);segs(x,ln,al(dk(c,.42),.42),.8);segs(x,gr,al(dk(c,.35),.2),.7)};
/* black and white marble in squares, veins across. The black is a soft one: what lies on it has to be seen */
const chess=(a,b,w,h)=>x=>{const S=SN.rng('ch'),V=[[],[]];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(i+j)%2,q=S();quad(x,a+i,b+j,a+i+1,b+j+1,k?q<.5?'#565A6E':'#4C5064':q<.5?'#FBF8F2':'#F1ECE3',0);const u=a+i+S()*.4,v=b+j+S()*.3;V[k].push([u+.05,v+.1,u+.3,v+.35],[u+.3,v+.35,u+.42,v+.65]);if(k)quad(x,a+i+.08,b+j+.08,a+i+.5,b+j+.2,'rgba(255,255,255,.12)',1)}segs(x,V[0],'rgba(120,125,150,.35)',.8);segs(x,V[1],'rgba(230,232,245,.35)',.8);const l=[];for(let i=1;i<w;i++)l.push([a+i,b,a+i,b+h]);l.push([a,b+1,a+w,b+1]);segs(x,l,'rgba(110,105,125,.4)',.7)};
/* large ivory tiles with a small emerald stone on each crossing */
const cabochon=(a,b,w,h)=>x=>{const S=SN.rng('cab'),l=[],v=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=S();quad(x,a+i,b+j,a+i+1,b+j+1,q<.35?'#F8F4EC':q<.7?'#F1EADF':'#EDE5D8',0);if(q>.45){const u=a+i+S()*.5,t=b+j+S()*.5;v.push([u,t,u+.25,t+.12],[u+.25,t+.12,u+.4,t+.4])}}segs(x,v,'rgba(170,150,130,.3)',.8);for(let i=0;i<=w;i++)l.push([a+i,b,a+i,b+h]);for(let j=0;j<=h;j++)l.push([a,b+j,a+w,b+j]);segs(x,l,'rgba(150,130,110,.42)',.8);
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const u=a+i,t=b+j;lay(x,[P(u-.17,t),P(u,t-.17),P(u+.17,t),P(u,t+.17)],(i+j)%2?'#2F8A6B':'#7DBBA2','rgba(40,80,70,.45)',.6)}};
/* six-cornered stones */
const honey=(a,b,w,h)=>x=>{const S=SN.rng('hx'),r=.36,W=r*1.732;for(let j=0;j*r*1.5<h+r;j++)for(let i=0;i*W<w+W;i++){const u=a+i*W+(j%2)*W/2,v=b+j*r*1.5,q=S(),p=[];for(let k=0;k<6;k++){const t=k*TAU/6+TAU/12;p.push(P(u+Math.cos(t)*r,v+Math.sin(t)*r))}lay(x,p,(i+(j%2?1:0))%3===0&&j%2===0?'#8FC6C4':q<.4?'#E4F0ED':q<.7?'#D6E7E4':'#CADFDC','rgba(255,255,255,.95)',1.2)}};
const diamonds=(a,b,w,h)=>x=>{for(let j=0;j<=h*2;j++)for(let i=0;i<=w*2;i++){if((i+j)%2)continue;const u=a+i*.5,v=b+j*.5;lay(x,[P(u-.5,v),P(u,v-.5),P(u+.5,v),P(u,v+.5)],'#BFD3E2','rgba(110,140,165,.4)',.6)}};
const planks=(a,b,w,h,c)=>x=>{const S=SN.rng('tp'),l=[],k=[];for(let j=0;j*.5<h;j++){for(let i=a-S()*4;i<a+w;){const n=3+S()*3,q=S();quad(x,i,b+j*.5,i+n,b+j*.5+.5,q<.5?lt(c,q*.4):dk(c,(q-.5)*.18),0);l.push([i,b+j*.5,i,b+j*.5+.5]);k.push([i+.12,b+j*.5+.25,i+.16,b+j*.5+.25],[i+n-.16,b+j*.5+.25,i+n-.12,b+j*.5+.25]);i+=n}l.push([a,b+j*.5,a+w,b+j*.5])}segs(x,l,'rgba(110,75,50,.5)',1);segs(x,k,'rgba(110,75,50,.5)',1.2);
  /* round the hot tub: pale stone */quad(x,22.35,14.35,26.65,18.65,'#EDE5D8',3);line(x,'#A08870',.9);const m=[];for(let i=1;i<6;i++)m.push([22.35+i*.717,14.35,22.35+i*.717,18.65],[22.35,14.35+i*.717,26.65,14.35+i*.717]);segs(x,m,'rgba(150,130,110,.4)',.8)};
const FLOOR={
  bedroom:['','#C9B7D9',x=>{pile(x,0,0,8,8,620);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const p=P(i+.5+(j%2)*.5,j+.5);el(x,p[0],p[1],2.4,1.2,'rgba(255,255,255,.35)')}quad(x,.25,.25,7.75,7.75,'rgba(0,0,0,0)',4);line(x,'rgba(255,255,255,.6)',1.6)}],
  closet:['','#F0D8DC',x=>{pile(x,0,8,8,3,260,'rgba(255,255,255,.4)','rgba(150,70,90,.14)');const l=[];for(let i=-3;i<9;i++)l.push([i,8,i+3,11],[i+3,8,i,11]);segs(x,l,'rgba(226,150,165,.45)',1.2)}],
  salon:['','#D9BE97',herring(8,0,11,11,'#D9BE97')],dining:['','#D9BE97',herring(19,8,9,5,'#D9BE97')],kitchen:['','#F1EADF',cabochon(19,0,9,8)],gallery:['','#F7F4EE',chess(0,11,19,2)],
  bath:['','#CFE3E0',honey(0,13,6,5)],laundry:['','#F4F7F9',diamonds(0,18,6,3)],
  margo:['','#5566B4',x=>{pile(x,6,13,6,8,520,'rgba(255,255,255,.2)','rgba(20,20,70,.2)');for(const[a,b]of[[7.4,13.6],[9.2,14.6],[6.8,19.4],[8.9,20.3],[9.5,16.3],[11.5,18.4]])flat(x,a,b,0,-.4,q=>{q.beginPath();q.arc(0,0,.24,.6,5.2);q.quadraticCurveTo(-.02,0,.198,.135);q.closePath();q.fillStyle='rgba(255,236,170,.75)';q.fill()});quad(x,6.22,13.22,11.78,20.78,'rgba(0,0,0,0)',4);line(x,'rgba(255,255,255,.5)',1.6)}],
  nursery:['','#BFE3C4',x=>{pile(x,12,13,7,8,560,'rgba(255,255,255,.45)','rgba(40,110,80,.14)');for(let j=0;j<8;j++)for(let i=0;i<7;i++){const p=P(12.5+i+(j%2)*.5,13.5+j);el(x,p[0],p[1],3.6,1.8,(i+j)%3?'rgba(255,255,255,.5)':'rgba(255,214,120,.6)')}}],
  terrace:['','#C7A988',planks(19,13,9,8,'#CDB08E')]};

const cellsOf=(a,b)=>p=>P(a+p[0],b+p[1]);
function rugsA(x){
  /* the sofa's: ivory, quarter rings in apricot, pale blue and brass */
  floorShadow(x,9.3,1.5,5,5.2,.13,.05);quad(x,9.3,1.5,14.3,6.7,'#B9762E',3);line(x,'#6E4A12',.9);quad(x,9.5,1.7,14.1,6.5,'#F6EFDF',2);x.save();x.clip();flat(x,9.5,1.7,0,0,q=>{const s=1.15,C=['#F0B48C','#FBF3E2','#E3B65C','#FBF3E2'];for(let j=0;j<5;j++)for(let i=0;i<4;i++){const h=(i*7+j*5+(i*j))%4,cx=(h&1?i+1:i)*s,cy=(h&2?j+1:j)*s;q.save();q.beginPath();q.rect(i*s,j*s,s,s);q.clip();q.fillStyle=(i+j)%3?'#F6EFDF':'#F2DDB4';q.fillRect(i*s,j*s,s,s);C.forEach((c,k)=>{q.beginPath();q.arc(cx,cy,s*(.96-k*.24),0,TAU);q.fillStyle=(i+j)%2&&k===0?'#A9BFE0':c;q.fill()});q.restore()}});x.restore();quad(x,9.5,1.7,14.1,6.5,'rgba(0,0,0,0)',2);line(x,BR,1.6);
  /* round, under the piano: a sun in emerald */
  const c=[15.6,5.9],o=(r,f,l)=>{poly(x,oval(...c,r,r,48).map(p=>P(...p)));x.fillStyle=f;x.fill();if(l)line(x,l,.9)};o(2.56,'rgba(60,35,50,.16)');o(2.46,'#1F7A5C','#0F3F30');o(2.26,BR);o(2.2,'#2C8C6B');for(let i=0;i<20;i++){const a=i*TAU/20,q=(d,r)=>P(c[0]+Math.cos(a+d)*r,c[1]+Math.sin(a+d)*r);lay(x,[q(-.09,1),q(0,2.12),q(.09,1)],i%2?'#F3E6C4':'#E3B65C')}o(1.12,'#F3E6C4');o(1,'#1F7A5C');
  /* dining: blue with a broad ivory wave */
  floorShadow(x,20.45,7.75,6.9,4.6,.13,.05);quad(x,20.45,7.75,27.35,12.35,'#2F6496',3);line(x,'#183A5C',.9);quad(x,20.65,7.95,27.15,12.15,'#4A86BC',2);x.save();x.clip();flat(x,20.65,7.95,0,0,q=>{q.lineCap='butt';for(const[k,c,w]of[[0,'#F6EFDF',.5],[.62,'#F2A07C',.3],[1.05,'#9CC7E6',.22],[-.6,'#2F6496',.34],[2.5,'#F6EFDF',.3],[-2.2,'#9CC7E6',.4]]){q.beginPath();q.moveTo(-.2,3+k);q.bezierCurveTo(1.8,-.6+k,3.4,5.4+k,6.8,.9+k);q.strokeStyle=c;q.lineWidth=w;q.stroke()}});x.restore();
  /* the gallery's: long, pale in the middle, coral edges */
  floorShadow(x,1.3,11.32,16.4,1.36,.12,.05);quad(x,1.3,11.32,17.7,12.68,'#D9524E',2);line(x,'#7E2A2E',.9);quad(x,1.42,11.44,17.58,12.56,'#FFE7CF',1);quad(x,1.6,11.6,17.4,12.4,'#F58E86',1);for(let i=0;i<13;i++){const u=2.2+i*1.216;lay(x,[P(u-.5,12),P(u,11.62),P(u+.5,12),P(u,12.38)],'#FFF3E2');lay(x,[P(u-.22,12),P(u,11.83),P(u+.22,12),P(u,12.17)],BR)}x.beginPath();for(let i=0;i<=9;i++)for(const u of[1.3,17.7]){const v=11.35+i*.144;x.moveTo(...P(u,v));x.lineTo(...P(u+(u<9?-.2:.2),v))}line(x,'#FFE7CF',1.2)}
function rugsB(x){
  /* the bedroom's: cream with a coral hem and three plum stripes at each end */
  floorShadow(x,.9,2.5,6.3,4.3,.12,.05);quad(x,.9,2.5,7.2,6.8,'#E9776F',4);line(x,'#8F3F3A',.9);quad(x,1.08,2.68,7.02,6.62,'#FBF3E6',3);const S=SN.rng('fur');x.beginPath();for(let i=0;i<300;i++){const p=P(1.2+S()*5.6,2.8+S()*3.6);x.moveTo(p[0]-2,p[1]);x.quadraticCurveTo(p[0],p[1]-2.2,p[0]+2,p[1])}line(x,'rgba(170,145,120,.3)',.9);for(let i=0;i<3;i++)quad(x,1.08,5.75+i*.26,7.02,5.87+i*.26,i%2?BR:'#8C6AA8',0);
  /* white fur in front of the dresses */
  poly(x,oval(3.3,10,2.3,.74,16).map((p,i)=>P(p[0]+(i%2?.1:-.06),p[1]+(i%2?.06:-.05))),5);x.fillStyle='#FFFDF8';x.fill();line(x,'#C79AA4',.9);x.beginPath();for(let i=0;i<90;i++){const a=S()*TAU,r=Math.sqrt(S())*.9,p=P(3.3+Math.cos(a)*r*2.2,10+Math.sin(a)*r*.7);x.moveTo(p[0]-2,p[1]);x.quadraticCurveTo(p[0],p[1]-2.4,p[0]+2,p[1])}line(x,'rgba(200,160,170,.5)',.9);
  /* bath: a shell */
  const m=[2.25,14.7],R0=1.35;poly(x,[...Array(15)].map((_,i)=>{const a=-1.75+i*.25,r=R0*(i%2?1.06:.96);return P(m[0]+Math.cos(a)*r,m[1]+Math.sin(a)*r)}).concat([P(m[0]-.18,m[1]+.22),P(m[0]-.18,m[1]-.22)]),3);x.fillStyle='#F8948C';x.fill();line(x,'#8F3F3A',.9);x.beginPath();for(let i=1;i<14;i+=2){const a=-1.75+i*.25;x.moveTo(...P(m[0]+Math.cos(a)*.3,m[1]+Math.sin(a)*.3));x.lineTo(...P(m[0]+Math.cos(a)*R0*.92,m[1]+Math.sin(a)*R0*.92))}line(x,'#FFD9CF',1.8);
  /* Margo's: a record */
  const d=[8.45,17.7],o=(r,f,l,w)=>{poly(x,oval(...d,r,r,44).map(p=>P(...p)));if(f){x.fillStyle=f;x.fill()}if(l)line(x,l,w||.9)};o(1.92,'rgba(20,15,50,.28)');o(1.84,'#7B62C9','#33245E',1);for(const r of[1.66,1.48,1.3,1.12])o(r,0,'rgba(220,208,255,.6)',1.1);lay(x,[P(...d),P(d[0]-1.7,d[1]-.45),P(d[0]-1.52,d[1]-.9)],'rgba(255,255,255,.28)');lay(x,[P(...d),P(d[0]+1.7,d[1]+.45),P(d[0]+1.52,d[1]+.9)],'rgba(255,255,255,.28)');o(.8,'#FFC93A','#94661A');o(.56,CO);o(.13,'#5566B4');
  /* the nursery's: a moon asleep, its back to us */
  flat(x,15.9,17.7,0,-.785,q=>{const moon=(k,c)=>{q.beginPath();q.arc(0,0,2.05+k,-.95,.95,true);q.quadraticCurveTo(-.55-k*1.5,0,Math.cos(.95)*(2.05+k),-Math.sin(.95)*(2.05+k));q.closePath();q.fillStyle=c;q.fill()};q.translate(.08,.1);moon(.08,'rgba(40,80,60,.22)');q.translate(-.08,-.1);moon(.05,'#B98B34');moon(0,'#FFE58E');moon(-.16,'#FFF3BE');
    q.lineCap='round';q.beginPath();q.arc(-1.02,-.42,.24,.3,2.6);line(q,'#94661A',.08);q.beginPath();q.arc(-.98,.42,.2,.4,2.3);line(q,'#94661A',.07);q.beginPath();q.arc(-1.28,.2,.2,0,TAU);q.fillStyle='rgba(255,150,130,.55)';q.fill()});
  /* terrace: a striped mat for the sun bed */
  floorShadow(x,19.25,13.7,2.65,3.7,.12,.05);quad(x,19.25,13.7,21.9,17.4,'#FFFDF7',2);for(let i=0;i<6;i++)quad(x,19.25,13.85+i*.62,21.9,14.15+i*.62,'#3FA9A0',0);quad(x,19.25,13.7,21.9,17.4,'rgba(0,0,0,0)',2);line(x,'#2B6E6A',.9)}

/* ================= the back walls ================= */
/* the town as one sees it through a window, flat: horizon in the middle, roofs and river below. All windows of a house show the same evening */
function town2(q,u,v,w,h,seed,hz=v+h*.5){q.save();q.beginPath();q.rect(u,v,w,h);q.clip();q.fillStyle=grad(q,[0,v],[0,hz+4],[0,'#74BDEE'],[.4,'#B9DFF4'],[.7,'#FFE0B4'],[1,'#FFB47C']);q.fillRect(u,v,w,h);
  const S=SN.rng(seed),gl=q.createRadialGradient(u+w*.62,hz-4,2,u+w*.62,hz-4,Math.min(130,w*.5));gl.addColorStop(0,'rgba(255,246,206,.95)');gl.addColorStop(1,'rgba(255,220,160,0)');q.fillStyle=gl;q.fillRect(u,v,w,h);
  for(let i=0;i<w/75;i++){const X=u+15+i*75+S()*20,Y=v+8+S()*(hz-v)*.3;q.beginPath();for(const[a,b,r]of[[0,0,4.5],[7,-3,6.5],[16,-1,5.5],[23,1,4]]){q.moveTo(X+a+r,Y+b);q.arc(X+a,Y+b,r,0,TAU)}q.rect(X,Y,23,5);q.fillStyle='rgba(255,253,247,.95)';q.fill();q.fillStyle='rgba(255,200,165,.5)';q.fillRect(X+1,Y+2.6,22,2.2)}
  skyline(q,u-8,u+w+8,hz,Math.min(1,h/88),seed);const lo=v+h;q.fillStyle=grad(q,[0,hz+8],[0,lo],[0,'#EDC2B2'],[.4,'#A9B4D6'],[1,'#7F95C4']);q.fillRect(u,hz+8,w,h);
  /* rows of roofs, each lower and larger */
  for(let r=0;r<3;r++){const Y=hz+13+r*(lo-hz-8)*.3,s=.7+r*.45;for(let X=u-6-r*4;X<u+w;){const a=(9+S()*9)*s,b=(5+S()*11)*s,c=mix(TOWN[S()*10|0],BLUE,.3-r*.1),g=(3.5+S()*2)*s;q.fillStyle=c;q.fillRect(X,Y-b*.4,a,40);q.fillStyle=dk(c,.2);q.fillRect(X+a*.68,Y-b*.4,a*.32,40);q.beginPath();q.moveTo(X,Y-b*.4);q.lineTo(X+g,Y-b*.4-g*.7);q.lineTo(X+a,Y-b*.4-g*.7);q.lineTo(X+a,Y-b*.4);q.fillStyle=lt(c,.4);q.fill();q.beginPath();for(let k=1;k<4;k++){q.moveTo(X+a*.1,Y-b*.4+k*3.6*s);q.lineTo(X+a*.6,Y-b*.4+k*3.6*s)}q.strokeStyle='rgba(74,96,146,.4)';q.lineWidth=1.1*s;q.stroke();X+=a*(S()<.25?1.4:1.05)}}
  q.restore()}
/* glass with a brass frame. n panes */
function pane(q,u,v,w,h,seed,n=1){q.fillStyle='rgba(70,45,60,.2)';q.fillRect(u-3,v-2,w+9,h+9);rr(q,u-4,v-4,w+8,h+8,1.5);q.fillStyle=brass(q,v-4,h+8);q.fill();line(q,'#7A5418',.8);town2(q,u,v,w,h,seed);shine(q,u,v,w,h,.24);q.fillStyle=BR;for(let i=1;i<n;i++)q.fillRect(u+w*i/n-1.2,v,2.4,h);q.strokeStyle='rgba(90,60,30,.6)';q.lineWidth=.7;q.strokeRect(u,v,w,h);rr(q,u-7,v+h+3,w+14,4.2,1);q.fillStyle='#FFFDF7';q.fill();line(q,'#A8998A',.8)}
/* a long curtain, gathered: from u to u+w */
function drape(q,u,w,v,h,c,tie){const n=Math.max(3,Math.round(w/6));q.beginPath();q.moveTo(u,v);q.lineTo(u+w,v);q.lineTo(u+w,v+h);for(let i=n;i>0;i--)q.quadraticCurveTo(u+w*(i-.5)/n,v+h+2.6,u+w*(i-1)/n,v+h);q.closePath();q.fillStyle=c;q.fill();for(let i=0;i<n;i++){q.fillStyle=grad(q,[u+w*i/n,0],[u+w*(i+1)/n,0],[0,al(dk(c,.3),.55)],[.45,al(lt(c,.4),.6)],[1,al(dk(c,.3),.35)]);q.fillRect(u+w*i/n,v,w/n,h)}q.beginPath();q.moveTo(u,v);q.lineTo(u,v+h);q.lineTo(u+w,v+h);q.lineTo(u+w,v);line(q,dk(c,.5),.8);if(tie){rr(q,u-1,v+h*.6,w+2,3.6,1.5);q.fillStyle=BR;q.fill();line(q,'#7A5418',.6)}}
const strip=(q,u)=>{q.fillStyle='#FFFDF7';q.fillRect(u-3.4,0,6.8,WH);q.fillStyle=BR;q.fillRect(u-.7,0,1.4,WH);q.fillStyle='rgba(120,95,80,.35)';q.fillRect(u+3.4,0,.9,WH);q.fillRect(u-4.2,0,.8,WH)};
const LILAC='#CDBBE0',ROSE='#F2CCD2';
function wallLeft(x){R(x,q=>{const fill=(a,b,c)=>{const u=uR(b),w=(b-a)*U;q.fillStyle=grad(q,[0,0],[0,WH],[0,lt(c,.2)],[1,c]);q.fillRect(u,0,w,WH);return[u,w]};
  /* damask */let[u,w]=fill(0,8,LILAC);q.beginPath();for(let r=0,v=8;v<WH;v+=17,r++)for(let i=(r%2)*11+6;i<w;i+=22){const X=u+i;q.moveTo(X,v-7.5);q.quadraticCurveTo(X+7,v-1,X,v+7.5);q.quadraticCurveTo(X-7,v-1,X,v-7.5)}q.fillStyle='rgba(255,255,255,.3)';q.fill();q.beginPath();for(let r=0,v=8;v<WH;v+=17,r++)for(let i=(r%2)*11+6;i<w;i+=22){q.moveTo(u+i+1.6,v+1);q.arc(u+i,v+1,1.6,0,TAU)}q.fillStyle='rgba(140,106,168,.35)';q.fill();
  /* rose, fine stripes */[u,w]=fill(8,11,ROSE);q.fillStyle='rgba(255,255,255,.4)';for(let i=4;i<w;i+=12)q.fillRect(u+i,0,5,WH);
  /* emerald marble round the lift */[u,w]=fill(11,13,'#2C8267');const S=SN.rng('mar');q.save();q.beginPath();q.rect(u,0,w,WH);q.clip();q.beginPath();for(let i=0;i<13;i++){let X=u+S()*w,Y=S()*WH;q.moveTo(X,Y);for(let k=0;k<3;k++){X+=8+S()*10;Y+=S()*16-5;q.lineTo(X,Y)}}line(q,'rgba(214,244,228,.42)',1);q.restore();
  /* bath: mint tiles up to a brass line, laundry: blue and white ones */[u,w]=fill(13,18,'#EEF5F0');q.fillStyle='#A9DCC8';q.fillRect(u,40,w,68);q.beginPath();for(let v=40;v<WH;v+=8)for(let i=0;i<w/11;i++){q.moveTo(u+i*11,v+8);q.arc(u+i*11+5.5,v+8,5.5,Math.PI,0)}q.strokeStyle='rgba(255,255,255,.8)';q.lineWidth=1;q.stroke();q.fillStyle=BR;q.fillRect(u,38.4,w,1.8);
  [u,w]=fill(18,21,'#DCE9F2');q.fillStyle='#FFFFFF';q.fillRect(u,50,w,58);q.fillStyle='#9CC3DE';for(let r=0;r<8;r++)for(let i=0;i<w/8-1;i++)if((r+i)%2)q.fillRect(u+i*8+.6,50.6+r*8,7,7);q.fillStyle='#5E97C0';q.fillRect(u,48.6,w,1.8);
  for(const g of[8,11,13,18])strip(q,uR(g))})}
/* the glass wall of the salon: posts of brass, the town in the evening, green velvet at both ends */
const POST=[8,10.5,13,14,17];
function glass(x){L(x,q=>{const u=uL(8),w=9*U;town2(q,u,0,w,WH,'pano',50);
  /* the river, and a low cloud passing by */
  q.beginPath();q.moveTo(u+w*.6,60);q.quadraticCurveTo(u+w*.7,72,u+w*.62,84);q.lineTo(u+w*.55,WH);q.lineTo(u+w*.78,WH);q.quadraticCurveTo(u+w*.84,80,u+w*.66,60);q.closePath();q.fillStyle=grad(q,[0,60],[0,WH],[0,'#FFE9BC'],[.5,'#9CCDE6'],[1,'#5FB0D6']);q.fill();const S=SN.rng('gg');q.beginPath();for(let i=0;i<22;i++){const v=64+S()*40,X=u+w*(.62+S()*.12),k=2+(v-60)*.12;q.moveTo(X,v);q.lineTo(X+k,v)}line(q,'rgba(255,250,225,.95)',1.2);
  for(const[X,Y,s]of[[.2,95,1],[.93,96,1]]){q.beginPath();for(const[a,b,r]of[[-20,3,8],[-8,-3,12],[8,-1,10],[21,4,7]]){q.moveTo(u+w*X+(a+r)*s,Y+b*s);q.ellipse(u+w*X+a*s,Y+b*s,r*s,r*s*.8,0,0,TAU)}q.rect(u+w*X-20*s,Y+2*s,41*s,8*s);q.fillStyle='rgba(255,250,244,.93)';q.fill();q.fillStyle='rgba(255,199,164,.5)';q.fillRect(u+w*X-20*s,Y+6*s,41*s,4*s)}
  for(let i=1;i<POST.length;i++)shine(q,uL(POST[i-1]),0,(POST[i]-POST[i-1])*U,WH,.12);
  /* the frame */q.fillStyle=brass(q,0,8);q.fillRect(u,4,w,4);q.fillStyle=BR;q.fillRect(u,72,(5)*U,1.6);q.fillRect(uL(14),72,3*U,1.6);for(const p of POST){const a=uL(p);q.fillStyle='rgba(60,40,60,.25)';q.fillRect(a+2.4,0,2.4,WH);q.fillStyle=grad(q,[a-2.6,0],[a+2.6,0],[0,'#F7DC92'],[.5,BR],[1,'#93661E']);q.fillRect(a-2.6,0,5.2,WH)}
  drape(q,u+3,20,7,94,EM,1);drape(q,uL(17)-23,20,7,94,EM,1);rr(q,u-2,4.4,w+4,3.6,1.8);q.fillStyle=brass(q,4,4);q.fill();line(q,'#7A5418',.7)})}
function wallRight(x){L(x,q=>{const fill=(a,b,c)=>{q.fillStyle=grad(q,[0,0],[0,WH],[0,lt(c,.14)],[1,dk(c,.05)]);q.fillRect(uL(a),0,(b-a)*U,WH)};
  /* bedroom: panels with white frames */fill(0,8,LILAC);for(const[a,b]of[[.25,1.35],[5.75,7.7]]){rr(q,uL(a),14,(b-a)*U,84,2);q.strokeStyle='rgba(255,255,255,.75)';q.lineWidth=2;q.stroke();rr(q,uL(a)+4,18,(b-a)*U-8,76,2);q.strokeStyle='rgba(255,255,255,.4)';q.lineWidth=.9;q.stroke()}
  fill(17,19,IV);
  /* kitchen: soft green, white tiles laid as fishbones */fill(19,28,'#BBDCCB');q.fillStyle='#FBFAF6';q.fillRect(uL(21),30,7*U,44);q.save();q.beginPath();q.rect(uL(21),30,7*U,44);q.clip();q.beginPath();for(let i=-4;i<7*U/10;i++)for(let v=22;v<80;v+=7){const X=uL(21)+i*10;q.moveTo(X,v);q.lineTo(X+5,v+5);q.lineTo(X+10,v)}q.strokeStyle='rgba(130,150,150,.42)';q.lineWidth=.7;q.stroke();q.restore();q.fillStyle=BR;q.fillRect(uL(21),28.8,7*U,1.5);
  for(const g of[8,17,19])strip(q,uL(g))})}
/* skirting and cornice, a brass line under it; not in front of the glass */
const edges=x=>{trims(x,{end:['#F3EADB','#D9CBB8']});for(const[f,w]of[[L,28],[R,21]])f(x,q=>{q.fillStyle=BR;q.fillRect(0,5.4,w*U,1.3)})};

/* ---------- pictures ---------- */
function frame(q,u,v,w,h){q.fillStyle='rgba(60,35,50,.24)';q.fillRect(u+2,v+3,w+2,h+2);rr(q,u,v,w,h,1.5);q.fillStyle=brass(q,v,h);q.fill();line(q,'#6E4A12',.9);q.strokeStyle='rgba(255,244,205,.8)';q.lineWidth=.8;q.strokeRect(u+1.4,v+1.4,w-2.8,h-2.8);q.strokeStyle='rgba(110,74,18,.7)';q.lineWidth=.8;q.strokeRect(u+4.4,v+4.4,w-8.8,h-8.8);return[u+4.8,v+4.8,w-9.6,h-9.6]}
/* she as the queen of the Nile, he with the helmet of a stage hero */
function portrait(q,id,u,v,w,h){const[a,b,W,H]=frame(q,u,v,w,h),X=a+W/2,s=H/40,Y=b+H;q.save();q.beginPath();q.rect(a,b,W,H);q.clip();const e=(dx,dy,rx,ry,c,r)=>el(q,X+dx*s,Y+dy*s,rx*s,ry*s,c,r||0),face=(k)=>{e(0,-20,7.2,8.8,'#FFD9BE');line(q,'#9A5A44',.7);for(const d of[-3,3]){e(d,-20.6,1.2,1.5,'#3B2A33');q.beginPath();q.moveTo(X+(d-2)*s,Y-23.6*s);q.quadraticCurveTo(X+d*s,Y-25*s,X+(d+2)*s,Y-23.6*s);line(q,k,1.1*s)}e(-4.6,-17,1.6,1,'rgba(242,112,107,.45)');e(4.6,-17,1.6,1,'rgba(242,112,107,.45)')};
  if(id==='pic1'){q.fillStyle=grad(q,[0,b],[0,Y],[0,'#F9A66B'],[1,'#FFE0A0']);q.fillRect(a,b,W,H);for(const[p,k]of[[.17,13],[.86,17]]){q.beginPath();q.moveTo(a+W*p-k*s*1.2,Y);q.lineTo(a+W*p,Y-k*s*1.5);q.lineTo(a+W*p+k*s*1.2,Y);q.fillStyle='#D98A4E';q.fill();q.beginPath();q.moveTo(a+W*p,Y-k*s*1.5);q.lineTo(a+W*p+k*s*1.2,Y);q.lineTo(a+W*p+k*s*.3,Y);q.fillStyle='#B5683A';q.fill()}
    rr(q,X-11*s,Y-31*s,22*s,24*s,5*s);q.fillStyle='#2E2B4A';q.fill();rr(q,X-4*s,Y-13*s,8*s,8*s,1);q.fillStyle='#F2C4A6';q.fill();e(0,1,17,8,'#FFD9BE');e(0,0,14,7,'#2FA3BF');e(0,-1,11,5.4,BR);e(0,-2,8,3.8,'#FFD9BE');face('#2E2B4A');q.fillStyle='#2E2B4A';q.beginPath();q.moveTo(X-8*s,Y-22*s);q.lineTo(X-8*s,Y-30*s);q.lineTo(X+8*s,Y-30*s);q.lineTo(X+8*s,Y-22*s);q.quadraticCurveTo(X,Y-27*s,X-8*s,Y-22*s);q.fill();q.fillStyle=BR;q.fillRect(X-11*s,Y-30.4*s,22*s,2.6*s);e(0,-31.6,2,3,'#2FA3BF');line(q,'#7A5418',.6);q.beginPath();q.moveTo(X-2.4*s,Y-15.6*s);q.quadraticCurveTo(X,Y-13.4*s,X+2.4*s,Y-15.6*s);q.quadraticCurveTo(X,Y-16.6*s,X-2.4*s,Y-15.6*s);q.fillStyle='#E3452F';q.fill();for(const d of[-1,1]){q.beginPath();q.moveTo(X+d*4*s,Y-20.4*s);q.lineTo(X+d*7*s,Y-21.4*s);line(q,'#3B2A33',1*s)}}
  else{q.fillStyle=grad(q,[0,b],[0,Y],[0,'#5E2A3E'],[1,'#A8485A']);q.fillRect(a,b,W,H);e(0,2,15,10,'#8E99AB');line(q,'#3E4656',.8);e(0,2,9,8,'#C9D2DB');face('#2E2430');/* a full beard */q.beginPath();q.moveTo(X-7.6*s,Y-20*s);q.quadraticCurveTo(X-8.6*s,Y-8*s,X,Y-6.6*s);q.quadraticCurveTo(X+8.6*s,Y-8*s,X+7.6*s,Y-20*s);q.quadraticCurveTo(X+5*s,Y-15.6*s,X,Y-16.8*s);q.quadraticCurveTo(X-5*s,Y-15.6*s,X-7.6*s,Y-20*s);q.fillStyle='#2E2430';q.fill();e(0,-13,2.6,2,'#A8323A');for(const d of[-1,1]){q.beginPath();q.moveTo(X+d*7*s,Y-28*s);q.quadraticCurveTo(X+d*12*s,Y-29*s,X+d*11*s,Y-37*s);q.quadraticCurveTo(X+d*8*s,Y-33*s,X+d*5.6*s,Y-32*s);q.closePath();q.fillStyle='#FFF6E4';q.fill();line(q,'#6E4A12',.7)}q.beginPath();q.moveTo(X-8.4*s,Y-24*s);q.quadraticCurveTo(X-8*s,Y-35*s,X,Y-36*s);q.quadraticCurveTo(X+8*s,Y-35*s,X+8.4*s,Y-24*s);q.quadraticCurveTo(X,Y-27.4*s,X-8.4*s,Y-24*s);q.fillStyle=grad(q,[X-8*s,0],[X+8*s,0],[0,'#FFE9A8'],[1,'#B98028']);q.fill();line(q,'#6E4A12',.8);q.fillStyle='#A97524';q.fillRect(X-.9*s,Y-36*s,1.8*s,13*s)}
  shine(q,a,b,W,H,.16);q.restore()}
/* the wall where a portrait hung: a little paler, and the nail */
function patch(q,id,u,v,w,h){const c=id==='pic1'?LILAC:IV;q.fillStyle=lt(c,.12);q.fillRect(u-3,v-3,w+8,h+9);q.fillStyle=lt(c,.4);q.fillRect(u,v,w,h);el(q,u+w/2,v+4,1.4,1.4,'#7A5418')}
/* three large ones over the bed that belong together: a ribbon of hills and a moon */
function triptych(q,u,v){const w=37,h=46,g=5,W=3*w+2*g;for(let i=0;i<3;i++){const a=u+i*(w+g);q.fillStyle='rgba(60,35,50,.24)';q.fillRect(a+2,v+3,w+1,h+1);q.save();q.beginPath();q.rect(a,v,w,h);q.clip();q.fillStyle='#FFF1DC';q.fillRect(a,v,w,h);el(q,u+W*.66,v+15,11,11,'#F2B24C');for(const[c,k,d]of[['#F58E86',18,0],['#2C8C6B',27,30],['#1F5E7A',35,58]]){q.beginPath();q.moveTo(u-4,v+h);q.lineTo(u-4,v+k+6);q.bezierCurveTo(u+W*.2,v+k-16+d*.1,u+W*.35,v+k+16,u+W*.55,v+k+2);q.bezierCurveTo(u+W*.72,v+k-12,u+W*.85,v+k+10-d*.2,u+W+4,v+k-4);q.lineTo(u+W+4,v+h);q.fillStyle=c;q.fill();q.strokeStyle='#F7DC92';q.lineWidth=1.2;q.stroke()}q.restore();q.strokeStyle='#A97524';q.lineWidth=2;q.strokeRect(a,v,w,h);q.strokeStyle='#F7DC92';q.lineWidth=.8;q.strokeRect(a,v,w,h)}}
/* a mirror like a sun */
function sunburst(q,X,Y,r){q.beginPath();for(let i=0;i<24;i++){const a=i*TAU/24,k=i%2?1.55:1.95;q.moveTo(X+Math.cos(a)*r,Y+Math.sin(a)*r);q.lineTo(X+Math.cos(a)*r*k,Y+Math.sin(a)*r*k)}line(q,'#7A5418',2.6);line(q,'#E9BE62',1.5);el(q,X,Y,r*1.12,r*1.12,BR);line(q,'#7A5418',.8);el(q,X,Y,r*.86,r*.86,'#CFEAF4');shine(q,X-r*.7,Y-r*.7,r*1.4,r*1.4,.6)}
/* a lamp on the wall: a globe on a brass arm */
function sconce(q,X,Y){const g=q.createRadialGradient(X,Y-8,1,X,Y-8,34);g.addColorStop(0,'rgba(255,240,180,.85)');g.addColorStop(1,'rgba(255,238,180,0)');q.fillStyle=g;q.fillRect(X-34,Y-42,68,68);el(q,X,Y+9,3.6,5,BR);line(q,'#7A5418',.7);q.beginPath();q.moveTo(X,Y+9);q.lineTo(X,Y-1);line(q,'#7A5418',3);line(q,'#F0CE7C',1.6);el(q,X,Y-1,4.6,1.8,BR);line(q,'#7A5418',.7);el(q,X,Y-8,6.6,6.6,'#FFF6D2');line(q,'#B98028',.8);el(q,X-2,Y-10,2.2,1.6,'#FFFFFF')}

function hangLeft(x){R(x,q=>{portrait(q,'pic1',uR(3),22,2*U,46);
  pane(q,uR(7)+1,24,U-2,54,'w2');drape(q,uR(7)-13,12,17,82,'#8C6AA8');drape(q,uR(6)+1,12,17,82,'#8C6AA8');rr(q,uR(7)-17,14.6,U+34,3.6,1.8);q.fillStyle=brass(q,14,4);q.fill();line(q,'#7A5418',.7);sconce(q,uR(5.35),42);
  /* dressing room: a tall mirror with a round head */
  const m=uR(10.65),w=1.15*U;q.fillStyle='rgba(60,35,50,.2)';q.fillRect(m+2,40,w+1,62);q.beginPath();q.moveTo(m,100);q.lineTo(m,44);q.arc(m+w/2,44,w/2,Math.PI,0);q.lineTo(m+w,100);q.closePath();q.fillStyle=brass(q,24,76);q.fill();line(q,'#7A5418',.8);q.save();q.beginPath();q.moveTo(m+3,97);q.lineTo(m+3,44);q.arc(m+w/2,44,w/2-3,Math.PI,0);q.lineTo(m+w-3,97);q.closePath();q.fillStyle=grad(q,[m,24],[m+w,97],[0,'#EAF6FA'],[1,'#B9DBE8']);q.fill();q.clip();shine(q,m+3,24,w-6,74,.5);q.restore();
  /* the lift: brass doors with a sun, a dial for the floors above */
  const u=uR(13),W=2*U;rr(q,u+3,36,W-6,72,1);q.fillStyle='#F4EFE6';q.fill();line(q,'#8E7F78',.8);q.fillStyle=grad(q,[u,0],[u+W,0],[0,'#C48F33'],[.24,'#F7DC92'],[.49,'#D9A441'],[.51,'#B98028'],[.76,'#F2D07E'],[1,'#B98028']);q.fillRect(u+8,44,W-16,64);q.save();q.beginPath();q.rect(u+8,44,W-16,64);q.clip();const c=[u+W/2,108];q.beginPath();for(let i=0;i<=14;i++){const a=Math.PI+i*Math.PI/14;q.moveTo(c[0]+Math.cos(a)*15,c[1]+Math.sin(a)*15);q.lineTo(c[0]+Math.cos(a)*90,c[1]+Math.sin(a)*90)}line(q,'rgba(110,74,18,.75)',1.3);for(const r of[15,30]){q.beginPath();q.arc(...c,r,Math.PI,0);q.strokeStyle='rgba(110,74,18,.85)';q.lineWidth=1.3;q.stroke()}q.beginPath();q.arc(...c,14,Math.PI,0);q.fillStyle=EM;q.fill();q.restore();q.fillStyle='#6E4A12';q.fillRect(u+W/2-.7,44,1.4,64);q.strokeStyle='#6E4A12';q.lineWidth=1;q.strokeRect(u+8,44,W-16,64);
  q.beginPath();q.arc(u+W/2,31,15,Math.PI,0);q.closePath();q.fillStyle='#FFFDF7';q.fill();line(q,'#7A5418',2.2);line(q,'#E9BE62',1.1);q.beginPath();for(let i=0;i<7;i++){const a=Math.PI+(i+.5)*Math.PI/7;q.moveTo(u+W/2+Math.cos(a)*10,31+Math.sin(a)*10);q.lineTo(u+W/2+Math.cos(a)*12.6,31+Math.sin(a)*12.6)}line(q,'#3B2A33',1);q.beginPath();q.moveTo(u+W/2,30.4);q.lineTo(u+W/2+8.6,25);line(q,CO,1.8);el(q,u+W/2,30.4,1.9,1.9,'#7A5418');
  /* bath: a frosted window with a round head, towels on a ladder of brass */
  const b=uR(15.9),B=1.8*U;q.beginPath();q.moveTo(b-4,60);q.lineTo(b-4,34);q.bezierCurveTo(b-4,6,b+B+4,6,b+B+4,34);q.lineTo(b+B+4,60);q.closePath();q.fillStyle='#FFFDF7';q.fill();line(q,'#A8998A',.9);q.save();q.beginPath();q.moveTo(b,56);q.lineTo(b,34);q.bezierCurveTo(b,11,b+B,11,b+B,34);q.lineTo(b+B,56);q.closePath();q.fillStyle=grad(q,[0,12],[0,56],[0,'#CDE9F6'],[.6,'#FFEBD0'],[1,'#FFD3AC']);q.fill();line(q,'rgba(120,100,90,.55)',.8);q.clip();q.beginPath();for(let i=1;i<8;i++){const a=Math.PI+i*Math.PI/8;q.moveTo(b+B/2,56);q.lineTo(b+B/2+Math.cos(a)*70,56+Math.sin(a)*70)}line(q,'#FFFDF7',2);q.beginPath();q.arc(b+B/2,56,14,Math.PI,0);line(q,'#FFFDF7',2);shine(q,b,10,B,48,.35);q.restore();
  const t=uR(13.95);q.fillStyle=BR;for(const d of[0,20])q.fillRect(t+d,42,1.8,56);for(let i=0;i<4;i++)q.fillRect(t,50+i*13,21,1.6);for(const[v,c]of[[50,CO],[76,'#FFFFFF']]){rr(q,t+3,v-1,15,20,1);q.fillStyle=c;q.fill();line(q,dk(c,.45),.7);q.fillStyle=al(dk(c,.3),.35);q.fillRect(t+3,v+14,15,1.6)}
  /* laundry: a porthole */const o=[uR(19.5),27];el(q,o[0]+1.5,o[1]+2,19,19,'rgba(60,35,50,.2)');el(q,...o,18,18,BR);line(q,'#7A5418',.9);q.save();q.beginPath();q.arc(...o,13.6,0,TAU);q.clip();town2(q,o[0]-14,o[1]-14,28,28,'w5');shine(q,o[0]-14,o[1]-14,28,28,.3);q.restore();el(q,...o,13.6,13.6);line(q,'#7A5418',.8);for(let i=0;i<8;i++)el(q,o[0]+Math.cos(i*.785+.39)*15.8,o[1]+Math.sin(i*.785+.39)*15.8,1,1,'#7A5418')})}
function hangRight(x){L(x,q=>{triptych(q,uL(1.72),13);sunburst(q,uL(6.75),44,9);portrait(q,'pic2',uL(17)+3.4,22,U-3.4,46);sconce(q,uL(18.55),40);
  /* the kitchen window with a blind of one piece */
  const u=uL(25.75),w=2*U;pane(q,u,14,w,42,'w3',2);q.beginPath();q.moveTo(u-6,8);q.lineTo(u+w+6,8);q.lineTo(u+w+6,21);for(let i=4;i>0;i--)q.quadraticCurveTo(u-6+(w+12)*(i-.5)/4,29,u-6+(w+12)*(i-1)/4,21);q.closePath();q.fillStyle=CO;q.fill();line(q,'#8F3F3A',.8);q.beginPath();for(const v of[12.5,17])q.moveTo(u-6,v),q.lineTo(u+w+6,v);line(q,'rgba(255,240,225,.8)',1.3)})}
/* what stands out from the walls */
function boards(x){const wood='#7A4E34';
  /* dressing room: hat boxes over the mirror */
  box(x,0,8.25,82,.5,2.55,2.4,{c:'#FFFDF7'});for(const[b,r,h,c,l]of[[8.6,.24,11,'#F58E86','#FFFDF7'],[9.2,.27,14,'#1F7A5C',BR],[9.8,.22,9,'#FFFDF7',CO],[10.35,.25,13,'#CDBBE0',BR]]){cyl(x,.25,b,84.4,r*.8,h,r*.8,{c});cyl(x,.25,b,84.4+h,r*.88,2.6,r*.88,{c:l})}
  /* laundry: bottles and folded towels */
  box(x,0,18.35,54,.42,2.3,2.4,{c:wood});for(const[b,c,h]of[[18.6,'#5E97C0',11],[18.95,CO,9],[19.3,'#FFFFFF',12]]){cyl(x,.2,b,56.4,.1,h,.085,{c,lw:.6});cyl(x,.2,b,56.4+h,.045,3,.045,{c:BR,lw:.6})}for(let i=0;i<3;i++)box(x,.05,19.75,56.4+i*3.4,.34,.75,3.2,{c:['#FFFFFF','#9CC3DE','#F8B4AC'][i],r:1.4,lw:.7});
  /* kitchen: a brass hood with a round shoulder */
  const X=23,Z=67,n=9,E=[[],[],[]];box(x,X-.4,0,90,.8,.4,18,{c:'#E9BE62',top:'#F7DC92',line:'#7A5418'});for(let i=0;i<=n;i++){const t=i/n,k=(1-t)*(1-t),a=.4+k*.58,b=.4+k*.24,z=Z+4+t*24;E[0].push(P(X-a,b,z));E[1].push(P(X+a,b,z));E[2].push(P(X+a,0,z))}
  const y=P(X,.5,Z+28)[1],f=P(X,.5,Z)[1];lay(x,E[0].concat(E[1].slice().reverse()),grad(x,[0,y],[0,f],[0,'#D9A441'],[.5,'#FBE6A8'],[1,'#D9A441']),'#7A5418',.9);lay(x,E[1].concat(E[2].slice().reverse()),grad(x,[0,y],[0,f],[0,'#A97524'],[.5,'#CF9A3C'],[1,'#A97524']),'#7A5418',.9);box(x,X-1.02,0,Z-1.5,2.04,.68,5.5,{c:'#C98F33',top:'#F2D07E',line:'#6E4A12'});
  /* two boards beside it */
  for(const[a,w]of[[21.05,.85],[24.15,1.25]])for(const z of[64,84]){boardShade(x,a+.05,z,w);box(x,a,0,z,w,.32,2.2,{c:wood})}
  const jar=(a,z,c,h)=>{cyl(x,a,.17,z,.09,h,.09,{c,lw:.6});cyl(x,a,.17,z+h,.095,2,.095,{c:BR,lw:.6})},dish=(a,z,c)=>{const p=P(a,.1,z);x.beginPath();x.ellipse(p[0]+3,p[1]-6,4.8,6.6,.2,0,TAU);x.fillStyle=c;x.fill();line(x,dk(c,.5),.7)};
  jar(21.25,66.2,'#F6E3B0',8);jar(21.6,66.2,'#D98A4E',10);for(let i=0;i<3;i++)dish(21.2+i*.18,86.2,i%2?'#F58E86':'#FFFFFF');
  for(const[i,c]of[[24.3,EM],[24.55,'#FFFFFF'],[24.8,CO],[25.05,'#FFFFFF']])cyl(x,i,.17,66.2,.07,5.4,.095,{c,open:dk(c,.35),lw:.6});vase(x,24.45,.17,86.2,'#FFFFFF',[CO,'#FFE27A',CO],{h:6,s:.6,w:1});jar(24.85,86.2,'#7DB83A',7);jar(25.15,86.2,'#F2B632',8);}

/* evening sun on the floors: long and golden, one piece for each pane */
function light(x){foot(x);const ray=(a,b,y,d,k)=>{const p=[P(a,y),P(b,y),P(b+k,y+d),P(a+k,y+d)],m=[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2],n=[(p[2][0]+p[3][0])/2,(p[2][1]+p[3][1])/2];poly(x,p);x.fillStyle=grad(x,m,n,[0,'rgba(255,214,128,.5)'],[.7,'rgba(255,214,128,.28)'],[1,'rgba(255,214,128,0)']);x.fill()};
  for(let i=1;i<POST.length;i++)ray(POST[i-1]+.12,POST[i]-.12,.15,8.2,1.5);ray(25.8,27.7,1.2,5,.8);
  const side=(a,b,w,k)=>{const p=[P(.15,a),P(.15,b),P(w,b+k),P(w,a+k)];poly(x,p);x.fillStyle=grad(x,p[0],p[3],[0,'rgba(255,224,150,.45)'],[1,'rgba(255,224,150,0)']);x.fill()};side(6.05,6.95,5,.7);side(14.2,15.8,4.6,.5)}

/* ================= kerbs =================
   Solid ones are ivory with brass on top; round the terrace they are glass. The two front runs are one half this, one half that */
function kerb(x,k){if(!k.g){const f=SN.iso.face,L=[],one=(a,b,w,d,gl)=>L.push([f.sil(a,b,0,w,d,k.h),f.R(a,b,0,w,d,k.h),f.top(a,b,0,w,d,k.h),gl]),T=k.x+k.w>18.8&&k.y+k.d>12.8;
    if(!T||k.x+k.w<19&&k.w>1)one(k.x,k.y,k.w,k.d,0);else if(k.w>1&&k.x<18){one(k.x,k.y,19-k.x,k.d,0);one(19,k.y,k.x+k.w-19,k.d,1)}else if(k.d>1&&k.y<12){one(k.x,k.y,k.w,13-k.y,0);one(k.x,13,k.w,k.y+k.d-13,1)}else one(k.x,k.y,k.w,k.d,1);k.g=L}
  const way=p=>{x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)x.lineTo(p[i][0],p[i][1]);x.closePath()};
  for(const[s,r,t,gl]of k.g){way(s);x.fillStyle=gl?'rgba(200,232,245,.55)':'#F1E9DB';x.fill();x.strokeStyle=gl?'#6F8494':'#8E7F78';x.lineWidth=1.1;x.lineJoin='round';x.stroke();if(!gl){way(r);x.fillStyle='#D6C8B4';x.fill()}way(t);x.fillStyle=gl?'#F2F7FA':'#FFFDF7';x.fill()}}

/* a balloon over the roofs, and the red lamps on the tips of the towers */
const balloon=()=>SN.spr('pent/balloon',64,92,32,60,x=>{x.beginPath();x.moveTo(-8,20);x.bezierCurveTo(-40,-6,-28,-52,0,-52);x.bezierCurveTo(28,-52,40,-6,8,20);x.closePath();x.fillStyle=CO;x.fill();x.save();x.clip();for(const[a,c]of[[-.5,'#FFF3DC'],[.5,'#FFF3DC'],[0,'#FFD25E']]){x.beginPath();x.moveTo(a*9-2,20);x.quadraticCurveTo(a*52-7,-18,a*16,-53);x.quadraticCurveTo(a*52+7,-18,a*9+2,20);x.fillStyle=c;x.fill()}x.fillStyle=grad(x,[-28,0],[30,0],[0,'rgba(255,255,255,.35)'],[.45,'rgba(255,255,255,0)'],[1,'rgba(90,40,90,.3)']);x.fillRect(-40,-54,80,80);x.restore();x.beginPath();x.moveTo(-8,20);x.bezierCurveTo(-40,-6,-28,-52,0,-52);x.bezierCurveTo(28,-52,40,-6,8,20);x.closePath();line(x,'#8F3F3A',.9);x.beginPath();for(const d of[-6,-2,2,6]){x.moveTo(d,20);x.lineTo(d*.6,27)}line(x,'#7A4E34',.8);rr(x,-4.6,26,9.2,3+4,1.6);x.fillStyle='#C98A4A';x.fill();line(x,'#5B3B28',.8)});
function live(x,S,clock){const c=SN.calm?0:clock;SN.blit(x,balloon(),-262+Math.sin(c*.09)*16,-66+Math.sin(c*.5)*3);const on=SN.calm?1:.35+.65*Math.max(0,Math.sin(c*2.2));x.globalAlpha=on;x.beginPath();x.arc(TIP[0],TIP[1],2.8,0,TAU);x.fillStyle='#F0383E';x.fill();x.globalAlpha=1}

SN.shell.add('penthouse',{kerb,live,
  steps:()=>[sky,ground,...[0,1,2,3,4,5,6,7].map(n=>part(n,8)),bridge,neighbours,cloudsBack,towerLeft,towerRight,towerMore,deck,pool,deckThings,cloudsFront,...floors(FLOOR),rugsA,rugsB,wallLeft,glass,wallRight,edges,hangLeft,hangRight,boards,light,kerbShade,...shades]});
SN.shell.portrait=portrait;SN.shell.patch=patch;
})(globalThis.SN=globalThis.SN||{});
