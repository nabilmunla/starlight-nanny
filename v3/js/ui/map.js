/* The page of the houses with its four postcards, the present of a finished house, the invitation to the next one and the way there,
   "to be continued". DESIGN 8 and 10.
   A postcard is painted 342 x 150: sky, a view, the house standing in the game's own angle, something close by in front. The name lies on
   it as text of the page. A house that is not out yet lies under tracing paper; one corner of it is turned up. */
(function(SN){'use strict';
const T=SN.t,B=SN.screens,{el,card,btn,head,art,show,chip,star,glint,big,sum,trunk}=B.kit,TAU=Math.PI*2,W=342,H=150;
const{lt,dk,al,grad,poly,rr,box,onL,onR}=SN.iso,K=SN.kit,P=SN.P;

/* ---------- brushes of the postcards ---------- */
const sky=(x,...s)=>{x.fillStyle=grad(x,[0,0],[0,H],...s);x.fillRect(0,0,W,H)};
const sun=(x,X,Y,r,c,a)=>{const g=x.createRadialGradient(X,Y,r*.2,X,Y,r*5);g.addColorStop(0,al(c,a||.9));g.addColorStop(1,al(c,0));x.fillStyle=g;x.fillRect(0,0,W,H);x.beginPath();x.arc(X,Y,r,0,TAU);x.fillStyle='#FFFBE4';x.fill()};
const hill=(x,c,...p)=>{x.beginPath();x.moveTo(-5,H+5);x.lineTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],m=(a[0]+b[0])/2;x.bezierCurveTo(m,a[1],m,b[1],b[0],b[1])}x.lineTo(W+5,H+5);x.closePath();x.fillStyle=c;x.fill()};
const cloud=(x,X,Y,s,c)=>{x.beginPath();for(const[a,b,r]of[[-15,1,6],[-6,-3,9],[5,-5,10],[14,0,7]]){x.moveTo(X+(a+r)*s,Y+b*s);x.arc(X+a*s,Y+b*s,r*s,0,TAU)}x.rect(X-16*s,Y-1*s,31*s,8*s);x.fillStyle=c;x.fill()};
/* on the two sides of a box one sees: n windows a row, r rows; c lit panes */
const panes=(q,w,h,n,r,c,o={})=>{const g=o.gap||4,a=(w-g)/n-g,b=(h-g)/r-g;for(let j=0;j<r;j++)for(let i=0;i<n;i++){const u=g+i*(a+g),v=g+j*(b+g);q.fillStyle=typeof c==='function'?c(i,j):c;q.fillRect(u,v,a,b);if(o.edge){q.strokeStyle=o.edge;q.lineWidth=1.1;q.strokeRect(u,v,a,b)}q.fillStyle='rgba(255,255,255,.35)';q.fillRect(u+a*.12,v,a*.22,b)}};
const block=(x,X,Y,Z,w,d,h,o,left,right)=>{box(x,X,Y,Z,w,d,h,o);if(left)onL(x,X,Y+d,Z,h,q=>left(q,w*K.U,h));if(right)onR(x,X+w,Y+d,Z,h,q=>right(q,d*K.U,h))};
/* the ground plan of the game, its corner at X,Y, s times as large */
const plan=(x,X,Y,s,fn)=>{x.save();x.translate(X,Y);x.scale(s,s);fn();x.restore()};

const VIEW={
/* white walls over a warm sea, mimosa in the wind */
villa(x){sky(x,[0,'#2E9BE0'],[.42,'#A6E2F6'],[.5,'#DDF6F7'],[1,'#DDF6F7']);sun(x,96,24,10,'#FFF3B0',.8);cloud(x,150,26,.8,'#FFFFFF');cloud(x,40,42,.55,'rgba(255,255,255,.85)');
  hill(x,'#8CC5D8',[-5,66],[60,58],[130,67],[210,60],[347,66]);
  x.fillStyle=grad(x,[0,66],[0,H],[0,'#1C86C4'],[.45,'#35B7D8'],[.8,'#7FE3E2']);x.fillRect(0,66,W,H);x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.1;x.beginPath();const R=SN.rng('card sea');for(let i=0;i<44;i++){const X=R()*W,Y=70+R()*62,l=4+R()*9;x.moveTo(X,Y);x.quadraticCurveTo(X+l/2,Y-2.4,X+l,Y)}x.stroke();
  x.fillStyle='rgba(255,248,205,.55)';for(let i=0;i<14;i++)x.fillRect(96-12+((i*7)%22),68+i*3.4,6+i%4*3,1.2);
  for(const[X,Y,s,c]of[[62,78,1,'#FF7A45'],[126,72,.6,'#FFFFFF']]){x.save();x.translate(X,Y);x.scale(s,s);poly(x,[[-1,-22],[-1,-3],[-11,-3]]);x.fillStyle='#FFFFFF';x.fill();poly(x,[[1,-19],[1,-3],[11,-3]]);x.fillStyle=c;x.fill();poly(x,[[-13,-1],[14,-1],[9,5],[-9,5]],1);x.fillStyle='#8A4A2A';x.fill();x.restore()}
  /* the headland */hill(x,'#F6E2AE',[-5,150],[96,150],[150,128],[215,107],[347,96]);x.save();x.translate(0,4);hill(x,'#8FCB5C',[-5,152],[118,152],[168,127],[232,107],[347,95]);x.restore();
  plan(x,252,66,.56,()=>{K.palm(x,-1.6,2.8,84,1.15,3);
    K.quad(x,-2.4,5.4,5.6,9.6,'#F4ECDA',3);K.quad(x,-1.7,6,3.6,8.9,'#FFFFFF',5);K.quad(x,-1.35,6.3,3.25,8.6,'#46C8E6',4);K.segs(x,[[-.6,7,.7,7.3],[1,7.9,2.4,7.7],[.6,6.7,1.8,6.8]],'rgba(255,255,255,.85)',1.4);
    const glass=(q,w,h)=>panes(q,w,h,3,1,'#6CC6E6',{gap:5,edge:'#3D7C97'});
    block(x,0,0,0,5,5,44,{c:'#FFFDF6',right:'#E6DCCB'},glass,glass);box(x,-.35,-.35,44,5.7,5.7,5,{c:'#EE7F3E',top:'#F79C5C'});
    block(x,.5,.4,49,3.4,3.2,36,{c:'#FFFDF6',right:'#E6DCCB'},(q,w,h)=>panes(q,w,h,2,1,'#6CC6E6',{gap:6,edge:'#3D7C97'}),(q,w,h)=>panes(q,w,h,2,1,'#6CC6E6',{gap:6,edge:'#3D7C97'}));box(x,.15,.05,85,4.1,3.9,5,{c:'#EE7F3E',top:'#F79C5C'});
    onL(x,-.2,5.35,40,9,q=>{for(let i=0;i<14;i++){q.fillStyle=i%2?'#FFFFFF':'#FFC83A';q.fillRect(i*13.4,0,13.4,9)}});
    K.parasol(x,4.7,7.6,34,'#EF5F4A','#FFFFFF',1.2);K.palm(x,6.4,4.4,78,1.05,4);K.bush(x,...P(6.4,1.2),16,'#4FAE4E',3);K.bush(x,...P(5.6,6),10,'#F07AA6',5)});
  /* mimosa close by */const twig=(X,Y,a,l)=>{x.save();x.translate(X,Y);x.rotate(a);x.strokeStyle='#6E8F3A';x.lineWidth=1.6;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.5,-6,l,2);x.stroke();for(let i=0;i<9;i++){const u=(i+1)/10;K.leaf(x,l*u,-4*Math.sin(u*3),l*u+8,(i%2?-13:11)-4*u,2.2,'#7FB04A',0,0)}
    for(let i=0;i<17;i++){const u=.2+i/21,r=3.1+(i*7%4)*.5,s=i%3-1;K.ball(x,l*u+s*2,s*7+(i%2?-4:3),r,'#FFD21F',1);x.beginPath();x.arc(l*u+s*2,s*7+(i%2?-4:3),r,0,TAU);x.strokeStyle='#D69A0A';x.lineWidth=.6;x.stroke()}x.restore()};
  twig(-8,14,.34,72);twig(8,-10,.5,58)},

