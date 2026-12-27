/* Villa Mimosa: the world picture (garden, floors, rugs, back walls and what hangs there) and what its furniture looks like. Bricks: SN.kit.
   Things in the garden in front of the house: h units high means at least h/24+.2 cells away from the kerb, or the kerb cuts them. */
(function(SN){'use strict';
const{lt,dk,al,grad,poly,rr,el,box,onL,onR,floorShadow}=SN.iso,P=SN.P,TAU=Math.PI*2;
const{U,WH,oval,smooth,line,prism,cyl,ball,frond,bush,flower,flat,plate,mug,vase,quad,segs,lounger,parasol,pot,palm,hedge,bed,tree,lantern,floors,rug,L,R,uL,uR,tiles,trims,win,art,boardShade,foot,sun,shades,kerbShade}=SN.kit;

/* ================= the world outside ================= */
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
  for(const[a,b]of[[36,9.9],[35.6,14],[31.8,20.4],[18.6,25.4]])lantern(x,a,b)}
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
function trees(x){
  palm(x,33.6,16.6,84,1,7);palm(x,24.6,28.6,80,1,8);palm(x,34,3.4,80,.95,4);tree(x,1.2,27,30,'#5FB04E',1,'#F9A23B');tree(x,33.4,7,20,'#6DBB55',2,'#F45F8A');tree(x,20.4,30.8,24,'#5FB04E',3,'#FFD34E');tree(x,3.6,32,26,'#6DBB55',4);
  for(const[a,b,r,c,s]of[[28.6,28.4,15,'#58A94E',5],[27.6,29.4,11,'#79C25F',6],[31,25.6,12,'#6DBB55',7],[34.6,18.8,12,'#58A94E',8],[-.2,23,11,'#6DBB55',9],[-2.6,19.6,14,'#58A94E',10],[-4.6,15.6,12,'#79C25F',12],[-4.7,9.6,13,'#58A94E',13],[16.8,32,14,'#58A94E',14]]){const p=P(a,b);el(x,p[0]+4,p[1]+r*.5,r*1.15,r*.5,'rgba(30,70,50,.22)');bush(x,p[0],p[1]-r*.35,r,c,s,.78);if(s%2)for(let i=0;i<7;i++)flower(x,p[0]+Math.cos(i*2.4)*r*.6,p[1]-r*.4+Math.sin(i*2.4)*r*.42,s%3?'#F45F8A':'#FFFFFF',2.2)}}

/* ================= floors ================= */
/* little clouds on the carpet of the nursery */
const clouds=x=>{for(const[u,v,s]of[[10.4,16.6,1],[16.9,16.4,.9],[10.2,19.3,.8],[16.6,20.3,.8]])flat(x,u,v,0,-.785,q=>{q.scale(s,s);q.beginPath();q.arc(-.32,.02,.2,0,TAU);q.arc(0,-.1,.28,0,TAU);q.arc(.33,.03,.19,0,TAU);q.rect(-.34,0,.68,.22);q.fillStyle='rgba(255,255,255,.34)';q.fill()})};
const FLOOR={kitchen:['tile','#E3B978'],living:['tile','#DDB47E'],hall:['wood','#D2925A'],hallk:['tile','#E3B978'],bath:['small','#F3EBCB'],laundry:['check','#CFE6DF'],passage:['wood','#D2925A'],nursery:['carpet','#38AEE0',clouds],bedroom:['wood','#A98BD6']};

function rugsA(x){  /* dining: woven */
  rug(x,3,2.6,6,4.6,'#DCC7A6','#B08A5E','#EADBC0');quad(x,3.15,2.75,8.85,7.05,'rgba(0,0,0,0)',2);line(x,'#F1E3C6',1);segs(x,[...Array(13)].map((_,i)=>[3.3,3+i*.33,8.7,3+i*.33]),'rgba(140,100,60,.2)',1.1);quad(x,3.6,3.2,8.4,6.6,'rgba(0,0,0,0)',2);line(x,'#A9764A',1.3);
  /* living: blue with diamonds */
  rug(x,13,2.6,5.6,4,'#8FA6C4','#5F7BA3','#DDE6F1');quad(x,13.15,2.75,18.45,6.45,'rgba(0,0,0,0)',2);line(x,'#C9D8EA',1.1);const dia=(u,v,r,c)=>{poly(x,[P(u-r,v),P(u,v-r),P(u+r,v),P(u,v+r)]);x.fillStyle=c;x.fill()};for(let i=0;i<6;i++)for(let j=0;j<4;j++){const u=13.75+i*.82,v=3.35+j*.83;dia(u,v,.36,(i+j)%2?'#A9BDD6':'#7F98BA');dia(u,v,.15,(i+j)%2?'#E9EFF6':'#F2D9A0')}
  /* round, under the piano */const ring=(r,c,l)=>{poly(x,oval(24.5,6.1,r,r,44).map(p=>P(...p)));x.fillStyle=c;x.fill();if(l)line(x,l,.9)};ring(2.36,'rgba(60,35,50,.16)');ring(2.28,'#2F7D74','#1d4f4a');ring(2.05,'#E9DDBE');ring(1.94,'#4FA397');ring(1.2,'#E9DDBE');ring(1.1,'#3E8E84');x.beginPath();for(let i=0;i<24;i++){const a=i*TAU/24,p=P(24.5+Math.cos(a)*1.56,6.1+Math.sin(a)*1.56);x.moveTo(p[0]+3,p[1]);x.ellipse(p[0],p[1],3,1.6,0,0,TAU)}x.fillStyle='#E9DDBE';x.fill();
  /* hall runner */
  rug(x,9.3,10.75,11.4,1.5,'#3E8E96','#235E6B','#EBD8B8');quad(x,9.5,10.95,20.5,12.05,'rgba(0,0,0,0)',1);line(x,'#EBC98A',1);for(let i=0;i<14;i++){const u=10+i*.77;dia(u,11.5,.26,'#6FB5B4');dia(u,11.5,.1,'#F3DCA6')}}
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
const edges=x=>{L(x,q=>tiles(q,0,8*U));R(x,q=>tiles(q,uR(6),6*U));trims(x)};
/* ---------- windows, pictures, shelves ---------- */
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
  for(const z of[66,84]){boardShade(x,.55,z,2.35);box(x,.5,0,z,2.4,.34,2.4,{c:'#D79A5B'})}
  for(const[i,c]of[[.75,'#2FA3BF'],[1,'#F2B632'],[1.25,'#E3452F'],[1.5,'#2FA3BF']])cup(i,.18,68.4,c);jar(1.95,.18,68.4,'#F6E3B0');jar(2.25,.18,68.4,'#C98A4A');jar(2.55,.18,68.4,'#E3452F',6);
  for(let i=0;i<4;i++){const p=P(.8+i*.13,.12,86.4);x.beginPath();x.ellipse(p[0]+3,p[1]-6,4.6,6.4,.2,0,TAU);x.fillStyle=i%2?'#FFFFFF':'#CFE6F2';x.fill();line(x,'#7C8796',.7)}vase(x,1.75,.18,86.4,'#FFFFFF',['#F45F8A','#FFD34E','#F45F8A'],{h:6,s:.6,w:1});jar(2.15,.18,86.4,'#7DB83A',7);jar(2.5,.18,86.4,'#F2B632',7);
  /* the hood */
  const st='#C9D2DB';box(x,3.55,0,80,.9,.42,28,{c:st});prism(x,[[3.05,0],[4.95,0],[4.95,.62],[3.05,.62]],66,5,{c:st});poly(x,[P(3.05,.62,71),P(4.95,.62,71),P(4.45,.42,81),P(3.55,.42,81)]);x.fillStyle=lt(st,.3);x.fill();line(x,'#5d6b78',.8);poly(x,[P(4.95,.62,71),P(4.95,0,71),P(4.45,0,81),P(4.45,.42,81)]);x.fillStyle=dk(st,.12);x.fill();line(x,'#5d6b78',.8);onL(x,3.05,.62,66,5,q=>{for(const[u,c]of[[8,'#E3452F'],[13,'#46B95A'],[18,'#46B95A']]){q.fillStyle=c;q.fillRect(u,1.7,2.6,1.6)}});
  /* cupboards on the left wall between window and fridge */
  box(x,0,3.25,66,.5,2.6,34,{c:'#5A6675',top:'#8A96A5'});onR(x,.5,5.85,66,34,q=>{for(let i=0;i<3;i++){rr(q,i*29.4+2,2,25.4,30,1.5);q.fillStyle='rgba(255,255,255,.09)';q.fill();q.strokeStyle='rgba(16,22,31,.6)';q.lineWidth=.8;q.stroke();q.fillStyle='#E7ECF0';q.fillRect(i*29.4+6,25,10,1.7)}});
  /* laundry: a board with bottles over the machines */
  box(x,0,14.15,70,.4,1.75,2.4,{c:'#D79A5B'});for(const[b,c,h]of[[14.4,'#2E6FD0',12],[14.75,'#E9702F',10],[15.05,'#FFFFFF',13],[15.4,'#8FD16A',9]]){cyl(x,.2,b,72.4,.1,h,.085,{c,lw:.6});cyl(x,.2,b,72.4+h,.045,3,.045,{c:'#FFFFFF',lw:.6})}box(x,.06,15.55,72.4,.28,.3,7,{c:'#F45F8A'})}
