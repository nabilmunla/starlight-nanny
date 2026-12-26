/* Dasha's room under the roof, what she buys for it, and the seven things that travel with her (E2).

   SN.home.room(x,save,{tod,season})  the still picture, 400 x 620 units, hung from the top edge of the screen
   (for a scene pass {h:620,tod,season}: then nothing depends on the size of the phone)
   SN.home.live(x,save,t,h)           Dasha, the cat, kittens, steam, lamps: every frame over the picture
   SN.home.travel(x,S,clock)          the bought things in P.slots of the place, called by render.js under everything that moves
   SN.home.spot                       {bed,catalogue,album,...:[x,y,w,h]}: what may be tapped in the picture, if anybody wants it
   The season follows the story (after it, the calendar); the hour is the hour on the phone, so at night the room is lamplit.
   SN.home.tod / SN.home.season, when set, win over both (tests, scenes). save.done: how far the story is; save.home: what is bought.

   Everything travels in the size it has here times .5: the thing in the place is the thing in the room. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape,stitch,box,folds,inset}=K,mix=SN.mix,dk=SN.dk,lt=SN.lt,al=SN.alpha,clamp=SN.clamp,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const INK='#4A1F3D',LINE='#7A4538',GOLD='#E2B45C',R0=s=>SN.rng('attic'+s);
const dot=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const starD=(X,Y,r,q=.46)=>{let d='';for(let k=0;k<10;k++){const a=k*.6283-1.5708,z=k%2?r*q:r;d+=(k?'L':'M')+(X+cos(a)*z).toFixed(2)+' '+(Y+sin(a)*z).toFixed(2)}return d+'z'};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const fr=v=>v-Math.floor(v),O={sx:1,sy:1,a:1,rot:0};
const at=(x,X,Y,k,f)=>{x.save();x.translate(X,Y);if(k!==1)x.scale(k,k);f(x);x.restore()};
const fir=()=>SN.places.mansion&&SN.places.mansion.winter&&SN.places.mansion.winter.brush||null;

/* ================= the things; each stands with its foot at 0,0 ================= */
const T={
  lamp(x){contact(x,0,0,13,3,.45);shape(x,'M-9 -1.4Q-9 -5 -3.4 -5.6Q-10.6 -9.6 -8.6 -16Q-6 -21.6 0 -21.6T8.6 -16Q10.6 -9.6 3.4 -5.6Q9 -5 9 -1.4Q0 1.4 -9 -1.4z',-10,-22,20,22,{col:'#3F9A98',side:true,lw:.9});path(x,'M-7.6 -13.6Q0 -10.4 7.6 -13.6',null,'rgba(255,240,205,.75)',1.1);path(x,'M-5.6 -17.4Q-7.8 -14 -7 -10.6',null,'rgba(255,255,255,.7)',1.5);K.metal(x,-1.6,-26,3.2,5,{col:GOLD,r:.6,lw:.5});
    const d='M-9.4 -46H9.4L17.6 -25.4Q0 -21.4 -17.6 -25.4z';shape(x,d,-18,-46,36,24,{col:'#FFD992',side:true,lw:1,line:'#A0643A',tex:g=>{for(let i=-3;i<4;i++)soft(g,`M${i*2.7} -46L${i*5.2} -23`,'#D98A4A',1.5,.34)}});path(x,'M-17 -26.6Q0 -22.6 17 -26.6',null,'#D9657F',1.8);path(x,'M-9.2 -45.2H9.2',null,'#D9657F',1.6);for(let i=0;i<15;i++){const a=-16.6+i*2.37,b=-25+sin((i+.5)/15*3.14)*2.9;path(x,`M${a} ${b}v3`,null,'#E9A35E',.9);dot(x,a,b+3.4,.75,'#D9657F')}},
  geran(x){contact(x,0,0,11,2.6,.45);const R=SN.rng(12);
    for(const[a,b]of[[-7,-32],[6,-35],[1,-27],[11,-26],[-12,-24]])path(x,`M0 -12Q${a*.2} ${b*.7} ${a} ${b}`,null,'#5E8A4A',1);
    for(let i=0;i<15;i++){const a=(R()*2-1)*13,b=-14-R()*12,r=4.2+R()*2.2,c=mix('#4E9A58','#7DBB6A',R());x.save();x.translate(a,b);x.rotate(R()*6);path(x,`M0 0C${-r*1.3} ${-r*.4} ${-r} ${-r*1.4} 0 ${-r*1.1}C${r} ${-r*1.4} ${r*1.3} ${-r*.4} 0 0z`,rad(x,0,-r*.7,r*1.4,[0,lt(c,.3)],[1,dk(c,.2)]),dk(c,.45),.5);path(x,`M${-r*.7} ${-r*.7}Q0 ${-r*.2} ${r*.7} ${-r*.7}`,null,dk(c,.3),.7);x.restore()}
    for(const[X,Y]of[[-7,-33],[6,-36],[1,-27.4],[11,-26.6],[-12,-24.6]])for(let i=0;i<10;i++){const a=R()*TAU,q=Math.sqrt(R())*4,c=mix('#E5476A','#F58FA6',R());el(x,X+cos(a)*q,Y+sin(a)*q*.8,1.6,1.5,c,dk(c,.3),.3);dot(x,X+cos(a)*q,Y+sin(a)*q*.8,.45,'#FFF0D0')}
    shape(x,'M-8 -13H8L6 -1.6Q0 .6 -6 -1.6z',-8,-13,16,13,{col:'#CF7A54',side:true,lw:.8});shape(x,rd(-9.4,-16,18.8,4.6,1.2),-9.4,-16,18.8,4.6,{col:'#DE8E66',side:true,lw:.8});shape(x,rd(-9,-2,18,2.6,1.2),-9,-2,18,2.6,{col:'#C96E4C',lw:.7})},
  /* the big mug. The chip in its lip has been there since the first day */
  mug(x){contact(x,0,0,9,2.4,.42);path(x,'M6.6 -11.6Q13.6 -12 12.6 -6.6Q11.6 -2.6 6 -3.2',null,'#1F6E74',3.6);path(x,'M6.6 -11.6Q13.6 -12 12.6 -6.6Q11.6 -2.6 6 -3.2',null,'#46B4B6',1.9);shape(x,'M-7.4 -14.4H7.4L6.6 -2Q6 0 3.6 0H-3.6Q-6 0 -6.6 -2z',-7.4,-14.4,14.8,14.4,{col:'#36A6AA',side:true,lw:.9,line:'#1F5E68'});el(x,0,-14.4,7.4,1.9,'#F6EBDC','#1F5E68',.7);el(x,0,-14.1,6,1.3,'#A0552F');path(x,'M3 -13.4l1.4 2 1.3 -2.3z','#FFF6E6','#1F5E68',.4);path(x,'M0 -4.2C-3.8 -6.6 -3.4 -9.6 -1.6 -9.6Q-.4 -9.6 0 -8.4Q.4 -9.6 1.6 -9.6C3.4 -9.6 3.8 -6.6 0 -4.2z','#FFF6E6')},
  catbed(x){contact(x,0,1,31,6,.5);const c='#8E76B4';shape(x,'M-29 -9Q-30 1.4 0 2.6T29 -9Q28 -17 0 -17.6T-29 -9z',-29,-18,58,20,{col:c,lw:1,line:dk(c,.5),tex:g=>{for(let i=0;i<24;i++)path(g,`M${-28+i*2.5} ${-14+sin(i/24*3.14)*3}q1.6 8 .6 16`,null,'rgba(255,240,250,.2)',1.1)}});el(x,0,-9.6,22.4,5.8,lin(x,0,-16,0,-4,[0,'#C98B9B'],[.5,'#F3D3D3'],[1,'#FBE6DE']),dk(c,.45),.7);for(const[a,b]of[[-11,-9],[-4,-7.4],[5,-9.4],[13,-8]])path(x,`M${a-1.6} ${b}q1.6 -1.6 3.2 0`,null,'rgba(160,80,100,.3)',.6);path(x,'M-4 -1.6h8v4.6h-8z',GOLD,'#8A5A2A',.6);path(x,'M-2.6 .6h5.2',null,'#8A5A2A',.6)},
  radio(x){contact(x,0,0,20,3.6,.45);path(x,'M8 -25L-14 -29',null,'#8E8A94',1.1);dot(x,-14,-29,1.4,GOLD);for(const q of[-13,13])shape(x,rd(q-2,-2.6,4,3,.6),q-2,-2.6,4,3,{col:'#6E4433',lw:.6});box(x,-18,-25,36,23.4,{col:'#BE6C44',r:5,lw:1,line:'#6E3424'});rr(x,-14.6,-21.4,18,16,2.4,lin(x,0,-21,0,-5,[0,'#EBCB92'],[1,'#D9AE6C']),'#7E4A30',.7);for(let i=0;i<6;i++)path(x,`M-13 ${-19+i*2.5}H1.6`,null,'rgba(126,74,48,.55)',.9);
    rr(x,5.6,-21.4,9.6,5.6,1.2,'#FFE7AE','#7E4A30',.7);path(x,'M7 -17.4v-1.6M9 -17.4v-1M11 -17.4v-1.6M13 -17.4v-1',null,'#8A5A2A',.5);path(x,'M9.8 -16.4v-4.4',null,'#D9455A',.8);for(const[a,r]of[[7.8,2.3],[13.2,2.3]]){el(x,a,-9.4,r,r,rad(x,a-.8,-10.2,3.6,[0,'#FFF6DC'],[1,'#D9AE6C']),'#7E4A30',.7);path(x,`M${a} -9.4l${a<10?-1.2:1.4} -1.4`,null,'#7E4A30',.7)}},
  /* 0,0 is the middle of the dial. The bird is in live(), it keeps the hours */
  cuckoo(x){const c='#A8693F';x.save();x.translate(1.4,2.6);path(x,'M-12 -9H12V13H-12zM0 -25L20 -5L15 -3L0 -17L-15 -3L-20 -5z','rgba(58,18,56,.24)');x.restore();shape(x,'M-11.6 -11H11.6V12.6H-11.6z',-12,-11,24,24,{col:c,lw:1,line:dk(c,.55),tex:g=>K.fibres(g,-12,-12,24,26,SN.rng(3),'v',.16)});
    shape(x,'M0 -26L20.4 -5.6Q18 -2.4 14.6 -3.4L0 -16.6L-14.6 -3.4Q-18 -2.4 -20.4 -5.6z',-20.4,-26,41,24,{col:'#7E9A5E',lw:1,line:'#41532F'});for(const s of[-1,1])for(let i=0;i<4;i++)K.leaf(x,s*(3+i*4.4),-23+i*4.6,6,3.6,{rot:s>0?.6:2.5,col:mix('#6F9A5C','#9ABF74',i/4),lw:.4});dot(x,0,-24.6,2,'#D9455A');
    path(x,'M-3.4 -9.6V-13.4Q-3.4 -17 0 -17T3.4 -13.4V-9.6z','#4A2A38',dk(c,.6),.7);el(x,0,1.4,8.4,8.4,rad(x,-2.4,-1,11,[0,'#FFFDF2'],[1,'#EFDDBE']),dk(c,.5),.9);for(let i=0;i<12;i++){const a=i*.5236;path(x,`M${sin(a)*7.2} ${1.4-cos(a)*7.2}L${sin(a)*(i%3?6.2:5.2)} ${1.4-cos(a)*(i%3?6.2:5.2)}`,null,INK,i%3?.5:1)}},
  rocket(x){contact(x,0,0,9,2,.4);const c='#D9A878';for(const s of[-1,1])path(x,`M${s*4} -8Q${s*10} -6 ${s*9} 0L${s*4} -2.6z`,'#D9455A','#7A2A3A',.7);shape(x,'M-5 -2V-18Q-5 -25 0 -31Q5 -25 5 -18V-2z',-5,-31,10,29,{col:c,side:true,lw:.8});path(x,'M-4.6 -22Q-3 -27.4 0 -31Q3 -27.4 4.6 -22z','#3E7FC4','#27496E',.7);el(x,0,-15.6,2.6,2.6,'#CDEBEF','#7A5A48',.8);path(x,starD(0,-7,2.4),'#D9455A');path(x,'M-5 -10.6h10',null,'rgba(122,74,48,.4)',.6)},
  holder(x){contact(x,0,0,7,2,.42);K.glass(x,-4.8,-17,9.6,17,{liquid:'#B4662E',level:.72,r:1});K.metal(x,-5.8,-10.6,11.6,10.4,{col:'#C9CDD6',r:1,lw:.7});path(x,'M5.6 -9.4Q11 -9.4 10.2 -5.4Q9.4 -2.4 5.6 -2.6',null,'#8E93A4',1.7);path(x,'M5.6 -9.4Q11 -9.4 10.2 -5.4Q9.4 -2.4 5.6 -2.6',null,'#E9ECF2',.7);for(let i=0;i<4;i++)el(x,-4+i*2.7,-5.4,1.1,2.6,null,'rgba(90,96,120,.55)',.5);path(x,starD(0,-8.4,1.5),'#F0F2F8');path(x,'M-1.4 -17l3.6 -5.4',null,'#C9CDD6',.9)},
  jam(x){contact(x,0,0,7,2,.42);shape(x,rd(-6,-13,12,13,2.6),-6,-13,12,13,{col:'#C4314E',side:true,light:.4,lw:.8,line:'#6E1A30'});path(x,'M-4 -10.6v7.4',null,'rgba(255,255,255,.75)',1.3);rr(x,-3.4,-8.6,6.8,5,.6,'#FFF6E6','#B08E6A',.5);path(x,'M-2 -6.8h4M-2 -5.2h2.6',null,'#8E5A66',.5);shape(x,'M-7 -13Q-7.2 -17.4 0 -17.4Q7.2 -17.4 7 -13L7.8 -10.6L4.4 -11.8L0 -10.4L-4.4 -11.8L-7.8 -10.6z',-8,-17.4,16,7,{col:'#F3EBDD',lw:.7});for(let i=-2;i<3;i++)path(x,`M${i*2.6} -17v5`,null,'rgba(201,87,108,.6)',.6);path(x,'M-6.8 -13q6.8 1.8 13.6 0',null,'#D9657F',.9)}
};
const glowOf={lamp:[0,-34,58],radio:[10,-18.6,9]};