/* forty floors up, the clouds lie below */
penthouse(x){sky(x,[0,'#3B3F93'],[.3,'#8A5BB0'],[.55,'#F0808A'],[.78,'#FFB56E'],[1,'#FFE0A0']);sun(x,118,84,15,'#FFE9A8',.95);const R=SN.rng('card stars');x.fillStyle='#FFFFFF';for(let i=0;i<34;i++){x.globalAlpha=.35+R()*.6;x.beginPath();x.arc(R()*W,R()*44,.5+R()*.8,0,TAU);x.fill()}x.globalAlpha=1;
  /* the town in three depths, windows lit */for(const[c,y,n,w,l]of[['#D9728F',112,17,24,0],['#96508F',124,14,30,.4],['#5A397C',137,12,34,.8]]){for(let i=0;i<n;i++){const X=i*W/n+R()*6-6,h=12+R()*34,b=w*(.7+R()*.4);x.fillStyle=c;x.fillRect(X,y-h,b,H);if(R()<.4)x.fillRect(X+b/2-1,y-h-9,2,10);if(l){x.fillStyle=`rgba(255,220,130,${l})`;for(let a=0;a<b-6;a+=5)for(let q=0;q<h+16;q+=6)if(R()<.4)x.fillRect(X+3+a,y-h+4+q,2.2,3)}}}
  cloud(x,64,132,1.5,'rgba(255,214,200,.9)');cloud(x,150,139,1.7,'rgba(255,226,206,.95)');cloud(x,14,146,1.6,'rgba(255,232,214,.95)');
  plan(x,250,48,.62,()=>{const lit=(i,j)=>(i*3+j*5)%7<3?'#FFD98A':(i+j)%4?'#7FA6D6':'#A9C4E8';
    block(x,-1,-1,-260,6.4,6.4,256,{c:'#F4EEF6',right:'#A98FC0'},(q,w,h)=>panes(q,w,h,6,9,lit,{gap:3}),(q,w,h)=>panes(q,w,h,6,9,(i,j)=>lit(j,i),{gap:3}));
    box(x,-1.3,-1.3,-4,7,7,6,{c:'#FFFFFF',right:'#CDB7DA',top:'#E9D2B4'});
    K.tree(x,-.4,4.9,13,'#3F9A5C',3,'#FFB3C6');
    const glow=(q,w,h)=>{panes(q,w,h,4,1,'#FFE29A',{gap:3,edge:'#B98232'});q.fillStyle='rgba(255,150,60,.35)';q.fillRect(0,h*.62,w,h*.38);q.fillStyle='#7A3F6A';for(const a of[.3,.72]){q.beginPath();q.arc(w*a,h*.46,4,0,TAU);q.fill();q.fillRect(w*a-4.5,h*.55,9,h*.45)}};
    block(x,-.3,-.6,2,4.3,4.1,40,{c:'#FFF4E0',right:'#E8C9B4'},glow,glow);box(x,-.7,-1,42,5.1,4.9,5,{c:'#FFFFFF',right:'#D8BFE0',top:'#F2DDE8'});
    /* a pool on the roof as well */plan(x,0,-47,1,()=>{K.quad(x,.1,-.3,3.7,2.3,'#FFFFFF',5);K.quad(x,.4,0,3.4,2,'#46B8E6',4);K.segs(x,[[.9,.6,2.1,.6],[1.6,1.3,2.9,1.2]],'rgba(255,255,255,.85)',1.3);for(const[a,b,r]of[[-.4,-.7,6],[.5,-.75,7],[1.5,-.75,6],[2.5,-.75,7],[3.5,-.7,6]])K.bush(x,...P(a,b),r,'#4FA868',a+5);K.parasol(x,1.2,3.1,20,'#F2706B','#FFFFFF',.8)});
    /* lamps on a line, a deck chair, the glass of the terrace */x.strokeStyle='#5A3A6A';x.lineWidth=1.4;for(const[a,b]of[[5.3,-.6],[5.3,5.3],[-.6,5.3]]){x.beginPath();x.moveTo(...P(a,b,2));x.lineTo(...P(a,b,40));x.stroke()}
    const line=(a,b)=>{const p=P(...a,40),q=P(...b,40),m=[(p[0]+q[0])/2,(p[1]+q[1])/2+13];x.beginPath();x.moveTo(...p);x.quadraticCurveTo(...m,...q);x.strokeStyle='#5A3A6A';x.lineWidth=1;x.stroke();for(let i=1;i<8;i++){const t=i/8,u=1-t,X=u*u*p[0]+2*u*t*m[0]+t*t*q[0],Y=u*u*p[1]+2*u*t*m[1]+t*t*q[1];const g=x.createRadialGradient(X,Y+2,0,X,Y+2,7);g.addColorStop(0,'rgba(255,236,150,.95)');g.addColorStop(1,'rgba(255,200,90,0)');x.fillStyle=g;x.fillRect(X-7,Y-5,14,14);x.beginPath();x.arc(X,Y+2,1.9,0,TAU);x.fillStyle='#FFFBE0';x.fill()}};
    K.lounger(x,4.1,1.4,'#F2706B','y');line([5.3,-.6],[5.3,5.3]);line([5.3,5.3],[-.6,5.3]);
    for(const s of[0,1]){const a=s?P(5.6,5.6,2):P(-1.2,5.6,2),b=s?P(5.6,-1.2,2):P(5.6,5.6,2);poly(x,[a,b,[b[0],b[1]-10],[a[0],a[1]-10]]);x.fillStyle='rgba(205,235,250,.38)';x.fill();x.strokeStyle='#FFFFFF';x.lineWidth=1.3;x.stroke()}});
  cloud(x,206,143,1.25,'rgba(255,240,226,.97)');cloud(x,322,146,1.4,'rgba(255,240,226,.97)')},

