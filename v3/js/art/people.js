/* People (DESIGN 2 and 5). A skeleton in three dimensions, turned by the walking angle and projected: every direction and every pose come
   out of one drawing. A point is [forward, right, up] in a body that is 72 units tall; k scales it to the real height.
   A pose only says where pelvis, chest, head, hands and feet are; knees and elbows are worked out (two-bone solver), poses melt into
   each other in .14 s. Limbs are one smooth shape with an outline that stays open at the shoulder, the trunk is a stack of ellipses,
   the head a ball with the hairline drawn on it: so nothing has to be drawn twice for another direction.
   The angle a lies on the grid: 0 = towards gx+ (screen lower right), PI/2 = towards gy+ (lower left). */
(function(SN){'use strict';
const{lt,dk,al,grad,path}=SN.iso,PI=Math.PI,TAU=PI*2,D=PI/180,sin=Math.sin,cos=Math.cos,abs=Math.abs,clamp=SN.clamp;
/* a colour with its light, its shade and its own dark for the edge */
const pal=(c,k)=>({c,l:lt(c,.26),d:dk(c,.17),k:k||dk(c,.60)}),skin=c=>({c,l:lt(c,.30),d:SN.iso.mix(c,'#D9805F',.30),k:'#8A4A3A'});
const INK='#3B2A33',WHITE=pal('#FFFFFF','#8D7F96');

/* ================= who =================
   H height in units. hr radius of the head, hz its middle, sh shoulders, hip; w half widths and depths of the trunk from the hip to the
   shoulder [t,a,b]; arm, leg lengths of the two bones; cad steps per 1.55 cells (children take more). line: the hairline on the ball,
   [degrees to the side, height], spiky: straight strokes. What makes somebody himself: idle hip|pocket|fold how he stands, brisk 0..1 how
   he walks, nanny: apron, band, turned-up jeans; shirt: buttons and pocket, collar its colour or 1, open: a low neck, cuff: a light hem,
   print a star on the chest, lace colour on the shoes, freckles, brow a man's eyebrows. */
const LOOK={
 dasha:{H:70,hr:5.6,hz:63.8,sh:55.6,hip:36,hw:2.55,sw:5.7,w:[[-.12,5.7,4.5],[.1,5.2,4],[.42,3.45,2.8],[.74,4.9,4.4],[.96,5.2,3],[1.09,2.3,2]],arm:[11.4,10.4],leg:[15.6,15.2],lw:[3.35,2.45,1.75],aw:[2.0,1.65,1.3],cad:1,
   skin:skin('#F9CFAC'),hair:pal('#96492A'),top:pal('#F2668B'),low:pal('#3F69C4'),shoe:pal('#FFFFFF','#8C7E96'),sole:'#F2668B',sleeve:.62,fem:1,style:'tail',iris:'#3E9A62',lip:'#D9485F',nanny:1,idle:'hip',brisk:1,lace:'#F2668B',
   line:[[-90,3.4],[-80,-.6],[-56,-1.6],[-22,-3.0],[14,-4.9],[34,-3.4],[62,-1.6],[82,-.8],[90,3.4]]},
 mark:{H:75,hr:5.3,hz:64,sh:55.8,hip:35.5,hw:2.7,sw:7.1,w:[[-.12,5.9,4.6],[.1,5.5,4.2],[.42,5.4,4],[.76,6.9,4.7],[.96,6.7,3.4],[1.09,2.8,2.4]],arm:[12,11],leg:[15.4,14.9],lw:[3.45,2.75,2.35],aw:[2.45,2.05,1.6],cad:1,
   skin:skin('#F1BD94'),hair:pal('#5A3A2A'),top:pal('#4C93DC'),low:pal('#DCC596'),shoe:pal('#7A4C30'),sole:'#4A3226',sleeve:1.08,style:'short',iris:'#6A4A32',lip:'#A8553F',belt:pal('#7A4C30'),idle:'pocket',brisk:.55,shirt:1,collar:1,cuff:1,brow:1,
   line:[[-88,2.4],[-82,-1.2],[-60,-2.4],[-46,-4.4],[0,-4.6],[44,-5],[60,-2.6],[82,-1.2],[88,2.4]]},
 lina:{H:71,hr:5.45,hz:64,sh:55.8,hip:36.5,hw:2.9,sw:5.5,w:[[-.12,5.5,4.3],[.1,5,3.8],[.42,3.35,2.7],[.74,4.8,4.3],[.96,5,2.9],[1.09,2.3,2]],arm:[11.4,10.4],leg:[15.8,15.5],lw:[3.1,2.3,1.5],aw:[1.95,1.6,1.25],cad:1,
   skin:skin('#FBD8B8'),hair:pal('#F0BC46','#94601E'),top:pal('#FFFFFF','#8D7F96'),low:pal('#2FB08F'),shoe:pal('#D03A3A'),sole:'#8A2230',sleeve:.95,fem:1,skirt:16.5,style:'long',iris:'#3F86C8',lip:'#D8403F',belt:pal('#F2B632'),idle:'fold',brisk:.55,collar:'#FFFFFF',open:1,cuff:1,
   line:[[-84,6],[-70,1.6],[-52,-1.8],[-16,-5.4],[16,-3.6],[46,-1.2],[66,2],[82,6]]},
 theo:{H:50,hr:8.3,hz:61.4,sh:49.6,hip:29,hw:2.8,sw:6.2,w:[[-.14,5.8,4.8],[.1,5.4,4.6],[.42,5.3,4.6],[.74,5.6,4.5],[.94,5.4,3.5],[1.1,2.6,2.3]],arm:[10,9.4],leg:[12,12],lw:[3.7,2.8,2.2],aw:[2.3,2,1.7],cad:1.5,
   skin:skin('#F8CBA4'),hair:pal('#D9732A'),top:pal('#4DB94A'),low:pal('#46598A'),shoe:pal('#E8432F'),sole:'#FFFFFF',sleeve:.8,kid:1,shorts:.86,style:'spiky',iris:'#4A8A4A',lip:'#B8564A',brisk:.9,print:1,lace:'#FFFFFF',freckles:1,
   spiky:1,line:[[-88,1.8],[-76,-1.6],[-60,-.4],[-46,-3.2],[-28,-.9],[-12,-3.6],[8,-1.1],[26,-3.8],[42,-1.2],[58,-3],[74,-1],[88,1.8]]},
 sonya:{H:44,hr:8.9,hz:60.6,sh:48,hip:27.5,hw:3,sw:5.4,w:[[-.14,5.2,4.6],[.1,5.1,4.5],[.42,4.7,4.1],[.74,4.9,4.1],[.94,4.7,3.3],[1.1,2.4,2.1]],arm:[9.6,9],leg:[11.3,11.3],lw:[3.1,2.6,2],aw:[2.1,1.85,1.6],cad:1.62,
   skin:skin('#FBD5B4'),hair:pal('#6B3E26'),top:pal('#FFCB2E','#A06A12'),low:pal('#FFCB2E','#A06A12'),shoe:pal('#D83A44'),sole:'#8A2230',sleeve:.55,fem:1,kid:1,skirt:15.5,style:'tails',iris:'#7A4A2A',lip:'#D0505A',tie:pal('#E8435A'),brisk:.9,collar:'#FFFFFF',
   line:[[-90,3],[-78,-1.2],[-44,-1.9],[0,-1.4],[44,-1.9],[78,-1.2],[90,3]]}};
/* the two who come from outside. top: waistcoat or jacket, arms: another colour for the sleeves, vest: open, with pockets, shorts over 1: trousers
   too short for him, sock their colour, cap {puff how full, brim how long, badge}, moustache, nose, gear: what hangs round his neck */
const MAN={sh:55.8,hip:35.5,arm:[12,11],leg:[15.4,14.9],cad:1,sleeve:1.08,style:'short',brisk:.55,cuff:1,brow:1,line:[[-88,2.4],[-82,-1.2],[-60,-2.4],[-46,-3.6],[0,-3.8],[44,-3.6],[60,-2.4],[82,-1.2],[88,2.4]]};
LOOK.photo={...MAN,H:74,hr:5.5,hz:63.6,hw:2.4,sw:6.2,w:[[-.12,5.6,4.4],[.1,5.3,4.4],[.42,5.2,4.9],[.76,6,4.6],[.96,5.8,3.3],[1.09,2.6,2.3]],lw:[2.9,2.2,1.9],aw:[2.1,1.8,1.4],
   skin:skin('#EDB88C'),hair:pal('#4A3022'),top:pal('#DCC28E'),arms:pal('#5FA79C'),low:pal('#7C7A52'),shoe:pal('#5A4038'),sole:'#33242A',iris:'#6A4A32',lip:'#A8553F',collar:'#5FA79C',vest:1,shorts:1.68,sock:'#E8503C',
   cap:{...pal('#8A5A36'),puff:1.25,brim:.8},moustache:1,nose:1,gear:'camera'};
LOOK.courier={...MAN,H:72,hr:5.4,hz:64,hw:2.6,sw:6.8,w:[[-.12,5.7,4.5],[.1,5.5,4.3],[.42,5.4,4.1],[.76,6.6,4.6],[.96,6.4,3.4],[1.09,2.7,2.4]],lw:[3.3,2.6,2.2],aw:[2.5,2.1,1.6],
   skin:skin('#D9A074'),hair:pal('#2E2430'),top:pal('#D8403F'),low:pal('#3C4A74'),shoe:pal('#F4F0EA','#7E7488'),sole:'#3C4A74',iris:'#4A3428',lip:'#9A4A3A',collar:1,shirt:1,cap:{...pal('#D8403F'),puff:.8,brim:1.25,badge:1}};

/* ================= the frame of the person being drawn ================= */
let x=null,k=1,X0=0,Y0=0,fx=0,fy=0,sx=0,sy=0,yaw=0,fine=false,o=null,q0=0,q1=0,T=0;
const pt=(f,s,z)=>{q0=X0+(f*fx+s*sx)*k;q1=Y0+(f*fy+s*sy)*k-z*k},dep=(f,s)=>(f*fy+s*sy)*2;
/* joints of the pose: three numbers each, then single values */
const PEL=0,CH=3,HD=6,FL=9,FR=12,AL=15,AR=18,NL=21,NR=24,LOOKY=27,PITCH=28,PL=29,PR=30,TW=31,TILT=32,N=33;
const now=new Float64Array(N),E=new Float64Array(3);
const set=(i,f,s,z)=>{now[i]=f;now[i+1]=s;now[i+2]=z};
/* the middle joint of two bones between S and H; N: the direction it bends to. Pulls H nearer if the bones are too short */
function bend(S0,S1,S2,i,l1,l2,n0,n1,n2){let a=now[i]-S0,b=now[i+1]-S1,c=now[i+2]-S2,L=Math.hypot(a,b,c)||.01;const m=(l1+l2)*.995;if(L>m){const r=m/L;a*=r;b*=r;c*=r;now[i]=S0+a;now[i+1]=S1+b;now[i+2]=S2+c;L=m}
  L=Math.max(L,abs(l1-l2)+.1);const u=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-u*u));a/=L;b/=L;c/=L;const d=n0*a+n1*b+n2*c;n0-=d*a;n1-=d*b;n2-=d*c;const w=Math.hypot(n0,n1,n2)||1;E[0]=S0+a*u+n0/w*h;E[1]=S1+b*u+n1/w*h;E[2]=S2+c*u+n2/w*h}

/* ================= brushes ================= */
const LW=1.7;
/* closed soft shape through the middles of n points in P2 */
const P2=new Float64Array(64);
function blob(n){x.beginPath();let a=(P2[2*n-2]+P2[0])/2,b=(P2[2*n-1]+P2[1])/2;x.moveTo(a,b);for(let i=0;i<n;i++){const j=(i+1)%n;x.quadraticCurveTo(P2[2*i],P2[2*i+1],(P2[2*i]+P2[2*j])/2,(P2[2*i+1]+P2[2*j+1])/2)}x.closePath()}
const ink=(c,w=LW)=>{x.strokeStyle=c;x.lineWidth=w;x.stroke()};
const wash=(a,b,c)=>{x.fillStyle=grad(x,[a,0],[b,0],[0,c.l],[.42,c.c],[1,c.d]);x.fill()};
/* one limb of two bones, one shape; w half widths in body units. The edge is not closed at the upper end: it grows out of the trunk */
let a0=0,a1=0,b0=0,b1=0,c0=0,c1=0;
let rl=0,rh=0;
function limb(w0,w1,w2,col,flat,join){w0*=k;w1*=k;w2*=k;let ux=b0-a0,uy=b1-a1,vx=c0-b0,vy=c1-b1;const lu=Math.hypot(ux,uy)||.01,lv=Math.hypot(vx,vy)||.01;ux/=lu;uy/=lu;vx/=lv;vy/=lv;if(lu<.3){ux=vx;uy=vy}if(lv<.3){vx=ux;vy=uy}
  let mx=ux+vx,my=uy+vy;const lm=Math.hypot(mx,my)||.01;mx/=lm;my/=lm;if(lm<.25){mx=ux;my=uy}const s=clamp(1/Math.max(.55,lm/2),1,1.35)*w1,r=Math.min(lu,lv)*.42,ea=Math.atan2(vy,vx);
  x.beginPath();x.moveTo(a0+uy*w0,a1-ux*w0);x.lineTo(b0+uy*w1-ux*r,b1-ux*w1-uy*r);x.quadraticCurveTo(b0+my*s,b1-mx*s,b0+vy*w1+vx*r,b1-vx*w1+vy*r);
  if(flat){x.lineTo(c0+vy*w2,c1-vx*w2);x.quadraticCurveTo(c0+vx*w2*.45,c1+vy*w2*.45,c0-vy*w2,c1+vx*w2)}else{x.lineTo(c0+vy*w2,c1-vx*w2);x.arc(c0,c1,w2,ea-PI/2,ea+PI/2)}
  x.lineTo(b0-vy*w1+vx*r,b1+vx*w1+vy*r);x.quadraticCurveTo(b0-my*s,b1+mx*s,b0-uy*w1-ux*r,b1+ux*w1-uy*r);x.lineTo(a0-uy*w0,a1+ux*w0);const sa=Math.atan2(uy,ux);if(join)x.arc(a0,a1,w0,sa+PI/2,sa-PI/2);ink(col.k);if(!join)x.arc(a0,a1,w0,sa+PI/2,sa-PI/2);const l=rl<rh?rl:Math.min(a0,b0,c0)-w1,h=rl<rh?rh:Math.max(a0,b0,c0)+w1;wash(l,h,col);if(join){x.beginPath();x.arc(a0+(j0-a0)*.24,a1+(j1-a1)*.24+w0*.12,w0*.98,0,TAU);x.fill()}}
let j0=0,j1=0;
/* from a to b, round at both ends */
function cap(ax,ay,bx,by,wa,wb,col,edge){const an=Math.atan2(by-ay,bx-ax);x.beginPath();x.arc(ax,ay,wa,an+PI/2,an-PI/2);x.arc(bx,by,wb,an-PI/2,an+PI/2);x.closePath();if(edge)ink(edge)
  ;x.fillStyle=col;x.fill()}
/* a lock of hair: soft band through n points P2 with half widths W */
const W=new Float64Array(8),P4=new Float64Array(20);
function lock(n,col){for(let i=0;i<n;i++){P4[2*i]=P2[2*i];P4[2*i+1]=P2[2*i+1]}let m=0;
  for(let s=0;s<2;s++)for(let j=0;j<n;j++){const i=s?n-1-j:j,p=Math.max(0,i-1),q=Math.min(n-1,i+1),dx=P4[2*q]-P4[2*p],dy=P4[2*q+1]-P4[2*p+1],L=Math.hypot(dx,dy)||1,e=(s?-1:1)*W[i]/L;P2[2*m]=P4[2*i]+dy*e;P2[2*m+1]=P4[2*i+1]-dx*e;m++}
  blob(m);x.strokeStyle=col.k;x.lineWidth=1.35;x.stroke()}

/* ================= trunk =================
   cross section at t (0 hip, 1 shoulder). edge(): its two outermost points across the axis on the screen; on(): a point on its surface,
   az to the side as seen from in front, held on the visible half */
let axf=0,axs=0,axz=1,gf=1,gz=0,nx=1,ny=0,ea=0,eb=0,l0=0,l1=0,r0=0,r1=0;
function trunk(){axf=now[CH]-now[PEL];axs=now[CH+1]-now[PEL+1];axz=now[CH+2]-now[PEL+2];const L=Math.hypot(axf,axz)||1;gf=axz/L;gz=-axf/L;let vx=axf*fx+axs*sx,vy=axf*fy+axs*sy-axz;const l=Math.hypot(vx,vy);if(l<6){nx=1;ny=0}else{nx=-vy/l;ny=vx/l}}
function size(t){const w=o.w;let i=0;while(i<w.length-2&&t>w[i+1][0])i++;const u=clamp((t-w[i][0])/(w[i+1][0]-w[i][0]),0,1);ea=w[i][1]+(w[i+1][1]-w[i][1])*u;eb=w[i][2]+(w[i+1][2]-w[i][2])*u}
const mid=t=>{q0=X0+((now[PEL]+axf*t)*fx+(now[PEL+1]+axs*t)*sx)*k;q1=Y0+((now[PEL]+axf*t)*fy+(now[PEL+1]+axs*t)*sy-now[PEL+2]-axz*t)*k};
/* gx: how much wider than the body */
function edge(t,g){size(t);ea+=g;eb+=g;const Lx=sx,Ly=sy,Fx=gf*fx,Fy=gf*fy-gz,Lc=Lx*nx+Ly*ny,Fc=Fx*nx+Fy*ny,m=Math.hypot(ea*Lc,eb*Fc)||1,p=ea*ea*Lc/m,q=eb*eb*Fc/m,X=(p*Lx+q*Fx)*k,Y=(p*Ly+q*Fy)*k;mid(t);l0=q0-X;l1=q1-Y;r0=q0+X;r1=q1+Y}
function on(t,az,g=0){size(t);ea+=g;eb+=g;let v=az*D+yaw;while(v>PI)v-=TAU;while(v<-PI)v+=TAU;v=clamp(v,-PI/2,PI/2)-yaw;const p=-ea*sin(v),q=eb*cos(v);mid(t);q0+=(p*sx+q*gf*fx)*k;q1+=(p*sy+q*(gf*fy-gz))*k}
const seen=az=>{let v=az*D+yaw;return cos(v)>.05};
/* a sleeve of shapes from level to level: closed soft outline. list of t, g wider */
function stack(ts,g){const n=ts.length;for(let i=0;i<n;i++){edge(ts[i],g);P2[2*i]=l0;P2[2*i+1]=l1;const j=2*n-1-i;P2[2*j]=r0;P2[2*j+1]=r1}return 2*n}
const TOP=[-.13,-.02,.2,.42,.6,.78,.95,1.04,1.1],HIPS=[-.3,-.2,0,.12];

/* ================= poses =================
   f,s,z of everything. L is her left (s<0). p of the job, T the clock */
