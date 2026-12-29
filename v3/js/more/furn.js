/* Furniture used by several of the houses 5 to 8 (DESIGN 18): bunk hammock deckchair lampstand flagrail patch sacks. Rules as in art/furn-a.js:
 opaque only, every colour a key of the skin with a default. Its brushes, for the houses too: SN.kit.more.
 States: lampstand 'lit' (else dark), sacks 'open' (the hare has been found). Keys: bunk c q q2 k k2 sign, hammock c c2 post plaid, deckchair c c2 wood towel,
 lampstand c, flagrail wash[], patch look 'leaves'|'reds'|'roots'|'pumpkins', sacks c look 'mail'|'coal'|'flour'. */
(function(SN){'use strict';
const{lt,dk,al,grad,poly,rr,el,box,onL,onR,onT,INK}=SN.iso,P=SN.P,F=SN.furn,K=SN.kit,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max,abs=Math.abs;
const{U,smooth,line,prism,cyl,ball,soft,leaf,flower,cush,book,mug,spilt,crumbs,wrap,sock}=K;
const WHI='#FFFFFF',BRK='#6E4A12',GILT='#F2CB66',BRASS='#D9A441',OAK='#C08A52',DW='#4A2C1A',GREY='#8D7F96',ROPE='#E6CFA0',RK='#7A5A34',RED='#D2453B',NAVY='#27466B',GREEN='#2C6B57',LEAF='#6CAE4E',LK='#274F22';
/* === brushes. A path: [x,y], then lines [x,y] or curves [cx,cy,x,y], [cx,cy,dx,dy,x,y] */
const by=(p,l)=>l.map(q=>q.map((v,i)=>v+p[i%2]));
const way=(x,...l)=>{x.beginPath();x.moveTo(...l[0]);for(let i=1;i<l.length;i++){const p=l[i];p.length>4?x.bezierCurveTo(...p):p.length>2?x.quadraticCurveTo(...p):x.lineTo(...p)}};
const fil=(x,c,e,w=.9)=>{x.fillStyle=c;x.fill();if(e)line(x,e,w)},lay=(x,pts,c,l,w)=>{poly(x,pts);fil(x,c,l,w)};
const put=(x,p,rot,s,fn)=>{x.save();x.translate(p[0],p[1]);x.rotate(rot);x.scale(s,s);fn();x.restore()};
const two=(x,e,W,c,w)=>{line(x,e,W);line(x,c,w)},rod=(x,p,e,W,c,w)=>{way(x,...p);two(x,e,W,c,w)};
const sh=(x,l,c,e,w)=>{way(x,...l);x.closePath();if(c){x.fillStyle=c;x.fill()}if(e)line(x,e,w||.9)};
const ro=(x,X,Y,a,b,f=0,t=TAU)=>{x.beginPath();x.ellipse(X,Y,a,b,0,f,t)},bar=(x,c,...r)=>{x.fillStyle=c;x.fillRect(...r)},tub=(x,a,b,c)=>grad(x,[a,0],[b,0],[0,lt(c,.35)],[.5,c],[1,dk(c,.22)]);
const ov=(x,X,Y,a,b,c,e,w=.8,r=0)=>{el(x,X,Y,a,b,c,r);if(e)line(x,e,w)};
/* brass pipe: dark, gold, a light along it. rope: twisted */
const br=(x,p,w=2.2,c='#E0AE4C')=>{way(x,...p);two(x,BRK,w+1.5,c,w);x.save();x.translate(-w*.2,-w*.24);line(x,'#FFF0BE',w*.36);x.restore()};
const rope=(x,p,w=1.6,c=ROPE)=>{way(x,...p);two(x,RK,w+1.3,c,w);x.save();x.setLineDash([1,1.7]);x.lineCap='butt';x.strokeStyle=al(RK,.55);x.lineWidth=w;x.stroke();x.restore()};
/* a piece of cloth with folds [from, over, to]; pat(l,t,r,b) paints on it */
function cl(x,pts,c,folds=[],pat){soft(x,pts);let l=1e9,r=-1e9,t=1e9,b=-1e9;for(const p of pts){l=min(l,p[0]);r=max(r,p[0]);t=min(t,p[1]);b=max(b,p[1])}x.fillStyle=grad(x,[l,t],[l+(r-l)*.7,b],[0,lt(c,.32)],[.45,c],[1,dk(c,.18)]);x.fill();x.save();x.clip();if(pat)pat(l,t,r,b);for(const f of folds){const g=()=>way(x,[f[0],f[1]],[f[2],f[3],f[4],f[5]]);g();line(x,al(dk(c,.55),.5),2.6);x.save();x.translate(-1.7,-.5);g();line(x,al(lt(c,.6),.7),1.3);x.restore()}x.restore();soft(x,pts);line(x,dk(c,.6),1)}
/* loose stripes over a cloth */
const bands=(x,c,s=9,w=3)=>(l,t,r,b)=>{x.beginPath();for(let i=l-(b-t)*.6;i<r+4;i+=s){x.moveTo(i,t);x.quadraticCurveTo(i+(b-t)*.4+3,(t+b)/2,i+(b-t)*.5,b)}line(x,c,w)};
const heap=(x,f,c,s=1,pat)=>{cl(x,[[-23,4],[-17,-7],[-9,-3],[-5,-15],[4,-10],[10,-14],[14,-4],[24,-1],[17,7],[7,2],[1,9],[-8,3],[-14,8]].map(q=>[f[0]+q[0]*s,f[1]+q[1]*s]),c,[[f[0]-3*s,f[1]-11*s,f[0]-9,f[1]-3,f[0]-16*s,f[1]+3],[f[0]+4*s,f[1]-9*s,f[0]+1,f[1]-2,f[0]+2*s,f[1]+6],[f[0]+9*s,f[1]-11*s,f[0]+9*s,f[1]-3,f[0]+18*s,f[1]+3]],pat)};
const plane=(x,a,b,z,h,fn)=>{const A=P(a[0],a[1],z+h),B=P(b[0],b[1],z+h),L=Math.hypot(b[0]-a[0],b[1]-a[1])*U;x.save();x.transform((B[0]-A[0])/L,(B[1]-A[1])/L,0,1,A[0],A[1]);fn(x,L);x.restore()};
/* a drop of ice cream, a cone, sun glasses, an envelope: small things that lie about */
const cone=(x,X,Y,r,c='#F7A9BE',s=1)=>put(x,[X,Y],r,s,()=>{sh(x,[[-3.4,0],[0,10],[3.4,0]],'#E2A85A','#7A4A18',1);x.beginPath();for(const i of[-1,1]){x.moveTo(i*2.4,.6);x.lineTo(-i*1,6)}line(x,'#A86E2C',.6);ball(x,0,-2,4.2,c)});
const mail=(x,X,Y,r=0,s=1,c=WHI,st=RED)=>put(x,[X,Y],r,s,()=>{rr(x,-6,-4,12,8,.8);fil(x,c,'#6E6478',.9);way(x,[-6,-3.6],[0,1.2],[6,-3.6]);line(x,'#A79DB0',.8);if(st)bar(x,st,2.6,1,2.4,2)});
const snail=(x,X,Y,s=1,c='#E9A25A')=>put(x,[X,Y],0,s,()=>{sh(x,[[-8,2],[-7,-1,-2,-.6],[5,-1,7,-5],[9.4,-6.4,9.6,-3],[9.6,2,4,2]],'#F3D9B0','#6E4A2A',1);x.beginPath();x.moveTo(7.6,-5);x.lineTo(7,-8.6);x.moveTo(9,-5);x.lineTo(10,-8.2);line(x,'#6E4A2A',.9);ball(x,-1.4,-3.8,4.6,c);x.beginPath();x.arc(-1.2,-3.6,2.6,0,4.6);line(x,dk(c,.5),.9);el(x,8.6,-3.6,.7,.8,INK)});
K.more={by,way,fil,lay,put,two,rod,sh,ro,bar,tub,ov,br,rope,cl,bands,heap,plane,cone,mail,snail};

/* === the bunk: two up, two down, a ladder at the foot. Head at the back */
Object.assign(K.quilts,{
 waves(q,w,d){for(let j=0;j*.42<d+.3;j++){const y=.2+j*.42;q.beginPath();q.moveTo(-.1,y);for(let i=0;i*.4<w+.4;i++)q.quadraticCurveTo(i*.4+.1,y-(j%2?.16:-.16),i*.4+.3,y);q.strokeStyle=j%3===2?GILT:WHI;q.lineCap='round';q.lineWidth=j%3===2?.05:.075;q.stroke()}},
 boats(q,w,d){for(let i=0;i*.6<w+.3;i++)for(let j=0;j*.6<d+.3;j++){const X=.32+i*.6+(j%2)*.3,Y=.34+j*.6;q.save();q.translate(X,Y);q.rotate(2.36);q.scale(.034,.034);sh(q,[[-6,1],[6,1],[3.6,4.6],[-3.6,4.6]],j%2?RED:NAVY);sh(q,[[-.6,0],[-.6,-7],[5,0]],WHI);sh(q,[[-1.8,0],[-1.8,-5],[-5,0]],WHI);q.restore()}}
});
const quilt=(q,w,d,k,c)=>{q.save();q.beginPath();q.rect(0,0,w,d);q.clip();(K.quilts[k]||K.quilts.stars)(q,w,d,c);q.restore()};
F.bunk=(x,o,v)=>{const{w,d}=o,s=o.skin||{},D=v.dirty,c=s.c||'#EDB93F',q1=s.q||'#3E7FB4',q2=s.q2||'#E8705E',k1=s.k||'boats',k2=s.k2||'stars',C=dk(c,.08),T=.15;
 const post=(a,b,z=43)=>{box(x,a,b,0,T,T,z,{c});ball(x,...P(a+T/2,b+T/2,z+2),2.7,lt(c,.15))};
 const bed=(z,q,k,D,up)=>{box(x,.05,.08,z,w-.1,d-.14,5,{c:C});box(x,.1,.14,z+4,w-.2,d-.26,5,{c:D?'#F1ECE4':'#FBF8F2',r:2.4});const H=z+9;
  if(D)return onT(x,.12,.2,H,u=>{for(let i=0;i<9;i++){const a=.2+((i*37)%17)/17*(w-.7),b=.7+((i*23)%19)/19*(d-1.5);for(const[k,l]of[['rgba(150,135,150,.6)',.05],['rgba(255,255,255,.95)',.035]]){u.beginPath();u.moveTo(a,b);u.quadraticCurveTo(a+.3,b+.12,a+.42,b+.5);u.strokeStyle=k;u.lineWidth=l;u.stroke()}}});
  box(x,.2,.26,H-.6,w-.4,.72,up?6:4.4,{c:WHI,r:4,right:'#DADDEC'});box(x,.06,1.2,z+3.4,w-.12,d-1.28,7,{c:q,r:2.4});onT(x,.1,1.5,z+10.4,u=>quilt(u,w-.2,d-1.66,k,q));onR(x,w-.06,d-.08,z+3.4,7,u=>{bar(u,lt(q,.55),2,4.6,(d-1.4)*U,1.3)});
  onT(x,0,1.2,z+10.6,u=>{rr(u,.08,0,w-.16,.42,.05);u.fillStyle=WHI;u.fill();u.strokeStyle='#8b8fa8';u.lineWidth=.03;u.stroke();bar(u,q,.1,.29,w-.2,.05)})};
 box(x,0,0,0,w,.14,44,{c,r:4});post(0,0,44);
 onL(x,0,.14,30,12,u=>{for(let i=0;i<2;i++){rr(u,6+i*31,2,25,14,3);fil(u,lt(c,.2),al(dk(c,.5),.6))}});
 bed(4,q2,k2,D);onT(x,.06,.14,15,u=>{u.fillStyle='rgba(70,36,60,.30)';u.fillRect(0,0,w-.12,d-.24)});
 if(!D){const p=P(w-.42,.72,18);sh(x,by(p,[[-4,2],[-5,-3],[-1,-6,4,-3],[4,2]]),'#C98A4A','#6A3A14');for(const e of[-3.6,2.8])ball(x,p[0]+e,p[1]-5,1.7,'#C98A4A')}
 else{/* somebody has moved out in a hurry */const p=P(w-.05,1.9,14);cl(x,by(p,[[-30,-7],[-12,-12],[2,-2],[6,9],[1,15],[-9,6],[-20,8],[-28,2]]),q2,[[p[0]-14,p[1]-9,p[0]-6,p[1]-2,p[0]-9,p[1]+5]],bands(x,al(WHI,.6),8,2));sock(x,...P(w-.1,3.2,16),WHI,.8,1.2)}
 post(w-T,0,44);
 bed(26,q1,k1,D,1);
 const pil=P(1,.62,40);if(!D){cush(x,pil[0]+3,pil[1]-1,19,11,.44,lt(q1,.55),{puff:1.2,btn:1});/* the wooden sword is made to go to bed as well */put(x,P(w-.5,2.5,37),.48,1,()=>{rr(x,-15,-1.5,26,3,1.4);fil(x,'#E3B778','#6A4420');rr(x,-16.6,-4,2.8,8,1.2);fil(x,RED,'#6E1220')})}
 /* the rail on the open side */
 for(const b of[.1,.92,1.74,2.56])box(x,w-.1,b,33,.1,.1,10,{c});box(x,w-.12,.04,40.6,.12,2.66,3.4,{c:lt(c,.06),r:1});
 if(D){const p=P(w,1.5,43);cush(x,p[0]+2,p[1]+8,25,16,1.1,'#F6F2FA',{puff:2.2})}
 for(const a of[0,w-T])post(a,d-T,39);box(x,.1,d-.13,27,w-.2,.12,8,{c:lt(c,.06),r:1});
 onL(x,.1,d-.01,27,8,u=>{const m=(w-.2)*U*.24;u.save();u.translate(m,4);if(s.sign)s.sign(u);else{rr(u,-7,-2.6,14,5.2,2);fil(u,lt(c,.4),al(dk(c,.5),.6),.7);el(u,-3.4,0,1.3,1.3,RED);el(u,3.4,0,1.3,1.3,NAVY)}u.restore()});
 /* the ladder leans on it */
 const L=(a,t)=>P(a,d+.24-t*.22,t*37),A=1.02,B=1.72;for(const a of[A,B])rod(x,[L(a,0),L(a,1.04)],DW,4.4,OAK,2.9);x.beginPath();for(let i=1;i<6;i++){x.moveTo(...L(A,i/6));x.lineTo(...L(B,i/6))}two(x,DW,3.8,'#E0B27A',2.4);
 if(D){/* down it comes: the blanket on the ladder, the pirate's hat on the post, breakfast in bed */
  const m=(a,b,z)=>P(a*w/2,b,z);cl(x,[m(.2,1.7,36),m(.8,1.3,47),m(1.4,1.6,44),m(1.95,2,37),m(2.12,2.7,27),m(2.05,3.2,33),m(1.8,d-.1,37),m(1.9,d+.2,22),m(1.78,d+.3,6),m(1.4,d+.36,1),m(1.05,d+.3,9),m(1.08,d+.1,28),m(.7,d-.3,38),m(.25,3,37)],q1,[[...m(.8,1.7,44),...m(1,2.8,48),...m(1.2,d,34)],[...m(1.3,1.8,42),...m(1.6,2.8,46),...m(1.5,d+.2,14)],[...m(1.7,2.2,38),...m(1.95,2.8,36),...m(1.75,d+.1,24)]],bands(x,al(WHI,.72),12,3.4));
  cl(x,[m(.1,1.8,37),m(.8,1.2,48),m(1.4,1.5,45),m(2,1.95,37),m(1.7,2.2,40),m(1.1,2,47),m(.5,2.2,42)],lt(q1,.75),[]);
  const h=P(T/2,d-T/2,42);put(x,h,-.12,1,()=>{sh(x,[[-13,2],[-11,-3,-6,-5],[-5,-13,0,-13],[5,-13,6,-5],[11,-3,13,2],[0,-2,-13,2]],'#2E2A3A','#120E18',1.1);way(x,[-11,.6],[0,-3.4,11,.6]);line(x,GILT,1.3);el(x,0,-7.4,2.2,2,WHI);el(x,-.8,-7.6,.6,.6,INK);el(x,.8,-7.6,.6,.6,INK)});
  crumbs(x,'bunk',.4,2.6,.8,.7,36,9,['#E0A052','#8A5520'])}};

/* === the hammock, on two posts. Tidy: a pillow, a folded plaid. Else: a sweet in its paper */
F.hammock=(x,o,v)=>{const{w}=o,s=o.skin||{},D=v.dirty,c=s.c||'#F6EBD2',c2=s.c2||'#3E8FA8',W=s.post||OAK,m=1,pt=a=>P(a,m,27);
 for(const a of[.12,w-.12]){const k=a<1?1:-1;for(const e of[-.62,.62])rod(x,[P(a,m+e,0),P(a+k*.05,m,20)],DW,4.4,W,2.8);rod(x,[P(a,m,2),P(a,m,29)],DW,6,W,4.2);ov(x,...P(a,m,30),3,1.7,lt(W,.4),DW)}rod(x,[P(.12,m,3),P(w-.12,m,3)],DW,4.6,W,3);
 const z=t=>25-16*sin(Math.PI*t),wd=t=>.12+.74*Math.pow(sin(Math.PI*t),.6),q=(t,e)=>P(.44+t*(w-.88),m+e*wd(t),z(t)+e*e*7*sin(Math.PI*t)),n=14;
 const ring=(a,t)=>{const r=pt(a);x.beginPath();for(const e of[-1,-.5,0,.5,1]){x.moveTo(...r);x.lineTo(...q(t,e))}two(x,RK,2,ROPE,1);ov(x,r[0],r[1],2.4,2.8,null,BRK,2.4);line(x,GILT,1.1)};
 if(!D){ring(.16,0);ring(w-.16,1);const E=[-1,-.72,-.44,-.16,.14,.44,.72,1];for(let i=0;i<7;i++){const a=[],b=[];for(let j=0;j<=n;j++){a.push(q(j/n,E[i]));b.push(q(j/n,E[i+1]))}const k=i%2?c2:c,f=i>4?dk(k,.12):lt(k,.12-(i<3?.0:.04));lay(x,a.concat(b.reverse()),f,f,.6)}
  const ed=e=>{const l=[];for(let j=0;j<=n;j++)l.push(q(j/n,e));return l};way(x,...ed(-1),...ed(1).reverse());x.closePath();line(x,dk(c2,.5),1.1);way(x,...ed(1));two(x,dk(c2,.5),3,lt(c,.4),1.6);
  x.beginPath();for(let i=1;i<9;i++){const e=q(i/9,1);x.moveTo(e[0],e[1]+1);x.lineTo(e[0]-.6,e[1]+5)}two(x,RK,2.2,ROPE,1.1);
  const p=q(.2,-.1),g=q(.76,.05),k=s.plaid||RED;cush(x,p[0]+2,p[1]-5,19,13,.12,GILT,{puff:1.4,pat:al(WHI,.75)});cl(x,by(g,[[-11,-8],[3,-11],[11,-4],[12,3],[-1,7],[-12,1]]),k,[],(l,t,r,b)=>{x.beginPath();for(let i=0;i<4;i++){x.moveTo(l+3+i*6,t);x.lineTo(l+7+i*6,b);x.moveTo(l,t+3+i*5);x.lineTo(r,t+6+i*5)}line(x,al(WHI,.7),1.2)});way(x,...by(g,[[-12,1],[-1,4],[12,0]]));line(x,dk(k,.5),1);return}
 /* twisted three times, somebody has got out on the wrong side */
 const y=a=>P(a,m,0),A=pt(.16),B=pt(w-.16),at=(t,h)=>{const u=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t+21*sin(Math.PI*t)];return[u[0],u[1]+h]},R=t=>1.8+11*Math.pow(max(0,sin((t-.2)/.6*Math.PI)),.7),up=[],lo=[];for(let j=0;j<=24;j++){const t=j/24,r=t<.2||t>.8?2.2+1.5*abs(sin(t*42)):R(t)+1.2*sin(t*40);up.push(at(t,-r));lo.push(at(t,r))}
 way(x,A,at(.12,0));rope(x,[A,at(.1,0)]);rope(x,[B,at(.9,0)]);way(x,...up,...lo.reverse());x.closePath();x.fillStyle=grad(x,at(.3,-12),at(.5,14),[0,lt(c,.4)],[.6,c],[1,dk(c,.16)]);x.fill();x.save();x.clip();x.beginPath();for(let i=0;i<15;i++){const p=at(.06+i*.065,-15),r=at(-.02+i*.065,15);x.moveTo(...p);x.quadraticCurveTo(p[0]+5,p[1]+14,...r)}line(x,c2,5);line(x,al(WHI,.25),1);x.restore();way(x,...up,...lo);x.closePath();line(x,dk(c2,.6),1.2);
 const f=at(.44,-9);sh(x,by(f,[[-9,3],[-6,-6],[2,-3],[1,5]]),GILT,BRK);/* a foot of the plaid */const g=at(.62,9);cl(x,by(g,[[-7,-5],[7,-3],[9,8],[5,17],[0,11],[-5,19],[-9,8]]),s.plaid||RED,[[g[0],g[1]-2,g[0]+3,g[1]+6,g[0]+1,g[1]+13]],bands(x,al(WHI,.7),6,1.4));
 cush(x,...by(y(.9),[[-3,12]])[0],19,13,.3,GILT,{puff:1.4,pat:al(WHI,.75)});const t=y(1.95);put(x,[t[0]+2,t[1]+14],-.1,1,()=>{ov(x,0,1,6,2.6,'#8A5A3A',DW);sh(x,[[-6,0],[-5,-4,0,-4],[1,-4,1,0]],'#C9714A',DW)});crumbs(x,'ham',.7,1.3,1.5,.6,0,14,['#E0A052','#8A5520','#FFE3B0']);wrap(x,1.5,1.72,0,'#8FD16A',.9)};

/* === the deckchair */
F.deckchair=(x,o,v)=>{const s=o.skin||{},D=v.dirty,c=s.c||'#5E93BC',c2=s.c2||'#FBF6EA',W=s.wood||'#D29A58',a0=.13,a1=.87,q=t=>{const u=1-t;return[u*u*.26+2*u*t*1.02+t*t*1.72,u*u*30+2*u*t*-5+t*t*14]},at=(a,t)=>{const[b,z]=q(t);return P(a,b,z)};
 for(const a of[a0,a1]){rod(x,[P(a,.2,0),P(a,1.84,13.4)],DW,4.2,W,2.7);rod(x,[P(a,1.7,0),P(a,.2,31)],DW,4.2,W,2.7)}rod(x,[P(a0,.2,31),P(a1,.2,31)],DW,4.4,W,2.9);rod(x,[P(a0,1.72,.6),P(a1,1.72,.6)],DW,3.6,W,2.2);
 const n=10,k=5;for(let i=0;i<k;i++){const l=[],r=[];for(let j=0;j<=n;j++){l.push(at(a0+.05+(a1-a0-.1)*i/k,j/n));r.push(at(a0+.05+(a1-a0-.1)*(i+1)/k,j/n))}const f=i%2?c2:c,p=l.concat(r.reverse());poly(x,p);x.fillStyle=grad(x,at(.5,0),at(.5,1),[0,lt(f,.16)],[.45,dk(f,.13)],[.7,f],[1,lt(f,.2)]);x.fill();line(x,al(dk(c,.4),.35),.5)}
 for(const a of[a0+.05,a1-.05]){const l=[];for(let j=0;j<=n;j++)l.push(at(a,j/n));way(x,...l);line(x,dk(c,.55),1)}rod(x,[P(a0,1.82,13.6),P(a1,1.82,13.6)],DW,4.4,W,2.9);
 if(!D){const p=at(.5,.12);cush(x,p[0]+1,p[1]+2,18,9.6,.46,lt(c,.35),{puff:1.2});const b=at(.5,.62);put(x,b,.46,1,()=>{rr(x,-7,-4.4,14,8,1);fil(x,'#E9A23A','#6E4210');bar(x,'#FFF3D0',-5,-2.6,10,1.4);bar(x,'#FFF3D0',-3.4,.4,7,1)})}
 else{/* the ice did not wait */const T=s.towel||'#F28A5A',p=P(a1,.3,30);cl(x,by(p,[[-15,-7],[-5,-9],[5,-3],[7,10],[4,26],[-1,19],[-6,24],[-8,8],[-15,4]]),T,[[p[0]-4,p[1]-5,p[0]+1,p[1]+7,p[0]-1,p[1]+18]],bands(x,WHI,8,2.4));const b=at(.46,.62);ov(x,b[0]-1,b[1]+1,10,5,'#FBC4D2','#B0607A',.9,.4);way(x,[b[0]-6,b[1]+4],[b[0]-8,b[1]+12]);line(x,'#B0607A',3.4);line(x,'#FBC4D2',2.2);cone(x,b[0]+3,b[1]-3,-2,'#F7A9BE',1.15);
  const g=P(.3,1.98);put(x,g,.4,1,()=>{for(const k of[-4,4])ov(x,k,-1,3.4,2.4,'#2E3A4A',INK,1);way(x,[-1,-1.4],[0,-2.4,1,-1.4]);line(x,INK,1.2)});crumbs(x,'deck',.2,1.2,.6,.3,9,8,['#E0A052','#8A5520'])}};

/* === a lamp on a post. In the fog it is worth more than gold */
F.lampstand=(x,o,v)=>{const s=o.skin||{},c=s.c||'#2F5E52',on=v.state==='lit',p=P(.5,.5),e=dk(c,.6);cyl(x,.5,.5,0,.3,3,.27,{c});cyl(x,.5,.5,3,.2,4,.12,{c});cyl(x,.5,.5,6,.085,27,.07,{c,top:c});for(const z of[9,30]){cyl(x,.5,.5,z,.115,2.4,.115,{c:BRASS})}
 /* a bracket with a lifebelt no bigger than a bun, against the dark */
 rod(x,by(p,[[-8,-28],[8,-28]]),e,3,c,1.7);for(const k of[-8,8])ball(x,p[0]+k,p[1]-28,1.9,BRASS);
 put(x,[p[0],p[1]-33],0,1,()=>{cyl2(x,c,e);const G=()=>sh(x,[[-7,-1],[-9.6,-14.6],[9.6,-14.6],[7,-1],[0,2,-7,-1]],on?grad(x,[0,-15],[0,1],[0,'#FFF6C4'],[.5,'#FFE07A'],[1,'#FFB23E']):grad(x,[-9,-14],[8,0],[0,'#DCE8EA'],[.4,'#8FA7AE'],[1,'#5E777F']),e,1.3);G();
  if(on){el(x,0,-6.6,4.6,6,'#FFFBE2');sh(x,[[0,-13],[3.6,-7,2.6,-4.4],[0,-1.6,-2.6,-4.4],[-3.6,-7,0,-13]],'#FF9A2E','#D9691A',.7);sh(x,[[0,-9.4],[1.8,-6,1.2,-4.4],[0,-3,-1.2,-4.4],[-1.8,-6,0,-9.4]],'#FFF3A0')}else{x.beginPath();x.moveTo(0,-1);x.lineTo(0,-6);line(x,'#3A4A50',1.6);sh(x,[[-6.4,-12.6],[-3,-12.6],[-3.6,-3],[-5.4,-3]],al(WHI,.6))}
  x.beginPath();for(const k of[-1,1]){x.moveTo(k*2.6,.6);x.lineTo(k*3.6,-14.4)}line(x,e,1.5);
  sh(x,[[-11.4,-14],[-9,-18.6,-3.4,-20],[-3.4,-22.6],[3.4,-22.6],[3.4,-20],[9,-18.6,11.4,-14],[0,-10.6,-11.4,-14]],tub(x,-11,11,c),e,1.2);way(x,[-9.6,-14.6],[0,-11.6,9.6,-14.6]);line(x,BRASS,1.4);ro(x,0,-24.4,2.4,2.2);line(x,BRK,2.4);line(x,GILT,1.1)})};
const cyl2=(x,c,e)=>{sh(x,[[-8,-.6],[-6.4,3.4,0,3.4],[6.4,3.4,8,-.6],[0,2,-8,-.6]],BRASS,BRK,1)};
F.states.lampstand=['lit'];
/* the light round it is a picture of its own: soft, so it may not stand in the sprite */
const halo=()=>SN.spr('more/halo',120,120,60,60,x=>{const g=x.createRadialGradient(0,0,3,0,0,58);g.addColorStop(0,'rgba(255,240,170,.12)');g.addColorStop(.16,'rgba(255,232,150,.5)');g.addColorStop(.4,'rgba(255,220,130,.3)');g.addColorStop(1,'rgba(255,214,120,0)');x.fillStyle=g;x.fillRect(-60,-60,120,120)},1);
F.live.lampstand=(x,o,S,clock)=>{if(S.f[o.id].state!=='lit')return;const p=P(.5,.5,40),k=SN.calm?1:1+.05*sin(clock*7+o.x)+.03*sin(clock*17);SN.put(x,halo(),p[0],p[1],{sx:k,sy:k})};

/* === washing between signal flags */
const PEN=[[RED,WHI],['#F3C552',NAVY],[NAVY,WHI],[WHI,RED],[GREEN,'#F3C552']];
const pennant=(q,u,v,i,s=1)=>{const[a,b]=PEN[i%5];q.save();q.translate(u,v);q.scale(s,s);if(i%2){sh(q,[[-4.6,0],[4.6,0],[0,10]],a,dk(a,.5),.7);el(q,0,3,1.6,1.6,b)}else{q.beginPath();q.rect(-4.6,0,9.2,8.6);fil(q,a,dk(a,.5),.7);i%4?bar(q,b,-1.4,.4,2.8,7.8):bar(q,b,-4.2,3,8.4,2.8)}q.restore()};
const shirt=(q,c,st)=>{const l=[[-5,0],[-12,5],[-9.4,10.4],[-6.4,8.4],[-6.6,20],[0,21.4,6.6,20],[6.4,8.4],[9.4,10.4],[12,5],[5,0],[0,3.4,-5,0]];sh(q,l,grad(q,[-8,0],[9,20],[0,lt(c,.3)],[.6,c],[1,dk(c,.16)]));if(st){q.save();q.clip();q.beginPath();for(let i=0;i<5;i++){q.moveTo(-14,4+i*4);q.quadraticCurveTo(0,6+i*4,14,4+i*4)}line(q,st,1.7);q.restore()}sh(q,l,null,dk(c,.55),1)};
const pants=(q,c)=>{sh(q,[[-6.4,0],[6.4,0],[7.6,21],[1.6,21.6],[0,8],[-1.6,21.6],[-7.6,21]],grad(q,[-7,0],[8,20],[0,lt(c,.25)],[1,dk(c,.12)]),dk(c,.6),1);bar(q,al(WHI,.5),-5.6,1.4,11.2,1)};
const drawers=(q,c)=>{/* the captain's own: with anchors, a state secret */sh(q,[[-9,0],[9,0],[10.6,14],[2.4,15],[0,8.4],[-2.4,15],[-10.6,14]],c,'#7E2F48',1);bar(q,lt(c,.6),-9,0,18,2.2);for(const[a,b]of[[-5.6,6],[5.6,6],[-6.6,11.4],[6.6,11.4],[0,5]])el(q,a,b,1.3,1.3,RED)};
const WASH=[(q,i)=>shirt(q,'#FBFAF4','#3E6FA8'),q=>pants(q,'#4E77B0'),q=>drawers(q,'#FFD3DE'),q=>{for(const k of[-3.6,3.6])sock(q,k,6,k<0?'#F2994A':'#46B95A',0,1.12)},q=>shirt(q,'#F3C552'),q=>{q.beginPath();q.rect(-8.4,0,16.8,18);fil(q,'#9FD0E0','#3A6478',1);bar(q,WHI,-8,11,16,1.6);q.fillRect(-8,14,16,1.2)}];
F.flagrail=(x,o,v)=>{const{w}=o,D=v.dirty,H=43,a=.14,b=w-.14,n=w>3?6:4,sg=D?17:5,yy=t=>sg*4*t*(1-t);for(const X of[a,b]){rod(x,[P(X,.2,.6),P(X,.8,.6)],DW,4.4,OAK,2.9);rod(x,[P(X,.5,1),P(X,.5,H)],DW,4.4,'#F6F2E6',2.9);x.beginPath();for(const z of[8,16]){x.moveTo(...P(X,.5,z));x.lineTo(...P(X,.5,z+3))}line(x,RED,2.9);ball(x,...P(X,.5,H+1.6),2.6,BRASS)}
 const W=(b-a)*U;onL(x,a,.5,0,H-1,q=>{const l=[];for(let i=0;i<=12;i++)l.push([W*i/12,yy(i/12)]);way(q,...l);two(q,RK,2.2,ROPE,1);if(D){/* one sock holds on */const t=.62;sock(q,W*t,yy(t)+6,'#46B95A',.2,1.2);bar(q,'#E0A45C',W*t-1,yy(t)-2.4,1.8,4);pennant(q,W*.16,yy(.16),0);pennant(q,W*.86,yy(.86),3);return}
  for(let i=0;i<n;i++){const t=(i+.5)/n,u=W*t,y=yy(t);q.save();q.translate(u,y+.6);WASH[(i+(o.skin&&o.skin.look||0))%6](q,i);q.restore();for(const k of[-4,4])bar(q,'#E0A45C',u+k-.8,y-2,1.7,4)}for(let i=0;i<=n;i++){const t=min(.96,max(.04,i/n));pennant(q,W*t,yy(t),i,.86)}});
 if(D){const f=P(w*.24,.98);heap(x,[f[0]-2,f[1]],'#FBFAF4',.94,bands(x,'#3E6FA8',5.4,1.7));const g=P(w*.62,1.02);heap(x,g,'#4E77B0',.84);put(x,P(w*.85,.94),.35,1,()=>{x.scale(1,.7);drawers(x,'#FFD3DE')});put(x,P(w*.44,1.24),.46,1,()=>{x.scale(1,.62);pennant(x,0,-4,1,1.2)});sock(x,...P(w*.52,.7),'#F2994A',1.3,1.2);for(const t of[.36,.74]){const p=P(w*t,1.26);rod(x,by(p,[[-2,-1],[3,1]]),DW,2.6,'#E0A45C',1.5)}}};

/* === a bed of vegetables */
const cabbage=(x,X,Y,r,D,c='#8CC26C')=>{if(D){for(let i=0;i<6;i++){const a=i*1.05+.2;leaf(x,X,Y-r*.3,X+cos(a)*r*1.5,Y+sin(a)*r*.6+2.4,r*.44,i%2?'#B9B45A':'#9AA24E',2)}ball(x,X,Y-r*.3,r*.56,'#C3C07A');return}const e='#2F5E2C';for(let i=0;i<7;i++){const a=i*.9+.25,k=lt(c,(i%3)*.08);put(x,[X+cos(a)*r*.66,Y+sin(a)*r*.36-r*.3],a,1,()=>{ro(x,0,0,r*.66,r*.5);fil(x,k,e,.9);way(x,[-r*.4,0],[r*.5,0]);line(x,lt(c,.6),.7)})}ball(x,X,Y-r*.62,r*.66,lt(c,.22));x.beginPath();x.arc(X-r*.1,Y-r*.6,r*.42,3.3,5.4);x.moveTo(X+r*.4,Y-r*.5);x.quadraticCurveTo(X,Y-r*.1,X-r*.45,Y-r*.4);line(x,al('#3E7A38',.7),.9)};
K.more.cabbage=cabbage;
const tops=(x,X,Y,h,D,c=LEAF)=>{for(let i=0;i<5;i++){const u=(i-2)/2,X2=X+u*h*(D?.95:.6),Y2=D?Y+1+abs(u):Y-h*(1-abs(u)*.3);way(x,[X,Y],[X+u*h*(D?.5:.15),Y-h*(D?.7:.6),X2,Y2]);line(x,D?'#7A7A34':LK,2.6);line(x,D?'#B4B050':lt(c,i%2?.1:.25),1.3);if(!D)for(const k of[.55,.8,1]){const a=X+(X2-X)*k,b=Y+(Y2-Y)*k;el(x,a,b,1.7,1.2,lt(c,.15))}}};
F.patch=(x,o,v)=>{const{w,d}=o,s=o.skin||{},D=v.dirty,L=s.look||'leaves',W=s.c||'#A8744A',Z=7,E=D?'#B48E62':'#6A4630',at=(a,b,z=Z)=>P(a,b,z);
 box(x,.02,.02,0,w-.04,d-.04,Z+1.4,{c:W,top:lt(W,.25),r:1});onL(x,.02,d-.02,0,Z+1.4,q=>{q.beginPath();for(let i=1;i<w;i++){q.moveTo(i*U,0);q.lineTo(i*U,9)}q.moveTo(0,4.4);q.lineTo(w*U,4.4);line(q,al(DW,.5),.8)});onR(x,w-.02,d-.02,0,Z+1.4,q=>{q.beginPath();q.moveTo(U,0);q.lineTo(U,9);q.moveTo(0,4.4);q.lineTo(d*U,4.4);line(q,al(DW,.5),.8)});
 poly(x,[at(.16,.16),at(w-.16,.16),at(w-.16,d-.16),at(.16,d-.16)]);fil(x,E,DW,.9);const R=SN.rng('patch'+o.id);
 if(D){/* cracks, and somebody who carries his house to where it is wet */x.beginPath();for(let i=0;i<9;i++){let a=.3+R()*(w-.7),b=.3+R()*(d-.6);x.moveTo(...at(a,b));for(let j=0;j<3;j++){a+=R()*.36-.1;b+=R()*.34-.16;x.lineTo(...at(min(w-.2,a),min(d-.2,max(.2,b))))}}line(x,'#7A5636',1.1)}else{x.beginPath();for(const b of[.5,1,1.5]){x.moveTo(...at(.24,b+.22));x.lineTo(...at(w-.24,b+.22))}line(x,'rgba(40,20,20,.35)',3.4);x.beginPath();for(let i=0;i<26;i++){const p=at(.24+R()*(w-.5),.24+R()*(d-.5));x.moveTo(p[0]-1,p[1]);x.lineTo(p[0]+1,p[1]+.5)}line(x,'#8E6446',1.3)}
 const cane=(a,b,h)=>{const p=at(a,b);rod(x,[p,[p[0]+.6,p[1]-h]],DW,2.4,'#D9B06A',1.2);return p};
 const tom=(a,b,h)=>{const p=cane(a,b,h+4);for(let i=0;i<7;i++){const k=i%2?1:-1,y=p[1]-3-i*h/7;leaf(x,p[0],y,p[0]+k*(D?6:8.4),D?y+7:y-3,2.5,D?i%3?'#B4A84A':'#94823A':i%3?LEAF:'#4E9444',k*(D?2:-1),0)}for(const[u,t,r]of D?[[-4,.3,2.2],[4,.52,2]]:[[-5,.22,3.3],[5,.4,3.5],[-4.6,.62,3],[4,.84,2.4]]){ball(x,p[0]+u,p[1]-h*t-1,r,D?'#B8553A':t>.8?'#F2B03A':'#E5402F');if(!D)el(x,p[0]+u-.8,p[1]-h*t-2,.8,.6,WHI)}};
 const pump=(a,b,r)=>{const p=at(a,b);for(const k of[-1,1])leaf(x,p[0],p[1]-2,p[0]+k*r*1.8,p[1]+(D?3:-3),r*.5,D?'#A9A04A':LEAF,k*2);if(D)r*=.72;for(const k of[-.62,.62,-.3,.3,0]){ov(x,p[0]+k*r,p[1]-r*.56,r*(.5-abs(k)*.12),r*.72,grad(x,[p[0]-r,p[1]-r],[p[0]+r,p[1]],[0,'#FFC05A'],[1,'#E9782A']),'#8A3E10',.8)}way(x,[p[0],p[1]-r*1.2],[p[0]+1,p[1]-r*1.7,p[0]+3,p[1]-r*1.7]);line(x,LK,2.4)};
 if(L==='leaves')for(const[a,b]of[[.55,.45],[1.5,.42],[2.45,.45],[1.02,1.02],[1.98,1.02]]){const p=at(a,b);cabbage(x,p[0],p[1],b>1?8:7.4,D,b>1?'#8CC26C':'#7CB865')}
 if(L==='reds')for(const[a,b]of[[.45,.4],[1.2,.4],[1.95,.4],[2.6,.42]])tom(a,b,20+(a*7%3));
 if(L==='roots')for(const b of[.42,.95])for(let i=0;i<6;i++){const p=at(.34+i*.46,b);if(!D){ov(x,p[0],p[1]-1,2.4,1.8,b>.6?'#F0842E':'#D8467A',b>.6?'#8A3E10':'#7A1A3E',.8)}tops(x,p[0],p[1]-1.6,b>.6?12:9,D)}
 if(L==='pumpkins')for(const[a,b,r]of[[.6,.5,8],[2.2,.46,9.4],[1.4,.96,7]])pump(a,b,r);
 /* the front row: carrots, or strawberries; a label with what it is */
 for(let i=0;i<7;i++){const p=at(.3+i*.4,1.6);if(L==='leaves'||L==='pumpkins'){if(!D)ov(x,p[0],p[1]-1,2.6,2,'#F0842E','#8A3E10',.9);tops(x,p[0],p[1]-1.8,D?9:11,D)}else{for(const k of[-1,1])leaf(x,p[0],p[1]-1,p[0]+k*5,p[1]-(D?-2:5),2.4,D?'#A9A04A':'#5DAE4E',k*-1,0);if(!D){sh(x,by(p,[[-2.4,-2],[0,-4,2.4,-2],[2.4,.6,0,3],[-2.4,.6,-2.4,-2]]),'#E8324A','#7A1226',.8);bar(x,'#FFE9A0',p[0]-.9,p[1]-1,.8,.8)}}}
 {const p=at(w-.32,.34);rod(x,[p,[p[0],p[1]-13]],DW,2.4,OAK,1.3);put(x,[p[0],p[1]-14],D?.5:-.06,1,()=>{rr(x,-6,-4.4,12,8,1);fil(x,'#FFF6DC',DW);L==='reds'?ball(x,0,0,2.4,'#E5402F'):L==='pumpkins'?ball(x,0,0,2.6,'#F0842E'):L==='roots'?sh(x,[[-3,-2],[3,-2],[0,3.4]],'#F0842E','#8A3E10',.7):ball(x,0,0,2.6,'#8CC26C')})}
 if(D){const p=P(1.2,d-.02,Z+1.4);snail(x,p[0]-4,p[1]+.4,1.15);const q=at(2.3,1.36);x.beginPath();x.moveTo(...q);x.quadraticCurveTo(q[0]-14,q[1]+3,p[0]+4,p[1]);line(x,'rgba(255,255,255,.75)',1.4)}
 else{const p=at(2.2,1.3);sh(x,by(p,[[0,0],[-4,-5,-1,-6],[1,-5,0,0]]),'#FFD75E',BRK,.7);sh(x,by(p,[[0,0],[4,-6,5,-3],[5,-1,0,0]]),'#FFF0A8',BRK,.7)}};

/* === sacks. A thing in one of them seems to breathe, but that is the mail */
const sack=(x,a,b,h,r,c,o={})=>{const p=P(a,b),R=r*U,e=dk(c,.58),T=p[1]-h;put(x,p,o.rot||0,1,()=>{x.translate(-p[0],-p[1]);
 if(o.open){/* rolled down */way(x,[p[0]-R*.8,p[1]-1],[p[0]-R*1.16,p[1]-h*.3,p[0]-R*.86,p[1]-h*.62],[p[0]+R*.86,p[1]-h*.62],[p[0]+R*1.16,p[1]-h*.3,p[0]+R*.8,p[1]-1],[p[0],p[1]+R*.52,p[0]-R*.8,p[1]-1])}
 else way(x,[p[0]-R*.8,p[1]-1],[p[0]-R*1.24,p[1]-h*.34,p[0]-R*.72,p[1]-h*.66],[p[0]-R*.4,p[1]-h*.8,p[0]-R*.26,p[1]-h*.82],[p[0]+R*.26,p[1]-h*.82],[p[0]+R*.4,p[1]-h*.8,p[0]+R*.72,p[1]-h*.66],[p[0]+R*1.24,p[1]-h*.34,p[0]+R*.8,p[1]-1],[p[0],p[1]+R*.52,p[0]-R*.8,p[1]-1]);x.closePath();x.fillStyle=grad(x,[p[0]-R,0],[p[0]+R,0],[0,lt(c,.22)],[.35,lt(c,.34)],[.65,c],[1,dk(c,.2)]);x.fill();line(x,e,1.2);
 way(x,[p[0]-R*.3,p[1]-h*.72],[p[0]-R*.8,p[1]-h*.4,p[0]-R*.62,p[1]-h*.12]);x.moveTo(p[0]+R*.3,p[1]-h*.7);x.quadraticCurveTo(p[0]+R*.66,p[1]-h*.42,p[0]+R*.56,p[1]-h*.14);line(x,al(e,.4),1);
 if(o.open){const y=p[1]-h*.62;ov(x,p[0],y,R*.92,R*.42,dk(c,.5),e,3.4);line(x,lt(c,.3),1.9);if(o.fill)o.fill(p[0],y,R)}
 else{sh(x,[[p[0]-R*.24,p[1]-h*.82],[p[0]-R*.66,T-1],[p[0]-R*.2,T+1.4],[p[0],T-2.6],[p[0]+R*.24,T+1.4],[p[0]+R*.62,T-1.4],[p[0]+R*.24,p[1]-h*.82]],lt(c,.16),e,1.1);rope(x,[[p[0]-R*.3,p[1]-h*.8],[p[0],p[1]-h*.74,p[0]+R*.3,p[1]-h*.8]],2)}
 if(o.mark)o.mark(p[0],p[1]-h*.34)})};
F.sacks=(x,o,v)=>{const s=o.skin||{},L=s.look||'mail',c=s.c||(L==='coal'?'#8C7A62':'#E9DAB4'),h=o.h,E=o.d>o.w,big=o.w*o.d>1;
 const horn=(X,Y)=>put(x,[X,Y],0,.92,()=>{way(x,[-7,-2],[-3,-2.4,0,-2.4],[5,-2.4,4.4,2],[2,5.4,-2,3.6],[-4.4,1,-1,-1.4],[4,-3,8,-5]);line(x,NAVY,2.1);sh(x,[[7,-4.6],[11,-7.6],[11,-1]],NAVY)}),lump=(X,Y,r)=>{sh(x,[[X-r,Y],[X-r*.5,Y-r*.9],[X+r*.4,Y-r],[X+r,Y-r*.1],[X+r*.5,Y+r*.6],[X-r*.6,Y+r*.6]],'#3A3644','#14101C',1);way(x,[X-r*.4,Y-r*.6],[X+r*.3,Y-r*.7],[X+r*.5,Y-r*.2]);line(x,'#8C889C',1)};
 const coal=(X,Y)=>{for(const[a,b,r]of[[-6,1,4],[5,1,4.4],[-1,-3,4.6],[1,2,3.6]])lump(X+a,Y+b,r)},post=(X,Y)=>{mail(x,X-6,Y-4,-.5,.95,'#FFF6DC');mail(x,X+6,Y-5,.4,1,WHI,'#3E7FB4');mail(x,X,Y-7,-.08,1,'#CFE6F2')};
 if(L==='coal'){sack(x,.5,.52,h-4,.4,c,{open:1,fill:coal});const p=P(.9,.86);lump(p[0]-3,p[1],3.6);lump(p[0]+5,p[1]-3,2.6);put(x,P(.2,.8),.3,1,()=>{rod(x,[[0,0],[-1,-19]],DW,2.8,OAK,1.6);sh(x,[[-3.4,-1],[3.4,-1],[2.8,6],[-2.8,6]],'#8C95A0','#2E3440')});return}
 if(L==='flour'){sack(x,.5,.46,h,.42,'#F6F0E0',{mark:(X,Y)=>{x.beginPath();for(const k of[-3,0,3]){x.moveTo(X+k*.3,Y+4);x.lineTo(X+k,Y-3)}line(x,'#C98A2E',1.4)}});return}
 if(!big){sack(x,.5,.5,h,.42,c,{mark:horn});return}
 const A=E?[.5,.5]:[.5,.5],B=E?[.5,1.42]:[1.42,.5],op=v.state==='open';sack(x,...A,h,.44,c,{mark:horn});
 if(op){/* an empty bed with a view, and what was left of the carrot pies */sack(x,...B,h-6,.45,lt(c,.12),{open:1,fill:(X,Y)=>{ov(x,X,Y,9,3.6,'#7FA7C9','#2E4A66',.8);sh(x,[[X-9,Y],[X,Y-3,X+9,Y],[X,Y+5,X-9,Y]],'#9FC4E0','#2E4A66',.8)}});crumbs(x,'hare',.2,1.7,.7,.25,0,9,['#F0842E','#E0A052']);return}
 sack(x,...B,h-3,.45,lt(c,.12),{open:1,fill:post})};
F.states.sacks=['open'];F.late.sacks=1;

/* === sides, shadows, air (measured on every state) */
Object.assign(F.side,{bunk:'S',hammock:'S',deckchair:'S',flagrail:'S',patch:'S'});
Object.assign(K.inset,{sacks:.1,bunk:.02,patch:0,lampstand:.28,hammock:.2,flagrail:.12,deckchair:.08});
Object.assign(F.air,{bunk:[11,3,2,3],hammock:[-8,-4,-8,-2],deckchair:[1,7,-2,-2],lampstand:[-11,-4,-11,-5],flagrail:[0,-3,-5,7],patch:[1,10,2,1],sacks:[-3,-8,-3,1]});
})(globalThis.SN=globalThis.SN||{});