/* one warm house in all that white */
chalet(x){sky(x,[0,'#2F6FC4'],[.42,'#8DBBEC'],[.7,'#FFCFC4'],[1,'#FFE3CE']);
  /* the white mountain */hill(x,'#B9CFEA',[-5,92],[50,74],[104,86],[170,70],[260,84],[347,70]);
  const top=()=>{x.beginPath();x.moveTo(20,122);x.bezierCurveTo(74,104,100,68,134,30);x.bezierCurveTo(146,15,162,15,174,30);x.bezierCurveTo(206,68,248,102,300,122);x.closePath()};
  top();x.fillStyle=grad(x,[90,20],[210,120],[0,'#FFFFFF'],[.5,'#F2F7FF'],[1,'#BCD3F0']);x.fill();x.save();top();x.clip();x.fillStyle='rgba(120,155,215,.42)';poly(x,[[154,20],[161,44],[149,66],[161,88],[143,126],[193,126],[179,92],[168,58]],8);x.fill();poly(x,[[170,25],[180,58],[202,84],[198,126],[310,126],[240,74]],10);x.fill();x.fillStyle='rgba(255,205,190,.45)';poly(x,[[20,122],[82,80],[132,30],[142,24],[122,62],[98,98],[62,122]],9);x.fill();x.restore();top();x.strokeStyle='rgba(110,145,205,.6)';x.lineWidth=1.1;x.stroke();
  hill(x,'#DDEBFA',[-5,112],[80,104],[170,116],[250,102],[347,108]);
  const fir=(X,Y,s,c)=>{x.fillStyle='#6A4630';x.fillRect(X-1.6*s,Y-3*s,3.2*s,6*s);for(let i=0;i<4;i++){const y=Y-2*s-i*8*s,w=(13-i*2.7)*s;poly(x,[[X,y-14*s],[X+w,y],[X-w,y]],1.4*s);x.fillStyle=i%2?lt(c,.07):c;x.fill();poly(x,[[X,y-14*s],[X+w*.5,y-7*s],[X+w*.1,y-8.6*s],[X-w*.24,y-5.6*s],[X-w*.62,y-5*s]],1*s);x.fillStyle='#FFFFFF';x.fill()}};
  for(const[X,Y,s]of[[14,116,.8],[34,112,.62],[52,115,.74],[178,116,.66],[196,112,.8],[330,110,.9],[312,106,.7]])fir(X,Y,s,'#2F6B62');
  /* the lift */x.strokeStyle='#5C6B88';x.lineWidth=1;x.beginPath();x.moveTo(-5,64);x.quadraticCurveTo(70,62,150,22);x.stroke();for(const[X,Y]of[[24,63],[66,57],[106,43]]){x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y+8);x.stroke();rr(x,X-6,Y+8,12,6,2);x.fillStyle='#E2403F';x.fill();x.fillStyle='#8E1F2A';x.fillRect(X-6,Y+13,12,2)}
  hill(x,'#FFFFFF',[-5,128],[90,122],[180,130],[270,116],[347,122]);x.fillStyle=grad(x,[0,116],[0,H],[0,'rgba(170,200,240,0)'],[1,'rgba(150,185,235,.55)']);x.fillRect(0,116,W,40);
  plan(x,254,78,.58,()=>{K.blot(x,3,2.6,3.8,.16);const w=6.8,d=3.5,h=48,log=(q,w,h)=>{q.fillStyle='rgba(90,45,20,.38)';for(let v=7;v<h;v+=7)q.fillRect(0,v,w,1.3)},warm=(q,u,v,w,h)=>{q.fillStyle='#2F6B52';q.fillRect(u-8,v-1,7,h+2);q.fillRect(u+w+1,v-1,7,h+2);q.fillStyle='#FFFFFF';q.fillRect(u-2,v-2,w+4,h+4);q.fillStyle=grad(q,[0,v],[0,v+h],[0,'#FFF2A8'],[1,'#FFB63E']);q.fillRect(u,v,w,h);q.fillStyle='#A8683A';q.fillRect(u+w/2-.8,v,1.6,h);q.fillRect(u,v+h/2-.8,w,1.6)};
    box(x,-.15,-.15,0,w+.3,d+.3,9,{c:'#B7AEB2'});
    block(x,0,0,9,w,d,h,{c:'#D0924F',right:'#A86A38'},(q,w,h)=>{log(q,w,h);warm(q,24,13,32,22);q.fillStyle='#5A2F1A';rr(q,96,8,34,h-8,3);q.fill();q.fillStyle='#8E4A28';rr(q,99,11,28,h-11,2);q.fill();q.fillStyle='#FFE08A';q.fillRect(106,14,14,9);q.beginPath();q.arc(113,30,5,0,TAU);q.strokeStyle='#2F8A56';q.lineWidth=3;q.stroke();q.fillStyle='#E2403F';q.fillRect(111.4,33,3.2,4);warm(q,174,13,32,22)},(q,w,h)=>{log(q,w,h);warm(q,16,13,28,20);warm(q,76,13,28,20)});
    /* gable towards us, the ridge runs away from it; a balcony with flowers under the ridge */const z=57,r=66,lo=-3,m=w/2,A=P(0,d,z),C=P(w,d,z),D=P(m,d,z+r);poly(x,[A,C,D]);x.fillStyle=grad(x,[A[0],0],[C[0],0],[0,'#E2A862'],[1,'#C4844A']);x.fill();x.strokeStyle='#4A2A18';x.lineWidth=1;x.stroke();
    x.save();poly(x,[A,C,D]);x.clip();onL(x,0,d,z,r,q=>{q.strokeStyle='rgba(90,45,20,.35)';q.lineWidth=1.2;q.beginPath();for(let u=8;u<240;u+=9){q.moveTo(u,0);q.lineTo(u,r)}q.stroke();q.fillStyle='#FFFFFF';q.fillRect(90,20,50,46);q.fillStyle='#FFD86A';q.fillRect(93,23,44,43);q.fillStyle='#A8683A';q.fillRect(113.6,23,2.8,43)});x.restore();
    block(x,1.7,d,z-4,3.4,.7,13,{c:'#A8683A',top:'#C98A50'},q=>{for(let i=0;i<13;i++){q.fillStyle=['#E2403F','#FF8FA8','#FFFFFF'][i%3];q.beginPath();q.arc(5+i*8.8,1.5,4.6,0,TAU);q.fill()}q.fillStyle='rgba(60,25,10,.45)';for(let i=0;i<9;i++)q.fillRect(8+i*12,6,3,6)});
    box(x,4.7,.5,z+4,.8,.8,48,{c:'#A9A2A6',top:'#FFFFFF'});
    const f=d+.8,E=[P(m,f,z+r+3),P(w+.8,f,z+lo),P(w+.8,-.7,z+lo),P(m,-.7,z+r+3)],F=P(-.8,f,z+lo),low=(p,n)=>[p[0],p[1]+n];
    x.strokeStyle='#8EA9CC';x.lineWidth=1;poly(x,[E[0],F,P(-.8,-.7,z+lo),E[3]],3);x.fillStyle='#E4EEFA';x.fill();x.stroke();poly(x,E,3);x.fillStyle=grad(x,E[0],E[2],[0,'#FFFFFF'],[1,'#C9DCF4']);x.fill();x.stroke();poly(x,[E[1],E[2],low(E[2],7),low(E[1],7)],2);x.fillStyle='#EEF5FD';x.fill();x.stroke();
    poly(x,[E[0],E[1],low(E[1],8),low(E[0],10),low(F,8),F],3);x.fillStyle='#FFFFFF';x.fill();x.stroke();
    x.strokeStyle='#CFE8FF';x.lineWidth=2.4;x.lineCap='round';x.beginPath();for(let i=1;i<12;i++){const t=i/12,X=E[1][0]+(E[2][0]-E[1][0])*t,Y=E[1][1]+(E[2][1]-E[1][1])*t+7;x.moveTo(X,Y);x.lineTo(X,Y+3+(i*5%4)*2)}x.stroke();
    /* smoke */const s=P(5.1,.9,z+56);for(let i=0;i<6;i++){x.beginPath();x.arc(s[0]+Math.sin(i*.9)*6+i*3.4,s[1]-i*11,5+i*1.9,0,TAU);x.fillStyle=`rgba(255,255,255,${.85-i*.12})`;x.fill()}
    /* light on the snow before the windows */for(const[a,b]of[[1.2,4.4],[5.6,4.4],[7.5,1.5]]){const p=P(a,b),g=x.createRadialGradient(p[0],p[1]+6,2,p[0],p[1]+6,26);g.addColorStop(0,'rgba(255,205,110,.6)');g.addColorStop(1,'rgba(255,205,110,0)');x.fillStyle=g;x.fillRect(p[0]-26,p[1]-20,52,52)}});
  /* a snowman who smiles too much */x.save();x.translate(176,139);const ball=(Y,r)=>{x.beginPath();x.arc(0,Y,r,0,TAU);x.fillStyle=grad(x,[-r,Y-r],[r,Y+r],[0,'#FFFFFF'],[1,'#C3D8F2']);x.fill();x.strokeStyle='#8EA9CC';x.lineWidth=.9;x.stroke()};ball(-8,11);ball(-24,7.6);x.fillStyle='#2B3350';for(const[a,b]of[[-2.6,-26],[2.4,-26],[0,-12],[0,-7]]){x.beginPath();x.arc(a,b,1,0,TAU);x.fill()}poly(x,[[0,-24.6],[9,-22.6],[0,-22.4]]);x.fillStyle='#FF8A2E';x.fill();x.beginPath();x.arc(0,-23.4,3.8,.4,2.4);x.strokeStyle='#2B3350';x.lineWidth=1;x.stroke();x.fillStyle='#2B3350';x.fillRect(-8,-32,16,2.4);x.fillRect(-5,-40,10,9);x.fillStyle='#E2403F';x.fillRect(-5,-34,10,2.4);rr(x,-7,-19.4,14,3.6,1.8);x.fill();x.fillRect(3,-18,3.4,9);x.restore();
  fir(142,140,1,'#2A6158');const R=SN.rng('card snow');x.fillStyle='#FFFFFF';for(let i=0;i<70;i++){x.globalAlpha=.5+R()*.5;x.beginPath();x.arc(R()*W,R()*H,.6+R()*1.5,0,TAU);x.fill()}x.globalAlpha=1},