const BOTH=/^(pot|plate|plates|food|basket|bottle|cake|parcel|bucket)$/;
const legs={f:0,z:0,p:0};
function step(ph,A,lift){let c=ph/TAU;c-=Math.floor(c);if(c<.5){const u=c*2;legs.f=A*(1-2*u);legs.z=u>.8?(u-.8)*6:0;legs.p=u<.12?.35*(1-u/.12):u>.72?-(u-.72)*2.6:0}else{const u=c*2-1;legs.f=-A*cos(u*PI);legs.z=1.2*(1-u)+lift*sin(u*PI);legs.p=u<.6?-.75*(1-u/.6):(u-.6)*.9}}
function pose(m,d,ph,p){const b=o,q=SN.calm?.35:1,kid=b.kid?1:0,sw=b.sw,sh=b.sh,hip=b.hip,down=sh-b.arm[0]-b.arm[1]+2.2,A=4;let h=d.hold,tool=d.tool;
  const br=sin(T*2.6)*q;
  set(PEL,0,0,hip);set(CH,0,0,sh+br*.35);set(HD,.7,0,b.hz+br*.55);set(FL,0,-b.hw,A);set(FR,0,b.hw,A);set(AL,1.8,-sw-1.2,down+br*.3);set(AR,1.8,sw+1.2,down+br*.3);set(NL,-1,-.3,0);set(NR,-1,.3,0);
  now[LOOKY]=now[PITCH]=now[PL]=now[PR]=now[TW]=now[TILT]=0;
  const walk=m==='walk'||m==='carry'&&!d.still,carry=h||m==='carry';
  if(m==='idle'||m==='carry'&&d.still||m==='talk'||m==='wave'){/* the weight on one leg, a look round */
    const s=sin(T*.71)+sin(T*.43+1);now[LOOKY]=q*.75*Math.sign(s)*clamp((abs(s)-.85)*3,0,1);
    if(b.fem){now[PEL+1]=1.1;now[CH+1]=.1;set(FL,1.6,-b.hw-1.1,A);now[TILT]=.05}else{now[FL+1]-=.8;now[FR+1]+=.8}
    if(!carry&&m==='idle'){if(b.idle==='hip'){set(AR,.6,sw+.6,hip+4.5);set(NR,-.5,1,.1)}
      else if(b.idle==='pocket'){set(AR,3.4,sw-1.2,hip+1.6);set(NR,-1,.5,0)}else if(b.idle==='fold'){set(AL,6,-.8,hip-.6);set(AR,6.3,.8,hip);set(NL,-1,-.6,0);set(NR,-1,.6,0)}
      else{const r=sin(T*1.9)*q;now[CH+1]+=r*.8;now[AL]+=r*2;now[AR]-=r*2;now[TILT]=r*.06}}}
  if(walk){const c=ph*b.cad,reach=13.15/b.cad/k,sn=sin(c),fast=b.brisk;
    step(c+PI/2*0,reach,kid?6.5:6);now[FL]=legs.f;now[FL+2]=A+legs.z;now[PL]=legs.p;step(c+PI,reach,kid?6.5:6);now[FR]=legs.f;now[FR+2]=A+legs.z;now[PR]=legs.p;
    now[FL+1]=-b.hw*.75;now[FR+1]=b.hw*.75;const cs=cos(c),up=-1.5-1.25*cos(2*c);/* contact at c=0 and PI */
    now[PEL+2]=hip+up;now[PEL+1]=sn*(b.fem?1.15:.6);now[CH]=1.2+fast*1.6;now[CH+1]=-sn*.35;now[CH+2]=sh+up;now[HD]=2.4+fast*1.9;now[HD+2]=b.hz+up*.85;now[TW]=-cs*1.9;now[TILT]=sn*.035;
    const g=cs*(kid?7.5:6.5+fast*3),lift=b.nanny?6.5:kid?5:1.6;set(NL,-1,-.25,-.7);set(NR,-1,.25,-.7);set(AL,1.5+fast*2.5-g,-sw-2.2,down+lift-cs*1.5*fast);set(AR,1.5+fast*2.5+g,sw+2.2,down+lift+cs*1.5*fast)}
  if(carry)load(h,sw,sh,walk?cos(ph*b.cad*2)*.5:0);
  if(m==='work'){const c=ph*1.25;set(PEL,-2.5,0,hip-1);set(CH,6.5,sin(c)*.8,sh-2.6);set(HD,11,sin(c)*1.2,b.hz-5.2);set(FL,-4.5,-b.hw-1,A);set(FR,2.5,b.hw+.6,A);now[PITCH]=1.3;
    if(tool==='duster'){set(PEL,-1,0,hip);set(CH,2.5,0,sh-.4);set(HD,4,0,b.hz-1);now[PITCH]=.2;set(AR,14+cos(c*2)*1.5,2+sin(c*2)*6,sh-9+cos(c)*3.5);set(AL,2,-sw-.6,hip+5);set(NL,-.5,-1,.1)}
    else if(tool==='can'){set(PEL,-1,0,hip);set(CH,2,0,sh-.4);set(HD,3.4,0,b.hz-1);now[PITCH]=.7;set(AR,12.5,2.5,sh-11+sin(T*3)*.8);set(AL,8,-.5,sh-14)}
    else if(tool==='bucket'){const u=clamp(p*2.2,0,1);set(PEL,-5*u,0,hip-6*u);set(CH,4+6*u,0,sh-14*u);set(HD,8+8*u,0,b.hz-16*u);now[PITCH]=1.4;set(AL,14,-3.5,sh-18-13*u);set(AR,14,3.5,sh-18-13*u)}
    else if(BOTH.test(tool)){set(CH,4,0,sh-1.4);set(HD,6.6,0,b.hz-2.6);set(AL,13,-5,sh-16+sin(c)*1.4);set(AR,13,5,sh-16+sin(c)*1.4)}
    else if(tool==='cloth'||tool==='brush'||tool==='sponge'){const z=tool==='brush'?26:31,r=tool==='brush'?4.2:5.4;set(AR,16+cos(c)*(r*.7),2.5+sin(c)*r,z);if(tool==='brush')set(AL,15+cos(c)*(r*.7),-.5+sin(c)*r,z+1);else set(AL,12.5,-6.5,32)}
    else{/* cushions, blankets, toys, and whatever the family is up to */const u=sin(c*1.4);set(AL,14,-5.5,33+u*4.5);set(AR,14,5.5,33-u*4.5);now[CH+1]=u*.9}}
  if(m==='vac'){const u=sin(ph*.8)*4.5,w=sin(ph*.4)*4;mw=w;vp=u;set(PEL,-2+u*.2,0,hip-1.2);set(CH,3.4+u*.3,w*.06,sh-1.7);set(HD,6.4+u*.3,w*.1,b.hz-3);set(FL,5,-b.hw-1,A);set(FR,-4.6,b.hw+1,A);now[PITCH]=1.1;now[LOOKY]=-w*.04;pipe(.05);set(AR,E[0],E[1],E[2]);pipe(.36);set(AL,E[0],E[1],E[2])}
  if(m==='hug'){/* on one knee, both arms round somebody small */const e=clamp(p>0?p*4:1,0,1),c=sin(T*3)*q;set(PEL,-3*e,0,hip-17*e);set(CH,4*e,c*.5,sh-19*e);set(HD,9*e,c*.8,b.hz-20*e);set(FL,6*e,-b.hw-.6,A);set(FR,-15*e,b.hw+.6,A-1.6*e);now[PR]=-1*e;now[PITCH]=1.2*e;now[TILT]=.13*e+c*.03;set(AL,4+11*e,-6+c*.6,down+(30-down)*e);set(AR,4+11*e,5-c*.6,down+(34-down)*e+c*.8);set(NL,-.1,-1,-.1);set(NR,-.1,1,-.1)}
  if(m==='pull'){/* the cord of a blind */const e=clamp(p*1.5-.1,0,1);set(CH,2.4,0,sh-e*1.6);set(HD,2.6,0,b.hz-e*1.4);now[PITCH]=-1.5*(1-e);set(AR,11-e*2,3,sh+16-e*27);set(AL,8-e*2,1,sh+3-e*22);set(NL,0,-1,-.3);set(NR,0,1,-.3);set(FL,2,-b.hw-1,A);set(FR,-3,b.hw+.6,A+(1-e)*1.2)}
  if(m==='tantrum'){/* on the floor: heels and fists drum, the head thrown back */const c=T*13,k1=Math.max(0,sin(c)),k2=Math.max(0,-sin(c)),y=5.6,g=q<1?.4:1;set(PEL,-3,0,y);set(CH,-5.4,sin(c*.5)*.7*g,y+sh-hip-1);set(HD,-6.4,sin(c*.5)*1.2*g,y+b.hz-hip-1.6);now[PITCH]=-1.4;now[TILT]=sin(c*.5)*.09*g;
    set(FL,b.leg[0]+b.leg[1]-8,-b.hw-7.5,2.2+k1*8*g);set(FR,b.leg[0]+b.leg[1]-8,b.hw+7.5,2.2+k2*8*g);now[PL]=now[PR]=.9;set(AL,5,-sw-5.4,y+7+k2*17*g);set(AR,5,sw+5.4,y+7+k1*17*g);set(NL,-.4,-1,.2);set(NR,-.4,1,.2)}
  if(m==='sneak'){/* on tiptoe, knees high, a look over the shoulder */const c=ph,cs=cos(c);step(c,8,13);set(FL,legs.f+1,-1.6,A+1.8+legs.z);now[PL]=-.55;step(c+PI,8,13);set(FR,legs.f+1,1.6,A+1.8+legs.z);now[PR]=-.55;const up=-6-1.6*cos(2*c);set(PEL,-3,0,hip+up);set(CH,4.5,0,sh+up-3);set(HD,9.5,0,b.hz+up-5);now[LOOKY]=sin(c*.5)*.8;now[TW]=-cs;now[TILT]=sin(c)*.05}
  if(m==='photo'){set(PEL,-3,0,hip-3);set(CH,1,0,sh-3.6);set(HD,2.4,0,b.hz-4.4);set(FL,5,-b.hw-2,A);set(FR,-5,b.hw+2,A);now[TILT]=.06}
  if(b.gear)camera(m,b,sh,sw);
  if(m==='mop'){const c=ph*.75,w=sin(c)*7.5;set(PEL,-2,-w*.08,hip-1.4);set(CH,3,w*.13,sh-1.6);set(HD,6,w*.16,b.hz-3);set(FL,4.5,-b.hw-1,A);set(FR,-5,b.hw+1,A);now[PITCH]=1;now[LOOKY]=-w*.035;
    mopAt(w);pole(.30);set(AL,E[0],E[1],E[2]);pole(.56);set(AR,E[0],E[1],E[2])}
  if(m==='reach'){let e=p>0?Math.min(1,p*3.4,(1-p)*3.4+.1):1;e=e*e*(3-2*e);const fl=d.low!==false,g=fl?1:.52;const c=sin(ph*1.2)*q;
    set(PEL,-6*e*g,0,hip-e*(fl?9:3));set(CH,11*e*g+1,0,sh-e*(fl?22:7));set(HD,19*e*g+1,0,b.hz-e*(fl?25:8.5));set(FL,-2.5*e,-b.hw-1,A);set(FR,3.5*e,b.hw+.8,A);now[PITCH]=1.6*e;
    const z=fl?5:27;set(AR,4+(fl?15:15)*e+c*.8,3,down+(z-down)*e);if(fl)set(AL,6+2*e,-b.hw-2.5,down+(16-down)*e*.8);else set(AL,4+14*e,-3-c,down+(z-down)*e);set(NL,-.6,-1,.2);set(NR,-.6,1,.2)}
  if(m==='sit'||m==='eat'){const z=d.z/k,in_=Math.max(0,(26-(b.leg[0]+1)*k)/k),f=in_*(kid?.92:.85),y=z+2.6;d.sat=1;
    set(PEL,f,0,y);set(CH,f-3.6,0,y+sh-hip-.6+br*.35);set(HD,f-2.2,0,y+b.hz-hip-.9+br*.5);const g=kid?sin(T*3.4)*3*q:0,fz=Math.max(A,y-b.leg[1]+.2),kf=f+b.leg[0]*.97;
    set(FL,kf+1.2+g,-b.hw-.9,fz);set(FR,kf+(b.fem&&!kid?2.6:1.2)-g,b.hw+(b.fem&&!kid?-.8:.9),fz);const s=sin(T*.6)+sin(T*.37+2);now[LOOKY]=q*.6*Math.sign(s)*clamp((abs(s)-.8)*3,0,1);
    set(AL,kf-4.5,-b.hw-1.6,y+4.2);set(AR,kf-4.5,b.hw+1.6,y+4.2);set(NL,-1,-.8,0);set(NR,-1,.8,0);
    if(m==='eat'){const u=T*2.3,e=clamp(sin(u)*1.6+.2,0,1);set(CH,f-.5,0,y+sh-hip-1);set(HD,f+2+e*.4,0,y+b.hz-hip-1.6-e*.4);now[LOOKY]*=.4;now[PITCH]=1-e;set(AR,f+12.5-e*1.6,4.4-e*1.6,y+12+e*(b.hz-hip-b.hr*1.35-12));set(NR,-.7,.9,-1);set(AL,f+12,-5,y+11.5);set(NL,-.2,-1,-.6)}}
  if(m==='jump'||m==='cheer'){const c=m==='cheer'?T*6.4:T*6,j=abs(sin(c)),t=sin(c*.5);set(PEL,0,0,hip-(1-j)*3.4);set(CH,0,0,sh-(1-j)*4);set(HD,.7,0,b.hz-(1-j)*4.4);now[FL]=-j*5;now[FL+2]=A+j*4.5;now[PL]=-j*.7;now[FR]=j*1.5;now[FR+2]=A+j*2.5;now[PR]=-j*.6;now[TILT]=t*.09;now[PITCH]=-.7;
    const O=kid?9.5:6.5;set(AL,2,-sw-O+t*1.5,sh+15+j*2);set(AR,2,sw+O+t*1.5,sh+15+j*2);set(NL,.1,-1,-.3);set(NR,.1,1,-.3)}
  if(m==='wave'){const c=sin(T*9);set(AR,2,sw+(kid?9.5:7)+c*3,sh+13);set(NR,0,1,-.6);now[TILT]=-.07;if(b.nanny){set(AL,.6,-sw-.6,hip+4.5);set(NL,-.5,-1,.1)}now[LOOKY]*=.3}
  if(m==='talk'){const c=sin(T*7),e=sin(T*2.1);now[LOOKY]*=.4;now[TILT]=e*.05;if(b.nanny){/* one hand on the hip, the finger says no */set(AL,.6,-sw-.6,hip+4.5);set(NL,-.5,-1,.1);set(AR,10.5,6.5+c*2.4,sh+1);set(NR,-.2,1,-.8);now[CH]=1.5;now[HD]=3}
    else{set(AR,9+e*1.5,sw+1+c*1.4,sh-9+e*3);set(AL,7-e*2,-sw-.5,sh-13-e*2.5);set(NL,-.8,-.8,-.3);set(NR,-.8,.8,-.3)}}
  if(m==='sorry'){const s=sin(T*2.4)*q;set(CH,1.6,s*1.1,sh-1.3);set(HD,4,s*1.5,b.hz-2.4);now[PITCH]=2;set(AL,6.5,-1.2,hip+.5);set(AR,6.8,1.2,hip+1);set(NL,-.2,-1,0);set(NR,-.2,1,0);set(FL,2,-b.hw+.4,A);set(FR,1,b.hw-.4,A);now[TILT]=.10+s*.03}
  if(m==='drink'){const e=p>0?Math.min(1,p*4,(1-p)*5):.8;set(PEL,0,1,hip);set(AL,.6,-sw-.4,hip+4.5);set(NL,-.5,-1,.1);set(AR,8.4-e*.6,3.6-e*2.2,sh-8+e*(b.hz-sh+3.6));set(NR,-.4,1,-.5);now[PITCH]=-1.1*e;now[HD]=-.4*e;set(FL,1.5,-b.hw-1,A)}
  const more=b.poses&&b.poses[m]||MORE.poses[m+'/'+tool]||MORE.poses[m];if(more)more(B,ph,p,d)}
/* the camera is always in his hands: before the belly, at the breast when he sneaks, at the eye when he aims. cam: how far forward and how high */
const cam={f:0,z:0};
function camera(m,b,sh,sw){const h=now[CH+2];if(m==='photo'){cam.f=now[HD]+7;cam.z=now[HD+2]-.6}else if(m==='sneak'){cam.f=now[CH]+9.5;cam.z=h-5}else if(m==='sit'||m==='eat'||m==='wave'||m==='talk'||m==='cheer'||m==='jump'){cam.f=now[CH]+5.4;cam.z=h-13;return}else if(m==='reach'){cam.f=now[CH]+3;cam.z=h-13;return}else{cam.f=now[CH]+7.6;cam.z=h-13.5}
  set(AL,cam.f,-4.2,cam.z-.6);set(AR,cam.f,4.2,cam.z-.2);const up=m==='photo'?-.5:-.8;set(NL,-.2,-1,up);set(NR,-.2,1,up)}
/* arms for what she carries; b: a little up and down */
function load(h,sw,sh,b){const t=h?h.k:'clothes';
  if(t==='bag'){set(AR,5.5,sw-2.6,sh+1.5+b);set(NR,.4,.9,-.6)}
  else if(t==='nappy'){set(AR,18,3,sh-6+b);set(AL,8.2,-.6,o.hz-4.5+b);set(NL,.1,-1,-.6);set(NR,0,1,-.5);now[HD]-=1.6;now[CH]-=1.2;now[TILT]=.06}
  else if(t==='bottle')set(AR,10,sw-1,sh-8.5+b);
  else if(t==='dishes'){set(AL,11.5,-3,sh-19+b);set(AR,11.5,3,sh-19+b);set(NL,-.8,-.9,0);set(NR,-.8,.9,0);now[CH]-=1}
  else if(t==='food'){set(AL,11,-2,sh-14+b);set(AR,10.5,4,sh-17+b)}
  else{const w=t==='dish'||t==='cake'?6.6:t==='parcel'?7.2:8.4;set(AL,11.5,-w,sh-15+b);set(AR,11.5,w,sh-15+b);set(NL,-.8,-.7,-.2);set(NR,-.8,.7,-.2);now[CH]-=.6}}
/* the mop: from the floor to above her hands. pole(u): the point u of the way down, into E */
let mw=0;const mopAt=w=>{mw=w},pole=u=>{E[0]=5+14*u;E[1]=6.5*(1-u)+mw*u;E[2]=50*(1-u)+1};
/* the pipe of the vacuum cleaner in the same way; vp how far it is pushed out */
let vp=0;const pipe=u=>{E[0]=6+(13+vp)*u;E[1]=5*(1-u)+mw*u;E[2]=39*(1-u)+2.4};