/* ================= the shell ================= */
const FL=312, WIN=[200,124,39];
const slope=X=>X<110?128*(1-X/110):X>290?128*(X-290)/110:0;
const season=(d,o)=>o&&o.season||SN.home.season||(d.done<10?'spring':d.done<18?'summer':d.done<24?'autumn':d.done<29?'rain':d.done<36?'bare':d.done<41?'winter':['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','bare','winter'][new Date().getMonth()]);
const hourTod=()=>{const n=new Date(),h=n.getHours()+n.getMinutes()/60;return h<5?1:h<9?.04:h<15?.32:h<18.5?SN.lerp(.32,.74,(h-15)/3.5):h<21.5?SN.lerp(.74,1,(h-18.5)/3):1};
const todOf=o=>o&&o.tod!=null?o.tod:SN.home.tod!=null?SN.home.tod:hourTod();
/* where the drawer with the buttons begins; what stands in front stands above it */
const stage=F=>Math.max(374,F-62);
/* on a tall phone the picture hangs lower and the gable shows its top; h = the whole screen in units, up = how much lower */
let H_=681,UP=0;
const measure=o=>{const V=SN.view||{};H_=o&&o.h||(V.vh?V.vh*400/V.vw:681);UP=o&&o.h?0:clamp((H_-202-496)*.55,0,96)};
const front=()=>clamp(H_-202-UP,388,520);

function shell(x,d){const R=R0('shell');
  K.boards(x,0,-112,400,FL+112,{flat:'v',n:17,col:'#E3C9A2',rnd:R});
  /* a lighter wash of paint, worn where hands and chairs have been */
  x.fillStyle=lin(x,0,40,0,FL,[0,'rgba(255,248,232,.34)'],[.6,'rgba(255,248,232,.22)'],[1,'rgba(255,248,232,.05)']);x.fillRect(0,-112,400,FL+112);for(let i=0;i<20;i++){const a=R()*400,b=70+R()*230;x.fillStyle=rad(x,a,b,26,[0,'rgba(255,250,236,.22)'],[1,'rgba(255,250,236,0)']);x.fillRect(a-26,b-26,52,52)}
  for(let i=0;i<9;i++){const a=20+R()*360,b=90+R()*200;el(x,a,b,1.5,2,'rgba(126,74,48,.4)','rgba(94,52,34,.35)',.5);el(x,a,b,2.7,3.4,null,'rgba(94,52,34,.2)',.5)}
  /* the two halves of the roof */
  for(const s of[0,1]){const p=s?'M400 -112H194L290 0L400 128z':'M0 -112H206L110 0L0 128z';inside(x,p,()=>{x.save();if(s){x.translate(400,0);x.scale(-1,1)}x.transform(1,-.42,0,1,0,40);K.boards(x,-2,-190,224,340,{flat:'h',n:22,col:'#CDA97C',rnd:R0('rf'+s)});x.restore();x.fillStyle=lin(x,s?400:0,0,s?300:100,0,[0,'rgba(74,31,61,.34)'],[1,'rgba(74,31,61,.12)']);x.fillRect(0,-112,400,252)});
    const Q=(a,b)=>s?[400-a,b]:[a,b],[p1,p2,p3,p4]=[Q(206,-112),Q(0,128),Q(0,143),Q(217,-112)];x.save();x.translate(0,5);soft(x,`M${p1}L${p2}`,'#3a1238',12,.3);x.restore();shape(x,`M${p1}L${p2}L${p3}L${p4}z`,s?183:0,-112,217,255,{col:'#A8744A',lw:1,line:'#5E3826',tex:g=>{for(let i=0;i<9;i++){const u=i/9;path(g,`M${Q(206+u*11,-112)}L${Q(0,128+u*15)}`,null,R()<.5?'rgba(74,31,40,.2)':'rgba(255,226,180,.22)',.7)}}})}
  x.fillStyle=lin(x,0,-UP,0,96,[0,'rgba(74,31,61,.42)'],[1,'rgba(74,31,61,0)']);x.fillRect(0,-112,400,208);
  /* floor */
  K.boards(x,0,FL,400,Math.max(320,H_-UP-FL),{col:'#C18E5E',n:13,vp:190,rnd:R0('fl')});x.fillStyle=lin(x,0,FL,0,FL+44,[0,'rgba(74,31,61,.34)'],[1,'rgba(74,31,61,0)']);x.fillRect(0,FL,400,44);
  shape(x,rd(-4,FL-10,408,11,1),-4,FL-10,408,11,{col:'#B98255',lw:.9});
  /* a mouse lives here too; it has a number on its door */
  path(x,'M151 311v-6q0 -4.4 4 -4.4t4 4.4v6z',lin(x,0,300,0,311,[0,'#3E2232'],[1,'#7A4A48']),'#7E5138',.7);}
/* the tie-beam runs across in front; the lamp, the lights and the fir hang from it */
function tie(x){x.save();x.translate(0,6);soft(x,'M54 66H346','#3a1238',9,.26);x.restore();shape(x,'M50 57H350L358 69H42z',42,57,316,12,{col:'#B27C50',lw:1,line:'#5E3826',tex:g=>K.fibres(g,42,57,316,12,R0('tie'),'h',.18)});x.fillStyle='rgba(255,236,196,.55)';x.fillRect(51,57.6,298,1);for(const X of[70,330])for(const b of[60,65.6])dot(x,X,b,1.1,'#6E4433')}

/* ---------- what one sees through the round window ---------- */
const VIEW={spring:{h:['#A9CBB2','#8FBE8A','#7DB07A'],t:'#F2B9CA',t2:'#8FC27E',g:0},summer:{h:['#9CC6B4','#7FB57C','#6AA66C'],t:'#5E9E5C',t2:'#79B46A',g:0},autumn:{h:['#C9BE98','#C9A05E','#B98A4A'],t:'#D9803A',t2:'#C9563A',g:0},rain:{h:['#A9B0A8','#A09A78','#8E8460'],t:'#B9723A',t2:'#A8603A',g:.35,rain:1},bare:{h:['#B4BCC8','#A9A286','#968E6E'],t:'#8A7468',t2:'#96806E',g:.25,bare:1},winter:{h:['#C9D7EC','#DCE6F6','#EDF2FC'],t:'#4F8272',t2:'#5E8E80',g:0,snow:1}};
/* the last place she has been to, very small, foot at 0,0. One window is lit in each: somebody is still up */
const FAR={
  mansion(x,u,lit){path(x,'M-8 0V-9H8V0z',u('#E9C9B0'),u('#A9786A'),.35);path(x,'M-9.2 -8.6L-7 -12H7L9.2 -8.6z',u('#C9685A'),u('#8E4640'),.35);path(x,'M-2.6 -9V-12.4L0 -15L2.6 -12.4V-9z',u('#F0D9BE'),u('#A9786A'),.35);x.fillStyle=u('#8E6A6A');for(const[a,b]of[[-6,-7.4],[4.4,-7.4],[-6,-3.6]])x.fillRect(a,b,1.7,2);x.fillRect(-1,-3.4,2,3.4);lit(4.4,-3.6,1.7,2)},
  yacht(x,u,lit){el(x,0,1.6,15,3,u('#7FB6CC'));path(x,'M-10 .4L-8 3.4H8L11.6 -1Q2 .8 -10 .4z',u('#FBF6F0'),u('#5E7A9A'),.35);path(x,'M-6.4 .2V-3.2H5V-.2z',u('#F3E6D6'),u('#5E7A9A'),.3);path(x,'M-4 -3.2V-6H2V-3.2z',u('#FBF6F0'),u('#5E7A9A'),.3);path(x,'M-1 -6V-13',null,u('#8E6A5A'),.6);path(x,'M-.6 -13L4 -11.6L-.6 -10z',u('#D9576C'));x.fillStyle=u('#6E8FB0');x.fillRect(-5,-2.4,1.5,1.5);x.fillRect(2.4,-2.4,1.5,1.5);lit(-1.4,-2.4,1.7,1.6)},
  villa(x,u,lit){path(x,'M-10 0V-5.6H3V0z',u('#F1EEF2'),u('#8E8CA6'),.35);path(x,'M-5 -5.6V-11H9V-5.6z',u('#DDDAE6'),u('#8E8CA6'),.35);path(x,'M8 -5.6V0',null,u('#8E8CA6'),.7);x.fillStyle=u('#7E93B8');x.fillRect(-8.6,-4.4,5,3);x.fillRect(3.6,-9.6,4,2.8);lit(-3,-9.6,4,2.8)},
  train(x,u,lit){path(x,'M-16 .6H16',null,u('#6E5A6A'),.6);for(let i=0;i<3;i++){const a=-13.6+i*9.2;rr(x,a,-6,8.6,5.4,1,u(['#3F7363','#A33A4E','#3F7363'][i]),u('#2E2440'),.35);for(const q of[1.8,6.4])dot(x,a+q,-.4,.9,u('#3E3A52'));x.fillStyle=u('#E9DCC0');for(const q of[1.3,5.2])if(i!==1||q<2)x.fillRect(a+q,-4.8,2.1,1.9)}lit(.8,-4.8,2.1,1.9);for(const[a,b,q]of[[13,-8,1.2],[10,-10,1.6],[5.6,-11.6,2]])el(x,a,b,q*1.3,q,'rgba(240,236,246,.55)')},
  granny(x,u,lit){path(x,'M-7 0V-6.4H7V0z',u('#B98455'),u('#6E4430'),.35);for(const y of[-4.6,-2.6,-.9])path(x,`M-7 ${y}H7`,null,u('#8E5E40'),.35);path(x,'M-9 -5.6L0 -13.6L9 -5.6z',u('#8FB0C4'),u('#4E6A86'),.35);x.fillStyle=u('#C98A74');x.fillRect(3.4,-13.4,2,4);x.fillStyle=u('#6FA3C2');x.fillRect(-5,-4.8,2.2,2.4);lit(1.6,-4.8,2.2,2.4);for(const[a,b,q]of[[5,-15,1.1],[6.6,-17.4,1.5]])el(x,a,b,q,q*.8,'rgba(240,236,246,.5)')}};