/* a small door in a high wall, and behind it all this */
court(x){sky(x,[0,'#3F9FCB'],[.35,'#A8DCE4'],[.6,'#FFE3AE'],[1,'#F9CB86']);sun(x,86,48,11,'#FFE7A0',.95);
  /* roofs and domes of the old town */const dome=(X,Y,r,c)=>{x.fillStyle=dk(c,.12);x.fillRect(X-r,Y,r*2,40);x.beginPath();x.moveTo(X-r,Y);x.bezierCurveTo(X-r*1.15,Y-r*.9,X-r*.3,Y-r*1.1,X,Y-r*1.7);x.bezierCurveTo(X+r*.3,Y-r*1.1,X+r*1.15,Y-r*.9,X+r,Y);x.closePath();x.fillStyle=grad(x,[X-r,0],[X+r,0],[0,lt(c,.4)],[.5,c],[1,dk(c,.25)]);x.fill();x.fillStyle='#FFD34E';x.fillRect(X-.8,Y-r*1.7-6,1.6,7);x.beginPath();x.arc(X,Y-r*1.7-7,1.8,0,TAU);x.fill()};
  for(const[X,Y,w,c]of[[-4,92,40,'#E8B98C'],[30,98,34,'#F4DDBE'],[96,90,36,'#E6A98A'],[128,98,40,'#F4DDBE'],[172,90,32,'#E8B98C']]){x.fillStyle=c;x.fillRect(X,Y,w,40);x.fillStyle='rgba(120,60,50,.4)';for(let i=0;i<3;i++)x.fillRect(X+6+i*w/3.4,Y+8,4,7)}
  dome(66,92,17,'#2FA9A8');dome(154,88,12,'#3F8FCB');
  const cy=(X,Y,h)=>{x.beginPath();x.moveTo(X,Y-h);x.bezierCurveTo(X+8,Y-h*.5,X+7,Y,X,Y);x.bezierCurveTo(X-7,Y,X-8,Y-h*.5,X,Y-h);x.fillStyle=grad(x,[X-6,0],[X+6,0],[0,'#5BA055'],[1,'#2C6444']);x.fill()};cy(110,112,50);cy(120,114,38);cy(16,114,44);
  /* the wall */const y0=64;x.fillStyle=grad(x,[0,y0],[0,H],[0,'#F6D9A6'],[1,'#DDA96A']);x.beginPath();x.moveTo(-5,104);x.lineTo(188,104);x.lineTo(188,y0-22);x.lineTo(332,y0-22);x.lineTo(332,104);x.lineTo(350,104);x.lineTo(350,H+5);x.lineTo(-5,H+5);x.closePath();x.fill();x.strokeStyle='#A8713A';x.lineWidth=1;x.stroke();
  const tile=(X,Y,w)=>{for(let i=0;i<w/8;i++){x.fillStyle=i%2?'#1F8E94':'#FFFFFF';x.fillRect(X+i*8,Y,8,8);x.fillStyle=i%2?'#FFD34E':'#1F5FA0';poly(x,[[X+i*8+4,Y+1],[X+i*8+7,Y+4],[X+i*8+4,Y+7],[X+i*8+1,Y+4]]);x.fill()}x.strokeStyle='#8A5A2A';x.lineWidth=.8;x.strokeRect(X,Y,w,8)};
  tile(-4,106,192);tile(332,106,16);tile(188,y0-20,144);x.fillStyle='rgba(130,75,30,.16)';for(const[X,Y,w]of[[20,122,30],[70,132,24],[124,124,26],[196,60,18],[312,70,14]]){x.fillRect(X,Y,w,1.6);x.fillRect(X+5,Y+5,w*.7,1.6)}
  /* the arch; through it garden, fountain, evening light */const X=260,g=(r,t,b=H+4)=>{x.beginPath();x.moveTo(X-r,b);x.lineTo(X-r,92);x.bezierCurveTo(X-r*1.12,70,X-r*.42,62,X,t);x.bezierCurveTo(X+r*.42,62,X+r*1.12,70,X+r,92);x.lineTo(X+r,b);x.closePath()};
  g(56,54);x.fillStyle='#1F8E94';x.fill();x.strokeStyle='#0E5A66';x.lineWidth=1.2;x.stroke();for(let i=0;i<9;i++)for(const s of[-1,1]){x.beginPath();x.arc(X+s*51.5,96+i*7,1.9,0,TAU);x.fillStyle=i%2?'#FFD34E':'#FFFFFF';x.fill()}g(47,61);x.fillStyle='#FFF1CF';x.fill();x.save();g(43,64);x.clip();
  x.fillStyle=grad(x,[0,54],[0,H],[0,'#FFF0B4'],[.45,'#FFD98A'],[.6,'#F6DDA8'],[1,'#EFC98C']);x.fillRect(X-50,40,100,120);K.bush(x,X-34,94,17,'#4C9E54',7);K.bush(x,X+35,93,18,'#4C9E54',8);K.bush(x,X-10,96,10,'#6CB85E',9);K.bush(x,X+13,96,10,'#6CB85E',10);
  for(const[a,b,c]of[[-38,90,'#F0567E'],[-28,98,'#FFFFFF'],[30,88,'#F0567E'],[40,97,'#FFFFFF'],[-12,94,'#FFC83A'],[14,93,'#FFC83A']])K.flower(x,X+a,b,c,3.4);
  for(let i=0;i<5;i++)for(let j=-4;j<5;j++){if((i+j)%2)continue;const a=104+i*i*2.2,b=104+(i+1)*(i+1)*2.2,u=.5+i*.13,v=.5+(i+1)*.13;poly(x,[[X+j*11*u*1.6,a],[X+(j+1)*11*u*1.6,a],[X+(j+1)*11*v*1.6,b],[X+j*11*v*1.6,b]]);x.fillStyle='rgba(47,163,160,.5)';x.fill()}
  x.fillStyle='rgba(90,50,30,.25)';x.beginPath();x.ellipse(X,129,31,6,0,0,TAU);x.fill();const bowl=(y,r,h)=>{x.beginPath();x.ellipse(X,y,r,r*.24,0,0,Math.PI);x.bezierCurveTo(X-r*.8,y+h,X-r*.3,y+h,X-r*.2,y+h);x.lineTo(X+r*.2,y+h);x.bezierCurveTo(X+r*.3,y+h,X+r*.8,y+h,X+r,y);x.fillStyle=grad(x,[X-r,0],[X+r,0],[0,'#FFFFFF'],[1,'#BFD8D6']);x.fill();x.strokeStyle='#5E8C8E';x.lineWidth=.8;x.stroke();x.beginPath();x.ellipse(X,y,r,r*.24,0,0,TAU);x.fillStyle='#46C8D8';x.fill();x.strokeStyle='#FFFFFF';x.lineWidth=1.6;x.stroke()};
  bowl(118,28,13);x.fillStyle='#E8F4F2';x.fillRect(X-3,96,6,22);bowl(97,14,8);x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=1.5;x.lineCap='round';for(const s of[-1,1])for(const[a,b]of[[9,97],[22,118]]){x.beginPath();x.moveTo(X,84-(a-9)*.1);x.quadraticCurveTo(X+s*a*.6,74+(b-97)*.4,X+s*a,b);x.stroke()}
  x.restore();
  /* the two leaves of the gate stand open, lanterns burn */for(const s of[-1,1]){poly(x,[[X+s*43,80],[X+s*64,86],[X+s*64,H+4],[X+s*43,H+4]]);x.fillStyle=grad(x,[X+s*43,0],[X+s*64,0],[0,'#6E3A1E'],[1,'#A8612F']);x.fill();x.strokeStyle='#3E1C0C';x.lineWidth=1.1;x.stroke();x.fillStyle='#FFD34E';for(let j=0;j<5;j++)for(const k of[48,54,60]){x.beginPath();x.arc(X+s*k,94+j*12+(k-43)*.25,1.2,0,TAU);x.fill()}
    const L=X+s*66,q=x.createRadialGradient(L,66,1,L,66,22);q.addColorStop(0,'rgba(255,214,110,.85)');q.addColorStop(1,'rgba(255,190,80,0)');x.fillStyle=q;x.fillRect(L-22,44,44,44);poly(x,[[L-4,60],[L+4,60],[L+5,70],[L,75],[L-5,70]],1);x.fillStyle='#FFE99A';x.fill();x.strokeStyle='#7A4A12';x.lineWidth=1.2;x.stroke();poly(x,[[L-5,60],[L,54],[L+5,60]]);x.fillStyle='#B9812A';x.fill();x.stroke()}
  /* the peacock with a title, on the wall */x.save();x.translate(158,104);x.lineWidth=2.4;x.lineCap='round';for(let i=0;i<9;i++){const a=2.1+i*.13,l=44-Math.abs(i-4)*1.5,c=Math.cos(a)*l*.9,d=Math.sin(a)*l*.62;x.strokeStyle=i%2?'#1F9E7A':'#2FB48A';x.beginPath();x.moveTo(-3,-9);x.quadraticCurveTo(c*.5-4,d*.2-4,c,d);x.stroke();x.beginPath();x.ellipse(c,d,3.4,2.5,a,0,TAU);x.fillStyle='#FFD34E';x.fill();x.beginPath();x.ellipse(c,d,1.9,1.4,a,0,TAU);x.fillStyle='#1F4FA8';x.fill()}
  x.beginPath();x.moveTo(-9,-7);x.quadraticCurveTo(-6,-15,3,-13);x.quadraticCurveTo(4,-24,7,-27);x.quadraticCurveTo(13,-30,14,-24);x.quadraticCurveTo(10,-20,11,-9);x.quadraticCurveTo(6,1,-3,-1);x.closePath();x.fillStyle=grad(x,[-8,-26],[12,0],[0,'#3FA8F0'],[1,'#173F9E']);x.fill();x.strokeStyle='#0E2A6A';x.lineWidth=.9;x.stroke();poly(x,[[14,-26],[19,-24],[13.6,-23]]);x.fillStyle='#FFB02E';x.fill();x.beginPath();x.arc(10.6,-25.4,1.1,0,TAU);x.fillStyle='#FFFFFF';x.fill();x.strokeStyle='#173F9E';x.lineWidth=1;for(const a of[-3,0,3]){x.beginPath();x.moveTo(9.6,-28);x.lineTo(9+a,-35);x.stroke();x.beginPath();x.arc(9+a,-35.6,1.4,0,TAU);x.fillStyle='#FFD34E';x.fill()}x.restore();
  /* pomegranates close by */const fruit=(X,Y,r,open)=>{K.ball(x,X,Y,r,'#D2263F');x.fillStyle='#A8182F';poly(x,[[X-r*.36,Y+r*.86],[X-r*.5,Y+r*1.5],[X-r*.12,Y+r*1.16],[X,Y+r*1.56],[X+r*.14,Y+r*1.16],[X+r*.5,Y+r*1.48],[X+r*.36,Y+r*.84]]);x.fill();if(open){x.save();x.translate(X+r*.1,Y-r*.02);x.rotate(.3);x.beginPath();x.ellipse(0,0,r*.6,r*.46,0,0,TAU);x.fillStyle='#FFE3C8';x.fill();for(let i=0;i<9;i++){x.beginPath();x.ellipse(Math.cos(i*2.4)*r*.34*(i%3/2+.1),Math.sin(i*2.4)*r*.26*(i%3/2+.1),r*.13,r*.16,i,0,TAU);x.fillStyle=i%2?'#E8274A':'#B80F34';x.fill()}x.restore()}};
  x.strokeStyle='#6A4326';x.lineWidth=2.6;x.lineCap='round';x.beginPath();x.moveTo(-4,6);x.quadraticCurveTo(36,4,70,20);x.moveTo(26,6);x.quadraticCurveTo(34,16,32,26);x.moveTo(54,13);x.quadraticCurveTo(62,20,60,30);x.stroke();for(let i=0;i<15;i++){const u=i/14,X=u*80-2,Y=5+u*u*17;K.leaf(x,X,Y,X+8+(i%3)*3,Y+(i%2?-13:13),3.2,i%3?'#4C9E4A':'#6CB852',i%2?2:-2,1)}
  fruit(31,33,9.5,1);fruit(61,37,7.6);fruit(8,22,7)},