/* === what the people of these houses need: brushes for a cast.js (SN.people.kit), poses for everybody, Karina's new tools, what is carried.
 Percy's list: anim 'seasick' 'sway' 'salute' 'order' 'nap' 'helm'; 'work' with tool 'net' 'bell' 'match' 'shovel' 'helm'; hold parcel{l:[marks]} letters{n} cabbage letter ticket.
 What changes from level to level asks level(): SN.people.level (while a card is painted), else the level that is played. */
(function(SN){'use strict';
const P=SN.people,B=P.brush;if(!B)return SN.fail&&SN.fail(new Error('people.js without brush'),'more');
const{grad}=SN.iso,{pal}=P,{at:{PEL,CH,HD,FL,FR,AL,AR,NL,NR,LOOKY,PITCH,PL,PR,TILT},now,set,pt,on,seen,ink,cap,hx,facing,line,oval:ov}=B,{way,put,sh}=SN.kit.more,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min;
const WH='#FFFFFF',GY='#8D7F96',GK='#6E4A12',GL='#FFD75E',RED='#D2453B',RK='#6E1220',CR='#FFF3D6',DW='#4A2C1A',OAK='#C9945A';
/* === brushes */
const paint=(c,e,w)=>{if(e)ink(e,w);B.x.fillStyle=c;B.x.fill()};
const patch=(l,g,c,e,w=1)=>{const x=B.x;x.beginPath();l.forEach(([t,a],i)=>{on(t,a,g);x[i?'lineTo':'moveTo'](B.X,B.Y)});x.closePath();x.lineJoin='round';paint(c,e,w)};
const seam=(l,g,c,w=.9)=>{const x=B.x;x.lineCap='round';x.beginPath();l.forEach(([t,a],i)=>{on(t,a,g);x[i?'lineTo':'moveTo'](B.X,B.Y)});ink(c,w)};
const dot=(t,a,r,c,e,g=.4)=>{if(!seen(a))return;on(t,a,g);ov(B.X,B.Y,r*B.k,r*B.k,c,e)};
const view=()=>B.yaw*180/PI;
/* a line round the trunk, on the side that is seen */
const hoop=(t,g,c,w,e)=>{const x=B.x;x.beginPath();for(let i=0;i<=8;i++){on(t,-90+i*22.5-view(),g);i?x.lineTo(B.X,B.Y):x.moveTo(B.X,B.Y)}x.lineCap='butt';if(e)ink(e,w+1.3);ink(c,w)};
/* trousers that go up to the ribs: all round the trunk from t0 to t1 */
const girdle=(t0,t1,g,c,e)=>{const x=B.x,l=[],r=[],v=view();for(let i=0;i<4;i++){const t=t0+(t1-t0)*i/3;on(t,-90-v,g);l.push([B.X,B.Y]);on(t,90-v,g);r.push([B.X,B.Y])}way(x,...l,...r.reverse());x.closePath();paint(c);way(x,...l);ink(e,1.2);way(x,...r);ink(e,1.2)};
/* the legs of the other side come first; a tube over the limb from u to v (0 hip, 1 knee, 2 foot) */
const shaft=(s,u0,c,w=2.9,w2=w)=>{const i=s*3,f=s?FR:FL,K=B.KN,q=u=>{pt(K[i]+(now[f]-K[i])*u,K[i+1]+(now[f+1]-K[i+1])*u,K[i+2]+(now[f+2]-K[i+2])*u);return[B.X,B.Y]},a=q(u0),b=q(.97);cap(...a,...b,w*B.k,w2*B.k,c.c,c.k);const x=B.x;x.beginPath();x.moveTo(a[0]-w*.45,a[1]+1);x.lineTo(b[0]-w*.45,b[1]-1);ink(c.l,1.1);return a};
const level=()=>{const S=SN.render&&SN.render.S;return P.level||S&&S.lv&&S.lv.n||41},stage=()=>{const S=SN.render&&SN.render.S;return S&&S.lv&&S.lv.stage};
const own=f=>(b,p,q,d)=>{if(!d.hold)f(q)};
const MAN={...P.LOOK.photo,vest:0,shorts:0,sock:0,cap:0,moustache:0,nose:0,gear:0,brisk:.5,arms:0,sleeve:1.86};
const horn=(X,Y,s,c=GL)=>put(B.x,[X,Y],0,s,()=>{const x=B.x,h=()=>way(x,[-6,-2],[-2,-2.6,0,-2.6],[4.4,-2.6,4,1.6],[2.6,5,-1.4,4],[-4.6,2,-1,-1.6],[4,-3.4,7,-5]);h();ink(GK,3);h();ink(c,1.8);sh(x,[[6,-4.8],[10,-7.6],[10,-.8]],c,GK,.7)});
const bucketHat=(p,band)=>{const x=B.x,h=B.hs,f=B.hc,cX=-h*.8;x.save();x.translate(0,-1.7);const rim=()=>{x.beginPath();x.ellipse(cX+h*1.2,-3.5+f*.7,9.6,3.2+abs(f)*.4,h*.1,0,TAU);ink(p.k,1.4);paint(grad(x,[cX-9,-7],[cX+9,0],[0,p.l],[.5,p.c],[1,p.d]))};rim();way(x,[cX-6.4,-4],[cX-5.8,-9.6,cX-4,-10.4],[cX,-11.6,cX+4,-10.4],[cX+5.8,-9.6,cX+6.4,-4],[cX,-2+f*.6,cX-6.4,-4]);x.closePath();ink(p.k,1.3);paint(grad(x,[cX-6,-11],[cX+6,-4],[0,p.l],[.5,p.c],[1,p.d]));way(x,[cX-6.4,-5.4],[cX,-3.2+f*.6,cX+6.4,-5.4]);ink(band,1.9);x.restore()};
const specs=(r,c)=>{const x=B.x,y=1.15+now[PITCH]*.55;x.lineCap='round';x.beginPath();for(const s of[-1,1])if(facing(s*56)>.05){x.moveTo(hx(s*40,5.7),y-.3);x.lineTo(hx(s*88,5.9),y-.5)}ink(c,.8);for(const s of[-1,1]){const k=facing(s*24);if(k<.15)continue;const X=hx(s*24,5.6);x.beginPath();x.ellipse(X,y,r*Math.pow(k,.6),r,0,0,TAU);paint('rgba(214,240,250,.3)');ink(c,1);way(x,[X-r*.72*k,y-r*.2],[X-r*.45*k,y-r*.62]);ink('rgba(255,255,255,.95)',.6)}if(facing(0)>.2){way(x,[hx(-9,5.8),y-.2],[hx(0,5.9),y-.9,hx(9,5.8),y-.2]);ink(c,.9)}};
P.kit={paint,patch,seam,dot,view,hoop,girdle,shaft,level,stage,own,MAN,horn,bucketHat,specs};
/* === poses for everybody */
let job=0;const q=()=>SN.calm?.35:1,Z=P.poses;
Z.seasick=()=>{const o=B.o,s=sin(B.T*1.9)*q(),u=(B.T%5)>3.6?1:0;set(PEL,-1.4,s*1.2,o.hip-1.4);set(CH,3.4+u*1.6,s*2.4,o.sh-2.6-u);set(HD,7+u*2.6,s*3.2,o.hz-4.4-u*2);now[PITCH]=1.5;now[TILT]=s*.09;now[LOOKY]=0;set(FL,2.4,-o.hw-1.6,4);set(FR,-1.6,o.hw+1.6,4);set(AL,6,-1+s,o.hip+8);set(NL,-.3,-1,0);if(u)set(AR,11.6,1.4+s*3,o.hz-6);else set(AR,6.6,2.6+s,o.hip+6);set(NR,-.2,1,-.2)};
Z.sway=()=>{/* the ship leans, everybody leans the other way */const o=B.o,s=sin(B.T*5.2)*q();now[PEL+1]=s*2;now[CH+1]=-s*2.6;now[HD+1]=-s*3.4;now[TILT]=-s*.14;set(FL,1,-o.hw-3,4);set(FR,1,o.hw+3,4);now[PEL+2]-=2.4;now[CH+2]-=2.6;now[HD+2]-=2.8;set(AL,2,-o.sw-8,o.sh-3+s*6);set(AR,2,o.sw+8,o.sh-3-s*6);set(NL,0,-1,-.2);set(NR,0,1,-.2)};
Z.salute=()=>{const o=B.o;set(FL,0,-1.6,4);set(FR,0,1.6,4);set(CH,.6,0,o.sh+.5);set(HD,1,0,o.hz+.5);now[TILT]=0;now[LOOKY]=0;set(AR,5.4,o.hr*.8+2,o.hz+1.4);set(NR,-.1,1,-.2);set(AL,.4,-o.sw-1,o.sh-o.arm[0]-o.arm[1]+2.4);set(NL,-1,-.3,0)};
Z.order=()=>{const o=B.o,s=sin(B.T*3)*q();set(FL,5,-o.hw-.4,4);set(FR,-3.4,o.hw+.8,4);set(CH,2.4,0,o.sh);set(HD,3.4,0,o.hz+.2);now[PITCH]=-.5;now[LOOKY]*=.3;set(AR,17,5.4+s*.6,o.sh+1+s);set(NR,0,1,-.5);set(AL,.4,-o.sw-1.2,o.hip+4.4);set(NL,-.5,-1,.1)};
Z.nap=()=>{/* in the hammock, or wherever the legs give way: z the height of what he lies on */const o=B.o,s=sin(B.T*1.5)*.6*q(),y=4;set(PEL,-1,0,y);set(CH,-15,0,y+8+s*.4);set(HD,-22.4,0,y+13+s*.4);now[PITCH]=-1.3;now[TILT]=.12;now[LOOKY]=0;set(FL,b1(o)+1,-o.hw-.6,y+8);set(FR,b1(o)-1,o.hw+1.4,y+6);now[PL]=now[PR]=1.1;set(AL,-7,-1.6,y+9+s);set(AR,-6,2,y+10+s);set(NL,-.3,-1,.1);set(NR,-.3,1,.1)};const b1=o=>o.leg[0]+o.leg[1]-4;
Z.helm=(b,ph)=>{const o=b.o,c=b.T*2.2*q(),r=9;set(CH,2,0,o.sh-.6);set(HD,2.6,0,o.hz-.4);set(AL,12,-r*cos(c*.5)-1,36+r*sin(c));set(AR,12,r*cos(c*.5)+1,36-r*sin(c));set(NL,-.4,-1,-.3);set(NR,-.4,1,-.3);now[TILT]=sin(c)*.05};
Z['work/helm']=Z.helm;
Z['work/net']=(b,ph,p)=>{job=p;const o=b.o,u=p<.3?p/.3:p>.62?1-(p-.62)/.38:1;set(PEL,-2.4,0,o.hip-2*u);set(CH,4+3*u,0,o.sh-3*u);set(HD,7+4*u,0,o.hz-4*u);now[PITCH]=1.2;set(FL,5,-o.hw-1,4);set(FR,-5,o.hw+1,4);set(AR,14,2.4,40-6*u);set(AL,5,-3.4,35-1*u);set(NL,-.4,-1,.1);set(NR,-.2,1,-.2)};
Z['work/bell']=()=>{const o=B.o,c=.5+.5*sin(B.T*7.4);set(PEL,-1,0,o.hip-c*2);set(CH,1.6,0,o.sh-c*3);set(HD,2.6,0,o.hz-c*3.4);now[PITCH]=-1+c;set(AR,12,1.4,50-c*16);set(NR,-.2,1,-.4);set(AL,11.6,-1.2,45-c*16);set(NL,-.2,-1,-.4)};
Z['work/match']=()=>{const o=B.o;set(CH,2.4,0,o.sh+.6);set(HD,2.8,0,o.hz+.8);now[PITCH]=-1.3;set(FL,1,-o.hw,5.4);set(FR,1,o.hw,5.4);now[PL]=now[PR]=-.4;set(AR,12,7,56+sin(B.T*6)*.5);set(NR,-.3,1,-.4);set(AL,7,-3.4,50);set(NL,-.3,-1,-.3)};
Z['work/shovel']=()=>{const o=B.o,c=B.T*2.6,u=.5+.5*sin(c);set(PEL,-2.4,0,o.hip-3);set(CH,5,sin(c)*1,o.sh-5-u*2);set(HD,9,sin(c)*1.4,o.hz-7-u*2);now[PITCH]=1.2;set(FL,5,-o.hw-1.4,4);set(FR,-5,o.hw+1.4,4);set(AR,9+u*7,5,31-u*8+4);set(AL,14+u*8,-2,24-u*6);set(NL,-.4,-1,-.2);set(NR,-.4,1,-.2)};
/* === tools. The net: SN.people.net = how many cells it has to reach (1.4 to 3.2), and 36 units down */
P.net=2.2;
P.tools.net=(b,X,Y)=>{const x=b.x,p=job,u=p<.3?p/.3:p>.62?1-(p-.62)/.38:1,e=u*u*(3-2*u),L=P.net*33.9/b.k*(.62+.38*e),z=(34*(1-e)-33*e/b.k*1.05);pt(now[AL]-6,now[AL+1],now[AL+2]+3);const a=[b.X,b.Y];pt(L,0,z);const h=[b.X,b.Y],m=Math.hypot(h[0]-a[0],h[1]-a[1])||1,g=[(h[0]-a[0])/m,(h[1]-a[1])/m];line(...a,h[0]-g[0]*8,h[1]-g[1]*8,2,'#E3B878',DW);
 const w=sin(b.T*4)*1.6;way(x,[h[0]-8.6,h[1]],[h[0]-7+w,h[1]+15,h[0]+w,h[1]+16],[h[0]+7+w,h[1]+15,h[0]+8.6,h[1]]);x.closePath();ink('#5E86A8',1.3);paint('rgba(236,246,252,.72)');if(p>.5)put(x,[h[0]+w*.6,h[1]+8.6],.4+w*.05,1,()=>{x.beginPath();x.rect(-5.4,-3.6,10.8,7.2);ink(GY,1.2);paint(WH);way(x,[-5.4,-3.4],[0,1],[5.4,-3.4]);ink('#A79DB0',.8);x.fillStyle='#5CCBF5';for(let i=0;i<3;i++){const t=(b.T*1.7+i/3)%1;x.beginPath();x.ellipse(-4+i*4,7+t*12,.9,1.5,0,0,TAU);x.fill()}});x.beginPath();for(let i=-1;i<2;i++){x.moveTo(h[0]+i*5,h[1]+1);x.quadraticCurveTo(h[0]+i*5+w,h[1]+9,h[0]+i*2+w,h[1]+15)}for(const y of[5,10]){x.moveTo(h[0]-7.4+y*.1+w*.4,h[1]+y);x.quadraticCurveTo(h[0]+w*.6,h[1]+y+3,h[0]+7.4-y*.1+w*.4,h[1]+y)}ink('#7FA8C8',.8);x.beginPath();x.ellipse(h[0],h[1],9,4.2,0,0,TAU);ink('#7A2430',3.4);ink('#F0604E',2)};
P.tools.match=(b,X,Y,s)=>{const x=b.x;line(X,Y,X+s*2.4,Y-6.4,1.2,'#F2D9A6',DW);const f=sin(b.T*13)*.5,p=[X+s*2.6,Y-8];sh(x,[[p[0],p[1]+2.4],[p[0]-3,p[1]+.6,p[0]+f,p[1]-6],[p[0]+3,p[1]+.6,p[0],p[1]+2.4]],'#FF9A2E','#C9591A',.9);ov(p[0],p[1]+.4,1.1,1.6,'#FFF3A0')};
P.tools.bell=()=>{};P.tools.helm=()=>{};
P.tools.shovel=(b,X,Y)=>{const x=b.x;pt(now[AL],now[AL+1],now[AL+2]);const a=[b.X,b.Y],g=[a[0]-X,a[1]-Y],m=Math.hypot(...g)||1;g[0]/=m;g[1]/=m;const e=[a[0]+g[0]*13,a[1]+g[1]*13];line(X-g[0]*7,Y-g[1]*7,...e,2.2,OAK,DW);put(x,e,Math.atan2(g[1],g[0])-PI/2,1,()=>{sh(x,[[-4.4,-1],[4.4,-1],[4,7],[0,10,-4,7]],'#8C95A0','#2E3440',1.3);for(const[a,c]of[[-1.6,3],[1.6,2],[0,5]])ov(a,c,2,1.7,'#2E2A34','#120E18')})};
/* === what is carried */
const stack=(X,Y,l)=>{const x=B.x,n=min(5,l.length);for(let i=0;i<n;i++){const r=n>3?i>>1:i;x.save();x.translate(X+(n>3?(i===4?0:i%2?8:-8):n>1?i%2?1.4:-1:0),Y+10-r*9.4+(n>3?i%2*2:0));SN.kit.parcel(x,l[i],n>1?.62:.74);x.restore()}},late=['steamer','treetop','circus','cottage'];
/* only in the houses of the post: the courier of the first four keeps his own box */
if(!Object.getOwnPropertyDescriptor(P.goods,'parcel'))Object.defineProperty(P.goods,'parcel',{enumerable:true,configurable:true,get:()=>SN.house&&late.includes(SN.house.id)?(b,X,Y,h)=>stack(X,Y,h&&h.l||[h&&h.v||0]):undefined});
P.goods.letter=(b,X,Y)=>{const x=b.x;put(x,[X,Y-1],-.1,1,()=>{x.beginPath();x.roundRect(-7,-4.8,14,9.6,.8);ink(GY,1.4);paint(WH);way(x,[-7,-4.4],[0,1.4],[7,-4.4]);ink('#A79DB0',1);ov(0,1,1.9,1.8,RED,RK)})};
P.goods.letters=(b,X,Y,h)=>{const x=b.x,n=min(8,h&&h.n||1),c=pal('#4E86C4','#16345A');for(let i=0;i<min(4,1+n/2|0);i++)put(x,[X-5+i*3.4,Y-6-(i%2)*2.4],-.3+i*.2,1,()=>{x.beginPath();x.rect(-4,-3.4,8,8);ink(GY,1.2);paint([WH,'#DCEEFA',CR,WH][i])});const w=7.6+n*.35;way(x,[X-w,Y-3.6],[X,Y-1,X+w,Y-3.6],[X+w*.94,Y+7],[X,Y+11.4,X-w*.94,Y+7]);x.closePath();ink(c.k,1.6);paint(grad(x,[X-w,0],[X+w,0],[0,c.l],[.45,c.c],[1,c.d]));horn(X-1.4,Y+4,.72);x.fillStyle='#5CCBF5';for(let i=0;i<2;i++){const u=(b.T*1.1+i*.5)%1;x.globalAlpha=1-u*.8;x.beginPath();x.ellipse(X-4+i*8,Y+10+u*11,1.1,1.7,0,0,TAU);x.fill()}x.globalAlpha=1};
P.goods.cabbage=(b,X,Y)=>SN.kit.more.cabbage(b.x,X,Y+4,8);
P.goods.ticket=(b,X,Y)=>put(b.x,[X,Y-2],-.1,.8,()=>{const x=b.x;x.scale(1,1);SN.items.icon(x,'ticket',0,0,19)});
})(globalThis.SN=globalThis.SN||{});