const lastPlace=d=>{const n=d&&d.done||0,s=n>0&&SN.day&&SN.day.get&&SN.day.get('d'+Math.min(40,n));return s&&s.place?String(s.place).split('-')[0]:null};
function windowView(x,L,sn,d){const[X,Y,r]=WIN,v=VIEW[sn]||VIEW.spring,R=R0('view'+sn),night=L.lamp,g=Math.max(0,1-Math.abs(L.t-.7)/.24),u=c=>{c=mix(c,L.sky[1],.2);c=mix(c,'#E09A5E',g*.36);c=mix(c,'#8F95A8',v.g*(1-night));return mix(c,'#2C3A72',night*.72)};
  x.save();x.beginPath();x.arc(X,Y,r+1,0,TAU);x.clip();const s=L.sky.map((c,i)=>mix(c,['#9AA2B4','#B9BEC6','#D3D0C8'][i],v.g*(1-night*.6)));x.fillStyle=lin(x,0,Y-r,0,Y+r,[0,s[0]],[.55,s[1]],[1,s[2]]);x.fillRect(X-r,Y-r,2*r,2*r);
  if(night>.4){for(let i=0;i<34;i++)dot(x,X-r+R()*2*r,Y-r+R()*r*1.3,.4+R()*.7,`rgba(255,248,222,${.5+R()*.5})`);x.fillStyle=rad(x,X+15,Y-17,24,[0,'rgba(255,246,214,.5)'],[1,'rgba(255,246,214,0)']);x.fillRect(X-10,Y-42,50,50);dot(x,X+15,Y-17,6.6,'#FFF6D8');dot(x,X+13,Y-19,1.3,'rgba(200,190,190,.4)')}
  else for(const[a,b,k]of[[-14,-16,.9],[13,-8,.7]])for(const[p,q,z]of[[-9,1,5],[-2,-2,7],[6,1,5]])el(x,X+a+p*k,Y+b+q*k,z*k,z*k*.66,'rgba(255,252,244,.8)');
  const hill=(cx,cy,a,b,c)=>el(x,X+cx,Y+cy,a,b,u(c));hill(-22,28,40,19,v.h[0]);hill(26,33,42,20,v.h[1]);
  const ball=(a,b,z,c)=>{path(x,`M${X+a} ${Y+b}v${z*1.6}`,null,u('#6E4A40'),z*.24);if(v.bare){for(let i=0;i<7;i++){const h=-1.57+(i-3)*.32;path(x,`M${X+a} ${Y+b+z*.4}l${cos(h)*z*1.2} ${sin(h)*z*1.3}`,null,u('#6E5650'),.55)}return}for(const[p,q,f]of[[-.55,.1,.6],[.55,.1,.6],[0,-.5,.74],[0,.2,.7]])el(x,X+a+p*z,Y+b+q*z,f*z,f*z*.92,u(mix(c,'#ffffff',q<0?.2:0)))};
  const tri=(a,b,w,h)=>{for(let j=0;j<4;j++){const t=j/4,q=w*(1-t*.8),y=Y+b-h*.1-h*.62*t;path(x,`M${X+a-q} ${y}L${X+a} ${y-h*.36}L${X+a+q} ${y}Q${X+a} ${y+h*.08} ${X+a-q} ${y}z`,u(v.t));path(x,`M${X+a-q*.8} ${y-.4}L${X+a} ${y-h*.33}L${X+a+q*.2} ${y-h*.2}z`,u('#FBFDFF'))}};
  /* the road that leads away, and a house with one lit window on it */
  path(x,`M${X-4} ${Y+40}Q${X+8} ${Y+26} ${X-6} ${Y+20}T${X+2} ${Y+11}`,null,u(v.snow?'#F6F9FF':'#E3CFA8'),2.6);{const w=FAR[lastPlace(d)],lit=(a,b,p,q)=>{const c=night>.2?'#FFD27A':u('#FFE6A0');x.fillStyle=rad(x,a+p/2,b+q/2,p*2.6,[0,al(night>.2?'#FFC25E':'#FFE6A0',.6)],[1,al('#FFC25E',0)]);x.fillRect(a-p*2.4,b-q*2.4,p*5.8,q*5.8);x.fillStyle=c;x.fillRect(a,b,p,q)};
    if(w){x.save();x.translate(X+9,Y+18);x.scale(1.12,1.12);w(x,u,lit);x.restore()}
    else{path(x,`M${X+7} ${Y+17}v-6h8v6zM${X+5.6} ${Y+11.4}l5.4 -4.6 5.4 4.6z`,u(v.snow?'#C9D3EA':'#C9745A'));lit(X+9.6,Y+12.6,2.6,2.6)}}
  if(v.snow){tri(-24,30,7,26);tri(-13,33,5,17);tri(27,34,7,24)}else{ball(-26,18,8,v.t);ball(-15,25,5.4,v.t2);ball(31,24,6.6,v.t)}
  hill(0,47,54,18,v.h[2]);if(v.snow){path(x,`M${X-r} ${Y+r}V${Y+30}Q${X-18} ${Y+24} ${X} ${Y+31}T${X+r} ${Y+28}V${Y+r}z`,lin(x,0,Y+24,0,Y+r,[0,u('#FFFFFF')],[1,u('#C3D0EC')]))}
  if(v.rain)for(let i=0;i<30;i++){const a=X-r+R()*2*r,b=Y-r+R()*2*r;path(x,`M${a} ${b}l-1.4 6`,null,'rgba(226,236,250,.5)',.5);if(i%3===0)dot(x,a,b,.8,'rgba(236,244,255,.7)')}
  x.restore()}

/* ================= furniture and the poor beginnings ================= */
function bed(x,d,H){const Y=FL+13;contact(x,82,Y+1,80,9,.5);
  /* head and foot; the iron one that came with the room */
  const post=(X,t,b)=>{K.metal(x,X-2.4,t,4.8,b-t,{col:'#8C93A6',r:1.6,lw:.8,dull:true});el(x,X,t-2,3.8,3.6,rad(x,X-1.2,t-3.2,5,[0,'#FFF3CC'],[.5,GOLD],[1,'#9A6A2C']),'#7E5A2A',.7)};
  for(const[p,w]of[['#5E657A',3.8],['#A9B0C2',1.4]])path(x,'M13 262V240Q13 222 25 222T37 240V262M17 236H33M21 236V262M29 236V262',null,p,w*.8);post(12,238,Y);
  rr(x,14,276,142,22,5,lin(x,0,276,0,298,[0,'#FBF6F0'],[1,'#CFC3D3']),'#8E7F96',.9);for(let i=0;i<9;i++)path(x,`M${22+i*15} 279v16`,null,'rgba(126,110,150,.28)',.8);
  K.metal(x,12,297,146,4,{col:'#8C93A6',dir:'v',r:1,lw:.7,dull:true});
  /* pillow */
  shape(x,'M17 262Q15 250 26 250Q40 247 52 250Q60 252 58 264Q60 277 50 277Q34 280 22 277Q14 276 17 262z',15,248,45,31,{col:'#FBF7FA',lw:.9,line:'#8E7F96',dark:.18});folds(x,[[28,254,26,272,3],[44,253,47,271,3]],'#C9BCD6',.5);stitch(x,'M21 274Q36 277.6 52 274',al('#B49AC4',.8),.8);
  if(H.quilt)quilt(x);else{shape(x,'M54 270Q100 264 154 270V304Q100 309 58 303z',54,265,100,42,{col:'#9A9CA8',lw:.9,line:'#5E5F70',tex:g=>{g.fillStyle='rgba(74,70,100,.5)';g.fillRect(140,262,3.4,48);g.fillRect(146,262,1.6,48);for(let i=0;i<120;i++){const a=54+R0(i)()*100;path(g,`M${a} ${264+(i*7)%44}l1.4 .4`,null,'rgba(240,236,246,.35)',.5)}}});folds(x,[[76,270,72,304,4],[104,268,106,306,4],[128,268,130,306,3.4]],'#7E8094',.6)}
  for(const[p,w]of[['#5E657A',3],['#A9B0C2',1.1]])path(x,'M158 268V262Q158 246 164 246T171 262V316',null,p,w);post(158,254,Y);K.metal(x,9.6,Y-1,5,2.4,{col:'#6E7488',r:1,lw:.5});
  if(d.done>=24)at(x,132,272,1,g=>{/* Violetta sewed it herself; the seams know */g.rotate(.2);shape(g,'M-13 -17Q0 -14 12 -19Q9.6 -8 14 2Q2 -.6 -12 3Q-9.6 -8 -13 -17z',-14,-20,28,23,{col:'#6E4F9A',lw:1,line:'#36234E'});path(g,'M-13 -17Q0 -14 12 -19Q9.6 -8 14 2Q2 -.6 -12 3Q-9.6 -8 -13 -17z',null,GOLD,.9);path(g,'M0 -11.4C-4 -14 -6 -9.6 -3.4 -7.2L0 -4L3.6 -8Q5.4 -12.4 1.8 -12.6z','#E9A9BC','#36234E',.6);stitch(g,'M-3.6 -7l3.6 3.4 4 -4.4','#fff',.7);for(const[a,b]of[[-13,-17],[12,-19],[14,2],[-12,3]])path(g,`M${a} ${b}l${a*.2} ${b<-9?-3:3}`,null,GOLD,1.6)})}
const PATCH=['#D9657F','#E9B44C','#6FA8A6','#8C74B4','#E8935C','#7FAE6A','#C9849E','#5E8FBE','#F0D7A0'];
function quilt(x){const d='M52 268Q100 261 156 268L160 312Q148 318 138 313T114 314T90 314T68 313Q60 317 52 311z',R=R0('quilt');shape(x,d,52,262,108,54,{col:'#F0E0CC',lw:1,line:'#6E3A50',tex:g=>{for(let j=0;j<4;j++)for(let i=0;i<8;i++){const X=52+i*13.6+j*.6,Y=264+j*13,c=PATCH[(i*5+j*7+(i*j)%3)%9];path(g,`M${X} ${Y}h13.2l.6 12.6h-13.4z`,lin(g,X,Y,X+13,Y+13,[0,lt(c,.24)],[1,dk(c,.06)]));const m=(i+j*3)%5;g.save();g.translate(X+6.8,Y+6.4);if(m===0)for(let k=0;k<5;k++)dot(g,cos(k*1.257)*2.6,sin(k*1.257)*2.6,1.1,'#FFF6E6');else if(m===1)path(g,'M-5 -3h10M-5 0h10M-5 3h10',null,'rgba(255,246,230,.7)',1);else if(m===2)path(g,starD(0,0,3.6),'#FFF3CC');else if(m===3)for(let k=0;k<6;k++)dot(g,-4+(k%3)*4,-2+(k/3|0)*4,.9,'rgba(255,246,230,.8)');g.restore();stitch(g,`M${X+.8} ${Y+.8}h11.6v11h-11.6z`,'rgba(255,250,235,.75)',.55)}}});
  folds(x,[[74,266,70,314,4.4],[102,264,103,315,4],[132,266,136,315,4.4]],'#8E5A66',.42);shape(x,'M51 266.6Q60 263 72 264L70 281Q60 281 52 283z',51,263,21,20,{col:'#FFF6EA',lw:.8,line:'#B49AA8'})}