/* nobody knows yet where the next one stands: a road by night, and one lit window at the end of it */
next(x){sky(x,[0,'#1F2F74'],[.45,'#5A5CB4'],[.72,'#F2A08E'],[1,'#FFD79A']);const R=SN.rng('card next');x.fillStyle='#FFFFFF';for(let i=0;i<46;i++){x.globalAlpha=.35+R()*.6;x.beginPath();x.arc(R()*W,R()*70,.5+R()*.9,0,TAU);x.fill()}x.globalAlpha=1;
  hill(x,'#7E73B8',[-5,98],[70,82],[150,96],[236,78],[347,92]);hill(x,'#5A5698',[-5,112],[90,104],[180,112],[262,92],[347,106]);
  plan(x,206,78,.4,()=>{box(x,0,0,0,4,3.4,34,{c:'#4A4080',right:'#3A3068',top:'#5A4E92'});box(x,-.4,-.4,34,4.8,4.2,7,{c:'#3A3068',top:'#6A5CA4'});onL(x,0,3.4,0,34,q=>{q.fillStyle='#FFDF8A';q.fillRect(34,8,22,18)})});sun(x,198,103,2.4,'#FFD97A',.7);
  hill(x,'#3E4A86',[-5,128],[110,122],[230,116],[347,124]);poly(x,[[204,118],[211,118],[190,134],[196,155],[92,155],[150,134]],6);x.fillStyle='#E9C9A8';x.fill();
  for(const[X,Y,s]of[[30,140,1.1],[64,132,.8],[318,138,1.1],[296,128,.7]]){x.beginPath();x.moveTo(X,Y-44*s);x.bezierCurveTo(X+9*s,Y-20*s,X+8*s,Y,X,Y);x.bezierCurveTo(X-8*s,Y,X-9*s,Y-20*s,X,Y-44*s);x.fillStyle='#2A3468';x.fill()}
  /* she is on her way */x.save();x.translate(150,146);trunk(x,0,0,17);x.restore()}
};