function chimney(x){/* the breast over the fireplace, with a painting of the sea */
  box(x,21.25,0,58,2.5,.42,WH-58,{c:'#E9E1D6',top:'#FFFDF7'});onL(x,21.25,.42,58,WH-58,q=>{q.fillStyle='#FFFDF7';q.fillRect(0,0,2.5*U,5);const S=SN.rng('ch');q.strokeStyle='rgba(140,115,95,.4)';q.lineWidth=.7;for(let r=0;r<6;r++)for(let i=0;i<5;i++)if(S()<.6){rr(q,2+i*17+(r%2)*6,7+r*7.4,15,6,1);q.stroke()}art(q,17,9,51,30,0,'#D9A62E')});
  /* books over the desk */
  for(const[z,a,w]of[[64,24.3,2.5],[84,24.8,2.1]]){boardShade(x,a+.05,z,w);box(x,a,0,z,w,.34,2.4,{c:'#A8683A'})}const S=SN.rng('books'),C=['#C2433C','#2FA3BF','#F2B632','#2F9E62','#7C5BC2','#F1E3BE','#E9702F','#2E6FD0'];
  for(const[z,a,b]of[[66.4,24.4,25.75],[86.4,25.6,26.8]])for(let i=a;i<b;){const w=.09+S()*.08;box(x,i,.04,z,w,.24,10+S()*5,{c:C[Math.floor(S()*8)],lw:.6});i+=w+.01}
  const g=P(26.3,.2,66.4);ball(x,g[0],g[1]-7,6,'#3FA7D6');el(x,g[0]-1,g[1]-8,2.6,2,'#7DC36A');el(x,g[0]+2.6,g[1]-4.8,1.7,1.4,'#7DC36A');x.beginPath();x.moveTo(g[0]-3,g[1]);x.lineTo(g[0]+3,g[1]);line(x,'#8A5A3A',2);
  vase(x,25.1,.18,86.4,'#2FA3BF',['#FFFFFF','#FFD34E','#FFFFFF'],{h:7,s:.6,w:1});
  /* a hanging plant in the corner */
  const p=P(27.55,.2,86);x.beginPath();x.moveTo(p[0],p[1]-18);x.lineTo(p[0]-5,p[1]);x.moveTo(p[0],p[1]-18);x.lineTo(p[0]+5,p[1]);line(x,'#8A5A3A',.9);for(let i=0;i<9;i++){const k=(i-4)*2.2,l=12+((i*5)%9)*1.6;x.beginPath();x.moveTo(p[0]+k*.5,p[1]);x.quadraticCurveTo(p[0]+k*1.6,p[1]-4,p[0]+k*1.5,p[1]+l);line(x,'#3C9546',1);for(let j=1;j<4;j++)el(x,p[0]+k*1.5+(j%2?1.4:-1.4),p[1]+l*j/3,2.1,1.5,j%2?'#58B95A':'#7CCB68',.5)}cyl(x,27.55,.2,84,.12,7,.17,{c:'#FFFFFF'})}