/* cardboard, tied with string: what was here before her */
function carton(x,X,B,w,h,o={}){contact(x,X+w/2,B,w*.56,4,.4);box(x,X,B-h,w,h,{col:o.col||'#CDA374',r:1.4,lw:.9,rnd:R0(X)});path(x,`M${X} ${B-h+5}h${w}`,null,'rgba(94,52,34,.32)',.8);if(o.tape!==0){x.fillStyle='rgba(236,214,172,.75)';x.fillRect(X+w/2-3,B-h,6,h*.42)}if(o.draw)at(x,X+w*.5,B-h*.34,1,o.draw)}
function boxes(x,d){carton(x,152,FL+4,58,40,{draw:g=>{path(g,'M-14 1l4 -5 4 5M-10 -4v9',null,'rgba(94,52,34,.6)',1.2);path(g,'M4 -4h9v8h-9zM8.5 -4v8',null,'rgba(94,52,34,.6)',1.2)}});carton(x,158,FL-36,42,30,{col:'#D9B384'});}
/* bookshelf under the window */
function books(x){const X=148,Y=214,w=62,h=FL+4-Y,R=R0('bk');contact(x,X+w/2,FL+4,36,5,.5);shape(x,rd(X,Y,w,h,1.6),X,Y,w,h,{col:'#A66E48',lw:1,line:'#5E3826'});for(let j=0;j<3;j++){const y=Y+7+j*31.4;rr(x,X+4.4,y,w-8.8,27.4,.6,lin(x,0,y,0,y+27,[0,'#4E2C34'],[1,'#7E5140']),'#5E3826',.7)}
  K.books(x,X+5.4,Y+11,32,23.2,{rnd:R});at(x,X+47,Y+34,.74,g=>{contact(g,0,0,9,2,.4);el(g,0,-9,8,8.6,rad(g,-3,-12,12,[0,'#F6DDA6'],[.6,'#D9A45E'],[1,'#9A6438']),'#6E4028',.9);for(const s of[-1,1]){el(g,s*5.4,-20,3,3,'#D9A45E','#6E4028',.8)}el(g,0,-15.6,6.4,5.8,'#E6B878','#6E4028',.8);dot(g,-2.2,-16.6,.9,INK);dot(g,2.2,-16.6,.9,INK);el(g,0,-14,1.5,1.1,INK)});
  K.books(x,X+22,Y+44,34,21.8,{rnd:R});rr(x,X+7,Y+50,13,15.4,.8,'#C9577C','#6E2A44',.7);/* the album */path(x,starD(X+13.5,Y+57,3.6),'#F6E3B4');rr(x,X+5.6,Y+78,27,5.4,.8,'#5E8FBE','#2E4A6E',.6);rr(x,X+7,Y+83.6,30,5.4,.8,'#E9B44C','#7E5A2A',.6);rr(x,X+6.4,Y+89.4,28,6.4,.8,'#7FAE6A','#3E5E34',.6);K.books(x,X+38,Y+75,18,21,{rnd:R,lean:false});
  shape(x,rd(X-2.4,Y-3,w+4.8,5.4,1.4),X-2.4,Y-3,w+4.8,5.4,{col:'#B98255',lw:.9,line:'#5E3826'})}
function sewing(x){const X=248,B=FL+6;contact(x,X,B,38,5,.5);for(const s of[-1,1])path(x,`M${X+s*24} 268Q${X+s*17} 292 ${X+s*30} ${B}M${X+s*24} 268Q${X+s*32} 290 ${X+s*18} ${B}`,null,'#3E3442',2.4);path(x,`M${X-26} 300H${X+26}`,null,'#3E3442',2);el(x,X,300,9,6.4,null,'#3E3442',1.6);shape(x,rd(X-35,260,70,8,1.6),X-35,260,70,8,{col:'#B07A4E',lw:1,line:'#5E3826'});x.fillStyle='rgba(58,18,56,.3)';x.fillRect(X-33,268,66,2);
  /* the machine */
  const c='#39404F';shape(x,rd(X-25,252,50,8,1.4),X-25,252,50,8,{col:'#8E5F48',lw:.9});shape(x,`M${X+22} 252V233Q${X+22} 226 ${X+14} 226H${X-17}Q${X-23} 226 ${X-23} 232V238H${X-13}V236H${X+3}Q${X+7} 236 ${X+7} 241V252z`,X-23,226,46,26,{col:c,light:.35,lw:1,line:'#1E2230'});path(x,`M${X-12} 230.6H${X+10}`,null,GOLD,1.1);path(x,starD(X+14.6,240,3.4),GOLD);path(x,`M${X-18} 238v11`,null,'#C9CDD6',1.4);el(x,X+25,238,4.4,8,c,'#1E2230',1);el(x,X+25,238,2,4.4,GOLD);K.metal(x,X-6,219.4,4.4,6.6,{col:'#E5698A',r:.8,lw:.6});
  /* a kerchief in the making */
  path(x,`M${X-21} 251Q${X-30} 254 ${X-34} 264L${X-22} 276L${X-10} 262Q${X-12} 254 ${X-14} 251z`,lin(x,X-34,250,X-10,276,[0,'#FF9FB8'],[1,'#DE5279']),'#8E3A5C',.8);for(const[a,b]of[[-24,257],[-28,264],[-20,264],[-22,270],[-15,258]])dot(x,X+a,b,1.3,'#FFF6E6')}
const crateTable=x=>{contact(x,248,FL+5,24,4,.42);box(x,228,280,40,36,{col:'#B98A60',r:1,lw:.9,rnd:R0('cr')});for(const y of[291,303])path(x,`M228 ${y}h40`,null,'rgba(74,31,40,.55)',1.3);for(const q of[232,263])path(x,`M${q} 281v34`,null,'rgba(74,31,40,.3)',.7)};
function door(x,d){const X=322,Y=170,w=54,h=FL-Y;x.save();x.translate(-1.6,3);soft(x,rd(X-6,Y-6,w+12,h+6,1),'#3a1238',5,.22);x.restore();shape(x,`M${X-7} ${FL}V${Y-7}H${X+w+7}V${FL}H${X+w}V${Y}H${X}V${FL}z`,X-7,Y-7,w+14,h+7,{col:'#A8744A',lw:1,line:'#5E3826'});
  shape(x,rd(X,Y,w,h,1),X,Y,w,h,{col:'#8FAEA6',lw:.9,line:'#4E6A66',tex:g=>{for(let i=1;i<4;i++){path(g,`M${X+i*w/4} ${Y}V${FL}`,null,'rgba(50,80,80,.4)',1.1);path(g,`M${X+i*w/4+1} ${Y}V${FL}`,null,'rgba(240,250,240,.35)',.7)}}});for(const y of[Y+14,Y+h-28])shape(x,rd(X+1,y,w-2,10,1),X+1,y,w-2,10,{col:'#9ABAB0',lw:.7,line:'#4E6A66'});K.metal(x,X+4,Y+h*.54,6,3,{col:GOLD,r:1.4,lw:.6});el(x,X+5.4,Y+h*.54+8,1.1,1.9,'#4A2A38');
  /* her coat on the hook, near at hand */
  path(x,`M${X+31} ${Y+16}v5`,null,'#6E4433',2.2);const c='#C9704E';shape(x,`M${X+22} ${Y+22}Q${X+31} ${Y+17} ${X+40} ${Y+22}L${X+47} ${Y+62}L${X+41} ${Y+64}L${X+44} ${Y+88}Q${X+31} ${Y+93} ${X+18} ${Y+88}L${X+21} ${Y+64}L${X+15} ${Y+62}z`,X+14,Y+18,34,74,{col:c,lw:1,line:'#6E3424'});folds(x,[[X+27,Y+30,X+25,Y+88,3.4],[X+36,Y+30,X+38,Y+88,3.4]],c,.55);path(x,`M${X+31} ${Y+22}V${Y+90}`,null,'rgba(94,36,28,.55)',.9);for(let i=0;i<4;i++)el(x,X+33.4,Y+34+i*12,1.5,1.5,'#F6E3B4','#6E3424',.5);path(x,`M${X+24} ${Y+22}Q${X+31} ${Y+33} ${X+38} ${Y+22}L${X+31} ${Y+19}z`,'#E9C79A','#6E3424',.7);
  shape(x,rd(X-9,Y-10,w+18,5,1),X-9,Y-10,w+18,5,{col:'#B98255',lw:.9,line:'#5E3826'})}
/* the notch: how tall one is when one is at home */
const notch=x=>{const X=315.6,Y=216;path(x,`M${X} ${Y}h6`,null,'#4A2430',1.7);path(x,`M${X} ${Y+1.4}h6`,null,'rgba(255,230,190,.8)',.8);path(x,`M${X} ${Y+22}h4M${X} ${Y+46}h4M${X} ${Y+66}h4`,null,'rgba(74,36,48,.65)',1.1);path(x,`M${X+3} ${Y-3.4}C${X-2} ${Y-7} ${X} ${Y-10} ${X+1.8} ${Y-9.6}Q${X+3} ${Y-9.4} ${X+3} ${Y-8.2}Q${X+3.2} ${Y-9.6} ${X+4.4} ${Y-9.6}C${X+6.4} ${Y-9.6} ${X+7.4} ${Y-6.4} ${X+3} ${Y-3.4}z`,'#D9455A')};
const CASE='#B5694A';
function suitcase(x,X,B){contact(x,X,B,27,5,.55);path(x,`M${X-7} ${B-36}q0 -7 7 -7t7 7`,null,'#5E3428',3.4);path(x,`M${X-7} ${B-36}q0 -6.4 7 -6.4t7 6.4`,null,'#A8704E',1.3);box(x,X-24,B-36,48,35,{col:CASE,r:5,lw:1.1,line:'#5E2C24'});for(const a of[-14,9]){shape(x,rd(X+a,B-36,5,35,.6),X+a,B-36,5,35,{col:'#7E4433',lw:.7});K.metal(x,X+a-.6,B-22,6.2,5,{col:GOLD,r:.8,lw:.6})}for(const[a,b]of[[-24,-36],[18,-36],[-24,-7],[18,-7]])rr(x,X+a,B+b,6,6,1.6,'#7E4433','#5E2C24',.6);
  /* labels: the sea, a mountain with two peaks */
  x.save();x.translate(X-3,B-26);x.rotate(-.16);el(x,0,0,5,4,'#CFE6EE','#5E7A8A',.6);path(x,'M-4 1.4q2 -1.6 4 0t4 0',null,'#3E8AA6',.9);x.restore();x.save();x.translate(X+2.4,B-11);x.rotate(.1);rr(x,-5.4,-4,10.8,8,.8,'#F6E9CE','#8A6A4A',.6);path(x,'M-4.4 2.6l3 -5 1.6 2.6 1.4 -2.8 2.8 5.2z','#8FA0C4');x.restore()}
/* after the end: open, and taken */
function caseOpen(x,X,B){contact(x,X,B+1,40,8,.5);shape(x,`M${X-33} ${B-17}L${X-29} ${B-47}Q${X} ${B-52} ${X+29} ${B-47}L${X+33} ${B-17}z`,X-33,B-51,66,34,{col:dk(CASE,.12),lw:1.1,line:'#5E2C24'});path(x,`M${X-28} ${B-19}L${X-25} ${B-43}Q${X} ${B-47} ${X+25} ${B-43}L${X+28} ${B-19}z`,lin(x,0,B-46,0,B-18,[0,'#F0D9C6'],[1,'#D3AFA0']),'#8E5A4A',.7);for(let i=0;i<8;i++)path(x,`M${X-22+i*6} ${B-41}v18`,null,'rgba(201,112,120,.4)',.8);
  const cs=['#D9455A','#2FA9AE','#7B5AA6','#E9B44C','#6FAE78','#F0A0B4','#A98A6A','#5E8FBE'],R=R0('socks');for(let i=0;i<22;i++){const a=X-25+R()*50,b=B-19+R()*7,c=cs[i%8];x.save();x.translate(a,b);x.rotate(R()*3-1.5);path(x,'M-2.4 -6H2.4V1Q7 1.4 7 4Q6.8 6.4 3 6.4H-.4Q-3 6 -2.4 2.6z',lin(x,0,-6,0,6,[0,lt(c,.3)],[1,c]),dk(c,.45),.6);if(i%2)path(x,'M-2.2 -3.6h4.4M-2.2 -1h4.4',null,'rgba(255,248,232,.85)',.9);x.restore()}}
