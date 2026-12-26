/* Granny Zoya's house and yard, November: its paintings (D2). Painted once into cached pictures, except sky(),
   live(), glow() and the moving parts of stations. Scenery keeps soft outlines in its own colour; plum lines
   belong to things that can be tapped.

   snow: S.snow 0..1. From 0 the flakes fall, thicker and thicker; from .15 it begins to lie: roof, sills, fence,
   grass, well, coop, wood, swan. 1 = everything white, more falling quietly.
   fire: S.m.fire.cold 0..1 frosts the windows; a day without that mechanic has a warm oven all day.

   What to look for: eight of the forty buckets of the telegram (the rest is in the jars), the height marks on
   the parlour's door post, a dentist's chair that has retired together with its dentist, a cuckoo clock that is
   always wrong, felt boots on the oven, a swan that used to be a tyre. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape,folds,stitch,box,inset}=K, mix=SN.mix,dk=SN.dk,lt=SN.lt,al=SN.alpha,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,clamp=SN.clamp;
const P=SN.places.granny, room=id=>P.rooms.find(r=>r.id===id), wins=id=>P.windows.filter(w=>w.room===id), win=id=>wins(id)[0];
const R0=s=>SN.rng('granny'+s), INK=SN.INK;
const dot=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const line=(x,d,c,w=.6)=>path(x,d,null,c,w);
const at=(x,X,Y,r,k,f)=>{x.save();x.translate(X,Y);if(r)x.rotate(r);if(k!==1)x.scale(k,k);f(x);x.restore()};
const wallShadow=(x,X,Y,w,h,a=.2)=>{x.save();x.translate(1.2,2);soft(x,rd(X,Y,w,h,1.5),'#3a1238',2.6,a);x.restore()};
const wood=(x,X,Y,w,h,c,o={})=>shape(x,rd(X,Y,w,h,o.r==null?.8:o.r),X,Y,w,h,{col:c,lw:.6,tex:g=>K.fibres(g,X,Y,w,h,R0('w'+X+Y),w>=h?'h':'v',.12),...o});
const enamel=(x,d,X,Y,w,h,c,o)=>shape(x,d,X,Y,w,h,{col:c,side:true,light:.5,lw:.6,...o});
const LOG='#BE8D5E', LOG2='#A97A50', FLOOR='#AE6240', LIME='#F1E9DA', BLUE='#6FA3C2', BLUE2='#5E8FB0', SLATE='#9BA3AE', LACE='#FFFDF6';
/* the roof: one straight line down each side */
const PEAK=-54, SLOPE=.784, roofY=X=>PEAK+abs(X-200)*SLOPE;

/* ================= small things used in many rooms ================= */
/* late yellow-green apples in the buckets, so that a red one on the floor is always one to pick up */
function apple(x,X,Y,r,c){el(x,X,Y,r,r*.92,rad(x,X-r*.35,Y-r*.4,r*1.6,[0,lt(c,.6)],[.55,c],[1,dk(c,.26)]),dk(c,.42),.35);line(x,`M${X} ${Y-r*.8}l${r*.2} ${-r*.5}`,'#7E5A3C',.4)}
const APPLES=['#D9CF7A','#CDC46A','#E2D48A','#D3B968','#C9C872','#DDB07A'];
/* scenery, so without a dark line: the edge is the pail's own colour, only a little deeper */
function pail(x,X,Y,k=1,kind=0){at(x,X,Y,0,k,x=>{const R=R0('p'+X+Y),c=['#B9C1CA','#EAE4D6','#A9C2CC','#CFAE86'][kind%4],e=dk(c,.2);contact(x,0,.6,8,2.2,.34);
  for(const[a,b,r]of[[-3.4,-11,2.5],[3.2,-11.2,2.5],[0,-11.6,2.6],[-1.7,-13.6,2.4],[2,-13.8,2.3],[.2,-15.8,2.2]]){const q=APPLES[R()*APPLES.length|0];el(x,a,b,r,r*.92,rad(x,a-r*.35,b-r*.4,r*1.6,[0,lt(q,.5)],[.6,q],[1,dk(q,.14)]),dk(q,.2),.3)}
  if(kind%4===3){shape(x,'M-6.6 -10h13.2l-1.4 10q-5.2 1.4 -10.4 0z',-6.6,-10,13.2,10,{col:c,side:true,lw:.4,line:e,dark:.12,tex:g=>{for(let j=0;j<4;j++)for(let i=0;i<7;i++){const a=-7+i*2+(j%2);line(g,`M${a} ${-8.6+j*2.4}q1 -1 2 0`,'rgba(255,240,205,.5)',.7)}}});line(x,'M-6.4 -9.6Q0 -23 6.4 -9.6',dk(c,.16),.8)}
  else{path(x,'M-6.4 -10h12.8l-1.6 9.4q-4.8 1.6 -9.6 0z',lin(x,-6.4,0,6.4,0,[0,dk(c,.12)],[.3,lt(c,.36)],[.6,c],[1,dk(c,.16)]),e,.4);rr(x,-6.8,-10.6,13.6,1.5,.7,lt(c,.36),e,.35);if(kind%4===1){line(x,'M-6 -8.6h12','#9CBACB',.7);dot(x,0,-5,1.7,'#E3ACAA')}
    line(x,'M-6.2 -9.8Q-9.4 -1.6 0 -4.2',al(dk(c,.3),.5),.5)}})}
/* a jar of something put up in August */
const PUT=['#B4475A','#D98A3E','#8E9E4A','#7E3E5E','#E0B45A','#A85A3E','#C9C08A'];
function jar(x,X,B,w,h,c,lid){rr(x,X,B-h*.86,w,h*.86,w*.2,lin(x,X,0,X+w,0,[0,lt(c,.2)],[.3,lt(c,.34)],[.6,c],[1,dk(c,.28)]),al(dk(c,.5),.7),.35);x.fillStyle='rgba(255,252,240,.45)';x.fillRect(X+w*.18,B-h*.74,w*.13,h*.5);
  rr(x,X+w*.08,B-h,w*.84,h*.17,.4,lid||'#D9BE7A',al('#6E4A33',.6),.3)}
const jars=(x,X,B,w,R,o={})=>{let a=X;const s=o.s||1;while(a<X+w-4*s){const q=(4.4+R()*2.2)*s,h=(7+R()*3)*s;if(a+q>X+w)break;jar(x,a,B,q,h,PUT[R()*PUT.length|0],R()<.3?'#E9E2D2':null);a+=q+.5}};
/* knitted lace: a half-round edge */
const lace=(x,X,Y,w,n,r=1.6)=>{for(let i=0;i<n;i++){const a=X+w*(i+.5)/n;el(x,a,Y,w/n*.52,r,LACE,'rgba(120,96,130,.45)',.3);dot(x,a,Y+r*.15,.35,'rgba(120,96,130,.55)')}};
/* woven rag rug, stripe by stripe; every stripe used to be somebody's shirt */
const RAGS=['#A8564E','#D9B77E','#6F93A6','#C98A6A','#8E9E72','#E3D3B4','#8A5A78','#B9764A'];
function ragrug(x,X,Y,w,h,s){const R=R0('rag'+s);x.save();contact(x,X+w/2,Y+h*.6,w*.54,h*.62,.2);x.globalAlpha=.9;const d=`M${X+2} ${Y}H${X+w-2}L${X+w} ${Y+h}H${X}z`;
  inside(x,d,()=>{let a=X-1,i=0;while(a<X+w+1){const q=2+R()*4.4,c=mix(RAGS[(i++*3+(R()*2|0))%RAGS.length],'#B98A6A',.28);x.fillStyle=lin(x,0,Y,0,Y+h,[0,dk(c,.1)],[.5,c],[1,lt(c,.16)]);x.fillRect(a,Y,q+.3,h);x.fillStyle='rgba(58,18,56,.12)';x.fillRect(a,Y,.4,h);a+=q}
    x.strokeStyle='rgba(255,246,226,.13)';x.lineWidth=.5;x.beginPath();for(let b=Y;b<Y+h;b+=1.5){x.moveTo(X,b);x.lineTo(X+w,b+.3)}x.stroke();grain(x,X,Y,w,h,.6)});path(x,d,null,'rgba(94,50,44,.5)',.5);
  for(let q=0;q<h;q+=1.6)for(const e of[X,X+w])line(x,`M${e} ${Y+q}h${e===X?-2:2}`,'#CDB797',.5);x.restore()}
/* a string of something that dries */
function garlic(x,X,Y,n,c,s=1){line(x,`M${X} ${Y-3}V${Y+n*3.4*s}`,'#B59A6E',.9);for(let i=0;i<n;i++)for(const q of[-1,1]){const a=X+q*1.9*s+(i%2)*.3,b=Y+i*3.4*s+(q>0?1.2:0);el(x,a,b,2*s,1.9*s,rad(x,a-.6,b-.7,3*s,[0,lt(c,.55)],[.6,c],[1,dk(c,.25)]),dk(c,.4),.35);line(x,`M${a} ${b-1.6*s}q${-q*.6} -1 ${-q*1.4} -1.4`,dk(c,.3),.4)}}
function herbs(x,X,Y,k,c){at(x,X,Y,0,k,x=>{line(x,'M0 -3V2','#B59A6E',.8);for(let i=0;i<9;i++){const a=(i-4)*.12,l=9+(i*7%5);line(x,`M${a*2} 2q${a*8} ${l*.5} ${a*22} ${l}`,dk(c,.2),.6);for(let j=2;j<6;j++){const t=j/6;K.leaf(x,a*2+a*20*t,2+l*t,2.6,1.3,{rot:1.57+(j%2?.8:-.8),col:mix(c,'#C9B98A',(i*j%4)/8),lw:.2})}}rr(x,-1.7,1,3.4,1.7,.6,'#C98A6A','#7E4B3A',.35)})}
const strung=(x,X0,Y0,X1,Y1,sag,n,f)=>{line(x,`M${X0} ${Y0}Q${(X0+X1)/2} ${(Y0+Y1)/2+sag*2} ${X1} ${Y1}`,'#B59A6E',.5);for(let i=0;i<n;i++){const t=(i+.6)/(n+.2),u=1-t;f(u*u*X0+2*u*t*(X0+X1)/2+t*t*X1,u*u*Y0+2*u*t*((Y0+Y1)/2+sag*2)+t*t*Y1,i)}};
const slice=(x,X,Y,r=2)=>{el(x,X,Y,r,r*.95,'#E3C48E','#A9794A',.45);el(x,X,Y,r*.4,r*.34,'#B98A56')};
/* felt boots, always in pairs, never in a pair */
function boots(x,X,B,k,c){at(x,X,B,0,k,x=>{contact(x,2,.4,9,1.8,.35);for(const[q,z]of[[5.4,.06],[0,0]]){const d=`M${q-2.6} -13h5.2l.3 8.6q4.4 .4 4.4 3.2q0 1.4 -2 1.4h-6.4q-1.8 0 -1.8 -1.8z`;shape(x,d,q-2.6,-13,10,13,{col:lt(c,z),side:true,lw:.55});soft(x,`M${q-2} -5.4q2 1.6 4.6 .8`,dk(c,.5),.8,.4)}})}

/* ================= outside: hillside, gable, slate ================= */
/* beside the house: orchards on the slope. Seen on short wide phones */
function beside(x,o){const a=o&&o.area,R=R0('beside');for(const[X,w,s]of[[-46,48,-1],[398,48,1]]){if(a&&(s<0?a.x>-3:a.x+a.w<403))continue;x.save();x.beginPath();x.rect(X,100,w,330);x.clip();
    x.fillStyle=lin(x,0,104,0,430,[0,al('#9FA58C',0)],[.04,'#A3A689'],[.2,'#A89F6E'],[.6,'#A2965C'],[1,'#96904E']);x.fillRect(X,100,w,330);
    for(let i=0;i<10;i++){const Y=126+i*32,c=['#B98A46','#A8743E','#8E8A4E','#C49A52','#9A5E3E'][i*3%5];for(let j=0;j<3;j++){const q=X+4+((i*17+j*19)%w),z=5+i*.8;contact(x,q,Y+z*1.4,z,2,.22);line(x,`M${q} ${Y+z*1.4}V${Y}`,'#7E6250',.9);for(const[p,r,t]of[[-.5,.1,.7],[.5,.16,.66],[0,-.4,.8]])el(x,q+p*z,Y+r*z,t*z,t*z*.86,rad(x,q+p*z-z*.2,Y+r*z-z*.3,z,[0,lt(mix(c,'#A9A98E',.4-i*.03),.25)],[1,dk(mix(c,'#A9A98E',.4-i*.03),.14)]))}}
    grain(x,X,100,w,330,.5);x.fillStyle=s<0?lin(x,-20,0,0,0,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.3)']):lin(x,400,0,420,0,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,112,w,320);x.restore()}}

/* the shape of the attic inside: a flat tie above, two slopes */
const loftD=(m=0)=>{const t=roofY(200)+0,b=110,l=72+m,r=328-m,T=8+m,g=12+m*.8,q=(T-PEAK-g)/SLOPE;return`M${l} ${b}V${roofY(l)+g}L${200-q} ${T}H${200+q}L${r} ${roofY(r)+g}V${b}z`};
function gable(x){const R=R0('gable'),g=`M200 ${PEAK}L424 ${roofY(424)}V126H-24V${roofY(-24)}z`;
  /* chimney, whitewashed, with a tin hat; it goes down through the attic into the oven */
  K.metal(x,277,-34,26,4,{col:'#8E98A2',d:'M276 -29L290 -38L304 -29z',lw:.6});for(const q of[280,298])line(x,`M${q} -29v6`,'#6E7682',1);
  K.brick(x,280,-24,20,46,{col:'#C98A74',col2:'#E9DCC8',size:[6.8,3.6],rnd:R0('ch')});rr(x,280,-24,20,46,0,null,dk('#C98A74',.45),.6);shape(x,rd(278,-25,24,4,.8),278,-25,24,4,{col:'#E3D2BE',lw:.6});
  /* boards of the gable: a hundred summers old */
  inside(x,g,()=>{K.boards(x,-26,PEAK-2,452,190,{flat:'v',n:52,col:'#B99468',rnd:R0('gb')});x.fillStyle=lin(x,0,PEAK,0,126,[0,'rgba(58,18,56,.30)'],[.5,'rgba(58,18,56,.05)'],[1,'rgba(58,18,56,.14)']);x.fillRect(-26,PEAK,452,190)});
  /* a carved sun under the ridge */
  at(x,200,-15,0,1,x=>{for(let i=0;i<13;i++){const a=-3.14+i*3.14/12;path(x,`M${cos(a)*7} ${sin(a)*7}L${cos(a-.1)*17} ${sin(a-.1)*17}L${cos(a+.1)*17} ${sin(a+.1)*17}z`,i%2?BLUE:LACE,al('#5E4A44',.5),.35)}path(x,'M-7 0a7 7 0 0 1 14 0z','#E0B45A','#8A5A2A',.6);wood(x,-21,0,42,3.4,LACE)});
  /* the slates, edge on, and under them a blue carved board */
  for(const s of[-1,1]){const e=228,yy=t=>PEAK+t*SLOPE;
    shape(x,`M200 ${PEAK-9}L${200+s*e} ${yy(e)-9}v7L200 ${PEAK-2}z`,s<0?200-e:200,PEAK-9,e,190,{col:SLATE,lw:.6,dark:.1});
    for(let i=0;i<48;i++){const t=(i+.5)*e/48,X=200+s*t,Y=yy(t)-8.4;path(x,`M${X-2.5} ${Y+1.6-s*1.9}q${s*.4+1.6} -4.4 5 ${s*3.8}l0 4.4h-5z`,i%2?lt(SLATE,.24):dk(SLATE,.06),al(dk(SLATE,.5),.5),.35)}
    const d=`M200 ${PEAK-2.4}L${200+s*e} ${yy(e)-2.4}v9L200 ${PEAK+6.6}z`;shape(x,d,s<0?200-e:200,PEAK-3,e,190,{col:BLUE,lw:.7,dark:.12});
    for(let i=0;i<38;i++){const t=(i+.7)*e/38,X=200+s*t,Y=yy(t)+7;path(x,`M${X-3} ${Y-s*2.3}q3 5.6 6 ${s*4.7}z`,BLUE,al(dk(BLUE,.45),.7),.45);dot(x,X,Y-3.6,.85,LACE);line(x,`M${X-2.4} ${Y-6.4-s*1.9}L${X+2.4} ${Y-6.4+s*1.9}`,'rgba(255,253,246,.55)',.5)}
    x.save();x.translate(0,9);soft(x,`M200 ${PEAK+7}L${200+s*e} ${yy(e)+7}`,'#3a1238',4,.3);x.restore()}
  /* a starling's house, let until March */
  at(x,357,87,.0,1,x=>{wallShadow(x,-5,-11,10,14,.24);wood(x,-5,-10,10,14,'#A9825A');path(x,'M-7 -9.4L0 -15l7 5.6z',lin(x,0,-15,0,-9,[0,'#8E98A2'],[1,'#6E7682']),'#4E4A56',.5);el(x,0,-4.6,2,2,'#4A2F38','#6E4A33',.5);line(x,'M0 -.6v2.4','#8E6444',.9);line(x,'M-3 1.8h6','#8E6444',.9)});
  wood(x,195.4,PEAK-13,9.2,17,BLUE,{r:2,line:dk(BLUE,.45)});path(x,`M200 ${PEAK-9}l2.4 3 -2.4 3 -2.4 -3z`,LACE)}

/* ================= the frame of the house ================= */
const joist=(x,Y,X=-5,w=410,h=4.4)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,lt(LOG2,.34)],[.3,LOG2],[1,dk(LOG2,.34)]);x.fillRect(X,Y,w,h);K.fibres(x,X,Y,w,h,R0('j'+Y),'h',.12);x.fillStyle='rgba(255,240,205,.5)';x.fillRect(X,Y,w,.6);x.fillStyle=al(dk(LOG2,.7),.6);x.fillRect(X,Y+h-.5,w,.5);
  for(let q=X+14;q<X+w;q+=34)el(x,q,Y+h*.5,1.5,1.5,lt(LOG2,.3),al(dk(LOG2,.5),.6),.35)};
function shell(x){
  for(const X of[-3,396])wood(x,X,112,7,292,'#A97A50',{side:X<0,r:0,line:0});
  /* corners: the ends of the logs, one over the other */
  for(const X of[-4,404])for(let y=119;y<404;y+=11.4){const r=5.8,c=mix(LOG,LOG2,(y*7%10)/10);el(x,X,y,r,r,rad(x,X-1.6,y-1.8,r*1.5,[0,lt(c,.42)],[.6,lt(c,.14)],[1,dk(c,.24)]),dk(c,.5),.6);for(const q of[.7,.42,.16])el(x,X+.2,y,r*q,r*q*.94,null,al(dk(c,.5),.4),.4);line(x,`M${X} ${y}l${r*.6} ${-r*.4}`,al(dk(c,.6),.45),.4)}
  joist(x,110);joist(x,270);joist(x,400);
  shaft(x);
  /* beam ends over the rooms */
  for(const y of[110,270])for(const q of[56,118,252,350]){el(x,q,y+3.4,3.1,3,rad(x,q-1,y+2.4,4.4,[0,lt(LOG2,.4)],[1,dk(LOG2,.16)]),dk(LOG2,.5),.5);el(x,q,y+3.4,1.6,1.5,null,al(dk(LOG2,.5),.5),.35)}}