/* ---------- a postcard ---------- */
/* the edge: small half rounds all the way round */
function deckle(x,w,h,r){const nx=Math.round((w-4)/(r*2)),ny=Math.round((h-6)/(r*2)),a=(w-4)/nx,b=(h-6)/ny;x.beginPath();x.moveTo(2,2);
  for(let i=0;i<nx;i++)x.arc(2+a*(i+.5),3,a*.42,Math.PI,0,true);for(let i=0;i<ny;i++)x.arc(w-3,2+b*(i+.5),b*.42,-Math.PI/2,Math.PI/2,true);
  for(let i=nx-1;i>=0;i--)x.arc(2+a*(i+.5),h-4,a*.42,0,Math.PI,true);for(let i=ny-1;i>=0;i--)x.arc(3,2+b*(i+.5),b*.42,Math.PI/2,-Math.PI/2,true);x.closePath()}
/* the stamp: number of the house, a postmark over it */
const INKS={next:'#5A5CB4',villa:'#E9702F',penthouse:'#7A3FA8',chalet:'#C2383C',court:'#1F8E94'};
function stamp(x,h){const X=W-46,Y=13,c=INKS[h.id];x.save();x.translate(X+16,Y+19);x.rotate(.06);x.fillStyle='rgba(40,20,40,.3)';x.fillRect(-15,-17.5,33,39);x.fillStyle='#FFFFFF';x.beginPath();x.rect(-16.5,-19.5,33,39);x.fill();for(let i=0;i<7;i++)for(const s of[-1,1]){x.beginPath();x.arc(-14+i*4.7,s*19.5,1.3,0,TAU);x.arc(s*16.5,-16.8+i*5.6,1.3,0,TAU);x.fillStyle='rgba(90,60,90,.35)';x.fill()}
  x.fillStyle=grad(x,[0,-16],[0,16],[0,lt(c,.25)],[1,dk(c,.15)]);x.fillRect(-13,-16,26,32);x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=.9;x.strokeRect(-11,-14,22,28);x.fillStyle='#FFFFFF';x.textAlign='center';x.textBaseline='middle';x.font='900 21px Rubik,"Trebuchet MS",sans-serif';x.fillText(h.n?String(h.n):'?',0,1.5);x.restore();
  x.strokeStyle='rgba(40,30,80,.55)';x.lineWidth=1.3;x.beginPath();x.arc(X-3,Y+30,12.5,0,TAU);x.moveTo(X+6,Y+30);x.arc(X-3,Y+30,9,0,TAU);for(let i=0;i<3;i++){x.moveTo(X-44,Y+25+i*5);for(let j=0;j<3;j++)x.quadraticCurveTo(X-41+j*9.4,Y+22+i*5+(j%2)*6,X-35+j*9.4,Y+25+i*5)}x.stroke()}