const caseFront=(x,X,B)=>{box(x,X-34,B-15,68,16,{col:CASE,r:4,lw:1.1,line:'#5E2C24'});for(const a of[-20,15]){shape(x,rd(X+a,B-15,5,16,.6),X+a,B-15,5,16,{col:'#7E4433',lw:.7});K.metal(x,X+a-.6,B-12,6.2,5,{col:GOLD,r:.8,lw:.6})}};
function rocker(x,X,B){const c='#B97C4C',L='#5E3826';contact(x,X,B,40,6,.5);x.save();x.translate(X,B);x.lineCap='round';
  path(x,'M-37 -7Q-6 5 36 -5',null,L,4.6);path(x,'M-37 -7Q-6 5 36 -5',null,c,2.8);for(const[a,b,p,q]of[[-14,-34,-20,-3],[16,-34,20,-3],[-20,-34,-27,-4],[22,-34,27,-4]]){path(x,`M${a} ${b}L${p} ${q}`,null,L,4);path(x,`M${a} ${b}L${p} ${q}`,null,c,2.4)}
  /* back with a knitted throw */
  shape(x,'M-22 -34Q-29 -66 -23 -92Q0 -99 19 -92Q23 -66 18 -34z',-28,-97,50,63,{col:c,lw:1.1,line:L});inside(x,'M-22 -34Q-29 -66 -23 -92Q0 -99 19 -92Q23 -66 18 -34z',()=>{for(let i=0;i<5;i++){path(x,`M${-17+i*7.6} -84Q${-20+i*7.6} -60 ${-15+i*7} -38`,null,'rgba(74,31,40,.55)',3.6)}});
  K.knit(x,-25,-95,46,34,{col:'#5E9A92',rnd:R0('kn'),d:'M-25 -91Q0 -100 21 -91Q23 -76 21 -62Q0 -57 -25 -62Q-28 -78 -25 -91z'});for(const y of[-84,-72]){path(x,`M-25 ${y}Q0 ${y-6} 22 ${y}`,null,'rgba(255,240,205,.8)',2.4)}for(let i=0;i<12;i++)path(x,`M${-24+i*4} ${-60.6+sin(i/11*3.14)*2.6}v5`,null,'#CFE6DA',1.1);
  shape(x,rd(-24,-39,48,8,3.4),-24,-39,48,8,{col:'#D98A9B',lw:1,line:'#7A3A50'});for(let i=0;i<7;i++)dot(x,-19+i*6.4,-35,1.2,'#FFF0E0');for(const[a,b]of[[-26,-56],[24,-56]]){path(x,`M${a*.86} -34L${a} ${b}`,null,L,3.8);path(x,`M${a*.86} -34L${a} ${b}`,null,c,2.2)}for(const a of[-26,24]){path(x,`M${a-7} -57H${a+8}`,null,L,5);path(x,`M${a-7} -57.4H${a+8}`,null,lt(c,.15),3)}x.restore()}
/* a runner woven of old shirts */
function rug(x,X,Y,w,h){const R=R0('rug'),k=.86,d=`M${X-w/2*k} ${Y}H${X+w/2*k}L${X+w/2} ${Y+h}H${X-w/2}z`,cs=['#C9576C','#F0DDBE','#4F9A98','#E9B44C','#F0DDBE','#7A6AA8','#D9845A','#F0DDBE','#6E9E74','#C9849E'];contact(x,X,Y+h*.6,w*.54,h*.66,.3);for(const s of[-1,1])for(let i=0;i<h/2.6;i++){const t=i*2.6/h,a=X+s*w/2*(k+(1-k)*t);path(x,`M${a} ${Y+t*h}l${s*(6+R()*2)} ${R()*2-.6}`,null,'#E9D6B4',1.1)}
  const p=path(x,d,'#F0DDBE');inside(x,p,()=>{let a=X-w/2,i=0;while(a<X+w/2){const b=7+R()*9,c=cs[i++%10],q=t=>X+(t-X)*k;path(x,`M${q(a)} ${Y}H${q(a+b)}L${a+b} ${Y+h}H${a}z`,c);path(x,`M${q(a)} ${Y}L${a} ${Y+h}`,null,'rgba(74,31,61,.16)',.8);a+=b}for(let j=0;j<h;j+=2.1){x.fillStyle=j%4.2<2?'rgba(255,250,236,.15)':'rgba(74,31,61,.1)';x.fillRect(X-w/2,Y+j,w,1)}for(let j=0;j<w*h/9;j++){x.fillStyle=R()<.5?'rgba(255,250,236,.28)':'rgba(74,31,61,.15)';x.fillRect(X-w/2+R()*w,Y+R()*h,2.2,.6)}x.fillStyle=lin(x,0,Y,0,Y+h,[0,'rgba(74,31,61,.26)'],[.4,'rgba(74,31,61,0)'],[1,'rgba(255,240,205,.16)']);x.fillRect(X-w/2,Y,w,h);grain(x,X-w/2,Y,w,h,.6)});path(x,d,null,'rgba(94,52,60,.55)',.9)}
function curtains(x){const[X,Y,r]=WIN;K.metal(x,X-66,72.4,132,3,{col:GOLD,dir:'v',r:1.5,lw:.7});for(const s of[-1,1]){el(x,X+s*67,74,3.6,3.6,rad(x,X+s*67-1,73,5,[0,'#FFF3CC'],[.5,GOLD],[1,'#9A6A2C']),'#7E5A2A',.7);
    const a=X+s*62,d=`M${a} 76H${X+s*22}Q${X+s*30} 116 ${X+s*51} 138Q${X+s*47} 156 ${X+s*50} 173H${X+s*67}Q${X+s*65} 120 ${a} 76z`;shape(x,d,Math.min(a,X+s*22),76,45,98,{col:'#F2C868',lw:.9,line:'#9A6430',tex:g=>{for(let j=0;j<9;j++)for(let i=0;i<7;i++)dot(g,X+s*(23+i*7.4+(j%2)*3.7),82+j*10.6,1.9,'#FFF9EA')}});folds(x,[[X+s*30,77,X+s*50,134,3],[X+s*42,77,X+s*55,136,3.4],[X+s*54,77,X+s*60,138,3],[X+s*54,142,X+s*54,172,2.4],[X+s*61,142,X+s*62,172,2.4]],'#E0A848',.6);path(x,`M${X+s*46} 139Q${X+s*56} 143 ${X+s*66} 137`,null,'#D9657F',3.2);path(x,`M${X+s*46} 138.4Q${X+s*56} 142.2 ${X+s*66} 136.4`,null,'rgba(255,236,226,.6)',.8);for(let i=0;i<9;i++)path(x,`M${X+s*(24+i*4.7)} 72v4.6`,null,'#9A6A2C',1.1)}}
/* the wall over the bed: the album, in frames that do not match */
const FR=[[16,138,34,24],[54,116,38,27],[97,101,31,22],[17,168,28,38,1],[50,149,40,29],[95,129,34,24],[50,184,32,22],[94,159,26,34,1],[126,198,18,22,1],[86,200,36,26],[17,213,32,20],[54,213,27,18]];
function wall(x,d){const ph=d.photos||{},got=[1,2,3,4,5,6,7,8,9,10,11,12].filter(i=>(ph[i]||ph['p'+i])&&SN.photos&&SN.photos[i]),cs=['#C98F56','#8E5A5E','#7FA6A2','#D9A441','#A9764E','#6E7FA4'];let n=0;
  /* a frame that waits: album corners on cream paper, a camera in pencil, a heart where the picture will be */
  const waits=(X,Y,w,h,i)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,['#F6EBDD','#EAF0EE','#F6E6E4'][i%3]],[1,'#FFFAF0']);x.fillRect(X,Y,w,h);const c=['#C9908A','#8FAEA6','#C98BA0'][i%3],cx=X+w/2,cy=Y+h/2,k=Math.min(w/24,h/17);
    x.save();x.setLineDash([2,1.6]);rr(x,X+2.2,Y+2.2,w-4.4,h-4.4,1,null,al(c,.75),.7);x.restore();for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){x.save();x.translate(X+a*w,Y+b*h);x.scale(a?-1:1,b?-1:1);path(x,'M0 0H5L0 5z',al(c,.55));x.restore()}
    x.save();x.translate(cx,cy);x.scale(k,k);rr(x,-6,-3.4,12,8,1.6,null,c,.9);path(x,'M-3 -3.4l1.2 -1.8h3.6l1.2 1.8',null,c,.9);path(x,'M0 3C-4 .4 -2.4 -2.4 0 -.6C2.4 -2.4 4 .4 0 3z',al(c,.8));dot(x,4.4,-1.8,.6,c);x.restore()};
  FR.forEach((f,i)=>{const[X,Y,w,h,tall]=f,c=cs[i%6];x.save();x.translate(X+w/2,Y+h/2);x.rotate(((i*37)%7-3)*.012);x.translate(-w/2,-h/2);x.save();x.translate(1.4,2.4);soft(x,rd(0,0,w,h,1),'#3a1238',3,.26);x.restore();shape(x,rd(0,0,w,h,1),0,0,w,h,{col:c,lw:.9,line:dk(c,.5)});rr(x,2.4,2.4,w-4.8,h-4.8,.4,'#FFF9EC');const a=3.8,W=w-7.6,H=h-7.6;x.save();x.beginPath();x.rect(a,a,W,H);x.clip();
      if(!tall&&n<got.length){x.translate(a,a);const s=Math.max(W/225,H/150);x.translate((W-225*s)/2,(H-150*s)/2);x.scale(s,s);try{SN.scene.photo(x,got[n],225,150,{full:d.done>=40?1:0})}catch(e){waits(0,0,225,150,i)}n++}
      else if(i===3){/* Ruby's complaint No. 1, framed */x.fillStyle='#FFFDF4';x.fillRect(a,a,W,H);path(x,`M${a+4} ${a+5}h${W-8}`,null,'#C9576C',1.4);for(let j=0;j<6;j++)path(x,`M${a+3} ${a+10+j*3}h${j%3===2?W-12:W-6}`,null,'rgba(90,80,130,.45)',.7);el(x,a+W-6,a+H-5,2.8,2.8,null,'#C9576C',.7)}
      else if(i===7){x.fillStyle='#F6E9CE';x.fillRect(a,a,W,H);K.leaf(x,a+1,a+H-2,9,4,{rot:-1,col:'#D9803A',lw:.4})}
      else if(i%3!==1&&SN.items&&SN.items.icon){x.fillStyle=lin(x,0,a,0,a+H,[0,['#FBE9C9','#DDEBE4','#F6DCD8','#DCE4F2'][i%4]],[1,'#FFF6E6']);x.fillRect(a,a,W,H);SN.items.icon(x,['cat','heart','dog','book','parrot','note','gull','apple','hen'][i%9],w/2,h/2,Math.min(W,H)*.86)}
      else waits(a,a,W,H,i>>1);x.restore();path(x,`M${w*.2} ${h-3}L${w*.5} 3`,null,'rgba(255,255,255,.16)',3);x.restore()})}