/* ---------- the way up: a ladder to the children, broad steps to the veranda ---------- */
function shaft(x){const X=170,W=32;
  K.boards(x,X,114,W,156,{flat:'v',n:5,col:'#A87A52',rnd:R0('sh1')});K.boards(x,X,274,W,126,{flat:'v',n:5,col:'#9A7250',rnd:R0('sh2')});
  for(const[y,h]of[[114,40],[274,34]]){x.fillStyle=lin(x,0,y,0,y+h,[0,'rgba(58,18,56,.42)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,y,W,h)}
  K.boards(x,X,236,W,34,{col:FLOOR,n:5,vp:120,rnd:R0('shf')});
  /* coats nobody has worn since spring, and one that is worn every day */
  for(const[a,c,l]of[[175,'#7E8A6A',38],[196,'#8A6A72',34]]){line(x,`M${a} 166v3`,'#5E4A44',1.2);path(x,`M${a-1.6} 169q-3 1 -3.6 5l-1 ${l-8}q5 2 10 0l-.4 ${-l+8}q-.6 -4 -3.4 -5z`,lin(x,a-5,0,a+5,0,[0,dk(c,.2)],[.4,lt(c,.1)],[1,dk(c,.24)]),al(dk(c,.5),.7),.5);soft(x,`M${a-1} 175l-1 ${l-12}`,dk(c,.5),1,.4)}
  /* the ladder */
  const rail=(x0,y0,x1,y1)=>{line(x,`M${x0+1.2} ${y0+1}L${x1+1.4} ${y1+1}`,'rgba(58,18,56,.28)',3.4);line(x,`M${x0} ${y0}L${x1} ${y1}`,dk('#B98455',.4),3.4);line(x,`M${x0} ${y0}L${x1} ${y1}`,'#C08E5E',2.5);line(x,`M${x0-.5} ${y0}L${x1-.5} ${y1}`,'rgba(255,236,196,.6)',.6)};
  for(let i=0;i<14;i++){const y=112+i*10.4,h=8+i*.16;x.fillStyle='rgba(58,18,56,.24)';x.fillRect(186-h,y+2,h*2,2);rr(x,186-h,y,h*2,2.7,.9,lin(x,0,y,0,y+2.7,[0,lt('#C08E5E',.42)],[.5,'#C08E5E'],[1,dk('#C08E5E',.3)]),dk('#B98455',.45),.4);x.fillStyle='rgba(255,240,206,.35)';x.fillRect(186-h*.4,y+.3,h*.8,.6)}
  rail(178,110,175.4,258);rail(194,110,196.6,258);
  /* steps down, hollow in the middle from a hundred years of the same feet */
  {const n=9,y0=274,y1=372;for(let i=0;i<n;i++){const y=y0+(y1-y0)*i/n,h=(y1-y0)/n,a=11.4+i*.42,c=mix('#A9764C','#BE8A5A',(i*5%7)/7);x.fillStyle=lin(x,0,y,0,y+h,[0,lt(c,.3)],[.5,lt(c,.1)],[.54,dk(c,.22)],[1,dk(c,.36)]);x.fillRect(186-a,y,a*2,h);x.fillStyle='rgba(255,240,206,.5)';x.fillRect(186-a,y,a*2,.5);x.fillStyle='rgba(255,236,200,.22)';x.beginPath();x.ellipse(186,y+h*.3,a*.5,1.6,0,0,TAU);x.fill()}
    for(const s of[-1,1]){path(x,`M${186+s*11.2} 274L${186+s*15.4} 372h${-s*1.6}L${186+s*9.8} 274z`,'#8E5E40',al('#4E2E2A',.5),.4)}}
  K.boards(x,X,372,W,30,{col:'#A3704A',n:5,vp:100,rnd:R0('shg')});x.fillStyle=lin(x,0,372,0,380,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,372,W,8);
  /* door posts on both sides, down to where the door begins */
  for(const[y,h]of[[114,82],[274,64]])for(const s of[0,1]){const a=s?199:168;wood(x,a,y,5,h,'#C79A6C',{side:true,r:.4})}
  for(const[y,h]of[[196,74],[338,62]])for(const s of[0,1]){const a=s?199.6:168.4;x.fillStyle=lin(x,a,0,a+4,0,[0,'#D0A476'],[1,'#8E5E42']);x.fillRect(a,y,4,h);x.fillStyle='rgba(58,18,56,.3)';x.fillRect(a,y,4,3)}
  /* the notches: Dasha at four, at five, at six; then she could reach the pencil herself. Room is left above */
  for(const[y,c]of[[214.6,'#C4506A'],[219.6,'#C4506A'],[225,'#C4506A']]){line(x,`M168.4 ${y}h4.4`,'#5E3A34',.9);line(x,`M168.4 ${y+.7}h4.4`,'rgba(255,240,206,.6)',.4);dot(x,174.4,y-.6,.75,c)}
  /* lanterns for people who carry buckets at night */
  for(const y of[126,282]){line(x,`M186 ${y-12}v5`,'#6E5A4A',.8);K.lamp(x,181,y-8,10,15,{kind:'lantern',shadow:false,col2:'#8E98A2'})}
  for(const[y,h]of[[114,156],[274,126]]){x.fillStyle=lin(x,X,0,X+W,0,[0,'rgba(58,18,56,.24)'],[.22,'rgba(58,18,56,0)'],[.78,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.24)']);x.fillRect(X,y,W,h)}}

/* soft darkness along the side walls, and floor and wall helpers */
const sides=(x,r)=>{const y=r.line,h=r.y+r.h-y;for(const s of[0,1]){const a=s?r.x+r.w-13:r.x;x.fillStyle=lin(x,a,0,a+13,0,[s?1:0,'rgba(58,18,56,.24)'],[s?0:1,'rgba(58,18,56,0)']);x.fillRect(a,y,13,h)}};
const floor=(x,id,o)=>{const r=room(id);K.boards(x,r.x,r.line,r.w,r.y+r.h-r.line,Object.assign({rnd:R0(id+'f')},o));
  /* oil paint: a broad quiet shine */
  if(o.shine)for(let i=0;i<4;i++){const a=r.x+r.w*(.14+i*.24),y=r.line+14+(i%2)*22;x.save();x.translate(a,y);x.scale(1,.2);x.fillStyle=rad(x,0,0,34,[0,`rgba(255,236,206,${o.shine})`],[1,'rgba(255,236,206,0)']);x.fillRect(-34,-34,68,68);x.restore()}
  sides(x,r)};
const ceil=(x,r,a=.34)=>{x.fillStyle=lin(x,0,r.y,0,r.y+12,[0,`rgba(58,18,56,${a})`],[1,'rgba(58,18,56,0)']);x.fillRect(r.x,r.y,r.w,12)};
const skirt=(x,r,c,h=4.4)=>{wood(x,r.x,r.line-h,r.w,h,c,{r:0,line:0});x.fillStyle='rgba(58,18,56,.24)';x.fillRect(r.x,r.line-h-.5,r.w,.5)};

/* ================= attic ================= */
function attic(x){const r=room('attic'),w=win('attic'),R=R0('at');
  inside(x,loftD(),()=>{
    K.boards(x,r.x,0,r.w,r.line,{flat:'v',n:24,col:'#C2976A',rnd:R0('atw')});x.fillStyle=lin(x,0,8,0,64,[0,'rgba(58,18,56,.34)'],[.5,'rgba(58,18,56,.08)'],[1,'rgba(255,236,196,.08)']);x.fillRect(r.x,0,r.w,r.line);
    K.boards(x,r.x,r.line,r.w,46,{col:'#B98A5C',n:20,vp:120,rnd:R0('atf')});sides(x,r);
    /* the chimney comes through here: the warmest place in the house, so the cot stands beside it */
    K.concrete(x,288,-4,18,68,{col:LIME,marks:0,rnd:R0('atc')});x.fillStyle=lin(x,288,0,306,0,[0,'rgba(255,250,232,.3)'],[.6,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.24)']);x.fillRect(288,0,18,64);rr(x,288,-4,18,69,0,null,al(dk(LIME,.5),.6),.6);K.metal(x,293,44,8,6,{col:'#6E6A78',r:.6,lw:.5});dot(x,297,47,.8,'#D9BE7A');
    /* skis, a sledge */
    for(const[a,b]of[[313,.10],[317,.13]])at(x,a,92,b,1,x=>{shape(x,'M-1.5 0V-32q0 -5 3 -6.4q-.4 2.6 -.2 6.4V0z',-1.5,-38,4,38,{col:'#B9785A',side:true,lw:.5});line(x,'M-1.4 -14h2.8M-1.4 -17h2.8','#6E4A33',.7)});
    line(x,'M322 90L311 56','#A9834E',.8);
    /* hay in the corner; under it, last year's hay */
    const hay=(X,Y,w,h,n,s)=>{const d=`M${X} ${Y}Q${X+w*.06} ${Y-h*1.05} ${X+w*.4} ${Y-h}Q${X+w*.8} ${Y-h*1.1} ${X+w} ${Y}z`,H=R0('hay'+s);path(x,d,lin(x,0,Y-h,0,Y,[0,'#E0C27A'],[1,'#B08A4A']),'#8E6A3A',.6);x.lineCap='round';for(let i=0;i<n;i++){const a=X+H()*w,q=(a-X)/w,b=Y-H()*h*sin(min(1,.12+q*1.1)*3)*.95,l=3+H()*5,t=H()*2.4-1.2;line(x,`M${a} ${b}l${cos(t)*l*(H()<.5?-1:1)} ${sin(t)*l*.6}`,['#F0DA9A','#C9A45A','#9A7A3E','#E6CC82'][H()*4|0],.45)}};
    contact(x,92,80,26,4,.4);hay(72,82,40,30,150,1);
    /* a rocking horse that carried Dasha as far as the garden gate */
    at(x,86,58,-.06,.62,x=>{const c='#D9A08A',l='#7E4B4A';line(x,'M-15 3Q0 9 15 3','#8E5E40',2.2);line(x,'M-9 4L-7 -7M8 4L6 -7',l,2.6);line(x,'M-9 4L-7 -7M8 4L6 -7',c,1.6);shape(x,'M-9 -6q-1 -7 5 -7h7q2 -7 6 -9l1 -2 1.4 2q4 1.4 5.6 5l-1.6 1.8q-3 -.6 -4 .2q0 9 -5 9.4z',-9,-24,25,18,{col:c,lw:.6});line(x,'M6 -14q1 -6 5 -8M-9 -10q-4 2 -3 7','#8E5E40',1.6);shape(x,'M-3 -13.4q3 1.4 7 0v3.4q-3.4 1.4 -7 0z',-3,-14,7,5,{col:'#6F93A6',lw:.4});dot(x,12.4,-17.6,.7,'#4A2A38')});
    /* apples in rings, mushrooms, herbs: tea for the whole winter */
    strung(x,144,9,176,10,6,8,(a,b)=>slice(x,a,b+1,2.1));strung(x,206,10,252,10,6.4,10,(a,b,i)=>i%5===4?path(x,`M${a-2} ${b+1}q2 -3.4 4 0l-1.2 .4v2h-1.6v-2z`,'#A9764C','#6E4A33',.4):slice(x,a,b+1,2.1));
    herbs(x,126,16.5,.8,'#8E9A6A');herbs(x,134,11.5,.9,'#A88A6E');herbs(x,262,11,.95,'#9AA072');herbs(x,272,18,.8,'#B08A72');
    ceil(x,{x:r.x,y:6,w:r.w},.3)});
  /* rafters along the slopes, a tie beam */
  for(const s of[-1,1]){const X0=200+s*(128),X1=200+s*63,y=X=>roofY(X)+9.6;shape(x,`M${X1} ${y(X1)}L${X0} ${y(X0)}v5.4L${X1-s*6} ${y(X1)+3}z`,min(X0,X1),8,65,60,{col:LOG2,lw:.6})}
  wood(x,132,4.6,136,5,LOG2,{r:1});for(const q of[142,172,204,236,258])line(x,`M${q} 8.4v2.4`,'#5E4A44',.8);
  K.windowFrame(x,w.x,w.y,w.w,w.h,{col:'#8FB6CC',rnd:R0('atn')});
  /* short curtains, and the crate with the lamp that stands in this window */
  for(const s of[-1,1]){const e=s<0?w.x-3:w.x+w.w+3;path(x,`M${e} ${w.y-2}h${-s*10}q${s} 7 ${s*4.6} 12.6q${s*3.6} 3 ${s*4.6} 9z`,lin(x,e,0,e-s*10,0,[0,'#D9B4AE'],[1,'#F6E9DE']),'#A98A8A',.4);dot(x,e-s*3.4,w.y+5,.7,'#C4506A');dot(x,e-s*5.6,w.y+1.8,.7,'#C4506A');dot(x,e-s*1.6,w.y+9.6,.7,'#C4506A')}line(x,`M${w.x-5} ${w.y-2.4}h${w.w+10}`,'#8E5E40',1);
  contact(x,190,77,12,2.6,.45);box(x,181.4,61,17.2,15.4,{col:'#B98A5C',drawers:1,top:2.2,lw:.6,rnd:R0('atb')});
  /* the oil lamp: glass, wick, a shade of milk glass. It has never been late */
  contact(x,190,60.8,6,1.2,.35);path(x,'M185.6 60.6q-.6 -4.4 4.4 -4.4t4.4 4.4z','#7FA6A2','#4E6E6C',.5);rr(x,188,53.6,4,2.8,.6,'#D9BE7A','#8A6A3A',.4);path(x,'M187.6 53.6q-1.4 -4.4 1 -7.6v-4.4h2.8v4.4q2.4 3.2 1 7.6z','rgba(255,246,214,.75)','rgba(140,120,96,.7)',.4);path(x,'M190 53q-1.8 -2 0 -5q1.8 3 0 5z','#FFD98A');path(x,'M184 49.4q1 -6 3.6 -7h4.8q2.6 1 3.6 7z',lin(x,184,0,196,0,[0,'#F6E3B4'],[.4,'#FFFBEA'],[1,'#E3C48E']),'#A98A5E',.4);
  path(x,loftD(),null,dk(LOG2,.35),1);}

/* ================= parlour ================= */
/* the carpet on the wall: it was meant for the floor, but who would step on such beauty */
function wallCarpet(x,X,Y,w,h){const R=R0('kover'),c='#A2434A',cr='#E8CFA0',n='#4E3A56',cx=X+w/2,cy=Y+h/2;wallShadow(x,X,Y,w,h,.26);
  for(let q=X+.6;q<X+w;q+=1.5)line(x,`M${q} ${Y+h}l${R()*.6-.3} 3.2`,'#E3CFA8',.6);
  x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=lin(x,X,Y,X+w*.3,Y+h,[0,lt(n,.12)],[1,n]);x.fillRect(X,Y,w,h);
  /* border of little flowers */
  x.fillStyle=lin(x,0,Y,0,Y+h,[0,dk(c,.1)],[.4,c],[1,lt(c,.08)]);x.fillRect(X+1.4,Y+1.4,w-2.8,h-2.8);x.fillStyle=cr;x.fillRect(X+5.4,Y+5.4,w-10.8,h-10.8);x.fillStyle=n;x.fillRect(X+6,Y+6,w-12,h-12);
  const fl=(a,b,r,k)=>{for(let i=0;i<4;i++)dot(x,a+cos(i*1.57+.78)*r*.7,b+sin(i*1.57+.78)*r*.7,r*.55,k);dot(x,a,b,r*.4,'#F6E3B4')};
  for(let q=X+3.4;q<X+w-2;q+=4.6)for(const b of[Y+3.4,Y+h-3.4])fl(q,b,1.3,(q*10|0)%2?cr:'#8FA6A2');for(let b=Y+7.6;b<Y+h-5;b+=4.6)for(const a of[X+3.4,X+w-3.4])fl(a,b,1.3,'#D98A6A');
  x.fillStyle=lin(x,0,Y,0,Y+h,[0,dk(c,.06)],[1,lt(c,.1)]);x.fillRect(X+7,Y+7,w-14,h-14);
  /* corners and the great medallion */
  for(const a of[-1,1])for(const b of[-1,1]){const px=cx+a*(w/2-7),py=cy+b*(h/2-7);path(x,`M${px} ${py}h${-a*11}q${a*1} ${-b*2} ${a*3.4} ${-b*2.4}q${a*.4} ${-b*2.6} ${a*3.6} ${-b*3}q${a*.6} ${-b*2.2} ${a*4} ${-b*3}z`,n,cr,.5);fl(px-a*2.6,py-b*2.4,1.2,cr)}
  const med=(k,f,s)=>{let d='';for(let i=0;i<=40;i++){const t=i/40*TAU,q=1+.13*cos(t*8);d+=(i?'L':'M')+(cx+cos(t)*w*.27*k*q).toFixed(2)+' '+(cy+sin(t)*h*.33*k*q).toFixed(2)}path(x,d+'z',f,s,.6)};med(1,cr,dk(c,.4));med(.86,n,null);med(.62,c,cr);med(.36,cr,null);med(.2,n,null);
  for(const s of[-1,1]){path(x,`M${cx+s*w*.27} ${cy}l${s*3} -2.6 ${s*3} 2.6 ${-s*3} 2.6z`,cr);path(x,`M${cx} ${cy+s*h*.33}l-2.2 ${s*1.6} 2.2 ${s*1.8} 2.2 ${-s*1.8}z`,cr)}for(let i=0;i<8;i++){const t=i/8*TAU+.39;fl(cx+cos(t)*w*.19,cy+sin(t)*h*.235,1.2,i%2?'#D98A6A':'#8FA6A2')}
  /* pile and a slow wave: it hangs on nails */
  for(const l of[0,1]){x.strokeStyle=l?'rgba(255,236,206,.2)':'rgba(58,18,56,.2)';x.lineWidth=.45;x.beginPath();for(let i=0;i<w*h/3.4;i++){const a=X+R()*w,b=Y+R()*h;x.moveTo(a,b);x.lineTo(a+R()*.6-.3,b+1)}x.stroke()}
  for(let q=.14;q<1;q+=.24){soft(x,`M${X+w*q} ${Y}q2 ${h*.5} 0 ${h}`,'#3a1238',4,.18);soft(x,`M${X+w*q+4} ${Y}q2 ${h*.5} 0 ${h}`,'#fff3d6',3,.14)}grain(x,X,Y,w,h,.6);x.restore();rr(x,X,Y,w,h,.4,null,dk(c,.45),.6);
  for(let q=X+2;q<X+w;q+=(w-4)/5)dot(x,q,Y+.8,.8,'#D9BE7A')}
/* net curtains */
function tulle(x,X,Y,w,h,o={}){const R=R0('tul'+X);for(const s of[-1,1]){const e=s<0?X-5:X+w+5,W=w*.5+3,i=e-s*W,d=`M${e} ${Y-5}H${i}Q${i+s*1} ${Y+h*.4} ${e-s*W*.42} ${Y+h*.78}Q${e-s*W*.32} ${Y+h} ${e-s*W*.4} ${Y+h+o.drop}H${e}z`;
    path(x,d,lin(x,e,0,i,0,[0,'rgba(255,253,248,.92)'],[.4,'rgba(255,253,248,.6)'],[1,'rgba(255,253,248,.42)']),'rgba(170,150,170,.5)',.4);inside(x,d,()=>{for(let q=1;q<6;q++){const a=e-s*W*q/6;soft(x,`M${a} ${Y-5}Q${a+s} ${Y+h*.5} ${e-s*W*.4*q/6} ${Y+h+o.drop}`,q%2?'#B7A6C2':'#ffffff',1.4,.4)}
      x.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<16;i++){const a=X+R()*w,b=Y+R()*(h+o.drop);dot(x,a,b,.7,'rgba(255,255,255,.7)');dot(x,a+1.6,b+.6,.5,'rgba(255,255,255,.6)')}})}
  wood(x,X-9,Y-7.4,w+18,2.4,'#A9764C',{r:1.2});lace(x,X-7,Y-3.4,w+14,Math.round(w/2.6),1.7)}
function chair(x,X,s=1){at(x,X,0,0,1,x=>{const c='#A06C48';contact(x,0,.6,9,2.4,.38);for(const q of[-1,1])path(x,`M${q*4.4} -13h${q*2}l${q*1} 13h${-q*2}z`,lin(x,0,-13,0,0,[0,dk(c,.12)],[1,dk(c,.3)]),dk(c,.5),.45);line(x,'M-5.6 -5h11.2',dk(c,.25),1.2);shape(x,rd(-7.6,-15.6,15.2,3.4,1),-7.6,-15.6,15.2,3.4,{col:lt(c,.14),lw:.6});
  /* a round knitted seat */
  const q=['#A8564E','#6F93A6','#8E9E72','#D9A85E'][abs(X*3|0)%4];path(x,'M-6.4 -15.6q0 -2.8 6.4 -2.8t6.4 2.8z',lin(x,0,-18,0,-15,[0,lt(q,.3)],[1,q]),dk(q,.4),.4);line(x,'M-4.2 -16.4q4.2 -1.2 8.4 0','#F0DDB8',.8)})}
function parlour(x){const r=room('parlour'),w=win('parlour');
  K.log(x,r.x,r.y,r.w,r.line-r.y,{col:'#CB9C6C',size:12.8,rnd:R0('pl')});x.fillStyle='rgba(238,204,160,.12)';x.fillRect(r.x,r.y,r.w,r.line-r.y);ceil(x,r);
  floor(x,'parlour',{col:FLOOR,shine:.3});skirt(x,r,'#A9704A',4.4);
  wallCarpet(x,6,127,60,42);
  K.windowFrame(x,w.x,w.y,w.w,w.h,{rnd:R0('pw')});tulle(x,w.x,w.y,w.w,w.h,{drop:18});
  /* geranium on the sill, watered on Wednesdays */
  K.plant(x,133.6,w.y+w.h-15,12,16,{kind:'geranium',pot:'#B9705A',col2:'#D9566A',shadow:false,rnd:R0('pg')});
  /* the cuckoo clock's house; hands, pendulum and the cuckoo itself are alive */
  wallShadow(x,65.4,119,14,17,.24);path(x,'M64 124.6L72.4 116.4L80.8 124.6l-1.4 1.4H65.4z',lin(x,0,116,0,126,[0,'#9A6A48'],[1,'#7E5138']),'#5E3A34',.6);wood(x,66,124.4,12.8,14,'#A9764C');K.leaf(x,72.4,117.6,6,2.6,{rot:2.7,col:'#8E9E62',lw:.3});K.leaf(x,72.4,117.6,6,2.6,{rot:.44,col:'#8E9E62',lw:.3});rr(x,70,120.4,4.8,4,1,'#4A2A34','#5E3A34',.4);el(x,72.4,131.2,5,5,'#FFF6E2','#6E4A33',.6);for(let i=0;i<12;i++){const a=i*.5236;dot(x,72.4+cos(a)*4,131.2+sin(a)*4,.32,'#5B2744')}
  ragrug(x,10,247,154,17,1);;
  /* her slippers, and a second pair for whoever comes */
  for(const[a,c]of[[58,'#8A5A78'],[64,'#8A5A78']]){el(x,a,212.6,2.3,1.5,c,dk(c,.45),.4);el(x,a,212,1.5,.8,lt(c,.35))}}
/* lampshade of orange silk with a fringe: everybody had one, everybody remembers this light */
function abazhur(x,X,Y){line(x,`M${X} ${Y-20}V${Y-9}`,'#6E4A3C',.9);const c='#E8A05A',d=`M${X-7} ${Y-9.4}Q${X} ${Y-11.4} ${X+7} ${Y-9.4}Q${X+10} ${Y-2} ${X+18} ${Y+4.4}Q${X} ${Y+9} ${X-18} ${Y+4.4}Q${X-10} ${Y-2} ${X-7} ${Y-9.4}z`;
  for(let i=0;i<30;i++){const t=i/29,a=X-17.6+35.2*t,b=Y+4.4+sin(t*3.14)*2.3;line(x,`M${a} ${b}v${3.6+(i%2)*.8}`,i%2?'#C9743E':'#F2C07A',.75)}
  shape(x,d,X-18,Y-11,36,18,{col:c,side:true,light:.5,lw:.6});inside(x,d,()=>{for(let i=-3;i<4;i++)soft(x,`M${X+i*2} ${Y-10}Q${X+i*3} ${Y-3} ${X+i*5.6} ${Y+7}`,'#9A4A2C',.9,.4);x.fillStyle=rad(x,X,Y+3,15,[0,'rgba(255,246,206,.75)'],[1,'rgba(255,230,170,0)']);x.fillRect(X-18,Y-12,36,22)});line(x,`M${X-17.4} ${Y+4}Q${X} ${Y+8.6} ${X+17.4} ${Y+4}`,'#B9603A',1.4);rr(x,X-2,Y-12,4,2.6,1,'#D9BE7A','#8A5A2A',.4)}

/* ================= kitchen ================= */
function kitchen(x){const r=room('kitchen'),w=win('kitchen'),R=R0('ki');
  /* whitewash over the logs, one can still count them; below it blue oil paint, because it washes */
  K.log(x,r.x,r.y,r.w,r.line-r.y,{col:'#E6D9C4',size:12.8,rnd:R0('kl')});x.fillStyle='rgba(247,241,229,.72)';x.fillRect(r.x,r.y,r.w,r.line-r.y);ceil(x,r,.3);
  x.fillStyle=lin(x,0,162,0,190,[0,'rgba(134,178,190,.92)'],[1,'rgba(112,156,172,.95)']);x.fillRect(r.x,162,r.w,28);x.fillStyle='rgba(74,96,120,.5)';x.fillRect(r.x,161.4,r.w,1);for(let i=0;i<3;i++){x.fillStyle='rgba(255,255,255,.2)';x.fillRect(r.x,165.4+i*9,r.w,.7)}grain(x,r.x,160,r.w,30,.5);
  floor(x,'kitchen',{col:'#B56E46',shine:.26});skirt(x,r,'#8E5E46',4);
  K.windowFrame(x,w.x,w.y,w.w,w.h,{rnd:R0('kw')});
  /* a half curtain on a string, chequered; a pot of green onion on the sill */
  line(x,`M${w.x-4} ${w.y+15}H${w.x+w.w+4}`,'#8E98A2',.7);K.cloth(x,w.x-2,w.y+15.4,20,17,{col:'#D9838A',col2:'#FFF6EA',pattern:'check',step:2.6,hem:'wave',folds:4,flare:.6,lw:.5,stitch:0,rnd:R0('kc1')});K.cloth(x,w.x+w.w-14,w.y+15.4,16,17,{col:'#D9838A',col2:'#FFF6EA',pattern:'check',step:2.6,hem:'wave',folds:3,flare:.6,lw:.5,stitch:0,rnd:R0('kc2')});
  K.cloth(x,w.x-4,w.y-4.4,w.w+8,7,{col:'#D9838A',col2:'#FFF6EA',pattern:'check',step:2.6,hem:'wave',folds:6,flare:.4,lw:.5,stitch:0,rnd:R0('kc3')});
  for(let i=0;i<7;i++)line(x,`M${361+i*.9} 153q${i-3} -5 ${(i-3)*1.1} -${8+i%3*2}`,'#7FA85E',.9);K.glass(x,360,148.6,8,6.4,{liquid:'#CFE3DC',level:.7});
  /* the tear-off calendar is three days behind: these were good days */
  wallShadow(x,308,118,11,13,.2);rr(x,308,117,11.4,14,.6,'#C98A6A','#7E4B3A',.5);for(let i=2;i>=0;i--)rr(x,309.2+i*.25,120+i*.3,9,9.6,.3,'#FFFDF6','#B8A08E',.35);x.fillStyle='#C4506A';x.font='900 7px Rubik,sans-serif';x.textAlign='center';x.fillText('7',313.7,127.2);line(x,'M310.6 128.6h6','#B8A08E',.4);
  /* the wire radio: it says what time it is, and the cuckoo disagrees */
  /* onions and garlic by the chimney, where it is dry */
  garlic(x,308.6,137,3,'#D9A25E',.82);garlic(x,331,118,5,'#EFE3D2',.8);
  ragrug(x,216,247,148,16,2);}
/* The white oven. Granny calls it "she". One body: mouth, hob with an iron door, chimney, and on top the
   warm shelf with a quilt, felt boots, and a baron who has requisitioned it */
function ovenBody(x){const c=LIME,L=dk(c,.36);x.translate(-252,-206);contact(x,252,207,54,5,.5);
  /* breast of the chimney over the hob */
  K.concrete(x,272,114,28,50,{col:c,marks:0,rnd:R0('ov1')});x.fillStyle=lin(x,272,0,300,0,[0,'rgba(255,253,244,.4)'],[.5,'rgba(255,253,244,0)'],[1,'rgba(58,18,56,.2)']);x.fillRect(272,114,28,50);line(x,'M272 114V163M300 114V163',L,.6);
  K.metal(x,281,121,10,7,{col:'#6E6A78',r:.8,lw:.5});dot(x,286,124.5,1,'#D9BE7A');
  /* the tower */
  const T='M204 206V139.4q0 -1.6 1.6 -1.6H250.6q1.6 0 1.6 1.6V206z';shape(x,T,204,138,48,68,{col:c,side:true,light:.4,dark:.14,line:L,lw:.8,tex:g=>{const R=R0('ov2');for(let i=0;i<9;i++){const a=204+R()*48,b=140+R()*64,q=8+R()*14;g.fillStyle=rad(g,a,b,q,[0,R()<.5?'rgba(255,255,255,.35)':'rgba(120,90,110,.07)'],[1,'rgba(255,255,255,0)']);g.fillRect(200,136,56,72)}}});
  shape(x,rd(201.6,137,53,5,1.4),201.6,137,53,5,{col:lt(c,.2),line:L,lw:.7});soft(x,'M204 143.6H251','#3a1238',2,.3);
  /* painted by hand every Easter: blue leaves round the mouth */
  for(let i=0;i<9;i++){const t=-3.14+i*3.14/8,a=228+cos(t)*18,b=167+sin(t)*17;K.leaf(x,a,b,5,2.6,{rot:t+1.1,col:BLUE,line:0});dot(x,a,b,.9,'#C4697A')}
  for(const s of[-1,1])for(let i=0;i<3;i++)K.leaf(x,228+s*18.4,172+i*6,4.4,2.2,{rot:s<0?-1.9:-1.2,col:BLUE,line:0});
  /* the mouth: arch, soot, the shelf in front of it */
  const M='M214 190V170q0 -14 14 -14t14 14V190z';path(x,M,lin(x,0,156,0,190,[0,'#2A1826'],[.6,'#452630'],[1,'#6E3A36']),dk(c,.5),1.4);inside(x,M,()=>{for(let i=0;i<5;i++)line(x,`M212 ${162+i*5.4}h32`,'rgba(255,190,140,.07)',.6);soft(x,'M214 157Q228 150 242 157','#1E1020',5,.5)});soft(x,'M216 155Q228 147 240 155','#5E4A56',2.6,.25);
  shape(x,rd(209,188.6,38,4,.8),209,188.6,38,4,{col:'#C9BCAE',line:L,lw:.7});soft(x,'M210 193.6H246','#3a1238',1.6,.3);
  /* the hole beneath: logs live here, and in winter hens */
  const N='M215 206v-6.6q0 -3.4 3.4 -3.4h19.2q3.4 0 3.4 3.4V206z';path(x,N,'#4A2F38',L,.6);for(const[a,b]of[[219,203.4],[225,203.6],[231,203.2],[237,203.6],[222,199.4],[228.4,199.6],[234.6,199.2]])el(x,a,b,2.9,2.3,rad(x,a-.8,b-.7,3.6,[0,'#E3BE8E'],[1,'#A9784E']),'#5E3A34',.4);
  /* the hob */
  shape(x,'M251 206V165H299V206z',251,165,48,41,{col:c,side:true,light:.34,dark:.18,line:L,lw:.8});
  K.metal(x,249.6,161.4,51,4.6,{col:'#5E5A66',dir:'v',r:.8,lw:.6});for(const a of[261,293])el(x,a,162.2,8.6,1.3,'#4B4654','#3A3442',.4);
  /* the iron door's frame and the ash drawer; the door itself moves */
  K.metal(x,261,174,30,20,{col:'#6A6674',r:1.6,lw:.8});path(x,rd(263.6,176.4,24.8,15.2,1),'#2E1C28','#3A3040',.6);K.metal(x,266,196.6,20,6,{col:'#6A6674',r:.8,lw:.6});dot(x,276,199.6,1.1,'#D9BE7A');for(const a of[262.6,289.4])for(const b of[175.6,192.4])dot(x,a,b,.6,'#C9C4CE');
  line(x,'M252 170H299',al(BLUE,.7),.8);
  /* oven fork, poker, a birch broom */
  for(const[a,b,z]of[[210.6,206,-.02],[207.4,206,.03]]){line(x,`M${a} ${b}L${a+z*60} 146`,dk('#A9764C',.35),1.9);line(x,`M${a} ${b}L${a+z*60} 146`,'#B98A5E',1.2)}path(x,'M209.6 147q-3.4 -1.4 -2.4 -5.4M209.4 147q3.4 -1.4 2.4 -5.4',null,'#4E4A56',1.2);
  /* on the warm shelf: quilt, pillow, felt boots */
  K.cloth(x,211,130.4,39,7.4,{pattern:'patch',step:4.4,flare:.4,lw:.5,line:'#8A5A66',rnd:R0('ovq')});rr(x,238,125.6,12.4,6,2.8,lin(x,0,125,0,132,[0,'#fff'],[1,'#DDD3E4']),'#A892B0',.5);boots(x,205.6,137.4,.72,'#8E8A8E');
  /* a string over the hob: mittens, somebody's sock */
  line(x,'M253 141Q262 146 272 141','#B59A6E',.6);for(const[a,c]of[[258,'#C4697A'],[263,'#C4697A'],[267.4,'#6F93A6']]){path(x,`M${a-1.7} 143.4h3.4v5.4q0 2.2 -1.8 2.2t-1.8 -2.2z`,lin(x,a-2,0,a+2,0,[0,lt(c,.25)],[1,dk(c,.12)]),dk(c,.45),.4);line(x,`M${a-1.6} 144.6h3.2`,'#F6E9D6',.7)}}

/* ================= veranda ================= */
const PANES=['#E0555E','#F0B23C','#4FA36A','#3F86C4','#9A62A8'];
function veranda(x){const r=room('veranda'),R=R0('ve');
  K.boards(x,r.x,r.y,r.w,r.line-r.y,{flat:'h',n:8,col:'#CBD6BC',rnd:R0('vw')});ceil(x,r,.26);floor(x,'veranda',{col:'#B98C62',shine:.16});skirt(x,r,'#9DB4A2',4);
  for(const[i,w]of wins('veranda').entries()){K.windowFrame(x,w.x,w.y,w.w,w.h,{col:'#8FB6CC',bars:'none',rnd:R0('vn'+i)});
    /* coloured glass: a row on top, diamonds at the crossings, clear panes to see who is coming */
    const n=4,pw=w.w/n,h1=9.4;for(let q=0;q<n;q++){x.fillStyle=al(PANES[(q+i*2)%5],.62);x.fillRect(w.x+q*pw,w.y,pw,h1);x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.moveTo(w.x+q*pw+pw*.2,w.y+h1);x.lineTo(w.x+q*pw+pw*.6,w.y);x.lineTo(w.x+q*pw+pw*.8,w.y);x.lineTo(w.x+q*pw+pw*.4,w.y+h1);x.fill()}
    const cx=w.x+w.w/2,cy=w.y+h1+(w.h-h1)/2,c='#7FA8C2',D=(k,f)=>path(x,`M${cx} ${cy-8*k}L${cx+w.w*.24*k} ${cy}L${cx} ${cy+8*k}L${cx-w.w*.24*k} ${cy}z`,f,c,1.3);D(1,al(PANES[(i*2+1)%5],.6));
    const bar=d=>{line(x,d,dk(c,.3),1.9);line(x,d,'#A9CBDC',1.2)};bar(`M${w.x} ${w.y+h1}h${w.w}`);for(let q=1;q<n;q++)bar(`M${w.x+q*pw} ${w.y}v${h1}`);bar(`M${cx} ${w.y+h1}V${cy-8}M${cx} ${cy+8}V${w.y+w.h}M${w.x} ${cy}H${cx-w.w*.24}M${cx+w.w*.24} ${cy}H${w.x+w.w}`)}
  /* the sill is one long shelf of what would not fit into the cellar */
  soft(x,'M6 321h122','#3a1238',2.4,.28);wood(x,4,317.6,126,3,'#A9C3CE',{line:dk('#A9C3CE',.35)});
  for(const[a,w]of[[12,10],[50,4],[74,14],[110,9]])jars(x,a,317.8,w,R,{s:.92});K.plant(x,86,303,14,15,{kind:'geranium',pot:'#C98A6A',col2:'#E58AA0',shadow:false,rnd:R0('vg')});
  /* peppers and onions on strings between the windows */
  garlic(x,49,287,6,'#C4503E',.62);
  line(x,'M91 274v8','#6E5A4A',.8);K.lamp(x,82,276,18,20,{kind:'pendant',col:'#F2DDB0',col2:'#8FB6CC',shadow:false});
  sewing(x,67,345);
  /* a birch broom, for the floor and for the postman's dog */
  at(x,167.4,345,.04,1,x=>{line(x,'M0 0V-34','#A9764C',1.4);path(x,'M-1 -12q-3.4 6 -4 13h7.4q-.4 -7 -2 -13z',lin(x,-4,0,4,0,[0,'#D9BC7A'],[1,'#A9854A']),'#7E5E3A',.5);for(const q of[-2,0,1.8])line(x,`M${q*.4} -10L${q} 0`,'#8E6A3A',.45);line(x,'M-1.6 -10.4h3','#C4506A',1.2)});
  ragrug(x,60,378,104,15,3);
  /* the last apples in a row on the sill: they must not touch, or they talk each other into rotting */
  for(const[i,a]of[26,31.6,37.2,42.8,58,63.6,69.2].entries())apple(x,a,315.6,2.1,APPLES[i*3%6]);}
/* the sewing machine with an iron treadle. It has hemmed every curtain here and one wedding dress */
function sewing(x,X,B){at(x,X,B,0,1,x=>{contact(x,0,.6,17,3,.45);const c='#4E4A5A';for(const s of[-1,1]){line(x,`M${s*11} -17Q${s*7} -8 ${s*12} 0M${s*11} -17Q${s*14} -9 ${s*8} 0`,c,1.3)}line(x,'M-10 -5h20M-7 -2.4h14',c,1.1);for(let i=-2;i<3;i++)line(x,`M${i*2.6} -5v2.8`,c,.7);el(x,8.6,-10,4.6,4.8,null,c,1.1);for(let i=0;i<3;i++)line(x,`M${8.6+cos(i*1.05)*4.4} ${-10+sin(i*1.05)*4.6}L${8.6-cos(i*1.05)*4.4} ${-10-sin(i*1.05)*4.6}`,c,.4);
  wood(x,-16,-19.6,32,3,'#A9704A',{r:1});K.cloth(x,-15.6,-20,11,9,{col:'#D9B4AE',col2:'#C4506A',pattern:'dot',step:3.4,folds:2,flare:.4,lw:.45,stitch:0,rnd:R0('sew')});
  const b='#3E3A4A';shape(x,'M-8 -19.6v-2h4v-8.6q0 -2.4 2.4 -2.4h9.4q3.8 0 4.2 4l.6 7h1.8v2z',-8,-33,22,14,{col:b,light:.34,lw:.6,rim:.4});path(x,'M-1.4 -21.6v-4.4q0 -2 2 -2h3.4q2.4 0 2.6 2.4l.4 4z','#D8DFC8');path(x,'M-1.4 -21.6v-4.4q0 -2 2 -2h3.4q2.4 0 2.6 2.4l.4 4z',null,al(b,.8),.5);line(x,'M0 -31.2q4 -.8 8 .4','#D9BE7A',.7);dot(x,1.6,-31,.7,'#D9BE7A');line(x,'M-3 -21.8v3','#C9C4CE',.7);el(x,12.8,-26,2.2,3.4,null,'#C9C4CE',1);rr(x,3,-35.4,2.4,2.8,.4,'#C4506A','#7E2A44',.35)})}
/* Granny's chair. She took it with her when she retired: "It knows everyone in the village." */
function dentist(x){contact(x,0,1,17,4.4,.5);const c='#8FAEA6',m='#D9DEE2';
  K.metal(x,-3,-13,6,11,{col:'#B4BEC8',r:1,lw:.5});shape(x,'M-11 0q0 -4 11 -4t11 4z',-11,-4,22,4,{col:'#A9B3BE',lw:.6});line(x,'M10 -5l8 1.6','#A9B3BE',2);rr(x,15,-5.4,6.4,2.4,1,'#6E7682','#4E4A56',.4);
  /* the lamp on its arm: now she reads by it */
  line(x,'M-9 -20V-40Q-9 -47 -2 -47H4','#9AA6B0',2);line(x,'M-9.5 -20V-40Q-9.5 -47.5 -2 -47.5H4','#E6ECEF',.7);
  path(x,'M1 -49q6 -2 11 1.4l-1 4.4q-5.4 1 -10 -1.6z',lin(x,0,-49,0,-42,[0,'#E9EEF0'],[1,'#A9B7BE']),'#6E7E88',.6);el(x,6.2,-43.4,4.6,1.4,'#FFF3C4','#A9A07A',.4);
  shape(x,'M-11.4 -13q-3.2 -14 .2 -24q1.4 -3 5.6 -3t5.4 3q2 9 .4 20z',-13,-40,14,28,{col:c,lw:.8});for(const b of[-32,-26,-20])soft(x,`M-10.6 ${b}q5 1.4 9.4 0`,dk(c,.5),1.1,.4);shape(x,rd(-10.4,-44,10,6.4,2.8),-10.4,-44,10,6.4,{col:lt(c,.1),lw:.7});
  shape(x,rd(-12,-17,25,6.4,2.6),-12,-17,25,6.4,{col:c,lw:.8});shape(x,'M9 -15q4 0 5 3l3 7h-4.6l-4 -5z',8,-15,10,11,{col:dk(c,.05),lw:.6});
  /* the crocheted blanket makes all the difference */
  K.cloth(x,-12.6,-37,9.6,22,{pattern:'patch',step:3.2,folds:2,flare:.8,lw:.5,hem:'wave',line:'#8A5A66',rnd:R0('den')});
  for(const s of[1]){shape(x,rd(-6,-23.4,17,3.2,1.6),-6,-23.4,17,3.2,{col:'#6E8A86',lw:.6});line(x,'M4 -20.4v4','#A9B3BE',1.4)}
  /* knitting in progress */
  el(x,3,-19.4,3.4,2.9,rad(x,2,-20.6,5,[0,'#E9A0AE'],[1,'#B4566E']),'#7E2A44',.5);line(x,'M.6 -20q2.4 1.6 4.8 .2M1.4 -21.4q2 2.4 3.6 3.6',"rgba(255,240,240,.6)",.4);line(x,'M1 -22L-3 -27M4.6 -21.8l4 -5','#D9BE7A',.7)}

/* ================= cellar ================= */
function cellar(x){const r=room('cellar'),w=win('cellar'),R=R0('ce');
  /* round river stones in lime */
  x.save();x.beginPath();x.rect(r.x,r.y,r.w,r.line-r.y);x.clip();x.fillStyle='#A89A92';x.fillRect(r.x,r.y,r.w,60);
  for(let j=0;j<8;j++)for(let i=-1;i<17;i++){const a=r.x+i*12.4+(j%2)*6+R()*3,b=r.y+j*8.2+3+R()*1.6,q=5+R()*1.8,c=mix(['#9E9A9E','#A99A8E','#8E8E98','#B0A294'][R()*4|0],'#A89A92',.3);el(x,a+.4,b+.9,q,3.9,'rgba(58,18,56,.24)');el(x,a,b,q,3.7,rad(x,a-q*.3,b-1.4,q*1.4,[0,lt(c,.34)],[.6,c],[1,dk(c,.22)]),al(dk(c,.5),.5),.35)}
  x.fillStyle=lin(x,0,r.y,0,r.line,[0,'rgba(58,18,56,.28)'],[.6,'rgba(58,18,56,.06)'],[1,'rgba(58,18,56,.12)']);x.fillRect(r.x,r.y,r.w,60);grain(x,r.x,r.y,r.w,60,.6);x.restore();
  floor(x,'cellar',{col:'#94715A'});
  K.windowFrame(x,w.x,w.y,w.w,w.h,{col:'#A9BCC6',bars:'one',rnd:R0('cw')});
  /* two hundred jars. She says "about twenty" */
  for(const y of[294,306,318,330]){const X=y<300?308:304,W=y<300?44:88;x.fillStyle='rgba(58,18,56,.26)';x.fillRect(X,y-10,W,10.6)}
  for(const[y,X,W]of[[294,308,44],[306,304,88],[318,304,88],[330,304,88]]){jars(x,X+1,y,W-2,R,{s:.92});wood(x,X-1,y,W+2,2.4,'#A9764C',{r:.4})}for(const a of[303,346,391.6])wood(x,a,284+(a>350?12:0),2.4,50-(a>350?12:0),'#966540',{side:true,r:.3});
  /* braid of garlic, the bulb's wire, a cat door for mice */
  garlic(x,266,281,6,'#E3D6C6',.9);garlic(x,274,281,4,'#D9A25E',.9);line(x,'M300 274v10','#5E4A44',.9);K.lamp(x,295.4,283,9.2,13,{kind:'bulb',shadow:false});}
function barrel(x,k=1,c='#A9784E'){contact(x,0,.8,16*k,4,.5);shape(x,'M-12 -28Q-16 -14 -12 -1Q0 2.4 12 -1Q16 -14 12 -28Q0 -30 -12 -28z',-15,-29,30,30,{col:c,side:true,lw:.8,tex:g=>{for(let i=-2;i<3;i++)line(g,`M${i*5.4} -29Q${i*7} -14 ${i*5.4} 1`,al(dk(c,.6),.45),.6);K.fibres(g,-15,-29,30,30,R0('ba'+k),'v',.12)}});
  for(const b of[-23,-7])line(x,`M${b<-20?-13.4:-13.8} ${b}Q0 ${b+3.4} ${b<-20?13.4:13.8} ${b}`,'#6E6A78',2);for(const b of[-23.5,-7.5])line(x,`M-12.6 ${b}Q0 ${b+3.4} 12.6 ${b}`,'rgba(255,255,255,.35)',.5);
  el(x,0,-28,12.2,3.2,lt(c,.2),dk(c,.45),.7)}

/* ================= yard ================= */
function ground(X,w){return x=>{const R=R0('gr'+X);x.save();x.beginPath();x.rect(X,404,w,345);x.clip();
  x.fillStyle=lin(x,0,404,0,745,[0,'#97905A'],[.2,'#A39C62'],[.6,'#ACA268'],[1,'#A2965E']);x.fillRect(X,404,w,345);
  for(let i=0;i<12;i++){const a=X+R()*w,b=430+R()*300,q=22+R()*30;x.save();x.translate(a,b);x.scale(1,.34);x.fillStyle=rad(x,0,0,q,[0,R()<.5?'rgba(120,126,66,.35)':'rgba(214,180,110,.3)'],[1,'rgba(160,150,90,0)']);x.fillRect(-q,-q,2*q,2*q);x.restore()}
  /* tufts, and the leaves nobody has raked */
  for(let i=0;i<w*2.6;i++){const f=R(),a=X+R()*w,b=428+f*314,h=(1.6+f*2.6);x.strokeStyle=R()<.5?'rgba(116,120,62,.55)':'rgba(214,202,136,.6)';x.lineWidth=.5+f*.3;x.beginPath();x.moveTo(a-1,b);x.lineTo(a-1.6,b-h);x.moveTo(a,b);x.lineTo(a+.2,b-h*1.3);x.moveTo(a+1,b);x.lineTo(a+1.8,b-h*.9);x.stroke()}
  for(let i=0;i<w*.36;i++){const a=X+R()*w,b=440+R()*290,c=['#C98A46','#B9683E','#D9AE5E','#A8583E'][R()*4|0];K.leaf(x,a,b,2.6+R()*1.4,1.7,{rot:R()*6,col:mix(c,'#A89C62',.25),lw:.25})}
  x.restore()}}
function yard(x){const R=R0('ya');
  /* foundation: stones, with a little snow of lime */
  x.save();x.beginPath();x.rect(-6,404,412,20);x.clip();x.fillStyle='#9A8E8A';x.fillRect(-6,404,412,20);for(let j=0;j<3;j++)for(let i=0;i<32;i++){const a=-4+i*13.4+(j%2)*6.6+R()*2,b=407.4+j*6.8,c=mix(['#A39E9E','#B0A294','#8E8E98'][R()*3|0],'#9A8E8A',.2);rr(x,a-6,b-2.8,12,5.8,2.6,lin(x,0,b-3,0,b+3,[0,lt(c,.34)],[1,dk(c,.16)]),al(dk(c,.5),.5),.4)}grain(x,-6,404,412,20,.6);x.restore();
  x.fillStyle=lin(x,0,404,0,411,[0,'rgba(58,18,56,.4)'],[1,'rgba(58,18,56,0)']);x.fillRect(-6,404,412,7);soft(x,'M-3 425H403','#3a1238',9,.42);
  /* trodden path from the porch to the gate, planks over the wettest place */
  const d='M172 436C170 470 184 500 178 540C174 574 176 600 178 656H224C222 604 226 576 218 544C208 506 206 470 202 436z';soft(x,d,'#7E6A4A',5,.3);path(x,d,lin(x,0,436,0,640,[0,'#B79A76'],[1,'#C4A882']));inside(x,d,()=>{for(let i=0;i<70;i++){const a=170+R()*56,b=436+R()*200;el(x,a,b,1+R()*1.8,.6+R()*.6,R()<.5?'rgba(110,80,60,.24)':'rgba(255,240,206,.4)')}for(const s of[0,1])soft(x,s?'M203 436C207 470 208 506 218 544C226 576 222 604 224 640':'M172 436C170 470 184 500 178 540C174 574 176 600 178 640','#6E5A3A',4,.3);grain(x,166,436,64,210,.7)});
  for(const[a,b,q]of[[197,548,.03],[199,555.4,-.02],[198,563,.02]])at(x,a,b,q,1,x=>wood(x,-19,-3,38,5.4,'#B0906A',{r:.6}));
  /* what is left of the kitchen garden: ridges, a row of cabbages that like the frost */
  for(let j=0;j<2;j++){const y=589+j*13,n=26;let d=`M-44 ${y+1}`;for(let i=0;i<=n;i++)d+=`L${-44+i*7.4} ${y-1.6-R()*2.4-sin(i/n*3)*1.2}`;d+='q6 3 1 7';for(let i=n;i>=0;i--)d+=`L${-44+i*7.4} ${y+6.6+R()*2}`;path(x,d+'z',lin(x,0,y-4,0,y+9,[0,'#9A7C5E'],[.35,'#8A6C52'],[1,'#765C48']),al('#5E463A',.35),.4);for(let i=0;i<90;i++){const a=-42+R()*188,b=y-1+R()*8;el(x,a,b,.7+R()*1.3,.5+R()*.6,R()<.5?'rgba(255,232,196,.26)':'rgba(58,24,40,.24)')}for(let i=0;i<34;i++){const a=-42+R()*190;line(x,`M${a} ${y+(R()<.5?-2:8)}l${R()*2-1} -${2+R()*3}`,R()<.5?'#8E8A4E':'#B9AE6E',.6)}}
  /* a little sun lies on the grass, the shadows of the trees across it */
  for(const[a,b,w,h]of[[120,500,70,16],[262,552,80,20],[340,520,46,12],[70,576,60,12],[196,470,40,20]]){x.save();x.translate(a,b);x.scale(1,h/w);x.fillStyle=rad(x,0,0,w,[0,'rgba(255,240,180,.26)'],[1,'rgba(255,240,180,0)']);x.fillRect(-w,-w,2*w,2*w);x.restore()}
  for(const t of P.trees){for(let i=0;i<8;i++){const q=12+R()*12,a=t.x+R()*90-24,b=t.y+R()*22-4;x.save();x.translate(a,b);x.scale(1,.26);x.fillStyle=rad(x,0,0,q,[0,'rgba(74,44,56,.2)'],[1,'rgba(74,44,56,0)']);x.fillRect(-q,-q,2*q,2*q);x.restore()}for(let i=0;i<40;i++){const a=t.x+(R()+R()-1)*60,b=t.y+(R()+R()-1)*17;K.leaf(x,a,b,3+R()*1.6,1.9,{rot:R()*6,col:mix(['#D9A24A','#C9803E','#B9603E','#E0B860'][R()*4|0],'#A89C62',.18),lw:.25})}}
  /* the porch */
  for(let i=0;i<4;i++){const y=404+i*8.4,q=17+i*1.7;x.fillStyle='rgba(58,18,56,.26)';x.fillRect(186-q-1.4,y+8,q*2+2.8,2.4);wood(x,186-q,y,q*2,4,'#C09468',{r:.6});wood(x,186-q+1,y+4,q*2-2,4.6,'#8E6444',{r:.2,rim:0})}
  for(const s of[-1,1]){const a=186+s*22;wood(x,a-1.7,404,3.4,34,'#8FB6CC',{side:true,line:dk(BLUE,.35)});el(x,a,403.6,2.6,2.4,rad(x,a-.8,402.8,3.6,[0,'#DCEAF0'],[1,BLUE]),dk(BLUE,.4),.5)}
  yardThings(x)}
/* what stands about in the yard; painted once more on top of the snow */
function yardThings(x){const R=R0('yt');
  for(let i=0;i<8;i++)cabbage(x,-36+i*21+(i%2)*3,595+(i%2)*1.8,.84+R()*.26);for(let i=0;i<9;i++){const a=-34+i*17+R()*5;for(const q of[-.5,0,.5])K.leaf(x,a,608,8+R()*2,1.6,{rot:-1.57+q,col:'#9AA86E',lw:.25});el(x,a,608.6,1.8,1.5,'#D9884A',al('#8A4A2A',.6),.35)}
  /* galoshes on the second step. Rex's, since day thirty */
  for(const a of[172,177])path(x,`M${a-2} 416.4q0 -3.4 2 -3.4t2.2 2.6q2 .2 2 1.4q0 1 -1.4 1h-4q-.8 0 -.8 -1.6z`,'#4E4A5E','#2E2638',.4);
  /* the washstand on the wall: push the pin from below, and that is the whole plumbing */
  wood(x,216.6,403,8.8,14.6,'#C9AE88');K.metal(x,217.8,402,6.4,8,{col:'#C9D3DA',r:1.4,lw:.5});line(x,'M221 410v3','#8E98A2',1);rr(x,218.4,415,5.4,2,.8,'#E9A0AE','#B4566E',.35);K.cloth(x,227,405,5.6,12,{col:'#F3EBDD',col2:'#C4506A',pattern:'stripe',step:3,folds:1,flare:.3,lw:.45,stitch:0,rnd:R0('tw')});
  /* pumpkins along the warm wall */
  for(const[a,b,k]of[[300,437,1],[311,440,.76],[12,436,.9],[290,440.6,.6],[21,440,.66]])pumpkin(x,a,b,k);
  /* chopping block with the axe, chips round it */
  contact(x,96,450.6,9,2.6,.45);shape(x,'M89.4 440q6.6 -2.6 13.2 0l1 10q-7.6 2.4 -15.2 0z',88,438,16,13,{col:'#A07C5A',side:true,lw:.6});el(x,96,440,6.6,2,'#E0C096','#8E6444',.5);el(x,96,440,3.4,1,null,'rgba(120,80,56,.5)',.4);at(x,97,439.4,.5,1,x=>{line(x,'M0 0L3 -15','#A9764C',1.8);path(x,'M-2.6 .6l1 -5.4 4.4 -.8 1 3.6z','#B4BEC8','#5E6672',.5)});for(let i=0;i<14;i++){const a=84+R()*28,b=449+R()*6;line(x,`M${a} ${b}l${1+R()*2} ${R()-.5}`,'#E3C8A0',.9)}
  /* the late bed: marigolds and asters; frost has not found them yet */
  x.save();x.translate(0,-13);contact(x,318,606,40,6,.24);{const e='M286 604q32 -9 66 0q3 8 -4 10q-30 5 -60 0q-6 -4 -2 -10z';path(x,e,lin(x,0,598,0,616,[0,'#7E5E4A'],[1,'#8E6C52']),'#6E4E3E',.5);grain(x,284,596,72,20,.7);for(let i=0;i<15;i++){const a=287+i*4.6,q=60;el(x,a,600+abs(a-318)*.03,2.6,1.7,rad(x,a-1,599,3,[0,'#F6F2EA'],[1,'#C9BFC4']),'#8E8492',.35)}
    for(let i=0;i<26;i++){const a=290+R()*58,b=604+R()*8,c=['#D98A3A','#E0B04A','#9A7AB4','#C9708A'][R()*4|0];K.leaf(x,a,b,4,1.6,{rot:-1.9+R(),col:'#7E8E52',lw:.2});for(let k=0;k<6;k++)dot(x,a+cos(k*1.05)*1.3,b-3.4+sin(k*1.05)*1.1,.9,c);dot(x,a,b-3.4,.7,'#F6E3A4')}}x.restore();
  /* eight of the forty buckets of the telegram: four by the steps, four where they were filled */
  for(const[a,b,k,q]of[[147,434,.9,3],[157.5,436.4,.92,0],[151.6,444,.96,1],[163.6,446,.94,3],[377,585,.96,3],[389,580,.95,0],[392,589,1,1],[380,593,1.02,3]])pail(x,a,b,k,q)}
function cabbage(x,X,Y,k){at(x,X,Y,0,k,x=>{contact(x,0,1,9,2.4,.35);const c='#9DB48E';for(const[a,r]of[[-2.6,8],[-.6,8],[-1.9,7.4],[-1.25,7.6]])K.leaf(x,0,-1,r,6,{rot:a,col:dk(c,.1),lw:.35});el(x,0,-4.2,4.8,4.4,rad(x,-1.6,-6,7,[0,lt(c,.5)],[.6,c],[1,dk(c,.22)]),dk(c,.4),.45);line(x,'M0 -8.4Q-1 -4 0 0M0 -6q-3 0 -4 2M0 -6q3 0 4 2','rgba(246,250,232,.7)',.5)})}
function pumpkin(x,X,Y,k){at(x,X,Y,0,k,x=>{contact(x,0,.4,9,2.4,.42);const c='#D08A44';for(const[a,w]of[[-4.6,4],[4.6,4],[-2.4,4],[2.4,4],[0,3.4]])el(x,a,-4.6,w,4.8,rad(x,a-1,-6.6,6.4,[0,lt(c,.4)],[.6,c],[1,dk(c,.28)]),al(dk(c,.5),.55),.4);path(x,'M-1 -9q0 -2.4 1.8 -3l.8 1q-1 .6 -.8 2.2z','#8E9A5E','#5E6A3E',.4)})}
/* the street side: a blue fence, the gate stands open. Below it the lane, a puddle, and the neighbour's geese */
function lane(x){const R=R0('lane');x.translate(0,-14);x.fillStyle=lin(x,0,648,0,760,[0,'#BBA07A'],[1,'#A88E70']);x.beginPath();x.moveTo(-40,660);x.quadraticCurveTo(200,652,440,662);x.lineTo(440,762);x.lineTo(-40,762);x.fill();grain(x,-40,650,480,112,.8);
  for(const y of[684,708])soft(x,`M-40 ${y}Q200 ${y-8} 440 ${y+2}`,'#7E6250',5,.3);
  el(x,96,697,34,5.6,lin(x,0,691,0,703,[0,'#A9C3D0'],[1,'#8FA9B9']),'#8E765A',.8);line(x,'M74 696h22M88 699h26','rgba(255,255,255,.6)',.7);
  for(let i=0;i<60;i++){const a=-40+R()*480,b=664+R()*94;el(x,a,b,1+R()*2,.6+R()*.8,R()<.5?'rgba(94,66,50,.24)':'rgba(255,240,206,.35)')}
  for(let q=-40;q<440;q+=5){const b=659+R()*3;line(x,`M${q} ${b}l-1 -${3+R()*4}M${q+2} ${b}l.6 -${4+R()*4}`,R()<.5?'#8E8A4E':'#B9AE6E',.8)}
  goose(x,150,700,1,1);goose(x,176,705,.94,1);goose(x,198,699,.7,1);goose(x,214,703,.66,-1)}
function goose(x,X,Y,k,d){at(x,X,Y,0,k,x=>{x.scale(d,1);contact(x,0,.4,10,2.2,.35);line(x,'M-1 -4v4h2M3 -4v4h2','#D98A4A',1.1);shape(x,'M-11 -10q4 -2 8 -2q5 0 7 -4q1 -6 .4 -9q1 -3 4 -2.4q3 .8 2 4q-1.6 5 -.6 11q0 8 -9 8.6q-8 0 -11.8 -6.2z',-11,-28,23,25,{col:'#F0EBE4',lw:.6,line:'#9A8E9E'});path(x,'M9.6 -26l4.4 1.4 -4.2 1.2z','#E09A5A','#A9683A',.4);dot(x,8.2,-25.6,.55,'#4A2A38');soft(x,'M-6 -9q5 3 9 -1','#A89AB0',1.4,.5)})}

/* ================= things people can walk behind ================= */
/* An old apple tree: more branches than leaves, and the last apples, the ones only children can reach */
function tree(x,s,fl,snow){const R=R0('tr'+s),c='#7E6656',tips=[];x.scale(fl,abs(fl));if(!snow)contact(x,0,1,22,5,.45);
  const limb=(X,Y,a,l,w,n)=>{const x1=X+cos(a)*l,y1=Y+sin(a)*l,mx=(X+x1)/2+cos(a+1.57)*l*.1*(R()-.5)*2,my=(Y+y1)/2+sin(a+1.57)*l*.1;x.lineCap='round';const d=`M${X} ${Y}Q${mx} ${my} ${x1} ${y1}`;if(snow){if(abs(cos(a))>.2)at(x,0,-w*.42,0,1,x=>{line(x,d,'#DDE6F6',w*.5+1);at(x,0,-.4,0,1,x=>line(x,d,'#ffffff',w*.4+.5))})}else{line(x,d,dk(c,.4),w+1);line(x,d,c,w);at(x,-w*.2,-w*.1,0,1,x=>line(x,d,lt(c,.4),w*.3))}
    if(n<=0){tips.push([x1,y1]);return}tips.push([mx,my]);const m=n>2?3:2;for(let i=0;i<m;i++)limb(x1,y1,a+(i-(m-1)/2)*(.62+R()*.2)+R()*.3-.15,l*(.64+R()*.14),w*.58,n-1)};
  if(!snow){shape(x,'M-7 2Q-4 -4 -4 -16L-3 -40H4L4.6 -18Q5 -5 9 2Q1 4 -7 2z',-7,-40,16,42,{col:c,side:true,lw:.8,line:dk(c,.5),tex:g=>{for(let i=0;i<9;i++)line(g,`M${-4+i} ${-38+R()*10}q${R()*2-1} 10 ${R()*2-1} ${18+R()*10}`,'rgba(58,30,36,.3)',.6)}});
  /* whitewashed to the waist, as every spring */
  inside(x,'M-7 2Q-4 -4 -4 -16L-3.4 -22H4L4.6 -18Q5 -5 9 2Q1 4 -7 2z',()=>{x.fillStyle='rgba(246,241,232,.82)';x.fillRect(-9,-21,20,24);x.fillStyle=lin(x,-6,0,8,0,[0,'rgba(255,255,255,.2)'],[1,'rgba(90,70,110,.34)']);x.fillRect(-9,-21,20,24)})}else R();
  limb(0,-36,-1.57,14,5,3);limb(-1,-34,-2.36,17,4.2,2);limb(1,-33,-.72,17,4.2,2);
  if(snow){for(const[a,b]of tips)for(let i=0;i<3;i++)el(x,a+sin(i*2.3+a)*4,b-1.6+cos(i*2+b)*2.4,1.5,1,'#ffffff');contact(x,0,1,.1,.1,0);path(x,'M-15 3Q-9 -3.6 0 -3Q9 -3.4 15 3Q0 6 -15 3z',lin(x,0,-4,0,4,[0,'#fff'],[1,'#DCE5F6']));return}
  /* leaves left on the tree: few, gold and rust */
  for(const[a,b]of tips)for(let i=0;i<7;i++){if(R()<.26)continue;K.leaf(x,a+R()*11-5.5,b+R()*9-4.5,3.6+R()*2,2.4,{rot:R()*6.2,col:['#D9A24A','#C9803E','#B9603E','#B4A24E','#E0B860'][R()*5|0],lw:.3})}
  /* apples */
  const l=tips.filter(t=>t[1]>-96);for(let i=0;i<9;i++){const t=l[(i*5+2)%l.length];apple(x,t[0]+R()*4-2,t[1]+3.4,2.9,['#C9584A','#D06A4E','#C24E4E'][i%3])}}
/* a tyre that wished to be a bird. Every yard has one, and none of them has ever regretted it */
function swan(x){const c='#F2EEEA',l='#9A8EA6';contact(x,0,1,17,3.6,.45);
  shape(x,'M-14 -8Q-20 -17 -15 -22Q-12 -13 -4 -12H6Q14 -12 14 -5Q13 1 0 1.4Q-13 1 -14 -8z',-19,-22,34,24,{col:c,lw:.8,line:l});
  for(const b of[-8,-4.4])for(let i=0;i<8;i++)path(x,`M${-10+i*3} ${b}l1.5 2 1.5 -2`,null,'rgba(110,96,130,.42)',.6);path(x,'M-5 -11.6Q0 -4 9 -11','#6E8E5A','#4E6A44',.6);for(const[a,b,k]of[[-2,-12.6,'#D98A3A'],[2,-13.6,'#E0B04A'],[5.6,-12.4,'#C9708A']]){for(let q=0;q<6;q++)dot(x,a+cos(q*1.05)*1.5,b+sin(q*1.05)*1.3,1,k);dot(x,a,b,.8,'#F6E3A4')}
  const n='M12 -5Q18 -12 12.6 -19Q8 -25 13 -29Q17 -31 18.6 -27';line(x,n,l,5.6);line(x,n,c,4.2);line(x,'M11.4 -6Q16.6 -12 11.4 -19Q7.2 -25 12.4 -29.4','rgba(255,255,255,.9)',1);path(x,'M18 -28.6l6.4 3.4 -6.6 1.4z','#D9583E','#8E2E2E',.6);dot(x,17.4,-28,.8,'#3A2A38')}
/* the fence. Pickets are never quite the same height: grandfather cut them by eye */
function fence(x,X0,X1,s){const c=BLUE;for(const y of[-13,-4]){wood(x,X0,y,X1-X0,2.4,dk(c,.12),{line:0,r:0})}for(let q=X0+3,i=0;q<X1-1;q+=7.2,i++){const h=20+((i*7+s)%5)*.9;at(x,q,1,((i*3+s)%5-2)*.008,1,x=>shape(x,`M-2.4 0V${-h+2.6}L0 ${-h}L2.4 ${-h+2.6}V0z`,-2.4,-h,4.8,h,{col:mix(c,'#A9C6D4',((i*5+s)%4)/6),side:true,lw:.5}));}}
function street(x){
  /* fence and gate */
  x.save();x.translate(0,646);contact(x,60,1,120,4,.3);contact(x,340,1,120,4,.3);fence(x,-42,172,1);fence(x,230,442,3);x.restore();
  for(const a of[173,229]){contact(x,a,648,8,2.6,.45);wood(x,a-3.4,612,6.8,36,BLUE2,{side:true,r:1,line:dk(BLUE2,.4)});path(x,`M${a-4.4} 613l4.4 -5.4 4.4 5.4z`,LACE,dk(BLUE2,.4),.6)}
  /* the open gate leans on the fence; a tin letterbox with the telegram's receipt */
  at(x,232,647,0,1,x=>{const c='#8FB6CC';shape(x,'M0 -24L22 -20V4L0 1z',0,-24,22,28,{col:c,side:true,lw:.7,tex:g=>{for(let i=1;i<5;i++)line(g,`M${i*4.4} ${-23+i*.8}V${3}`,al(dk(c,.6),.5),.7)}});line(x,'M1 -5L21 -14',LACE,2);line(x,'M0 -24L22 -20V4L0 1z',al(dk(c,.5),.8),.7)});
  shape(x,rd(158,625,11,8,2),158,625,11,8,{col:'#C4697A',lw:.6});x.fillStyle='#7E2A44';x.fillRect(160,627.4,7,1.2);
  for(const a of[173,229])K.lamp(x,a-4.4,597,8.8,12,{kind:'lantern',shadow:false,col2:'#8E98A2'});}
/* there is no front picture: what hangs in front of people is the vine, and it is a thing among things */
const props=[
  {id:'vine',x:380,y:640,z:700,w:104,h:330,ax:62,ay:536,paint(x){x.translate(-380,-640);creeper(x)}},
  {id:'street',x:200,y:632,w:484,h:66,ax:242,ay:56,paint(x){x.translate(-200,-646);street(x)}},
  {id:'oven',x:252,y:206,z:205.8,w:112,h:98,ax:54,ay:92.6,paint:ovenBody},
  {id:'stools',x:92,y:225,w:80,h:26,ax:40,ay:21,paint(x){for(const q of[-31,-9,13])chair(x,q)}},
  {id:'stoolL',x:41,y:241,w:24,h:26,ax:12,ay:21,paint(x){chair(x,0)}},{id:'stoolR',x:147,y:231,w:24,h:26,ax:12,ay:21,paint(x){at(x,0,0,0,1,x=>chair(x,0))}},
  {id:'shade',x:96,y:252,z:269,w:44,h:42,ax:22,ay:140,paint(x){abazhur(x,0,-117)}},
  /* tin shade over the hob, white inside, green outside, like in every kitchen of the village */
  {id:'shade2',x:263,y:206,z:206.3,w:36,h:34,ax:18,ay:94,paint(x){line(x,'M0 -93V-81','#5E5A66',.9);const c='#6E9A86';shape(x,'M-2.6 -84h5.2q1 3 6 5q5 2 6.4 7.4q-15 3 -30 0q1.4 -5.4 6.4 -7.4q5 -2 6 -5z',-15,-84,30,14,{col:c,side:true,light:.5,lw:.7});el(x,0,-71.4,14.4,1.9,'#FFF6DC',dk(c,.4),.5);el(x,0,-71.6,5,2.6,'#FFFDF0');line(x,'M-9 -77q4 -2.4 6 -5','rgba(255,255,255,.55)',.9)}},
  {id:'dentist',x:25,y:394,w:46,h:58,ax:20,ay:51,paint:dentist},
  {id:'barrel1',x:332,y:349,w:38,h:46,ax:19,ay:39,paint(x){barrel(x,.92);at(x,0,-28,0,1,x=>{el(x,0,-1.4,8,2.2,'#D9B98A','#8E6444',.5);shape(x,'M-5 -2q-.6 -6 4.6 -6.4t5.8 3.4q.6 2.6 -1.4 3.4z',-5,-9,11,7,{col:'#9E9AA4',round:true,lw:.6})})}},
  {id:'barrel2',x:363,y:350,w:36,h:40,ax:18,ay:33,paint(x){barrel(x,.84,'#9A7450')}},
  {id:'tree0',x:P.trees[0].x,y:P.trees[0].y,w:150,h:138,ax:75,ay:128,paint(x){tree(x,1,1.34)}},
  {id:'tree1',x:P.trees[1].x,y:P.trees[1].y,w:150,h:138,ax:75,ay:128,paint(x){tree(x,2,-1.36)}},
  /* the leaves were raked on Saturday. On Sunday Max was not here yet; the heap does not know what awaits it */
  {id:'heap',x:112,y:531,w:52,h:44,ax:22,ay:38,paint(x){const R=R0('heap');contact(x,0,1,20,4.4,.42);path(x,'M-18 0Q-15 -9 -6 -13Q1 -16 8 -11Q16 -7 18 0Q0 3 -18 0z',lin(x,0,-15,0,2,[0,'#D9A24A'],[1,'#9A5E3A']),'#7E4A34',.6);for(let i=0;i<110;i++){const a=R()*2-1,b=R(),y=-b*13*Math.sqrt(1-a*a*.9);K.leaf(x,a*17,y,3.6+R()*1.6,2.2,{rot:R()*6.2,col:['#D9A24A','#C9803E','#B9603E','#B4A24E','#E0B860','#A8543A'][R()*6|0],lw:.28})}
    line(x,'M12 0L23 -34','#A9764C',1.6);line(x,'M11.6 0L22.6 -34','rgba(255,236,196,.6)',.5);line(x,'M5 1.6L18 3.4','#6E7682',1.6);for(let i=0;i<6;i++)line(x,`M${5.6+i*2.4} ${1.8+i*.33}l-.6 2.6`,'#6E7682',.8)}},
  /* sunflowers have finished; the sparrows have not */
  {id:'sun',x:254,y:596,w:44,h:60,ax:20,ay:55,paint(x){for(const[a,h,s]of[[-10,40,-1],[0,49,1],[9,35,1]]){line(x,`M${a} 0Q${a-s} ${-h*.6} ${a+s*2} ${-h}q${s*2} -3 ${s*4} 0`,'#8E8A4E',1.7);for(const[t,z]of[[.3,1],[.5,-1],[.7,1]])K.leaf(x,a+s*t,-h*t,8,4,{rot:z>0?.7:2.5,col:'#A09A56',lw:.35});const X=a+s*6,Y=-h+2;for(let i=0;i<13;i++){const q=i/13*TAU;K.leaf(x,X+cos(q)*3.2,Y+sin(q)*3,3.4,1.6,{rot:q,col:i%3?'#D9AE4A':'#B9883E',lw:.25})}el(x,X,Y,4,3.8,rad(x,X-1,Y-1,5,[0,'#8E6A4A'],[1,'#4E3630']),'#3E2A2A',.5);for(let i=0;i<9;i++)dot(x,X+cos(i*2.4)*i*.36,Y+sin(i*2.4)*i*.34,.35,'#D9BC8A')}}},
  {id:'swan',x:316,y:592,w:52,h:40,ax:24,ay:34,paint:swan}];

/* wild vine on the north corner: green all summer, and in November the whole village comes to look */
function creeper(x){const R=R0('vine'),C=['#B9423E','#C9583E','#D97E46','#A83A48','#C44A52','#8E8A4E'];
  const run=(d,pts,n,w)=>{line(x,d,'#6E4A3E',1.1);for(let i=0;i<n;i++){const t=R(),k=t*(pts.length-1),j=Math.min(pts.length-2,k|0),f=k-j,a=pts[j][0]+(pts[j+1][0]-pts[j][0])*f+(R()+R()-1)*w,b=pts[j][1]+(pts[j+1][1]-pts[j][1])*f+(R()+R()-1)*w,c=C[R()*6|0],z=3.4+R()*2.4,q=R()*1.2+.9;for(const s of[-.75,0,.75])K.leaf(x,a,b,z*(s?.86:1),z*.52,{rot:q+s,col:dk(c,R()*.14),lw:.28})}};
  run('M409 424Q401 360 408 300T402 180T409 122',[[409,424],[404,360],[407,300],[404,240],[403,180],[409,122]],250,8);run('M404 126Q392 116 372 114T340 113',[[404,124],[388,115],[366,113],[342,112]],46,3.4);run('M407 402Q380 404 356 402T322 404',[[407,404],[380,404],[350,403],[322,404]],60,3.4)}

/* ================= sky, the mountain, the views ================= */
const SQ=2,SKY={x:-40,y:-125,w:480,h:252};let skyC=null,winC=null,wedgeC=null,skyKey='',wedgeKey='',cells=null;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
/* land takes the colour of the hour: g = how golden, n = how dark */
function land(L,far=.24){const g=max(0,1-abs(L.t-.7)/.24),n=L.lamp;return c=>{c=mix(c,L.sky[1],far);c=mix(c,'#C98E54',g*.4);return mix(c,'#2C3A6E',n*.72)}}
const cloudShape=(x,X,Y,k,c1,c2)=>{for(const[a,b,r]of[[-14,2,7],[-6,-3,9],[4,-5,10],[13,0,8],[20,3,5.6]])el(x,X+a*k,Y+b*k,r*k,r*k*.78,lin(x,0,Y-10*k,0,Y+9*k,[0,c1],[1,c2]))};
/* two peaks, white the whole year. X,Y = foot between them, k = size. u undoes the light map */
function mountain(x,X,Y,k,L,u){const g=max(0,1-abs(L.t-.7)/.26),d=max(0,1-abs(L.t-.9)/.12),n=max(0,(L.lamp-.6)/.4),
    hot=c=>mix(mix(mix(c,'#FFD9AC',g*.9),'#F2AAA8',d*.6),'#7A88C0',n*.6),cold=c=>mix(mix(mix(c,'#D0928E',g*.8),'#8E78A8',d*.6),'#404C8E',n*.72);
  const A=u(hot('#F6FAFF')),B=u(cold('#A9B8D8')),C=u(cold('#8E9EC4')),F=u(cold('#D3DCEC'));
  const R=R0('elb'),zig=(x0,y0,x1,y1,n,w)=>{let l=[[x0,y0]];for(let i=1;i<n;i++){const t=i/n;l.push([x0+(x1-x0)*t+(R()-.5)*w*(i%2?2:-1.4)*(.4+t),y0+(y1-y0)*t])}l.push([x1,y1]);return l},P0=l=>l.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
  at(x,X,Y,0,k,x=>{const top='M-108 0L-96 -7L-88 -10L-78 -19L-70 -24L-62 -33L-57 -42L-51 -47L-46 -55L-39 -59.6Q-31 -63.6 -23 -59L-17 -53L-12 -50.6L-6 -44L0 -42.4L6 -46L11 -53L15 -56L20 -64Q28 -71 36 -66.6L42 -59L47 -55.6L53 -45L60 -39.6L67 -30L75 -25L84 -15L94 -10.6L108 0',d=top+'z';
    path(x,d,lin(x,-60,-60,60,0,[0,A],[.6,mix(A,F,.5)],[1,F]));
    inside(x,d,()=>{
      /* every rib of the mountain has a lit side and a blue one */
      const rib=(x0,y0,x1,w,a)=>{const l=zig(x0,y0,x1,2,6,3.4),e=zig(x0+w*.12,y0+1,x1+w,2,5,4.4).reverse();path(x,P0(l)+P0(e).replace('M','L')+'z',lin(x,0,y0,0,2,[0,al(B,a)],[.7,al(B,a*.8)],[1,al(B,a*.35)]));line(x,P0(l),al(A,.9),.7)};
      rib(-29,-62,-6,34,1);rib(29,-69,48,62,1);rib(-54,-44,-44,13,.72);rib(-76,-21,-66,12,.66);rib(-42,-58,-30,9,.5);rib(12,-54,20,10,.62);rib(22,-65,34,8,.42);rib(-90,-9,-84,9,.5);
      /* the second light, inside the shade */
      for(const[a,b,c]of[[-18,-44,-4],[-6,-36,8],[44,-50,62],[56,-40,78],[36,-54,52]])path(x,P0(zig(a,b,c,0,5,3))+`l-7 0z`,al(F,.75));
      /* rock where even snow cannot hold on */
      for(let i=0;i<30;i++){const a=-92+i*6.4+R()*4,h=3+R()*8,b=-1-R()*9;path(x,`M${a} ${b}l${1+R()} ${-h} 1.2 ${h*.4} ${.8+R()} ${-h*.5} 2 ${h}z`,al(C,.5+R()*.25))}
      x.fillStyle=lin(x,0,-24,0,0,[0,al(u(L.sky[2]),0)],[1,al(u(L.sky[2]),.72)]);x.fillRect(-110,-28,230,30)});
    line(x,top,al('#ffffff',.6-.4*n),.8)})}
const poplar=(x,X,B,h,c)=>{path(x,`M${X} ${B}v${-h*.2}`,null,dk(c,.4),1);path(x,`M${X-h*.09} ${B-h*.1}Q${X-h*.15} ${B-h*.55} ${X} ${B-h}Q${X+h*.15} ${B-h*.55} ${X+h*.09} ${B-h*.1}z`,lin(x,X-h*.12,0,X+h*.12,0,[0,lt(c,.22)],[1,dk(c,.16)]));for(let i=0;i<5;i++)line(x,`M${X-h*.05+i*h*.024} ${B-h*.2}q${(i-2)*.8} ${-h*.3} ${(2-i)*h*.018} ${-h*.5}`,al(lt(c,.4),.4),.5)};
/* the evening sky in three real steps, violet, rose, gold, also when the table of light is shyer than this village */
const air=L=>{const g=max(0,1-abs(L.t-.7)/(L.t<.7?.34:.24));return[mix(L.sky[0],'#7F86CC',g*.62),mix(L.sky[1],'#F39C9E',g*.6),mix(L.sky[2],'#FFC468',g*.7)]};
function paintSky(L){const N=air(L),x=skyC.getContext('2d'),T=land(L),u=c=>SN.light.un(c,L.out),S0=SKY,R=R0('sky');x.setTransform(SQ,0,0,SQ,-S0.x*SQ,-S0.y*SQ);
  x.fillStyle=lin(x,0,S0.y,0,100,[0,u(dk(N[0],.05))],[.34,u(N[0])],[.64,u(N[1])],[.9,u(N[2])]);x.fillRect(S0.x,S0.y,S0.w,S0.h);
  {const g=max(0,1-abs(L.t-.7)/.28);if(g>.05)for(const[X,Y,w,h]of[[60,-84,130,7],[330,-60,130,7],[10,-34,100,6],[250,-40,110,4],[410,-14,90,6],[-10,6,90,5],[400,30,80,4],[20,42,70,3.4]])for(const[o,c,a]of[[0,mix(N[0],'#8E5E94',.45),.3],[h*.34,mix(N[2],'#FF9E7A',.4),.8]]){x.save();x.translate(X,Y+o);x.scale(1,h/w);x.globalAlpha=g*a;const q=u(c);x.fillStyle=rad(x,0,0,w,[0,q],[.5,al(q,.7)],[1,al(q,0)]);x.fillRect(-w,-w,2*w,2*w);x.restore()}}
  if(L.lamp>.3){const R=R0('stars');x.globalAlpha=(L.lamp-.3)*1.4;for(let i=0;i<110;i++)dot(x,-40+R()*480,-125+R()*180,.3+R()*.7,'#FFF9E0');x.globalAlpha=1}
  if(L.lamp>.5){x.globalAlpha=(L.lamp-.5)*2;x.fillStyle=rad(x,362,2,40,[0,'rgba(255,246,216,.4)'],[1,'rgba(255,246,216,0)']);x.fillRect(320,-40,84,84);dot(x,362,2,9.4,'#FFF6D8');dot(x,358.6,-.6,2.2,'rgba(200,190,190,.35)');dot(x,365,5.4,1.6,'rgba(200,190,190,.35)');x.globalAlpha=1}
  else{const sx=300+L.t*90,sy=-40+L.t*L.t*88;x.fillStyle=rad(x,sx,sy,60,[0,al(lt(L.win,.2),.85)],[.2,al(L.win,.5)],[1,al(L.win,0)]);x.fillRect(sx-60,sy-60,120,120);dot(x,sx,sy,8,'#FFFBEA')}
  mountain(x,33,88,.95,L,u);
  /* foothills, blue then brown, a wood on the nearest; roofs of Upper Appletrees */
  for(const[y,c,s,m]of[[78,'#A9B4C4',.026,5],[90,'#A8A68E',.034,6],[104,'#A2986A',.02,5]]){x.beginPath();x.moveTo(-40,130);for(let q=-40;q<=440;q+=5)x.lineTo(q,y+sin(q*s+y)*m+sin(q*.11+y)*1.2);x.lineTo(440,130);x.closePath();x.fillStyle=u(T(c));x.fill()}
  for(let i=0;i<46;i++){const a=-40+R()*480,b=96+R()*16;el(x,a,b,3+R()*3,2+R()*2,u(T(['#B98A46','#A8743E','#8E8A4E','#9A5E3E'][R()*4|0])))}
  for(const[a,b,h]of[[388,112,54],[398,115,64],[409,112,58],[421,116,66],[374,110,38],[-24,114,50],[-34,116,58]])poplar(x,a,b,h,u(T('#C4964A')));
  for(const[a,b]of[[8,103],[24,107],[352,102],[340,106]]){path(x,`M${a-5} ${b}v-4.6h10v4.6z`,u(T('#EDE3D2')));path(x,`M${a-6.4} ${b-4.4}L${a} ${b-9}L${a+6.4} ${b-4.4}z`,u(T('#A9684A')));if(L.lamp>.3){x.globalAlpha=min(1,L.lamp*1.3);rr(x,a-1.4,b-3.6,2.8,2.4,.2,u('#FFD98A'));x.globalAlpha=1}}}
/* from the windows: the yard, the trees, and from two of them the mountain */
function view(x,X,Y,w,h,L,v,i){const N=air(L),T=land(L),R=R0('v'+v+i),lit=SN.mix(L.amb,L.win,L.winA*.8),u=c=>SN.light.un(c,lit);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
  x.fillStyle=lin(x,0,Y,0,Y+h,[0,u(N[0])],[.4,u(N[1])],[.75,u(N[2])]);x.fillRect(X,Y,w,h);
  if(L.lamp>.5){x.globalAlpha=L.lamp;for(let i=0;i<9;i++)dot(x,X+R()*w,Y+R()*h*.5,.35+R()*.35,'#FFF9E0');x.globalAlpha=1}
  if(v==='attic')mountain(x,X+w*.5,Y+h*.94,.2,L,u);if(v==='kitchen')mountain(x,X+w*.46,Y+h*.84,.25,L,u);if(v==='veranda'&&i===1)mountain(x,X+w*.4,Y+h*.86,.2,L,u);
  const hill=(b,r,c)=>{x.fillStyle=u(T(c));x.beginPath();x.ellipse(X+w*r,Y+h*1.12,w*.66,h*b,0,0,TAU);x.fill()};
  if(v==='cellar'){x.fillStyle=u(T('#A8A05A'));x.fillRect(X,Y+h*.55,w,h);for(let i=0;i<16;i++)line(x,`M${X+i*w/15} ${Y+h}l${R()*2-1} ${-h*(.3+R()*.5)}`,u(T('#8E8A4A')),.7);x.restore();return}
  hill(.44,.05,'#B0A87A');hill(.38,.9,'#A89A62');hill(.26,.44,'#A29458');
  const tr=(a,b,s,c)=>{line(x,`M${X+w*a} ${Y+h*b+s*1.3}V${Y+h*b}M${X+w*a} ${Y+h*b+s*.4}l${-s*.5} ${-s*.5}M${X+w*a} ${Y+h*b+s*.2}l${s*.5} ${-s*.6}`,u(T('#7E5A48')),s*.16);for(let i=0;i<9;i++)el(x,X+w*a+(R()-.5)*s*1.9,Y+h*b+(R()-.6)*s*1.3,s*.3,s*.22,u(T(mix(c,'#E0B860',R()*.5))))};
  if(v==='parlour'){tr(.76,.6,8,'#C9803E');for(let i=0;i<5;i++)rr(x,X+i*w*.2+1,Y+h*.8,w*.12,h*.3,.6,u(T('#8FB6CC')))}if(v==='kitchen')tr(.86,.62,6,'#B9603E');
  if(v==='veranda'){tr(i===0?.24:i===1?.86:.6,.66,7,'#C98A3E');poplar(x,X+w*(i===2?.24:.7),Y+h*.92,h*.42,u(T('#C4964A')))}
  x.restore()}
/* snow everywhere: 0..1 */
const snowy=S=>S.snow||0, lies=S=>clamp((snowy(S)-.15)/.7,0,1), cold=S=>S.m&&S.m.fire?S.m.fire.cold||0:0;
/* one tile of falling snow, two depths */
const s1=(k,w,h,ax,ay,f,q)=>SN.spr('granny/'+k,w,h,ax,ay,f,q);
const flake=()=>s1('flake',5,5,2.5,2.5,x=>{x.fillStyle=rad(x,0,0,2.4,[0,'#fff'],[.5,'rgba(255,255,255,.8)'],[1,'rgba(255,255,255,0)']);x.fillRect(-2.4,-2.4,4.8,4.8)});
const FP={sx:1,sy:1,a:1,rot:0};
function snowfall(x,clock,n,X,Y,w,h,k,a){const f=flake();for(let i=0;i<n;i++){const z=.45+(i*7%10)/14,u=((clock*(9+z*17)+i*97.3)%(h+8))-4,q=X+((i*61.7+sin(clock*.6+i)*7+clock*3)%w+w)%w;FP.sx=FP.sy=z*k;FP.rot=0;FP.a=a*(.55+z*.4);SN.put(x,f,q,Y+u,FP)}}
function sky(x,S,L,clock=0){const k=''+Math.round(L.t*80);
  if(!skyC){skyC=cv(SKY.w*SQ,SKY.h*SQ);wedgeC=cv(180,70);skyKey=wedgeKey='';cells=P.windows.map((w,i)=>Object.assign({i},w));for(const c of cells)c.i=P.windows.filter(o=>o.room===c.room).indexOf(P.windows[c.i]);let X=0,H=0;for(const c of cells){c.cx=X;X+=Math.ceil(c.w*2.4)+2;H=max(H,c.h)}winC=cv(X,H*2.4)}
  if(k!==skyKey){skyKey=k;paintSky(L);const w=winC.getContext('2d');w.setTransform(1,0,0,1,0,0);w.clearRect(0,0,winC.width,winC.height);for(const c of cells){w.setTransform(2.4,0,0,2.4,c.cx-c.x*2.4,-c.y*2.4);view(w,c.x,c.y,c.w,c.h,L,c.room,c.i)}}
  x.drawImage(skyC,SKY.x,SKY.y,SKY.w,SKY.h);
  const cl=s1('cloud',70,34,34,18,g=>cloudShape(g,0,0,1.25,'#FFFFFF','#F0F1F6'));for(let i=0;i<3;i++){const q=((clock*1.3+i*180+250)%560)-80;FP.sx=FP.sy=.6+i*.2;FP.rot=0;FP.a=(.75-.6*L.lamp);SN.put(x,cl,q,-58+i*24,FP)}
  const n=snowy(S);if(n>0){x.fillStyle=`rgba(214,222,238,${n*.5*(1-L.lamp*.6)})`;x.fillRect(SKY.x,SKY.y,SKY.w,SKY.h)}
  for(const c of cells){x.drawImage(winC,c.cx,0,c.w*2.4,c.h*2.4,c.x,c.y,c.w,c.h);if(n>0&&c.room!=='cellar'){x.save();x.beginPath();x.rect(c.x,c.y,c.w,c.h);x.clip();x.fillStyle=`rgba(232,238,250,${n*.34})`;x.fillRect(c.x,c.y+c.h*.55,c.w,c.h*.45);snowfall(x,clock,Math.ceil(n*7),c.x,c.y,c.w,c.h,.62,.95);x.restore()}}
  if(n>0){x.save();x.beginPath();x.rect(-40,-125,480,240);x.clip();snowfall(x,clock,Math.ceil(n*40),-40,-125,480,240,1,.9);x.restore()}}

/* ================= snow that lies ================= */
/* each cap is a sprite of its own; `edge` is where snow would really stay */
const cap=(x,X,Y,w,h,s)=>K.snow(x,X,Y,w,h,{kind:'cap',line:0,rnd:R0('cap'+s)});
const CAPS={
  roofL:[236,196,x=>slopeSnow(x,-1),200,-72], roofR:[236,196,x=>slopeSnow(x,1),200,-72],
  chimney:[34,14,x=>cap(x,-14,-6,28,6,'c'),290,-32]};
function slopeSnow(x,s){const e=228,R=R0('slope'+s);x.translate(0,10);const y=t=>-1+t*SLOPE;let d=`M0 ${y(0)-7}`;const n=13;for(let i=1;i<=n;i++){const t=e*i/n;d+=`Q${s*(t-e/n*.5)} ${y(t-e/n*.5)-9-R()*2.4} ${s*t} ${y(t)-6.4}`}d+=`L${s*e} ${y(e)+1}`;for(let i=n*2;i>=0;i--){const t=e*i/n/2;d+=`Q${s*(t+e/n*.25)} ${y(t+e/n*.25)+2+R()*3} ${s*t} ${y(t)-.4}`}path(x,d+'z',lin(x,0,y(0)-9,0,y(e),[0,'#FFFFFF'],[1,'#E6ECF8']),'rgba(150,164,204,.6)',.6);
  soft(x,`M${s*4} ${y(4)-1}L${s*e} ${y(e)-1}`,'#A9B8DC',1.6,.5)}
/* the white yard: heaps where the eye expects them, thin on the path */
function yardSnow(x){const R=R0('ysn');x.fillStyle=lin(x,0,-216,0,130,[0,'rgba(226,232,246,.72)'],[.3,'rgba(240,244,252,.9)'],[1,'rgba(246,249,255,.95)']);
  x.beginPath();x.moveTo(-40,-180);for(let q=-40;q<=440;q+=20)x.quadraticCurveTo(q-10,-181-R()*4,q,-179+R()*3);x.lineTo(440,140);x.lineTo(-40,140);x.closePath();x.fill();
  for(let i=0;i<26;i++){const a=-40+R()*480,b=-170+R()*300,q=26+R()*30;x.save();x.translate(a,b);x.scale(1,.22);x.fillStyle=rad(x,0,0,q,[0,R()<.55?'rgba(168,182,222,.34)':'rgba(255,255,255,.8)'],[1,'rgba(240,244,252,0)']);x.fillRect(-q,-q,2*q,2*q);x.restore()}
  x.save();x.translate(0,-604);yardThings(x);x.restore();
  /* every heap of apples has a hat on, and so has the block */
  for(const[a,b,w]of[[160,421,13],[214,423.6,12],[150,417.6,11],[82,416,11],[50,541,14],[10,544,13],[357,563,14],[392,561,13],[162,579.6,14],[240,580,14],[6,454,13],[395,441,12],[156,634,14],[300,426,15],[311,432,12],[12,428,14],[290,434.6,9],[21,433.6,10],[96,438.6,12]])cap(x,a-w/2,b-604,w,3.6,'h'+a);
  for(let i=0;i<8;i++)cap(x,-40+i*21+(i%2)*3,-16+(i%2)*1.8,8,2.6,'k'+i);
  /* grass still looks out */
  for(let i=0;i<150;i++){const a=-40+R()*480,b=-166+R()*290;line(x,`M${a} ${b}l${R()*2-1} -${2+R()*3}`,R()<.5?'rgba(150,144,88,.7)':'rgba(196,180,120,.7)',.6)}
  /* the path, trodden through to the grass */
  soft(x,'M187 -164C186 -120 198 -90 198 -50C196 -10 200 30 201 74','#B9A98E',19,.62);soft(x,'M-60 78Q200 70 460 80','#B9A98E',26,.5);for(let i=0;i<15;i++){const a=190+i*.8+(i%2?5:-5),b=-154+i*14.6;el(x,a,b,2.6,1.7,'rgba(120,104,104,.42)')}}

/* ================= small living things (at most 12) ================= */
const O={sx:1,sy:1,rot:0,a:1},pose=(sx,sy,rot,a)=>{O.sx=sx;O.sy=sy;O.rot=rot;O.a=a;return O};
const flameS=()=>s1('flame',14,20,7,18,g=>{path(g,'M0 0C-6 0 -6 -6 -3 -9C-3 -6 -1 -7 -1.4 -10C-1.6 -13 1 -15 1 -17C5 -12 6.4 -8 5.4 -4C5 -1 3 0 0 0z',lin(g,0,-17,0,0,[0,'#F6A04A'],[.6,'#F9BC5A'],[1,'#E9703C']));path(g,'M0 0C-3 0 -3 -3.6 -1 -6C0 -4 2 -6 1.6 -9C4 -6 3.6 0 0 0z','#FFF0B4')});
const puffS=()=>s1('puff',18,18,9,9,g=>{g.fillStyle=rad(g,0,0,9,[0,'rgba(255,253,248,.75)'],[.5,'rgba(255,253,248,.36)'],[1,'rgba(250,246,250,0)']);g.fillRect(-9,-9,18,18)},2);
const steam=(x,X,Y,c,n,h,k,a)=>{for(let i=0;i<n;i++){const u=(c*.36+i/n)%1;SN.put(x,puffS(),X+sin(c*1.2+u*5+i)*3*u,Y-u*h,pose(k*(.4+u*.9),k*(.5+u*.9),0,a*min(1,u*5)*(1-u)))}};
const CATO={anim:'sleep',ph:0,p:0,dir:1,k:.86,clock:0,face:'sleep',shadow:false};
const burning=S=>{const f=S.st&&S.st.fire;if(!f)return 1;if(S.m&&S.m.fire)return f.burn==null?1:f.burn;return f.state==='out'?0:.8};
function live(x,S,clock){const low=SN.render.low,sn=lies(S),eve=SN.light.at(S.tod).lamp;
  /* yellow grass under a blue light is grey: in the evening it turns cooler before the light falls on it */
  if(eve>.36){x.fillStyle=`rgba(84,150,150,${(eve-.36)*.66})`;x.fillRect(-40,425,480,320)}
  /* 1 snow on what belongs to the painting */
  if(sn>0){x.globalAlpha=1;SN.put(x,s1('ysnow',480,330,40,190,yardSnow,1.6),0,604,pose(1,1,0,sn));for(const k in CAPS){const c=CAPS[k];SN.put(x,s1('cap/'+k,c[0]*(k==='chimney'?1:1),c[1],k==='roofL'?232:k==='roofR'?4:17,k==='chimney'?10:12,c[2]),c[3],c[4]+(k==='chimney'?0:0),pose(1,1,0,min(1,sn*1.3)))}
    SN.put(x,s1('cap/porch',50,40,25,4,g=>{for(let i=0;i<4;i++){const q=17+i*1.7;cap(g,-q,i*8.4-1.4,q*2,2.6,'po'+i)}}),186,404,pose(1,1,0,sn*.8))}
  frostOn(x,S);
  /* 2 the cuckoo clock. It is wrong, but with conviction */
  const h=(S.tod*16+8+3.4)%12;SN.put(x,s1('hand',3,7,1.5,6,g=>path(g,'M0 0V-5',null,'#5B2744',1)),72.4,131.2,pose(1,.62,h/12*TAU,1));SN.put(x,s1('hand',3,7,1.5,6,g=>path(g,'M0 0V-5',null,'#5B2744',1)),72.4,131.2,pose(.8,.95,(h%1)*TAU,1));
  SN.put(x,s1('pend',8,22,4,1,g=>{line(g,'M0 0V15','#8A6A3A',.7);el(g,0,16,2.5,2.5,rad(g,-.8,15.2,3.4,[0,'#FFF3C4'],[.6,'#E0B45A'],[1,'#9A6A2C']),'#7E5A2C',.4)}),72.4,138.4,pose(1,1,sin(clock*3)*.2,1));
  for(const[a,b]of[[68.6,3],[76.4,-3]])SN.put(x,s1('cone',5,16,2.5,1,g=>{line(g,'M0 0V8','#8A6A3A',.5);path(g,'M-1.4 8h2.8q1 3 -1.4 6q-2.4 -3 -1.4 -6z','#8E5E40','#5E3A34',.35)}),a,138.4,pose(1,1+.06*sin(clock*.2+b),0,1));
  {const u=clock%23;if(u<4.2){const out=min(1,min(u,4.2-u)*4),q=abs(sin(u*3.6));SN.put(x,s1('cuckoo',12,9,2,5,g=>{shape(g,'M0 1.6q-.6 -4 2.6 -4.4q1 -1.8 2.6 -1.4q2 .6 1.6 2.6q-.4 3 -3 3.4z',0,-4.4,7,6,{col:'#8FA6B4',lw:.45});path(g,'M6.4 -3l2.6 .8 -2.6 .8z','#E0A24A','#8A5A2A',.3);dot(g,5,-2.8,.45,'#3A2A38')}),71.4,122.6,pose(out*1.1,1.1,-.22*q,1))}}
  /* 3 is the Baron on his warm shelf, drawn with the oven below */
  if(SN.fx&&low<1){
  /* 4 chimney smoke, thick when the fire is fed */
  const f=burning(S),k=S.phase==='over'?.5:1;if(f>.02)for(let i=0;i<5;i++){const u=(clock*.1+i/5)%1;SN.put(x,puffS(),290+u*26+sin(clock*.6+i)*2,-36-u*62,pose(.7+u*2,.7+u*1.8,0,sin(u*3.14)*.75*k*(.5+f*.5)))}
  /* 5 leaves come down one at a time */
  if(sn<.6){const lf=s1('leaf',8,6,4,3,g=>K.leaf(g,-3,0,6,3,{col:'#D9A24A',lw:.3}));for(let i=0;i<4;i++){const u=(clock*.07+i*.26)%1,L0=i%2?[18,466,90]:[360,508,86];SN.put(x,lf,L0[0]+sin(clock*.8+i*2)*12+i*6,L0[1]+u*L0[2],pose(cos(clock*1.4+i)*.9,1,sin(clock*1.1+i*2)*1.2,min(1,(1-u)*5)*(1-sn)))}}
  /* 6 a sparrow on the fence turns its head; two crows on the ridge discuss the neighbours */
  const cr=s1('crow',16,14,8,12,g=>{line(g,'M-1 -2v2M2 -2v2','#3A3444',.8);shape(g,'M-7 -4q3 -5 7 -5q1 -3 4 -2.6q2.6 .6 2 3.4q-1 6 -7 6.2z',-7,-11,13,10,{col:'#4A4658',lw:.5});path(g,'M5.8 -9.6l3 1.2 -3 .8z','#6E6A78');dot(g,4,-9.6,.5,'#F6E3B4')});
  SN.put(x,cr,128,roofY(128)-8.4,pose(sin(clock*.21)>.3?-1:1,1+.03*sin(clock*3),0,1));SN.put(x,cr,144,roofY(144)-8.4,pose(sin(clock*.17+1)>-.2?-1:1,1+.03*sin(clock*2.6+1),sin(clock*.9)>.95?.2:0,1))}}

/* over people and furniture, under the light */
const FROST={};
function frostOn(x,S){const c=cold(S);if(c<.02)return;for(const w of P.windows){if(w.room==='cellar')continue;const k='frost/'+w.x+w.room;SN.put(x,s1(k,w.w,w.h,0,0,g=>{const R=R0(k);g.fillStyle='rgba(236,244,252,.34)';g.fillRect(0,0,w.w,w.h);for(const[a,b]of[[0,w.h],[w.w,w.h],[0,0],[w.w,0],[w.w*.5,w.h]]){const q=min(w.w,w.h)*.62;g.fillStyle=rad(g,a,b,q,[0,'rgba(248,252,255,.95)'],[1,'rgba(248,252,255,0)']);g.fillRect(0,0,w.w,w.h);for(let i=0;i<3;i++){const t=Math.atan2(w.h*.42-b,w.w/2-a)+(i-1)*.62+R()*.3-.15,l=q*(.62+R()*.4),bend=R()*1.2-.6;let X=a,Y=b,z=t;for(let j=0;j<9;j++){const st=l/9,X1=X+cos(z)*st,Y1=Y+sin(z)*st;line(g,`M${X} ${Y}L${X1} ${Y1}`,'rgba(255,255,255,.75)',.55);for(const e of[-1,1]){const m=(9-j)*.5+.8;line(g,`M${X1} ${Y1}q${cos(z+e*.5)*m*.6} ${sin(z+e*.5)*m*.6} ${cos(z+e*.95)*m} ${sin(z+e*.95)*m}`,'rgba(255,255,255,.55)',.4)}X=X1;Y=Y1;z+=bend*.12}}}}),w.x,w.y,pose(1,1,0,c))}}

/* ================= light that only this house has ================= */
/* coloured glass lays its patches on the veranda floor; they walk across it with the sun */
const patch=i=>s1('patch'+i,16,12,8,6,x=>{x.fillStyle=PANES[i];for(const e of[1,.8,.6]){x.globalAlpha=.4;path(x,`M${-6*e} ${-4*e}h${10*e}l${3*e} ${8*e}h${-10*e}z`,PANES[i])}});
const GLASS=wins('veranda');
const tintS=i=>s1('tint'+i,13,14,6.5,7,x=>{for(const e of[1,.84])path(x,`M${-5*e-.8} ${-5.4*e}h${10*e}l${1.6*e} ${10.8*e}h${-10*e}z`,al(lt(PANES[i],.12),.36))});
const tint=(x,p,L,a)=>{if(p.hidden||p.x>170||p.y<340||p.y>400)return;const q=(p.x-L.slant*30)/10.6,i=Math.floor(q),u=q-i;x.globalCompositeOperation='source-over';for(let j=0;j<6;j++){const c=j%3;SN.put(x,tintS(((i+c+(j>2?2:0))%5+5)%5),p.x+(c-.5-u)*10.6+(j>2?1.4:0),p.y-(j>2?11.6:23),pose(1,1,0,min(.9,a)*(c===0?1-u:c===2?u:1)))}x.globalCompositeOperation='screen'};
function glow(x,S,L,clock){if(S.phase==='over'&&!L)return;const sun=L.sun*(1-(S.rain||0))*(1-(S.dark||0))*(1-L.lamp*.8)*(1-snowy(S)*.7);
  if(sun>.04)for(let i=0;i<GLASS.length;i++)for(let q=0;q<4;q++){const w=GLASS[i],X=w.x+(q+.5)*w.w/4+L.slant*42,Y=352+L.reach*16;if(X>4&&X<166)SN.put(x,patch((q+i*2)%5),X,Y,pose(.86,.9,0,min(1,sun*1.5)))}
  /* and paints whoever walks through it: one colour on the shoulder, the next one on the hip */
  if(sun>.04){tint(x,S.n,L,sun);for(const p of S.npc)tint(x,p,L,sun)}
  /* the open house pours lamplight over the near half of the yard */
  if(L.lamp>.3&&!(S.dark>.6)){const n=(L.lamp-.3)/.7;
    if(S.phase!=='over'){const g=s1('spill',240,90,120,8,g=>{g.save();g.scale(1,.62);g.fillStyle=rad(g,0,0,118,[0,'rgba(255,176,96,.62)'],[.45,'rgba(255,160,84,.3)'],[1,'rgba(255,150,80,0)']);g.fillRect(-120,-2,240,140);g.restore()},1);for(const[a,k]of[[84,1],[300,.95]])SN.put(x,g,a,426,pose(k,k,0,n*.62))}}
  /* the oven looks out through the hall and the open door: down the steps, along the path, as far as the gate */
  if(L.lamp>.2&&!(S.dark>.6)&&S.phase!=='over')SN.put(x,s1('way',76,200,38,8,g=>{for(const e of[1,.78,.56])path(g,`M${-13*e} 0H${13*e}Q${17*e} 70 ${16+13*e} 184H${16-15*e}Q${-17*e} 70 ${-13*e} 0z`,lin(g,0,0,0,186,[0,'rgba(255,168,84,.42)'],[.4,'rgba(255,158,76,.26)'],[1,'rgba(255,150,70,0)']))},1),186,408,pose(1,1,0,min(1,(L.lamp-.2)*1.5)*(.5+.3*burning(S)+.05*sin(clock*3.1)*sin(clock*7.3))));
  /* the mouth of the oven and the iron door */
  const f=burning(S)*(S.phase==='over'?.4:1)*(.85+.15*sin(clock*8)*sin(clock*3.1));if(f>.03){const g=K.glow(30,'#FF8A3C');SN.put(x,g,228,182,pose(1,.9,0,f*lerp(.4,.85,L.lamp)));}
  /* the television: evening film, blue on the tablecloth */
  if(L.lamp>.3&&S.phase!=='over'&&!(S.dark>.4))SN.put(x,K.glow(30,'#8FC4F0'),144,184,pose(1,1,0,L.lamp*(.3+.1*sin(clock*5.3)*sin(clock*2.1))));
  /* gate lamps and the porch */
  if(L.lamp>.1&&!(S.dark>.5)){const o=K.glow(20,'#FFC774');for(const a of[173,229])SN.put(x,o,a,589,pose(1,1,0,L.lamp*.9))}
  if(S.phase==='bed'||S.phase==='over'||L.lamp>.8){SN.put(x,K.glow(26,'#FFD08A'),190,46,pose(1,1,0,.35+.04*sin(clock*6)))}}
const lerp=SN.lerp;

/* never lit: falling snow in front of everything out of doors */
function over(x,S,clock){const Lo=SN.light.at(S.tod),out=S.rain?mix(Lo.out,'#8f97b4',S.rain*.5):Lo.out;
  if(skyC){const n=snowy(S),o=lies(S)*9,k=skyKey+out+(n*20|0);if(k!==wedgeKey){wedgeKey=k;const g=wedgeC.getContext('2d');for(const s of[0,1]){const X=s?303.5:66;
      g.setTransform(1,0,0,1,s*90,0);g.globalCompositeOperation='source-over';g.save();g.beginPath();g.rect(0,0,90,70);g.clip();g.drawImage(skyC,(X-SKY.x)*SQ,(7-SKY.y)*SQ,90,70,0,0,90,70);if(n>0){g.fillStyle=`rgba(214,222,238,${n*.5*(1-Lo.lamp*.6)})`;g.fillRect(0,0,90,70)}g.globalCompositeOperation='multiply';g.fillStyle=out;g.fillRect(0,0,90,70);
      g.globalCompositeOperation='destination-in';g.setTransform(2,0,0,2,s*90-X*2,-14);g.beginPath();if(s){g.moveTo(303.5,0);g.lineTo(350,0);g.lineTo(334,41.6-o);g.lineTo(303.5,17.8-o)}else{g.moveTo(119-o*1.27,0);g.lineTo(60,0);g.lineTo(66,41.6-o)}g.closePath();g.fill();g.restore()}}
    x.drawImage(wedgeC,0,0,90,70,66,7,45,35);x.drawImage(wedgeC,90,0,90,70,303.5,7,45,35)}
  const n=snowy(S);if(n>.01){x.save();x.beginPath();x.rect(-40,404,480,345);x.clip();snowfall(x,clock,Math.ceil(n*(SN.render.low?22:46)),-40,404,480,341,1.1,.95-.35*Lo.lamp);x.restore();x.globalAlpha=1}}

/* ================= stations of this house ================= */
const own=(k,S,st,c)=>SN.stations.painted[k](x_,S,st,c);let x_=null;
/* things bounce when something is put in or taken out */
const hits={};if(typeof document!=='undefined')for(const e of['pick','drop','chore'])SN.on(e,({S,thing})=>{if(S&&S.P===P&&thing&&thing.type==='station')hits[thing.id]=-1});
const ago=(id,c)=>{let h=hits[id];if(h==null)return 99;if(h<0||h>c+.01)h=hits[id]=c;return c-h}, jolt=(id,c)=>{const a=ago(id,c);return a<.5?sin(a*24)*Math.exp(-a*8)*.07:0};
const capOn=(x,S,k,X,Y,w,h)=>{const n=lies(S);if(n>0)SN.put(x,s1('cap/'+k,w+8,h+8,w/2+4,4,g=>cap(g,-w/2,0,w,h,k)),X,Y,pose(1,1,0,min(1,n*1.2)))};
const FOOD={soup:'#D98A4A',jam:'#C4264C',eggs:'#FFF6D8',dumplings:'#FBEBD0',porridge:'#F7E7C8',pancakes:'#E8B05A',macaroni:'#F2CE5E',salad:'#A9C46A',cake:'#F0CE9A',pies:'#D9A05A'};
/* the black iron pot that lives in the oven */
const POT='M-6.4 -13.4h12.8q.4 2 1.6 3.6q2.4 5 -1.4 8.6q-2 1.2 -6.6 1.2t-6.6 -1.2q-3.8 -3.6 -1.4 -8.6q1.2 -1.6 1.6 -3.6z';
const potS=f=>s1('pot'+(f||''),22,20,11,17,x=>{contact(x,0,.4,9,2,.4);shape(x,POT,-9,-13.4,18,13.4,{col:'#5E5868',light:.36,lw:1,line:INK,round:true});el(x,0,-13.4,6.8,1.7,f||'#3A3040',INK,.9);if(f)dot(x,-2,-13.6,.7,'rgba(255,255,255,.7)')});
const lidS=()=>s1('potlid',18,7,9,5,x=>{el(x,0,0,7.6,1.9,rad(x,-2,-1,9,[0,'#8E889A'],[1,'#4E4858']),INK,.9);el(x,0,-2,1.6,1.3,'#6E687A',INK,.8)});
/* iron bed with nickel knobs, featherbed, a pyramid of pillows under lace */
const IRON='#C4CCD6',iron=(x,d,w)=>{line(x,d,dk('#7E8696',.5),w+1);line(x,d,IRON,w);at(x,-w*.2,-w*.2,0,1,x=>line(x,d,'rgba(255,255,255,.8)',w*.3))};
const knobN=(x,X,Y,r)=>el(x,X,Y,r,r,rad(x,X-r*.35,Y-r*.4,r*1.6,[0,'#FFFFFF'],[.45,'#D9E0E8'],[1,'#7E8696']),'#5E5A72',.6);
const bedBack=()=>s1('bed/back',62,66,31,60,x=>{contact(x,0,1,29,5,.5);for(const s of[-1,1])iron(x,`M${s*24} 0V-46`,2.2);iron(x,'M-24 -44Q-14 -56 0 -56T24 -44',2);iron(x,'M-24 -30H24',1.4);for(const a of[-16,-8,0,8,16])iron(x,`M${a} -30V${-54+a*a*.03}`,1);el(x,0,-44,5,5.4,null,'#8E96A6',1.4);for(const s of[-1,1])knobN(x,s*24,-47.6,3.4);
  rr(x,-24.4,-28,48.8,22,2.4,lin(x,0,-28,0,-6,[0,'#FFFDF8'],[1,'#E3D8E8']),'#8E7E98',.8);
  const pl=(X,Y,w,h,c)=>shape(x,`M${X-w/2} ${Y-h/2+1}Q${X-w/2+1} ${Y-h/2-2} ${X-w/2+4} ${Y-h/2}Q${X} ${Y-h/2-2.4} ${X+w/2-4} ${Y-h/2}Q${X+w/2-1} ${Y-h/2-2} ${X+w/2} ${Y-h/2+1}Q${X+w/2+1.6} ${Y} ${X+w/2} ${Y+h/2-1}Q${X} ${Y+h/2+2} ${X-w/2} ${Y+h/2-1}Q${X-w/2-1.6} ${Y} ${X-w/2} ${Y-h/2+1}z`,X-w/2,Y-h/2,w,h,{col:c,lw:.9,line:'#7E6E8E',dark:.12});pl(0,-32,40,12,'#FBF7FC')});
const pyramid=()=>s1('bed/pyr',48,36,24,32,x=>{const pl=(Y,w,h,c)=>{shape(x,`M${-w/2+2} ${Y-h+1}Q0 ${Y-h-2.4} ${w/2-2} ${Y-h+1}Q${w/2+2} ${Y-h/2} ${w/2-1} ${Y-1}Q0 ${Y+1.6} ${-w/2+1} ${Y-1}Q${-w/2-2} ${Y-h/2} ${-w/2+2} ${Y-h+1}z`,-w/2,Y-h,w,h,{col:c,lw:1,line:'#8E6E86',dark:.1,under:.2});for(const s of[-1,1])soft(x,`M${s*w*.42} ${Y-h*.7}q${-s*4} 2 ${-s*7} 1.4`,'#A88AA8',1,.5)};
  pl(0,39,10.6,'#FFF9EF');line(x,'M-16 -3h32','#C4506A',.9);for(let i=-5;i<6;i++)line(x,`M${i*3} -4.6l1 1.2 -1 1.2 -1 -1.2z`,'#C4506A',.5);pl(-9,30,10,'#F0B9BE');pl(-17.4,20,9,'#FFF9EF');
  /* the lace square on top hangs down in a point */
  path(x,'M-10.4 -26Q0 -29.4 10.4 -26Q9 -21 6 -18.6Q3 -12 0 -9.6Q-3 -12 -6 -18.6Q-9 -21 -10.4 -26z','rgba(255,254,250,.8)','rgba(150,120,150,.85)',.5);for(const[a,b]of[[-6,-24],[-2,-24.6],[2,-24.6],[6,-24],[-3.6,-20.6],[0,-20.8],[3.6,-20.6],[-1.6,-16.6],[1.6,-16.6],[0,-13]])dot(x,a,b,.6,'rgba(150,120,150,.6)')});
const quiltS=()=>s1('bed/quilt',62,42,31,34,x=>{K.cloth(x,-25.4,-26,50.8,22,{pattern:'patch',step:7.4,flare:1.4,lw:1,line:'#6E4A5E',turn:5.6,turnCol:'#FFFDF8',rnd:R0('qu')});lace(x,-26,-3.4,52,17,2.2);for(const s of[-1,1])iron(x,`M${s*24.6} 0V-20`,2);iron(x,'M-24.6 -17H24.6',1.4);for(const s of[-1,1])knobN(x,s*24.6,-22,2.9)});
const mess=()=>s1('bed/mess',72,66,36,60,x=>{x.save();SN.put(x,bedBack(),0,0);x.restore();at(x,-6,-31,-.3,1,x=>shape(x,rd(-13,-6,26,11,5),-13,-6,26,11,{col:'#F4C9CE',lw:1,line:INK}));at(x,14,-38,.5,1,x=>shape(x,rd(-11,-5,22,10,4.6),-11,-5,22,10,{col:'#FBF7FC',lw:1,line:INK}));
  const d='M-16 -24Q-4 -31 8 -25Q20 -29 27 -20Q30 -8 25 -1Q14 3 6 -1Q-2 4 -10 -2Q-14 -8 -10 -13Q-20 -16 -16 -24z';const p=path(x,d,'#C98A96');inside(x,d,()=>{const cs=['#E98AA2','#F2C14E','#7FB77A','#5C9BD8','#F07F5A','#F7E3C8','#9A7BC4'],R=R0('ms');x.save();x.rotate(-.24);for(let j=0;j<7;j++)for(let i=0;i<9;i++){const k=cs[R()*7|0];x.fillStyle=lin(x,0,-34+j*7,0,-27+j*7,[0,lt(k,.25)],[1,dk(k,.12)]);x.fillRect(-32+i*7.4,-38+j*7.4,7.4,7.4);stitch(x,`M${-31+i*7.4} ${-37+j*7.4}h5.6v5.6h-5.6z`,'rgba(255,250,235,.7)',.45)}x.restore();for(const q of[[-10,-24,-2,-4],[4,-26,2,-3],[16,-24,18,-2]])soft(x,`M${q[0]} ${q[1]}Q${q[0]+6} -14 ${q[2]} ${q[3]}`,'#5E2A50',3,.5)});path(x,p,null,INK,1.1);for(const s of[-1,1])iron(x,`M${s*24.6} 0V-20`,2);iron(x,'M-24.6 -17H24.6',1.2);for(const s of[-1,1])knobN(x,s*24.6,-22,2.9)});
/* two narrow beds grandfather made for two nieces; the quilts are from the same scraps as everything else */
const KID={bedR:{c:'#9FBFB4',m:'heart',cols:['#E98AA2','#F7E3C8','#D9849A','#F2C9A0','#C99BC4','#F3EBDD'],p:'#FFF4EE'},bedM:{c:'#B9804E',m:'star',cols:['#5C8FC4','#F7E3C8','#7FB08A','#E0A45A','#8FB6D0','#F3EBDD'],p:'#F4F8FC'}};
const kidBack=id=>s1('kid/b'+id,46,56,23,50,x=>{const t=KID[id],c=t.c,L=mix(dk(c,.55),INK,.5);contact(x,0,1,21,4,.5);const d='M-17 -5V-36Q-17 -39 -13.6 -39.6Q0 -47 13.6 -39.6Q17 -39 17 -36V-5z';shape(x,d,-17,-45,34,40,{col:c,lw:1.05,line:L,tex:g=>{K.fibres(g,-17,-45,34,40,R0('kb'+id),'v',.12);for(const q of[-8.6,0,8.6])line(g,`M${q} -46V0`,al(dk(c,.6),.5),.6)}});
  if(t.m==='heart')path(x,'M0 -33.4q-5 -3.2 -3 -6q2 -2 3 .8q1 -2.8 3 -.8q2 2.8 -3 6z','#5E4A4E');else{let s='';for(let k=0;k<10;k++){const a=k*.6283-1.5708,q=k%2?1.6:3.5;s+=(k?'L':'M')+cos(a)*q+' '+(-36.6+sin(a)*q)}path(x,s+'z','#5E3A34')}
  for(const s of[-1,1]){wood(x,s*17-1.8,-38,3.6,38,c,{side:true,line:L,lw:.95,r:1});el(x,s*17,-39.6,2.5,2.4,rad(x,s*17-.8,-40.4,3.6,[0,lt(c,.6)],[1,dk(c,.1)]),L,.9)}
  shape(x,'M-13 -30.6Q0 -34 13 -30.6Q15.4 -25 13 -20H-13Q-15.4 -25 -13 -30.6z',-14,-33,28,13,{col:t.p,lw:.95,line:L,dark:.12});soft(x,'M-6 -26q6 2.4 12 0','#9A86B4',1.2,.4)});
const patchwork=(x,X,Y,w,h,z,cols,R)=>{for(let j=0;j*z<h;j++)for(let i=0;i*z<w;i++){const k=cols[(i*2+j*3+(R()*2|0))%cols.length],a=X+i*z,b=Y+j*z;x.fillStyle=lin(x,a,b,a+z,b+z,[0,lt(k,.28)],[1,dk(k,.08)]);x.fillRect(a,b,z+.2,z+.2);stitch(x,`M${a+.7} ${b+.7}h${z-1.4}v${z-1.4}h${1.4-z}z`,'rgba(255,250,235,.8)',.4);if((i+j)%3===1){x.fillStyle='rgba(255,250,235,.6)';x.beginPath();x.arc(a+z/2,b+z/2,1,0,TAU);x.fill()}}};
const kidQuilt=id=>s1('kid/q'+id,46,34,23,26,x=>{const t=KID[id],L=mix(dk(t.c,.55),INK,.5),d='M-16.6 -21Q0 -23.4 16.6 -21L17.6 -4Q0 -1.4 -17.6 -4z',p=path(x,d,t.cols[1]);inside(x,d,()=>{patchwork(x,-18,-22,36,22,6,t.cols,R0('kq'+id));for(const q of[-10,0,9])soft(x,`M${q} -19Q${q+2} -10 ${q+1} -2`,'#5E2A50',2,.35);x.fillStyle=lin(x,0,-20,0,-2,[0,'rgba(255,250,232,.25)'],[.5,'rgba(255,250,232,0)'],[1,'rgba(58,18,56,.2)']);x.fillRect(-19,-24,38,24)});path(x,p,null,L,1.05);
  shape(x,'M-17 -21.6Q0 -24.6 17 -21.6L17 -16.6Q0 -19 -17 -16.6z',-17,-24,34,8,{col:t.p,lw:.95,line:L,dark:.12});for(const s of[-1,1])wood(x,s*17.6-1.8,-13,3.6,13,t.c,{side:true,line:L,lw:.95,r:1});wood(x,-17,-6,34,3.6,t.c,{line:L,lw:.95})});
const kidMess=id=>s1('kid/m'+id,56,58,26,50,x=>{const t=KID[id];SN.put(x,kidBack(id),0,0);rr(x,-15,-22,30,17,2,'#FBF6FF','#8E7E98',.8);for(const q of[-8,2,9])soft(x,`M${q} -21q3 6 -1 14`,'#8d7bb8',1.6,.4);at(x,-8,-27,-.4,1,x=>shape(x,rd(-9,-4.6,18,9.2,4),-9,-5,18,10,{col:t.p,lw:1.05,line:INK}));
  const d='M-9 -19Q0 -25 9 -20Q19 -22 23 -13Q25 -3 19 1Q10 4 4 0Q-3 4 -9 0Q-13 -5 -8 -9Q-14 -13 -9 -19z';inside(x,d,()=>{x.save();x.rotate(-.28);patchwork(x,-16,-26,46,38,6,t.cols,R0('km'+id));x.restore();for(const q of['M-2 -21Q3 -12 -3 -1','M10 -20Q9 -10 14 -1'])soft(x,q,'#4E2A50',2.8,.55)});path(x,d,null,INK,1.15);wood(x,-19.4,-13,3.6,13,t.c,{side:true,line:INK,lw:.95,r:1})});
const LIE={k:1,dir:1,anim:'inbed',ph:0,p:0,face:'sleep',look:null,hold:null,tool:null,shadow:false,clock:0};
/* the good cups behind glass; between them, photographs: a wedding, a brigade of dentists, a girl with no front teeth */
const buffet=()=>s1('buffet',56,60,28,54,x=>{const c='#96603F',L=mix(dk(c,.55),INK,.5);contact(x,0,.8,26,4,.5);for(const s of[-1,1])wood(x,s*18-2,-4,4,4,dk(c,.2),{r:.4});
  shape(x,rd(-23,-50,46,30,1.6),-23,-50,46,30,{col:c,lw:1,line:L,tex:g=>K.fibres(g,-23,-50,46,30,R0('bf'),'h',.14)});rr(x,-20.4,-46.6,40.8,24.4,.8,lin(x,0,-47,0,-22,[0,'#5E3A34'],[1,'#8E5E46']),L,.7);
  for(const y of[-34.6,-22.6]){x.fillStyle='#D9B58A';x.fillRect(-20,y,40,1.2)}
  const cup=(X,Y,k=1)=>at(x,X,Y,0,k,x=>{el(x,0,-.3,3.5,.9,'#FFFDF8','#5E5A8E',.35);path(x,'M-2.4 -4.8h4.8q0 3.6 -1.4 4.4h-2q-1.4 -.8 -1.4 -4.4z','#FFFDF8','#5E5A8E',.4);line(x,'M2.4 -4q2 .2 1.4 1.7t-2.2 .8','#5E5A8E',.5);for(const a of[-1.4,0,1.4])line(x,`M${a-.6} -3.8l1.2 2.2M${a+.6} -3.8l-1.2 2.2`,'#3E5EA8',.4);line(x,'M-2.4 -4.8h4.8','#E0B45A',.6)});
  for(const a of[-16.6,-8.6,8,16])cup(a,-34.8);path(x,'M-3.6 -35q-1.6 -5 1.6 -6.4v-1.4h3.4v1.4q3.2 1.4 1.6 6.4z','#FFFDF8','#5E5A8E',.45);line(x,'M-3 -38.6h6','#3E5EA8',1);dot(x,-.4,-43.2,.8,'#E0B45A');
  const ph=(X,Y,w,h,f)=>{rr(x,X,Y-h,w,h,.2,'#F3E6CE','#8E6A4A',.35);rr(x,X+.7,Y-h+.7,w-1.4,h-1.4,.1,'#B9A184');f(X+w/2,Y-h/2,min(w,h))};
  ph(-19.4,-22.8,9,7.4,(a,b,q)=>{for(const[s,k]of[[-1.6,'#4E4048'],[1.6,'#F6EEE2']]){dot(x,a+s,b-.8,1.1,'#EAD2B6');path(x,`M${a+s-1.6} ${b+3}q.2 -2.6 1.6 -2.6t1.6 2.6z`,k)}});ph(-9,-22.8,11,7,(a,b)=>{for(let i=0;i<4;i++){dot(x,a-3.6+i*2.4,b-.6,.95,'#EAD2B6');path(x,`M${a-4.8+i*2.4} ${b+2.8}q.2 -2.2 1.2 -2.2t1.2 2.2z`,'#F6EEE2')}});ph(4,-22.8,7,8.6,(a,b)=>{dot(x,a,b-.2,1.7,'#EAD2B6');path(x,`M${a-2} ${b-.4}q0 -2.6 2 -2.6t2 2.6q-2 -1.4 -4 0z`,'#7E5238');line(x,`M${a-.8} ${b+.6}h1.6`,'#5E2A34',.5);dot(x,a-2.2,b+1,.7,'#D9657F');path(x,`M${a-2.2} ${b+3.6}q.4 -2 2.2 -2t2.2 2z`,'#D9A24A')});cup(15,-22.8,1);
  /* glass: two sliding panes */
  for(const s of[-1,1]){const X=s<0?-20.4:.2;path(x,`M${X+4} -22.2L${X+12} -46.6h4L${X+8} -22.2z`,'rgba(255,255,255,.2)')}line(x,'M0 -46.6V-22.2',L,1);
  shape(x,rd(-24.4,-53,48.8,4,1.4),-24.4,-53,48.8,4,{col:lt(c,.14),lw:1,line:L});shape(x,rd(-23,-20,46,17,1),-23,-20,46,17,{col:c,lw:1,line:L,tex:g=>K.fibres(g,-23,-20,46,17,R0('bf2'),'h',.14)});
  for(const X of[-20.6,-5.8,9]){inset(x,X,-17.4,11.8,11.6,{col:c,r:1});dot(x,X+(X>0?2:9.6),-11.4,1,'#F2C777')}wood(x,-24.2,-21.6,48.4,2.6,lt(c,.18),{line:L});
  /* the runner and a dish of mints from before the money changed */
  path(x,'M-12 -53q12 1.4 24 0l-3 5.4q-3 1.6 -6 0q-3 2 -6 0q-3 1.6 -6 0z',LACE,'rgba(150,130,160,.8)',.5)});
/* the television: the picture is good, the sound is good, both at once is a matter of the fist */
const tvS=()=>s1('tv',50,46,25,42,x=>{const c='#A06A44',L=mix(dk(c,.55),INK,.5);contact(x,0,.8,20,4,.5);for(const s of[-1,1])path(x,`M${s*11} -9h${s*2.4}l${s*2.6} 9h${-s*2}z`,'#6E4636',L,.8);
  shape(x,rd(-19,-37,38,29,3),-19,-37,38,29,{col:c,lw:1.1,line:L,tex:g=>K.fibres(g,-19,-37,38,29,R0('tv'),'h',.13)});rr(x,-16.4,-33.6,25.6,21.6,5,lin(x,0,-34,0,-12,[0,'#E6DCC8'],[1,'#C4B49A']),L,.7);path(x,'M-14.6 -31Q-3.6 -33.6 7.4 -31Q9 -22.8 7.4 -14.6Q-3.6 -12 -14.6 -14.6Q-16.2 -22.8 -14.6 -31z',rad(x,-6,-27,17,[0,'#A9C4C2'],[.6,'#6E8E94'],[1,'#3E5662']),'#4E4A56',.7);path(x,'M-12 -17Q-12.4 -28 -5 -30','rgba(0,0,0,0)','rgba(255,255,255,.6)',1.6);
  for(const y of[-29.6,-23])K.metal(x,11.4,y-2.4,4.8,4.8,{r:2.4,col:'#C9BCA6',lw:.6});for(let i=0;i<4;i++)line(x,`M11 ${-18+i*1.9}h5.4`,'#5E3A34',.8);
  /* lace napkin, one corner exactly over the screen, on purpose */
  path(x,'M-15 -37.4Q0 -38.6 15 -37.4Q11 -33.6 7.6 -33.4Q4 -27.4 0 -25.6Q-4 -27.4 -7.6 -33.4Q-11 -33.6 -15 -37.4z',LACE,'rgba(140,120,156,.95)',.6);for(const[a,b]of[[-9,-35.6],[-4.4,-34],[0,-35],[4.4,-34],[9,-35.6],[-2.2,-31],[2.2,-31],[0,-28.4]])dot(x,a,b,.75,'rgba(140,120,156,.6)');line(x,'M-6.4 -34.4Q0 -31 6.4 -34.4','rgba(140,120,156,.6)',.4)});
/* the trunk */
const trunkS=open=>s1('trunk'+(open?1:0),52,50,26,45,x=>{const c='#7E9C92',L=mix(dk(c,.55),INK,.5);contact(x,0,.8,25,4,.5);
  if(open){shape(x,'M-20 -20L-21 -37Q0 -43 21 -37L20 -20z',-21,-42,42,22,{col:dk(c,.12),lw:1.1,line:L});path(x,'M-17.4 -21L-18.4 -35Q0 -39.6 18.4 -35L17.4 -21z','#C9A67E',L,.6);for(const[a,k]of[[-10,'#D98A96'],[0,'#F3EBDD'],[10,'#8FB0C4']])shape(x,rd(a-6,-24,12,6,2.6),a-6,-24,12,6,{col:k,lw:.7})}
  shape(x,rd(-21,-20,42,20,1.4),-21,-20,42,20,{col:c,lw:1.1,line:L,tex:g=>K.fibres(g,-21,-20,42,20,R0('tk'),'h',.14)});
  if(!open){shape(x,'M-22 -19Q-22 -31 -14 -31.6Q0 -34 14 -31.6Q22 -31 22 -19z',-22,-33,44,14,{col:lt(c,.08),lw:1.1,line:L,tex:g=>K.fibres(g,-22,-33,44,14,R0('tk2'),'h',.14)});}
  for(const s of[-1,1]){const d=open?`M${s*15-1.6} -20h3.2v20h-3.2z`:`M${s*15-1.6} -31.4h3.2V0h-3.2z`;path(x,d,lin(x,s*15-2,0,s*15+2,0,[0,'#8E98A2'],[.4,'#D9E0E4'],[1,'#7E8894']),L,.6);for(let y=-27;y<0;y+=6)if(!open||y>-20)dot(x,s*15,y,.7,'#5E6672')}
  /* flowers painted by a great-grandmother who could not stop */
  for(const[a,b,k]of[[0,-11,1.25],[-8,-7,.8],[8,-7,.8]]){for(const s of[-1,1])K.leaf(x,a,b,6*k,2.6*k,{rot:s<0?2.7:.44,col:'#5E8A5A',lw:.3});for(let i=0;i<6;i++)dot(x,a+cos(i*1.05)*2.3*k,b+sin(i*1.05)*2.1*k,1.6*k,'#D96A6E');dot(x,a,b,1.3*k,'#F6E3A4')}
  rr(x,-2.6,-21.4,5.2,5,.8,'#D9BE7A',L,.7);path(x,'M-.6 -19.4h1.2v2h-1.2z','#5E3A34')},undefined);
/* coffee in a long-handled copper pot; a saucepan of hot water for the bottle */
const cezve=()=>s1('cezve',30,20,12,17,x=>{contact(x,0,.2,7,1.4,.35);line(x,'M5 -8.6L15 -12.4',INK,3);line(x,'M5 -8.6L15 -12.4','#A9704A',1.8);shape(x,'M-4 -11.6H4L3.4 -8.6Q6.6 -5.6 6 -1.4Q0 .8 -6 -1.4Q-6.6 -5.6 -3.4 -8.6z',-6,-12,12,12,{col:'#CF8652',side:true,light:.6,lw:1,line:INK});line(x,'M-3.6 -8.8h7.2','#F6D0A4',.7);line(x,'M-4 -4q-.4 1.4 .2 2.2','rgba(255,250,235,.9)',1)});
const saucer=()=>s1('sauce',28,16,14,13,x=>{contact(x,0,.2,9,1.6,.35);for(const s of[-1,1])line(x,`M${s*8} -5.6h${s*2.8}`,INK,2.6),line(x,`M${s*8} -5.6h${s*2.8}`,'#5E7E9A',1.2);shape(x,'M-8.4 -8.6H8.4L7.6 -1q-7.6 1.8 -15.2 0z',-8.4,-8.6,16.8,8.6,{col:'#EFF1EA',side:true,light:.5,lw:1,line:INK});line(x,'M-8.2 -7h16.4','#5E8FB0',1.2);for(const[a,b]of[[-3,-3.8],[3,-3.8]]){dot(x,a,b,1.1,'#D96A6E');dot(x,a+1.4,b+.6,.7,'#6E9A5A')}});
const bottleS=()=>s1('bottle',12,22,6,20,x=>{shape(x,rd(-3.4,-12,6.8,12,2),-3.4,-12,6.8,12,{col:'#FFFDF6',lw:1,line:INK});shape(x,rd(-3.8,-14.6,7.6,3.4,1),-3.8,-14.6,7.6,3.4,{col:'#F58FB4',lw:.9,line:INK});path(x,'M-1.8 -14.6q0 -4 1.8 -4t1.8 4z','#F6CDB4',INK,.8);for(const b of[-9,-6.6,-4.2])line(x,`M-2.6 ${b}h2.2`,'#8FB0C4',.6)});
const cupS=()=>s1('cup',16,14,7,12,x=>{contact(x,0,0,6,1.2,.3);shape(x,'M-5 -8.4H5L4.2 -.8q-4.2 1.4 -8.4 0z',-5,-8.4,10,8.4,{col:'#FBF7EE',lw:1,line:INK});line(x,'M5 -7q3.4 .2 2.8 2.8t-3.6 1.8',INK,1.6);el(x,0,-8.2,4.4,1.2,'#7A4430',INK,.7);path(x,'M0 -2.4q-3 -2 -1.6 -3.4q1 -.8 1.6 .4q.6 -1.2 1.6 -.4q1.4 1.4 -1.6 3.4z','#F45F8A')});
const doorS=()=>s1('irondoor',30,20,15,16,x=>{K.metal(x,-12.4,-15.2,24.8,15.2,{col:'#6E6A78',r:1,lw:1});for(let i=0;i<5;i++)rr(x,-8+i*3.4,-6,2,3.4,.6,'#2E1C28');path(x,'M0 -12.6l1.4 2.2 2.4 .3 -1.8 1.7 .5 2.4 -2.5 -1.2 -2.5 1.2 .5 -2.4 -1.8 -1.7 2.4 -.3z','#8E8A9A','#4E4A56',.4);K.metal(x,8,-9.6,4.6,2.4,{col:'#D9BE7A',r:1,lw:.6})});
const emberS=()=>s1('ember',30,14,15,9,x=>{x.fillStyle=rad(x,0,0,13,[0,'rgba(255,190,96,.95)'],[.5,'rgba(255,120,50,.6)'],[1,'rgba(255,90,40,0)']);x.save();x.scale(1,.55);x.fillRect(-14,-14,28,28);x.restore()},3);
const foamS=()=>s1('foam',24,13,12,10,x=>{for(const[a,b,r]of[[-6,-1.6,3.6],[6,-1.6,3.6],[-2.4,-3.6,4.4],[3,-4.2,4.2],[0,-1.6,4]])el(x,a,b,r,r*.85,rad(x,a-1,b-1.4,r*1.5,[0,'#FFE6EE'],[1,'#F28AA8']),INK,.8)});
const heartS=()=>s1('heart',10,9,5,7,x=>path(x,'M0 1q-5 -3.2 -3 -6q2 -2 3 .8q1 -2.8 3 -.8q2 2.8 -3 6z','#F45F8A','#fff',.9));
const inIt=(S,st)=>st.who&&SN.stations.sleepers&&S.npc?S.npc.find(p=>(p.id===st.who||p.who===st.who)&&(p.bed===st.id||p.asleep)):null;
const station={
  bed(x,S,st,c){const j=jolt(st.id,c);if(KID[st.id]){if(st.dirty){SN.put(x,kidMess(st.id),st.x,st.y,pose(1+j,1-j,0,1));return}SN.put(x,kidBack(st.id),st.x,st.y,pose(1+j,1-j,0,1));const p=inIt(S,st);if(p){LIE.clock=c;LIE.face=p.asleep?'sleep':p.face||'tired';SN.cast.draw(x,p.who,st.x,st.y-22,LIE)}SN.put(x,kidQuilt(st.id),st.x,st.y,pose(1+j,(1-j)*(p?1+sin(c*1.5)*.012:1),0,1));return}
    if(st.id!=='bedP')return false;if(st.dirty){SN.put(x,mess(),st.x,st.y,pose(1+j,1-j,0,1));return}
    SN.put(x,bedBack(),st.x,st.y,pose(1+j,1-j,0,1));const p=inIt(S,st);if(p){LIE.clock=c;LIE.face=p.asleep?'sleep':p.face||'tired';SN.cast.draw(x,p.who,st.x,st.y-26,LIE)}else SN.put(x,pyramid(),st.x,st.y-25,pose(1+j,1-j,0,1));
    SN.put(x,quiltS(),st.x,st.y,pose(1+j,(1-j)*(p?1+sin(c*1.5)*.012:1),0,1))},
  sideboard(x,S,st,c){const j=jolt(st.id,c);SN.put(x,buffet(),st.x,st.y,pose(1+j,1-j,0,1))},
  vaseshelf(x,S,st,c){SN.put(x,tvS(),st.x,st.y);
    /* the evening news: grey shapes that nod */
    const a=.35+.2*sin(c*3.1)*sin(c*1.7);x.globalAlpha=a;SN.put(x,s1('news',20,14,10,7,g=>{g.fillStyle='rgba(226,240,240,.5)';g.fillRect(-8,-5,16,10);dot(g,0,-1.6,2.4,'#E9E2D2');path(g,'M-4.4 5q.4 -4 4.4 -4t4.4 4z','#4E5E6E');}),st.x-3.6,st.y-22+sin(c*2)*.3,pose(1,1,0,a+.2));x.globalAlpha=1;
    if(st.state==='broken'||st.gone)return;x.save();x.beginPath();x.rect(st.x-40,st.y-90,80,53.6);x.clip();SN.stations.painted.vaseshelf(x,S,st,c);x.restore()},
  wardrobe(x,S,st,c){const j=jolt(st.id,c);SN.put(x,trunkS(st.open||ago(st.id,c)<.9),st.x,st.y,pose(1+j,1-j,0,1))},
  stove(x,S,st,c){const X=st.x,B=st.y-17,run=st.state==='run',done=st.state==='done',f=max(burning(S),run?1:0),j=jolt(st.id,c);
    /* embers at the back of the oven, flames when something cooks */
    if(f>.02){SN.put(x,emberS(),X,B-1,pose(.9,.9,0,f*(.75+.15*sin(c*6))));if(run)for(let i=0;i<4;i++)SN.put(x,flameS(),X-9+i*6,B,pose((.5+.1*sin(c*8+i*2))*(i%2?-1:1),(i%3?.86:.6)*(1+.14*sin(c*11+i*1.7)),.07*sin(c*6+i),1));else for(const q of[-8,8])SN.put(x,flameS(),X+q,B-1,pose(.34,.36+.08*sin(c*9+q),.06*sin(c*5+q),.8*f))}
    if(done){const w=st.warn||0;SN.put(x,potS(FOOD[st.recipe]||FOOD.soup),X+(w?sin(c*30)*.4*w:0),B+1,pose(1+j,1-j,0,1));SN.put(x,lidS(),X+12,B,pose(.7,.7,.4,1));steam(x,X,B-15,c*(1+w),w?5:3,w?28:19,w?1.5:1,.7);if(!w){const u=(c*.55)%1;SN.put(x,heartS(),X+sin(c*2)*4,B-18-u*13,pose(.6+.3*u,.6+.3*u,0,sin(u*3.14)*.9))}return}
    if(run){SN.put(x,potS(),X+sin(c*26)*.2,B);const foam=st.foam>0;if(foam){const k=.7+.5*clamp(1-st.foam/8,0,1)+.05*sin(c*9);SN.put(x,foamS(),X,B-13,pose(k,k,0,1))}const h=abs(sin(c*9))*(sin(c*2.3)>0?1.4:.4)+(foam?7:0);SN.put(x,lidS(),X+sin(c*5)*.5,B-13.6-h,pose(1,1,sin(c*9)*.07+(foam?.2:0),1));steam(x,X,B-17-h,c,4,20,1,.65);return}
    SN.put(x,potS(),X,B,pose(1+j,1-j,0,1));const l=st.have||[],h=l.length;if(!h)SN.put(x,lidS(),X,B-13.6,pose(1,1,0,1));else{SN.put(x,lidS(),X-12,B,pose(.7,.7,-.4,1));for(let i=0;i<min(4,h);i++)SN.items.icon(x,l[i],X+(i-(min(4,h)-1)/2)*7,B-17-(i%2)*2,11)}},
  fire(x,S,st,c){const f=burning(S),X=st.x,B=st.y-14.6,j=jolt(st.id,c),op=ago(st.id,c)<.9;if(f>.02){SN.put(x,emberS(),X,B-2,pose(1,1.1,0,.6+.4*f));const n=3;for(let i=0;i<n;i++)SN.put(x,flameS(),X+(i-1)*7,B,pose((.5+.16*f)*(i%2?-1:1),(.42+.42*f)*(1+.13*sin(c*10+i*2)),.07*sin(c*6+i),1))}
    /* half open: one wants to see it burn */
    if(op)SN.put(x,doorS(),X+18,B,pose(.42,1.04,0,1));else{SN.put(x,doorS(),X+15.4,B,pose(.34+j,1.02,0,1))}
    if(f<=.02)steam(x,X,B-10,c*.6,2,16,.7,.3)},
  coffee(x,S,st,c){const X=st.x,Y=st.y,r=st.state==='run',d=st.state==='done',j=jolt(st.id,c);SN.put(x,cezve(),X-2,Y-.4,pose(1+j,1-j,r?sin(c*22)*.02:0,1));if(d){SN.put(x,cupS(),X-8,Y+.4,pose(.82,.82,0,1));steam(x,X-8,Y-7,c,3,15,.8,.8)}else if(r)steam(x,X-2,Y-12,c,2,9,.6,.5)},
  warmer(x,S,st,c){const X=st.x,Y=st.y,r=st.state==='run',d=st.state==='done',j=jolt(st.id,c);if(r||d)SN.put(x,bottleS(),X+(r?sin(c*17)*.3:0),Y-3.4-(d?1.4+abs(sin(c*3))*1.4:0));SN.put(x,saucer(),X,Y,pose(1+j,1-j,0,1));if(r)steam(x,X+4,Y-9,c,2,11,.7,.6);if(d){const u=(c*.6)%1;SN.put(x,heartS(),X+6+sin(c*2)*2,Y-20-u*10,pose(.6+.25*u,.6+.25*u,0,sin(u*3.14)))}},
  well(x,S,st,c){SN.stations.painted.well(x,S,st,c);const n=lies(S);if(n>0)SN.put(x,s1('cap/well',62,30,31,10,g=>{for(const s of[-1,1])path(g,`M0 -5Q${s*13} 4 ${s*28} 14q${s*1} 4 ${-s*3} 4Q${s*16} 9 0 1z`,lin(g,0,-5,0,18,[0,'#fff'],[1,'#E3EAF8']),'rgba(150,164,204,.6)',.5)}),st.x,st.y-71,pose(1,1,0,min(1,n*1.2)))},
  coop(x,S,st,c){SN.stations.painted.coop(x,S,st,c);const n=lies(S);if(n>0)SN.put(x,s1('cap/coop',66,36,33,10,g=>{for(const s of[-1,1])path(g,`M0 -5Q${s*13} 5 ${s*29} 18q${s*1} 4 ${-s*3} 4Q${s*16} 13 0 1z`,lin(g,0,-5,0,22,[0,'#fff'],[1,'#E3EAF8']),'rgba(150,164,204,.6)',.5)}),st.x,st.y-53,pose(1,1,0,min(1,n*1.2)))},
  woodpile(x,S,st,c){SN.stations.painted.woodpile(x,S,st,c);capOn(x,S,'wood',st.x,st.y-26,48,5)},
  bench(x,S,st,c){SN.stations.painted.bench(x,S,st,c);capOn(x,S,'bench',st.x,st.y-16.4,52,3.6)}};
/* the cat: drawn with the oven, so that whoever stands in front hides him */
props.find(q=>q.id==='oven').live=(x,S,clock)=>{for(const p of S.npc)if(p.who==='baron')return;if(S.spec&&(S.spec.cast||[]).includes('baron'))return;CATO.clock=clock;SN.animals.draw(x,'baron',231,131.6,CATO)};
const fenceCap=()=>s1('cap/fence',484,40,242,30,x=>{for(const[X0,X1,s]of[[-42,172,1],[230,442,3]])for(let q=X0+3,i=0;q<X1-1;q+=7.2,i++){const h=20+((i*7+s)%5)*.9;path(x,`M${q-200-2.9} ${-h+3.6}q-.2 -2.8 2.9 -4.9q3.1 2.1 2.9 4.9q-1.4 1.4 -2.9 -.2q-1.5 1.5 -2.9 .2z`,lin(x,0,-h-1,0,-h+4,[0,'#fff'],[1,'#DFE7F6']),'rgba(150,164,204,.6)',.4)}cap(x,33,-20.6,18,3,'gt')});
props.find(q=>q.id==='street').live=(x,S)=>{const n=lies(S);if(n>0)SN.put(x,fenceCap(),200,632,pose(1,1,0,min(1,n*1.2)))};
for(const q of props)if(q.id==='tree0'||q.id==='tree1')q.live=(x,S)=>{const n=lies(S),b=q.id==='tree1';if(n>0)SN.put(x,s1('cap/'+q.id,150,138,75,128,g=>tree(g,b?2:1,b?-1.36:1.34,1)),q.x,q.y,pose(1,1,0,min(1,n*1.2)))};
for(const q of props)if(q.id==='heap')q.live=(x,S)=>{const n=lies(S);if(n>0)SN.put(x,s1('cap/heap',44,20,22,10,g=>{path(g,'M-17 4Q-14 -5 -6 -8.6Q1 -11 8 -6.6Q15 -3 17 4Q12 1 9 3.4Q4 0 1 3Q-4 0 -7 3.6Q-12 1 -17 4z',lin(g,0,-10,0,5,[0,'#fff'],[1,'#DCE5F6']),'rgba(150,164,204,.6)',.5)}),q.x,q.y-4.6,pose(1,1,0,n))};
for(const q of props)if(q.id==='swan')q.live=(x,S)=>{const n=lies(S);if(n>0)SN.put(x,s1('cap/swan',40,14,20,6,g=>{cap(g,-13,-2,24,3.4,'sw')}),316,579,pose(1,1,0,n))};

const parts=[beside,gable,shell,attic,parlour,kitchen,veranda,cellar,ground(-40,240),ground(200,240),lane,yard];
P.art={parts,props,sky,live,glow,over,station,
  base(x,opt){for(const f of parts){x.save();f(x,opt);x.restore()}},
  fireOn(S){return burning(S)*(S.phase==='over'?.45:1)},
  /* one bulb for two hundred jars: it burns by day too. Without fire the living floor turns blue */
  amb(r,S,L){if(r.id==='cellar')return SN.mix(mix(L.amb,'#B9A0A0',.5),'#C49A84',.35*(1-(S.dark||0)));const c=cold(S);return c>.05&&(r.id==='kitchen'||r.id==='parlour')?mix(L.amb,'#A9B8DC',c*.45):null},
  lightKey:S=>'c'+(cold(S)*8|0)+'f'+(burning(S)*6|0),
  drop(){if(skyC){skyC.width=winC.width=wedgeC.width=0;skyC=winC=wedgeC=null}},bytes(){return skyC?(skyC.width*skyC.height+winC.width*winC.height)*4:0}};
})(globalThis.SN=globalThis.SN||{});