/* daylight on the floor */
const light=x=>{foot(x);sun(x,14.8,2.7,3.3,3.6,.7,3,1);sun(x,6.6,1.6,2.1,3.2,.6,2,1);sun(x,1.4,1.2,3.4,1.9,.7,2,0);sun(x,2.3,9.6,3,1.9,.6,2,0);sun(x,1.4,16.3,2.8,1.8,.4,2,0)};

/* what its furniture looks like, as far as it is not the usual (keys: ARCHITECTURE 5) */
SN.furn.skins('villa',{corner:{on:'spoons'},ctr2:{on:'bread',parts:[3]},ctr3:{on:'toaster'},ctr4:{on:'board',parts:[0,3,0]},
  bed2:{q:'#F59A3C',k:'stripes',look:1},night1:{on:'ball',lamp:'#F2B632'},ns1:{on:'books'},
  lplant:{c:'#2FA3BF',look:'palm',wide:.8},palm:{c:'#FFFFFF',look:'palm'},nplant:{c:'#F2B632',look:'sun'},bplant:{c:'#58C1B4',look:'big'},
  bbin:{c:'#58C1B4'},hbin:{c:'#E9702F'},
  win1:{pane:[14.35,17.65,35,93],at:16.1,foot:45,cur:22},win2:{pane:[5.9,8,51,93],at:7.46,top:13,tape:'#E3452F'},win3:{pane:[16.1,17.9,54,94],at:16.6,top:13,tape:'#F2A93B'}});

SN.shell.add('villa',{kerb:{side:'#EFE7DA',right:'#D3C6B4',top:'#FFFDF7',line:'#8E7F78'},
  steps:()=>[sea,beach,lawn,grass,terrace,pool,terraceBack,terraceMid,terraceFront,path,bedsLeft,bedsRight,gate,car,patio,play,trees,...floors(FLOOR),rugsA,rugsB,wallLeft,wallRight,edges,windowsLeft,windowsRight,wallThings,chimney,light,kerbShade,...shades]});
})(globalThis.SN=globalThis.SN||{});