function postcard(x,w,h,house){x.scale(w/W,h/H);x.fillStyle='rgba(20,40,60,.28)';x.save();x.translate(0,2);deckle(x,W,H,4);x.fill();x.restore();deckle(x,W,H-1,4);x.fillStyle='#FFFFFF';x.fill();
  const frame=()=>rr(x,8,7.5,W-16,H-17,2),inner=q=>{q.save();q.translate(8,7.5);q.scale((W-16)/W,(H-17)/H);VIEW[house.id](q);q.restore()};
  x.save();frame();x.clip();inner(x);
  if(!house.out){/* under tracing paper: the picture small and enlarged again. Its lower right corner is turned up */const k=.55,c=document.createElement('canvas');c.width=W*k;c.height=H*k;const q=c.getContext('2d');q.scale(k,k);inner(q);
    x.save();poly(x,[[0,0],[W,0],[W,H-62],[W-88,H],[0,H]]);x.clip();x.imageSmoothingQuality='high';x.drawImage(c,0,0,W,H);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;x.beginPath();for(let i=0;i<9;i++){x.moveTo(i*46-30,0);x.lineTo(i*46-66,H)}x.stroke();x.restore();
    x.save();x.translate(2,3);poly(x,[[W-8,H-67],[W-94,H-9],[W-84,H-60]],7);x.fillStyle='rgba(40,40,70,.3)';x.fill();x.restore();poly(x,[[W-4,H-66],[W-92,H-5],[W-82,H-61]],7);x.fillStyle=grad(x,[W-82,H-61],[W-46,H-34],[0,'#FFFFFF'],[.7,'#E3EBF2'],[1,'#B9C8D6']);x.fill();x.strokeStyle='rgba(110,130,155,.6)';x.lineWidth=.9;x.stroke()}
  /* the words lie on the lower left */x.save();x.translate(60,H);x.scale(1,.46);const g=x.createRadialGradient(0,0,20,0,0,190);g.addColorStop(0,'rgba(12,22,48,.62)');g.addColorStop(.55,'rgba(12,22,48,.34)');g.addColorStop(1,'rgba(12,22,48,0)');x.fillStyle=g;x.fillRect(-60,-330,W,330);x.restore();x.restore();
  x.fillStyle='rgba(255,255,255,.18)';poly(x,[[8,7.5],[150,7.5],[70,H-9.5],[8,H-9.5]]);x.fill();stamp(x,house)}