/* ================= things in the hand ================= */
const K=pal,GOODS={cloth:K('#FFE36A','#A57A18'),steel:K('#D5DEE8','#5E6A7C'),pot:K('#E8503C'),bag:K('#4E8F62'),basket:K('#E0A45C'),paper:K('#D9A866'),milk:K('#FFFFFF','#7E8AA0'),can:K('#38B0C9'),stick:K('#F2B632'),china:K('#FFFFFF','#7C86A6')};
const line=(a,b,c,d,w,col,edge)=>{x.lineCap='round';x.beginPath();x.moveTo(a,b);x.lineTo(c,d);if(edge){x.lineWidth=w+1.5;x.strokeStyle=edge;x.stroke()}x.lineWidth=w;x.strokeStyle=col;x.stroke()};
const oval=(a,b,w,h,col,edge,r=0)=>{x.beginPath();x.ellipse(a,b,w,h,r,0,TAU);if(edge){x.strokeStyle=edge;x.lineWidth=1.4;x.stroke()}x.fillStyle=col;x.fill()};
function mopTool(){pole(-.12);pt(E[0],E[1],E[2]);const a=q0,b=q1;pole(.94);pt(E[0],E[1],E[2]);line(a,b,q0,q1,1.7,GOODS.stick.c,GOODS.stick.k);const c=q0,d=q1;pole(1);pt(E[0],E[1],0);const X=q0,Y=q1,w=cos(T*7)*1.6;
  /* the wet strands trail behind the movement */
  P2.set([c-2.4,d-1,c+2.4,d-1,X+8,Y+1,X+6.5+w,Y+4.6,X+2+w,Y+3.2,X-2+w,Y+5,X-6.5+w,Y+3.4,X-8,Y+.6]);blob(8);ink('#5C7FA8',1.6);x.fillStyle='#EAF6FF';x.fill();x.strokeStyle='#9CC3E0';x.lineWidth=.9;x.beginPath();for(let i=-1;i<2;i++){x.moveTo(c+i*1.4,d+1);x.lineTo(X+i*4.2+w*.6,Y+3)}x.stroke();line(c-2.6,d-.4,c+2.6,d-.4,2.2,'#E8503C','#7a2430')}
const rag=(X,Y,c)=>{const w=sin(T*11)*1.2;P2.set([X-6.5,Y-.6,X-2,Y-3.2,X+3.6,Y-2.6,X+7,Y-.2+w*.3,X+4.4,Y+3+w,X-.6,Y+2.2,X-5,Y+3.4-w]);blob(7);ink(c.k,1.5);x.fillStyle=c.c;x.fill();x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=.9;x.beginPath();x.moveTo(X-3.5,Y-.8);x.quadraticCurveTo(X,Y+.4,X+3,Y-.8);x.stroke()};
function bottle(X,Y,r,s=1){x.save();x.translate(X,Y);x.rotate(r);x.scale(s,s);x.beginPath();x.roundRect(-2.5,-3.4,5,8.4,1.7);ink('#5E6E8C',1.5);x.fillStyle='#FFFFFF';x.fill();x.fillStyle='#CFE8F7';x.fillRect(-1.9,-2.6,3.8,2.2);x.beginPath();x.roundRect(-2.7,-5.2,5.4,2.2,.8);x.fillStyle='#F2668B';x.fill();ink('#8C2F4C',.7);oval(0,-6.4,1.2,1.4,'#F6C08E','#9A5A2E');x.restore()}
/* the vacuum cleaner: a red ball on wheels that rolls behind her, hose, pipe, nozzle. Crumbs fly in */
const VAC=K('#E8483C');
function vacBall(){pt(-7,14.5,0);const X=q0,Y=q1,j=sin(T*31)*.3,W='#4A3444';x.fillStyle='rgba(60,35,50,.2)';x.beginPath();x.ellipse(X,Y+.6,10,4.6,0,0,TAU);x.fill();oval(X-6,Y-1.4,2.5,2.7,W,'#241820');oval(X+6,Y-1.4,2.5,2.7,W,'#241820');
  x.beginPath();x.ellipse(X,Y-6.4+j,8.6,7.2,0,0,TAU);ink(VAC.k);x.fillStyle=grad(x,[X-6,Y-13],[X+6,Y],[0,VAC.l],[.45,VAC.c],[1,VAC.d]);x.fill();x.save();x.clip();x.fillStyle='#FFFFFF';x.fillRect(X-9,Y-6.4+j,18,2.2);x.fillStyle='rgba(60,20,40,.25)';x.fillRect(X-9,Y-4.2+j,18,.9);x.restore();oval(X-3,Y-10+j,2.6,1.5,'rgba(255,255,255,.75)',null,-.4);
  x.beginPath();x.moveTo(X-3.4,Y-12.6+j);x.quadraticCurveTo(X,Y-17.4+j,X+3.4,Y-12.6+j);x.strokeStyle='#241820';x.lineWidth=3;x.stroke();x.strokeStyle='#6A5468';x.lineWidth=1.5;x.stroke();
  for(let i=0;i<2;i++){const u=(T*1.1+i*.5)%1;x.fillStyle=`rgba(255,255,255,${(.5*(1-u)).toFixed(2)})`;x.beginPath();x.arc(X+sin(i*4+T)*2-6*u,Y-13-u*7,1.4+u*2,0,TAU);x.fill()}}
function vacTool(){pipe(0);pt(E[0],E[1],E[2]);const a=q0,b=q1;pt(-4,14.5,9);const h=q0,g=q1;pt(-4,9,30);x.lineCap='round';for(const[c,w]of[['#241820',4.2],['#8A7088',2.6]]){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(q0,q1-6,h,g);x.strokeStyle=c;x.lineWidth=w;x.stroke()}x.setLineDash([.8,1.8]);x.lineCap='butt';x.strokeStyle='rgba(36,24,32,.6)';x.lineWidth=2.6;x.stroke();x.setLineDash([]);
  pipe(1);pt(E[0],E[1],E[2]);const c=q0,d=q1;line(a,b,c,d,2.1,'#E3E9F0','#5E6A7C');pt(E[0]+.6,E[1]-5.6,1);const e=q0,k1=q1;pt(E[0]+.6,E[1]+5.6,1);line(e,k1,q0,q1,4.4,VAC.c,VAC.k);line(e+(q0-e)*.1,k1+(q1-k1)*.1-1,e+(q0-e)*.8,k1+(q1-k1)*.8-1,1,VAC.l);
  for(let i=0;i<6;i++){const u=(T*2.3+i/6)%1,r=(1-u)*13;pt(E[0]+2+r*cos(i*2.1-.9),E[1]+r*sin(i*2.1),(1-u)*u*9);oval(q0,q1,.9+.5*(1-u),.7+.4*(1-u),i%3?'#E9C98A':'#FFFFFF','rgba(120,80,40,.7)')}}
/* a thing held in front of the chest or at the side; X,Y its middle */
function goods(h){const t=h?h.k:'clothes',n=h&&h.n||1;
  if(t==='bag'){pt(now[AR]-15,now[AR+1]+1.5,o.sh-7);const r=(5.6+Math.min(8,n)*.62)*k,X=q0,Y=q1+r*.35,c=GOODS.bag;pt(now[AR],now[AR+1],now[AR+2]);const a=q0,b=q1;P2.set([a-1.4,b-.4,a+1.4,b+.6,X+r*.75,Y-r*.7,X+r*1.12,Y+r*.35,X+r*.6,Y+r*1.12,X-r*.6,Y+r*1.12,X-r*1.12,Y+r*.35,X-r*.75,Y-r*.7]);blob(8);ink(c.k,1.7);wash(X-r,X+r,c);
    x.strokeStyle=c.d;x.lineWidth=1;x.beginPath();x.moveTo((a+X)/2,(b+Y)/2-r*.3);x.quadraticCurveTo(X-r*.4,Y,X-r*.35,Y+r*.5);x.moveTo((a+X)/2+1,(b+Y)/2-r*.2);x.quadraticCurveTo(X+r*.4,Y,X+r*.3,Y+r*.55);x.stroke();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.3;x.beginPath();x.moveTo(X-r*.62,Y-r*.1);x.quadraticCurveTo(X-r*.7,Y+r*.35,X-r*.4,Y+r*.7);x.stroke();return}
  if(t==='nappy'){pt(now[AR]+.5,now[AR+1],now[AR+2]-4.5);const X=q0,Y=q1,w=sin(T*5)*.12;x.save();x.translate(X,Y-2);x.rotate(w);P2.set([-5.6,-1.6,0,-3.4,5.6,-1.6,5,2.4,2.4,5,-2.4,5,-5,2.4]);blob(7);ink('#8D7F96',1.5);x.fillStyle='#FFFFFF';x.fill();x.fillStyle='#8CCBEF';x.fillRect(-4.4,-1.4,2.2,1.5);x.fillRect(2.2,-1.4,2.2,1.5);x.restore();
    x.strokeStyle='#7DB93A';x.lineWidth=1.2;x.lineCap='round';x.beginPath();for(let i=-1;i<2;i++){const u=T*4+i*2,X1=X+i*4;x.moveTo(X1+sin(u)*1,Y-7);x.quadraticCurveTo(X1-sin(u)*2.4,Y-9.6,X1+sin(u+1)*1.4,Y-12.6)}x.stroke();return}
  if(t==='bottle'){pt(now[AR]+.6,now[AR+1],now[AR+2]);bottle(q0,q1-3,.12);return}
  const hx=(now[AL]+now[AR])/2,hs=(now[AL+1]+now[AR+1])/2,hz=(now[AL+2]+now[AR+2])/2;pt(hx+1.2,hs,hz);const X=q0,Y=q1;if(MORE.goods[t]){MORE.goods[t](B,X,Y,h);return}
  if(t==='dish'||t==='pot'){const c=GOODS.pot;oval(X-8.4,Y-.4,2.2,1.5,c.d,c.k);oval(X+8.4,Y-.4,2.2,1.5,c.d,c.k);x.beginPath();x.moveTo(X-8,Y-2.6);x.lineTo(X-7.2,Y+4.4);x.quadraticCurveTo(X,Y+8,X+7.2,Y+4.4);x.lineTo(X+8,Y-2.6);x.closePath();ink(c.k,1.6);wash(X-8,X+8,c);oval(X,Y-2.8,8,3.3,'#FFD98A',c.k);for(const[a,b,e]of[[-3,-3.2,'#E8743A'],[2.4,-3.8,'#5DAE48'],[3.6,-2,'#E8743A'],[-.6,-1.6,'#5DAE48']])oval(X+a,Y+b,1.3,.9,e);
    x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1.5;x.lineCap='round';x.beginPath();for(let i=-1;i<2;i+=2){const u=T*3+i;x.moveTo(X+i*2.8,Y-7);x.bezierCurveTo(X+i*2.8+sin(u)*3,Y-10,X+i*2.8-sin(u)*3,Y-13,X+i*2.8+sin(u)*1.5,Y-16)}x.stroke();return}
  if(t==='cake'){x.save();x.translate(X,Y+1);cake(x,T);x.restore();return}
  if(t==='parcel'){const c=K('#D8A566','#6E4520'),r=8;x.beginPath();x.moveTo(X,Y-9);x.lineTo(X+r+1,Y-5);x.lineTo(X+r+1,Y+4);x.lineTo(X,Y+8.4);x.lineTo(X-r-1,Y+4);x.lineTo(X-r-1,Y-5);x.closePath();ink(c.k,1.6);x.fillStyle=c.c;x.fill();x.beginPath();x.moveTo(X,Y-1);x.lineTo(X+r+1,Y-5);x.lineTo(X+r+1,Y+4);x.lineTo(X,Y+8.4);x.closePath();x.fillStyle=c.d;x.fill();x.beginPath();x.moveTo(X,Y-9);x.lineTo(X+r+1,Y-5);x.lineTo(X,Y-1);x.lineTo(X-r-1,Y-5);x.closePath();x.fillStyle=c.l;x.fill();
    x.strokeStyle='#E8503C';x.lineWidth=1.9;x.lineJoin='round';x.beginPath();x.moveTo(X+4.6,Y-7);x.lineTo(X-4.5,Y-3);x.lineTo(X-4.5,Y+6.2);x.moveTo(X-4.6,Y-7);x.lineTo(X+4.5,Y-3);x.lineTo(X+4.5,Y+6.2);x.stroke();for(const e of[-1,1])oval(X+e*2.4,Y-6.6,2.4,1.6,'#FF7A66','#7A1A20',e*.5);oval(X,Y-6,1.1,1,'#E8503C','#7A1A20');return}
  if(t==='bucket'){bucket(X,Y+4);return}
  if(t==='dishes'||t==='plate'||t==='plates'){const c=GOODS.china,m=t==='plate'?1:5;for(let i=0;i<m;i++){const w=sin(T*6+i*.9)*i*.28;oval(X+w,Y+3-i*2.5,8.6-i*.35,3.4,i%2?'#FFFFFF':'#DCEBFA',c.k);if(i===m-1){oval(X+w,Y+2.7-i*2.5,5.2,1.9,'#BFD8F0');if(t==='plate')oval(X+w,Y+2-i*2.5,3.6,1.8,'#F29A4A','#8A4A1A')}}return}
  if(t==='food'){const c=GOODS.paper;/* a paper bag: bread, leek, tomatoes */
    line(X-3,Y-2,X-6.4,Y-14,3.4,'#E6A24E','#8A5420');x.strokeStyle='#FBD596';x.lineWidth=.9;x.beginPath();for(let i=0;i<3;i++){x.moveTo(X-6.2+i*.9,Y-11.6+i*3);x.lineTo(X-3.8+i*.9,Y-12.4+i*3)}x.stroke();P2.set([X+1,Y-3,X-.4,Y-12,X+2.4,Y-9,X+4.6,Y-13.4,X+5,Y-8.4,X+8,Y-9.6,X+5,Y-2]);blob(7);ink('#2C6A34',1.4);x.fillStyle='#6CC257';x.fill();oval(X+.6,Y-5.4,2.6,2.5,'#EE4C3C','#8a2a22');
    x.beginPath();x.moveTo(X-7,Y-5);x.lineTo(X-3.5,Y-4);x.lineTo(X,Y-5.2);x.lineTo(X+3.6,Y-4);x.lineTo(X+7,Y-5);x.lineTo(X+6.2,Y+8);x.lineTo(X-6.2,Y+8);x.closePath();ink(c.k,1.6);wash(X-7,X+7,c);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;x.beginPath();x.moveTo(X-5,Y-2);x.lineTo(X-4.6,Y+6);x.stroke();return}
  /* the wash basket; wet: blue drops, dry: folded */
  let sock=0;const c=GOODS.basket,cc=t==='dry'?['#FFFFFF','#8CCBEF','#F7A9BE']:['#4C93DC','#FFFFFF','#F2668B','#FFCB2E'];
  if(t==='dry')for(let i=0;i<3;i++){x.beginPath();x.roundRect(X-7.4+i*.5,Y-4.8-i*2.9,14.8-i,3.4,1.5);ink('#7C7690',1.3);x.fillStyle=cc[i];x.fill()}
  else{const e='#5D4A66',heap=(col,p)=>{P2.set(p);blob(p.length/2);x.strokeStyle=e;x.lineWidth=1.3;x.stroke();x.fillStyle=col;x.fill()};
    heap(cc[1],[X+1,Y-3,X+3,Y-8.6,X+7.4,Y-8,X+10.4,Y-4,X+9.4,Y-1]);heap(cc[0],[X-10,Y-1.4,X-9.6,Y-6,X-5.6,Y-8.2,X-3,Y-6,X-.6,Y-9.8,X+2.6,Y-8,X+4,Y-2]);heap(cc[2],[X-3.4,Y-1,X-2.4,Y-5.4,X+2,Y-6.2,X+6.2,Y-4.6,X+7,Y-1]);x.strokeStyle='rgba(40,30,70,.35)';x.lineWidth=.8;x.beginPath();x.moveTo(X-7.4,Y-3);x.quadraticCurveTo(X-5.6,Y-5.6,X-3.4,Y-4.6);x.moveTo(X-.4,Y-2.4);x.quadraticCurveTo(X+1.6,Y-4.4,X+4,Y-3);x.moveTo(X+5,Y-6);x.lineTo(X+7,Y-4);x.stroke();sock=1;if(t==='wet'){x.fillStyle='#39B8F0';for(let i=0;i<3;i++){const u=(T*1.1+i*.37)%1;x.globalAlpha=1-u*.8;x.beginPath();x.ellipse(X-7+i*7,Y+8+u*11,1.1,1.7,0,0,TAU);x.fill()}x.globalAlpha=1}}
  x.beginPath();x.moveTo(X-11,Y-3.6);x.quadraticCurveTo(X,Y+.6,X+11,Y-3.6);x.lineTo(X+8.8,Y+6);x.quadraticCurveTo(X,Y+10.4,X-8.8,Y+6);x.closePath();ink(c.k,1.6);wash(X-10,X+10,c);
  x.strokeStyle=c.d;x.lineWidth=1.1;x.beginPath();x.moveTo(X-10,Y+.4);x.quadraticCurveTo(X,Y+4.6,X+10,Y+.4);x.moveTo(X-9.3,Y+3.4);x.quadraticCurveTo(X,Y+7.6,X+9.3,Y+3.4);for(let i=-2;i<3;i++){x.moveTo(X+i*4,Y-1.4+(2-abs(i))*.9);x.lineTo(X+i*3.4,Y+7+(2-abs(i))*.6)}x.stroke();x.strokeStyle=c.l;x.lineWidth=2;x.lineCap='round';x.beginPath();x.moveTo(X-10.4,Y-3);x.quadraticCurveTo(X,Y+1.2,X+10.4,Y-3);x.stroke();
  if(sock){/* one sock looks over the edge */P2.set([X-6.6,Y-3.4,X-3,Y-2.6,X-3,Y+1.6,X-.2,Y+4,X-2,Y+6,X-6,Y+4]);blob(6);ink('#8A5A10',1.2);x.fillStyle='#FFCB2E';x.fill();x.strokeStyle='#FFFFFF';x.lineWidth=1;x.beginPath();x.moveTo(X-6,Y+.2);x.lineTo(X-3.4,Y+.6);x.stroke()}}
/* a birthday cake with one candle: 0,0 the middle of its plate. Also on the table */
function cake(c,clock){const y=x;x=c;x.lineJoin='round';oval(0,3,10.4,4,'#FFFFFF','#7C86A6');const tier=(Y,w,h,col,e)=>{x.beginPath();x.moveTo(-w,Y-h);x.lineTo(-w,Y);x.quadraticCurveTo(0,Y+w*.62,w,Y);x.lineTo(w,Y-h);x.closePath();ink(e,1.5);x.fillStyle=grad(x,[-w,0],[w,0],[0,lt(col,.35)],[.45,col],[1,dk(col,.14)]);x.fill()};
  tier(2,8.4,6,'#F6D9A6','#8A5424');x.strokeStyle='#E8607E';x.lineWidth=1.2;x.beginPath();x.moveTo(-8.2,-1);x.quadraticCurveTo(0,4.2,8.2,-1);x.stroke();const ice=(Y,w,n)=>{x.beginPath();x.ellipse(0,Y,w,w*.36,0,PI,TAU);for(let i=0;i<n;i++){const a=w-(2*w/n)*i,b=w-(2*w/n)*(i+1),m=(a+b)/2,k=Y+Math.sqrt(Math.max(0,1-(m/w)*(m/w)))*w*.36;x.quadraticCurveTo(a,k+3.2+(i%2)*1.2,m,k+2.2+(i%2)*1.2);x.quadraticCurveTo(b,k+2.6,b,Y+Math.sqrt(Math.max(0,1-(b/w)*(b/w)))*w*.36)}x.closePath();ink('#A8365E',1.3);x.fillStyle='#FF9DBB';x.fill();oval(-w*.25,Y-w*.06,w*.5,w*.14,'rgba(255,255,255,.6)')};
  ice(-4,8.4,6);tier(-5.4,5,4.4,'#FFF3DC','#8A5424');ice(-9.8,5,4);for(const[a,b]of[[-6.4,-4.6],[6.4,-4.6],[-3.6,-2.2],[3.6,-2.2],[0,-1.6]])oval(a,b,1.3,1.3,'#E3343E','#7A1226');
  line(0,-10,0,-15.4,1.7,'#7EC8F2','#2A5F8A');const f=sin(clock*11)*.4;x.beginPath();x.moveTo(f,-20.6);x.quadraticCurveTo(2.1,-17.4,0,-16);x.quadraticCurveTo(-2.1,-17.4,f,-20.6);ink('#E8743A',1.1);x.fillStyle='#FFE27A';x.fill();x=y}