/* before the photographs: a postcard of a mountain with two peaks, and the nail for a second one */
const postcard=x=>{x.save();x.translate(92,176);x.rotate(-.06);x.save();x.translate(1,2);rr(x,-17,-12,34,24,.8,'rgba(58,18,56,.22)');x.restore();rr(x,-17,-12,34,24,.8,'#FFFAEC','#B9A48C',.6);x.save();x.beginPath();x.rect(-15,-10,30,20);x.clip();x.fillStyle=lin(x,0,-10,0,10,[0,'#A9CBE2'],[1,'#F0E6CE']);x.fillRect(-15,-10,30,20);path(x,'M-14 6L-5 -7L0 -1L5 -5.6L14 6z','#DDE6F2','#8FA0C4',.5);path(x,'M-5 -7L-1.6 6H-14zM5 -5.6L7 6H1z','rgba(143,160,200,.45)');x.fillStyle='#8FAE72';x.fillRect(-15,5,30,6);x.restore();dot(x,0,-12,1.6,'#D9455A');x.restore();dot(x,128,170,1.1,'#6E5A66')};
/* tomorrow's date */
function calendar(x,d){const X=292,Y=190;x.save();x.translate(1.2,2.4);rr(x,X-13,Y-14,26,32,1,'rgba(58,18,56,.22)');x.restore();rr(x,X-13,Y-15,26,32,1,'#FFFCF2','#A98A7A',.8);x.fillStyle='#D9576C';x.fillRect(X-12.6,Y-14.6,25.2,8);for(const q of[-6,6])K.metal(x,X+q-1,Y-17.6,2,5,{col:'#C9CDD6',r:.8,lw:.4});const n=Math.min(40,(d.done||0)+1);x.fillStyle=n===40?'#D9576C':INK;x.font='900 14px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(d.done>=40?'\u2665':n,X,Y+3.4);path(x,`M${X-9} ${Y+13}h18`,null,'rgba(90,80,130,.35)',.8);path(x,`M${X+6} ${Y+17}l7 -6v6z`,'#E3D6C4','#A98A7A',.5)}
const ledge=x=>{const[X]=WIN;x.save();x.translate(0,5);soft(x,`M${X-72} 184H${X+72}`,'#3a1238',7,.24);x.restore();for(const s of[-1,1])path(x,`M${X+s*56} 185v7q0 5 ${-s*7} 7`,null,'#7E5138',2.6);shape(x,rd(X-76,177,152,8,1.6),X-76,177,152,8,{col:'#BE8656',lw:1,line:'#5E3826',tex:g=>K.fibres(g,X-72,177,144,8,R0('ledge'),'h',.18)})};
function bulbLamp(x){x.translate(76,0);path(x,'M200 69V84',null,'#5B4650',1.4);K.metal(x,196.6,82,6.8,6,{col:'#8C8890',r:1,lw:.6});el(x,200,94,5.6,6.6,rad(x,198.6,92.6,8,[0,'#FFFFF4'],[.55,'#FFEFB8'],[1,'#E9B96A']),'#B98A4A',.8);path(x,'M198 95l1.4 -3 1.2 3 1.4 -3',null,'#E08A3A',.7)}
/* winter in the room: a branch on the beam, mandarins, a paper flake */
function newYear(x){const B=fir();if(!B)return;const g=[[56,66],[128,66],[200,66],[272,66],[344,66]],R=R0('ny');for(let i=0;i<4;i++)B.swag(x,{a:g[i],b:g[i+1],sag:6,th:4.4},R);for(const q of[128,272])B.bow(x,q,66,1.5);
  /* and a very small tree, to which nobody has yet been introduced */
  at(x,375,FL+20,1,q=>{contact(q,0,0,14,3,.45);shape(q,'M-8 -12H8L6 0H-6z',-8,-12,16,12,{col:'#C9705E',lw:.9});B.fir(q,0,-8,17,52,{gap:.8,step:2.8,nl:3.2,trunk:0});for(const[a,b,c]of[[-9,-20,'#D9455A'],[6,-18,GOLD],[-3,-30,'#6FA8C4'],[8,-31,'#D9455A'],[-6,-40,GOLD],[2,-46,'#C98BB4']]){el(q,a,b,2.4,2.4,rad(q,a-.8,b-.8,3.6,[0,lt(c,.6)],[1,dk(c,.12)]),dk(c,.5),.5)}path(q,starD(0,-62,5),rad(q,-1,-63,7,[0,'#FFF3C0'],[1,GOLD]),'#8A5A2A',.6)})}

/* ================= light: one small map over the finished picture ================= */
function light(x,d,o,L){const top=-UP,bot=Math.max(620,H_-UP),c=cv(200,(bot-top)/2),g=c.getContext('2d'),H=d.home||{},n=L.lamp,on=Math.max(.3,n),amb=mix(mix(L.amb,'#E9DCE0',.2),'#FFF6EA',(1-n)*.42);g.scale(.5,.5);g.translate(0,-top);g.fillStyle=mix(amb,'#8A7298',n*.25);g.fillRect(0,top,400,bot-top);
  g.globalCompositeOperation='screen';const pool=(X,Y,r,col,a)=>{g.globalAlpha=a;g.fillStyle=rad(g,X,Y,r,[0,col],[.42,al(col,.55)],[.72,al(col,.18)],[1,al(col,0)]);g.fillRect(X-r,Y-r,2*r,2*r);g.globalAlpha=1};
  pool(WIN[0],WIN[1],190,L.win,L.winA*.85);pool(WIN[0]+L.slant*70,FL+90,190,L.win,L.winA*.8);
  g.globalCompositeOperation='source-over';if(H.lamp){pool(149,150,250,'#F6B47C',on*.72);pool(149,150,120,'#FFD79C',on*.9);pool(180,FL+84,230,'#FFC384',on*.88)}else{pool(272,96,230,'#EDB98A',on*.62);pool(200,FL+80,170,'#F3BE8C',on*.5)}
  if(H.garland){pool(120,60,130,'#FFC98E',on*.34);pool(280,60,130,'#FFC98E',on*.34)}
  g.globalCompositeOperation='multiply';for(const[X,Y]of[[0,top],[400,top],[0,bot],[400,bot]]){g.fillStyle=rad(g,X,Y,230,[0,`rgba(110,80,130,${.24+.08*n})`],[1,'rgba(100,70,130,0)']);g.fillRect(0,top,400,bot-top)}
  x.save();x.globalCompositeOperation='multiply';x.imageSmoothingEnabled=true;x.drawImage(c,0,top,400,bot-top);c.width=0;x.restore()}
function sunbeam(x,L){if(L.sun<.05)return;const[X,Y,r]=WIN,sl=L.slant*.9,Y0=FL+14,Y1=FL+80,cx=y=>X+sl*(y-Y),my=(Y0+Y1)/2,W=r*1.3,h=(Y1-Y0)/2;x.save();x.globalCompositeOperation='screen';
  const c=cv(200,100),g=c.getContext('2d');g.translate(100,50);g.scale(100/(W+6),50/(h+5));for(let i=0;i<8;i++){g.globalAlpha=.17;el(g,0,0,W+5-i*1.3,h+4-i*1,L.win)}g.globalCompositeOperation='destination-out';for(const w of[5,3.4,1.8]){g.globalAlpha=.34;g.fillStyle='#000';g.fillRect(-w/2,-h-6,w,2*h+12);g.fillRect(-W-6,-w*.36-h*.12,2*W+12,w*.72)}
  x.globalAlpha=L.sun*.5;x.imageSmoothingEnabled=true;x.setTransform(x.getTransform().multiply(new DOMMatrix([1,0,sl,1,cx(my),my])));x.drawImage(c,-W-6,-h-5,2*W+12,2*h+10);c.width=0;x.restore();
  x.save();x.globalCompositeOperation='screen';for(const e of[1,.8,.6]){x.globalAlpha=L.sun*.1;x.fillStyle=lin(x,0,Y,0,Y1,[0,al(L.win,.75)],[1,al(L.win,0)]);x.beginPath();x.moveTo(X-r*e,Y);x.lineTo(X+r*e,Y);x.lineTo(cx(Y1)+W*e,Y1);x.lineTo(cx(Y1)-W*e,Y1);x.closePath();x.fill()}x.restore()}

/* ================= the picture ================= */
const LG=(()=>{const l=[];const seg=(a,b,s,n)=>{for(let i=0;i<n;i++){const t=(i+.5)/n,u=1-t,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2+s*2;l.push([u*u*a[0]+2*u*t*mx+t*t*b[0],u*u*a[1]+2*u*t*my+t*t*b[1]])}};seg([16,122],[58,70],7,5);seg([58,70],[128,70],12,6);seg([128,70],[200,70],10,6);seg([200,70],[272,70],10,6);seg([272,70],[342,70],12,6);seg([342,70],[384,122],7,5);return l})(),LC=['#FFC25A','#FF8E52','#FFE08A','#74CDB8','#FF7F92'];
function lights(x){path(x,'M16 122Q37 110 58 70Q93 94 128 70Q164 90 200 70Q236 90 272 70Q307 94 342 70Q363 110 384 122',null,'#4E5A4A',1);LG.forEach(([X,Y],i)=>{const c=LC[i%5];rr(x,X-1.2,Y-1.6,2.4,2.6,.5,'#4E5A4A');el(x,X,Y+3.4,2.2,3,rad(x,X-.7,Y+2.4,4,[0,'#FFF8E2'],[.5,c],[1,dk(c,.25)]),dk(c,.5),.5)})}
const LX={lamp:149,mug:180,holder:200.6,jam:219,geran:247};
let strip=null;
function room(x,save,o){measure(o);const d=save||SN.save.d,H=d.home||{},n=d.done||0,L=SN.light.at(todOf(o)),sn=season(d,o),F=front(),end=n>=40;
  x.save();x.translate(0,UP);shell(x,d);K.windowFrame(x,WIN[0]-WIN[2],WIN[1]-WIN[2],WIN[2]*2,WIN[2]*2,{kind:'round',col:'#B98255',bars:'cross',rnd:R0('wf')});{const r=WIN[2]+3,q=4,c=cv(2*r*q,2*r*q),g=c.getContext('2d');g.scale(q,q);g.translate(r-WIN[0],r-WIN[1]);windowView(g,L,sn,d);x.save();x.globalCompositeOperation='destination-over';x.drawImage(c,WIN[0]-r,WIN[1]-r,2*r,2*r);x.restore();c.width=0}
  if(H.curtains)curtains(x);door(x,d);if(n>=36)notch(x);calendar(x,d);
  if(H.wall)wall(x,d);else postcard(x);
  if(H.cuckoo){at(x,292,122,1,T.cuckoo)}
  ledge(x);tie(x);if(sn==='winter')newYear(x);if(H.garland)lights(x);if(!H.lamp){x.save();bulbLamp(x);x.restore()}
  if(H.lamp)at(x,LX.lamp,178,1,T.lamp);if(H.geran)at(x,LX.geran,178,1,T.geran);if(H.mug)at(x,LX.mug,178.6,1,T.mug);if(n>=29)at(x,LX.holder,178.4,1,T.holder);if(n>=36)at(x,LX.jam,178.6,1,T.jam);
  if(H.books)books(x);else if(!end||H.radio)boxes(x,d);if(n>=16)at(x,349,160.4,.92,T.rocket);
  if(H.sewing)sewing(x);else crateTable(x);
  if(H.radio)at(x,H.books?178:180,H.books?211.6:247,.94,T.radio);
  bed(x,d,H);
  if(end){/* her dresses have a hook of their own */path(x,'M284 226v5M302 226v5',null,'#6E4433',2.2);for(const[X,c,c2]of[[284,'#FFCE4E','#FFFFFF'],[302,'#7FB0C4','#FFF6E6']]){shape(x,`M${X-6} 233Q${X} 229 ${X+6} 233L${X+4} 246L${X+11} 280Q${X} 285 ${X-11} 280L${X-4} 246z`,X-11,230,22,54,{col:c,lw:.9,line:dk(c,.5)});folds(x,[[X-2,248,X-5,281,2.4],[X+3,248,X+6,281,2.4]],c,.5);path(x,`M${X-4} 246h8`,null,c2,1.6)}}
  else suitcase(x,296,FL+17);
  if(H.rug)rug(x,206,stage(F)-34,232,50);sunbeam(x,L);
  if(H.catbed)at(x,58,F-6,1.16,T.catbed);if(H.rocker)rocker(x,344,F-4);
  if(end)caseOpen(x,H.rocker?116:300,H.rocker?F-46:F-20);
  /* slippers, side by side, under the edge of the bed */
  for(const q of[112,126]){contact(x,q+1,FL+24,7,2,.35);shape(x,`M${q-5} ${FL+23}q-1 -6 5 -6.4q7 .4 7 5q0 2 -2 2h-8z`,q-6,FL+16,13,8,{col:'#C98BA0',lw:.8});el(x,q-2.6,FL+20.6,2.6,1.4,'#F6E3DC')}
  light(x,d,o,L);glows(x,H,L,n);x.restore();
  /* screens.js paints its own floor under unit 620; ours is kept and laid over it in live() */
  if(strip)strip.width=0;strip=null;if(H_>620.5&&!(o&&o.h)&&x.canvas){const M=x.getTransform(),y0=Math.floor(619*M.d),h=x.canvas.height-y0;if(h>0&&M.a>0){strip=cv(x.canvas.width,h);strip.getContext('2d').drawImage(x.canvas,0,-y0);strip.y=y0/M.d;strip.k=M.a}}}
/* what shines is added after the shade */
function glows(x,H,L,n){const on=Math.max(.3,L.lamp);x.save();x.globalCompositeOperation='screen';const g=(X,Y,r,c,a)=>{x.globalAlpha=a;x.fillStyle=rad(x,X,Y,r,[0,c],[.35,al(c,.36)],[.7,al(c,.09)],[1,al(c,0)]);x.fillRect(X-r,Y-r,2*r,2*r)};
  if(H.lamp){g(LX.lamp,144,96,'#FF9A45',.62*on);g(LX.lamp,146,26,'#FFF0C8',.85*on)}else{g(276,94,80,'#FF9A45',.5*on);g(276,94,16,'#FFF6DC',.95*on)}if(H.radio)g(H.books?186:190,H.books?193:228,13,'#FFD27A',.7);x.restore()}

/* ================= what moves ================= */
const doll={k:1.72,dir:1,anim:'idle',ph:0,p:0,face:'smile',look:null,hold:null,tool:null,outfit:{kerchief:'dots'},shadow:true,clock:0},cat={k:1.75,dir:1,anim:'sleep',ph:0,p:0,shadow:true,clock:0,face:'sleep'};
/* The cat sleeps where the cat likes. It has liked the suitcase more and more */
function catAt(d,F){const n=d.done||0,H=d.home||{};if(n>=40)return'case';if(n<7)return null;const l=['bed','suitcase'];if(H.catbed)l.push('catbed','beside');if(H.rocker)l.push('rocker');if(H.books||n<20)l.push('low');if(n>=33)return'suitcase';return l[(n*7+3)%l.length]}
const actors=[];
/* a puppet takes the light of the room: multiplied like everything else, then cut out by its own outline again */
function sheet(i,W,H){const c=actors[i]||(actors[i]=cv(1,1));if(c.width!==W||c.height!==H){c.width=W;c.height=H}return c}
function lit(x,i,X,Y,w,h,ax,ay,L,f){const M=x.getTransform(),q=M.a,W=Math.ceil(w*q),Hh=Math.ceil(h*q),c=sheet(i*2,W,Hh),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,Hh);g.setTransform(q,0,0,q,ax*q,ay*q);f(g);
  if(L.lamp>.04){const m=sheet(i*2+1,W,Hh),k=m.getContext('2d');k.globalCompositeOperation='copy';k.drawImage(c,0,0);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='multiply';g.fillStyle=mix('#FFFFFF','#E3B7A0',L.lamp);g.fillRect(0,0,W,Hh);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0)}
  x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(c,Math.round(M.e+(X-ax)*q),Math.round(M.f+(Y-ay)*q));x.restore()}