/* with its name, and how many stars of it are won */
function front(to,h,d){const f=el('div','post'+(h.out?'':' later'),null,to);art(f,'view',(x,w,q)=>postcard(x,w,q,h));const n=el('div','name-of',null,f);if(h.n){el('h3',null,T('h2.'+h.id),n);el('p',null,T('place.'+h.id),n)}
  if(h.out){const p=el('p','tally',null,f);art(p,'coin',(x,w,q)=>star(x,w/2,q*.54,w*.42));el('span',null,T('ui.stars',{n:sum(d,h).m,m:h.to-h.from+1}),p)}else el('p','ribbon-of',T('ui.soon'),el('div','corner',null,f));return f}

Object.assign(B,{
  /* go(id): a level that is open was tapped. more: {text,go} the dedication again */
  map(back,go,more){const d=SN.save.d,s=card('map','tall'),list=SN.levels.order;head(s,T('ui.map'));const b=el('div','body',null,s),next=list.find(id=>!d.lv[id]),open=next?SN.houses.of(next):SN.house.id;let here=null;
    for(const h of SN.houses.list){const p=el('section','place',null,b);p.setAttribute('aria-label',T('ui.house',{n:h.n}));front(p,h,d);if(h.id===open)here=p;if(!h.out)continue;const g=el('div','nums',null,p);
      for(let n=h.from;n<=h.to;n++){const id='l'+n,l=d.lv[id],e=btn(String(n),()=>go(id),'num'+(l?' done':id===next?' next':''),g);e.disabled=!l&&id!==next;
        e.setAttribute('aria-label',T('ui.level',{n})+(id in SN.levels?': '+T(id+'.title'):''));if(l)art(e,'mini',(x,w,q)=>star(x,w/2,q*.54,w*.42,null,!l.star))}}
    if(more)btn(more.text,more.go,'btn again',b);
    btn(T('ui.back'),back,'btn big',el('div','foot',null,s));show();if(here)b.scrollTop=here.offsetTop-b.offsetTop-44},

  /* the present of a finished house: an apron and coins (the flow has put them into the save) */
  gift(id,done){const d=SN.save.d,[apron]=SN.tune.wear.apron.find(w=>w[1]===id),s=card('gift','won');head(s,T('ui.gift'));const stage=el('div','stage',null,s);el('i','rays',null,stage);
    art(stage,'hero whole',(x,w,h)=>{const P=SN.people,was=P.outfit;P.outfit={apron,band:d.wear.band};try{big(x,w,h,'dasha',{u:.5,v:.97,size:.94,anim:'cheer',face:'beaming',a:Math.PI*.25})}finally{P.outfit=was}
      for(const[u,v,r]of[[.2,.22,.08],[.8,.18,.1],[.13,.6,.05],[.88,.56,.06]])glint(x,w*u,h*v,h*r)});
    const b=el('div','body',null,s);el('p','verdict',T('wear.'+apron),b);el('p','words',T('h2.'+id),b);chip(b,'money',T('res.coins',{n:SN.tune.gift}),true);
    const f=el('div','foot',null,s);btn(T('ui.wear'),()=>{d.wear.apron=apron;d.seen['w-'+apron]=1;SN.save.write();SN.emit('setting',{k:'wear'});done()},'btn big',f);btn(T('ui.next'),done,'btn',f);show();SN.audio.fx('star')},

  /* a new house is open: its postcard has come */
  invite(id,go,back){const s=card('soon','won');B.open='invite';head(s,T('news.house',{t:T('h2.'+id)}));const b=el('div','body',null,s);el('i','rays',null,b);front(b,SN.houses.list.find(h=>h.id===id),SN.save.d);el('p','words',T('soon.2'),b);
    const f=el('div','foot',null,s);btn(T('ui.pack'),go,'btn big',f);btn(T('ui.back'),back,'btn',f);show();SN.audio.fx('star')},

  /* On the way: Karina and her suitcase before the postcard, a bar that fills while the pictures of the house come and are painted.
     go: "off we go", only the first time; back: as long as nothing has been put away; again: the line was too weak.
     -> tell(0..1), packed(): no way back now, ready(), lost() */
  travel(id,{go,back,again}){const s=card('way');head(s,T('h2.'+id));
    art(s,'scene',(x,w,h)=>{const k=Math.max(w/W,h/H);x.save();x.translate((w-W*k)*.85,(h-H*k)/2);x.scale(k,k);VIEW[id](x);x.restore();trunk(x,w*.4,h*.95,h*.62);big(x,w,h,'dasha',{u:.17,size:.92,anim:'wave',face:'beaming',a:Math.PI*.2})});
    const b=el('div','body',null,s),say=el('p','words',T(go?'way.1':'way.back'),b),bar=el('div','trip',null,b),i=el('i',null,null,bar),f=el('div','foot',null,s),off=go&&btn(T('ui.go'),go,'btn big',f),home=btn(T('ui.back'),back,'btn',f);say.setAttribute('role','status');if(off)off.disabled=true;show();
    const tell=u=>{i.style.transform='scaleX('+SN.clamp(u,0,1)+')'};
    return{tell,packed(){home.remove()},ready(){tell(1);if(off){off.disabled=false;say.textContent=T('way.2')}},
      lost(){say.textContent=T('way.lost');bar.remove();if(off)off.remove();f.prepend(btn(T('ui.again'),again,'btn big',f))}}},

  /* the end of what there is: the next house, not yet to be entered. If nobody has named one yet, a road */
  soon(done){const s=card('soon'),h=SN.houses.list.find(h=>!h.out)||{id:'next'};head(s,T('soon.1'));const b=el('div','body',null,s);front(b,h,SN.save.d);el('p','words',T('soon.2'),b);
    btn(T('ui.map'),done,'btn big',el('div','foot',null,s));show()}
});
})(globalThis.SN=globalThis.SN||{});