/* a blue tin bucket, X,Y the middle of its bottom */
function bucket(X,Y){const c=K('#3E8FE0');x.lineCap='round';x.beginPath();x.moveTo(X-7,Y-11);x.lineTo(X-5,Y);x.quadraticCurveTo(X,Y+3.4,X+5,Y);x.lineTo(X+7,Y-11);x.closePath();ink(c.k,1.6);wash(X-7,X+7,c);oval(X,Y-11,7,2.9,'#CFEFFB',c.k);x.strokeStyle='#FFFFFF';x.lineWidth=1.3;x.beginPath();x.moveTo(X-6.3,Y-6);x.quadraticCurveTo(X,Y-2.4,X+6.3,Y-6);x.stroke();x.beginPath();x.moveTo(X-7,Y-11);x.quadraticCurveTo(X-6,Y-3,X-8.4,Y-3.4);x.strokeStyle='#5E6A7C';x.lineWidth=1;x.stroke()}
/* his camera: a body, a lens as long as his nose for news, a flash */
function camTool(m){pt(cam.f,0,cam.z);const X=q0,Y=q1,c=abs(cos(yaw)),w=4.6+1.6*c;pt(cam.f+6.4,0,cam.z-.4);const lx=q0,ly=q1,near=fy>=0;pt(cam.f+1.5,0,cam.z);const mx=q0,my=q1;
  if(m!=='photo'&&m!=='sneak'){/* the strap */x.strokeStyle='#4A2C24';x.lineWidth=1.5;x.lineCap='round';x.beginPath();for(const e of[-1,1]){on(1.04,e*52,-.6);x.moveTo(q0,q1);x.lineTo(X+e*sx*4*-1,Y-3)}x.stroke()}
  const lens=()=>{x.lineCap='butt';line(mx,my,lx,ly,7.4,'#4A4656','#17141E');x.lineCap='butt';line(mx+(lx-mx)*.55,my+(ly-my)*.55,mx+(lx-mx)*.72,my+(ly-my)*.72,7.4,'#E8503C');if(near){const a=3.9,b=3.9*(.55+.45*c);oval(lx,ly,a,b,'#2A2634','#17141E');oval(lx,ly,a*.7,b*.7,'#58B8E8');oval(lx-1,ly-1.1,1.1,.9,'#FFFFFF')}};
  if(!near)lens();x.beginPath();x.roundRect(X-w,Y-4,w*2,8,1.8);ink('#17141E',1.7);x.fillStyle='#3A3644';x.fill();x.fillStyle='#C9CFDA';x.fillRect(X-w+.4,Y-3.6,w*2-.8,2);x.beginPath();x.roundRect(X-2.6,Y-7.4,5.2,3.8,1);ink('#17141E',1.4);const hot=m==='photo'&&(T*.9)%1<.12;x.fillStyle=hot?'#FFFFFF':'#F4F0D8';x.fill();oval(X+w-1.8,Y-4.2,1.1,.8,'#E8503C','#17141E');if(near)lens();
  if(hot){x.fillStyle='rgba(255,255,240,.9)';x.beginPath();for(let i=0;i<16;i++){const a=i*PI/8,r=i%2?3.4:11;x.lineTo(X+cos(a)*r,Y-5.6+sin(a)*r)}x.closePath();x.fill()}}
/* what sits in the working hand: drawn with the right arm */
function handTool(tool){pt(now[AR],now[AR+1],now[AR+2]);const X=q0,Y=q1,s=fx>=0?1:-1;if(MORE.tools[tool]){MORE.tools[tool](B,X,Y,s);return}
  if(tool==='cloth'||tool==='sponge')rag(X,Y+1.4,tool==='sponge'?GOODS.stick:GOODS.cloth);
  else if(tool==='brush'){x.beginPath();x.roundRect(X-6,Y-1,12,3.6,1.6);ink('#6A3A22',1.5);x.fillStyle='#E9702F';x.fill();x.beginPath();x.rect(X-5.4,Y+2.4,10.8,2.4);x.fillStyle='#FFF6DC';x.fill();ink('#8A6A4A',.8)}
  else if(tool==='duster'){pt(now[AR]+3,now[AR+1],now[AR+2]+3);const a=q0,b=q1;pt(now[AR]+7.5,now[AR+1]+sin(T*18)*1.6,now[AR+2]+10);line(X,Y,a,b,1.7,'#8A5A3A','#4A2A1A');const w=sin(T*18)*1.4;for(let i=0;i<4;i++)oval(a+(q0-a)*(.25+i*.27)+(i%2?1:-1)*1.1+w*i*.2,b+(q1-b)*(.25+i*.27),3.9-i*.35,3.3-i*.3,i%2?'#FF9AC0':'#F2668B','#8C2F5A')}
  else if(tool==='can'){const c=GOODS.can;x.save();x.translate(X,Y+4);x.rotate(s*.38);x.beginPath();x.roundRect(-5,-3.6,10,8.4,2);ink(c.k,1.6);wash(-5,5,c);line(s*4.6,1.6,s*11,-4,1.8,c.c,c.k);oval(s*11.6,-4.6,2.2,1.6,c.l,c.k,s*.7);x.beginPath();x.arc(-s*1,-3.6,3.9,PI,TAU);x.strokeStyle=c.k;x.lineWidth=2.4;x.stroke();x.strokeStyle=c.c;x.lineWidth=1.2;x.stroke();x.restore();
    x.fillStyle='#5CCBF5';for(let i=0;i<5;i++){const u=(T*2.2+i*.2)%1;x.beginPath();x.ellipse(X+s*(12.6+u*5),Y+3+u*u*17,1,1.7,0,0,TAU);x.fill()}}
  else if(tool==='cup'){x.beginPath();x.roundRect(X-2.8,Y-4.6,5.6,5.8,1.3);ink('#7A2430',1.4);x.fillStyle='#E8503C';x.fill();x.beginPath();x.arc(X+s*3.2,Y-1.8,1.7,0,TAU);x.strokeStyle='#7A2430';x.lineWidth=1.1;x.stroke();oval(X,Y-4.6,2.6,.9,'#5A3220')}
  else if(tool==='fork')line(X,Y,X-s*1.6,Y-5,1.1,'#EEF2F7','#6B7688');
  else if(tool==='bottle')bottle(X,Y-2,s*1.1)}

/* ================= the head =================
   a ball; a place on it is [azimuth, height]. In units of its own: radius 5.6, chin at 6.9. hy: how far it is turned on the screen */
let hy=0,hc=1,hs_=0;const R=5.6;
const hx=(az,r)=>{let v=az*D+hy;while(v>PI)v-=TAU;while(v<-PI)v+=TAU;return r*sin(clamp(v,-PI/2,PI/2))};
const facing=az=>cos(az*D+hy);
/* what hangs from the head: seen from the front of the head f forward, l to its left (screen right when she looks at us), y down */
const hang=(i,f,l,y,w)=>{P2[2*i]=l*hc+f*hs_;P2[2*i+1]=y+(f*hc-l*hs_)*.30;W[i]=w};
const curl=(col,a,b,lw=1)=>{x.strokeStyle=al(col.l,.9);x.lineWidth=lw;x.lineCap='round';x.beginPath();x.moveTo(P4[0]*.5+P4[2]*.5+a,P4[1]*.4+P4[3]*.6);x.quadraticCurveTo(P4[4]+a,P4[5],P4[4]*.4+P4[6]*.6+b,P4[5]*.4+P4[7]*.6);x.stroke()};
/* swing of loose hair: with the step, and a little always */
let sway=0,hop=0;
function tail(){/* Karina: high, always thrown to the side on which it can be seen; it swings over when she turns */
  let e=clamp((hs_-.02)/.42,0,1);e=1-2*e*e*(3-2*e);const V=sway,up=hc>0?.35+.65*Math.min(1,abs(e)*1.25):1;/* straight behind the head it is held up: no beard */
  hang(0,-4.2,1.6*e,-4.9,1.5);hang(1,-8.6,4.2*e+V*.5,-6.6+hop*.4,2.7);hang(2,-11,6.2*e+V*1.3,-1+hop,3.5);hang(3,-10.6,6.4*e+V*2.3,5*up+hop*1.4,2.7);hang(4,-9,5*e+V*3,10.4*up+hop*1.2,.5);lock(5,o.hair);x.fillStyle=grad(x,[P4[4]-4,0],[P4[4]+5,0],[0,o.hair.l],[.4,o.hair.c],[1,o.hair.d]);x.fill();curl(o.hair,-1,-.8,1.1);
  const a=P4[0]*.7+P4[2]*.3,b=P4[1]*.7+P4[3]*.3;oval(a,b,1.15,1.6,'#FFD34E','#8A5A10',.3)}
function bunch(s){hang(0,-.6,s*5.2,-3.8,1.5);hang(1,-1.4,s*8.2,-5+hop*.3,2.6);hang(2,-1.6,s*(10.2+hop*.3),-1.4+hop*.8,3);hang(3,-1.2,s*(10.4+hop*.5),3.4+hop*1.3,.6);lock(4,o.hair);x.fillStyle=o.hair.c;x.fill();curl(o.hair,-.8,-.6,.9);hang(0,-.6,s*6.1,-4.1,1);oval(P2[0],P2[1],1.5,1.7,o.tie.c,o.tie.k)}
/* Lina: the long hair down her back */
function mane(){const w=sway*.9,c=o.hair,back=hc<0,e=back?1:.96;P2.set([-6.6*e,-5.4,-6.9*e+w*.3,3.4,-6.6*e+w*.8,9,-5+w*1.2,14.6,-1.6+w*1.4,13.4,.8+w*1.4,15.6,4+w*1.2,13.8,6.4*e+w*.8,9.4,6.9*e+w*.3,3.4,6.6*e,-5.4,0,-10.6]);const d=-hs_*(back?2.4:3.2);for(let i=0;i<11;i++)P2[2*i]+=d;blob(11);x.strokeStyle=c.k;x.lineWidth=1.35;x.stroke();x.fillStyle=grad(x,[-7+d,0],[7+d,0],[0,c.l],[.4,c.c],[1,c.d]);x.fill();
  x.strokeStyle=c.d;x.lineWidth=.9;x.lineCap='round';x.beginPath();for(let i=-1;i<2;i++){x.moveTo(d+i*2.6,back?-1:5);x.quadraticCurveTo(d+i*3.2+w*.6,7,d+i*2.4+w,12)}x.stroke();if(back){x.strokeStyle=al(c.l,.9);x.lineWidth=1.3;x.beginPath();x.moveTo(d-4,0);x.quadraticCurveTo(d-4.8+w*.4,5,d-3.8+w,10);x.stroke()}}
const TUFT=[[-7.6,-4.4],[-5.8,-8.4],[-1.9,-10.2],[2.8,-10.4],[6.6,-8.2],[8.2,-4]];
function head(face,m){const H=o.hair,S=o.skin,kid=o.kid,front=hc>-.25,style=o.style;x.lineJoin='round';
  /* behind the ball */
  if(o.mane)o.mane(B,-1,face,m);if(style==='tail'&&hc>=0)tail();if(style==='tails'){if(-hs_<-.12)bunch(1);if(hs_<-.12)bunch(-1)}
  /* ears */
  const ear=s=>{const c=facing(s*92);if(c<-.35||style==='long'||o.ears===0)return;const X=hx(s*92,5.7)+(hc>0?s*.35:0);oval(X,1.4,1.15,1.7,S.c,S.k);x.fillStyle=S.d;x.beginPath();x.ellipse(X,1.5,.5,.9,0,0,TAU);x.fill()};
  if(hc<.1){ear(1);ear(-1)}
  /* the hair as a ball, wider behind */
  const wide=style==='short'?.1:style==='long'?.62:.45,cX=-hs_*.95;
  const rx=R+wide+abs(hs_)*.35,low=hc>.1?(style==='long'?6:4.4-abs(hs_)*.6):5.6;
  if(style==='spiky'){/* one shape with tufts all round the top */x.beginPath();x.moveTo(cX-rx,.4);const n=TUFT.length;for(let i=0;i<n;i++){const t=TUFT[i],e=i<n-1?TUFT[i+1]:t;x.quadraticCurveTo(cX+t[0]*.86,t[1]*.8,cX+t[0],t[1]);if(i<n-1)x.quadraticCurveTo(cX+t[0]*.8+e[0]*.1,t[1]*.86+e[1]*.02,cX+(t[0]+e[0])*.44,(t[1]+e[1])*.36-1.2)}x.lineTo(cX+rx,.4);x.ellipse(cX,-.6,rx,low+.6,0,0,PI)}
  else{x.beginPath();x.ellipse(cX,-1.2,rx,6.4+wide*.6,0,PI,TAU);x.ellipse(cX,-1.2,rx,low+1.2,0,0,PI)}
  x.closePath();x.strokeStyle=H.k;x.lineWidth=1.35;x.stroke();x.fillStyle=grad(x,[cX-R,-6],[cX+R,3],[0,H.l],[.45,H.c],[1,H.d]);x.fill();
  if(style==='short'){/* a quiff */if(hc>.1){const a=hx(12,4.4)*.8;x.beginPath();x.ellipse(a,-6.5+(1-hc)*.5,2.6+hc,1.8,-.18,0,TAU);x.stroke();x.fillStyle=H.c;x.fill()}x.beginPath();x.ellipse(cX,-3.6,5.2,3,0,0,TAU);x.fill()}
  if(front){/* the face: hairline above, jaw below; turned away it closes by itself */
    const L=o.line,n=L.length,jaw=[[84,2.6,5.6],[58,5.5,5.35],[22,7,4.6],[-22,7,4.6],[-58,5.5,5.35],[-84,2.6,5.6]],rd=kid?.35:0;
    /* the nose from the side */
    if(abs(hs_)>.7){const X=hx(4,7.15);oval(X,2.5,.8,.8,S.c,S.k)}
    if(hc>=.1){ear(1);ear(-1)}
    const go=(first)=>{for(let i=0;i<n;i++){const X=hx(L[i][0],R),Y=L[i][1];if(!i){first?x.moveTo(X,Y):x.lineTo(X,Y);continue}if(o.spiky){x.lineTo(X,Y);continue}if(i<n-1){const X2=hx(L[i+1][0],R),Y2=L[i+1][1];x.quadraticCurveTo(X,Y,(X+X2)/2,(Y+Y2)/2)}else x.lineTo(X,Y)}};
    const chin=move=>{for(let i=0;i<6;i++){const X=hx(jaw[i][0],jaw[i][2]+rd),Y=jaw[i][1];if(!i){move?x.moveTo(hx(L[n-1][0],R),L[n-1][1]):0;x.lineTo(X,Y);continue}const j=Math.min(5,i+1);x.quadraticCurveTo(X,Y,(X+hx(jaw[j][0],jaw[j][2]+rd))/2,(Y+jaw[j][1])/2)}x.lineTo(hx(L[0][0],R),L[0][1])};
    x.beginPath();chin(true);x.strokeStyle=S.k;x.lineWidth=1.3;x.stroke();
    x.beginPath();go(true);chin(false);x.closePath();x.fillStyle=grad(x,[-4,-5],[5,7],[0,S.l],[.55,S.c],[1,S.d]);x.fill();
    /* the shade of the hair on the forehead, then its edge */
    x.beginPath();let on1=false;for(let i=0;i<n;i++){if(facing(L[i][0])<.12){if(on1)break;continue}const X=hx(L[i][0],R),Y=L[i][1];if(!on1){x.moveTo(X,Y);on1=true}else if(o.spiky||i===n-1||facing(L[i+1][0])<.12)x.lineTo(X,Y);else{const X2=hx(L[i+1][0],R),Y2=L[i+1][1];x.quadraticCurveTo(X,Y,(X+X2)/2,(Y+Y2)/2)}}x.lineJoin='round';x.lineCap='butt';x.save();x.translate(0,.75);x.strokeStyle=al(S.d,.75);x.lineWidth=1.1;x.stroke();x.restore();x.strokeStyle=H.k;x.lineWidth=.8;x.stroke();
    if(o.mane)o.mane(B,0,face,m);features(face,m)}
  if(front&&o.nose)oval(hx(4,6.3),2.7,1.75,1.6,S.c,S.k,0,.9);
  if(front&&o.moustache){const X=hx(4,5.9)+hs_*.7,w=.5+.5*Math.max(0,hc);x.beginPath();x.moveTo(X,3.3);for(const s of[1,-1]){const e=s*w;if(s<0)x.lineTo(X,4.5);const pts=[[2.4,2.7,4.4,4.4],[5.6,5.2,6.6,3.3],[6.8,6.4,4,6.3],[1.6,6.2,0,4.5]],run=s>0?pts:[[1.6,6.2,4,6.3],[6.8,6.4,6.6,3.3],[5.6,5.2,4.4,4.4],[2.4,2.7,0,3.3]];for(const p of run)x.quadraticCurveTo(X+p[0]*e,p[1],X+p[2]*e,p[3])}x.closePath();x.strokeStyle=H.k;x.lineWidth=1.1;x.stroke();x.fillStyle=H.c;x.fill();x.strokeStyle=H.l;x.lineWidth=.6;x.beginPath();for(const s of[-1,1]){x.moveTo(X+s*w,4);x.quadraticCurveTo(X+3*s*w,4,X+4.4*s*w,5.4)}x.stroke()}
  /* light on the crown, strands */
  x.lineCap='round';x.strokeStyle=al(H.l,.95);x.lineWidth=1.35;x.beginPath();x.arc(cX-.2,-1.2,4.9,PI*1.12,PI*1.47);x.stroke();if(hc<.2){x.strokeStyle=H.d;x.lineWidth=.8;x.beginPath();x.moveTo(cX,-5);x.quadraticCurveTo(cX-2.4,-1,cX-1.8,3);x.moveTo(cX+1.6,-5);x.quadraticCurveTo(cX+3.4,-1,cX+2.8,2.6);x.stroke()}
  if(o.cap)hat(o.cap,cX);
  if(o.nanny){const b=band();/* the band from ear to ear */x.beginPath();let on_=false;for(let i=0;i<=12;i++){const a=(i/12*2-1)*1.72,l=6.35*sin(a),u=6.75*cos(a),f=1.5*cos(a);const vis=f*hc-l*hs_+u*.7>-1.2,X=l*hc+f*hs_+cX*.75,Y=-.55-u+(f*hc-l*hs_)*.2;if(!vis){on_=false;continue}on_?x.lineTo(X,Y):x.moveTo(X,Y);on_=true}
    x.lineCap='butt';x.strokeStyle=b.k;x.lineWidth=2.7;x.stroke();x.strokeStyle=b.c;x.lineWidth=1.75;x.stroke();x.save();x.translate(-.1,-.4);x.strokeStyle=b.l;x.lineWidth=.45;x.stroke();x.restore();
    if(b.dot||b.star)for(let i=b.star?1:0;i<(b.star?2:5);i++){const a=b.star?.62:(i/4*2-1)*1.3,f=1.5*cos(a),l=6.35*sin(a),u=6.75*cos(a);if(f*hc-l*hs_+u*.7<=-.6)continue;const X=l*hc+f*hs_+cX*.75,Y=-.55-u+(f*hc-l*hs_)*.2;if(b.star)star(X,Y,2.5,'#FFF3A0',b.k);else{x.beginPath();x.arc(X,Y,b.dot===1?.95:.5,0,TAU);x.fillStyle=b.dot===1?'#FFFFFF':b.dot;x.fill();if(b.dot===1){x.strokeStyle=b.k;x.lineWidth=.35;x.stroke()}}}}
  /* in front of the ball */
  if(style==='tail'&&hc<0)tail();if(style==='tails'){if(-hs_>=-.12)bunch(1);if(hs_>=-.12)bunch(-1)}
  if(style==='long'&&front&&hc>-.1)for(const s of[-1,1]){if(facing(s*74)<-.1)continue;const X=hx(s*80,5.9);P2.set([X-s*1.1,-4.4,X+s*.5,1,X+s*1+sway*.4,6.2,X-s*.6+sway*.8,12]);W[0]=.3;W[1]=1.25;W[2]=1.7;W[3]=.4;lock(4,H);x.fillStyle=s<0?H.l:H.c;x.fill()}
  if(o.mane)o.mane(B,1,face,m)}