const s1=(n,w,h,ax,ay,f,q)=>SN.spr('home/'+n,w,h,ax,ay,f,q);
const steamS=()=>s1('steam',10,18,5,16,g=>path(g,'M0 0q-3.4 -3.6 0 -7.4t0 -7.4',null,'rgba(255,253,246,.85)',1.7));
const steam=(x,X,Y,t,n=2,k=1)=>{for(let i=0;i<n;i++){const u=fr(t*.3+i/n);O.sx=(i%2?-1:1)*k;O.sy=k*(.7+u*.5);O.a=sin(u*3.14)*.75;O.rot=0;SN.put(x,steamS(),X+(i-(n-1)/2)*3*k,Y-u*7*k,O)}};
const pend=()=>s1('pend',10,34,5,1,g=>{path(g,'M0 0V24',null,'#7E5A3A',1.1);el(g,0,27,4,4,rad(g,-1.2,25.8,5,[0,'#FFF3CC'],[.5,GOLD],[1,'#9A6A2C']),'#7E5A2A',.7)}),cone=()=>s1('cone',8,34,4,1,g=>{path(g,'M0 0V20',null,'#8E8A94',.7);shape(g,'M-2.6 20Q0 18 2.6 20Q3 26 0 31Q-3 26 -2.6 20z',-3,19,6,12,{col:'#8A5A38',lw:.6})}),handS=()=>s1('hand',4,10,2,8,g=>path(g,'M0 0V-6.8',null,INK,1.2)),birdS=()=>s1('bird',12,10,3,5,g=>{el(g,2,0,3.4,2.6,'#E9B44C','#7E5A2A',.6);el(g,5,-1.6,2,1.9,'#E9B44C','#7E5A2A',.6);path(g,'M6.8 -1.8l2.4 .5 -2.2 .9z','#D9455A');dot(g,5.4,-2,.5,INK)});
/* hands, pendulum, weights; the bird looks out at the full hour, and now and then because it feels like it */
function clockLive(x,X,Y,k,t){const now=new Date(),h=now.getHours()+now.getMinutes()/60;O.sx=O.sy=k;O.a=1;O.rot=sin(t*3)*.16;SN.put(x,pend(),X,Y+12.6*k,O);O.rot=0;SN.put(x,cone(),X-7*k,Y+(10+sin(t*.05)*3)*k,O);SN.put(x,cone(),X+7*k,Y+(13-sin(t*.05)*3)*k,O);O.sy=k*.68;O.rot=h/12*TAU;SN.put(x,handS(),X,Y+1.4*k,O);O.sy=k;O.rot=(h%1)*TAU;SN.put(x,handS(),X,Y+1.4*k,O);const u=t%47;if(u<3.2){O.rot=0;O.sx=O.sy=k*(.6+.4*Math.min(1,u*4));O.a=1;SN.put(x,birdS(),X+(Math.min(1,u*5)*2+sin(u*9)*1)*k,Y-13*k,O)}O.rot=0;O.a=1;O.sx=O.sy=1}
const bead=(x,l,a,t,r)=>{for(let i=0;i<l.length;i++){x.globalAlpha=a*(.62+.38*sin(t*1.7+i*2.1));SN.put(x,K.glow(r,LC[i%5]),l[i][0],l[i][1]+3)}x.globalAlpha=1};
function live(x,save,t,h){measure();x.save();if(strip)x.drawImage(strip,0,strip.y,strip.width/strip.k,strip.height/strip.k);x.translate(0,UP);const d=save||SN.save.d,H=d.home||{},n=d.done||0,L=SN.light.at(todOf()),sn=season(d),F=front(),end=n>=40;
  /* outside */
  if(VIEW[sn].snow||VIEW[sn].rain||sn==='autumn'||sn==='spring'){const[X,Y,r]=WIN,s=VIEW[sn].snow?s1('fl',5,5,2.5,2.5,g=>{g.fillStyle=rad(g,0,0,2.3,[0,'#fff'],[.5,'rgba(255,255,255,.8)'],[1,'rgba(255,255,255,0)']);g.fillRect(-3,-3,6,6)}):VIEW[sn].rain?s1('dr',3,9,1.5,4,g=>path(g,'M.6 -3L-.6 3',null,'rgba(230,240,255,.75)',.8)):s1('lf'+sn,6,5,3,2.5,g=>K.leaf(g,-2.4,0,5,3,{col:sn==='autumn'?'#D9803A':'#F6C3D0',lw:.3})),v=VIEW[sn].rain?1.1:VIEW[sn].snow?.12:.07,c=VIEW[sn].snow?14:VIEW[sn].rain?12:4;for(let i=0;i<c;i++){const a=-r+2+fr(i*.618+sin(t*.3+i)*.04)*2*(r-2),b=-r+fr(t*v*(1+i%3*.2)+i*.37)*2*r;if(a*a+b*b>(r-3)*(r-3)||Math.abs(a)<2||Math.abs(b)<2)continue;O.sx=O.sy=.6+i%3*.25;O.a=1;O.rot=VIEW[sn].snow||VIEW[sn].rain?0:t*.6+i;SN.put(x,s,X+a,Y+b,O)}O.rot=0}
  if(H.cuckoo)clockLive(x,292,122,1,t);
  if(H.mug)steam(x,LX.mug,162,t,2,.9);
  if(n>=29&&!H.mug)steam(x,LX.holder,158,t,1,.7);
  if(H.radio){for(let i=0;i<2;i++){const u=fr(t*.16+i*.5);O.a=sin(u*3.14)*.8;O.sx=O.sy=.62;O.rot=sin(t+i)*.2;SN.put(x,s1('note',14,16,6,13,g=>{el(g,-2,0,3,2.2,'#7B4FA8','#3E2458',.7);path(g,'M.8 -.4V-10.4Q5 -9.6 5 -5.6',null,'#3E2458',1.5)}),(H.books?192:196)+u*12+sin(t*1.4+i*3)*3,(H.books?182:216)-u*16,O)}O.rot=0;O.a=1}
  /* the cat */
  const w=catAt(d,F);if(w){const C={bed:[104,FL-42,1.45,1],suitcase:[297,FL-17,1.3,-1],catbed:[58,F-13,1.55,1],beside:[112,F-6,1.55,1],rocker:[343,F-38,1.35,-1],low:[178,H.books?0:FL-64,1.3,1],case:[H.rocker?110:294,(H.rocker?F-46:F-20)-10,1.5,1]}[w];let y=C[1];if(w==='low'&&H.books)y=H.radio?FL-42:212,C[0]=H.radio?104:178;
    cat.k=C[2];cat.dir=C[3];cat.clock=t;const up=t%23;cat.anim=up>20.6&&w!=='case'?'idle':'sleep';cat.face=up>20.6?'flat':'sleep';if(w==='case'){cat.anim=up>12?'sit':'sleep'}cat.shadow=w==='beside';if(w==='beside'){cat.anim='sleep'}
    lit(x,0,C[0],y,96,84,48,74,L,g=>{SN.animals.draw(g,'baron',0,0,cat)});
    if(w==='case'){const X=H.rocker?116:300,B=H.rocker?F-46:F-20;for(let i=0;i<4;i++){const q=t*.8+i*1.7,hop=Math.max(0,sin(q))*(i===2?5:1.6);kit.clock=t+i*3;kit.anim=i===2&&sin(q)>0?'jump':(t+i*5)%14<9?'sleep':'sit';kit.dir=i%2?-1:1;SN.animals.draw(x,'kitten'+(i+1),X+[14,24,-22,3][i],B-[9,13,12,6][i]-hop,kit)}SN.put(x,s1('casefront',76,22,38,18,g=>caseFront(g,0,0)),X,B)}}
  /* and she herself: she stands, she looks out, she almost drinks her tea */
  const u=t%19,X=H.rug?212:222,Y=stage(F);doll.clock=t;doll.k=1.72;doll.outfit.kerchief=d.kerchief||'dots';doll.t=t;doll.anim=u<9?'idle':u<15&&H.mug?'tea':u>16.4&&u<18?'wave':'idle';doll.p=doll.anim==='tea'?(u-9)/6:0;doll.face=doll.anim==='wave'?'joy':L.lamp>.8&&!end?'tired':'smile';if(end)doll.face=u<16.4?'smile':'joy';doll.dir=w==='rocker'||w==='suitcase'?1:-1;if(!H.catbed&&!H.rocker&&!w)doll.dir=1;
  lit(x,1,X,Y,150,176,75,152,L,g=>SN.cast.draw(g,'dasha',0,0,doll));
  /* small lights and a breath of dust in the sun */
  x.save();x.globalCompositeOperation='screen';if(H.garland)bead(x,LG,.42+.58*L.lamp,t,12);if(H.lamp){x.globalAlpha=(.1+.05*sin(t*6.7)*sin(t*2.9))*Math.max(.3,L.lamp);SN.put(x,K.glow(70,'#FFB25E'),LX.lamp,146)}
  if(L.sun>.1)for(let i=0;i<12;i++){const u=fr(i*.381+t*.012*(1+i%3*.4)),b=WIN[1]+10+u*240,a=WIN[0]+(fr(i*.618)*2-1)*WIN[2]*.9+L.slant*.9*(b-WIN[1])+sin(t*.5+i*2)*4;x.globalAlpha=L.sun*(.4+.35*sin(t*1.2+i*1.7))*sin(u*3.14);SN.put(x,K.glow(3,'#FFF6D8'),a,b)}x.restore();x.restore()}