let who_='';
/* five points round X,Y */
const star=(X,Y,r,c,e)=>{x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.46:r;x.lineTo(X+cos(a)*q,Y+sin(a)*q)}x.closePath();if(e){x.strokeStyle=e;x.lineWidth=.9;x.lineJoin='round';x.stroke()}x.fillStyle=c;x.fill()};
/* a cap: the crown over the ball, a brim to the front */
function hat(c,cX){const p=c.puff,L=c.brim,lay=()=>{x.beginPath();x.moveTo(cX-6.1,-3.4);x.bezierCurveTo(cX-7.2*(.8+p*.25),-7-p*2.6,cX-3.4,-8.4-p*2.2,cX+hs_*.6,-8.4-p*2);x.bezierCurveTo(cX+3.4,-8.4-p*2.2,cX+7.2*(.8+p*.25),-7-p*2.6,cX+6.1,-3.4);x.quadraticCurveTo(cX,-5+hc*1.6,cX-6.1,-3.4);x.closePath()};
  const brim=()=>{x.beginPath();x.ellipse(hs_*(4.4+L*2.6),-4.6+hc*.9,3.4+1.5*abs(hc)+L*.6*abs(hs_),1.05+.55*L*abs(hc)*.9,hs_*.12,0,TAU);x.strokeStyle=c.k;x.lineWidth=1.3;x.stroke();x.fillStyle=c.d;x.fill()};
  if(hc<=.1)brim();lay();x.strokeStyle=c.k;x.lineWidth=1.35;x.stroke();x.fillStyle=grad(x,[cX-5,-10],[cX+5,-2],[0,c.l],[.45,c.c],[1,c.d]);x.fill();x.strokeStyle=al(c.k,.45);x.lineWidth=.7;x.beginPath();x.moveTo(cX+hs_*.6,-8.2-p*2);x.quadraticCurveTo(cX-3,-7-p,cX-3.8,-4);x.moveTo(cX+hs_*.6,-8.2-p*2);x.quadraticCurveTo(cX+3,-7-p,cX+3.8,-4);x.stroke();oval(cX+hs_*.6,-8.5-p*2,1.2,.8,c.l,c.k,0,.9);
  if(c.badge&&hc>.1){const X=hx(0,5.6);oval(X,-6.9,2.3*hc,1.9,'#FFFFFF',c.k,0,.8);oval(X,-6.9,1*hc,.9,'#F2B632')}
  if(hc>.1)brim()}
/* what the nanny wears: hairbands (DESIGN 8) and aprons. l light along the band (p edge, hi light, mid of the bow in the portrait), dot 1 or a colour, star; hem, second hem, sign on the pocket */
const BAND={yellow:{c:'#FFD02E',k:'#9A6410',l:'rgba(255,250,205,.8)',p:'#94600E',hi:'#FFF6B8',mid:'#FFE36A'},sky:{c:'#62BDF0',k:'#1D5C90',l:'rgba(255,255,255,.8)'},dots:{c:'#EE4F5E',k:'#7E1730',l:'rgba(255,200,205,.7)',dot:'#FFFFFF'},leaf:{c:'#22A56C',k:'#0B4F32',l:'rgba(190,255,220,.85)'},pearl:{c:'#E9D9EE',k:'#75648A',l:'rgba(255,255,255,.9)',dot:1},gold:{c:'#F0AE28',k:'#7A4A06',l:'rgba(255,248,190,.95)',star:1}};
const APRON={white:{hem:'#F79BB4',sign:'heart'},mimosa:{hem:'#F5C22E',hem2:'#7DB83A',sign:'mimosa'},stars:{hem:'#33458C',sign:'star'},knit:{hem:'#D8403F',hem2:'#2F9E62',sign:'cross'},garnet:{hem:'#A32440',hem2:'#E9A23A',sign:'pome'}};
const band=()=>BAND[SN.people.outfit.band]||BAND.yellow,apronOf=()=>APRON[SN.people.outfit.apron]||APRON.white;
const sign=(n,X,Y,r)=>{if(n==='heart'){x.fillStyle='#F2668B';x.beginPath();x.moveTo(X,Y+2*k);x.bezierCurveTo(X-r*3,Y-.4*k,X-r*1.4,Y-2.4*k,X,Y-.7*k);x.bezierCurveTo(X+r*1.4,Y-2.4*k,X+r*3,Y-.4*k,X,Y+2*k);x.fill()}
  else if(n==='star')star(X,Y,2.2*r,'#F5B81E');
  else if(n==='mimosa'){x.strokeStyle='#5E9E3A';x.lineWidth=.8*r;x.beginPath();x.moveTo(X-1.6*r,Y+2.2*r);x.quadraticCurveTo(X,Y+.8*r,X+1.4*r,Y-1.6*r);x.stroke();x.fillStyle='#FFC91E';x.beginPath();for(const[a,b]of[[1.5,-1.9],[-.6,-.6],[1.9,.4],[-1.8,1.1]]){x.moveTo(X+a*r+1.05*r,Y+b*r);x.arc(X+a*r,Y+b*r,1.05*r,0,TAU)}x.fill()}
  else if(n==='cross'){x.strokeStyle='#D8403F';x.lineWidth=.9*r;x.beginPath();x.moveTo(X-1.6*r,Y);x.lineTo(X+1.6*r,Y);x.moveTo(X,Y-1.8*r);x.lineTo(X,Y+1.8*r);x.moveTo(X-1.1*r,Y-1.2*r);x.lineTo(X+1.1*r,Y+1.2*r);x.moveTo(X+1.1*r,Y-1.2*r);x.lineTo(X-1.1*r,Y+1.2*r);x.stroke()}
  else{x.fillStyle='#B82A48';x.beginPath();x.arc(X,Y+.3*r,1.75*r,0,TAU);x.moveTo(X-.9*r,Y-2.6*r);x.lineTo(X,Y-1.6*r);x.lineTo(X+.9*r,Y-2.6*r);x.lineTo(X+.6*r,Y-1*r);x.lineTo(X-.6*r,Y-1*r);x.closePath();x.fill();x.fillStyle='#FFD98A';x.beginPath();x.arc(X+.3*r,Y+.4*r,.6*r,0,TAU);x.fill()}};
function features(face,m){const S=o.skin,look=now[PITCH]*.55,shut=face==='asleep'||blink(),glad=face==='beaming'||m==='cheer'||m==='jump'&&face==='smile';
  const sad=face==='sad'||face==='sorry',howl=face==='howl',wor=face==='worried',che=face==='cheeky',eyeY=1.15+look,open=m==='talk'?sin(T*13)>-.2:m==='sing';
  /* cheeks */
  x.fillStyle='rgba(242,104,96,.34)';for(const s of[-1,1]){const c=facing(s*42);if(c<.15)continue;x.beginPath();x.ellipse(hx(s*42,5),3.5+look*.8,1.35*c+.25,.95,0,0,TAU);x.fill()}
  if(o.freckles){x.fillStyle='rgba(190,96,48,.75)';for(const a of[-34,-24,24,34]){if(facing(a)<.2)continue;x.beginPath();x.arc(hx(a,5.1),3+look+abs(a)%3*.25,.32,0,TAU);x.fill()}}
  for(const s of[-1,1]){const az=s*24,c=facing(az);if(c<.2)continue;const X=hx(az,5.15),w=Math.pow(c,.55);
    if(howl){x.strokeStyle=INK;x.lineWidth=.95;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(X+s*1.5*w,eyeY-1.3);x.lineTo(X-s*1.1*w,eyeY);x.lineTo(X+s*1.5*w,eyeY+1);x.stroke()}
    else if(shut||glad){x.strokeStyle=INK;x.lineWidth=.85;x.lineCap='round';x.beginPath();x.moveTo(X-1.25*w,eyeY+(glad&&!shut?.6:.1));x.quadraticCurveTo(X,eyeY+(glad&&!shut?-1.3:1.2),X+1.25*w,eyeY+(glad&&!shut?.6:.1));x.stroke()}
    else if(fine){const g=wor?1.1:1,l=che?.35:0;x.beginPath();x.ellipse(X,eyeY,1.55*w,1.8*g,0,0,TAU);x.fillStyle='#FFFFFF';x.fill();const ix=X+hs_*.35+(che?.4:0),iy=eyeY+.15+look*.2;x.save();x.clip();x.fillStyle=o.iris;x.beginPath();x.ellipse(ix,iy,1.08*w,1.22,0,0,TAU);x.fill();x.fillStyle='#22161C';x.beginPath();x.ellipse(ix,iy,.6*w,.72,0,0,TAU);x.fill();x.fillStyle='rgba(60,30,40,.18)';x.fillRect(X-2,eyeY-2.1,4,.9+l*3);x.restore();x.fillStyle='#FFFFFF';x.beginPath();x.arc(ix-.42*w,iy-.6,.42,0,TAU);x.fill();
      x.strokeStyle=INK;x.lineCap='round';x.lineWidth=.5;x.beginPath();x.moveTo(X-1.5*w,eyeY-(s>0?1.05:.45)+l);x.quadraticCurveTo(X,eyeY-2.75*g+l*2.2,X+1.5*w,eyeY-(s>0?.45:1.05)+l);x.stroke();if(o.fem){x.lineWidth=.5;x.beginPath();x.moveTo(X+s*1.5*w,eyeY-.7);x.lineTo(X+s*2.15*w,eyeY-1.35);x.moveTo(X+s*1.15*w,eyeY-1.3);x.lineTo(X+s*1.65*w,eyeY-2);x.stroke()}}
    else{x.fillStyle='#2A1B22';x.beginPath();x.ellipse(X,eyeY,.98*w,wor?1.6:1.5,0,0,TAU);x.fill();x.fillStyle='#FFFFFF';x.beginPath();x.arc(X-.3*w,eyeY-.6,.36,0,TAU);x.fill();if(o.fem){x.strokeStyle='#2A1B22';x.lineWidth=.55;x.lineCap='round';x.beginPath();x.moveTo(X-s*.6*w,eyeY-1.45);x.quadraticCurveTo(X+s*.6*w,eyeY-1.75,X+s*1.75*w,eyeY-1.1);x.stroke()}}
    /* brows */
    const bx=hx(s*27,5.2),in_=(sad||wor||howl)?-1:0,by=eyeY-(fine?3.6:3)-(wor?.35:0)-(glad?.35:0)-(che&&s>0?.9:0),t=(in_*.85+(fine&&!che&&!in_?-.35:0)+(che&&s<0?.6:0))*s;x.strokeStyle=o.brow||fine&&!o.fem?o.hair.k:SN.iso.mix(o.hair.c,o.hair.k,.45);x.lineWidth=o.brow?.95:.62;x.lineCap='round';x.beginPath();x.moveTo(bx-1.5*w,by+.28-t*-.5);x.quadraticCurveTo(bx,by-.5,bx+1.5*w,by+.28+t*-.5);x.stroke()}
  /* nose: only its shade */
  if(abs(hs_)<=.75){const X=hx(4,5.7)+.1;x.strokeStyle=al(S.k,.55);x.lineWidth=.6;x.lineCap='round';x.beginPath();x.moveTo(X-.55,2.95+look);x.quadraticCurveTo(X+.1,3.5+look,X+.65,2.9+look);x.stroke()}
  /* mouth */
  const X=hx(0,5.05),w=1.75*Math.max(.42,hc),y=4.75+look*.7;x.lineCap='round';
  if(howl){const h=1.9+sin(T*14)*.35;x.beginPath();x.ellipse(X,y+.5,2.3*Math.max(.5,hc),h,0,0,TAU);x.fillStyle='#8E2F38';x.fill();x.strokeStyle=al(S.k,.9);x.lineWidth=.5;x.stroke();oval(X,y+h-.1,1.4*Math.max(.5,hc),.7,'#F2838A');
    x.fillStyle='#62C8F6';for(let i=0;i<6;i++){const u=(T*1.6+i/6)%1,s=i%2?1:-1;x.globalAlpha=1-u*u;x.beginPath();x.ellipse(hx(s*40,5.6)+s*u*7,eyeY+1-sin(u*PI)*4.4+u*6,.85,1.25,s*-.7,0,TAU);x.fill()}x.globalAlpha=1}
  else if(open||glad||m==='wave'||m==='cheer'||m==='jump'){const lay=()=>{x.beginPath();x.moveTo(X-w*1.05,y-.75);x.quadraticCurveTo(X,y-.3,X+w*1.05,y-.75);x.quadraticCurveTo(X+w*.75,y+1.35,X,y+1.35);x.quadraticCurveTo(X-w*.75,y+1.35,X-w*1.05,y-.75)};lay();x.fillStyle='#8E2F38';x.fill();if(fine){x.save();x.clip();x.fillStyle='#FFFFFF';x.fillRect(X-w,y-.9,w*2,.95);x.fillStyle='#F2838A';x.beginPath();x.ellipse(X,y+1.4,w*.65,.62,0,0,TAU);x.fill();x.restore();lay()}x.strokeStyle=al(S.k,.9);x.lineWidth=.45;x.stroke()}
  else{x.strokeStyle=o.fem?o.lip:al(S.k,.95);x.lineWidth=o.fem&&!o.kid?1:.8;x.beginPath();
    if(sad){x.moveTo(X-w*.75,y+.7);x.quadraticCurveTo(X,y-.7,X+w*.75,y+.7)}else if(wor&&!fine){x.moveTo(X-w*.8,y+.1);x.quadraticCurveTo(X+w*.1,y+1.1,X+w*.9,y-.45)}else if(wor){x.moveTo(X-w*.8,y+.5);x.quadraticCurveTo(X-w*.3,y-.5,X+w*.1,y+.2);x.quadraticCurveTo(X+w*.5,y+.7,X+w*.85,y)}
    else if(che){x.moveTo(X-w*.8,y+.35);x.quadraticCurveTo(X+w*.3,y+1.3,X+w*1.1,y-.7)}else if(face==='asleep'){x.moveTo(X-w*.4,y+.2);x.quadraticCurveTo(X,y+.6,X+w*.4,y+.2)}else{x.moveTo(X-w,y-.3);x.quadraticCurveTo(X,y+1.5,X+w,y-.3)}x.stroke()}
  if(wor&&hs_>-.8){x.fillStyle='#7FD3F7';const a=hx(-58,5.9),b=-2.2;x.beginPath();x.moveTo(a,b-1.9);x.quadraticCurveTo(a+1.3,b+.4,a,b+.9);x.quadraticCurveTo(a-1.3,b+.4,a,b-1.9);x.fill()}}
const blink=()=>{const u=(T*.31+who_.length*.13)%1;return u<.035||u>.5&&u<.527};

/* ================= the parts, from back to front ================= */
const KN=new Float64Array(6),EL=new Float64Array(6),HP=new Float64Array(6),SH=new Float64Array(6);
const three=(A,i,B,j,C,l)=>{pt(A[i],A[i+1],A[i+2]);a0=q0;a1=q1;pt(B[j],B[j+1],B[j+2]);b0=q0;b1=q1;pt(C[l],C[l+1],C[l+2]);c0=q0;c1=q1};
const part=u=>{/* the limb only down to u of its length (0..2) */if(u<1){c0=a0+(b0-a0)*u;c1=a1+(b1-a1)*u;b0=(a0+c0)/2;b1=(a1+c1)/2}else{c0=b0+(c0-b0)*(u-1);c1=b1+(c1-b1)*(u-1)}};
function shoe(s){const i=s?FR:FL,f=now[i],l=now[i+1],z=now[i+2],p=now[s?PR:PL],c=cos(p),n=sin(p),out=(s?1:-1)*(o.fem&&!o.kid?.10:.2),r=o.kid?2.6:o.fem?2.1:2.4,L=o.foot||(o.kid?4.9:o.fem?4.5:5.2),q=o.shoe;
  pt(f-1.9*c,l,z-1.9+1.9*n*-1);const X=q0,Y=q1;pt(f+L*c,l+L*out,z-2.1+L*n);const X2=q0,Y2=q1,R1=r*k,R2=r*.94*k;
  cap(X,Y+.75,X2,Y2+.75,R1,R2,o.sole,q.k);cap(X,Y-.15,X2,Y2-.1,R1*.95,R2*.9,q.c);
  x.fillStyle=al(q.l,.8);x.beginPath();x.ellipse(X2-(X2-X)*.25-.5,Y2-(Y2-Y)*.25-R2*.42,R2*.55,R2*.3,0,0,TAU);x.fill();if(o.lace){x.strokeStyle=o.lace;x.lineWidth=.8;x.beginPath();const a=X+(X2-X)*.45,b=Y+(Y2-Y)*.45;x.moveTo(a-.9,b-R1*.7);x.lineTo(a+.9,b+R1*.1);x.stroke()}}
function leg(s){const i=s*3,j=s?FR:FL,w=o.lw,away=fy<-.12;if(away)shoe(s);
  three(HP,i,KN,i,now,j);if(o.shorts||o.skirt){limb(w[0]*.92,w[1],w[2],o.skin);/* sock */const X=c0+(b0-c0)*.3,Y=c1+(b1-c1)*.3;if(o.kid||o.sock)cap(X,Y,c0,c1,w[2]*1.12*k,w[2]*1.08*k,o.sock||'#FFFFFF');
      if(o.shorts){three(HP,i,KN,i,now,j);part(o.shorts);j0=a0;j1=a1;limb(w[0]*1.08,w[0]*1.12*(o.kid?1:.86),w[0]*(o.kid?1.12:.8),o.low,1,1)}else if(sitting){three(HP,i,KN,i,now,j);part(1.12);limb(w[0]*1.25,w[1]*1.35,w[1]*1.3,o.low,1)}}
  else{mid(-.1);const n=(abs(sx)*8+abs(fx)*12)*k;rl=q0-n;rh=q0+n;j0=a0;j1=a1;limb(w[0],w[1],w[2],o.low,0,1);rl=rh=0;if(o.nanny){/* turned-up jeans */const X=c0+(b0-c0)*.16,Y=c1+(b1-c1)*.16;x.lineCap='butt';x.beginPath();x.moveTo(X,Y);x.lineTo(c0+(c0-b0)*.02,c1+(c1-b1)*.02);x.strokeStyle=o.low.k;x.lineWidth=w[2]*2.35*k+1.5;x.stroke();x.strokeStyle='#B9D0F6';x.lineWidth=w[2]*2.35*k;x.stroke()}
    if(fine){x.strokeStyle=o.low.d;x.lineWidth=.8;x.lineCap='round';x.beginPath();x.moveTo(b0-w[1]*.7*k,b1-1);x.quadraticCurveTo(b0,b1+.8,b0+w[1]*.6*k,b1-.4);x.stroke()}}
  if(o.legs)o.legs(B,s);if(!away)shoe(s)}
let sitting=false,tl=0,th=0;
const TOPB=TOP.slice(),HIPB=HIPS.slice();
function body(){const t=o.top,l=o.low,see=seen(0);trunk();if(o.trim)o.trim(B,-1);
  /* bent right down the trunk lies flat: a round seat joins it to the legs, and the hem ends there instead of standing out behind */
  const lean=sitting?0:clamp((abs(axf)/(Math.hypot(axf,axz)||1)-.28)/.35,0,1);TOPB[0]=TOP[0]+lean*.15;TOPB[1]=TOP[1]+lean*.10;for(let i=0;i<2;i++)HIPB[i]=HIPS[i]*(1-lean);
  if(lean>0){pt(now[PEL]+1.5,now[PEL+1],now[PEL+2]-.7);const r=(o.w[0][1]*.55+o.w[0][2]*.5)*k*(.66+.22*lean);x.beginPath();x.arc(q0,q1,r,0,TAU);ink(l.k);wash(q0-r,q0+r,l)}
  /* hips */
  if(o.skirt&&!sitting){const kf=((KN[0]+KN[3])/2-now[PEL])*.85,sp=abs(KN[0]-KN[3]);/* a skirt that swings with the knees */
    const z=o.skirt+(now[PEL+2]-o.hip),a=(o.kid?9:6.4)+sp*.10,b=(o.kid?8:5.4)+sp*.46,sw=sway*.7;edge(.24,.2);P2[0]=l0;P2[1]=l1;P2[18]=r0;P2[19]=r1;edge(-.02,.6);P2[2]=l0;P2[3]=l1;P2[16]=r0;P2[17]=r1;
    const hm=now[PEL]+kf,hs=now[PEL+1]*.5;for(let i=0;i<6;i++){const v=-PI/2+PI*i/5-yaw,r=i%2?1.06:.97;pt(hm+b*r*cos(v),hs-a*r*sin(v),z+(i%2?-.6:.3));P2[4+2*i]=q0+sw;P2[5+2*i]=q1}
    blob(10);ink(l.k);const w=(o.kid?9:6.6)*k;pt(hm,hs,z);wash(q0-w,q0+w,l);x.strokeStyle=al(l.d,.95);x.lineWidth=1;x.lineCap='round';x.beginPath();for(let i=1;i<5;i+=1){mid(.1);const a=q0+(P2[4+2*i]-q0)*.35,b=q1+(P2[5+2*i]-q1)*.35;x.moveTo(a,b);x.lineTo(q0+(P2[4+2*i]-q0)*.86,q1+(P2[5+2*i]-q1)*.86)}x.stroke()}
  else{blob(stack(HIPB,.1));if(!sitting){/* only the sides get an edge: the legs grow out of it */}mid(-.1);const n=(abs(sx)*8+abs(fx)*12)*k;wash(q0-n,q0+n,l)}
  /* the shirt */
  const n=stack(TOPB,.15);blob(n);ink(t.k);const w=(o.w[4][1]+.6)*k;mid(.7);const hx0=Math.max(abs(sx)*w,o.w[4][2]*k);wash(tl=q0-hx0,th=q0+hx0,t);
  if((o.kid&&o.skirt||o.belt)&&axz>9){/* belt */const c=o.belt||WHITE;x.beginPath();for(let i=0;i<=6;i++){on(o.fem?.32:.0,-90+i*30-yaw/D,.45);i?x.lineTo(q0,q1):x.moveTo(q0,q1)}x.lineCap='butt';x.strokeStyle=c.k;x.lineWidth=3.1*k;x.stroke();x.strokeStyle=c.c;x.lineWidth=2*k;x.stroke();if(see&&o.belt){on(o.fem?.32:.0,0,.7);x.beginPath();x.rect(q0-1.3*k,q1-1.2*k,2.6*k,2.4*k);x.fillStyle=o.fem?'#FFF2B8':'#F5D56A';x.fill();ink('#8A6420',.6)}}
  x.lineCap='round';
  /* folds */
  x.strokeStyle=al(t.d,.95);x.lineWidth=1;x.beginPath();on(.62,-52);x.moveTo(q0,q1);on(.5,-30);x.lineTo(q0,q1);on(.3,60);x.moveTo(q0,q1);on(.4,34);x.lineTo(q0,q1);x.stroke();
  if(o.shirt){if(see){x.strokeStyle=al(t.k,.65);x.lineWidth=.8;x.beginPath();on(.98,0,.2);x.moveTo(q0,q1);on(.5,0,.2);x.lineTo(q0,q1);on(.02,0,.2);x.lineTo(q0,q1);x.stroke();x.fillStyle='#FFFFFF';for(const u of[.72,.5,.28]){on(u,0,.3);x.beginPath();x.arc(q0,q1,.62,0,TAU);x.fill()}}if(seen(-38)){on(.74,-24,.3);const a=q0,b=q1;on(.74,-52,.3);const c=q0,d=q1;on(.58,-52,.3);const e=q0,f=q1;on(.58,-24,.3);x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.lineTo(e,f);x.lineTo(q0,q1);x.closePath();x.fillStyle=al(t.d,.8);x.fill()}}
  if(o.vest){/* open over the shirt, pockets everywhere */if(see){x.beginPath();on(1.02,-13,.2);x.moveTo(q0,q1);on(1.02,13,.2);x.lineTo(q0,q1);on(.5,9,.3);x.lineTo(q0,q1);on(-.06,16,.3);x.lineTo(q0,q1);on(-.06,-16,.3);x.lineTo(q0,q1);on(.5,-9,.3);x.lineTo(q0,q1);x.closePath();ink(t.k,1.1);x.fillStyle=o.arms.c;x.fill()}
    x.lineJoin='round';for(const[u,z]of[[.72,46],[.72,-46],[.26,48],[.26,-48]]){if(!seen(z))continue;x.beginPath();for(const[a,b]of[[.1,-15],[.1,15],[-.1,15],[-.1,-15]]){on(u+a,z+b,.5);x.lineTo(q0,q1)}x.closePath();ink(t.k,.9);x.fillStyle=t.l;x.fill();x.beginPath();on(u+.04,z-15,.5);x.moveTo(q0,q1);on(u+.04,z+15,.5);x.lineTo(q0,q1);ink(t.k,.8)}}
  if(o.print&&seen(0)){/* a star */on(.52,0,.4);const r=3.1*k,w=Math.max(.3,cos(yaw));x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,e=i%2?r*.46:r;x.lineTo(q0+cos(a)*e*w,q1+sin(a)*e)}x.closePath();x.fillStyle='#FFE36A';x.fill()}
  if(o.nanny)apron();if(o.trim)o.trim(B,0);
  /* neck and collar */
  const h=now[HD],hz=now[HD+2];pt(h-.4,now[HD+1],hz-o.hr*.6);const X=q0,Y=q1;mid(1.0);const nX=q0,nY=q1,nw=(o.kid?1.9:o.fem?1.75:2.35)*k;
  on(1.03,0,-1.6);const tX=q0,tY=q1;if(see||abs(yaw)<2.1){x.beginPath();x.ellipse(nX+(tX-nX)*.45,nY+(tY-nY)*.45-.2,(o.fem?3.1:2.8)*k,(o.open?3:2)*k,0,0,TAU);x.fillStyle=o.skin.d;x.fill()}
  x.lineCap='butt';x.beginPath();x.moveTo(nX,nY+.4);x.lineTo(X,Y);x.strokeStyle=o.skin.k;x.lineWidth=nw*2.1+1.6;x.stroke();x.strokeStyle=o.skin.d;x.lineWidth=nw*2.1;x.stroke();
  if(o.collar){const own=o.collar===1,c=own?t.l:o.collar,e=own?t.k:'#9A8CA2';for(const s of[-1,1]){if(!see&&!seen(s*70))continue;on(1.02,s*62,-1.4);const a=q0,b=q1;on(1.0,s*8,-.6);const c1_=q0,d=q1;on(.84,s*30,.4);x.beginPath();x.moveTo(a,b-1);x.lineTo(c1_,d);x.lineTo(q0,q1);x.closePath();x.strokeStyle=e;x.lineWidth=1.1;x.stroke();x.fillStyle=c;x.fill()}}
  else if(see){x.strokeStyle=t.d;x.lineWidth=1.1;x.beginPath();on(1.05,-62,-1.3);x.moveTo(q0,q1);on(.9,0,-.4);const a=q0,b=q1;on(1.05,62,-1.3);x.quadraticCurveTo(a,b+.6,q0,q1);x.stroke()}
  if(o.trim)o.trim(B,1)}
/* the white apron: bib, straps, skirt; a big bow behind */
function apron(){const W=WHITE,A=apronOf();const quad=(list,g)=>{x.beginPath();for(let i=0;i<list.length;i++){on(list[i][0],list[i][1],g);i?x.lineTo(q0,q1):x.moveTo(q0,q1)}};
  const front=cos(yaw)>-.35;
  x.lineJoin='round';
  /* straps */
  for(const s of[-1,1])if(seen(s*28)){quad([[1.02,s*38],[.74,s*30]],.3);x.lineCap='butt';x.strokeStyle=W.k;x.lineWidth=2.5*k;x.stroke();x.strokeStyle='#FFFFFF';x.lineWidth=1.5*k;x.stroke()}
  if(front){quad([[.77,-34],[.75,0],[.77,34],[.42,46],[.42,0],[.42,-46]],.55);x.closePath();ink(W.k,1.2);x.fillStyle='#FFFFFF';x.fill();
    /* the skirt of it: hangs over the thighs and swings with them */
    if(sitting){on(.4,-62,.6);const a=q0,b=q1;on(.4,62,.6);const c=q0,d=q1;pt(KN[3]-1,KN[4]*.9,KN[5]+3.4);const e=q0,f=q1;pt(KN[0]-1,KN[1]*.9,KN[2]+3.4);x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.lineTo(q0,q1);x.lineTo(e,f);x.closePath();ink(W.k,1.2);x.fillStyle='#FFFFFF';x.fill()}
    else{const z=25+(now[PEL+2]-o.hip)*.8,f=now[PEL]+Math.max(KN[0],KN[3],2.5)*.42+1.2,put=(i,az,Z,r)=>{let v=az*D+yaw;v=clamp(v,-PI/2,PI/2)-yaw;pt(f-2.4+5.6*r*cos(v),now[PEL+1]*.6-6*r*sin(v)+sway*.5,Z);P2[2*i]=q0;P2[2*i+1]=q1};
      on(.42,-66,.5);P2[0]=q0;P2[1]=q1;on(.42,66,.5);P2[2]=q0;P2[3]=q1;on(.1,72,1);P2[4]=q0;P2[5]=q1;put(3,70,z+4,1);put(4,58,z+.8,1);put(5,26,z-.6,1.02);put(6,-26,z-.6,1.02);put(7,-58,z+.8,1);put(8,-70,z+4,1);on(.1,-72,1);P2[18]=q0;P2[19]=q1;
      const shape=()=>{x.beginPath();x.moveTo(P2[0],P2[1]);x.lineTo(P2[2],P2[3]);x.quadraticCurveTo(P2[4],P2[5],P2[6],P2[7]);x.quadraticCurveTo(P2[8],P2[9],P2[10],P2[11]);x.lineTo(P2[12],P2[13]);x.quadraticCurveTo(P2[14],P2[15],P2[16],P2[17]);x.quadraticCurveTo(P2[18],P2[19],P2[0],P2[1]);x.closePath()};
      shape();ink(W.k,1.3);const l=Math.min(P2[6],P2[16])-1,h=Math.max(P2[6],P2[16])+1;x.fillStyle=grad(x,[l,0],[h,0],[0,'#FFFFFF'],[.5,'#FFFFFF'],[1,'#D9D0E6']);x.fill();
      const seam=(d,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(P2[6],P2[7]-.8-d);x.quadraticCurveTo(P2[8],P2[9]-1.7-d,P2[10],P2[11]-1.7-d);x.lineTo(P2[12],P2[13]-1.7-d);x.quadraticCurveTo(P2[14],P2[15]-1.7-d,P2[16],P2[17]-.8-d);x.stroke()};seam(0,A.hem,A.sign==='heart'?1.1:1.9);if(A.hem2)seam(2.3,A.hem2,1);
      /* a sign on the pocket; the ones she was given have more of them */if(cos(yaw)>.45){const r=k*(.5+.5*cos(yaw));pt(f+2.6,A.sign==='heart'?2.2:1.3,z+7.4);sign(A.sign,q0,q1,r);if(A.sign!=='heart')for(const[a,b]of[[-3,10.8],[-2.6,4.6],[1.6,13.2]]){pt(f+2.6,a,z+b);sign(A.sign,q0,q1,r*.72)}}}}
  /* band round the waist */
  x.beginPath();for(let i=0;i<=6;i++){on(.42,-90+i*30-yaw/D,.55);i?x.lineTo(q0,q1):x.moveTo(q0,q1)}x.lineCap='butt';x.strokeStyle=W.k;x.lineWidth=2.9*k;x.stroke();x.strokeStyle='#FFFFFF';x.lineWidth=1.9*k;x.stroke();
  if(cos(yaw)<.3){on(.42,180,.6);const X=q0,Y=q1,c=Math.max(.4,-cos(yaw)),w=sway*.6;for(const s of[-1,1]){P2.set([X,Y,X+s*2.6*c+w,Y+4,X+s*4.4*c+w*1.6,Y+10.4,X+s*1.6*c+w*1.6,Y+9.6]);blob(4);ink(W.k,1.1);x.fillStyle='#FFFFFF';x.fill()}for(const s of[-1,1]){P2.set([X,Y+.4,X+s*4.6*c,Y-3.6,X+s*6.6*c,Y-.8,X+s*4.8*c,Y+2.8]);blob(4);ink(W.k,1.2);x.fillStyle='#FFFFFF';x.fill()}oval(X,Y,1.3,1.5,'#FFFFFF',W.k)}}
function arm(s,tool){const i=s*3,j=s?AR:AL,w=o.aw;three(SH,i,EL,i,now,j);const hX=c0,hY=c1,an=Math.atan2(c1-b1,c0-b0);
  limb(w[0]*.95,w[1],w[2],o.skin);
  /* hand */const r=(o.kid?2.1:o.fem?1.7:2.1)*k;x.beginPath();x.ellipse(hX+cos(an)*r*.45,hY+sin(an)*r*.45,r*1.18,r*.95,an,0,TAU);ink(o.skin.k,1.3);x.fillStyle=o.skin.c;x.fill();x.beginPath();x.arc(hX,hY,w[2]*k*.96,0,TAU);x.fill();if(fine){x.strokeStyle=al(o.skin.k,.6);x.lineWidth=.5;x.lineCap='round';x.beginPath();for(let i=-1;i<2;i++){x.moveTo(hX+cos(an+i*.5)*r*.95,hY+sin(an+i*.5)*r*.95);x.lineTo(hX+cos(an+i*.42)*r*1.5,hY+sin(an+i*.42)*r*1.5)}x.stroke()}
  /* sleeve */three(SH,i,EL,i,now,j);part(o.sleeve);const g=o.kid?1.2:o.fem?1.16:1.1;mid(.86);j0=q0;j1=q1;const hw=Math.max(abs(sx)*(o.w[4][1]+.6),o.w[4][2])*k;rl=q0-hw-2;rh=q0+hw+2;limb(w[0]*g,w[0]*g,w[0]*(o.sleeve>1?1.02:1.24),o.arms||o.top,1,1);rl=rh=0;
  /* its hem */const ux=c0-(o.sleeve>1?b0:a0),uy=c1-(o.sleeve>1?b1:a1),L=Math.hypot(ux,uy)||1,e=w[0]*(o.sleeve>1?.92:1.1)*k;x.strokeStyle=o.cuff?(o.arms||o.top).l:al(o.top.d,.9);x.lineWidth=1;x.beginPath();x.moveTo(c0+uy/L*e-ux/L*.9,c1-ux/L*e-uy/L*.9);x.lineTo(c0-uy/L*e-ux/L*.9,c1+ux/L*e-uy/L*.9);x.stroke();
  if(o.cuffs)o.cuffs(B,s);if(tool&&s)handTool(tool)}