const kit={k:1.15,dir:1,anim:'sleep',ph:0,p:0,shadow:false,clock:0};

/* ================= the travelling things ================= */
const Z={lamp:.46,geran:.5,mug:.62,catbed:.52,radio:.5,cuckoo:.55};
const BOX={lamp:[40,52,20,48],geran:[34,46,17,43],mug:[24,22,10,18],catbed:[66,28,33,21],radio:[44,48,20,44],cuckoo:[46,46,23,28]};
const small=n=>SN.spr('home/t/'+n,...BOX[n].map(v=>v*Z[n]),x=>{x.scale(Z[n],Z[n]);T[n](x)});
/* a string of lamps w wide with its left end at X,Y */
const strings=new Map();
function string(w){let l=strings.get(w);if(!l){l=[];const m=Math.max(2,Math.round(w/46)),u=w/m,n=Math.max(3,Math.round(u/9));for(let j=0;j<m;j++)for(let i=0;i<n;i++){const t=(i+.5)/n;l.push([j*u+u*t,16*t*(1-t)])}l.m=m;l.u=u;strings.set(w,l)}return l}
const cord=w=>SN.spr('home/t/cord'+w,w+6,16,3,3,x=>{const l=string(w);let d='M0 0';for(let j=0;j<l.m;j++)d+=`q${l.u/2} 8 ${l.u} 0`;x.save();x.translate(.5,1.4);path(x,d,null,'rgba(58,18,56,.22)',1);x.restore();path(x,d,null,'#4E5A4A',.6);l.forEach(([a,b],i)=>{const c=LC[i%5];el(x,a,b+1.9,1.15,1.6,rad(x,a-.4,b+1.3,2.4,[0,'#FFF8E2'],[.5,c],[1,dk(c,.3)]),al(dk(c,.55),.8),.35)})});
/* a slot keeps inside its room: a thing too tall for its ceiling is a little smaller, one that lies on a beam moves up */
const fits=new WeakMap();
function fit(P,n){let m=fits.get(P);if(!m)fits.set(P,m={});if(m[n])return m[n];const[X,Y]=P.slots[n],h=(n==='cuckoo'?26:BOX[n][3]-(n==='radio'?15:2))*Z[n];let y=Y;const over=q=>X>=q.x&&X<=q.x+q.w;let r=P.rooms.find(q=>over(q)&&Y>q.y&&Y<=q.y+q.h);
  if(!r){r=P.rooms.filter(q=>over(q)&&!q.out&&q.y+q.h<Y&&Y-q.y-q.h<8)[0];if(r)y=r.y+r.h-2}return m[n]=[X,y,r&&!r.out?clamp((y-r.y-1.5)/h,.7,1):1]}
const inMansion=P=>P&&(P.id==='mansion'||P.base==='mansion');
/* in the house of the family her room is in the picture: what she has bought stands in it, very small */
const attic=H=>SN.spr('home/attic'+Object.keys(H).sort().join(),130,46,0,0,x=>{x.translate(-135,-8);
  if(H.curtains)for(const s of[0,1]){x.save();if(s){x.translate(224,0);x.scale(-1,1)}else x.translate(224,0);path(x,'M-11.6 12.4H-4Q-5 20 -10 24.4Q-9 30 -9.6 35H-13Q-12.6 22 -11.6 12.4z','#F2C868','#9A6430',.4);for(const[a,b]of[[-9,15],[-7,19],[-10.6,21],[-11,28],[-10.6,32]])dot(x,a,b,.55,'#FFF9EA');x.restore()}
  if(H.wall)for(const[a,b,w,h,c]of[[150,17,6,4.6,'#C98F56'],[158,15,7,5,'#8E5A5E'],[151,24,7,5,'#7FA6A2'],[160,22.6,6,5,'#D9A441'],[168,18,5,6.6,'#A9764E']]){rr(x,a,b,w,h,.3,c,dk(c,.4),.35);rr(x,a+.9,b+.9,w-1.8,h-1.8,0,'#FFF6E6');rr(x,a+.9,b+h*.55,w-1.8,h*.45-.9,0,['#8FC08A','#E9A9B0','#8FB0D9'][(a+w|0)%3])}
  if(H.garland){path(x,'M166 9.6Q182 15 199 9.4T234 9.6',null,'#4E5A4A',.4);for(let i=0;i<9;i++)dot(x,170+i*7.4,11.6+Math.abs(sin(i*1.3))*.8,.85,LC[i%5])}
  if(H.cuckoo)at(x,184,21,.26,T.cuckoo);if(H.geran)at(x,205.4,40,.2,T.geran);if(H.mug)at(x,194.6,40,.26,T.mug);if(H.rug){path(x,'M184 48.6h32l3 3.8h-38z','#F0DDBE','#8E5A5E',.35);for(let i=0;i<7;i++)path(x,`M${185+i*4.6} 48.8l-.6 3.4`,null,['#C9576C','#4F9A98','#E9B44C'][i%3],1.3)}
  if(H.radio)at(x,214,49.6,.24,T.radio);if(H.books){box(x,181.6,31,8.6,17.6,{col:'#A66E48',r:.4,lw:.4});for(const y of[33,38.6,44])K.books(x,182.6,y-.6,6.6,4.4,{rnd:SN.rng(y)})}if(H.catbed)at(x,152,51.4,.22,T.catbed)});
function travel(x,S,clock){const H=S.home,P=S.P;if(!H||!P)return;let any=0;for(const k in H)if(H[k]){any=1;break}if(!any)return;
  if(inMansion(P)&&!SN.home.noAttic)SN.put(x,attic(H),135,8);
  const s=P.slots;if(!s)return;
  if(H.garland&&s.garland)SN.put(x,cord(s.garland[2]||120),s.garland[0],s.garland[1]);
  for(const n of['cuckoo','geran','lamp','radio','mug','catbed'])if(H[n]&&s[n]){O.sx=O.sy=1;O.a=1;O.rot=n==='geran'?sin(clock*.9)*.015:0;const p=fit(P,n);O.sx=O.sy=p[2];SN.put(x,small(n),p[0],p[1],O)}O.rot=0;
  if(H.cuckoo&&s.cuckoo){const[X,Y]=s.cuckoo,k=Z.cuckoo;O.sx=O.sy=k;O.rot=sin(clock*3)*.16;SN.put(x,pend(),X,Y+12.6*k,O);const h=S.clockHour!=null?S.clockHour:S.m&&S.m.midnight?24-S.m.midnight.min/60:8+S.tod*16;O.sy=k*.68;O.rot=h/12*TAU;SN.put(x,handS(),X,Y+1.4*k,O);O.sy=k;O.rot=(h%1)*TAU;SN.put(x,handS(),X,Y+1.4*k,O);
    /* it calls when something is about to begin (the sim says so through a bark or an event; see below) */
    const u=clock-called;if(u>=0&&u<2.4){O.rot=0;O.sx=O.sy=k*1.2;SN.put(x,birdS(),X+(Math.min(1,u*5)*2+sin(u*9))*k,Y-13*k,O)}O.rot=0;O.sx=O.sy=1}
  if(H.mug&&s.mug)steam(x,s.mug[0],s.mug[1]-9.6,clock,2,.55);
  if(H.radio&&s.radio&&!SN.render.low)for(let i=0;i<2;i++){const u=fr(clock*.17+i*.5);O.sx=O.sy=.42;O.a=sin(u*3.14)*.8;O.rot=sin(clock+i)*.2;SN.put(x,s1('note',14,16,6,13,g=>{el(g,-2,0,3,2.2,'#7B4FA8','#3E2458',.7);path(g,'M.8 -.4V-10.4Q5 -9.6 5 -5.6',null,'#3E2458',1.5)}),s.radio[0]+4+u*6+sin(clock*1.4+i*3)*2,s.radio[1]-13-u*9,O)}O.a=1;O.rot=0;O.sx=O.sy=1}
let called=-9;
/* they shine after the light of the place has been laid over everything */
function shine(x,S,P,clock){const H=S.home,s=P.slots;if(!H||!s)return;const L=SN.light.at(S.tod),out=1-(S.dark||0)*.96,a=Math.max(.24,L.lamp)*out*(S.phase==='over'?.4:1);if(a<.03)return;x.globalCompositeOperation='screen';
  if(H.lamp&&s.lamp){const f=1+.03*sin(clock*7.3);x.globalAlpha=Math.min(1,.62*a*f);SN.put(x,K.glow(42,'#FF9A45'),s.lamp[0],s.lamp[1]-15);x.globalAlpha=Math.min(1,.8*a);SN.put(x,K.glow(12,'#FFF0C8'),s.lamp[0],s.lamp[1]-15.6)}
  if(H.radio&&s.radio){x.globalAlpha=.7*out*(.6+.4*L.lamp);SN.put(x,K.glow(6,'#FFD27A'),s.radio[0]+5,s.radio[1]-9.3)}
  if(H.garland&&s.garland){const l=string(s.garland[2]||120);for(let i=0;i<l.length;i++){x.globalAlpha=out*(.4+.6*L.lamp)*(.6+.4*sin(clock*1.7+i*2.1));SN.put(x,K.glow(6.4,LC[i%5]),s.garland[0]+l[i][0],s.garland[1]+l[i][1]+1.9)}}
  x.globalAlpha=1;x.globalCompositeOperation='source-over'}
if(SN.light&&SN.light.glow){const g=SN.light.glow;SN.light.glow=(x,S,P,clock=0)=>{g(x,S,P,clock);last=clock;shine(x,S,P,clock)}}
let last=0;for(const e of['dark','rain','inspect','onair','whistle','swell'])SN.on(e,()=>{called=last});

SN.home={room,live,travel,shine,things:T,seasonOf:season,front,
  spot:{map:[277,172,30,36],album:[153,262,18,20],shop:[222,250,52,60],bed:[10,232,150,90],case:[270,284,52,46],window:[152,76,96,96]}};
})(globalThis.SN=globalThis.SN||{});