/* ================= one person ================= */
const order=new Int8Array(10),depth=new Float64Array(10);let cnt=0;
const add=(id,d)=>{let i=cnt++;while(i>0&&depth[i-1]>d){depth[i]=depth[i-1];order[i]=order[i-1];i--}depth[i]=d;order[i]=id};
const mem={},opt={hold:null,tool:null,still:false,z:0,low:true,sat:0};
function person(c,who,X,Y,d){x=c;who_=who;o=LOOK[who];k=o.H/72;X0=X;Y0=Y;T=d.clock||0;let a=d.a||0,m=d.anim||'idle',tl_=d.tool||null;if(m==='reach'&&(tl_==='can'||tl_==='duster'||tl_==='bucket'))m='work';if(tl_==='vacuum')m='vac';if(m==='work'&&!tl_&&d.hold&&/^(clothes|wet|dry)$/.test(d.hold.k))tl_='basket';const live=SN.cam&&SN.cam.on;
  let M=null;if(live){M=mem[who]||(mem[who]={a,m,t:-9,at:-9,last:-9,old:new Float64Array(N),cur:new Float64Array(N)});const dt=T-M.last;if(dt<=0&&M.m!==m||dt<0||dt>.25){M.a=a;M.at=-9;M.m=m}
    else{/* turns round instead of jumping */let e=a-M.a;e-=Math.round(e/TAU)*TAU;const u=dt*13;M.a=abs(e)<=u?a:M.a+Math.sign(e)*Math.max(u,abs(e)*Math.min(1,dt*14));if(M.m!==m){M.m=m;M.at=T;M.old.set(M.cur)}}M.last=T;a=M.a}
  const co=cos(a),si=sin(a);fx=(co-si)*.7071;fy=(co+si)*.3536;sx=(-si-co)*.7071;sy=(co-si)*.3536;yaw=Math.atan2(fx,fy*2);
  const tr=live?SN.cam.K:0;fine=d.fine!=null?d.fine:tr?tr>4.4:c.getTransform().a>4.4;
  const h=d.hold||null,J=SN.render&&live&&o.nanny&&SN.render.S?SN.render.S.n.job:null;
  opt.hold=(m==='walk'||m==='idle'||m==='carry')?h:null;opt.tool=tl_;opt.still=m!=='walk'&&m!=='carry';opt.z=d.z||17;opt.low=o.nanny?!(J&&J.ref&&J.ref.type!=='item'):!live;opt.sat=0;
  if(m==='carry'&&!h)opt.still=false;if(m==='idle'&&h){m='carry';opt.still=true}
  const loaded=opt.hold||m==='carry';sitting=m==='sit'||m==='eat'||m==='tantrum';
  sway=(m==='walk'||m==='carry'&&!opt.still?sin((d.ph||0)*o.cad)*1.25:m==='work'||m==='mop'?sin((d.ph||0)*1.25)*.8:sin(T*1.7)*.3)*(SN.calm?.5:1);hop=m==='walk'||m==='carry'&&!opt.still?-cos((d.ph||0)*o.cad*2)*1.15:m==='jump'||m==='cheer'?-cos(T*12)*2.4:0;
  pose(m,opt,d.ph||0,d.p||0);
  if(M){const u=(T-M.at)/.14;if(u<1&&u>=0){const e=u*u*(3-2*u);for(let i=0;i<N;i++)now[i]=M.old[i]+(now[i]-M.old[i])*e}M.cur.set(now)}
  if(m==='jump'||m==='cheer'){const j=abs(sin(T*(m==='cheer'?6.4:6)));Y0-=j*(o.kid?8:6)*(SN.calm?.4:1)}
  /* joints in between */
  const tw=now[TW];for(let s=0;s<2;s++){const e=s?1:-1,i=s*3,f=s?FR:FL,g=s?AR:AL;HP[i]=now[PEL]-tw*.35*e;HP[i+1]=now[PEL+1]+e*o.hw;HP[i+2]=now[PEL+2]-1.6;SH[i]=now[CH]+tw*e;SH[i+1]=now[CH+1]+e*(o.sw-.4);SH[i+2]=now[CH+2]-2.2;
    bend(HP[i],HP[i+1],HP[i+2],f,o.leg[0],o.leg[1],1,sitting?0:.08*e,sitting?1.6:.1);KN[i]=E[0];KN[i+1]=E[1];KN[i+2]=E[2];const n=s?NR:NL;bend(SH[i],SH[i+1],SH[i+2],g,o.arm[0],o.arm[1],now[n],now[n+1],now[n+2]);EL[i]=E[0];EL[i+1]=E[1];EL[i+2]=E[2]}
  /* shadow on the floor */
  if(!sitting||m==='tantrum'){const l=m==='jump'||m==='cheer'?.8:1,z=d.z||0;x.fillStyle='rgba(60,35,50,.17)';x.beginPath();x.ellipse(X+now[PEL]*fx*.6,Y-(m==='jump'?0:0)+now[PEL]*fy*.6,13*k*l,6*k*l,0,0,TAU);x.fill();x.fillStyle='rgba(60,35,50,.20)';x.beginPath();x.ellipse(X+now[PEL]*fx*.6,Y+now[PEL]*fy*.6,9*k*l,4*k*l,0,0,TAU);x.fill()}
  /* what lies behind comes first: 0,1 legs 2 trunk 3,4 arms 5 head 6 what is carried 7 mop 8 long hair 9 vacuum cleaner */
  cnt=0;const by=fy>=0?1:-1,ld=s=>dep(now[s?FR:FL]*.35+KN[s*3]*.35,HP[s*3+1])-9;add(0,ld(0));add(1,ld(1));add(2,0);
  const raised=m==='drink'||m==='eat'?7*by:0;
  for(let s=0;s<2;s++){const i=s*3,g=s?AR:AL;let v=dep(EL[i]*.55+now[g]*.65-now[CH]*.6,EL[i+1]*.6+now[g+1]*.5)+.8;if(now[g+2]>o.sh)v+=by>0?4:-1;add(3+s,v+(s?raised:0))}
  add(5,dep(now[HD]*1.1-now[CH]*.6,now[HD+1])+(m==='reach'&&now[HD+2]<o.hz-8?1:5));
  if(o.style==='long'){hAngles();add(8,hc>=0?-3.4:6.2)}
  if(loaded){const t=h?h.k:'clothes';add(6,t==='bag'?dep(-11,4):t==='nappy'?dep(18,3)+1:t==='bottle'?dep(10,5)-.2:dep(12,0)*1.0-1.4)}
  if(m==='mop')add(7,dep(10,0)*.5);if(m==='vac'){add(7,dep(10,0)*.5);add(9,dep(-7,14))}if(o.gear)add(6,dep(cam.f-1,0)*.9+(m==='photo'?16*by:1));
  const both=m==='work'&&BOTH.test(tl_||'');if(both)add(6,dep(13,0)-1);
  const inHand=m==='work'&&!both||m==='reach'&&tl_==='bottle'?tl_:m==='drink'?'cup':m==='eat'?'fork':MORE.tools[tl_]?tl_:null;
  x.lineJoin='round';
  for(let i=0;i<cnt;i++)switch(order[i]){case 0:leg(0);break;case 1:leg(1);break;case 2:body();break;case 3:arm(0,null);break;case 4:arm(1,inHand);break;
    case 5:atHead(d,m,0);break;case 6:if(o.gear){camTool(m);break}goods(both?tl_==='basket'&&h?h:{k:tl_==='pot'?'dish':tl_}:h);break;case 7:m==='vac'?vacTool():mopTool();break;case 9:vacBall();break;case 8:atHead(d,m,1);break}
  if(o.after)o.after(B,X,Y,m);x.globalAlpha=1}
/* how far the head is turned: less than the body, so that faces stay readable */
function hAngles(){let v=yaw-now[LOOKY];while(v>PI)v-=TAU;while(v<-PI)v+=TAU;const q=abs(v),e=q<PI/2?q*.64:PI*.32+(q-PI/2)*1.36;hy=v<0?-e:e;hc=cos(hy);hs_=sin(hy)}
function atHead(d,m,hair){hAngles();pt(now[HD],now[HD+1],now[HD+2]);x.save();x.translate(q0,q1);if(now[TILT])x.rotate(now[TILT]*(fy>=0?-1:1));const s=o.hr*k/6;x.scale(s,s);if(hair)mane();else head(m==='tantrum'?'howl':d.face||(m==='sorry'?'sad':m==='cheer'||m==='jump'?'beaming':'smile'),m);x.restore()}

/* ================= the baby =================
   20 units above the mattress; X,Y = the middle of the mattress on the floor, z its height. mood: sleep sit call cry happy */
const curlP=path('M-1.2 -6.2Q-1.6 -10.6 1.8 -10.2Q4.4 -9.6 3 -7.6Q2 -6.6 1.2 -7.8');
function button(c,X,Y,d,look={}){x=c;T=d.clock||0;const m=d.anim||'sleep',q=SN.calm?.3:1,s1=sin(T*2)*q,lie=m==='sleep',cry=m==='cry',call=m==='call',happy=m==='happy';
  const S=LOOK.sonya.skin,P=pal(look.suit||'#F796B4'),bounce=happy?abs(sin(T*7))*2.4*q:cry?sin(T*26)*.35*q:call?abs(sin(T*5))*1.2*q:s1*.3;x.save();x.lineJoin='round';
  if(lie){/* on her back, the quilt of the crib up to her chest, the hands beside the head */x.translate(X-6,Y-(d.z||0)-6.6);P2.set([1,2,4.6,-1.6-s1*.4,10,-.6-s1*.5,13,3.4,11,8,6,8.6,1.6,6.4]);blob(7);ink(P.k,1.4);wash(1,13,P);oval(-6,2.6,1.7,1.6,S.c,S.k);oval(5.6,4.2,1.7,1.6,S.c,S.k)}
  else{x.translate(X,Y-(d.z||0)-12.4-bounce);/* sleepsuit, sitting: feet in front, arms up when she wants something */
    oval(-4.4,13+bounce*.6,3,2.1,P.c,P.k,-.3);oval(4.4,13+bounce*.6,3,2.1,P.c,P.k,.3);P2.set([-5.6,5,0,3.4,5.6,5,6.6,11,3.4,13.8,-3.4,13.8,-6.6,11]);blob(7);ink(P.k,1.5);wash(-6,6,P);x.fillStyle='#FFFFFF';for(const y of[7.6,10.4]){x.beginPath();x.arc(0,y,.6,0,TAU);x.fill()}
    const up=call||cry||happy,w=sin(T*(cry?15:happy?14:7))*1.4*q;for(const s of[-1,1]){const hx=s*(up?9.2:8)+(up?w*.5:0),hy=up?1.2+w*s:9.6;x.lineCap='round';line(s*4.8,6.8,hx,hy,3.6,P.c,P.k);oval(hx+s*.5,hy-.8,1.6,1.6,S.c,S.k)}}
  /* a big round head with one curl */
  x.rotate(lie?-.2:s1*.05);for(const s of[-1,1])oval(s*6.9,.9,1.3,1.7,S.c,S.k);x.beginPath();x.ellipse(0,0,7.1,6.7,0,0,TAU);ink(S.k,1.4);x.fillStyle=grad(x,[-5,-5],[5,6],[0,S.l],[.55,S.c],[1,cry?'#F39A86':S.d]);x.fill();
  x.save();if(look.curl)x.scale(look.curl,1);curlP(x);x.restore();x.strokeStyle=look.hair||'#8A4F2A';x.lineWidth=1.5;x.lineCap='round';x.stroke();x.fillStyle='rgba(242,104,96,.42)';for(const s of[-1,1]){x.beginPath();x.ellipse(s*4.4,2.6,1.6,1.1,0,0,TAU);x.fill()}
  const f=d.face||m;babyFace(f==='smile'?'sit':f==='asleep'?'sleep':f==='beaming'?'happy':f==='worried'||f==='sad'?'call':f);x.restore();
  if(cry){x.fillStyle='#62C8F6';for(let i=0;i<4;i++){const u=(T*1.7+i*.25)%1,s=i%2?1:-1;x.globalAlpha=1-u;x.beginPath();x.ellipse(X+s*(6+u*8),Y-(d.z||0)-12+u*u*14-u*8,1.1,1.6,s*-.6,0,TAU);x.fill()}x.globalAlpha=1}}
function babyFace(m){x.lineCap='round';x.strokeStyle=INK;const shut=m==='sleep'||(m!=='cry'&&m!=='happy'&&(T*.29)%1<.04);
  for(const s of[-1,1]){const X=s*2.7;if(shut){x.lineWidth=.9;x.beginPath();x.moveTo(X-1.3,.7);x.quadraticCurveTo(X,1.9,X+1.3,.7);x.stroke()}else if(m==='happy'){x.lineWidth=1;x.beginPath();x.moveTo(X-1.4,1.1);x.quadraticCurveTo(X,-1.2,X+1.4,1.1);x.stroke()}else if(m==='cry'){x.lineWidth=1;x.beginPath();x.moveTo(X+s*1.3,-.5);x.lineTo(X-s*1,.7);x.lineTo(X+s*1.3,1.6);x.stroke()}
    else{x.fillStyle='#2A1B22';x.beginPath();x.ellipse(X,.7,1.15,1.6,0,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X-.35,.05,.45,0,TAU);x.fill()}
    if(m==='call'||m==='cry'){x.strokeStyle='#8A4F2A';x.lineWidth=.7;x.beginPath();x.moveTo(X-1.2,-2.2+(s>0?-.5:.4));x.lineTo(X+1.2,-2.2+(s>0?.4:-.5));x.stroke();x.strokeStyle=INK}}
  if(m==='cry'||m==='happy'||m==='call'){const h=m==='cry'?2.3+sin(T*14)*.3:m==='happy'?1.7:1.2,w=m==='cry'?2.2:m==='happy'?2:1.3;x.beginPath();if(m==='happy'){x.moveTo(-w,3.1);x.quadraticCurveTo(0,3.6,w,3.1);x.quadraticCurveTo(w*.6,3.1+h*1.5,0,3.1+h*1.4);x.quadraticCurveTo(-w*.6,3.1+h*1.5,-w,3.1)}else x.ellipse(0,4.1,w,h*.8,0,0,TAU);x.fillStyle='#A5323E';x.fill();x.fillStyle='#F78E95';x.beginPath();x.ellipse(0,m==='happy'?5:4.9,w*.55,h*.28,0,0,TAU);x.fill()}
  else{x.lineWidth=.9;x.beginPath();x.moveTo(-1.3,3.5);x.quadraticCurveTo(0,m==='sleep'?4.2:5,1.3,3.5);x.stroke()}}

/* what a house brings along (houses/<id>/cast.js). For everybody: poses[anim or 'work/tool'](B,ph,p,opt), goods[k](B,X,Y,hold), tools[k](B,X,Y,side).
   A look may have parts of its own, all painted with B: mane(B,-1 behind the head|0 on the face, before eyes and mouth|1 before all,face,anim) in the
   units of the head, trim(B,-1 behind the trunk|0 on it|1 over neck and collar), legs(B,s) cuffs(B,s) after each limb, after(B,X,Y,anim) at the end,
   poses{anim}, ears 0, foot its length, baby {suit,curl -1|1,hair}. B.X B.Y: the place found last by pt, mid, on */
const MORE={poses:{},goods:{},tools:{}},B={get x(){return x},get o(){return o},get k(){return k},get T(){return T},get X(){return q0},get Y(){return q1},get hc(){return hc},get hs(){return hs_},get yaw(){return yaw},get fx(){return fx},get fy(){return fy},get sway(){return sway},get hop(){return hop},get fine(){return fine},get sitting(){return sitting},
  now,P2,P4,W,KN,EL,at:{PEL,CH,HD,FL,FR,AL,AR,NL,NR,LOOKY,PITCH,PL,PR,TW,TILT},set,pt,mid,on,seen,blob,ink,wash,lock,cap,hx,facing,line,oval,star,dep,get C(){return C},get gr(){return gr}};
SN.people={/* what Karina wears; main.js takes it from the save */outfit:{apron:'white',band:'yellow'},cake,/* X,Y the middle of its bottom */bucket(c,X,Y){const y=x;x=c;bucket(X,Y);x=y},/* a person of a house: look as in LOOK with its own parts (above), bust as in BUST */add(who,look,bust){LOOK[who]=look;SN.people.H[who]=look.H;if(bust)BUST[who]=bust},...MORE,brush:B,pal,skin,BANDS:Object.keys(BAND),APRONS:Object.keys(APRON),bandColour:b=>BAND[b].c,
  /* for tests: the ankles of the person drawn last, in body units */get feet(){return[now[FL],now[FL+2],now[FR],now[FR+2],k]},LOOK,H:{dasha:70,mark:75,lina:71,theo:50,sonya:44,photo:74,courier:72,button:20},POSES:'idle walk carry work mop reach sit jump eat wave talk sorry drink cheer vac hug pull tantrum sneak photo'.split(' '),
  /* X,Y: the feet on the floor, units. o: a angle, anim pose, ph phase (radians, grows with the way), p how much of the job is done 0..1,
     hold {k,n} what she carries: bag nappy clothes wet dry food dish dishes bottle; tool: cloth sponge brush duster can (work), bottle
     pot plate plates food basket cake parcel bucket (both hands); z height of the seat; face smile worried cheeky sad beaming; clock; fine: large faces
     (by itself above 4.4 px per unit). For the baby: at=[gx,gy] may move it inside the crib */
  draw(c,who,X,Y,d){c.save();if(who==='button'||LOOK[who].baby){const q=d.at?SN.P(d.at[0],d.at[1]):null;button(c,q?X+q[0]:X,q?Y+q[1]:Y,d,who==='button'?{}:LOOK[who].baby)}else{const m=d.anim;person(c,who,X,Y-(d.z&&m!=='sit'&&m!=='eat'?d.z:0),d)}c.restore()}};

/* ================= portraits =================
   Head and shoulders, drawn by hand in a square of 150 with the face in the middle, for the gauge and the cards.
   face: smile worried beaming sad (sorry) cheeky asleep. The canvas may have any size and shape. */
const C=(d,f,e,w)=>{(typeof d==='string'?path(d):d)(x);if(f){x.fillStyle=f;x.fill()}if(e){x.strokeStyle=e;x.lineWidth=w||2.4;x.lineJoin='round';x.lineCap='round';x.stroke()}};
const gr=(a,b,c,d,p)=>grad(x,[a,b],[c,d],[0,p.l],[.45,p.c],[1,p.d]);
const BUST={
 dasha:{face:'M-32 -12C-34 9 -27 25 -13 36.5C-6 42 6 42 13 36.5C27 25 34 9 32 -12C31 -44 -31 -44 -32 -12z',eye:[14,5,8.6,10],brow:-9.5,
  back(p){C('M18 -50C44 -76 68 -56 66 -24C65 -6 72 6 62 28C58 38 52 40 48 46C52 28 44 18 45 0C46 -16 42 -32 22 -36z',gr(24,-50,66,20,p),p.k);C('M46 -44C58 -38 58 -18 55 -2C53 10 58 18 54 28',null,p.l,3);C('M40 -36C49 -26 49 -8 50 4',null,p.d,2.2);C('M-38 8C-46 -40 -24 -66 4 -65C34 -64 45 -38 38 8C34 26 -34 26 -38 8z',gr(-38,-50,38,0,p),p.k)},
  front(p){C('M-38 12C-44 -24 -34 -59 2 -60C36 -60 44 -26 38 12C36 2 34 -8 29 -16C26 -24 22 -30 18 -36C12 -22 -8 -11 -28 -13C-33 -7 -36 2 -38 12z',gr(-34,-56,34,0,p),p.k);C('M16 -40C6 -28 -12 -20 -28 -18M10 -46C-2 -36 -18 -30 -32 -28',null,p.d,2);C('M-31 -30C-26 -44 -14 -52 0 -54',null,p.l,3.4);C('M-36 10C-39 20 -37 28 -33 34',null,p.k,4.4);C('M-36 10C-39 20 -37 28 -33 34',null,p.c,2.2);
    x.lineCap='butt';const b=path('M-35.5 -22C-31 -48 -14 -59 4 -58.5C24 -58 35 -44 36 -21');const g=band(),gk=g.p||g.k,gc=g.c;b(x);x.strokeStyle=gk;x.lineWidth=12;x.stroke();x.strokeStyle=gc;x.lineWidth=8;x.stroke();C('M-31 -34C-25 -47 -12 -55.5 2 -56.5',null,g.hi||lt(gc,.7),2.4);if(g.dot)for(const[a,c]of[[-33,-32],[-25,-46],[-12,-55],[3,-58],[17,-54]])C(y=>{y.beginPath();y.arc(a,c,g.dot===1?3.6:2,0,TAU)},'#FFFFFF',g.dot===1?gk:null,1);if(g.star){star(24,-50,11,'#FFF3A0',gk);return}C(y=>{y.beginPath();y.ellipse(24,-49,8,5.4,-.7,0,TAU)},gc,gk,2.2);C(y=>{y.beginPath();y.ellipse(35,-39,7,5,1.1,0,TAU)},gc,gk,2.2);C(y=>{y.beginPath();y.arc(30,-45,3.4,0,TAU)},g.mid||lt(gc,.35),gk,2)},
  wear(t){C('M-58 84C-58 62 -42 57 -17 52C-8 60 8 60 17 52C42 57 58 62 58 84z',gr(-50,50,54,84,t),t.k);C('M-17 52C-10 63 10 63 17 52',null,t.d,3);C('M-42 84C-41 74 -39 68 -36 64M42 84C41 74 39 68 36 64',null,t.d,2);C('M-25 55L-17 53L-15 66L-23 66zM25 55L17 53L15 66L23 66z','#FFFFFF','#9A8CA2',1.8);C('M-24 66Q0 70 24 66L27 84L-27 84z','#FFFFFF','#9A8CA2',2);const A=apronOf();if(A.sign==='heart')C('M0 82C-9 75 -5 70 0 74C5 70 9 75 0 82z','#F2668B');else{C('M-23.6 69.4Q0 73.4 23.6 69.4',null,A.hem,3);sign(A.sign,0,79,1.6);sign(A.sign,-14,77,1.1);sign(A.sign,14,77,1.1)}}},
 mark:{face:'M-33 -12C-34 10 -32 24 -20 36C-10 44 10 44 20 36C32 24 34 10 33 -12C32 -44 -32 -44 -33 -12z',eye:[14,4,7.4,8.4],brow:-9,thick:4.4,
  back(p){C('M-37 4C-42 -30 -30 -56 2 -57C32 -57 42 -32 37 4z',gr(-36,-50,36,0,p),p.k)},
  front(p){C('M-37 8C-42 -18 -40 -40 -28 -50C-20 -62 6 -70 26 -60C42 -54 43 -20 37 8C34 0 33 -10 31 -18C28 -26 24 -30 20 -30C6 -26 -10 -28 -22 -34C-28 -28 -30 -20 -31 -14C-33 -6 -35 0 -37 8z',gr(-34,-60,34,-4,p),p.k);C('M-24 -44C-10 -54 8 -58 24 -52',null,p.l,3.4);C('M-18 -37C-4 -42 12 -42 26 -40',null,p.d,2)},
  wear(t){C('M-62 84C-62 62 -44 55 -18 50L18 50C44 55 62 62 62 84z',gr(-54,50,58,84,t),t.k);C('M0 62L0 84',null,t.d,2);C('M-18 47L0 62L-12 74L-26 53z',t.l,t.k,2);C('M18 47L0 62L12 74L26 53z',t.l,t.k,2);C(y=>{y.beginPath();y.arc(4,78,1.8,0,TAU)},'#fff')},
  extra(){x.fillStyle='rgba(110,70,50,.08)';path('M-31 12C-30 26 -22 34 -12 39C-4 42 4 42 12 39C22 34 30 26 31 12C24 22 14 20 0 20C-14 20 -24 22 -31 12z')(x);x.fill()}},
 lina:{face:'M-31 -12C-33 10 -27 26 -14 37C-7 43 7 43 14 37C27 26 33 10 31 -12C30 -44 -30 -44 -31 -12z',eye:[13.5,4,8.2,9.4],brow:-10,
  back(p){C('M-36 -20C-46 -50 -20 -66 2 -65C30 -66 46 -46 40 -14C40 6 52 24 48 48C46 64 34 70 28 66C10 72 -12 72 -28 66C-38 70 -48 60 -48 44C-50 24 -38 4 -36 -20z',gr(-44,-40,46,40,p),p.k);C('M-40 20C-42 36 -42 48 -36 58M40 18C44 34 44 48 38 58',null,p.d,2.4)},
  front(p){C('M-36 22C-46 -10 -40 -62 4 -63C44 -62 46 -16 37 22C36 8 34 -6 28 -18C22 -28 14 -36 8 -40C2 -26 -14 -12 -28 -4C-32 4 -34 12 -36 22z',gr(-36,-56,36,10,p),p.k);C('M4 -42C-6 -30 -20 -22 -31 -14M12 -40C22 -34 30 -24 33 -12',null,p.d,2);C('M-34 -22C-30 -42 -18 -53 -2 -55',null,p.l,3.6);C('M-37 14C-46 30 -34 44 -41 62C-32 60 -26 46 -31 34C-34 26 -34 20 -33 12zM37 14C46 30 34 44 41 62C32 60 26 46 31 34C34 26 34 20 33 12z',p.c,p.k,2)},
  wear(t){C('M-16 48L0 80L16 48z',o.skin.c);C('M-54 84C-54 64 -40 58 -16 52L0 76L16 52C40 58 54 64 54 84z',gr(-46,50,50,84,t),t.k);C('M-16 49L-1 72L-13 78L-27 55z','#FFFFFF',t.k,2);C('M16 49L1 72L13 78L27 55z','#FFFFFF',t.k,2)},
  extra(){for(const s of[-1,1]){C(y=>{y.beginPath();y.arc(s*32.5,24,3,0,TAU)},'#FFE36A','#94600E',1.6)}}},
 theo:{face:'M-36 -8C-38 14 -30 30 -15 37C-7 41 7 41 15 37C30 30 38 14 36 -8C35 -42 -35 -42 -36 -8z',eye:[15,5,9,10.4],brow:-10,
  back(p){C('M-40 4C-46 -34 -28 -56 2 -56C32 -56 46 -34 40 4z',gr(-36,-50,36,0,p),p.k)},
  front(p){C('M-40 10C-48 -10 -46 -30 -38 -40L-46 -52L-28 -50L-28 -68L-10 -56L0 -74L10 -57L28 -68L27 -50L45 -50L38 -38C46 -26 46 -8 40 10L34 -14L25 -4L18 -22L6 -6L-5 -23L-15 -5L-23 -20L-32 -4L-35 -8z',gr(-36,-60,36,0,p),p.k);C('M-32 -34C-24 -46 -10 -50 2 -50',null,p.l,3.6);C('M8 -48L10 -34M22 -42L22 -30M-16 -42L-14 -30',null,p.d,2.2)},
  wear(t){C('M-52 84C-52 62 -38 57 -17 51C-8 59 8 59 17 51C38 57 52 62 52 84z',gr(-44,50,48,84,t),t.k);C('M-17 51C-9 62 9 62 17 51',null,t.d,4);C('M0 66L3.4 73L11 74L5.4 79L7 86L0 82L-7 86L-5.4 79L-11 74L-3.4 73z','#FFE36A')},
  extra(){x.fillStyle='rgba(190,96,48,.7)';for(const[a,b]of[[-22,17],[-16,20],[-26,22],[22,17],[16,20],[26,22]]){x.beginPath();x.arc(a,b,1.5,0,TAU);x.fill()}}},
 sonya:{face:'M-37 -6C-39 16 -30 31 -15 37C-7 41 7 41 15 37C30 31 39 16 37 -6C36 -42 -36 -42 -37 -6z',eye:[15.5,6,9.6,11],brow:-9,
  back(p){for(const s of[-1,1]){x.save();x.scale(s,1);C('M34 -30C52 -52 72 -36 68 -12C66 4 70 14 60 26C58 14 48 8 44 -4C42 -14 38 -20 34 -30z',s<0?p.c:p.c,p.k);C('M56 -34C64 -24 60 -8 61 6',null,p.l,3);x.restore()}C('M-40 6C-48 -36 -28 -58 0 -58C28 -58 48 -36 40 6z',gr(-38,-50,38,0,p),p.k)},
  front(p){C('M-40 14C-48 -22 -34 -59 0 -59C34 -59 48 -22 40 14C38 2 36 -6 33 -13C22 -18 11 -15 0 -17C-11 -15 -22 -18 -33 -13C-36 -6 -38 2 -40 14z',gr(-36,-56,36,-6,p),p.k);C('M0 -58C1 -46 0 -32 0 -20M-16 -48C-18 -38 -18 -28 -17 -20M16 -48C18 -38 18 -28 17 -20',null,p.d,2);C('M-32 -30C-28 -42 -20 -48 -10 -51',null,p.l,3.6);for(const s of[-1,1])C(y=>{y.beginPath();y.arc(s*39,-31,5.4,0,TAU)},'#E8435A','#8A1F35',2.2)},
  wear(t){C('M-48 84C-48 62 -36 57 -16 51L16 51C36 57 48 62 48 84z',gr(-42,50,46,84,t),t.k);C('M-17 49C-28 54 -30 62 -24 67C-12 68 -4 64 0 57C4 64 12 68 24 67C30 62 28 54 17 49z','#FFFFFF','#9A8CA2',2);C(y=>{y.beginPath();y.arc(0,68,3,0,TAU)},'#E8435A','#8A1F35',1.6)}}};
const mixk=p=>SN.iso.mix(p.c,p.k,.6);
function bust(who,f){const b=BUST[who],p=o.hair,S=o.skin,t=o.top,fem=o.fem,[ex,ey,ew,eh]=b.eye;f=f==='sorry'?'sad':f||'smile';const wor=f==='worried',sad=f==='sad',che=f==='cheeky',glad=f==='beaming',nap=f==='asleep';
  x.save();x.rotate((wor?.05:sad?.08:che?-.07:glad?-.05:-.03));b.back(p);x.restore();
  C(fem||o.kid?'M-10 26L-11 56C-8 66 8 66 11 56L10 26z':'M-13 26L-14 56C-8 66 8 66 14 56L13 26z',S.d,S.k,2);b.wear(t);
  x.save();x.rotate((wor?.05:sad?.08:che?-.07:glad?-.05:-.03));
  if(o.style!=='long'&&o.ears!==0)for(const s of[-1,1]){C(y=>{y.beginPath();y.ellipse(s*34,6,6,8.4,s*.15,0,TAU)},S.c,S.k,2.2);C(y=>{y.beginPath();y.ellipse(s*34.6,6.6,2.6,4.6,s*.15,0,TAU)},S.d)}
  C(b.face,grad(x,[-24,-30],[26,40],[0,S.l],[.55,S.c],[1,S.d]),S.k,2.4);
  /* cheeks */
  x.save();path(b.face)(x);x.clip();for(const s of[-1,1]){const g=x.createRadialGradient(s*21,20,1,s*21,20,11);g.addColorStop(0,'rgba(245,96,96,.50)');g.addColorStop(1,'rgba(245,96,96,0)');x.fillStyle=g;x.beginPath();x.arc(s*21,20,11,0,TAU);x.fill()}x.restore();
  if(b.extra)b.extra();
  for(const s of[-1,1]){const X=s*ex;
    if(nap||glad&&!fem&&!o.kid){x.beginPath();x.moveTo(X-ew,ey+1);x.quadraticCurveTo(X,ey+(nap?9:-10),X+ew,ey+1);x.strokeStyle=INK;x.lineWidth=3;x.lineCap='round';x.stroke()}
    else{const g=wor?1.1:glad?1.04:1,lid=che?(s<0?.42:.18):sad?.24:0,ly=ey-eh*g;x.save();x.beginPath();x.ellipse(X,ey,ew,eh*g,0,0,TAU);x.fillStyle='#FFFFFF';x.fill();x.clip();
      x.fillStyle='rgba(120,90,140,.22)';x.fillRect(X-ew,ly,ew*2,4.6);const ix=X-s*1.4+(che?3:0),iy=ey+(sad?3:wor?.2:.8),r=wor?6:6.9;
      const c=x.createLinearGradient(0,iy-r,0,iy+r);c.addColorStop(0,dk(o.iris,.45));c.addColorStop(.55,o.iris);c.addColorStop(1,lt(o.iris,.45));x.fillStyle=c;x.beginPath();x.arc(ix,iy,r,0,TAU);x.fill();x.strokeStyle=dk(o.iris,.6);x.lineWidth=1.1;x.stroke();x.fillStyle='#1E1218';x.beginPath();x.arc(ix,iy,r*.52,0,TAU);x.fill();
      x.fillStyle='#FFFFFF';x.beginPath();x.ellipse(ix-2.4,iy-3,2.5,2.9,-.4,0,TAU);x.fill();x.beginPath();x.arc(ix+2.6,iy+3,1.3,0,TAU);x.fill();if(glad){x.fillStyle=S.c;x.beginPath();x.ellipse(X,ey+eh*1.55,ew*1.3,eh*.86,0,0,TAU);x.fill()}
      if(lid){x.fillStyle=S.c;x.beginPath();x.rect(X-ew-1,ly-2,ew*2+2,eh*2*lid+2);x.fill()}x.restore();
      /* lid and lashes */
      const y0=ey-eh*g*.42+(lid?eh*lid*1.2:0),yt=ly-eh*g*.52+eh*2.7*lid;x.strokeStyle=INK;x.lineCap='round';x.lineWidth=fem?3.2:2.5;x.beginPath();x.moveTo(X-ew*.98,y0);x.quadraticCurveTo(X,yt,X+ew*.98,y0);x.stroke();if(fem){x.lineWidth=2;x.beginPath();x.moveTo(X+s*ew*.95,y0);x.lineTo(X+s*(ew+4.6),y0-4.4);x.moveTo(X+s*ew*.72,y0-3.4);x.lineTo(X+s*(ew+1.4),y0-8.4);x.stroke()}if(glad){x.lineWidth=1.3;x.strokeStyle=S.k;x.beginPath();x.moveTo(X-ew*.8,ey+eh*.76);x.quadraticCurveTo(X,ey+eh*.5,X+ew*.8,ey+eh*.76);x.stroke()}}
    /* brows: inner end up when worried or sorry */
    const up=wor?6:sad?5.4:0,by=b.brow-(glad?3.4:0)-(wor?1.6:0)-(che&&s>0?5:0)+(che&&s<0?2:0),ix=X-s*7.5,oxx=X+s*8.4;x.strokeStyle=fem?mixk(p):p.k;x.lineWidth=b.thick||2.8;x.lineCap='round';x.beginPath();x.moveTo(ix,by+1-up);x.quadraticCurveTo(X+s*1,by-4.4+(up?1:0),oxx,by+1.6+up*.35);x.stroke()}
  /* nose */
  x.strokeStyle=al(S.k,.75);x.lineWidth=2;x.beginPath();x.moveTo(-2.8,17);x.quadraticCurveTo(.4,20.4,3.4,16.8);x.stroke();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(-.8,13.6,1.4,2,0,0,TAU);x.fill();
  /* mouth */
  const my=27,lip=o.lip;x.lineCap='round';
  if(glad||f==='talk'){C('M-12.5 24.5Q0 28.5 12.5 24.5Q10.5 37 0 37.4Q-10.5 37 -12.5 24.5z','#8E2836');x.save();path('M-12.5 24.5Q0 28.5 12.5 24.5Q10.5 37 0 37.4Q-10.5 37 -12.5 24.5z')(x);x.clip();x.fillStyle='#fff';path('M-13 23Q0 27 13 23L12 28.4Q0 32 -12 28.4z')(x);x.fill();x.fillStyle='#F2838A';x.beginPath();x.ellipse(1,37.6,7,4,0,0,TAU);x.fill();x.restore();C('M-12.5 24.5Q0 28.5 12.5 24.5Q10.5 37 0 37.4Q-10.5 37 -12.5 24.5z',null,fem?lip:S.k,fem?2.2:1.7)}
  else if(wor)C('M-8 30.4Q-4 25.6 0 28.6Q4 31.6 8.4 27.6',null,fem?lip:S.k,3);
  else if(sad)C('M-7.4 31Q0 25 7.4 31',null,fem?lip:S.k,3);
  else if(che)C('M-9 28.6Q3 34 11.6 23.4M10 21.6Q13 22.4 13.6 25',null,fem?lip:S.k,2.8);
  else if(nap)C('M-4 28.4Q0 31 4 28.4',null,fem?lip:S.k,2.6);
  else{C('M-10.5 25.4Q0 35.6 10.5 25.4',null,fem?lip:S.k,3.2);C('M-12.4 24.4Q-11 24.6 -10 26M12.4 24.4Q11 24.6 10 26',null,al(S.k,.7),1.6);if(fem&&!o.kid)C('M-4 32.6Q0 34.4 4 32.6',null,'rgba(255,255,255,.55)',1.6)}
  b.front(p);if(wor)C('M-29 -30Q-22 -19 -29 -16.6Q-36 -19 -29 -30z','#8ADBFA','#2F84B4',1.6);x.restore()}
const BABYF={smile:'sit',worried:'call',beaming:'happy',sad:'call',sorry:'call',cheeky:'happy',asleep:'sleep'};
SN.people.portrait=(cv,who,f)=>{x=cv.getContext('2d');const w=cv.width,h=cv.height,s=Math.min(w,h)/150;x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,w,h);
  if(who==='button'||LOOK[who].baby){const Q=who==='button'?{}:LOOK[who].baby,z=s*7.4;T=.8;x.setTransform(z,0,0,z,w/2,h*.56);x.lineJoin='round';const P=pal(Q.suit||'#F796B4'),S=LOOK.sonya.skin,b=BABYF[f]||f||'sit';P2.set([-9.5,13,-5.5,6.4,5.5,6.4,9.5,13,8,20,-8,20]);blob(6);ink(P.k,.8);wash(-8,8,P);x.strokeStyle='#FFFFFF';x.lineWidth=1.2;x.beginPath();x.moveTo(-4,6.9);x.quadraticCurveTo(0,9,4,6.9);x.stroke();
    for(const e of[-1,1])oval(e*6.9,.9,1.3,1.7,S.c,S.k);x.beginPath();x.ellipse(0,0,7.1,6.7,0,0,TAU);ink(S.k,.8);x.fillStyle=grad(x,[-5,-5],[5,6],[0,S.l],[.55,S.c],[1,S.d]);x.fill();x.save();if(Q.curl)x.scale(Q.curl,1);curlP(x);x.restore();x.strokeStyle='#5A2F18';x.lineWidth=1.25;x.lineCap='round';x.stroke();x.strokeStyle=Q.hair||'#A8623A';x.lineWidth=.72;x.stroke();x.fillStyle='rgba(242,104,96,.40)';for(const e of[-1,1]){x.beginPath();x.ellipse(e*4.4,2.6,1.7,1.2,0,0,TAU);x.fill()}babyFace(b)}
  else{who_=who;o=LOOK[who];x.setTransform(s,0,0,s,w/2,h*.5);x.lineJoin='round';bust(who,f)}
  x.restore()};
})(globalThis.SN=globalThis.SN||{});
