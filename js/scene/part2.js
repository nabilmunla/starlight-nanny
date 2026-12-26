/* Staging s15-s27, m4-m6, photographs 7-12, the credits and the dedication. What a panel is made of: see player.js.
   Every scene has its own colour: lamp amber on night blue (s15-s18), apple and ochre (s19-s22), one spotlight (s23),
   first snow (s24), blue snow and one yellow window (s25), candle and fir (s26), winter sun (s27).

   Pictures that answer other pictures, on purpose:
     s26.1 / s04.1  the same sofa and the same television, but this time everybody laughs
     s26.5 / s02.2  the same cot and the same doorway, with the two women changed over
     s27.9          everybody is an elbow at the edge, and Dasha is in the middle
   Sets that others may borrow are added to SN.scene.sets. The end of the file replaces nothing of the player:
   it only lets the credits follow s27. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape,folds}=K,{dk,lt,mix,alpha:al,clamp,lerp}=SN,INK=SN.INK,TAU=Math.PI*2,{sin,cos,min,max,abs,PI}=Math;
const L=SN.scene.lib,{win,at,sky,moon,cloud,room,pane,beam,spr,steam,puff,spark,heart,item,thing,suitcase,telly}=L,S=SN.scene.sets,Z=SN.scenes,io=SN.ease.io,out=SN.ease.out;
const W=400,H=460,M=14,N=(a,b,t)=>clamp((t-a)/(b-a),0,1);         // N: 0..1 while t goes from a to b
const fill=(x,c,X=-M,Y=-M,w=W+2*M,h=H+2*M)=>{x.fillStyle=c;x.fillRect(X,Y,w,h)};
const star=(X,Y,r,q=.45,n=5)=>SN.items.brush.star(X,Y,r,q,n);
const big=(k,w,h,ax,ay,f,q=2.4)=>SN.spr('scene/'+k,w,h,ax,ay,f,q);          // a sprite of a size where twice as sharp is not needed
const who=(x,n,X,Y,k,o={})=>(SN.animals.is(n)?SN.animals:SN.cast).draw(x,n,X,Y,{t:2+(SN.hash(n)%7)*.3,k,shadow:false,id:'pic'+n+(o.n||''),...o});
const hand=()=>'600 1px Caveat,"Segoe Print","Comic Sans MS",cursive';
/* handwriting inside a picture */
const pen=(x,s,X,Y,size,c='#3F2A58',r=0,al0='center',mw=0)=>{x.save();x.translate(X,Y);x.rotate(r);x.font=hand().replace('1px',size+'px');x.textAlign=al0;x.fillStyle=c;if(mw)x.fillText(s,0,0,mw);else x.fillText(s,0,0);x.restore()};
const ru=()=>SN.lang!=='en';
const ribbon=S.ribbon,fist=S.fist;
const smoke=()=>spr('smoke2',40,40,20,20,g=>{g.fillStyle=rad(g,0,0,20,[0,'rgba(238,236,250,.75)'],[.5,'rgba(230,228,246,.35)'],[1,'rgba(230,228,246,0)']);g.fillRect(-20,-20,40,40)},2);
/* the mug with the chip in its lip, as a thing to hold; `tool` finds it by name like any other */
SN.cast.brush.TOOL.chip=[20,18,9,10,x=>{x.scale(1.3,1.3);const c='#2FA9AE';path(x,'M3.6 -3.4C7.6 -3.8 7.4 2.2 3.4 1.8',null,INK,2.9);path(x,'M3.6 -3.4C7.6 -3.8 7.4 2.2 3.4 1.8',null,c,1.3);
  shape(x,'M-4 -5.2H-3.1L-2.4 -4.1L-1.7 -5.2H4C4.2 -1 4 2 3.2 3.6H-3.2C-4 2 -4.2 -1 -4 -5.2z',-4.2,-5.2,8.4,8.8,{col:c,ink:1,lw:1,side:1});path(x,SN.items.brush.heart(.1,-.2,1.6),'#FFF6EE');path(x,'M-3.9 -5.2H-3.2M-1.6 -5.2H3.7',null,'#8E4A1E',.8)}];
/* Dasha standing quietly: her clock kept away from the seconds in which she fixes her kerchief */
const still0=n=>{const f=(SN.hash(n)%1000)/300;return T=>13-f+2.3+2.1*sin((T.calm?0:T.t)*.45)},easy=still0('dasha');

/* ================= the night train ================= */
/* what goes by outside. r = [x,y,w,h] of the glass; three depths, and now and then a lamp */
const nightPass=(x,T,r,o={})=>{const[a,b,w,h]=r,t=(T.calm?2:T.t)+(o.off||0),v=o.v||1;x.save();x.beginPath();x.rect(a,b,w,h);x.clip();
  x.drawImage(big('nsky',8,120,0,0,g=>{g.fillStyle=lin(g,0,0,0,120,[0,'#26306E'],[.6,'#4A5296'],[1,'#8A7FB6']);g.fillRect(0,0,8,120)},1).c,a,b,w,h);
  for(let i=0;i<16;i++)el2(x,a+((i*61.7)%100)/100*w,b+((i*37.3)%62)/100*h*.8,.7+(i%3)*.35,`rgba(255,246,220,${.55+.35*sin(t*1.7+i*2)})`);
  const far=big('nfar',240,70,0,70,g=>{path(g,'M0 0V-26Q30 -52 60 -36T120 -40T180 -30T240 -26V0z','#39407E');for(const[X,Y]of[[44,-18],[50,-17],[150,-14],[196,-12]]){g.fillStyle='#FFD98A';g.fillRect(X,Y,2.2,2.6)}},1.6);
  const mid=big('nmid',260,110,0,110,g=>{const R=SN.rng(8);for(let i=0;i<26;i++){const X=6+i*10,q=34+R()*52,c=mix('#232A5C','#2E3668',R());for(let j=0;j<4;j++)path(g,`M${X} ${-q+j*q*.18}L${X+7+j*3} ${-q*.62+j*q*.2}H${X-7-j*3}z`,c);g.fillStyle=c;g.fillRect(X-1.4,-10,2.8,10)}g.fillStyle='#232A5C';g.fillRect(0,-9,260,9)},1.6);
  const k=h/130,B=b+h,tile=(s,W0,sp,y,K1=1)=>{const z=k*K1,q=W0*z,f=-((t*sp*v)%q+q)%q;for(let X=a+f;X<a+w;X+=q)x.drawImage(s.c,X,y-s.c.height/s.c.width*q,q+.6,s.c.height/s.c.width*q)};
  tile(far,240,9,B-12*k);tile(mid,260,62,B+2);
  /* a pole; and a lamp that comes to look in */
  const p=((t*150*v)%620)/620;x.fillStyle='#1B2150';x.fillRect(a+w*(1.15-p*2.6),b,4.4*k,h);
  const u=((t*.17*v)%1)*1.0,X=a+w*(1.5-u*5.4);if(X>a-60&&X<a+w+60){x.globalCompositeOperation='screen';SN.put(x,K.glow(64,'#FFC774'),X,b+h*.42,{sx:1.1*k,sy:1.1*k});SN.put(x,K.glow(64,'#FFF4D0'),X,b+h*.42,{sx:.28*k,sy:.28*k})}
  x.restore()};
const el2=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
/* the light of those lamps, crossing the compartment */
const sweep=(x,T,a=.16,off=0)=>{if(T.calm)return;const u=((T.t+off)*.17)%1,X=lerp(560,-420,(u*5.4-.2)/2.2);if(X<-300||X>520)return;x.save();x.globalCompositeOperation='screen';x.globalAlpha=a;const s=big('sweep',300,120,0,0,g=>{g.fillStyle=lin(g,0,0,300,0,[0,'rgba(255,210,140,0)'],[.35,'rgba(255,220,160,.9)'],[.62,'rgba(255,220,160,.9)'],[1,'rgba(255,210,140,0)']);g.fillRect(0,0,300,120)},1);x.transform(1,0,-.35,1,0,0);x.drawImage(s.c,X,-20,190,500);x.drawImage(s.c,X+150,-20,34,500);x.restore()};
const WIN=[132,72,136,122];
/* a sleeping compartment: two benches that face each other, two berths above, a table under the window.
   o.berth(g): something on the right berth */
S.coupe=(x,o={})=>{const wood='#A9683A',z=2.4,[a,b,w,h]=WIN;at(x,0,0,z,g=>{K.boards(g,-7,-7,181,130,{flat:'v',col:wood,n:13,rnd:SN.rng(61)});g.fillStyle=lin(g,0,-7,0,124,[0,'rgba(58,18,56,.4)'],[.4,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.2)']);g.fillRect(-7,-7,181,131);
    for(const q of[36,130]){K.box(g,q-1.6,-7,3.2,130,{col:'#8E5430',r:0})}
    K.carpet(g,-7,122,181,78,{col:'#8E2F42',col2:'#B9525E',motif:'none'});g.fillStyle=lin(g,0,122,0,132,[0,'rgba(58,18,56,.5)'],[1,'rgba(58,18,56,0)']);g.fillRect(-7,122,181,12);K.box(g,-7,118,181,5,{col:'#7E4A2E',r:0});
    /* the window, its little curtains on a brass rod */
    const X=a/z,Y=b/z,ww=w/z,hh=h/z;K.windowFrame(g,X,Y,ww,hh,{col:'#C98B52',bars:'none',sill:1});K.curtain(g,X,Y,ww,hh,{col:'#C9525E',rod:'#D9A441',wide:.17,drop:-hh*.36,tie:0});
    for(const s of[0,1]){g.save();if(s){g.translate(166.7,0);g.scale(-1,1)}
      /* berth above */K.box(g,-7,31,43,4.6,{col:'#8E5430',r:1});K.cloth(g,-7,24,42,9,{col:s?'#D9C7A8':'#CDB9C9',hem:'flat',pattern:'stripe',step:5,col2:'#B96A72',flare:0,folds:2});path(g,'M33 35L36 6',null,'#D9A441',1.1);
      /* reading lamp */K.lamp(g,38.4,50,8,10,{kind:'sconce'});
      /* bench: back, seat, box */
      shape(g,rd(-9,62,17,64,5),-9,62,17,64,{col:'#2F5D50',side:true,lw:.8,tex(){for(let i=0;i<4;i++){soft(g,`M-9 ${74+i*13}H9`,dk('#2F5D50',.6),1.6,.5);el(g,1,74+i*13,.9,.9,'#D9A441')}}});
      shape(g,rd(-9,117,56,12,4),-9,117,56,12,{col:'#3E7364',lw:.8,tex(){K.folds(g,[[14,118,14,129,2],[32,118,32,129,2]],'#3E7364',.4)}});K.box(g,-9,128,52,24,{col:'#8E5430',r:1,shadow:true});g.restore()}
    if(o.g)o.g(g)})};
/* the leaf of the table; people sit in front of the benches, the table stands behind their knees */
const tableS=()=>big('ctable',140,120,70,14,g=>{K.box(g,-4,2,8,96,{col:'#8E5430',r:1});contact(g,0,98,26,5,.5);shape(g,rd(-60,-8,120,11,4),-60,-8,120,11,{col:'#C98B52',lw:1.4,tex(){K.fibres(g,-60,-8,120,11,SN.rng(4),'h',.16)}});K.cloth(g,-40,-9,80,17,{col:'#F3EBDD',col2:'#C9525E',pattern:'none',hem:'lace',flare:1,folds:5})});
/* tea as it is drunk on trains: a glass in a silver holder. 1 = as in a hand; painted large, there is one picture where it is the hero */
const teaG=(k='')=>spr('teaG'+k,40,62,17,54,g=>{contact(g,0,0,13,3,.4);const c='#C9D1DC';
  path(g,'M10 -28C22 -30 22 -8 8 -9',null,INK,5.4);path(g,'M10 -28C22 -30 22 -8 8 -9',null,c,3);path(g,'M10.6 -28.6C20 -29.6 20 -14 12 -11',null,'rgba(255,255,255,.8)',.8);
  /* spoon */path(g,'M-3 -20L5 -51',null,INK,3);path(g,'M-3 -20L5 -51',null,'#E9EEF4',1.6);el(g,5.6,-52,2,2.8,'#E9EEF4',INK,.9);
  shape(g,'M-10.4 -44H10.4L9.6 -4Q0 -2 -9.6 -4z',-10.4,-44,21,42,{col:'#E9F2F2',ink:1,lw:1.2,fill:lin(g,0,-44,0,0,[0,'rgba(240,250,252,.42)'],[.16,'rgba(240,250,252,.42)'],[.17,'#F2A040'],[.6,'#C9601E'],[1,'#8E3A14']),tex(){g.fillStyle='rgba(255,240,190,.5)';g.fillRect(-7.4,-37,2.4,34);el(g,0,-36.6,10,1.7,'#FFC76A');el(g,2,-34,5.4,3.6,'#FFE27A','#D99A2E',.8);for(let i=0;i<5;i++){const a=i*TAU/5;path(g,`M2 -34L${2+cos(a)*4.4} ${-34+sin(a)*2.9}`,null,'#D99A2E',.5)}}});
  /* the holder: a band, a lattice, a star */
  const p=path(g,'M-11.4 -26H11.4L10 -2Q0 1 -10 -2z',lin(g,-11,0,11,0,[0,'#7E8AA0'],[.2,'#F4F8FC'],[.42,'#A9B5C8'],[.7,'#E3EAF2'],[1,'#76819A']),INK,1.2);inside(g,p,()=>{g.fillStyle='rgba(168,84,30,.8)';for(let i=0;i<6;i++)for(let j=0;j<2;j++){const X=-9.4+i*3.8+(j%2)*1.9,Y=-19+j*10.6;if(abs(X)<4.6)continue;g.beginPath();g.ellipse(X,Y,1.1,2.6,0,0,TAU);g.fill()}path(g,'M-12 -23.6H12M-12 -4.6H12',null,'rgba(60,64,96,.6)',.7)});path(g,star(0,-13,5.6),'#F6E3A8','#8E7038',.8);path(g,'M-12 -26H12',null,INK,3);path(g,'M-11.6 -26H11.6',null,'#EEF3F8',1.6)});
const tea=(x,X,Y,k,T,o={})=>{const j=T.calm?0:sin(T.t*31)*sin(T.t*5.3)*.25*k*.4;SN.put(x,teaG(),X+j,Y,{sx:k,sy:k});if(o.steam!==0)steam(x,X-1*k,Y-44*k,T,k*.8,o.steam||.8)};
/* the basket in which Coco travels. X,Y = its foot, k as for people. scarf: a corner of it shows */
const basketB=()=>spr('basketB',76,50,38,46,g=>{contact(g,0,0,30,6,.5);shape(g,'M-31 -24C-33 -46 -22 -44 0 -44C22 -44 33 -40 31 -24z',-32,-45,64,22,{col:'#B98252',ink:1,lw:1.15,dark:.4});shape(g,'M-26 -22C-26 -38 -16 -38 0 -38C16 -38 26 -34 26 -22z',-26,-38,52,17,{col:'#FFF9F2',lw:.6});shape(g,rd(-22,-35,30,17,7),-22,-35,30,17,{col:'#FFFDF8',ink:1,lw:.9})});
const basketF=()=>spr('basketF',84,46,42,40,g=>{const d='M-34 -21H34C34 -10 30 -1 25 0H-25C-30 -1 -34 -10 -34 -21z';shape(g,d,-34,-21,68,21,{col:'#D9A468',ink:1,lw:1.15,tex(){for(let j=0;j<4;j++)for(let i=0;i<15;i++){const X=-35+i*5+(j%2)*2.5,Y=-19+j*5.4;path(g,`M${X} ${Y+2}Q${X+2.5} ${Y-2} ${X+5} ${Y+2}`,null,'rgba(110,60,30,.5)',1.5);path(g,`M${X} ${Y+1}Q${X+2.5} ${Y-3} ${X+5} ${Y+1}`,null,'rgba(255,236,190,.6)',.7)}}});shape(g,rd(-36,-24.4,72,5.6,2.8),-36,-24.4,72,5.6,{col:'#C98B52',ink:1,lw:1.15,tex(){for(let i=0;i<14;i++)path(g,`M${-34+i*5.2} -19l3 -6`,null,'rgba(110,60,30,.45)',1)}});
  shape(g,'M-6 -32C6 -36 26 -35 33 -25C36 -15 33 -9 28 -8C24 -11 19 -9 16 -7C11 -11 6 -7 2 -9C-4 -10 -9 -22 -6 -32z',-9,-35,44,28,{col:'#F0CF9A',ink:1,lw:1.1,tex(){folds(g,[[4,-33,0,-10,5],[18,-34,18,-8,5]],'#F0CF9A',.5);K.stitch(g,'M-4 -13q6 5 10 1q6 -3 10 1q7 -3 14 0','rgba(255,250,235,.9)',.7)}})});
const cradle=(x,X,Y,k,T,o={})=>{const r=T.calm?0:sin(T.t*1.7)*.008;x.save();x.translate(X,Y);x.rotate(r);x.scale(k*(o.dir||1),k);SN.put(x,basketB(),0,0);x.restore();
  who(x,'coco',X-9*k*(o.dir||1),Y-22.4*k,k*.98,{anim:'inbed',face:o.face||'sleep',t:T.t+1,dir:o.dir||1});
  x.save();x.translate(X,Y);x.rotate(r);x.scale(k*(o.dir||1),k);SN.put(x,basketF(),0,0,{sy:1+.012*sin(T.t*1.5)});/* what she has under her cheek */if(o.scarf)ribbon(x,[[3,-23.6],[-6,-22.4],[-16,-23.4],[-25,-24.6],[-29,-20],[-30,-19+o.scarf*9]],5.4);x.restore()};

/* a carriage from outside. X,Y = the rail under its left end; one window is 120 wide. o.door = number of the bay with the door */
S.wagon=(x,X,Y,k=1,o={})=>at(x,X,Y,k,g=>{const n=o.n||4,w=n*120,c=o.col||'#2F5D50';
  for(let i=0;i<n*2;i++){const a=34+i*60;el(g,a,-15,16,16,'#3A3558','#1E1B3A',2);el(g,a,-15,8,8,'#6E6A8A','#1E1B3A',1);}K.box(g,0,-40,w,12,{col:'#3A3558',mat:'paint',r:1});
  shape(g,rd(-6,-250,w+12,214,10),-6,-250,w+12,214,{col:c,lw:1.6,dark:.3,light:.2,tex(){g.fillStyle='#E9D9B0';g.fillRect(-10,-108,w+30,5);g.fillRect(-10,-100,w+30,1.6);for(let i=0;i<n*4;i++){g.fillStyle='rgba(20,30,50,.18)';g.fillRect(i*30,-250,1.2,220);g.fillStyle='rgba(255,250,220,.12)';g.fillRect(i*30+1.4,-250,1,220)}g.fillStyle=lin(g,0,-250,0,-226,[0,'rgba(30,24,60,.55)'],[1,'rgba(30,24,60,0)']);g.fillRect(-10,-250,w+30,26)}});
  shape(g,rd(-12,-262,w+24,17,7),-12,-262,w+24,17,{col:'#4A4668',lw:1.4});
  for(let i=0;i<n;i++){const a=i*120;if(i===o.door){shape(g,rd(a+26,-222,68,186,5),a+26,-222,68,186,{col:'#7E3A44',lw:1.4});g.fillStyle=o.open===0?'#7E3A44':rad(g,a+60,-150,120,[0,'#FFF2C8'],[.5,'#F6C67E'],[1,'#B9763E']);path(g,rd(a+32,-216,56,176,3),g.fillStyle,dk('#7E3A44',.4),1);for(const s of[a+22,a+98]){path(g,`M${s} -60V-170`,null,INK,5);path(g,`M${s} -60V-170`,null,'#D9A441',3)}for(let j=0;j<3;j++)K.box(g,a+26-j*3,-38+j*13,68+j*6,5,{col:'#5B567E',mat:'paint',r:1});continue}
    const lit=!o.lit||o.lit.includes(i);shape(g,rd(a+20,-214,80,88,8),a+20,-214,80,88,{col:'#C98B52',lw:1.2});g.save();path(g,rd(a+27,-207,66,74,4),lit?rad(g,a+60,-160,64,[0,'#FFEDB8'],[.6,'#F2BE74'],[1,'#B9763E']):lin(g,0,-207,0,-133,[0,'#4A5296'],[1,'#2A3064']));if(lit){inside(g,rd(a+27,-207,66,74,4),()=>{for(const s of[0,1]){path(g,`M${s?a+93:a+27} -210H${s?a+76:a+44}Q${s?a+80:a+40} -170 ${s?a+93:a+27} -150z`,'#C9525E')}if(o.inside)o.inside(g,i,a)})}
    path(g,rd(a+27,-207,66,74,4),null,'rgba(58,18,56,.4)',1.2);path(g,`M${a+38} -136L${a+58} -205`,null,'rgba(255,255,255,.25)',5);g.restore()}
  if(o.name!==0){g.fillStyle='#E9D9B0';g.font='700 15px Rubik,Arial,sans-serif';g.textAlign='left';g.fillText(ru()?'СПАЛЬНЫЙ':'SLEEPING CAR',(o.name||0)*120+16,-78)}});
/* a platform at night: lamp posts, wet asphalt, a clock that is right */
S.platform=(x,o={})=>{sky(x,o.sky||'night',300,{stars:46,seed:5});const l=o.line||384;if(o.hills!==0)path(x,`M-14 300Q60 250 150 270T300 256T414 280V${l}H-14z`,'#2C3468');if(o.behind)o.behind(x);
  fill(x,lin(x,0,l,0,474,[0,'#6E6A92'],[.3,'#8A84A8'],[1,'#A59CBA']),-M,l,W+28,H+M-l);at(x,-M,l,2.4,g=>K.concrete(g,0,0,180,44,{col:'#9A93B4',marks:0,rnd:SN.rng(8)}));x.fillStyle='#F3E3B8';x.fillRect(-M,l+5,W+28,5);x.fillStyle=lin(x,0,l-6,0,l+4,[0,'rgba(30,20,60,.6)'],[1,'rgba(30,20,60,0)']);x.fillRect(-M,l-4,W+28,7)};
const lampPost=(x,X,Y,h,k=1)=>{contact(x,X,Y,16*k,4*k,.5);path(x,`M${X} ${Y}V${Y-h}`,null,'#2A2650',8*k);path(x,`M${X-1.4} ${Y}V${Y-h}`,null,'#6E6A9A',2.4*k);rr(x,X-8*k,Y-14*k,16*k,14*k,2,'#3A3664','#1E1B40',1.2);at(x,X,Y-h,k,g=>K.lamp(g,-15,-46,30,48,{kind:'lantern',col2:'#8E7A5A',shadow:false}))};

/* ================= 15. s15 Ticket ================= */
Z.s15=[
{ music:'train',tod:1,sfx:[[.3,'trainwhistle',{v:.5}],[1.2,'paper']],move:{pan:[6,0],zoom:1.04},still:3.4,
  light:{amb:'#8782BC',pools:[[250,250,170,'#FFD9A0',1],[250,250,90,'#FFFFFF',.6],[250,420,130,'#FFC384',.7],[80,140,150,'#FFD9A8',.95],[118,350,110,'#FFE3BC',.95]],glow:[[250,200,90,'#FF9A45',.35],[44,96,60,'#FF9A45',.6]],vig:.5},
  back:{paint:[x=>S.platform(x,{line:372}),x=>S.wagon(x,-94,388,1.42,{n:3,door:1,name:0}),x=>{fill(x,lin(x,0,372,0,474,[0,'#77719A'],[1,'#A59CBA']),-M,378,W+28,100);x.fillStyle='#F3E3B8';x.fillRect(-M,382,W+28,5);for(const[a,w]of[[250,84],[44,40]]){x.fillStyle=rad(x,a,420,w,[0,'rgba(255,214,150,.6)'],[1,'rgba(255,214,150,0)']);x.save();x.translate(0,250);x.scale(1,.4);x.fillRect(a-w,300,2*w,2*w);x.restore()}},x=>lampPost(x,44,412,270,1.05)]},
  cast:[{who:'raisa',x:258,y:408,k:3.5,dir:-1,anim:'read',face:T=>T.l(0)<0?'think':'flat',look:T=>T.l(0)<1.4?[-.4,.7]:[-1,.25],z:5},{who:'dasha',x:122,y:440,k:2.9,dir:1,anim:'idle',t:easy,tool:'suitcase',outfit:{coat:true},face:T=>T.l(0)<2.4?'smile':'flat',look:[1,-.7],z:10}],
  over(x,T){for(let i=0;i<7;i++){const u=(T.t*.16+i/7)%1;SN.put(x,smoke(),lerp(410,150,u)+sin(i*5)*20,446-u*46+sin(i*3)*14,{sx:1.4+u*2.4,sy:1+u*1.6,a:sin(u*PI)*.42})}} },
{ sfx:[[.3,'wheels'],[2.6,'giggle',{v:.25}]],move:{zoom:1.05,at:[170,300]},delay:.8,
  light:{amb:'#837FB4',pools:[[50,60,90,'#FFD9A8',.8],[380,400,80,'#FFD9A8',.8],[206,262,200,'#FFCB8E',1],[206,250,90,'#FFEBC4',.85],[150,390,170,'#FFC384',.7]],glow:[[214,236,70,'#FF9A45',.45]],vig:.52},
  back:{paint:x=>{S.coupe(x);at(x,0,0,2.4,g=>{/* the berth on the left is rather full tonight */SN.cast.draw(g,'coco',9,25,{k:.74,anim:'inbed',face:'o',t:1,shadow:false});SN.put(g,big('pomp',30,24,15,20,q=>{shape(q,'M-10 2C-11 -9 11 -9 10 2z',-10,-9,20,11,{col:'#E3A93B',ink:1,lw:1.2});for(const s of[-1,1])el(q,s*2.4,-10,3.6,3.6,'#F6E7CE',INK,1)},5),24,21);shape(g,'M-7 34C-5 23 2 25 7 24C11 20 17 20 21 23C26 21 32 25 34 34z',-7,18,42,16,{col:'#C9525E',lw:.8,tex(){folds(g,[[4,24,2,33,3],[14,21,15,33,3],[25,23,25,33,3]],'#C9525E',.5)}})})}},
  live(x,T){nightPass(x,T,WIN)},
  cast:[{who:'dasha',x:120,y:440,k:3.3,dir:1,anim:'sit',sit:true,face:T=>T.t<4.6?'calm':'think',look:T=>T.t<4.6?[.6,.2]:[-.2,-1]}],
  props:[{z:300,x:206,y:306,draw(x){SN.put(x,tableS(),0,0)}},{z:301,x:0,y:0,draw(x,T){tea(x,230,302,.72,T);at(x,186,300,1.9,g=>SN.put(g,big('tlamp',30,36,15,34,q=>K.lamp(q,-9,-28,18,28,{kind:'table',col:'#E9525E',col2:'#D9A441'}),5),0,0))}},{z:470,x:274,y:448,draw(x){x.drawImage(caseB().c,-60,-97,120,107)}},
    /* and under the bench there is a tail */{z:380,x:398,y:398,draw(x,T){x.save();x.scale(-1,1);x.rotate(sin(T.t*9)*(T.t%5<2.4?.32:.05));SN.put(x,spr('tail',50,24,8,12,g=>shape(g,'M-6 4C8 8 24 4 36 -8C40 -4 30 10 14 12C4 13 -4 12 -6 9z',-6,-8,46,22,{col:'#E09A4A',ink:1,lw:2.2})),0,0);x.restore()}}],
  over(x,T){sweep(x,T)} },
{ music:'comic',wait:1.2,still:2.6,sfx:[[1.4,'thud',{v:.3}]],move:{zoom:1.06,at:[200,160],dur:12},
  light:{amb:'#7D79AE',pools:[[230,190,200,'#FFCB8E',1],[230,190,110,'#FFEBC4',.8],[150,400,170,'#FFD9A8',.95]],glow:[[340,150,60,'#FF9A45',.4]],vig:.52},
  back:{paint:x=>{at(x,0,0,2.4,g=>{K.boards(g,-7,-7,181,206,{flat:'v',col:'#A9683A',n:9,rnd:SN.rng(62)});g.fillStyle=lin(g,0,50,0,96,[0,'rgba(58,18,56,.45)'],[1,'rgba(58,18,56,0)']);g.fillRect(-7,56,181,60);K.lamp(g,132,46,18,22,{kind:'sconce'})});
      /* the berth from below */at(x,0,0,1,g=>{shape(g,'M-20 40C30 -6 70 30 120 6C170 -20 210 20 260 2C320 -14 360 16 420 20V110H-20z',-20,-12,440,122,{col:'#C9525E',lw:1.6,tex(){folds(g,[[60,20,40,110,14],[150,10,160,110,14],[250,6,250,110,14],[340,10,350,110,12]],'#C9525E',.5);for(let i=0;i<9;i++)path(g,`M${i*50-10} 0l-10 112`,null,'rgba(255,240,220,.16)',6)}});K.box(g,-20,104,440,24,{col:'#8E5430',r:4});for(const a of[70,330])path(g,`M${a} 116V-14`,null,'#D9A441',6)})}},
  cast:[{who:'dasha',x:150,y:510,k:4.6,dir:1,anim:'idle',t:easy,face:T=>T.t<1.5?'calm':T.t<3?'o':'sly',look:T=>T.t<1.5?[.4,.3]:[.35,-1],shadow:false}],
  props:[{z:1,x:236,y:126,draw(x,T){/* a slipper with a feather. It hangs from a foot that hopes */const sw=sin(T.t*1.9)*.1+(T.t>1.3&&T.t<1.8?.12:0);x.rotate(sw);SN.put(x,slipper(),0,0,{sx:1.5,sy:1.5});for(let i=0;i<7;i++)SN.put(x,spr('fluff',20,20,10,10,g=>el(g,0,0,7,7,rad(g,-2,-3,10,[0,'#FFF3F6'],[1,'#F3A9BE']),INK,1.2)),-30+i*9,2+(i%2)*4,{sx:1.25,sy:1.25})}},{z:1.5,x:0,y:0,draw(x){SN.put(x,big('berthlip',440,34,20,4,g=>K.box(g,-20,0,440,24,{col:'#8E5430',r:4})),0,104)}},{z:2,when:T=>T.t>2,x:T=>250+sin(T.t*1.5)*26,y:T=>T.calm?320:min(430,200+(T.t-2)*42),draw(x,T){x.rotate(sin(T.t*1.5+1)*.7);thing('feather')(x,0,0,1.7)}}] }];
const caseB=()=>{const s=big('bigcase2',36,32,18,29.6,g=>suitcase(g,0,0,1),5);if(!s.c)SN.put(document.createElement('canvas').getContext('2d'),s,0,0);return s};
const slipper=()=>spr('slipper',96,110,40,8,g=>{shape(g,'M-13 -6H9C8 14 10 28 14 40L-10 42C-14 26 -14 10 -13 -6z',-14,-6,28,48,{col:'#ffdcc0',ink:1,lw:2});
  shape(g,'M-12 34C-2 28 12 30 24 42C38 52 52 56 52 64C50 74 34 72 20 68C8 66 -4 66 -10 60C-14 52 -14 42 -12 34z',-14,28,68,46,{col:'#D8344F',ink:1,lw:2.2,light:.5});shape(g,'M-10 58L-14 78H-8L-1 64z',-14,56,14,24,{col:'#B02540',ink:1,lw:1.8});
  for(let i=0;i<11;i++){const a=i*TAU/11;el(g,24+cos(a)*13,42+sin(a)*9,6.6,5.6,rad(g,22+cos(a)*13,40+sin(a)*9,8,[0,'#FFF3F6'],[1,'#F3A9BE']),al(INK,.8),1.2)}el(g,24,42,10,7,'#FBD0DB');path(g,star(24,42,6),'#FFE9A8','#B98A3A',1)});

/* ================= 16. s16 Incognito ================= */
/* the corridor of the carriage: windows on one side, a rail, a runner */
S.corridor=(x,o={})=>{at(x,0,0,2.4,g=>{K.boards(g,-7,-7,181,140,{flat:'v',col:'#A9683A',n:16,rnd:SN.rng(63)});g.fillStyle=lin(g,0,-7,0,60,[0,'rgba(58,18,56,.42)'],[1,'rgba(58,18,56,0)']);g.fillRect(-7,-7,181,70);K.boards(g,-7,130,181,70,{col:'#7E4A34',n:12,rnd:SN.rng(64)});K.carpet(g,-7,146,181,44,{col:'#8E2F42',col2:'#D9A441',motif:'none'});g.fillStyle=lin(g,0,130,0,140,[0,'rgba(58,18,56,.5)'],[1,'rgba(58,18,56,0)']);g.fillRect(-7,130,181,10);
  for(const X of[10,102]){K.windowFrame(g,X,24,55,46,{col:'#C98B52',bars:'none'});K.curtain(g,X,24,55,46,{col:'#C9525E',rod:'#D9A441',wide:.15,drop:-16,tie:0})}K.metal(g,-7,88,181,3,{col:'#D9A441',r:1.5,dir:'v'});for(const X of[4,82,162])K.metal(g,X,86,3,8,{col:'#B98A3A',r:1});K.lamp(g,77,32,12,18,{kind:'sconce'})})};
const CW=[[24,57.6,132,110.4],[244.8,57.6,132,110.4]];
Z.s16=[
{ music:'sneaky',tod:1,sfx:[[.3,'step_wood'],[1,'wheels']],wait:.5,move:{zoom:1.05,at:[200,320]},still:3,
  light:{amb:'#8C88BC',pools:[[200,110,190,'#FFD9A0',1],[200,300,230,'#FFE9CC',1],[200,430,210,'#FFD9A8',.9]],glow:[[198,98,60,'#FF9A45',.5]],vig:.5},
  back:{paint:x=>S.corridor(x)},live(x,T){for(const r of CW)nightPass(x,T,r,{off:r[0]/90})},
  cast:[{who:'rex',x:276,y:404,k:3.3,dir:-1,anim:'idle',t:1,face:'flat',look:T=>T.t%4<2?[-1,0]:[0,-1],outfit:{moustache:1,hat:'beanie',tacheY:2},z:2},{who:'gloria',x:146,y:408,k:3.3,dir:1,anim:'hips',t:1.2,face:'proud',outfit:{moustache:1},z:3},
    {who:'violetta',x:360,y:400,k:3.2,dir:-1,anim:'idle',t:1.3,face:'flat',look:[-1,0],outfit:{moustache:1},z:1},{who:'max',x:76,y:430,k:3.15,dir:1,anim:'idle',t:1,face:'proud',look:[0,-.4],outfit:{moustache:1},z:6},{who:'ruby',x:214,y:438,k:3.1,dir:1,anim:'write',t:1,face:'flat',look:[0,0],outfit:{moustache:1},z:7},{who:'coco',x:300,y:448,k:3.1,dir:-1,anim:'sit',face:'o',look:[0,0],outfit:{moustache:1},z:8},
    {who:'biscuit',x:32,y:452,k:2.6,dir:1,anim:'sit',wear:{moustache:1},z:9},{who:'baron',x:376,y:452,k:2.6,dir:-1,anim:'sit',z:9}],
  over(x,T){sweep(x,T,.13,2)} },
{ sfx:[[1.2,'refuse',{v:.4}]],move:{pan:[6,0],zoom:1.05,at:[210,220]},still:4.2,
  light:{amb:'#7C78AE',pools:[[200,240,200,'#FFE3BC',1],[210,220,110,'#FFFFFF',.45]],glow:[[60,70,70,'#FF9A45',.4]],vig:.5},
  back:{paint:x=>at(x,-250,-60,1.7,g=>S.corridor(g))},live(x,T){nightPass(x,T,[166.2,37.9,224.4,187.7])},
  cast:[{who:'gloria',x:64,y:520,k:5,dir:1,anim:T=>T.l(0)>.9&&T.l(0)<1.6?'push':'idle',face:T=>T.l(0)<.9?'smile':'angry',look:[1,0],outfit:{moustache:1},shadow:false,z:1},{who:'rex',x:230,y:560,k:5.8,dir:-1,anim:'idle',face:T=>T.l(0)<0?'o':T.l(0)<1.7?'worry':'proud',look:T=>T.l(0)<.8?[1,-.7]:T.l(0)<1.7?[1,.6]:[0,-.1],outfit:{moustache:1,hat:'beanie',tacheY:2.4,tacheR:T=>0},shadow:false,z:2}],
  props:[{z:3,x:T=>330,y:T=>lerp(520,392,out(N(1.8,2.5,T.t))),draw(x,T){x.rotate(.1);thing('apple')(x,0,0,3.6)}},{z:4,x:0,y:0,draw(x,T){/* one drop of the truth */for(const[a,o]of[[172,0],[292,1.3]]){const u=((T.t+o)%2.6)/1.6;if(u<1)SN.put(x,dropS(),a+u*4*(o?1:-1),196+u*u*60,{sx:1.7,sy:1.7,a:1-u*u})}}}],
  over(x,T){sweep(x,T,.13)} },
{ music:'comic',sfx:[[.3,'bark',{v:.3}]],move:{zoom:1.05,at:[210,300]},
  light:{amb:'#8A86BA',pools:[[210,300,220,'#FFE3BC',1],[230,330,100,'#FFFFFF',.55]],glow:[[214,236,70,'#FF9A45',.35]],vig:.5},
  back:{paint:x=>S.coupe(x)},live(x,T){nightPass(x,T,WIN)},
  cast:[{who:'dasha',x:78,y:446,k:3.8,dir:1,anim:T=>T.l(0)<0?'hips':'think',face:T=>T.l(1)>1.4?'joy':'sly',look:[1,.3],z:470},{who:'max',x:334,y:444,k:3.5,dir:-1,anim:T=>T.line===1?'talk':'idle',face:T=>T.l(1)>=0?'proud':'worry',look:T=>T.l(1)>=0?[-1,-.2]:[-.7,.4],outfit:{moustache:2},z:471},{who:'biscuit',x:212,y:414,k:4.4,dir:-1,anim:'sit',look:[-.6,-.2],wear:{moustache:1,hat:'ushanka'},z:460}],
  props:[{z:459,x:208,y:430,draw(x){SN.put(x,big('valise',130,70,65,56,g=>{K.box(g,-58,-22,116,26,{col:'#7E3A44',r:4,shadow:true});K.box(g,-54,-44,108,24,{col:'#C98B52',r:4});for(const a of[-34,28])rr(g,a,-44,6,24,1,'#8E5430')}),0,0)}},{z:461,x:212,y:360,draw(x){/* a scarf, as grandfathers wear them */SN.put(x,big('gscarf',110,40,55,16,g=>shape(g,'M-34 -8C-14 6 16 6 34 -8C38 2 34 10 26 13L30 30L14 28L14 15C-6 18 -28 12 -34 4z',-36,-10,74,40,{col:'#C4683F',ink:1,lw:2.2,tex(){for(let i=0;i<8;i++)path(g,`M${-32+i*9} -8l-4 40`,null,'rgba(255,230,180,.45)',2.4)}})),0,0,{sx:.98,sy:.98})}}],
  over(x,T){sweep(x,T,.13,1)} }];
const dropS=()=>spr('dropb',8,10,4,5,g=>path(g,'M0 -4Q3 1 0 3.4Q-3 1 0 -4z','#BDE6F6','#4D9CC4',.8));

/* ================= 17. s17 The platform ================= */
const pies=()=>big('piesbag',70,64,35,58,g=>{for(let i=0;i<5;i++)shape(g,rd(-22+i*8,-46-(i%2)*6,18,15,7),-22+i*8,-46-(i%2)*6,18,15,{col:'#E0A24E',ink:1,lw:1.7,round:1});shape(g,'M-24 -36L-19 -31L-14 -36L-9 -31L-3 -36L3 -31L9 -36L15 -31L20 -36L25 -32L20 0H-19z',-24,-36,49,36,{col:'#E9D3A8',ink:1,lw:2})});
Z.s17=[
{ music:'comic',tod:1,sfx:[[.45,'rex'],[1.5,'trainwhistle']],wait:.8,move:{zoom:1.04,at:[150,300]},still:1.4,
  light:{amb:'#8C88BE',pools:[[130,300,210,'#FFD9A8',1],[130,260,90,'#FFFFFF',.55],[320,180,130,'#FFD9A0',.8]],glow:[[340,96,64,'#FF9A45',.55]],vig:.48},
  back:{paint:[x=>S.platform(x,{line:348}),x=>lampPost(x,340,392,266,1)]},
  live(x,T){/* the train takes it for an order */const u=T.calm?0:max(0,T.t-1.5);x.save();x.translate(-min(560,u*u*22),0);SN.put(x,wagonS(),-40,360,{sx:1.28,sy:1.28});x.restore();x.fillStyle='#8A84A8';x.fillRect(-M,352,W+28,32);x.fillStyle='#F3E3B8';x.fillRect(-M,356,W+28,5);},
  cast:[{who:'rex',x:146,y:440,k:4.4,dir:1,anim:'shout',tool:'megaphone',face:T=>T.l(0)<1.2?'shout':'joy',look:[1,-.2],outfit:{shoes:0}}],
  props:[{z:441,x:62,y:442,draw(x){SN.put(x,pies(),0,0,{sx:1.5,sy:1.5})}},{z:439,x:0,y:0,draw(x){SN.put(x,lampPostS(),340,392)}}],
  over(x,T){for(let i=0;i<8;i++){const u=(T.t*.3+i/8)%1;SN.put(x,smoke(),(i*61)%420-10-u*40,372-u*50,{sx:1+u*3,sy:.8+u*2,a:sin(u*PI)*(T.t>1.4?.55:.25)})}} },
{ sfx:[[.2,'step_wood'],[.5,'wheels'],[3,'trainwhistle',{v:.4}]],loop:'wheels',move:{pan:[0,0],zoom:1.03},still:2,
  light:{amb:'#8C88BE',pools:[[282,220,150,'#FFD9A0',1],[282,240,80,'#FFFFFF',.5],[100,340,150,'#FFE3BC',.95]],glow:[[270,190,100,'#FF9A45',.35]],vig:.48},
  back:{paint:x=>{sky(x,'night',300,{stars:46,seed:5})}},
  live(x,T){const t=T.calm?1:T.t;nightPass(x,T,[-M,120,W+28,190],{v:1.1});
    x.fillStyle='#26224A';x.fillRect(-M,300,W+28,90);SN.put(x,wagonS(),-356+sin(t*7)*.6,366,{sx:1.52,sy:1.52});
    x.save();x.translate(0,0);x.fillStyle=padG(x);x.fillRect(-M,378,W+28,100);x.fillStyle='#F3E3B8';x.fillRect(-M,384,W+28,5);x.fillStyle='rgba(58,40,90,.35)';for(let i=0;i<9;i++){const X=((i*70-t*190)%630+630)%630-100;x.beginPath();x.moveTo(X,392);x.lineTo(X+3,392);x.lineTo(X-46,474);x.lineTo(X-52,474);x.fill()}x.restore()},
  cast:[{who:'raisa',x:282,y:T=>322+sin(T.t*11)*.7,k:2.55,dir:-1,anim:T=>T.l(1)>=0?'talk':'read',face:'flat',look:[-1,.4],shadow:false,z:1},{who:'rex',x:T=>96+sin(T.t*1.3)*12,y:438,k:3.7,dir:1,anim:'run',ph:T=>T.t*6.4,face:T=>T.line===0?'worry':'o',look:[1,-.2],outfit:{shoes:0},z:9}],
  props:[{z:10,x:T=>146+sin(T.t*1.3)*12,y:T=>346-8*abs(sin(T.t*6.4)),draw(x,T){x.rotate(.2+sin(T.t*6.4)*.1);SN.put(x,pies(),0,0,{sx:1.25,sy:1.25})}},{z:8,x:0,y:0,draw(x,T){/* one slipper has given up; one pie as well */const t=T.t,u=(t%2.2)/2.2;if(!T.calm){x.save();x.translate(lerp(110,-60,u),lerp(330,452,u*u)-60*sin(u*PI));x.rotate(-u*9);thing('feather')(x,0,0,1.6);x.restore()}}}] }];
const wagonS=()=>big('wagonS',760,280,20,268,g=>S.wagon(g,0,0,1,{n:6,door:3,name:4}),1.9);
const lampPostS=()=>big('lampp',60,330,30,320,g=>lampPost(g,0,0,266,1),2);
let padL=null;const padG=x=>padL||(padL=lin(x,0,378,0,474,[0,'#77719A'],[1,'#A59CBA']));

/* ================= 18. s18 The kettle. The heart of the game =================
   One compartment, one lamp, a baby asleep between two women. The camera comes nearer for four pictures,
   goes out of the train for the fifth, because that sentence is said to the glass, and comes back for the scarf.
   The only cool, clear colour in all of it is the scarf. */
const NIGHTAMB='#66629C',LAMP=[[196,262,195,'#FFC98A',1],[192,258,105,'#FFEBC8',.95]];
const lampT=(x,X,Y,k)=>at(x,X,Y,k,g=>SN.put(g,big('tlamp',30,36,15,34,q=>K.lamp(q,-9,-28,18,28,{kind:'table',col:'#E9725E',col2:'#D9A441'}),5),0,0));
/* the compartment from nearer: the same painting through a longer lens. z times, dx,dy = shift */
const near=(z,dx,dy)=>({paint:x=>at(x,dx,dy,z,g=>S.coupe(g)),win:[WIN[0]*z+dx,WIN[1]*z+dy,WIN[2]*z,WIN[3]*z]});
const E2=near(1.7,-20,-60),E3=near(2.6,-330,-196),E4=near(2.1,-300,-90),E6=near(1.62,-128,-48),E7=near(1.9,-330,-120);
/* two people in a dark window, faint, like people in dark windows */
const mirror=(x,T,r,list,a=.34)=>{x.save();x.beginPath();x.rect(...r);x.clip();x.globalAlpha=a;for(const c of list)SN.cast.draw(x,c.who,c.x,c.y,{shadow:false,t:T.t+2,...c,id:'mir'+c.who});x.restore()};
Z.s18=[
/* 1. nobody looks at anybody */
{ music:'tender',tod:1,loop:'wheels',sfx:[[.6,'cup',{v:.4}]],delay:2,wait:1.4,still:4,move:{zoom:1.06,at:[200,300],dur:22},
  light:{amb:NIGHTAMB,pools:[...LAMP,[200,400,150,'#FFC384',.8]],glow:[[184,244,84,'#FF9A45',.5],[184,240,22,'#FFF0C8',.6]],vig:.6},
  back:{paint:x=>S.coupe(x)},live(x,T){nightPass(x,T,WIN,{off:3})},
  cast:[{who:'dasha',x:72,y:424,k:3.15,dir:1,anim:'sit',sit:true,tool:'glass',face:T=>T.l(0)>.9&&T.l(0)<4.4?'sad':'flat',look:T=>T.t<1.6?[.8,.9]:[.6,1],z:400},{who:'gloria',x:326,y:426,k:3.15,dir:-1,anim:'sit',sit:true,face:T=>T.l(0)<0?'flat':'sad',look:T=>T.l(0)<1.6?[-.7,.9]:[-.2,1],z:401}],
  props:[{z:300,x:200,y:300,draw(x){SN.put(x,tableS(),0,0)}},{z:301,x:0,y:0,draw(x,T){lampT(x,184,296,1.9);tea(x,232,297,.74,T,{steam:.5})}},{z:440,x:0,y:0,draw(x,T){cradle(x,200,446,2.1,T,{scarf:.6})}}],
  over(x,T){sweep(x,T,.13,2.6)} },
/* 2. */
{ sfx:[[.2,'sip',{v:.3}]],delay:1,wait:1,move:{zoom:1.05,at:[170,240],dur:20},
  light:{amb:NIGHTAMB,pools:[[250,300,240,'#FFC98A',1],[200,270,140,'#FFE9CC',.95],[150,420,130,'#FFC384',.6]],glow:[[330,330,120,'#FF9A45',.5]],vig:.6},
  back:{paint:E2.paint},live(x,T){nightPass(x,T,E2.win,{off:7})},
  cast:[{who:'dasha',x:160,y:520,k:5.3,dir:1,anim:'sit',sit:true,tool:'glass',face:T=>T.l(0)<0?'calm':T.l(0)<4.6?'smile':'calm',look:T=>T.l(0)<.9?[1,-.1]:T.l(0)<2.8?[.5,.8]:[1,0]}],
  props:[{z:600,x:0,y:0,draw(x){lampT(x,344,470,4)}}],
  over(x,T){steam(x,238,384,T,1.4,.6);sweep(x,T,.13,4)} },
/* 3. two glasses. The talk goes on above them */
{ delay:.9,gap:.9,wait:1,still:4,sfx:[[.4,'cup',{v:.25}]],move:{zoom:1.05,at:[200,320],dur:16},
  light:{amb:NIGHTAMB,pools:[[200,300,210,'#FFC98A',1],[200,320,130,'#FFF0D8',1]],glow:[[200,300,170,'#FF9A45',.26]],vig:.62},
  back:{paint:E3.paint},live(x,T){nightPass(x,T,E3.win,{off:1});mirror(x,T,E3.win,[{who:'dasha',x:70,y:424,k:4.6,dir:1,anim:'sit',face:T.l(1)>=0?'smile':'calm',look:[1,0],talk:T.line===1},{who:'gloria',x:326,y:440,k:4.7,dir:-1,anim:'sit',face:T.l(1)>.6?'o':'sad',look:[-1,.1],talk:T.line===0}],.52)},
  props:[{z:1,x:200,y:400,draw(x){SN.put(x,big('ctop',440,100,220,20,g=>{shape(g,rd(-230,-2,460,40,8),-230,-2,460,40,{col:'#C98B52',lw:2.4,tex(){K.fibres(g,-230,-2,460,40,SN.rng(4),'h',.16)}});shape(g,'M-170 -8L170 -8L214 26Q200 34 186 26T158 26T130 26T102 26T74 26T46 26T18 26T-10 26T-38 26T-66 26T-94 26T-122 26T-150 26T-178 26T-206 26z',-214,-8,428,40,{col:'#F3EBDD',lw:1.6});path(g,'M-164 2H164L196 20H-196z',null,'#C9525E',1.6)},2),0,0)}},
    {z:2,x:0,y:0,draw(x,T){tea(x,154,406,2.9,T);tea(x,238,410,2.9,T,{steam:.35})}}],
  over(x,T){sweep(x,T,.13,4.4)} },
/* 4. three words, and all the rest is face */
{ delay:1.5,wait:1.5,still:3.4,move:{zoom:1.09,at:[214,230],dur:14},
  light:{amb:'#5E5A96',pools:[[60,300,250,'#FFC98A',1],[180,290,170,'#FFE3BC',.95]],glow:[[-10,330,170,'#FF9A45',.45]],vig:.66},
  back:{paint:E4.paint},live(x,T){nightPass(x,T,E4.win,{off:9})},
  cast:[{who:'gloria',x:236,y:640,k:7,dir:-1,anim:'sit',sit:true,shadow:false,face:T=>T.l(0)<.3?'flat':'sad',look:T=>T.l(0)<0?[-.3,1]:T.l(0)<1.9?[-1,0]:[-.5,1]}],
  over(x,T){sweep(x,T,.15,1.2)} },
/* 5. said to the window. We are outside, in the dark, and hear it anyway */
{ music:'hush',delay:1.6,wait:1.4,still:5.6,sfx:[[.2,'wind',{v:.3}]],move:{zoom:1.05,at:[200,220],dur:24},
  light:{amb:'#837FB6',pools:[[200,210,210,'#FFE0B4',1],[200,230,130,'#FFFFFF',.5]],glow:[[200,200,190,'#FF9A45',.2]],vig:.6},
  back:{paint:x=>{const c='#2F5D50';fill(x,lin(x,0,0,0,474,[0,dk(c,.25)],[.4,c],[1,dk(c,.4)]));for(let i=0;i<9;i++){x.fillStyle='rgba(20,30,50,.22)';x.fillRect(-4+i*56,-M,2,H+28);x.fillStyle='rgba(255,250,220,.12)';x.fillRect(-1+i*56,-M,1.6,H+28)}x.fillStyle='#E9D9B0';x.fillRect(-M,398,W+28,11);x.fillRect(-M,415,W+28,3);grain(x,-M,-M,W+28,H+28,.5);
      shape(x,rd(34,28,332,334,26),34,28,332,334,{col:'#C98B52',lw:2.6,tex(){K.fibres(x,34,28,332,334,SN.rng(7),'v',.14)}});path(x,rd(54,48,292,294,16),rad(x,200,180,240,[0,'#E9B676'],[.55,'#B9793E'],[1,'#6E4038']),dk('#C98B52',.5),2);
      inside(x,rd(54,48,292,294,16),()=>{at(x,60,18,1,g=>{K.boards(g,-20,20,320,330,{flat:'v',col:'#B97A48',n:7,rnd:SN.rng(61)});g.fillStyle='rgba(74,31,61,.16)';g.fillRect(-20,20,320,330)});K.box(x,40,96,320,14,{col:'#8E5430',r:2});at(x,0,0,1,g=>K.cloth(g,40,70,320,28,{col:'#D9C7A8',pattern:'stripe',step:14,col2:'#B96A72',flare:0,hem:'flat',folds:6}))})}},
  cast:[{who:'dasha',x:100,y:356,k:2.5,dir:1,anim:'sit',sit:true,face:'sad',look:[1,.2],clip:[54,48,292,294],shadow:false,z:1,a:.9},{who:'gloria',x:252,y:496,k:5.9,dir:-1,anim:'idle',t:1,face:T=>T.l(0)<0?'flat':T.l(0)<3.4?'sad':'tired',look:T=>T.l(0)<.6?[-.5,.6]:T.l(0)<3.4?[-.8,.1]:[-.2,1],clip:[54,48,292,294],shadow:false,z:2}],
  over(x,T){/* the night lies on the glass */const t=T.calm?2:T.t;x.save();x.beginPath();x.rect(56,50,288,290);x.clip();x.fillStyle=lin(x,0,50,0,340,[0,'rgba(38,44,104,.42)'],[.5,'rgba(38,44,104,.12)'],[1,'rgba(38,44,104,.3)']);x.fillRect(50,44,300,300);x.globalAlpha=.3;const s=big('refl2',300,300,0,0,g=>{const R=SN.rng(12);for(let i=0;i<13;i++)soft(g,`M${-20+R()*60} ${150+R()*140}H${200+R()*120}`,'#1E2454',5+R()*9,.8)},1);
      for(let i=-1;i<2;i++){const f=((-t*170)%300+300)%300;x.drawImage(s.c,56+f+i*300,40,301,300)}x.globalAlpha=1;x.globalCompositeOperation='screen';for(let i=0;i<2;i++){const u=((t*.13+i*.5)%1),X=460-u*560;x.globalAlpha=.8;SN.put(x,K.glow(64,'#FFC774'),X,120+i*70,{sx:.8,sy:.8});x.globalAlpha=.9;SN.put(x,K.glow(64,'#FFF4D0'),X,120+i*70,{sx:.2,sy:.2})}x.restore();
    path(x,'M96 338L164 52H196L128 338z','rgba(255,255,255,.09)');path(x,'M212 338L280 52H290L222 338z','rgba(255,255,255,.09)');/* where she breathes */const b=.5+.5*sin(t*1.2);x.globalAlpha=.5*b;SN.put(x,smoke(),186,268,{sx:1.5,sy:.9});x.globalAlpha=1} },
/* 6. out of the blanket comes something blue */
{ music:'tender',delay:2.6,wait:1.5,still:6.2,sfx:[[.7,'fabric',{v:.7}]],move:{zoom:1.05,at:[190,320],dur:22},
  light:{amb:NIGHTAMB,pools:[[150,250,230,'#FFC98A',1],[176,310,150,'#FFEBC8',1],[190,420,160,'#FFD9A8',.95]],glow:[[196,250,110,'#FF9A45',.24]],vig:.58},
  back:{paint:E6.paint},live(x,T){nightPass(x,T,E6.win,{off:5})},
  cast:[{who:'gloria',x:350,y:470,k:4.1,dir:-1,anim:'sit',sit:true,shadow:false,face:T=>T.t<1.5?'sad':'worry',look:[-1,.5],z:300},{who:'dasha',x:82,y:466,k:4.1,dir:1,anim:T=>T.t>.5||T.calm?'point':'idle',t:1,shadow:false,face:T=>T.l(0)>=0?'calm':'smile',look:T=>T.l(0)>1?[1,-.3]:[.6,1],z:310}],
  props:[{z:440,x:0,y:0,draw(x,T){const u=T.calm?1:io(N(.6,2.6,T.t)),f=sin(T.t*1.6)*3;cradle(x,236,466,2.9,T,{scarf:u<.12?.6:0});if(u<.12)return;const hx=164,hy=346;
      ribbon(x,[[212,402],[194,lerp(400,404,u)],[hx+22,lerp(400,366,u)],[hx+4,hy-2],[hx-10,hy+16],[hx-13+f,hy+lerp(20,46,u)],[hx-10+f,hy+lerp(26,84,u)]],21);SN.put(x,fist(),hx-2,hy+2,{sx:4,sy:4,rot:-.5})}}],
  over(x,T){sweep(x,T,.1,3)} },
/* 7. so that is where it went */
{ delay:3.2,wait:1.6,still:4.6,sfx:[[8.6,'fabric',{v:.5}]],move:{zoom:1.07,at:[200,300],dur:26},
  light:{amb:'#6460A0',pools:[[70,270,250,'#FFC98A',1],[200,270,170,'#FFEBC8',1],[190,430,150,'#FFD9A8',.9]],glow:[[-6,300,150,'#FF9A45',.4]],vig:.6},
  back:{paint:E7.paint},live(x,T){nightPass(x,T,E7.win,{off:2})},
  cast:[{who:'gloria',x:216,y:520,k:5.8,dir:-1,shadow:false,sit:true,anim:T=>T.l(0)<5.2?'clap':'sit',t:T=>T.l(0)<5.2?.04+.006*sin(T.t*2):T.t,face:T=>T.l(0)<0?T.t<1.6?'worry':'sad':T.l(0)<2.2?'smile':T.l(0)<5.2?'calm':'calm',look:T=>T.l(0)<0||T.l(0)>5.2?[-.3,1]:[-.9,.1],z:300}],
  props:[{z:305,x:0,y:0,draw(x,T){const q=T.l(0),a=io(N(2.2,3,q)),b=io(N(5.2,6.8,q));if(b>=1)return;/* held; then to the eyes; then given back */const X=lerp(212,150,b),Y=lerp(lerp(384,318,a),432,b),w=lerp(24,30,a),f=sin(T.t*1.3)*2;
      ribbon(x,[[X+lerp(40,30,a),Y+lerp(76,96,a)],[X+lerp(44,36,a),Y+34],[X+lerp(24,26,a),Y-2],[X,Y+lerp(5,-6,a)],[X-lerp(26,28,a),Y-2],[X-lerp(46,38,a)+f,Y+36],[X-lerp(42,32,a)+f,Y+lerp(82,104,a)]],w);if(b<.4)for(const s of[-1,1])SN.put(x,fist(),X+s*lerp(24,26,a),Y+lerp(4,8,a),{sx:5.6*s,sy:5.6,rot:s*-.5})}},
    {z:440,x:0,y:0,draw(x,T){const b=T.l(0)>6.6?1:0;cradle(x,92,476,2.5,T,{scarf:b,dir:1})}}] }];

/* ================= Granny's ================= */
/* the mountain with two peaks. X = middle, Y = foot, k 1 = 260 wide. One would have been lonely */
S.elbrus=(x,X,Y,k=1,o={})=>at(x,X,Y,k,g=>{const c=o.col||'#DDE6F2',s=o.sh||'#A9B8D8';const d='M-150 6C-110 -20 -92 -46 -66 -74C-54 -90 -46 -96 -38 -97C-28 -96 -20 -80 -8 -72C2 -82 10 -100 24 -106C38 -108 48 -88 62 -70C84 -44 110 -20 150 6z',p=path(g,d,lin(g,0,-106,0,6,[0,'#FFFFFF'],[.5,c],[1,mix(c,s,.7)]),al(dk(s,.2),.5),.8);
  inside(g,p,()=>{for(const q of['M-38 -97C-34 -76 -46 -60 -36 -44C-30 -34 -44 -20 -30 6H-8C-14 -16 -2 -34 -8 -50C-10 -62 -8 -70 -8 -72C-20 -80 -28 -96 -38 -97z','M24 -106C28 -84 18 -70 30 -52C40 -36 28 -20 44 6H152C110 -20 84 -44 62 -70C48 -88 38 -108 24 -106z'])path(g,q,al(s,.62));for(const q of['M-66 -74q8 14 -2 26t4 30','M-20 -60q-8 14 0 26','M52 -74q-6 18 6 28t0 26','M4 -76q6 16 -2 30t6 26','M84 -40q-4 12 6 22'])soft(g,q,mix(s,'#7E8FBC',.4),2.4,.35);for(const q of['M-44 -90q-12 22 -30 44','M18 -100q-14 22 -14 44'])soft(g,q,'#fff',3,.8);grain(g,-150,-108,300,114,.4)})});
/* her house from the lane. X,Y = middle of the porch step */
S.izba=(x,X,Y,k=1,o={})=>at(x,X,Y,k,g=>{const lit=o.lit||0,sn=o.snow||0,B='#5E9BC4';K.log(g,-62,-66,124,66,{col:'#BE8D5E',size:9.4,ends:'lr',rnd:SN.rng(5)});
  K.brick(g,30,-128,13,40,{col:'#C9694A',rnd:SN.rng(2)});if(sn)rr(g,28.6,-131,16,4,2,'#fff');
  shape(g,'M-78 -62L0 -118L78 -62z',-78,-118,156,56,{col:'#A97A50',lw:.8,tex(){for(let i=0;i<20;i++){g.fillStyle=i%2?'rgba(84,36,24,.2)':'rgba(255,240,205,.16)';g.fillRect(-78+i*8,-118,1.2,60)}}});
  for(const[c,w]of[[dk('#9BA3AE',.45),9],['#9BA3AE',7]])path(g,'M-84 -58L0 -118L84 -58',null,c,w);if(sn)path(g,'M-85 -62L0 -123L85 -62',null,'#F4F7FD',6*sn);path(g,'M-80 -53L0 -110L80 -53',null,B,2.4);
  const w=(a,b,q,h)=>{for(const s of[0,1])K.box(g,s?a+q+1:a-7,b,6,h,{col:B,mat:'paint',r:.6});win(g,a,b,q,h,()=>{fill(g,lit?rad(g,a+q/2,b+h*.6,h*1.1,[0,'#FFF6C6'],[.6,'#FFD27A'],[1,'#E9963F']):lin(g,0,b,0,b+h,[0,'#7E9ABA'],[1,'#BFD3E2']),a,b,q,h)},{col:'#F3EFE4'});if(sn)rr(g,a-4,b+h+1.4,q+8,2.6,1.3,'#fff')};
  w(-46,-44,20,23);w(26,-44,20,23);w(-7,-94,14,14);S.door(g,-10,-46,20,43,{col:B,knob:.84});for(const y of[-3,1])K.box(g,-16-(y>0?4:0),y,32+(y>0?8:0),4.4,{col:'#A97A50',r:.6})});
const pailS=()=>big('pailS',40,46,20,42,g=>{contact(g,0,0,14,3,.45);path(g,'M-12 -18Q-16 -36 0 -37T12 -18',null,'#6E6A78',1.6);for(let i=0;i<9;i++){const a=-8+(i*5.7)%17,b=-20-(i*3.3)%8;el(g,a,b,4.6,4.4,rad(g,a-1.4,b-1.6,6.6,[0,'#FFB09A'],[.4,'#D84B3E'],[1,'#8E1F2A']),INK,.9);path(g,`M${a} ${b-3.6}l1 -2.4`,null,'#5E3A2A',.9)}K.metal(g,-12,-18,24,18,{d:'M-12 -18H12L9.4 0Q0 2 -9.4 0z',col:'#A9B3BE',ink:1,lw:1.2});path(g,'M-11.4 -13H11.4',null,'rgba(60,64,96,.35)',.8)},4);
const fence=(x,Y,h,o={})=>{const c=o.col||'#7FA9C6',n=o.n||24,w=(W+28)/n;const R0=o.gap?[[-M,o.gap[0]],[o.gap[1],W+M]]:[[-M,W+M]];for(const y of[.3,.72])for(const[p,q]of R0)rr(x,p,Y-h*y,q-p,h*.09,1,lin(x,0,Y-h*y,0,Y-h*y+h*.09,[0,lt(c,.2)],[1,dk(c,.25)]),dk(c,.4),.8);for(let i=0;i<n;i++){const X=-M+i*w+1.4;if(o.gap&&X+w/2>o.gap[0]&&X+w/2<o.gap[1])continue;const q=h+((i*7)%3)*1.6,d=`M${X} ${Y}V${Y-q+7}L${X+w*.38} ${Y-q}L${X+w*.76} ${Y-q+7}V${Y}z`;shape(x,d,X,Y-q,w*.76,q,{col:c,side:true,lw:1,grain:.3});if(o.snow)path(x,`M${X-1} ${Y-q+7}L${X+w*.38} ${Y-q-1.6}L${X+w*.76+1} ${Y-q+7}q${-w*.4} -3 ${-w*.76-2} 0z`,'#fff')}};
const gatePost=(x,X,Y,h,o={})=>{contact(x,X,Y,15,4,.5);shape(x,rd(X-9,Y-h,18,h,3),X-9,Y-h,18,h,{col:'#7FA9C6',side:true,lw:1.3});el(x,X,Y-h-8,10,10,rad(x,X-3,Y-h-12,15,[0,'#fff'],[.5,'#9CC0D8'],[1,'#5E86A6']),'#4E7492',1.2);if(o.snow){x.save();x.beginPath();x.rect(X-14,Y-h-24,28,14);x.clip();el(x,X,Y-h-9,11,11,'#fff');x.restore()}};
/* autumn, an apple tree nobody can keep up with */
const appleTree=(x,X,Y,k,o={})=>at(x,X,Y,k,g=>{contact(g,0,0,26,5,.45);shape(g,'M-6 0C-5 -26 -9 -40 -26 -58L-22 -61C-8 -48 -4 -52 -3 -72H2C2 -50 6 -46 24 -62L27 -58C10 -42 5 -26 7 0z',-26,-72,54,72,{col:'#8E6A54',lw:1,tex(){g.fillStyle='#F4F1EA';g.fillRect(-10,-24,20,26)}});const R=SN.rng(o.seed||4);for(let i=0;i<150;i++){const t=R()*TAU,q=Math.sqrt(R()),a=cos(t)*44*q,b=-78+sin(t)*30*q;if(o.snow)K.leaf(g,a,b,5,3.4,{rot:R()*TAU,col:mix('#8E6A54','#B9885E',R()),line:0});else K.leaf(g,a,b,9,6.4,{rot:R()*TAU,col:['#D9803A','#E3A93B','#B9502F','#C9A24A'][i%4],line:al('#7E3A24',.5),lw:.4})}for(let i=0;i<(o.apples==null?15:o.apples);i++){const t=i*2.4,q=.35+((i*7)%6)/9,a=cos(t)*42*q,b=-76+sin(t)*28*q;el(g,a,b,4.4,4.2,rad(g,a-1.4,b-1.6,6.4,[0,'#FFB09A'],[.4,'#D84B3E'],[1,'#8E1F2A']),INK,.8)}});
/* the lane before the gate. o: sky, snow 0..1, lit, gap */
S.lane=(x,o={})=>{const sn=o.snow||0,l=o.line||286;sky(x,o.sky||['#8FC0DE','#CFE3EC','#F9EBCB'],l);if(!sn)for(const c of[[60,60,1.1],[330,40,.8]])cloud(x,...c);S.elbrus(x,o.mx||120,l-28,o.mk||1.25);S.trees(x,[[-6,l-6,34],[26,l-4,24],[378,l-6,36],[404,l-2,30]],sn?'#A9B2CC':'#C98A4A');
  at(x,0,l-30,2.4,g=>sn?K.snow(g,-6,0,172,30,{kind:'field'}):K.grass(g,-6,0,172,30,{col:'#A8A05A',rnd:SN.rng(4)}));if(o.mid)o.mid(x,l);
  at(x,0,l+40,2.4,g=>sn?K.snow(g,-6,0,172,110,{kind:'field',rnd:SN.rng(3)}):K.grass(g,-6,0,172,110,{col:'#9E9652',rnd:SN.rng(5)}));if(sn&&!o.path)return;const g0=o.path||[172,228,110,300],p=path(x,`M${g0[0]} ${l+38}H${g0[1]}L${g0[3]} 474H${g0[2]}z`,lin(x,0,l+38,0,474,sn?[0,'#D3DCEC']:[0,'#C2A07A'],sn?[1,'#EEF2F9']:[1,'#DFC49C']));inside(x,p,()=>grain(x,80,l+30,260,160,.6))};

/* ================= 19. s19 Apples ================= */
const line9=(T,i)=>T.calm?0:sin(T.t*1.6+i)*.006;
Z.s19=[
{ music:'granny',tod:.1,sfx:[[.4,'hen',{v:.5}],[1.6,'thud',{v:.3}]],fx:'leaves',move:{zoom:1.05,at:[200,250]},
  light:{amb:'#FFF4E6',pools:[[200,220,200,'#FFFFFF',.7]],vig:.3},
  back:{paint:[x=>S.lane(x,{mx:112,mk:1.3,mid(g,l){S.izba(g,262,l+34,1.36)}}),x=>{appleTree(x,34,372,1.7);fence(x,352,60,{gap:[142,262]});gatePost(x,140,356,92);gatePost(x,264,356,92)},
    x=>{/* forty, as promised */const P=[];for(let r=0;r<4;r++)for(let i=0;i<14;i++){const X=-4+i*31+(r%2)*15,Y=372+r*27,q=N(330,474,Y);if(X>lerp(158,96,q)&&X<lerp(244,302,q))continue;P.push([X,Y,1+r*.13])}for(const[X,Y,k]of P.slice(0,40))SN.put(x,pailS(),X,Y,{sx:k,sy:k})}]},
  cast:[{who:'zoya',x:204,y:354,k:2.8,dir:-1,anim:'hips',face:T=>T.l(0)>2?'flat':'sly',look:[-.2,.7],z:362},{who:'dashaBack',x:206,y:492,k:2.4,tool:'suitcase',z:468}],
  props:[{z:900,x:0,y:0,draw(x,T){/* and one more */const u=(T.t%3.4)/.7;if(u<1&&!T.calm)SN.put(x,spr('ap1',12,14,6,8,g=>SN.items.O.apple&&at(g,0,4,.62,q=>SN.items.O.apple[4](q))),58,lerp(236,352,u*u),{sx:1.5,sy:1.5})}}] },
{ sfx:[[.8,'sneeze',{v:.4}]],move:{pan:[-8,0],zoom:1.03},
  light:{amb:'#FFF1E2',pools:[[290,240,190,'#FFFFFF',.7]],vig:.32},
  back:{paint:x=>{S.lane(x,{line:210,mx:300,mk:1.2})}},
  cast:[...[['violetta',34,360,2.6,'flat'],['tim',86,352,2.6,'worry'],['gloria',138,356,2.6,'smile'],['max',190,340,2.6,'proud'],['rex',238,360,2.6,'smile'],['ruby',288,340,2.6,'flat']].map(([w,x,y,k,f],i)=>({who:w,x,y,k,dir:1,anim:'idle',t:1+i*.1,face:f,look:[.5,.3],outfit:w==='tim'?{}:{moustache:1,...(w==='rex'?{hat:'beanie',tacheY:2}:{})},shadow:false,z:8})),{who:'biscuit',x:352,y:322,k:2.5,dir:-1,anim:'sit',wear:{moustache:1},shadow:false,z:8},
    {who:'dasha',x:122,y:486,k:3.6,dir:1,anim:'idle',t:easy,outfit:{coat:true},face:T=>T.l(1)>=0?'flat':'calm',look:T=>T.l(1)>1.6?[1,-.1]:T.l(1)>=0?[0,-.6]:[1,0],z:30,shadow:false},{who:'zoya',x:296,y:480,k:3.9,dir:-1,anim:'hips',face:T=>T.l(1)>1?'sly':'think',look:T=>T.l(1)<0?[-1,-.4]:[-.9,.1],z:31}],
  props:[{z:20,x:0,y:0,draw(x){SN.put(x,fenceS(),0,260)}}] },
{ sfx:[[.7,'thud',{v:.4}],[1.4,'thud',{v:.4}]],wait:.5,delay:.7,still:3.6,move:{zoom:1.05,at:[180,300]},
  light:{amb:'#E9D6D2',pools:[[80,170,170,'#FFFFFF',.9],[180,360,190,'#FFF0D8',.95]],vig:.4},
  back:{paint:x=>{room(x,{z:2.4,line:296,wallKind:'log',wall:{col:'#C69664',size:15},floor:{col:'#B5744C'}});at(x,24,58,2.4,g=>S.door(g,0,0,46,99,{frame:'#5E9BC4',open:lin(g,0,0,0,99,[0,'#BFE0EC'],[.7,'#F9EBCB'],[1,'#C9B070'])}));S.elbrus(x,80,262,.36);
      at(x,208,70,2.4,g=>{K.box(g,0,18,66,3.4,{col:'#8E6040',r:1});for(let i=0;i<5;i++)path(g,`M${7+i*13} 21v6q3 3 4 -1`,null,'#6E6A78',1.4)});at(x,236,122,2.2,g=>{item(g,'coat',2,28,1.25);item(g,'scarf',45,12,1)});K.carpet(x,40,398,260,56,{kind:'rug',col:'#7E9460',col2:'#E9D3A8'})}},
  cast:[{who:'gloria',x:36,y:366,k:2.6,dir:1,anim:'idle',t:1,face:'o',look:[1,.3],z:1},{who:'max',x:92,y:372,k:2.5,dir:1,anim:'idle',t:1,face:'o',look:[1,.2],z:2},{who:'rex',x:186,y:426,k:3.5,dir:1,anim:'carry',mv:0,ph:0,face:T=>T.l(0)<1?'worry':'smile',look:[1,-.1],outfit:{shoes:0},z:10},{who:'zoya',x:322,y:434,k:3.6,dir:-1,anim:T=>T.l(0)<2?'point':'hips',face:T=>T.l(0)<2.2?'flat':'proud',look:[-1,.4],z:11}],
  props:[{z:12,x:0,y:0,draw(x){/* his shoes, held like two caught fish */for(const s of[0,1]){x.save();x.translate(184+s*24,330+s*3);x.rotate(.1-s*.2);SN.put(x,shoeB(),0,0,{sx:1.6,sy:1.6});x.restore()}}}] },
{ music:'comic',move:{pan:[9,0],zoom:1.03},gap:.4,
  light:{amb:'#FFF2E2',pools:[[190,230,200,'#FFFFFF',.6]],vig:.3},
  back:{paint:x=>{S.lane(x,{line:236,mx:320,mk:.95,path:[0,400,-60,470],mid(g,l){S.izba(g,70,l+20,.8);S.izba(g,196,l+14,.66);S.izba(g,392,l+24,.86)}});fence(x,322,44,{n:28,col:'#B9A07E'})}},
  cast:[{who:'zoya',x:T=>T.calm?206:lerp(176,232,N(0,9,T.t)),y:430,k:3.4,dir:1,anim:'walk',ph:T=>T.t*3.4,face:'smile',look:[1,0],z:20},
    {who:'guest3',x:330,y:396,k:3,dir:-1,anim:T=>'bow',p:T=>.32+.1*sin(T.t*1.4),face:'calm',z:9},{who:'guest2',x:72,y:392,k:3,dir:1,anim:'wave',face:'calm',z:8},{who:'guest1',x:384,y:440,k:3.1,dir:-1,anim:'salute',face:'calm',z:30},{who:'guest5',x:18,y:446,k:2.9,dir:1,anim:'giggle',face:'calm',z:31}],
  props:[{z:21,x:T=>T.calm?250:lerp(220,276,N(0,9,T.t)),y:392,draw(x){SN.put(x,pailS(),0,10,{sx:.95,sy:.95})}}] }];
const fenceS=()=>big('fence19',432,130,16,20,g=>{g.translate(0,-260);fence(g,372,92,{n:16})},2.2);
const shoeB=()=>spr('shoeB',40,30,14,6,g=>{shape(g,'M-9 -3H4C4 5 9 9 18 11C24 13 24 20 20 20H-10C-12 12 -10 4 -9 -3z',-12,-3,34,23,{col:'#5E4038',ink:1,lw:1.6});shape(g,rd(-11,17,34,4.6,1.6),-11,17,34,4.6,{col:'#3A2A34',ink:1,lw:1.2});path(g,'M4 2l5 -2M5 6l5 -2',null,'#E9D3A8',1.2)});

/* ================= 20. s20 Open wide ================= */
const dentist=()=>big('dchair',170,210,85,196,g=>{contact(g,0,0,52,8,.5);shape(g,rd(-34,-12,68,12,6),-34,-12,68,12,{col:'#8E98A8',ink:1,lw:2});K.metal(g,-8,-44,16,34,{col:'#A9B3BE',ink:1,lw:2});shape(g,rd(-46,-62,96,20,8),-46,-62,96,20,{col:'#6FA39A',ink:1,lw:2.4});shape(g,'M-58 -156C-60 -164 -30 -168 -26 -156L-18 -58H-44z',-60,-166,42,108,{col:'#7FB3A9',ink:1,lw:2.4});shape(g,rd(-66,-186,40,28,11),-66,-186,40,28,{col:'#8FC3B9',ink:1,lw:2.4});shape(g,'M44 -58L74 -14L60 -8L30 -46z',30,-58,44,50,{col:'#6FA39A',ink:1,lw:2.2});K.metal(g,56,-14,30,8,{col:'#A9B3BE',ink:1,lw:2})});
const veranda=(x,o={})=>{room(x,{z:2.4,line:300,wallKind:'boards',wall:{flat:'v',col:'#D9C39C',n:16},floor:{col:'#B98256'}});at(x,26,52,2.4,g=>{win(g,0,0,108,60,()=>{fill(g,lin(g,0,0,0,60,[0,'#A9CBE2'],[1,'#F9EBCB']),0,0,108,60);S.elbrus(g,30,52,.3);S.trees(g,[[96,64,16]],'#D9803A')},{col:'#E9F0F0',bars:'none'});for(let i=1;i<4;i++)K.box(g,i*27-1.2,0,2.4,60,{col:'#DCE8EA',mat:'paint',r:.4});for(let i=0;i<8;i++){const c=['#E4574D','#F2B632','#5E9BC4','#7EB06A'][i%4];x.globalAlpha=.8;rr(g,i*13.5+.8,1,12,9,.6,al(c,.75),'#DCE8EA',1.2);x.globalAlpha=1}})};
Z.s20=[
{ music:'comic',tod:.3,sfx:[[.3,'plate',{v:.3}],[1.8,'babylaugh',{v:0}]],move:{zoom:1.05,at:[200,240]},
  light:{amb:'#EADAD8',pools:[[186,200,150,'#FFFFFF',1],[186,300,180,'#FFF0D8',.8]],glow:[[214,108,70,'#FFE9B0',.5]],vig:.42},
  back:{paint:x=>{veranda(x);at(x,300,404,1,g=>K.box(g,0,-44,80,56,{col:'#F3EBDD',mat:'paint',r:3,shadow:true}))}},
  cast:[{who:'tim',x:176,y:446,k:3.7,dir:1,anim:'sit',sit:true,face:'worry',talk:false,look:[.6,-1],shadow:false,z:20,rot:-.1},{who:'zoya',x:310,y:446,k:3.6,dir:-1,anim:'point',face:'think',look:[-1,-.1],z:30}],
  props:[{z:10,x:182,y:452,draw(x){SN.put(x,dentist(),0,0,{sx:1.32,sy:1.32})}},{z:31,x:240,y:336,draw(x,T){if(T.l(1)>=0||T.calm){/* wider than that */const w=1+.05*sin(T.t*9);x.save();x.translate(-58,-14);x.rotate(-.1);x.scale(.86,.86*w);path(x,'M-13 -7Q0 -16 13 -7Q15 14 0 16Q-15 14 -13 -7z','#7E1F36',INK,3);path(x,'M-9 7Q0 1 9 7Q6 13 0 13Q-6 13 -9 7z','#F08A96');path(x,'M-10 -7.6Q0 -13 10 -7.6L9 -4Q0 -8 -9 -4z','#FFFDF6');x.restore()}/* the little mirror */path(x,'M8 30L-24 -14',null,INK,5);path(x,'M8 30L-24 -14',null,'#D3DCE6',2.6);el(x,-29,-17,8,8,rad(x,-31,-20,10,[0,'#fff'],[1,'#9CC0D8']),INK,1.6)}},
    {z:1,x:262,y:209,draw(x){thing('apple')(x,0,0,1.5);SN.put(x,big('teeth',50,36,25,30,g=>{for(const s of[0,1]){shape(g,s?'M-16 -8Q0 -2 16 -8L14 2Q0 8 -14 2z':'M-16 -12Q0 -6 16 -12L15 -22Q0 -17 -15 -22z',-16,-24,32,26,{col:'#E9808E',ink:1,lw:1.4});for(let i=0;i<6;i++)rr(g,-13+i*4.5,s?-9.4+abs(i-2.5)*-.4:-15+abs(i-2.5)*-.9,4,5.4,1.4,'#FFFDF6',INK,.7)}}),34,0)}}],
  over(x,T){/* the lamp above him has a long memory */SN.put(x,big('dlamp',190,150,70,90,g=>{path(g,'M-40 -90L40 6L84 -4',null,INK,8);path(g,'M-40 -90L40 6L84 -4',null,'#A9B3BE',4.6);el(g,40,6,6,6,'#C9D1DC',INK,2);shape(g,'M74 -14L108 0L98 34Q78 36 66 18z',66,-14,42,48,{col:'#DCE8EA',ink:1,lw:2.2})}),118,56)} },
{ sfx:[[.8,'button']],move:{zoom:1.05,at:[220,250]},still:2.6,
  light:{amb:'#EADAD8',pools:[[200,240,190,'#FFFFFF',.95]],vig:.42},
  back:{paint:x=>at(x,-170,-80,1.5,g=>veranda(g))},
  cast:[{who:'tim',x:116,y:500,k:4.7,dir:1,anim:'idle',t:1.4,face:T=>T.l(0)<1.6?'worry':'joy',look:T=>T.l(0)<1.6?[1,.1]:[1,.6],shadow:false,z:1},{who:'zoya',x:300,y:500,k:4.6,dir:-1,anim:'talk',face:T=>T.l(0)<1.2?'think':'smile',look:[-1,-.3],shadow:false,z:2}],
  props:[{z:3,x:T=>lerp(262,232,io(N(1.2,2.1,T.t))),y:382,draw(x,T){x.rotate(-.5);SN.put(x,hammer(),0,0,{sx:1.7,sy:1.7})}},{z:4,x:T=>lerp(262,232,io(N(1.2,2.1,T.t))),y:382,draw(x){SN.put(x,fist(),-4,2,{sx:-4.8,sy:4.8,rot:.2})}}] },
{ music:'tender',tod:.7,wait:.5,delay:1.2,still:5.2,sfx:[[.3,'thud',{v:.25}],[4.8,'hen']],move:{zoom:1.06,at:[200,240],dur:20},
  light:{amb:'#F2C6B0',pools:[[200,250,220,'#FFE9C8',.95]],glow:[[64,206,150,'#FFC070',.4]],vig:.42},
  back:{paint:[x=>{sky(x,['#F0A07C','#FFCE94','#FFF0C4'],330);x.fillStyle=rad(x,60,216,120,[0,'rgba(255,250,220,1)'],[.2,'rgba(255,230,160,.7)'],[1,'rgba(255,220,150,0)']);x.fillRect(-M,90,260,260);cloud(x,300,80,1.4,'#FFE0B0','#F2A98C',.85);cloud(x,110,50,.9,'#FFE0B0','#F2A98C',.7);S.elbrus(x,316,336,1.05,{col:'#F6D3C4',sh:'#C99AB4'});S.trees(x,[[10,372,50],[60,372,40]],'#B9703A')},
    x=>{/* the ridge, and shingles that wait for him */const p=path(x,'M-14 392L200 330L414 392V474H-14z','#8E98A4');inside(x,p,()=>{for(let j=0;j<9;j++)for(let i=0;i<18;i++){const X=-30+i*27+(j%2)*13,Y=336+j*19+abs(X-190)*.29,c=mix('#A9B1BC','#7E8898',((i*7+j*5)%9)/9);shape(x,`M${X} ${Y}h25v17q-12 6 -25 0z`,X,Y,25,20,{col:c,lw:1,grain:.3})}x.fillStyle=lin(x,0,340,0,474,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.3)']);x.fillRect(-M,330,W+28,150)});path(x,'M-14 390L200 328L414 390',null,'#4E6E8A',12);path(x,'M-14 389L200 327L414 389',null,'#6FA3C2',8);path(x,'M-14 387L200 325L414 387',null,'rgba(255,240,210,.6)',2)}]},
  cast:[{who:'tim',x:T=>lerp(114,132,io(N(1.2,4,T.t))),y:392,k:3.7,dir:1,anim:'sit',sit:true,face:T=>T.t<4.6?(T.l(0)>1?'love':'smile'):'o',look:[1,0],shadow:false,z:10,lean:T=>.7*io(N(2.2,4.4,T.t))},{who:'dasha',x:T=>lerp(290,272,io(N(1.6,4.2,T.t))),y:392,k:3.6,dir:-1,anim:'sit',sit:true,face:T=>T.t<4.6?(T.l(0)>2?'calm':'smile'):'o',look:[-1,0],shadow:false,z:11,lean:T=>.7*io(N(2.4,4.4,T.t))},
    {who:'hen5',x:202,y:T=>T.t<4.4?500:lerp(420,352,out(N(4.4,4.8,T.t))),k:3.4,dir:1,anim:T=>T.t<5.4?'idle':'talk',z:20,shadow:false,look:[0,0],when:T=>T.t>4.4}],
  props:[{z:12,x:0,y:0,draw(x){for(const[a,b,r]of[[274,212,.5],[300,204,-.3],[252,222,.2]])at(x,a,b,1,g=>path(g,'M-9 2L9 -3',null,'#E9C24A',2.6),r)}},{z:9,x:74,y:392,draw(x){x.rotate(-1.2);SN.put(x,hammer(),0,0,{sx:1.2,sy:1.2})}}] }];
const hammer=()=>spr('hammer',30,70,15,40,g=>{shape(g,rd(-3,-30,6,56,2.4),-3,-30,6,56,{col:'#C98B52',ink:1,lw:1.4,side:1});shape(g,'M-12 -36H8Q13 -36 12 -27H-9Q-13 -31 -12 -36z',-12,-37,25,11,{col:'#7E8A9A',ink:1,lw:1.4})});

/* ================= 21. s21 Mugs ================= */
const MUG=['#2FA9AE','#F45F8A','#FFC936','#7EB06A','#C98BD0','#E4574D','#7B9FE0','#F3EBDD'];
const mugC=(i,chip)=>spr('mugC'+i+(chip?'c':''),30,26,14,22,g=>{const c=MUG[i%8];path(g,'M7 -15C15 -17 15 -4 6 -5',null,INK,4.6);path(g,'M7 -15C15 -17 15 -4 6 -5',null,c,2.4);shape(g,chip?'M-9 -19H-6L-4.4 -16.4L-2.6 -19H8.4L7.6 -1Q0 1 -8 -1z':'M-9 -19H8.4L7.6 -1Q0 1 -8 -1z',-9,-19,18,19,{col:c,ink:1,lw:1.2,side:1,tex(){if(i%3===0)path(g,SN.items.brush.heart(-.4,-9,3.4),'#fff6ee');else if(i%3===1)for(let j=0;j<8;j++)el(g,-7+(j*5.3)%15,-16+(j*3.7)%13,1.1,1.1,'#fff6ee');else{g.fillStyle='rgba(255,250,235,.8)';g.fillRect(-10,-13,20,2);g.fillRect(-10,-8,20,2)}}})});
const cup=(x,X,Y,k)=>SN.put(x,spr('goodcup',30,22,14,18,g=>{el(g,0,-1,11,2.4,'#F6F9FF',al('#2E4A78',.8),.9);path(g,'M6 -12C12 -13 11 -5 5 -5',null,'#2E4A78',2.6);path(g,'M6 -12C12 -13 11 -5 5 -5',null,'#F2C777',1.3);shape(g,'M-8 -14H8C8 -6 4 -2 0 -2C-4 -2 -8 -6 -8 -14z',-8,-14,16,12,{col:'#F6F9FF',line:'#2E4A78',lw:1,tex(){g.fillStyle='#3E6AB0';g.fillRect(-9,-11,18,3.4);g.fillStyle='#F2C777';g.fillRect(-9,-14,18,1.2);el(g,0,-9.4,1.7,1.7,'#fff')}})}),X,Y,{sx:k,sy:k});
const cabinet=x=>at(x,34,70,1,g=>{K.box(g,0,0,236,340,{col:'#8E5434',r:6,shadow:true});g.fillStyle=lin(g,0,16,0,216,[0,'#4E3040'],[1,'#7A4A3E']);g.fillRect(16,18,204,196);for(let j=0;j<3;j++){const Y=80+j*64;K.box(g,16,Y,204,5,{col:'#A86A42',r:0});for(let i=0;i<5;i++)cup(g,38+i*40,Y,1.35);if(j)path(g,`M16 ${Y+5}q10 10 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0z`,'#FFFDF6',al('#C9B0A0',.8),.7)}for(let i=0;i<3;i++)K.box(g,12+i*72,230,68,44,{col:'#9A5E3C',r:3,drawers:1});for(let i=0;i<2;i++)K.box(g,12+i*108,282,104,50,{col:'#9A5E3C',r:3,doors:1})});
const pane2=()=>big('cabdoor',110,206,4,4,g=>{g.lineWidth=11;path(g,rd(4,4,94,190,3),null,dk('#A86A42',.45),13);path(g,rd(4,4,94,190,3),null,'#A86A42',10.4);path(g,'M4 1H98',null,'rgba(255,240,205,.5)',1.4);path(g,rd(10,10,82,178,1),'rgba(210,232,244,.2)');path(g,'M18 186L58 12H74L34 186zM44 186L84 12H88L48 186z','rgba(255,255,255,.2)');el(g,92,100,4,4,rad(g,90,98,6,[0,'#FFF3C8'],[1,'#B9822E']),INK,1.2)});
const parlour=(x,o={})=>room(x,{z:2.4,line:o.line||340,wallKind:'log',wall:{col:'#C69664',size:15},floor:{col:'#AE6240'}});
Z.s21=[
{ music:'granny',tod:.9,sfx:[[.5,'plate',{v:.4}]],delay:.7,move:{pan:[7,0],zoom:1.03},
  light:{amb:'#C2A6B2',pools:[[150,170,190,'#FFE3BC',1],[300,300,170,'#FFE9CC',.95]],glow:[[150,170,140,'#FF9A45',.2]],vig:.45},
  back:{paint:x=>{parlour(x,{line:352});cabinet(x);at(x,298,54,2.4,g=>K.frame(g,0,0,30,24,{pic:'hills'}))}},
  cast:[{who:'zoya',x:152,y:440,k:3.8,dir:1,anim:T=>T.l(1)>=0?'hips':'talk',face:T=>T.l(1)>=0?'think':'proud',look:[1,-.2],z:10},{who:'gloria',x:314,y:442,k:3.5,dir:-1,anim:'idle',face:T=>T.l(1)<0?'smile':T.l(1)<1.4?'worry':'sad',look:T=>T.l(1)<0?[-.8,-.8]:[-1,.1],z:11}],
  props:[{z:1,x:0,y:0,draw(x,T){/* the door closes on them; there is glass, one may look */const u=T.calm?1:io(N(.2,1.1,T.t));SN.put(x,pane2(),152,84,{});x.save();x.translate(50,84);x.scale(lerp(.25,1,u),1);SN.put(x,pane2(),0,0);x.restore()}}] },
{ sfx:[[.6,'cup'],[1,'pour',{v:.4}]],delay:.8,wait:.5,still:4,move:{zoom:1.06,at:[200,300],dur:18},
  light:{amb:'#A98CA4',pools:[[200,230,250,'#FFDCA8',1],[200,250,130,'#FFFFFF',.55],[200,420,190,'#FFE3BC',.8]],glow:[[200,70,120,'#FF9A45',.4],[200,84,30,'#FFF0C8',.7]],vig:.48},
  back:{paint:x=>{parlour(x,{line:300});at(x,34,24,2.4,g=>K.carpet(g,0,0,96,66,{kind:'rug',col:'#A63A3F',col2:'#E9C98A'}));at(x,306,40,2.4,g=>win(g,0,0,34,42,()=>{fill(g,lin(g,0,0,0,42,[0,'#2C3670'],[1,'#7A6FAE']),0,0,34,42);S.elbrus(g,16,40,.13,{col:'#8E9AD0',sh:'#5E6AA8'})},{curtain:'#F3EBDD'}));at(x,200,-14,2.4,g=>K.lamp(g,-23,0,46,44,{kind:'pendant',col:'#F0A95E',col2:'#A87632'}))}},
  cast:[...[['rex',40,396,2.8,1,'joy'],['ruby',104,398,2.6,1,'smile'],['tim',312,394,2.75,-1,'smile'],['violetta',368,396,2.75,-1,'calm'],['max',258,404,2.65,-1,'joy']].map(([w,x,y,k,d,f],i)=>({who:w,x,y,k,dir:d,anim:'sit',sit:true,face:f,look:[d*.6,.5],shadow:false,z:i+1})),
    {who:'gloria',x:182,y:434,k:3.35,dir:1,anim:T=>'clap',t:T=>.04+.006*sin(T.t*2),face:T=>T.t<1.5?'worry':T.l(0)<1.4?'smile':'calm',look:T=>T.t<1.8?[1,.3]:[.2,.9],shadow:false,z:8}],
  props:[{z:20,x:0,y:0,draw(x){SN.put(x,big('cloth21',440,130,20,20,g=>{shape(g,'M-20 14Q200 -14 420 14V120H-20z',-20,-4,440,120,{col:'#F6EEDC',lw:1.6,tex(){for(let i=0;i<14;i++)soft(g,`M${i*32} 24q4 40 -4 90`,'#C9B0AC',5,.35);path(g,'M-20 24Q200 -4 420 24',null,'#C9525E',3);path(g,'M-20 32Q200 4 420 32',null,'#C9525E',1.2)}})},2),0,374)}},
    {z:21,x:0,y:0,draw(x){for(const[i,a,b]of[[5,46,404],[1,104,398],[2,262,398],[3,314,402],[4,372,408]])SN.put(x,mugC(i),a,b,{sx:1.5,sy:1.5});thing('pies')(x,118,440,2.2);thing('jam')(x,44,440,1.8)}},
    /* it slides across the table and stops before her */{z:22,x:T=>T.calm?198:lerp(318,198,out(N(.3,1.4,T.t))),y:T=>T.calm?398:lerp(430,398,out(N(.3,1.4,T.t))),draw(x,T){SN.put(x,mugC(6),0,0,{sx:2,sy:2});steam(x,0,-36,T,1,.7)}},{z:30,x:0,y:0,draw(x,T){SN.cast.draw(x,'zoya',340,520,{k:3.6,dir:-1,anim:'point',t:T.t+1,face:'smile',look:[-1,.1],shadow:false,talk:T.line===0})}}] }];

/* ================= 22. s22 The prompter ================= */
/* a whitewashed wall on purpose: there are shadows on it, and shadows do not forget who they were */
const nightKitchen=(x,o={})=>{room(x,{z:2.4,line:o.line||330,wall:{col:'#EFE6D8',motif:'none',rail:0,skirt:0},floor:{col:'#A65E3E'}});if(o.win!==0)at(x,o.win||22,46,2.4,g=>win(g,0,0,36,42,()=>{fill(g,lin(g,0,0,0,42,[0,'#26306E'],[1,'#6A66AE']),0,0,36,42);moon(g,25,12,4.4);for(const[a,b]of[[8,9],[13,20],[30,28],[18,6]])el(g,a,b,.6,.6,'#FFF6D8');S.elbrus(g,16,41,.13,{col:'#9AA6DA',sh:'#5E6AA8'})},{curtain:'#D98A8A'}))};
const shade=(k,w,h,ax,ay,f)=>big('sh'+k,w,h,ax,ay,g=>{f(g);g.globalCompositeOperation='source-in';g.fillStyle='#5A3A6E';g.fillRect(-ax,-ay,w,h);g.globalCompositeOperation='source-over'},.9);
const princess=()=>shade('princess',220,260,110,250,g=>SN.cast.draw(g,'gloria',0,0,{k:3.4,t:1,shadow:false,face:'smile',outfit:{hat:'crown'},id:'shg'}));
const oak=()=>shade('oak',300,330,150,320,g=>S.tree(g,0,0,3.1,'smile',null,{}));
/* the board with its little moons */
const board=()=>big('dboard',260,90,130,20,g=>{shape(g,'M-108 0H108L124 52H-124z',-124,0,248,52,{col:'#D9A872',ink:1,lw:2,tex(){K.fibres(g,-124,0,248,52,SN.rng(5),'h',.14);for(let i=0;i<60;i++)el(g,-116+(i*37.3)%232,3+(i*17.7)%46,2+i%3,1+i%2*.6,'rgba(255,255,255,.55)')}});shape(g,'M-124 52H124V60H-124z',-124,52,248,8,{col:'#B98252',ink:1,lw:2});for(let j=0;j<3;j++)for(let i=0;i<7+j;i++)at(g,-84+i*(24+j*1)-j*6,20+j*15,1,q=>SN.items.O.dumpling[4](q))});
const tableTop=()=>big('ttop',440,110,20,10,g=>{shape(g,rd(-30,0,460,130,6),-30,0,460,130,{col:'#C08A56',lw:2.4,tex(){K.fibres(g,-30,0,460,110,SN.rng(6),'h',.16);for(let i=0;i<90;i++)el(g,(i*47.3)%410,6+(i*23.1)%92,2+i%4,1+i%3*.5,'rgba(255,255,255,.4)')}})},2);
const flour=(x,l)=>{for(const[a,b,r]of l)SN.put(x,spr('fl',20,20,10,10,g=>{g.fillStyle=rad(g,0,0,10,[0,'rgba(255,255,255,.95)'],[.6,'rgba(255,255,255,.6)'],[1,'rgba(255,255,255,0)']);g.fillRect(-10,-10,20,20)}),a,b,{sx:r/10,sy:r/12})};
const L22={amb:'#7A72A6',pools:[[200,190,230,'#FFD9A8',1],[200,230,130,'#FFF4DC',.8],[200,410,200,'#FFCB90',.8]],glow:[[200,64,110,'#FF9A45',.42],[200,82,26,'#FFF0C8',.75]],vig:.52};
const lampK=x=>at(x,200,-14,2.4,g=>K.lamp(g,-20,0,40,42,{kind:'pendant',col:'#6FA39A',col2:'#A87632'}));
Z.s22=[
{ music:'tender',tod:1,delay:1.2,sfx:[[.3,'tick',{v:.3}],[1,'thud',{v:.15}]],move:{zoom:1.04,at:[200,300]},
  light:L22,back:{paint:x=>{nightKitchen(x);at(x,306,86,2.4,g=>K.shelf(g,0,0,34,42,{rows:2,fill:true}));lampK(x)}},
  cast:[{who:'violetta',x:130,y:434,k:3.6,dir:1,anim:'clap',t:T=>.05+.012*sin(T.t*3),face:T=>T.l(1)>.6?'smile':T.l(0)>1.2?'flat':'calm',look:T=>T.l(0)>.4?[.7,.4]:[.2,1],shadow:false,z:1},{who:'gloria',x:270,y:434,k:3.6,dir:-1,anim:'clap',t:T=>.05+.012*sin(T.t*3+2),face:T=>T.l(1)>.6?'smile':'calm',look:T=>T.l(1)>0?[-.8,.2]:[-.2,1],shadow:false,z:1}],
  props:[{z:5,x:0,y:0,draw(x){SN.put(x,tableTop(),0,372);SN.put(x,board(),200,384)}},{z:6,x:0,y:0,draw(x){flour(x,[[136,302,7],[262,250,8],[284,300,6],[104,316,6]]);for(const[a,b]of[[128,362],[272,362]])at(x,a,b+12,2,g=>SN.put(g,spr('dmp1',22,16,11,13,q=>SN.items.O.dumpling[4](q)),0,0))}}] },
{ delay:1,wait:1,still:5.4,sfx:[[.5,'tick',{v:.3}]],move:{zoom:1.06,at:[200,180],dur:20},
  light:{amb:'#7A72A6',pools:[[200,230,280,'#FFDDB0',1],[200,200,160,'#FFF4DC',.75],[200,420,170,'#FFCB90',.75]],vig:.5},
  back:{paint:x=>nightKitchen(x,{line:400,win:0})},
  live(x,T){/* thrown by the lamp, trembling a little with it */const s=sin(T.t*1.1)*.006;x.globalAlpha=.5;SN.put(x,oak(),104,372,{rot:s,sx:.98,sy:.98});x.globalAlpha=.52;SN.put(x,princess(),286,384,{rot:-s,sx:-1.12,sy:1.12});x.globalAlpha=1},
  cast:[{who:'violetta',x:112,y:506,k:2.9,dir:1,anim:'clap',t:.05,face:T=>T.l(1)>.4?'sad':'proud',look:T=>T.l(1)>.4?[.9,-.1]:[.2,.9],shadow:false,z:1},{who:'gloria',x:290,y:506,k:2.9,dir:-1,anim:'clap',t:.05,face:T=>T.l(1)>=0?'sad':'calm',look:T=>T.l(1)>1.6?[-1,-.1]:[-.2,1],shadow:false,z:1}],
  props:[{z:5,x:0,y:0,draw(x){SN.put(x,tableTop(),0,446)}}] },
{ delay:.8,gap:.9,still:4.4,move:{zoom:1.05,at:[200,250],dur:16},
  light:{amb:'#7A72A6',pools:[[200,240,240,'#FFD9A8',1],[200,260,150,'#FFF4DC',.75]],glow:[[200,-10,120,'#FF9A45',.35]],vig:.55},
  back:{paint:x=>nightKitchen(x,{line:470,win:250})},
  cast:[{who:'violetta',x:122,y:560,k:5.6,dir:1,anim:'idle',t:1,face:T=>T.l(1)>=0?'smile':T.l(0)<1.2?'flat':'sad',look:T=>T.l(0)<1?[.2,1]:[1,-.1],shadow:false},{who:'gloria',x:302,y:566,k:5.5,dir:-1,anim:'clap',t:.05,face:T=>T.l(1)<0?'sad':'worry',look:[-1,0],shadow:false}],
  props:[{z:600,x:0,y:0,draw(x){flour(x,[[150,344,11],[322,310,12],[262,372,9]])}}] },
{ delay:1,wait:1,still:3.8,sfx:[[3.6,'thud',{v:.15}]],move:{zoom:1.05,at:[200,260],dur:18},
  light:L22,back:{paint:x=>{nightKitchen(x);lampK(x)}},
  cast:[{who:'violetta',x:142,y:466,k:4.2,dir:1,anim:'idle',t:1,face:T=>T.l(0)>1.8?'smile':'proud',look:[.4,.8],shadow:false,z:1},{who:'gloria',x:T=>lerp(290,272,io(N(2,3.4,T.t))),y:472,k:4.1,dir:-1,anim:'clap',t:.05,face:T=>T.t>3.2?'calm':'smile',look:[-1,.2],shadow:false,z:2,rot:T=>-.15*io(N(2,3.4,T.t))}],
  props:[{z:5,x:0,y:0,draw(x){SN.put(x,tableTop(),0,396);SN.put(x,board(),200,408);flour(x,[[206,300,8],[132,342,8]])}},{z:3,x:0,y:0,draw(x,T){/* a leaf. Nobody knows from where */const u=T.calm?1:N(2.6,6,T.t);SN.put(x,spr('leafg2',16,14,8,7,g=>path(g,'M-7 0Q-2 -6 6 -1Q2 5 -7 0z','#8FBF6A','#4F7A3A',.8)),146+sin(u*7)*24*(1-u),lerp(60,213,u),{sx:1.7,sy:1.7,rot:.5+sin(u*8)*(1-u),a:u>0?1:0})}}] }];

/* ================= 23. s23 First row =================
   A village hall: one lamp, one girl. Nothing else is lit until the snow. */
S.club=(x,o={})=>S.stage(x,{col:o.col||'#8E3A44',line:o.line||318,wing:o.wing||66,top:o.top,dark:o.dark||'#2C3668',dark2:o.dark2||'#5E6AA0',floor:'#A87850',scene(g){const l=o.line||318;/* a forest out of boxes that once held a refrigerator */for(const[a,h,c]of[[70,170,'#3E6A5E'],[120,130,'#4F7E6A'],[330,176,'#3E6A5E'],[284,134,'#4F7E6A'],[200,104,'#5E8E7A']]){for(let j=0;j<3;j++)shape(g,`M${a} ${l-h+j*h*.22}L${a+h*(.16+j*.07)} ${l-h*.62+j*h*.24}H${a-h*(.16+j*.07)}z`,a-40,l-h,80,h,{col:c,lw:1.3});rr(g,a-5,l-h*.16,10,h*.16,0,'#8E6A4A',dk('#8E6A4A',.4),1)}for(const[a,b]of[[150,60],[212,90],[262,54],[176,120],[246,130]]){path(g,`M${a} -14V${b}`,null,'rgba(230,234,250,.4)',.8);path(g,star(a,b,8,.42,6),'#F2F5FC','#A9B3D0',.9)}}});
/* wings made of a lace curtain and wire, and a crown that has seen better kings */
const wingS=()=>big('wingS',120,80,60,44,g=>{for(const s of[-1,1]){shape(g,`M0 0C${s*14} -40 ${s*52} -44 ${s*54} -20C${s*54} -4 ${s*32} 4 0 4C${s*24} 8 ${s*36} 18 ${s*26} 28C${s*14} 32 ${s*4} 18 0 6z`,s>0?0:-56,-42,56,72,{col:'#F4F6FC',ink:1,lw:1.8,tex(){for(let i=0;i<16;i++)el(g,s*(8+(i*11)%44),-34+(i*13)%56,2.2,2.2,null,'rgba(140,150,190,.55)',.8);path(g,`M0 0Q${s*24} -20 ${s*50} -22`,null,'rgba(120,130,170,.6)',1.2)}})}},3);
const ruby=(X,Y,k,o={})=>({who:'ruby',x:X,y:Y,k,shadow:true,outfit:{hat:'crown'},...o});
const wings=(X,Y,k,z,T0)=>({z,x:X,y:Y,draw(x,T){const f=1+.03*sin(T.t*3);SN.put(x,wingS(),0,0,{sx:k*f,sy:k,rot:T0?T0(T):0})}});
const heads=(x,l,c='#1A1636')=>{for(const[a,b,r,h]of l){el(x,a,b,r,r*1.12,c);el(x,a,b+r*2,r*1.7,r*1.4,c);if(h==='bun')el(x,a,b-r*1.2,r*.44,r*.44,c);else if(h==='cap'){rr(x,a-r*1.05,b-r*1.1,r*2.1,r*.7,r*.3,c);}else if(h==='scarf')path(x,`M${a-r} ${b}Q${a} ${b-r*1.9} ${a+r} ${b}l${r*.7} ${r*.7}l${-r*.9} ${-r*.1}z`,c);else if(h==='wave')path(x,`M${a-r} ${b-r*.3}C${a-r} ${b-r*1.8} ${a+r*1.3} ${b-r*1.7} ${a+r*1.3} ${b}Q${a+r*1.5} ${b+r*1.4} ${a+r*.6} ${b+r*1.6}z`,c);else if(h==='spike'){let d='';for(let i=0;i<9;i++){const q=-PI+i*PI/8;d+=(i?'L':'M')+(a+cos(q)*r*1.5)+' '+(b+sin(q)*r*1.5)+'L'+(a+cos(q+.2)*r)+' '+(b+sin(q+.2)*r)}path(x,d+'z',c)}}};
Z.s23=[
{ music:'hush',tod:1,delay:1.4,gap:.8,wait:1.2,still:4,sfx:[[.2,'thud',{v:.2}]],move:{zoom:1.08,at:[200,270],dur:20},
  light:{amb:'#5A5490',pools:[[204,280,100,'#FFF4DC',1],[204,352,90,'#FFE9C4',.95]],glow:[[204,280,90,'#FFE9B0',.14]],vig:.6},
  back:{paint:[x=>S.club(x),x=>beam(x,204,-20,18,204,372,130,'#FFF3D0',.42)]},
  cast:[ruby(204,364,2.35,{dir:1,anim:'clap',t:.05,face:T=>T.t<1?'smile':'worry',look:T=>T.t%3<1.6?[.8,.4]:[-.8,.4],z:3})],
  props:[{z:1,x:0,y:0,draw(x,T){S.tree(x,302,344,1.55,T.l(1)>=0?'worry':'calm',T,{look:[-1,.2]})}},wings(204,308,.86,2)],
  front(x){heads(x,[[36,414,20],[92,424,21,'spike'],[150,416,22],[206,420,21,'wave'],[262,424,20,'scarf'],[318,414,22,'bun'],[372,424,21,'cap'],[8,456,24,'scarf'],[72,466,25,'cap'],[138,462,24,'bun'],[210,468,25],[284,462,24,'cap'],[350,466,25,'scarf']])} },
{ delay:1.2,wait:1,still:2.8,sfx:[[.9,'breath',{v:.5}]],move:{pan:[7,0],zoom:1.04,at:[200,230]},
  light:{amb:'#6660A0',pools:[[130,290,150,'#FFF4DC',1],[262,230,120,'#FFE3BC',.9]],vig:.58},
  back:{paint:[x=>at(x,-90,-120,1.45,g=>S.club(g)),x=>beam(x,130,-20,60,130,474,240,'#FFF3D0',.34)]},
  cast:[ruby(122,480,4.9,{dir:1,anim:'clap',t:.05,face:T=>T.l(0)<.6?'worry':T.l(0)<1.6?'o':'smile',look:T=>T.l(0)<.4?[0,.6]:T.l(0)<1.8?[1,-.1]:[0,-.1],shadow:false,z:5})],
  props:[wings(122,356,1.75,4),{z:3,x:0,y:0,draw(x,T){const u=T.calm?1:io(N(.3,1.3,T.t));S.tree(x,lerp(334,322,u),470,4.3,T.l(0)>=0&&T.line>=0?'talk':'smile',T,{look:[-1,.3],rot:lerp(0,-.17,u),talk:T.line===0})}}] },
{ music:'triumph',wait:1.4,still:3.2,sfx:[[.2,'sparkle',{v:.5}],[1.4,'clap',{v:.3}]],move:{zoom:1.05,at:[200,260],dur:16},
  light:{amb:'#8E92CC',pools:[[200,270,230,'#F4F8FF',1],[200,380,170,'#FFF6E6',.9]],glow:[[200,190,190,'#C8D8FF',.2]],vig:.45},
  back:{paint:[x=>S.club(x,{dark:'#4A5AA0',dark2:'#A9BCE4'}),x=>{beam(x,200,-20,60,200,440,330,'#F0F6FF',.5);el(x,200,404,130,28,'rgba(255,255,255,.3)')}]},
  cast:[ruby(T=>200+(T.calm?0:sin(T.t*1.1)*26),T=>404,3.7,{dir:1,anim:'dance',face:'joy',z:5})],
  props:[{...wings(0,0,1.32,4,T=>.1*sin(T.t*5.6)),x:T=>200+(T.calm?0:sin(T.t*1.1)*26)+3*sin(T.t*5.6)*3.4,y:T=>310-abs(cos(T.t*5.6))*8},{z:2,x:0,y:0,draw(x,T){S.tree(x,322,352,1.7,'love',T,{look:[-1,0]})}}],
  over(x,T){/* one sack of cut-up letters, and somebody on the ladder with it */const s=spr('psnow',12,10,6,5,g=>{shape(g,'M-4 -3L3 -4L4 2L-2 4z',-4,-4,8,8,{col:'#fff',lw:.5,line:'#A9B3D0',grain:0});path(g,'M-2 0l4 -1',null,'rgba(90,110,170,.6)',.5)});for(let i=0;i<70;i++){const v=.09+(i%5)*.022,u=((i*.6180339+T.t*v)%1),a=i*2.4+T.t*1.2,X=((i*83.7)%440)-20,sw=sin(T.t*1.1+i)*14+(1-u)*0,near=i%6===0?2:1;SN.put(x,s,X+sw,-14+u*496,{rot:a,sy:cos(T.t*3+i)*near,sx:near,a:.95})}} },
{ music:'tender',style:'note',delay:1.3,wait:1.2,still:2.8,sfx:[[.3,'clap'],[1.1,'beep',{v:.35}],[4.2,'thud',{v:.25}]],move:{zoom:1.05,at:[200,280],dur:18},
  light:{amb:'#6A649C',pools:[[200,200,250,'#E6ECFF',.95],[200,300,150,'#FFF4E6',.9]],vig:.58},
  back:{paint:x=>{fill(x,lin(x,0,-M,0,474,[0,'#2E2850'],[1,'#5A4A6E']));for(let j=0;j<3;j++)for(let i=0;i<7;i++){const X=10+i*64+(j%2)*32,Y=110+j*46,r=20+j*3,c=mix('#3A3260','#4E4474',j/2);el(x,X,Y,r,r*1.1,c);el(x,X,Y+r*1.9,r*1.6,r*1.3,c);if((i+j)%3===0)rr(x,X-r,Y-r*1.2,2*r,r*.7,4,c)}at(x,0,0,1,g=>{for(let i=0;i<4;i++)K.box(g,-6+i*106,268,96,170,{col:'#8E5434',r:10})})}},
  cast:[{who:'rex',x:78,y:462,k:3.6,dir:1,anim:'sit',sit:true,face:'cry',shadow:false,z:2,t:T=>T.t},{who:'max',x:326,y:462,k:3.4,dir:-1,anim:'cheer',t:T=>T.calm?0:T.t,sit:true,face:'joy',shadow:false,z:2},{who:'gloria',x:200,y:474,k:4.3,dir:1,anim:T=>T.t<3.7||T.t>4.9?'clap':'sit',t:T=>T.t<3.7||T.t>4.9?T.t*.5:1,sit:true,face:T=>T.t>1.5&&T.t<4.2?(T.t<2.4?'sad':'smile'):'smile',look:T=>T.t>1.5&&T.t<2.5?[.1,1]:[0,-.3],shadow:false,z:5}],
  props:[{z:6,x:206,y:384,draw(x,T){const u=T.calm?0:N(3.8,4.3,T.t),on=u<.5&&T.t>1;x.rotate(-.12);x.scale(1,abs(cos(u*PI))||.02);SN.put(x,phoneS(u<.5?(on?1:0):2),0,0,{sx:1.55,sy:1.55});if(on){x.globalCompositeOperation='screen';x.globalAlpha=.3;SN.put(x,K.glow(64,'#8FC4FF'),0,-6,{sx:1.6,sy:1.5});x.globalAlpha=1;x.globalCompositeOperation='source-over'}x.rotate(.1);for(const q of[-1,1])SN.put(x,fist(),q*31,-2,{sx:-4.2*q,sy:4.2,rot:q*.25})}}],
  over(x,T){/* she does not notice that she is crying, which for her is new */for(let i=0;i<2;i++){const u=((T.t*.42+i*.5)%1);SN.put(x,dropS(),200+(i?25:-19)+(i?1:-1)*u*4,274+u*44,{sx:1.5,sy:1.5,a:min(1,u*5)*(1-u*u)})}} },
{ music:'hush',delay:1.4,wait:1.4,still:5.6,sfx:[[.6,'fabric',{v:.4}]],move:{zoom:1.05,at:[210,290],dur:22},
  light:{amb:'#6C669E',pools:[[262,190,190,'#FFD9A0',1],[210,310,160,'#FFE9C8',.95]],glow:[[318,100,80,'#FF9A45',.6],[318,100,20,'#FFF0C8',.9]],vig:.58},
  back:{paint:x=>{fill(x,lin(x,0,-M,0,340,[0,'#3A3258'],[1,'#6E5874']));at(x,0,0,2.4,g=>K.boards(g,-6,138,172,60,{col:'#9A6E4E',n:12,rnd:SN.rng(43)}));/* the wrong side of the scenery */for(const[a,w,h]of[[-14,96,250],[96,70,190]]){shape(x,rd(a,338-h,w,h,2),a,338-h,w,h,{col:'#B9A48A',lw:1.6});path(x,`M${a+6} ${344-h}L${a+w-6} 332M${a+w-6} ${344-h}L${a+6} 332`,null,'#8E6A4E',6);path(x,rd(a+3,341-h,w-6,h-6,1),null,'#A07C5A',6)}for(let i=0;i<4;i++){path(x,`M${196+i*20} -14V${230+i*13}`,null,'#8E7A64',3);path(x,`M${196+i*20} ${230+i*13}q-7 10 0 16q7 -6 0 -16`,null,'#8E7A64',3)}
      /* the curtain, and a slit of the other world */path(x,'M356 -14H414V350H362Q350 180 356 -14z',lin(x,350,0,414,0,[0,'#6E2A38'],[.5,'#9A4452'],[1,'#5E2030']),'#3E1626',1.6);path(x,'M356 -14Q350 180 362 350L352 350Q340 180 350 -14z','rgba(255,244,214,.85)');at(x,318,-14,1,g=>path(g,'M0 0V96',null,'#2A2040',2));at(x,318,82,2.2,g=>K.lamp(g,-5,-6,10,18,{kind:'bulb'}));K.box(x,186,346,92,64,{col:'#A8764E',r:3,shadow:true});path(x,'M190 352L274 406M274 352L190 406',null,'rgba(70,30,20,.3)',4)}},
  cast:[ruby(236,424,3.7,{dir:-1,anim:'sit',sit:true,face:T=>T.l(0)<0?'calm':T.l(0)<2.2?'flat':'sad',look:T=>T.l(0)<0?[-.6,.8]:T.l(0)<2.2?[-.8,.3]:[.7,.9],outfit:{},shadow:false,z:5}),{who:'dasha',x:118,y:438,k:3.8,dir:1,anim:'kneel',t:T=>T.l(0)<3?T.t*.4:1.2,face:T=>T.l(0)<.8?'calm':T.l(0)<2.6?'flat':'sad',look:T=>T.l(0)<2.6?[1,.4]:[.1,1],z:6}],
  props:[wings(240,336,1.3,4),{z:7,x:322,y:420,draw(x){x.rotate(.3);SN.put(x,big('crownS',50,44,25,38,g=>at(g,0,0,1.6,q=>SN.items.O.crown[4](q))),0,0,{sx:1.2,sy:1.2})}}],
 }];
const phoneS=n=>spr('phoneS'+n,40,62,20,31,g=>{shape(g,rd(-14,-25,28,50,5),-14,-25,28,50,{col:n===2?'#D8344F':'#2E2850',ink:1,lw:2});if(n===2){path(g,star(0,-4,7),'#F2C777',INK,1);return}path(g,rd(-11,-21,22,41,2),n?'#EAF4FF':'#1A1636');if(n){/* from the studio: a clapperboard, two lines and a clock */rr(g,-7,-15,14,10,1,'#3A2A5E',INK,.8);g.save();g.translate(-7,-16);g.rotate(-.22);rr(g,0,-3,14.4,3.4,.6,'#FFFDF4',INK,.8);for(let i=0;i<3;i++)path(g,`M${2+i*4.4} -3l-1.6 3.4h2.4l1.6 -3.4z`,'#3A2A5E');g.restore();path(g,star(0,-10,3.2),'#F2C777');rr(g,-9,-1,18,13,3,'#8FC4F0');rr(g,-7,2,13,1.8,.6,'#fff');rr(g,-7,6,8,1.8,.6,'#fff');el(g,5.6,7,3.4,3.4,'#fff','#E4475D',1);path(g,'M5.6 5V7h1.6',null,'#E4475D',.8)}});

/* ================= 24. s24 The door frame ================= */
const nm=(a,b)=>ru()?a:b;
/* the post: whitewashed so many times that its edges are round. notches: [y, text, pencil] */
const postOf=(x,X,w,list,o={})=>{shape(x,rd(X,-20,w,o.h||418,5),X,-20,w,o.h||418,{col:'#EFE6D6',side:true,lw:1.8,line:'#9A8672',tex(){for(let i=0;i<7;i++)soft(x,`M${X+w*(.1+i*.13)} -20q${(i%3-1)*4} 220 0 460`,i%2?'#C9B8A0':'#fff',2,.35)}});for(const[y,s,c]of list){path(x,`M${X-1} ${y+1.4}H${X+w*.42}`,null,'rgba(255,255,255,.9)',2);path(x,`M${X-1} ${y}H${X+w*.42}`,null,c||'#6E4A3A',2.6);pen(x,s,X+w*.48,y+5,o.size||19,c||'#6E4A3A',-.03,'left')}};
/* who she was: only light. A child on tiptoe who hopes nobody looks at her feet */
const ghost=()=>big('ghost',200,200,100,180,g=>{SN.cast.draw(g,'dasha',0,-5,{k:2.35,dir:1,t:1,anim:'hang',face:'proud',look:[0,-1],shadow:false,id:'ghost',outfit:{kerchief:'daisies'}});g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,240,205,.5)';g.fillRect(-100,-180,200,200);g.globalCompositeOperation='source-over'},2);
/* what hangs on Granny's wall: Dasha at five, without a front tooth */
const littleD=(g,X,Y,w,h)=>{g.fillStyle=lin(g,0,Y,0,Y+h,[0,'#BFE0E8'],[.7,'#F6EBC8'],[1,'#A9C98A']);g.fillRect(X,Y,w,h);SN.cast.draw(g,'dasha',X+w/2-.6,Y+h*.5+29.6,{k:.68,dir:1,t:1.2,anim:'clap',face:'joy',shadow:false,look:[0,0],id:'little',outfit:{kerchief:'daisies'}});rr(g,X+w/2+.5,Y+h*.5+4.5,1.3,1.1,.1,'#7c1f3c')};
const pencil=()=>spr('pencil',44,12,6,6,g=>{shape(g,'M-4 -3H28L36 0L28 3H-4z',-4,-3,40,6,{col:'#F2B632',ink:1,lw:1.3});path(g,'M31 -1.6L36 0L31 1.6z',INK);rr(g,-5,-3,5,6,1,'#E4668E',INK,1)});
Z.s24=[
{ music:'granny',tod:.7,delay:1,wait:.6,still:4.4,move:{zoom:1.05,at:[200,270],dur:18},
  light:{amb:'#E0B4A2',pools:[[206,250,180,'#FFF0CC',1],[206,340,120,'#FFFFFF',.7]],vig:.46},
  back:{paint:x=>{parlour(x,{line:392});at(x,18,60,2.4,g=>K.frame(g,0,0,26,32,{pic:littleD}));x.fillStyle=lin(x,232,0,414,0,[0,'#8E6A5E'],[1,'#5E4450']);x.fillRect(240,-M,180,406);/* a room behind, with a stove that is lit */x.fillStyle=rad(x,372,320,150,[0,'rgba(255,170,90,.7)'],[1,'rgba(255,170,90,0)']);x.fillRect(240,150,180,240);pane(x,60,396,120,70,-.8,'#FFE0A0',.6,3,1);
      postOf(x,186,54,[[334,nm('4 года','age 4')],[309,nm('5 лет','age 5')],[279,nm('6 лет','age 6')]])}},
  live(x,T){const u=T.calm?.62:.62*io(N(.8,2.4,T.t));x.save();x.beginPath();x.rect(-M,-M,206,H+28);x.clip();x.globalAlpha=u;SN.put(x,ghost(),150,430+sin(T.t*3.2)*1.2);x.globalAlpha=1;x.restore()},
  cast:[{who:'zoya',x:322,y:444,k:3.7,dir:-1,anim:T=>T.l(0)>2.8?'hips':'point',face:T=>T.l(0)>2.6?'sly':'smile',look:T=>T.l(0)>2.4?[-1,.5]:[-1,-.1],z:10},{who:'dasha',x:58,y:452,k:3.1,dir:1,anim:'idle',t:easy,face:T=>T.l(0)>2.6?'joy':'smile',look:[1,.1],z:11}] },
{ music:'comic',tod:.7,delay:.5,sfx:[[.5,'step_wood'],[1.6,'giggle']],move:{pan:[-6,0],zoom:1.04},
  light:{amb:'#E0B4A2',pools:[[170,260,210,'#FFF0CC',1],[180,240,110,'#FFFFFF',.6]],vig:.42},
  back:{paint:x=>{parlour(x,{line:392});x.fillStyle=lin(x,232,0,414,0,[0,'#8E6A5E'],[1,'#5E4450']);x.fillRect(214,-M,206,406);pane(x,60,396,120,70,-.8,'#FFE0A0',.6,3,1);
      postOf(x,172,54,[[334,nm('4 года','age 4')],[309,nm('5 лет','age 5')],[279,nm('6 лет','age 6')],[296,nm('Макс','Max'),'#25804A'],[262,nm('Руби','Ruby'),'#7B4FA8'],[364,nm('Коко','Coco'),'#2B8A6E']],{size:17})}},
  cast:[{who:'gloria',x:104,y:440,k:4,dir:1,anim:'hips',face:T=>T.l(0)>1?'smile':'proud',look:T=>T.l(0)>1?[1,-.2]:[0,-1],z:9},{who:'zoya',x:304,y:326,k:3.4,dir:-1,anim:'point',face:'think',look:[-1,.3],z:10,shadow:false},{who:'max',x:366,y:456,k:2.9,dir:-1,anim:'giggle',face:'joy',z:12},{who:'ruby',x:30,y:452,k:2.9,dir:1,anim:'write',face:'flat',look:[1,.6],z:12}],
  props:[{z:9.5,x:304,y:452,draw(x){SN.put(x,big('stool24',100,86,50,74,g=>{contact(g,0,0,36,7,.45);for(const s of[-1,1])shape(g,`M${s*24} -60L${s*34} 0H${s*26}L${s*16} -60z`,s>0?16:-34,-60,18,60,{col:'#A8693C',ink:1,lw:2});K.box(g,-32,-70,64,12,{col:'#C98B52',r:4});path(g,'M-28 -26H28',null,'#A8693C',5)}),0,0,{sx:1.15,sy:1.72})}},{z:11,x:236,y:226,draw(x){x.rotate(3.2);SN.put(x,pencil(),0,0,{sx:1.1,sy:1.1})}},{z:8,x:0,y:0,draw(x){x.save();x.setLineDash([5,5]);path(x,'M96 222H206',null,'rgba(166,58,63,.75)',2);x.restore()}}] },
/* her kitchen is dark already. Next door the table is laid, and nobody has begun */
{ music:'tender',tod:.9,delay:1.2,gap:1.9,wait:1.4,still:8.6,move:{zoom:1.06,at:[250,250],dur:26},
  light:{amb:'#5E5890',pools:[[270,240,150,'#FFE0B0',1],[270,240,90,'#FFFFFF',.8],[270,400,110,'#FFC98A',.75],[110,320,150,'#FFD9A8',.85],[40,400,90,'#FFC98A',.7]],glow:[[270,150,90,'#FF9A45',.35]],vig:.55},
  back:{paint:[x=>room(x,{z:2.4,line:372,wall:{col:'#D9CFC4',motif:'none',rail:0,skirt:0},floor:{col:'#7E4A38'}}),x=>{
      /* the doorway */x.save();x.beginPath();x.rect(170,92,200,290);x.clip();at(x,150,60,1,g=>{K.log(g,0,0,240,210,{col:'#D9A872',size:24});g.fillStyle='#B5744C';g.fillRect(0,206,240,140);at(g,28,24,1,q=>K.carpet(q,0,0,112,84,{kind:'rug',col:'#A63A3F',col2:'#E9C98A'}));at(g,120,-10,2.2,q=>K.lamp(q,-18,0,36,40,{kind:'pendant',col:'#F0A95E',col2:'#A87632'}))});
        const c=(w,X,Y,k,o)=>SN.cast.draw(x,w,X,Y,{k,t:2,shadow:false,id:'far'+w,anim:'sit',sit:true,look:[-.6,.5],...o});c('rex',206,302,1.55,{face:'smile',look:[-1,.3]});c('ruby',240,300,1.45,{face:'flat',look:[-1,.3]});c('max',302,300,1.5,{face:'smile',look:[-1,.3],dir:-1});c('gloria',334,304,1.6,{face:'worry',look:[-1,.3],dir:-1});
        /* the ninth chair */shape(x,rd(256,232,30,60,6),256,232,30,60,{col:'#8E5434',lw:1.6});shape(x,rd(261,238,20,22,4),261,238,20,22,{col:'#B4743F',lw:1});
        shape(x,'M174 300Q270 286 366 300L374 380H166z',166,290,208,90,{col:'#F6EEDC',lw:1.4,tex(){for(let i=0;i<9;i++)soft(x,`M${180+i*24} 304q3 30 -3 74`,'#C9B0AC',4,.35);path(x,'M172 308Q270 294 368 308',null,'#C9525E',2)}});for(const[i,a]of[[5,204],[1,236],[2,304],[6,336]])SN.put(x,mugC(i),a,310,{sx:.8,sy:.8});SN.put(x,mugC(0,1),271,308,{sx:.95,sy:.95});at(x,254,334,1.3,g=>SN.items.O.pies[4](g));at(x,196,336,1,g=>SN.items.O.jam[4](g));x.restore();
      for(const[a,b,w,h]of[[158,78,14,310],[368,78,14,310],[158,78,224,14]])shape(x,rd(a,b,w,h,3),a,b,w,h,{col:'#8E7A70',lw:1.4});path(x,'M172 384H368L396 474H60z',lin(x,0,384,0,474,[0,'rgba(255,214,150,.75)'],[1,'rgba(255,214,150,0)']));
      at(x,16,60,2.4,g=>win(g,0,0,40,46,()=>{fill(g,lin(g,0,0,0,46,[0,'#4A5296'],[1,'#A99CC8']),0,0,40,46);S.elbrus(g,20,44,.15,{col:'#B4BDE4',sh:'#7E8AC4'})},{curtain:'#8E6A8A'}))}]},
  live(x,T){/* the first of it */for(let i=0;i<9;i++){const u=((T.t*.12+i*.111)%1);SN.put(x,L.mote(),24+((i*37)%90)+sin(T.t+i)*4,64+u*104,{sx:.8,sy:.8,a:.9})}},
  cast:[{who:'dasha',x:134,y:486,k:3.7,dir:1,anim:'idle',t:easy,face:T=>T.l(0)<0?'calm':T.l(0)<2.6?'smile':T.l(1)<2.6?'flat':T.l(1)<4.6?'hurt':'smile',look:T=>T.l(0)<0?[-.4,.9]:T.l(1)<1.2?[-1,.2]:T.l(1)<2.6?[-.2,.9]:[1,-.6],shadow:false,z:3},{who:'zoya',x:44,y:492,k:3.7,dir:1,anim:'clap',t:T=>.05+.01*sin(T.t*4),face:'calm',look:[.3,1],shadow:false,z:4}],
  props:[{z:5,x:0,y:0,draw(x){at(x,52,430,1.3,g=>SN.put(g,spr('ap2',16,20,8,18,q=>SN.items.O.apple[4](q)),0,0))}}] },
{ tod:.6,fx:'snow',delay:1,gap:1.2,wait:1,still:6.4,sfx:[[.3,'wind',{v:.3}]],move:{zoom:1.05,at:[210,280],dur:20},
  light:{amb:'#D3CDE8',pools:[[230,300,220,'#FFFFFF',.9],[330,210,100,'#FFE0B0',.6]],vig:.36},
  back:{paint:[x=>S.lane(x,{snow:1,sky:['#AEB9D8','#CFD6EA','#EEE6EC'],mx:110,mk:1.2,mid(g,l){S.izba(g,318,l+30,1.12,{lit:1,snow:1})}}),x=>{at(x,34,372,1.7,g=>appleTree(g,0,0,1,{snow:1,apples:3}));fence(x,356,56,{gap:[150,276],snow:1});gatePost(x,148,360,90,{snow:1});gatePost(x,278,360,90,{snow:1})}]},
  cast:[{who:'dasha',x:108,y:446,k:3.6,dir:1,anim:'idle',t:easy,outfit:{coat:true},face:T=>T.l(0)<0?'calm':T.l(0)<2.6?'o':T.l(1)<1?'flat':'smile',look:T=>T.l(1)<0?[1,-.1]:T.l(1)<1.4?[.4,.9]:[1,0],z:10},{who:'gloria',x:284,y:448,k:3.6,dir:-1,anim:T=>T.l(0)<0?'clap':'clap',t:.05,face:T=>T.l(0)<0?'worry':T.l(0)<2.2?'sad':T.l(1)>1.6?'joy':'worry',look:T=>T.l(0)<0?[0,1]:[-1,0],outfit:{hat:'knit',scarf:1},z:11}],
  over(x,T){/* breath */for(const[a,b,o]of[[232,306,0],[152,312,.5]]){const u=((T.t*.34+o)%1);SN.put(x,smoke(),a+(o?1:-1)*u*22,b-u*10,{sx:.35+u*.7,sy:.3+u*.5,a:sin(u*PI)*.7})}} },
{ tod:.7,fx:'snow',music:'comic',delay:.8,sfx:[[.5,'step_snow'],[1,'plate',{v:.3}]],move:{pan:[7,0],zoom:1.04},
  light:{amb:'#D3CDE8',pools:[[210,300,220,'#FFFFFF',.9]],vig:.36},
  back:{paint:[x=>S.lane(x,{snow:1,sky:['#AEB9D8','#CFD6EA','#EEE6EC'],mx:300,mk:1.2,mid(g,l){S.izba(g,96,l+30,1.12,{lit:0,snow:1})}}),x=>fence(x,350,54,{snow:1,gap:[60,132]})]},
  cast:[{who:'zoya',x:112,y:440,k:4,dir:1,anim:T=>'hips',face:T=>T.l(0)>1.2?'think':'flat',look:T=>T.l(0)>1.2?[-.6,-.6]:[1,0],outfit:{hat:'ushanka'},z:10}],
  props:[{z:9,x:0,y:0,draw(x){/* thirteen. Counted twice */SN.put(x,big('sled',230,60,115,40,g=>{contact(g,0,8,100,8,.35);for(const y of[0,8]){path(g,`M-96 ${y-18}H70Q104 ${y-18} 100 ${y-34}`,null,INK,7);path(g,`M-96 ${y-18}H70Q104 ${y-18} 100 ${y-34}`,null,'#C9525E',4)}K.box(g,-88,-34,160,9,{col:'#C98B52',r:2})}),270,452)}},
    {z:9.5,x:0,y:0,draw(x){const J=[[0,5],[1,4],[2,3],[3,1]],c=['#C4264C','#D98A3E','#8E9E4A','#7E3E5E','#E0B45A'];let n=0;for(const[r,m]of J)for(let i=0;i<m;i++){SN.put(x,jarS(c[(n*3+r)%5]),262+(i-(m-1)/2)*32+(r===3?4:0),419-r*40,{sx:1,sy:1,rot:r===3?.09:0});n++}rope(x)}},
    {z:9.6,x:0,y:0,draw(x){/* a blanket over the shoulders of the jars */path(x,'M176 416Q262 326 350 416',null,INK,0)}}] }];
const rope=x=>{for(const[c,w]of[[INK,4.4],['#D9B27C',2.4]]){path(x,'M184 414Q196 340 262 296Q330 340 346 414',null,c,w)}};
const jarS=c=>spr('jar'+c,34,46,17,43,g=>{shape(g,'M-13 -30Q-14 -33 -10 -34H10Q14 -33 13 -30L14 -3Q0 1 -14 -3z',-14,-34,28,35,{col:c,ink:1,lw:1.8,side:1,light:.4});path(g,'M-9 -28V-7',null,'rgba(255,255,255,.75)',2.4);rr(g,-7,-20,15,10,1.4,'#FFFAEE',al(INK,.6),.9);path(g,'M-4 -16h9M-4 -13.4h6',null,'rgba(74,31,61,.6)',1);shape(g,'M-13 -33Q-15 -41 0 -41Q15 -41 13 -33Q8 -30 4 -32Q0 -29 -4 -32Q-8 -30 -13 -33z',-14,-41,28,11,{col:'#F3EBDD',ink:1,lw:1.6,tex(){for(let i=-2;i<3;i++)path(g,`M${i*6} -42v14`,null,'#C9525E',1.4)}});path(g,'M-12 -33H12',null,'#A87632',1.6)});

/* ================= 25. s25 The lamp ================= */
/* the house at night, in snow. on = the one round window */
const manorW=(x,X,Y,k)=>{S.manor(x,X,Y,k,{lit:0,col:'#A9AEDC'});at(x,X,Y,k,g=>{/* snow on everything that has a top */path(g,'M-91 -65L-69 -99H69L91 -65Q60 -70 30 -68T-30 -68T-91 -65z',lin(g,0,-99,0,-64,[0,'#EEF2FC'],[1,'#B9C4E4']),'#8E9ACB',.6);shape(g,'M-26 -66V-92L0 -114L26 -92V-66z',-26,-114,52,48,{col:'#A9AEDC',lw:.7});path(g,'M-32 -88L0 -119L32 -88',null,'#8E9ACB',7);path(g,'M-32 -89.4L0 -120.4L32 -89.4',null,'#F4F7FD',5);for(const a of[-52,44])rr(g,a-1.4,-115,13.8,4.6,2,'#F4F7FD');for(let i=0;i<6;i++){const a=-72+i*26+(i>2?4:0);if(abs(a+5)>16)for(const b of[-40,-9])rr(g,a-2.4,b,14.8,2.4,1.2,'#F4F7FD')}rr(g,-15,-3,30,4,2,'#F4F7FD');
    el(g,0,-90,7.8,7.8,'#FFF3DF','#8E7A6E',.6);el(g,0,-90,6,6,rad(g,0,-91,7.4,[0,'#FFFFF0'],[.5,'#FFE39A'],[1,'#F0A94F']));path(g,'M0 -96v12M-6 -90h12',null,'#C98B52',.9)})};
const drifts=(x,Y,o={})=>{at(x,0,Y,2.4,g=>K.snow(g,-6,0,172,(H+M-Y)/2.4+2,{kind:'field',col:o.col||'#DDE4F6',col2:o.col2||'#8E9CCF',rnd:SN.rng(o.seed||6)}))};
const fir=(x,X,Y,h)=>{for(let j=0;j<4;j++){const y=Y-h*.14-j*h*.2,w=h*(.3-j*.062);path(x,`M${X} ${y-h*.34}Q${X+w*.4} ${y-h*.08} ${X+w} ${y}Q${X} ${y+h*.05} ${X-w} ${y}Q${X-w*.4} ${y-h*.08} ${X} ${y-h*.34}z`,lin(x,X-w,0,X+w,0,[0,'#4A5A94'],[1,'#2C366E']));path(x,`M${X-w} ${y}Q${X-w*.4} ${y-h*.08} ${X} ${y-h*.34}Q${X-w*.1} ${y-h*.12} ${X-w*.3} ${y-h*.02}z`,'rgba(238,242,252,.75)')}rr(x,X-3,Y-h*.14,6,h*.14,0,'#2A2A50')};
Z.s25=[
{ music:'hush',tod:1,fx:'snow',wait:3.4,still:5,sfx:[[.2,'wind',{v:.35}],[1.2,'step_snow',{v:.4}],[2,'step_snow',{v:.4}]],move:{zoom:1.12,at:[200,130],dur:16},
  light:{amb:'#8A92CC',pools:[[200,140,64,'#FFE9B8',1],[200,142,26,'#FFFFFF',1],[200,330,170,'#C8D2FF',.5]],glow:[[200,141,90,'#FF9A45',.55],[200,141,30,'#FFE9B0',.8]],vig:.5},
  back:{paint:[x=>{sky(x,['#1B2352','#39448A','#7A80BE'],320,{stars:90,seed:7});for(const[a,b,h]of[[30,282,120],[70,284,92],[344,284,124],[384,286,96],[6,290,86],[308,280,84]])fir(x,a,b,h);drifts(x,256)},x=>{manorW(x,200,272,1.46);x.fillStyle=lin(x,0,268,0,300,[0,'rgba(220,228,248,0)'],[1,'rgba(220,228,248,.9)']);x.fillRect(60,262,280,30)},
    x=>{/* light on the snow, and the way up to it */path(x,'M190 292Q170 350 214 400T190 474H262Q282 420 246 372T214 292z',lin(x,0,290,0,474,[0,'#C3CCEC'],[1,'#A9B4DE']));for(let i=0;i<14;i++){const u=i/13,Y=470-u*u*0-u*170,X=226+sin(u*6)*16*(1-u);el(x,X+(i%2?4:-4)*(1.4-u),Y,3.6*(1.2-u),2*(1.2-u),'rgba(90,100,160,.45)')}for(const[a,b,k]of[[88,438,1.5],[330,428,1.7]])at(x,a,b,1,g=>K.snow(g,-34*k,-20*k,68*k,20*k,{kind:'drift',col:'#E4EAF8',col2:'#9AA6D4'}))}]},
  cast:[{who:'dashaBack',x:214,y:T=>T.calm?372:lerp(388,350,N(0,16,T.t)),k:.98,anim:'walk',ph:T=>T.t*2.8,tool:'suitcase',z:5}],
  props:[{z:10,x:0,y:0,draw(x,T){/* the others behind her, dark, one after the other, and thirteen jars */const u=T.calm?0:-N(0,16,T.t)*24;SN.put(x,big('march',150,90,75,80,g=>{for(const[w,a,b,k,o]of[['rex',-52,0,.94,{outfit:{hat:'beanie'}}],['gloria',-24,2,.94,{outfit:{hat:'knit'}}],['max',4,4,.94,{}],['ruby',26,2,.9,{}],['zoya',54,6,.98,{}]])SN.cast.draw(g,w,a,b,{k,t:1,anim:'walk',ph:a*.1,shadow:false,id:'mar'+w,...o});g.globalCompositeOperation='source-atop';g.fillStyle='rgba(44,46,108,.72)';g.fillRect(-75,-80,150,90);g.globalCompositeOperation='source-over'},4),226,452+u)}}] },
{ music:'tender',fx:'snow',delay:1.4,wait:4.8,still:3.8,move:{zoom:1.05,at:[200,240],dur:18},
  light:{amb:'#7E84C0',pools:[[196,250,140,'#FFE3B4',1],[196,240,80,'#FFFFFF',.5],[330,340,130,'#C8D2FF',.6]],glow:[[40,-20,120,'#FFC774',.35]],vig:.55},
  back:{paint:x=>{sky(x,['#1B2352','#39448A','#7A80BE'],360,{stars:60,seed:9});for(const[a,b,h]of[[40,360,190],[110,366,140],[330,360,200],[390,366,150],[250,362,110]])fir(x,a,b,h);drifts(x,336)}},
  cast:[{who:'rex',x:320,y:414,k:3,dir:-1,anim:'idle',t:1,face:T=>T.l(0)>3?'smile':'calm',look:T=>T.l(0)>3?[1,.2]:[-.4,-.6],outfit:{hat:'beanie'},z:1},{who:'gloria',x:368,y:426,k:3,dir:-1,anim:'clap',t:.05,face:T=>T.l(0)>3?'smile':'calm',look:T=>T.l(0)>3?[-1,.1]:[-.4,-.6],outfit:{hat:'knit',scarf:1},z:2},{who:'ruby',x:48,y:420,k:2.8,dir:1,anim:'idle',t:1,face:'smile',look:T=>T.l(0)>3?[1,.4]:[.4,-.6],outfit:{hat:'beanie'},z:1},{who:'dasha',x:184,y:470,k:4.5,dir:1,anim:'idle',t:easy,outfit:{coat:true},face:T=>T.t<.9?'o':'moved',look:[-.5,-1],z:5}] },
{ delay:1,wait:1.4,still:6,fx:'snow',sfx:[[.2,'step_snow',{v:.3}]],move:{zoom:1.06,at:[190,240],dur:22},
  light:{amb:'#8086C2',pools:[[118,330,170,'#FFE3B4',1],[118,330,90,'#FFFFFF',.5],[286,70,60,'#FFE9B8',1],[286,310,120,'#E4D6F0',.8]],glow:[[286,66,80,'#FF9A45',.5],[286,66,26,'#FFE9B0',.8]],vig:.52},
  back:{paint:x=>{sky(x,['#1B2352','#39448A','#7A80BE'],330,{stars:70,seed:11});manorW(x,286,352,3.2);for(const[a,b,h]of[[14,344,230],[74,350,150]])fir(x,a,b,h);drifts(x,330,{seed:8})}},
  cast:[{who:'max',x:118,y:462,k:4.6,dir:1,anim:'idle',t:1,face:T=>T.l(0)<1.4?'flat':T.l(0)<3.4?'smile':'sly',look:T=>T.l(0)<1.2?[.2,1]:[1,-.7],z:6},{who:'dashaBack',x:T=>286,y:458,k:3.5,z:5}],
  props:[{z:7,x:0,y:0,draw(x,T){/* in each of his glasses there is a window */for(const a of[-1,1]){const X=118+a*18.6+6,Y=273;x.save();x.globalAlpha=.95;SN.put(x,spr('gleam',16,16,8,8,g=>{el(g,0,0,5.6,5.6,rad(g,0,-1,6.4,[0,'#FFFFF0'],[.5,'#FFE39A'],[1,'#F0A94F']));path(g,'M0 -5.6V5.6M-5.6 0H5.6',null,'#C98B52',1)}),X,Y,{sx:.8,sy:.8});x.restore()}}}] }];

/* ================= 26. s26 Midnight ================= */
const winter=(at0,zoom,o={})=>({place:'mansion',variant:'winter',at:at0,zoom,hide:['tv','perch',...(o.hide||[])],S:{spec:{n:o.n||39,x:{}},...o.S},or:o.or||(x=>{room(x,{wall:{col:'#F0D9A2',motif:'stripe'},floor:{col:'#CF935A'},line:240})})});
/* a string of lamps with fir on it */
const garl=(x,X0,Y0,X1,Y1,sag,n)=>{const P=u=>[lerp(X0,X1,u),lerp(Y0,Y1,u)+sag*4*u*(1-u)],R=SN.rng(5);for(let i=0;i<150;i++){const[a,b]=P(R()),t=R()*TAU,l=6+R()*8;path(x,`M${a} ${b}l${cos(t)*l} ${sin(t)*l*.8}`,null,mix('#2F6B52','#8CC29A',R()*.7),1.5)}const c=['#FFC25A','#FF8E52','#FFD98A','#74CDB8','#FF7F92'];for(let i=0;i<n;i++){const[a,b]=P((i+.5)/n);el(x,a,b+7,4,5.4,rad(x,a-1,b+5,7,[0,'#FFFBEA'],[.5,c[i%5]],[1,dk(c[i%5],.25)]),dk(c[i%5],.4),.7)}return P};
const garlG=(x,X0,Y0,X1,Y1,sag,n,T)=>{x.save();x.globalCompositeOperation='screen';for(let i=0;i<n;i++){const u=(i+.5)/n;x.globalAlpha=.5+.3*sin(T.t*1.6+i*2.1);SN.put(x,K.glow(64,['#FFC25A','#FF8E52','#FFD98A','#74CDB8','#FF7F92'][i%5]),lerp(X0,X1,u),lerp(Y0,Y1,u)+sag*4*u*(1-u)+7,{sx:.42,sy:.42})}x.restore()};
/* an armchair. Two halves: people sit between them */
const CH='#8A5A78';
const chairB=()=>big('chairB',120,120,60,108,g=>{contact(g,0,0,46,9,.5);shape(g,'M-36 -10V-70C-36 -98 -20 -102 0 -102C20 -102 36 -98 36 -70V-10z',-36,-102,72,92,{col:CH,ink:1,lw:1.5,tex(){for(let j=0;j<3;j++)for(let i=0;i<4;i++){const a=-24+i*16+(j%2)*8,b=-86+j*18;if(a>30)continue;el(g,a,b,1.6,1.6,'#F2C777',al(INK,.5),.5);soft(g,`M${a} ${b}l8 9M${a} ${b}l-8 9`,dk(CH,.5),2,.3)}}});shape(g,rd(-34,-40,68,14,6),-34,-40,68,14,{col:lt(CH,.14),ink:1,lw:1.3})});
const chairF=()=>big('chairF',130,80,65,70,g=>{shape(g,rd(-42,-26,84,22,5),-42,-26,84,22,{col:CH,ink:1,lw:1.5});for(const s of[-1,1]){shape(g,rd(s>0?28:-46,-56,18,54,8),s>0?28:-46,-56,18,54,{col:lt(CH,.08),ink:1,lw:1.5});rr(g,s>0?31:-43,-3,8,5,1,'#6E4A3C',INK,1);el(g,s*37,-47,4.6,4.6,null,dk(CH,.4),1.1)}});
/* from behind: only the back of it, and a kerchief above */
const chairRear=()=>big('chairR',260,220,130,200,g=>{shape(g,'M-96 20V-96C-96 -156 -56 -166 0 -166C56 -166 96 -156 96 -96V20z',-96,-166,192,186,{col:CH,ink:1,lw:2.6,dark:.4,tex(){folds(g,[[-40,-150,-60,20,16],[34,-150,56,20,16]],CH,.35);K.stitch(g,'M-82 20V-94C-82 -140 -50 -152 0 -152C50 -152 82 -140 82 -94V20','rgba(255,240,220,.5)',1.6)}});for(const s of[-1,1])shape(g,rd(s>0?88:-124,-70,36,96,14),s>0?88:-124,-70,36,96,{col:lt(CH,.06),ink:1,lw:2.4})},2);
/* the television, this time from the side everybody is on */
const setS=()=>big('tvset',300,230,150,210,g=>{contact(g,0,2,120,12,.5);for(const s of[-1,1])shape(g,`M${s*70} -14L${s*84} 4H${s*74}L${s*58} -14z`,s>0?56:-84,-14,28,18,{col:'#6E4630',ink:1,lw:2});K.box(g,-124,-190,248,178,{col:'#8E5E40',r:12,ink:1});shape(g,rd(-110,-176,176,148,20),-110,-176,176,148,{col:'#3A2A3E',ink:1,lw:2});for(let i=0;i<9;i++)rr(g,78,-92+i*6,34,2.6,1.2,'rgba(58,18,56,.5)');for(const y of[-160,-128])el(g,95,y,11,11,rad(g,92,y-4,15,[0,'#FFF3C8'],[1,'#B9822E']),INK,1.8)});
const oscarPic=()=>big('oscpic',170,144,85,72,g=>{const p=path(g,rd(-82,-68,164,136,17),lin(g,0,-68,0,68,[0,'#3A2E78'],[1,'#8E4A9A']));inside(g,p,()=>{for(let i=0;i<9;i++)beam(g,30,60,8,30+(i-4)*42,-80,30,'#C9A8FF',.5);path(g,star(34,-6,74,.5),al('#FFE28A',.4));el(g,34,-4,42,42,'#FFF6E0','#E2B45C',5);g.save();g.beginPath();g.arc(34,-4,39,0,TAU);g.clip();SN.animals.draw(g,'oscar',36,30,{k:2,t:1,anim:'idle',dir:-1,shadow:false,look:[-.4,-.2]});g.restore();SN.cast.draw(g,'editor',-40,96,{k:2.3,t:1,anim:'read',face:'joy',look:[1,-.2],shadow:false,dir:1})})},4);
const cometT=(x,X,Y,k,r=0)=>SN.put(x,spr('comet26',36,56,18,50,g=>{shape(g,rd(-9,-7,18,7,1.4),-9,-7,18,7,{col:'#5B2744',ink:1,lw:1.1});shape(g,'M-2 -7C-2 -14 -7 -16 -12 -24C-6 -20 -2 -20 0 -16C2 -22 -2 -28 -6 -34C2 -30 6 -22 3 -7z',-12,-34,18,27,{col:'#F2C14E',ink:1,lw:1.1,side:1});path(g,star(3,-33,9.6,.5),rad(g,0,-36,14,[0,'#FFFBE0'],[.5,'#F2C14E'],[1,'#C98A24']),INK,1.2)}),X,Y,{sx:k,sy:k,rot:r});
/* the cot from close by, as on the third evening of the story */
const cotB=()=>big('cotB',428,190,14,0,g=>{const c='#E9B8C6';for(let i=0;i<14;i++){const X=6+i*31;shape(g,rd(X,16,9,70,3),X,16,9,70,{col:lt(c,.2),side:true,lw:1.2})}shape(g,rd(-30,6,470,17,7),-30,6,470,17,{col:c,lw:1.4});shape(g,rd(-30,98,470,60,16),-30,98,470,60,{col:'#FFF9F2',lw:1.4,tex(){for(let i=0;i<9;i++)soft(g,`M${10+i*46} 104q8 22 -4 48`,'#C9B0CC',5,.4)}});shape(g,'M-30 120Q60 102 130 126Q118 156 120 196H-30z',-30,106,160,90,{col:'#A5D8D0',lw:1.3,tex(){folds(g,[[40,120,30,186,9],[84,120,90,186,8]],'#A5D8D0',.5)}})});
const cotF=()=>big('cotF',428,100,14,0,g=>{const c='#E9B8C6';for(let i=0;i<9;i++){const X=-8+i*52;shape(g,rd(X,50,14,70,4),X,50,14,70,{col:lt(c,.16),side:true,lw:1.5})}shape(g,rd(-30,40,470,21,9),-30,40,470,21,{col:c,lw:1.6})});
const nestS=S.nest;
const zzz=(x,X,Y,T)=>{for(let i=0;i<3;i++){const u=(T.t*.26+i/3)%1;SN.put(x,spr('z',14,14,7,7,g=>path(g,'M-4 -4H4L-4 4H4',null,'#FFF6E6',2.2)),X+u*28,Y-u*66,{sx:.6+u*.8,sy:.6+u*.8,a:sin(u*PI)*.9})}};
/* far below, a town that is awake tonight */
const townS=()=>big('town',440,130,20,130,g=>{const R=SN.rng(4);path(g,'M-20 0V-40Q60 -66 140 -48T300 -56T420 -40V0z','#5E6AAE');for(let i=0;i<13;i++){const a=-14+i*34+R()*8,h=26+R()*20,w=24+R()*10;path(g,rd(a,-h,w,h,1),mix('#4A5294','#5E66A8',R()));path(g,`M${a-4} ${-h}L${a+w/2} ${-h-14}L${a+w+4} ${-h}z`,'#D3DAF2');for(let j=0;j<3;j++)if(R()<.8)rr(g,a+4+j*8,-h+8+(j%2)*8,4.4,5.6,.6,'#FFD98A')}path(g,'M-20 0V-8Q100 -20 220 -8T420 -12V0z','#C9D3EE')},1.6);
const burst=(x,X,Y,u,c,r=46)=>{if(u<=0||u>=1)return;x.save();x.globalCompositeOperation='screen';const e=1-Math.pow(1-u,3);SN.put(x,K.glow(64,c),X,Y,{sx:r/50*(.4+e),sy:r/50*(.4+e),a:(1-u)*.8});for(let j=0;j<2;j++)for(let i=0;i<14;i++){const a=i*TAU/14+j*.22,q=r*e*(j?.62:1);x.globalAlpha=(1-u)*.95;el2(x,X+cos(a)*q,Y+sin(a)*q+u*u*18,1.9*(1-u*.5),c)}x.restore()};
Z.s26=[
{ music:'none',tod:1,sfx:[[.3,'clap',{v:.3}],[2.4,'parrot']],delay:.9,wait:.6,still:4.4,move:{zoom:1.05,at:[200,230]},
  light:{amb:'#7E7AB8',pools:[[178,240,150,'#E6DCFF',1],[178,240,80,'#FFFFFF',.7],[200,420,190,'#C9C0FF',.6]],glow:[[176,240,150,'#A890FF',.3,.2]],vig:.55},
  back:{paint:x=>{room(x,{z:2.4,line:280,wall:{col:'#F0D9A2',motif:'damask',rail:24},floor:{col:'#CF935A'}});garl(x,-10,16,410,16,22,13)}},
  cast:[{who:'oscar',x:92,y:140,k:2.7,dir:1,anim:T=>T.l(0)>2.2?'talk':'idle',look:T=>T.l(0)>2.2?[0,0]:[.4,1],wear:{hat:'party'},shadow:false,z:3}],
  props:[{z:1,x:200,y:336,draw(x){SN.put(x,setS(),0,0);SN.put(x,oscarPic(),-22,-102);x.fillStyle='rgba(255,255,255,.12)';path(x,'M-98 -52L-52 -168H-20L-66 -34z','rgba(255,255,255,.12)')}}],
  live(x,T){garlG(x,-10,16,410,16,22,13,T)},
  front(x){heads(x,[[24,430,23],[78,446,20,'spike'],[128,428,24,'wave'],[186,440,22,'scarf'],[242,450,19,'bun'],[296,430,23],[352,440,22,'scarf'],[400,430,24,'cap']],'#2A2350')} },
{ music:'triumph',sfx:[[.9,'giggle'],[1.6,'clap'],[1.8,'babylaugh']],delay:2.2,still:4,move:{zoom:1.05,at:[200,250]},
  light:{amb:'#8E80AE',pools:[[200,290,250,'#FFE3BC',1],[200,300,130,'#FFFFFF',.5],[66,90,110,'#FFC98A',.6]],glow:[[60,84,46,'#FF9A45',.35]],vig:.5},
  back:{paint:[x=>{room(x,{z:2.4,line:250,wall:{col:'#F0D9A2',motif:'damask',rail:24},floor:{col:'#CF935A'}});at(x,250,46,2.4,g=>K.frame(g,0,0,38,30,{pic:'portrait'}));at(x,42,48,2.4,g=>K.lamp(g,0,0,20,96,{kind:'floor'}));garl(x,-10,10,410,10,20,14)},x=>S.sofa(x,200,354,152,2.6)]},
  live(x,T){garlG(x,-10,10,410,10,20,14,T)},
  cast:[...[['captain',52,268,2.3,1,.3],['tim',300,266,2.4,-1,.5],['violetta',356,268,2.4,-1,.8]].map(([w,x,y,k,d,q])=>({who:w,x,y:y+40,k,dir:d,anim:'idle',t:1.2,face:T=>T.t>1.4+q?'laugh':'o',look:[0,.4],shadow:false,z:300})),
    ...[['rex',78,2.5,1,.6],['gloria',146,2.6,1,-1],['dasha',214,2.5,1,.2],['zoya',282,2.5,-1,.9],['max',338,2.35,-1,.4]].map(([w,x,k,d,q])=>({who:w,x,y:352,k,dir:d,sit:true,anim:T=>T.t>1.4+q&&w!=='rex'?'giggle':'sit',face:T=>T.t>1.4+q?'laugh':'o',look:[0,.3],shadow:false,z:353,rot:T=>T.t>1.4+q?.03*sin(T.t*7+x):0})),
    {who:'coco',x:246,y:306,k:2,dir:-1,anim:'clap',face:'joy',shadow:false,z:354},{who:'ruby',x:112,y:424,k:2.5,dir:1,anim:T=>T.t>2?'giggle':'write',face:T=>T.t>2?'laugh':'flat',z:420},{who:'biscuit',x:52,y:434,k:2.3,dir:1,anim:'sit',z:421},{who:'baron',x:352,y:430,k:2.1,dir:-1,anim:'sleep',z:421},
    {who:'oscar',x:200,y:T=>164-6*abs(sin(T.t*4))*(T.t>1.4?1:0),k:2.1,dir:1,anim:T=>T.t>1.4?'fly':'idle',shadow:false,z:310}],
  props:[{z:311,x:226,y:T=>166-6*abs(sin(T.t*4))*(T.t>1.4?1:0),draw(x){cometT(x,0,0,1.5,.2)}}],
  front(x){telly(x,200,506,3.1)},
  over(x,T){const c=['#FFC936','#F45F8A','#2FA9AE','#FFF6E6'];for(let i=0;i<26;i++){const u=((i*.137+T.t*(.08+.02*(i%4)))%1),X=(i*79+13)%W+sin(T.t*1.4+i)*12;SN.put(x,spr('cf26'+i%4,8,6,4,3,g=>rr(g,-3,-1.8,6,3.6,.6,c[i%4])),X,-16+u*(H+30),{rot:T.t*2+i,sy:cos(T.t*4+i),sx:1.1,a:T.t>1.3?1:0})}} },
{ music:'winter',tod:1,delay:1,wait:.6,still:3,sfx:[[.2,'tick',{v:.5}],[1.2,'tick',{v:.5}],[2.4,'strokes',{v:.5}]],move:{zoom:1.05,at:[200,200]},
  back:winter([309,479],2.95,{S:{spec:{n:39,x:{}}}}),light:{baked:1,vig:.4,pools:[]},
  cast:[{who:'violetta',x:36,y:398,k:3.1,dir:1,anim:'write',face:'think',look:[1,.6],z:1},{who:'zoya',x:368,y:404,k:3,dir:-1,anim:'write',face:'calm',look:[-.6,.9],z:2},{who:'ruby',x:122,y:458,k:3.7,dir:1,anim:'write',face:'proud',look:[.6,.8],z:8},{who:'max',x:326,y:460,k:3.6,dir:-1,anim:'point',face:'joy',look:[-1,.1],z:7}],
  props:[{z:9,x:0,y:0,draw(x,T){/* the original, the copy, and one for the archive */for(let i=2;i>=0;i--){x.save();x.translate(180+i*9,428-i*8);x.rotate(.1+i*.07);SN.put(x,slip(),0,0,{sx:1.15,sy:1.15});x.restore()}}},{z:9,x:240,y:352,draw(x,T){/* Max's is burning, as it should: a rocket, and then half a rocket */const b=T.calm?.45:.3+.45*N(.5,7,T.t),t=T.t,u=(t*.4)%1;x.rotate(-.1);const Y=-34+b*62;SN.put(x,K.glow(64,'#FF9A45'),0,Y,{sx:.95,sy:.8});
      const e=`M-24 ${Y+3}q6 -7 12 0t12 -1t12 1t12 -2V28H-24z`;path(x,e,'#FFFDF2',INK,2);inside(x,e,()=>{path(x,'M-2 -24q9 10 6 30h-12q-3 -20 6 -30zM-8 0l-6 10h7M4 0l6 10h-7','#F7C6D3','#E4475D',1.8);el(x,-2,-6,2.6,2.6,'#8FC4F0','#5B7FD0',1.2);path(x,'M-5 9q3 12 3 12t3 -12',null,'#E8912D',2);path(x,`M-26 ${Y+2}q7 -7 13 0t13 -1t13 1t13 -2v7q-6 6 -13 1t-13 2t-13 -1t-13 0z`,'#5E3A2E')});
      for(let i=0;i<5;i++){const h=15+6*sin(t*(9+i)+i*2);path(x,`M${-22+i*9} ${Y+4}q3 ${-h} 5 ${-h-3}q3 ${h*.7} 4 ${h+3}z`,i%2?'#FFD05A':'#FFA23E','#E8702E',.9)}SN.put(x,smoke(),u*10,Y-22-u*70,{sx:.6+u*.8,sy:.6+u*.8,a:sin(u*PI)*.7});for(let i=0;i<4;i++){const v=(t*.35+i*.25)%1;x.globalAlpha=1-v;rr(x,-18+i*11+sin(t*2+i)*5,Y+8+v*66,3.4,2.2,.4,'#5E3A2E')}x.globalAlpha=1;SN.put(x,fist(),25,22,{sx:-4,sy:4})}}] },
{ music:'tender',fx:'snow',delay:1.6,gap:3.2,wait:1.6,still:6.2,sfx:[[.4,'firework',{v:.25}],[4.4,'timDone',{v:.7}],[7.1,'parrot']],move:{zoom:1.07,at:[196,240],dur:22},
  light:{amb:'#8A8CC8',pools:[[196,280,200,'#FFE3C4',1],[196,270,110,'#FFFFFF',.5],[196,430,170,'#FFD9A8',.6]],vig:.5},
  back:{paint:x=>{sky(x,['#1B2352','#3E4890','#8E88C4'],340,{stars:90,seed:12});moon(x,330,64,15);fill(x,lin(x,0,330,0,474,[0,'#C9D3EE'],[1,'#8E9CCF']),-M,334,W+28,140);SN.put(x,townS(),0,338)}},
  live(x,T){for(const[a,b,o,c]of[[70,110,.2,'#FFB45E'],[318,150,1.7,'#FF8EA8'],[150,70,3.1,'#8ED0F6'],[250,120,4.3,'#FFE28A']])burst(x,a,b,(((T.t+4.8-o)%5.4)/1.9),c,42);SN.put(x,balus(),0,322)},
  cast:[{who:'tim',x:T=>lerp(106,122,io(N(3.6,5.2,T.t))),y:486,k:4.5,dir:1,anim:T=>T.t<1.2?'photo':'idle',t:T=>T.t<1.2?T.t:1.4,face:T=>T.t<3.4?'smile':'calm',look:[1,.2],shadow:false,z:10,lean:T=>.75*io(N(3.8,5.2,T.t)),outfit:{}},{who:'dasha',x:T=>lerp(296,276,io(N(3.6,5.2,T.t))),y:484,k:4.4,dir:-1,anim:'idle',t:easy,face:T=>T.t<3.6?'smile':'calm',look:[-1,-.2],outfit:{coat:true},shadow:false,z:11,lean:T=>.7*io(N(3.8,5.2,T.t))},{who:'oscar',x:34,y:330,k:2.4,dir:1,anim:T=>T.line===1?'talk':'idle',look:[1,.2],wear:{hat:'santa'},shadow:false,z:5}],
  props:[{z:10.5,x:T=>lerp(106,122,io(N(3.6,5.2,T.t))),y:486,draw(x,T){x.scale(4.5,4.5);x.translate(0,-15);x.rotate(.165*io(N(3.8,5.2,T.t)));x.translate(0,15);SN.put(x,timScarf(),0,0)}},{z:6,x:366,y:326,when:T=>T.t>1.2,draw(x){/* it is allowed to look the other way for once */SN.put(x,big('camS',70,56,35,50,g=>at(g,0,-24,2.3,q=>{SN.cast.brush.TOOL.camera[4](q)})),0,0,{});}}] },
{ music:'night',tod:1,wait:1.6,still:4,sfx:[],move:{zoom:1.06,at:[170,320],dur:18},
  light:{amb:'#7672B4',pools:[[326,190,170,'#FFD9A8',1],[318,330,130,'#FFC384',.8],[96,90,90,'#E8ECFF',.8],[130,330,170,'#E4D4F0',.9]],glow:[[330,150,90,'#FF9A45',.35]],vig:.5},
  back:{paint:x=>{room(x,{z:2.4,line:262,wall:{col:'#BCDFE3',motif:'flower',rail:24},floor:{col:'#D9A066'}});at(x,284,44,2.4,g=>S.door(g,0,0,34,91,{open:lin(g,0,0,0,91,[0,'#FFE9B8'],[1,'#F0BE7E'])}));pane(x,262,262,84,180,-.35,'#FFD9A0',.5,1,1);at(x,46,40,2.4,g=>win(g,0,0,42,40,()=>{fill(g,lin(g,0,0,0,40,[0,'#3A4690'],[1,'#8C88D0']),0,0,42,40);moon(g,29,12,4.6,{half:1});for(const[a,b]of[[12,8],[16,24],[25,26],[34,28],[7,16],[20,12]])el(g,a,b,.8,.8,'#fff');K.snow(g,0,33,42,8,{kind:'drift',col:'#D3DCF4'})},{curtain:'#D98AA0'}));garl(x,-10,8,410,8,14,12)}},
  live(x,T){garlG(x,-10,8,410,8,14,12,T)},
  cast:[{who:'dasha',x:318,y:318,k:2.05,dir:-1,anim:'idle',t:easy,face:T=>T.t>3?'calm':'smile',look:[-1,.3],tool:'mug',z:10},{who:'gloria',x:92,y:424,k:3.9,dir:1,anim:'idle',t:1,face:'calm',talk:T=>T.t>.6&&T.t%4.2<3.3&&sin(T.t*2.4)>-.5,look:[.8,1],rot:.07,shadow:false,z:15},{who:'coco',x:214,y:402,k:4.3,dir:1,anim:'sleep',face:'sleep',z:30,shadow:false}],
  props:[{z:20,x:0,y:0,draw(x){SN.put(x,cotB(),0,284)}},{z:29,x:0,y:0,draw(x,T){x.translate(290,404);x.scale(1+.012*sin(T.t*1.5),1);SN.put(x,nestS(),0,0)}},{z:40,x:0,y:0,draw(x){SN.put(x,cotF(),0,396)}}],
  over(x,T){steam(x,300,236,T,.8,.7)} },
{ music:'hush',delay:1.4,wait:5.8,still:4.6,sfx:[[.4,'paper',{v:.4}]],move:{zoom:1.05,at:[200,240],dur:20},
  light:{amb:'#7672AE',pools:[[268,190,190,'#FFE3BC',1],[268,190,110,'#FFFFFF',.6],[120,320,180,'#FFE3BC',.95]],glow:[[366,62,60,'#FF9A45',.55]],vig:.52},
  back:{paint:[x=>{room(x,{z:2.4,line:384,wall:{col:'#F2C3A4',motif:'none',rail:30},floor:{col:'#C98B5E'}});garl(x,-10,8,410,8,14,12);at(x,346,34,2.4,g=>K.lamp(g,0,0,16,22,{kind:'sconce'}))},x=>duty(x,268,68)]},
  live(x,T){garlG(x,-10,8,410,8,14,12,T)},
  cast:[{who:'dasha',x:106,y:496,k:5,dir:1,anim:'idle',t:easy,face:T=>T.l(0)<1.2?'smile':T.l(0)<1.7?'flat':T.l(0)<3.9?'hurt':T.l(0)<7?'moved':'calm',look:T=>T.l(0)<1.2?[1,-.5]:T.l(0)<3.9?[1,.1]:[1,-.4],shadow:false,z:5}] },
{ music:'night',delay:1.5,wait:1.6,still:4.4,sfx:[[.5,'fabric',{v:.4}],[5.4,'snore',{v:.25}],[6.6,'purr',{v:.25}]],move:{zoom:1.07,at:[214,300],dur:26},dim:T=>T.calm?0:.42*io(N(4.6,8,T.t)),dimCol:'#5E5A9A',tod:1,
  back:winter([309,309],2.95,{}),light:{baked:1,vig:.45,pools:[]},
  cast:[{who:'dasha',x:212,y:432,k:3.8,dir:1,sit:true,anim:T=>T.t>4.4?'doze':'sit',face:T=>T.t<4.2?(T.l(0)>1.6?'tired':'smile'):'sleep',look:[.2,.4],shadow:false,z:5},{who:'baron',x:104,y:446,k:2.7,dir:-1,anim:'sit',look:[-.6,.1],z:9}],
  props:[{z:4,x:212,y:444,draw(x){SN.put(x,chairB(),0,0,{sx:1.75,sy:1.75})}},{z:6,x:212,y:444,draw(x){SN.put(x,chairF(),0,0,{sx:1.75,sy:1.75})}},{z:8,x:46,y:446,draw(x){x.drawImage(caseB().c,-50,-81,100,89)}}],
  over(x,T){if(T.t>5)zzz(x,262,250,T)} }];
const slip=()=>spr('slip26',60,44,30,22,g=>{shape(g,'M-26 -17L25 -19L27 16L-24 19z',-26,-19,53,38,{col:'#FFFDF2',ink:1,lw:1.8});for(let i=0;i<4;i++)path(g,`M-19 ${-9+i*7}q6 -2.4 12 0t12 0t${i===3?4:12} 0`,null,'#5B7FD0',1.4);el(g,17,11,4.6,4.6,null,'rgba(166,58,63,.7)',1.3)});
/* who does what this week. Everybody has a tick; there is no row for a nanny */
const duty=(x,X,Y)=>at(x,X,Y,1,g=>{g.save();g.translate(3,6);soft(g,rd(-76,0,152,254,3),'#3a1238',9,.28);g.restore();shape(g,'M-76 1L74 -2L77 252L-73 256z',-76,-2,153,258,{col:'#FFFDF4',line:'#B8A27E',lw:1.2});for(let i=1;i<6;i++)rr(g,-66,i*39+8,132,1,0,'rgba(90,130,180,.35)');
  const R=[['rex','plates'],['gloria','porridge'],['max','sock'],['ruby','dress'],['arkasha','dust']];R.forEach(([w,i],n)=>{const y=14+n*39;g.save();g.beginPath();g.arc(-46,y+14,15.6,0,TAU);g.fillStyle=['#F7DDB8','#F7C6D3','#C9E3C0','#E3D3EF','#CFE3EC'][n];g.fill();g.clip();if(SN.animals.is(w))SN.animals.draw(g,w,-46,y+24,{k:.95,t:1,shadow:false});else{const r=SN.cast.rig[w];SN.cast.draw(g,w,-46,y+16-(r.neck+r.hc)*1.02,{k:1.02,t:1,anim:'idle',face:'smile',shadow:false,id:'duty'+w})}g.restore();el(g,-46,y+14,15.6,15.6,null,al(INK,.7),1.3);
    const o=SN.items.O[i],k=26/max(o[2],o[3]);at(g,-2,y+14,k,q=>{q.translate(-(o[0]+o[2]/2),-(o[1]+o[3]/2));o[4](q)});path(g,`M34 ${y+14}l8 9l15 -21`,null,'#3E9A5A',4.6)});
  for(const s of[-62,62])el(g,s,6,4.6,4.6,rad(g,s-1.4,4.4,7,[0,'#FFB3C6'],[.5,'#F45F8A'],[1,'#A82A56']),INK,.9);/* the last row: a place for a face, a place for a job, a place for a tick. All three empty */g.save();g.setLineDash([5,4.4]);el(g,-46,226,15.6,15.6,'rgba(120,150,190,.12)','#7E8FB4',2);path(g,'M-15 236H17M32 236H60',null,'#7E8FB4',2);g.restore()});
const balus=()=>big('balus',440,190,20,20,g=>{for(let i=0;i<12;i++){const X=-6+i*38;shape(g,`M${X-8} 8H${X+8}Q${X+4} 30 ${X+10} 50Q${X+15} 74 ${X+5} 96H${X-5}Q${X-15} 74 ${X-10} 50Q${X-4} 30 ${X-8} 8z`,X-14,8,28,90,{col:'#C3BEDA',lw:1.4,side:1})}shape(g,rd(-30,-6,460,16,4),-30,-6,460,16,{col:'#D3CEE6',lw:1.6});K.snow(g,-30,-17,460,17,{kind:'cap'});shape(g,rd(-30,96,460,18,2),-30,96,460,18,{col:'#B9B3D3',lw:1.6});g.fillStyle='#D9E0F4';g.fillRect(-30,112,460,70)},2);
const timScarf=()=>spr('timscarf',30,34,15,46,g=>{const c='#C4683F';shape(g,'M-1.6 -34.4L8.4 -35L8.8 -20.6L-1.4 -20z',-2,-35,11,15,{col:c,ink:1,lw:1.05,tex(){for(let i=0;i<3;i++)path(g,`M-3 ${-31+i*4.4}H10`,null,'rgba(255,232,190,.6)',1.2)}});for(let i=0;i<5;i++)path(g,`M${-.6+i*2.1} -20.4v3`,null,INK,1.7),path(g,`M${-.6+i*2.1} -20.4v2.6`,null,c,.8);shape(g,'M-8.6 -38.6C-4 -35.4 7 -35.4 11 -38.8L11.6 -33.8C7 -30.4 -4 -30.4 -9 -33.6z',-9,-39,21,9,{col:lt(c,.1),ink:1,lw:1.05})},5);

/* ================= 27. s27 =================
   The first morning of the year. One instrument, and one more with every picture. */
const layer=n=>T=>{if(!T.calm&&SN.scene.id==='s27'&&SN.scene.panel===n&&layer.n!==n){layer.n=n;SN.audio.mood({layers:n})}};
const DAY={baked:1,vig:.34};
const SOCK=['#E9425E','#3E8EDB','#F2B632','#5AA85C','#9B6BD0','#F58FB4','#2FA9AE','#E8912D'];
/* a sock over whatever is on the foot, no two alike */
const sockF=i=>spr('sockF'+i,20,14,7,10,g=>{shape(g,'M-4.4 -7H3.4C3.6 -4.4 9 -4.4 9.4 -1.4C9.6 .8 8 1.4 6 1.4H-3C-5.4 1.4 -5 -3 -4.4 -7z',-5,-7,15,9,{col:SOCK[i%8],ink:1,lw:1.05,tex(){if(i%2)for(let j=0;j<4;j++){g.fillStyle='rgba(255,250,235,.85)';g.fillRect(-4+j*4,-8,1.6,12)}else for(let j=0;j<6;j++)el(g,-3+(j*5)%12,-5+(j*3)%6,.9,.9,'#FFFAEB')}});rr(g,-4.8,-8,8.8,2.6,1,lt(SOCK[i%8],.4),INK,.8)});
const socks=(X,Y,k,i,st=4,d=1)=>({z:1,o:0,x:X,y:Y,draw(x){for(const s of[-1,1])SN.put(x,sockF(i+(s>0?3:0)),s*st*k,-.6*k,{sx:k*d,sy:k})}});
const paper100=()=>big('p100',190,170,95,85,g=>{g.save();g.translate(2,4);soft(g,rd(-84,-74,168,150,3),'#3a1238',7,.3);g.restore();shape(g,'M-84 -72L82 -76L86 72L-80 76z',-84,-76,170,152,{col:'#FFFDF4',ink:1,lw:2.2});pen(g,ru()?'Жалоба № 100':'Complaint No. 100',0,-44,ru()?27:25,'#7B4FA8',-.02,'center',146);for(let i=0;i<4;i++){let d=`M-64 ${-20+i*17}`;for(let j=0;j<(i===3?8:17);j++)d+=`q3.4 ${j%3?-6:-9} 6.8 0`;path(g,d,null,'#5B7FD0',1.8)}for(let i=0;i<4;i++)rr(g,-66,-26+i*17+3,132,.7,0,'rgba(90,130,180,.35)');g.save();g.translate(46,44);g.rotate(-.24);el(g,0,0,24,24,null,'rgba(200,50,70,.75)',2.6);el(g,0,0,19,19,null,'rgba(200,50,70,.6)',1.2);path(g,star(0,0,11),'rgba(200,50,70,.65)');g.restore()});
/* the case, open: lid behind, everything in it, front before */
const caseLid=()=>big('caseLid',280,170,140,164,g=>{shape(g,rd(-122,-156,244,150,20),-122,-156,244,150,{col:'#B4743F',ink:1,lw:3});shape(g,rd(-108,-142,216,132,14),-108,-142,216,132,{col:'#E9D3C0',lw:1.6,tex(){for(let j=0;j<6;j++)for(let i=0;i<10;i++)path(g,SN.items.brush.heart(-100+i*23+(j%2)*11,-134+j*24,3.4),'rgba(214,120,130,.4)')}});path(g,'M-108 -60Q0 -36 108 -60V-24Q108 -10 94 -10H-94Q-108 -10 -108 -24z','#D9BCA8','#9A6E50',1.4);K.stitch(g,'M-106 -56Q0 -32 106 -56','rgba(255,250,235,.9)',1.6);for(const s of[-1,1])rr(g,s*84-6,-12,12,14,2,'#F2C777',INK,1.6)});
const caseFront=()=>big('caseFr',290,110,145,20,g=>{shape(g,rd(-130,0,260,82,[8,8,18,18]),-130,0,260,82,{col:'#C98350',ink:1,lw:3,tex(){K.fibres(g,-130,0,260,82,SN.rng(3),'h',.1);for(const a of[-92,66])g.fillStyle=lin(g,a,0,a+26,0,[0,'#8A4E36'],[.4,'#A8644A'],[1,'#7A4230']),g.fillRect(a,-4,26,90)}});for(const s of[-1,1])shape(g,rd(s>0?106:-130,56,24,26,[2,2,14,14]),s>0?106:-130,56,24,26,{col:'#E2B45C',ink:1,lw:2});for(const a of[-92,66])rr(g,a+2,18,22,18,3,'#F2C777',INK,1.8);at(g,6,42,7,b=>{b.save();b.rotate(-.1);rr(b,-5.2,-3.4,10.4,6.6,.7,'#8ED0D6','#4F8F99',.4);path(b,'M-4.2 2.4L-1.6 -1.4L.4 1L2 -.8L4.4 2.4z','#fffaf0');b.restore()})});
const sockPile=()=>big('sockpile',250,80,125,60,g=>{const R=SN.rng(9);for(let i=0;i<34;i++){const a=-108+R()*216,b=-6-R()*30*(1-abs(a)/140);at(g,a,b,2.5,q=>{q.save();q.rotate(R()*5);shape(q,'M-3 -7H3V0Q9 0 9 4Q9 7 5 7H-2Q-4 7 -3 3z',-4,-7,13,14,{col:SOCK[i%8],ink:1,lw:.9,tex(){if(i%3)for(let j=0;j<4;j++){q.fillStyle='rgba(255,250,235,.8)';q.fillRect(-4+j*3.6,-8,1.4,16)}}});q.restore()})}});
const kits=(x,X,Y,k,T,list)=>{for(const[n,a,b,an,d]of list)SN.animals.draw(x,'kitten'+n,X+a,Y+b,{k,anim:an,dir:d,t:T.t+n,shadow:false,id:'k'+n+(a|0)})};
const LV=(z,o={})=>winter(o.at||[309,309],z,{n:40,...o});
const row=[['captain',30,346,2.2],['tim',364,346,2.3],['rex',84,352,2.3],['violetta',316,350,2.3],['gloria',212,350,2.35],['zoya',266,360,2.25],['max',128,364,2.25],['ruby',168,368,2.2]];
Z.s27=[
/* 1. one and a half metres of family, in socks */
{ music:'finale',tod:.12,delay:1.7,wait:1.2,still:3.6,sfx:[[.3,'yawn',{v:.4}]],move:{zoom:1.05,at:[200,280],dur:18},light:DAY,back:LV(2.95),live:layer(1),
  cast:[...row.map(([w,x,y,k],i)=>({who:w,x,y,k,dir:x<200?1:-1,anim:T=>'idle',t:T=>1.2+i*.1+.5*sin(T.t*.8+i),face:T=>T.t<1.2?'o':['proud','smile','smile','proud','smile','flat','sly','flat'][i],look:T=>T.t<1.2?[(200-x)/200,.5]:i%3?[(200-x)/160,.6]:[0,-.6],outfit:w==='rex'?{shoes:0}:{},z:i})),{who:'coco',x:218,y:380,k:1.9,dir:-1,anim:'sit',face:'joy',look:[-.2,.6],z:20},{who:'biscuit',x:52,y:396,k:2.1,dir:1,anim:'sit',look:[.6,.4],z:20},{who:'arkasha',x:340,y:396,k:1.9,dir:-1,anim:'idle',z:20}],
  props:[...row.map(([w,x,y,k],i)=>w==='rex'||w==='gloria'||w==='violetta'||w==='zoya'?null:{...socks(x+(x<200?1:-1)*.2,y,k,i,w==='max'||w==='ruby'?3.6:4,x<200?1:-1),z:i+.5}).filter(Boolean),
    {z:30,x:200,y:514,draw(x,T){x.scale(.8,.8);x.save();x.translate(4,24+(T.calm?0:-6*io(N(.8,1.8,T.t))));SN.put(x,big('kerch',110,100,55,60,g=>{const c='#F45F8A',d='M-42 4C-46 -30 -26 -50 0 -50C26 -50 46 -30 42 4C34 26 20 34 0 34C-20 34 -34 26 -42 4z';shape(g,d,-44,-50,88,86,{col:c,ink:1,lw:3,fill:rad(g,-14,-26,80,[0,'#ff9fb8'],[.5,c],[1,'#c9376b']),tex(){g.fillStyle='#fff6ee';for(const[a,b]of[[-24,-30],[0,-38],[24,-28],[-34,-6],[-10,-10],[14,-8],[34,-4],[-20,14],[4,14],[26,14]]){g.beginPath();g.arc(a,b,4,0,TAU);g.fill()}}})}),0,-128);x.restore();SN.put(x,chairRear(),0,24)}}] },
/* 2. */
{ tod:.12,delay:.9,still:2.6,sfx:[[.8,'giggle',{v:.3}]],move:{zoom:1.05,at:[200,240]},light:DAY,back:LV(3.3,{at:[312,318]}),live:layer(2),
  cast:[{who:'rex',x:62,y:470,k:3.7,dir:1,anim:'idle',t:1,face:T=>T.l(0)>.7?'think':'smile',look:T=>T.l(0)>.7?[1,.3]:[0,0],outfit:{shoes:0},shadow:false,z:1},{who:'gloria',x:340,y:470,k:3.6,dir:-1,anim:'idle',t:1,face:T=>T.l(0)>.9?'sly':'smile',look:T=>T.l(0)>.9?[-1,.4]:[0,0],shadow:false,z:1},{who:'max',x:200,y:512,k:6.1,dir:1,anim:T=>T.t>.7?'wave':'idle',t:T=>T.t>.7?1.05+.03*sin(T.t*3):1,face:T=>T.t<.7?'flat':'proud',look:[0,-.2],shadow:false,z:5}],
  props:[{z:6,x:0,y:0,draw(x,T){/* evidence */for(const[a,b,r]of[[150,214,13],[166,204,10],[137,224,8],[252,300,9],[262,308,6]])SN.put(x,bub(),a,b+sin(T.t*1.4+a)*1,{sx:r/10,sy:r/10});for(let i=0;i<4;i++){const u=(T.t*.22+i*.25)%1;SN.put(x,bub(),150+i*34+sin(T.t+i*2)*10,230-u*190,{sx:.4+i%2*.3,sy:.4+i%2*.3,a:sin(u*PI)})}}}] },
/* 3. */
{ tod:.12,delay:1,wait:1,still:4.7,sfx:[[.5,'paper']],move:{zoom:1.05,at:[200,280],dur:16},light:{baked:1,vig:.4},back:LV(3.6,{at:[330,316]}),live:layer(3),
  cast:[{who:'ruby',x:200,y:478,k:6,dir:1,anim:'idle',t:1,face:T=>T.l(0)<0?'flat':T.l(0)<2.8?'proud':'worry',look:T=>T.l(0)<2.8?[0,.8]:[0,-.35],shadow:false,z:1}],
  props:[{z:4,x:200,y:T=>T.calm?420:lerp(540,420,out(N(.3,1,T.t))),draw(x,T){x.rotate(-.03+sin(T.t*1.2)*.008);SN.put(x,paper100(),0,0,{sx:1.32,sy:1.32});for(const s of[-1,1])SN.put(x,fist(),s*112,-4,{sx:-5.6*s,sy:5.6,rot:s*.2})}}] },
/* 4. */
{ tod:.12,delay:1,gap:.9,wait:.8,still:5,move:{pan:[7,0],zoom:1.04,at:[200,280],dur:16},light:DAY,back:LV(3.1,{at:[306,312]}),live:layer(4),
  cast:[{who:'dasha',x:120,y:440,k:4,dir:1,sit:true,anim:'sit',face:T=>T.l(0)<0?'calm':T.l(0)<1.7?'smile':'sad',look:T=>T.l(0)<0?[.2,1]:T.l(1)>.8?[.3,1]:[1,-.1],shadow:false,z:5},{who:'ruby',x:300,y:446,k:3.7,dir:-1,anim:'write',face:T=>T.l(1)>=0?'proud':'worry',look:[-1,-.1],z:9}],
  props:[{z:4,x:120,y:452,draw(x){SN.put(x,chairB(),0,0,{sx:1.85,sy:1.85})}},{z:6,x:120,y:452,draw(x){SN.put(x,chairF(),0,0,{sx:1.85,sy:1.85})}},{z:7,x:128,y:388,draw(x){x.rotate(.12);SN.put(x,paper100(),0,0,{sx:.4,sy:.4})}},{...socks(300,446,3.2,2,4.2,-1),z:9.5}] },
/* 5. a boy on the arm of a chair explains it to her */
{ tod:.12,delay:.9,gap:1.4,wait:1.2,still:9.6,move:{zoom:1.07,at:[200,240],dur:24},light:{baked:1,vig:.42},back:LV(3.9,{at:[318,322]}),live:layer(5),
  cast:[{who:'dasha',x:150,y:548,k:5.8,dir:1,sit:true,anim:'sit',face:T=>T.l(2)<0?'hurt':T.l(2)<1.1?'o':'moved',look:T=>T.l(0)<.8?[.4,.9]:T.l(2)<4.2?[1,-.05]:[.8,.1],shadow:false,z:5},{who:'max',x:298,y:466,k:4.7,dir:-1,sit:true,anim:'sit',face:T=>T.l(2)>=0?(T.l(2)>1.6?'smile':'joy'):T.l(1)>=0?'o':'smile',look:[-1,.1],shadow:false,z:8}],
  props:[{z:4,x:150,y:566,draw(x){SN.put(x,chairB(),0,0,{sx:2.9,sy:2.9})}},{z:6,x:150,y:566,draw(x){SN.put(x,chairF(),0,0,{sx:2.9,sy:2.9})}}] },
/* 6. */
{ tod:.12,delay:1.9,gap:1,wait:1.2,still:5,sfx:[[.4,'button',{v:.5}],[1.1,'purr',{v:.5}],[1.9,'meow',{v:.35}]],move:{zoom:1.06,at:[200,300],dur:18},light:{baked:1,vig:.36},back:LV(3.1,{at:[306,316]}),live:layer(6),
  cast:[{who:'dasha',x:86,y:366,k:3.9,dir:1,anim:'clap',t:.05,face:T=>T.t<1?'calm':T.l(1)>.8?'joy':'o',look:[1,.8],shadow:false,z:1},{who:'baron',x:206,y:T=>352,k:4.1,dir:1,anim:'sit',look:[-.6,-.3],shadow:false,z:6,when:T=>T.t>.8||T.calm}],
  props:[{z:3,x:216,y:372,draw(x,T){const u=T.calm?1:out(N(.5,1.2,T.t));contact(x,0,84,130,12,.45);x.save();x.scale(1,lerp(.06,1,u));SN.put(x,caseLid(),0,0);x.restore()}},{z:5,x:216,y:374,draw(x){SN.put(x,sockPile(),0,0)}},{z:7,x:0,y:0,when:T=>T.t>.9||T.calm,draw(x,T){kits(x,216,372,3.1,T,[[1,-84,4,'idle',1],[2,62,2,'sleep',-1],[3,96,8,'sit',-1],[4,-48,14,'sleep',1]])}},{z:9,x:216,y:368,draw(x){SN.put(x,caseFront(),0,0)}},{z:10,x:0,y:0,draw(x,T){/* one of them has a sock of his own */SN.put(x,sockF(1),318,392,{sx:3,sy:3,rot:1.5+sin(T.t*3)*.05})}}] },
/* 7. */
{ tod:.12,delay:.8,wait:.8,still:3.2,sfx:[[.4,'purr',{v:.4}]],move:{zoom:1.05,at:[200,240],dur:16},light:{baked:1,vig:.4},back:LV(3.7,{at:[326,318]}),live:layer(7),
  cast:[{who:'zoya',x:196,y:500,k:5.6,dir:1,anim:'clap',t:.05,face:T=>T.l(0)<1.2?'flat':T.l(0)<2.6?'proud':'sly',look:T=>T.l(0)<1.2?[.5,.8]:[-.8,0],shadow:false,z:3},{who:'kitten2',x:206,y:398,k:3.4,dir:1,anim:'sleep',shadow:false,z:5}],
  props:[{z:6,x:0,y:0,draw(x){for(const s of[-1,1])SN.put(x,fist(),204+s*34,392,{sx:5.4*s,sy:5.4,rot:s*-.5})}}] },
/* 8. thirty steps from the kitchen, and nothing spilt */
{ tod:.12,delay:4,wait:1.6,still:6.6,sfx:[[.6,'step_wood',{v:.3}],[1.5,'step_wood',{v:.3}],[2.4,'step_wood',{v:.3}],[3.4,'gloriaRight',{v:.7}]],move:{zoom:1.05,at:[200,280],dur:18},light:{baked:1,vig:.4},back:LV(2.95),live:layer(8),
  cast:[{who:'rex',x:30,y:442,k:3.3,dir:1,anim:'idle',t:1,face:'o',look:[1,.2],outfit:{shoes:0},shadow:false,z:3},{who:'max',x:84,y:470,k:3.1,dir:1,anim:'idle',t:1,face:'o',look:[1,.1],shadow:false,z:4},{who:'zoya',x:376,y:446,k:3.2,dir:-1,anim:'idle',t:1,face:'smile',look:[-1,.1],shadow:false,z:3},{who:'ruby',x:346,y:478,k:3,dir:-1,anim:'clap',t:.05,face:'worry',look:[-1,.1],shadow:false,z:4},{who:'violetta',x:350,y:380,k:2.6,dir:-1,anim:'idle',t:1,face:'o',look:[-1,.2],shadow:false,z:1},{who:'tim',x:62,y:376,k:2.6,dir:1,anim:'idle',t:1,face:'smile',look:[1,.2],shadow:false,z:1},
    {who:'gloria',x:T=>T.calm?204:lerp(214,204,N(0,3.8,T.t)),y:T=>T.calm?448:lerp(352,448,io(N(0,3.8,T.t))),k:T=>T.calm?4:lerp(2.5,4,io(N(0,3.8,T.t))),dir:1,anim:T=>T.t<3.7&&!T.calm?'walk':'idle',ph:T=>T.t*2.6,tool:'chip',face:T=>T.l(0)<0?'flat':'smile',look:T=>T.l(0)<0?[.5,1]:T.l(0)<.1?[0,.4]:[0,-.05],z:T=>T.t>2.6||T.calm?6:2}],
  over(x,T){const u=T.calm?1:io(N(0,3.8,T.t)),k=lerp(2.5,4,u);steam(x,lerp(214,204,u)+12*k,lerp(352,448,u)-33*k,T,k*.34,.9)} },
/* 9. Four seconds. Nobody shouts. Everybody else is an elbow */
{ tod:.12,wait:4.8,still:3.2,sfx:[[1.5,'sip',{v:.5}]],move:{zoom:1.09,at:[200,230],dur:14},light:{baked:1,vig:.38,glow:[[200,300,190,'#FFD9A0',.2]]},back:LV(3.9,{at:[318,322]}),live:layer(9),
  cast:[{who:'dasha',x:200,y:566,k:6.5,dir:1,sit:true,anim:'tea',tool:'chip',drink:true,p:T=>T.calm?.5:T.t<5.6?clamp(.02+T.t*.115,0,.66):lerp(.66,.02,io(N(5.6,6.6,T.t)))||.02,face:T=>T.t<.6||T.t>6.2?'smile':'calm',look:[0,.5],shadow:false,z:5},
    {who:'gloria',x:456,y:560,k:6.4,dir:-1,anim:'idle',t:1,face:'smile',shadow:false,z:9},{who:'rex',x:-58,y:590,k:6.6,dir:1,anim:'hips',t:1,shadow:false,z:9}],
  props:[{z:4,x:200,y:586,draw(x){SN.put(x,chairB(),0,0,{sx:3.3,sy:3.3})}},{z:6,x:200,y:586,draw(x){SN.put(x,chairF(),0,0,{sx:3.3,sy:3.3})}}],
  over(x,T){steam(x,262,318,T,2.4,.85)} },
/* 10. */
{ tod:1,style:'letter',fx:null,delay:1.2,gap:.9,wait:1.6,still:6.4,sfx:[[.6,'purr',{v:.3}]],move:{zoom:1.1,at:[200,130],dur:30},
  light:{amb:'#F2ECF6',pools:[],glow:[[200,96,80,'#FFC774',.12]],vig:.36},live(x,T){layer(10)(x,T);aloud(T)},
  back:{paint:x=>{x.save();x.translate(0,-26);const d=SN.save&&SN.save.d||{};if(SN.home&&SN.home.room){SN.home.room(x,{...d,done:41,flags:{...(d.flags||{}),end:1},home:{...(d.home||{}),lamp:1,mug:1,quilt:1,rug:1,curtains:1}},{h:620,tod:.92,season:'winter'})}else{x.translate(0,26);S.attic(x,{rain:0})}x.restore()}},
  cast:[{who:'dasha',x:168,y:436,k:3.5,dir:1,anim:'write',sit:true,face:T=>T.l(1)<0?'smile':T.l(2)<0?'joy':'calm',look:T=>T.l(1)<.3?[.4,.9]:T.l(2)<0?[1,-.2]:[.4,.9],shadow:false,z:5},{who:'zoya',x:278,y:436,k:3.5,dir:-1,anim:'hips',face:T=>T.l(2)<.6?'flat':'smile',look:T=>T.l(2)>1?[-.4,-.5]:[-1,.2],z:6}],
  props:[{z:4,x:168,y:440,draw(x){contact(x,0,0,34,7,.4);K&&SN.put(x,big('poufS',90,60,45,50,g=>shape(g,'M-34 -34Q0 -44 34 -34Q42 -16 34 0Q0 8 -34 0Q-42 -16 -34 -34z',-40,-42,80,48,{col:'#C9577C',ink:1,lw:2,tex(){for(let i=0;i<6;i++)soft(g,`M${-28+i*11} -40q${(i-2.5)*4} 20 0 44`,'#7E2A4E',3,.4)}})),0,0)}},
    {z:8,x:86,y:438,draw(x,T){/* it did find a use */x.scale(.46,.46);x.translate(0,-78);contact(x,0,84,130,12,.4);SN.put(x,caseLid(),0,4);SN.put(x,sockPile(),0,4);SN.animals.draw(x,'baron',-14,0,{k:4,anim:'sleep',t:T.t,shadow:false});kits(x,0,2,3,T,[[1,-86,2,'sleep',1],[3,82,2,'sit',-1],[2,44,6,'sleep',-1],[4,-54,10,'sleep',1]]);SN.put(x,caseFront(),0,0)}}],
  over(x,T){for(let i=0;i<7;i++){const u=(i*.381+T.t*.02)%1;SN.put(x,L.mote(),150+i*22+sin(T.t*.5+i)*8,70+u*200,{a:.6*sin(u*PI),sx:1.2,sy:1.2})}} }];
/* two of the three lines are in a letter, the one between them is said aloud: it gets a voice's letters and a name */
const aloud=T=>{if(SN.scene.id!=='s27'||SN.scene.panel!==10)return;const c=document.querySelector('#scene [aria-live]'),e=c&&c.children[1];if(!e||e.dataset.aloud)return;e.dataset.aloud=1;Object.assign(e.style,{font:'500 18px/1.25 var(--text)',color:'var(--ink)'});const b=document.createElement('b');Object.assign(b.style,{font:'900 15px/1.2 var(--text)',color:'#A63A3F',marginRight:'.45em'});b.textContent=SN.t('name.zoya');e.prepend(b)};
const bub=()=>spr('bub',24,24,12,12,g=>{el(g,0,0,10,10,rad(g,-3,-4,13,[0,'rgba(255,255,255,.95)'],[.5,'rgba(230,246,255,.75)'],[1,'rgba(160,206,236,.8)']),'rgba(120,150,190,.8)',.9);el(g,-3.6,-4,2.6,1.9,'#fff')});

/* ================= memories m4-m6 ================= */
const dayPlat=x=>{S.platform(x,{sky:['#C9B27A','#EBD6A6','#FBEFCF'],line:372,hills:0});};
Z.m4=[
{ mem:1,music:'tender',sfx:[[.3,'trainwhistle',{v:.35}]],move:{zoom:1.05,at:[190,300]},
  light:{amb:'#FFE9C8',pools:[[170,300,190,'#FFFFFF',.7]],vig:.36},
  back:{paint:[dayPlat,x=>S.wagon(x,-120,388,1.42,{n:4,door:2,name:0,col:'#5E7A4E'}),x=>{fill(x,lin(x,0,372,0,474,[0,'#B9A48E'],[1,'#DCCBB0']),-M,380,W+28,100);x.fillStyle='#FFF3D6';x.fillRect(-M,384,W+28,5)}]},
  cast:[{who:'tim',x:128,y:440,k:2.35,dir:1,anim:'photo',t:1,face:T=>T.t%5<3.4?'cry':'sad',look:[1,-.6],z:5},{who:'guest4',x:252,y:432,k:3.5,dir:-1,anim:'talk',face:'smile',look:[-1,.7],z:4}],
  props:[{z:6,x:316,y:440,draw(x){x.drawImage(caseB().c,-42,-68,84,75)}}],
  over(x,T){for(let i=0;i<2;i++){const u=((T.t*.5+i*.5)%1);SN.put(x,dropS(),128+(i?14:-10)+(i?1:-1)*u*8,344+u*50,{sx:1.4,sy:1.4,a:1-u*u})}} },
{ mem:1,music:'comic',sfx:[[.4,'breath',{v:.6}]],wait:.5,move:{zoom:1.03},still:2.4,
  light:{amb:'#FFE9C8',pools:[[200,320,220,'#FFFFFF',.6]],vig:.36},
  back:{paint:[dayPlat,x=>S.wagon(x,-300,388,1.42,{n:5,door:3,name:0,col:'#5E7A4E'}),x=>{fill(x,lin(x,0,372,0,474,[0,'#B9A48E'],[1,'#DCCBB0']),-M,380,W+28,100);x.fillStyle='#FFF3D6';x.fillRect(-M,384,W+28,5)}]},
  cast:[{who:'raisa',x:52,y:404,k:2.7,dir:1,anim:'freeze',t:1,face:'o',z:1},{who:'guest3',x:128,y:410,k:2.7,dir:1,anim:'freeze',t:1,face:'o',z:2},{who:'guest2',x:344,y:408,k:2.7,dir:-1,anim:'freeze',t:1,face:'o',z:1},{who:'biscuit',x:290,y:428,k:2.3,dir:-1,anim:'freeze',t:1,z:3},{who:'tim',x:200,y:474,k:3.6,dir:1,anim:'photo',t:1,face:'think',shadow:false,z:9}],
  props:[{z:0,x:300,y:150,draw(x){/* it has been asked as well */SN.put(x,spr('pigeon',40,30,20,16,g=>{shape(g,'M-12 2C-10 -6 2 -8 10 -4L16 -5L11 1C8 8 -6 9 -12 2z',-13,-8,30,17,{col:'#A9B3C8',ink:1,lw:1.3});shape(g,'M-6 -2C-10 -12 -6 -16 2 -15C6 -12 6 -6 4 -3z',-9,-16,16,14,{col:'#C3CBDC',ink:1,lw:1.2});el(g,10,-3,1,1.2,INK)}),0,0,{sx:1.5,sy:1.5})}},{z:4,x:172,y:214,draw(x){thing('ball')(x,0,0,1.5)}}] },
{ mem:1,music:'tender',tod:.8,wait:.6,sfx:[[.6,'tim',{v:.5}]],move:{zoom:1.05,at:[230,220]},
  light:{amb:'#8A7AA8',pools:[[236,200,190,'#FFE9C8',1],[100,360,150,'#FFD9A8',.9]],vig:.5},
  back:{paint:x=>{room(x,{z:2.4,line:390,wall:{col:'#8E6A5E',motif:'none',rail:0,skirt:0},floor:{col:'#6E4A3E'}});for(const[Y,s]of[[30,10],[70,14]]){path(x,`M-14 ${Y}Q200 ${Y+s*2} 414 ${Y}`,null,'#3A2A3E',1.4)}for(const[a,b,r,p]of[[44,46,-.06,'hills'],[330,54,.05,'sea'],[40,98,.05,'flower'],[352,108,-.04,'hills']])at(x,a,b,1,g=>{g.rotate(r);K.frame(g,-26,0,52,40,{pic:p,col:'#FFFDF6'});if(SN.ui.peg)SN.ui.peg(g,0,2,.5,0)})}},
  cast:[{who:'tim',x:72,y:500,k:4.4,dir:1,anim:'idle',t:1.4,face:T=>T.l(0)>2?'calm':'smile',look:[1,-.4],shadow:false,z:3}],
  props:[{z:5,x:264,y:200,draw(x,T){x.rotate(.04+.006*sin(T.t));SN.put(x,firstPic(),0,0,{sx:1.02,sy:1.02})}}] }];
/* all of it is sharp except the one thing that mattered */
const firstPic=()=>big('firstpic',270,260,135,130,g=>{g.save();g.translate(3,6);soft(g,rd(-122,-118,244,230,3),'#3a1238',9,.35);g.restore();path(g,rd(-122,-118,244,230,3),'#FBF3E2','#B99E7E',1.4);g.save();g.beginPath();g.rect(-110,-106,220,186);g.clip();g.fillStyle=lin(g,0,-106,0,80,[0,'#D9C294'],[1,'#F2E2BC']);g.fillRect(-110,-106,220,186);S.wagon(g,-190,92,.92,{n:4,door:2,name:0,col:'#7E7A5E'});g.fillStyle='#CDB694';g.fillRect(-110,66,220,20);
  for(let i=0;i<9;i++){g.globalAlpha=.3;SN.cast.draw(g,'guest4',30+sin(i*.7)*4,82+cos(i)*2,{k:2.1,t:i*.13,anim:'wave',face:'joy',dir:-1,shadow:false,id:'blur'+i})}g.globalAlpha=1;
  g.globalCompositeOperation='multiply';g.fillStyle='#EBCB9A';g.fillRect(-120,-110,240,200);g.globalCompositeOperation='color';g.fillStyle='rgba(190,140,86,.75)';g.fillRect(-120,-110,240,200);g.globalCompositeOperation='screen';g.fillStyle='rgba(190,150,104,.62)';g.fillRect(-120,-110,240,200);g.restore();path(g,'M96 -118L122 -92',null,'rgba(120,80,50,.4)',1)},3);
const fieldN=(x,o={})=>{sky(x,['#26306E','#6A66A8','#D9A9BC'],o.l||270,{stars:50,seed:14});S.elbrus(x,o.mx||120,(o.l||270)-6,o.mk||1.1,{col:'#A9B2DE',sh:'#6E78B4'});for(const[a,h]of[[330,60],[356,80],[384,66]])fir(x,a,(o.l||270)+6,h);drifts(x,(o.l||270)-8,{seed:o.seed||12})};
Z.m5=[
{ mem:1,music:'granny',fx:'snow',sfx:[[.6,'step_snow',{v:.5}],[1.5,'step_snow',{v:.5}]],move:{pan:[10,0],zoom:1.03},
  light:{amb:'#A9A6DA',pools:[[186,330,110,'#F0E6FF',.8]],vig:.46},
  back:{paint:x=>{fieldN(x,{l:236});for(let i=0;i<16;i++){const u=i/15;el(x,lerp(-6,168,u),lerp(372,392,u)+(i%2?4:-2),4,2.2,'rgba(80,90,150,.5)')}}},
  cast:[{who:'dasha',x:T=>T.calm?196:lerp(176,232,N(0,14,T.t)),y:398,k:2.1,dir:1,anim:'walk',ph:T=>T.t*3.4,face:'smile',look:[1,.1],outfit:{coat:true}}],
  props:[{z:399,x:T=>(T.calm?196:lerp(176,232,N(0,14,T.t)))-20,y:352,draw(x){SN.put(x,big('satchel',40,36,20,18,g=>{K.box(g,-15,-11,30,24,{col:'#A8693C',r:3,ink:1});shape(g,'M-15 -11H15V0Q0 6 -15 0z',-15,-11,30,14,{col:'#C98350',ink:1,lw:1.4});rr(g,-3,0,6,5,1,'#F2C777',INK,.8)},4),0,0,{sx:.9,sy:.9})}}] },
{ mem:1,fx:'snow',wait:.6,sfx:[[.3,'wind',{v:.3}]],move:{zoom:1.12,at:[262,196],dur:14},
  light:{amb:'#8E8CCB',pools:[[262,198,44,'#FFE9B8',1],[262,198,16,'#FFFFFF',1]],glow:[[262,198,60,'#FF9A45',.6],[262,198,20,'#FFE9B0',.9]],vig:.52},
  back:{paint:x=>{sky(x,['#1B2352','#3E4890','#8E80BA'],230,{stars:80,seed:15});S.elbrus(x,110,226,1,{col:'#8E9AD0',sh:'#5A66A4'});for(const[a,h]of[[190,40],[214,56],[318,50],[344,66],[372,54]])fir(x,a,232,h);drifts(x,216,{seed:13});S.izba(x,262,226,.42,{snow:1});rr(x,258,193,9,10,1,'#FFF0B8','#C98B52',1);
      /* the river, and what the lamp does on it */path(x,'M-14 300Q120 270 214 292T414 280V330Q300 322 214 336T-14 344z',lin(x,0,280,0,340,[0,'#6A78BE'],[1,'#3E4A94']),'#C9D3EE',2);for(let i=0;i<7;i++)rr(x,254-i%2*4,291+i*6,18-i%3*4,2,1,'rgba(255,214,140,.75)')}},
  cast:[{who:'dashaBack',x:150,y:446,k:2.8}] },
{ mem:1,music:'tender',fx:'snow',move:{zoom:1.05,at:[210,270]},still:3.6,sfx:[[.4,'thud',{v:.3}],[1.4,'step_snow']],
  light:{amb:'#7E7CC0',pools:[[246,270,170,'#FFE0A8',1],[246,250,100,'#FFFFFF',.7],[150,420,130,'#FFD9A0',.85],[60,170,60,'#FFFFFF',1]],glow:[[246,240,110,'#FF9A45',.3],[60,170,60,'#FF9A45',.5]],vig:.5},
  back:{paint:x=>{at(x,0,0,2.4,g=>{K.log(g,-6,-6,172,174,{col:'#B98254',size:13});win(g,8,46,34,42,()=>{fill(g,rad(g,25,72,40,[0,'#FFF6C6'],[.6,'#FFD27A'],[1,'#E9963F']),8,46,34,42);K.lamp(g,16,62,18,26,{kind:'table',shadow:false})},{col:'#F3EFE4'});rr(g,2,91,46,4,2,'#fff');S.door(g,78,48,48,120,{frame:'#5E9BC4',open:lin(g,0,48,0,168,[0,'#FFF2C8'],[1,'#F2B86E'])})});drifts(x,398);path(x,'M190 400H302L340 474H120z',lin(x,0,400,0,474,[0,'rgba(255,220,150,.9)'],[1,'rgba(255,220,150,.1)']))}},
  cast:[{who:'zoya',x:252,y:410,k:3.7,dir:-1,anim:T=>T.l(0)>2.6?'point':'hips',face:T=>T.l(0)>2.6?'flat':'smile',look:T=>T.l(0)>2.6?[-.7,1]:[-1,.4],z:3},{who:'dasha',x:126,y:448,k:2.3,dir:1,anim:'idle',t:easy,face:'joy',look:[1,-.6],outfit:{coat:true},z:6}],
  props:[{z:7,x:0,y:0,draw(x){for(const[a,b,r]of[[116,449,9],[136,449,9],[126,302,8]])SN.put(x,spr('snowcap',30,14,15,10,g=>shape(g,'M-12 2Q-13 -7 -4 -7Q2 -10 7 -6Q13 -5 12 2z',-13,-9,26,12,{col:'#F4F7FD',line:'#8E9ACB',lw:1})),a,b,{sx:r/11,sy:r/11})}}] }];
Z.m6=[
{ mem:1,music:'sneaky',sfx:[[.3,'baron',{v:.6}]],move:{pan:[9,0],zoom:1.03},
  light:{amb:'#7672B8',pools:[[96,330,150,'#D3DCFF',.95],[250,380,120,'#D3DCFF',.8]],vig:.5},
  back:{paint:x=>{room(x,{z:2.4,line:310,wall:{col:'#BFDDD0',motif:'leaf',rail:24},floor:{col:'#D9A066'}});at(x,30,44,2.4,g=>win(g,0,0,44,54,()=>{fill(g,lin(g,0,0,0,54,[0,'#2C3670'],[1,'#8C88D0']),0,0,44,54);moon(g,28,16,6)},{curtain:'#7E9AC0'}));pane(x,50,330,110,120,.5,'#C9D6FF',.5,2,2);path(x,'M210 60Q300 84 414 64',null,'#8E6A5A',2)}},
  live(x,T){[[0,250,76],[3,286,79],[4,356,75]].forEach(([i,a,b])=>{x.save();x.translate(a,b);x.rotate(sin(T.t*1.4+i)*.06);thing('sock')(x,0,30,2.1);if(SN.ui.peg)SN.ui.peg(x,0,2,.5,0);x.restore()})/* and between them one is missing */},
  cast:[{who:'baron',x:T=>T.calm?218:lerp(170,268,N(0,12,T.t)),y:432,k:4.6,dir:1,anim:'walk',ph:T=>T.t*4,look:[.3,-.1],wear:{sock:1}}] },
{ mem:1,sfx:[[.5,'fabric',{v:.4}],[1.4,'purr',{v:.4}]],still:3,move:{zoom:1.06,at:[210,310]},
  light:{amb:'#7672B4',pools:[[210,330,170,'#D9DEFF',1],[150,110,90,'#E8ECFF',.9]],vig:.52},
  back:{paint:x=>S.attic(x,{rain:0,things(g,fy){S.door(g,126,62,24,fy-62,{knob:.16});S.cot(g,4,fy+10,62)}})},
  cast:[{who:'baron',x:210,y:404,k:3.6,dir:1,anim:T=>T.t%6<4?'idle':'shake',look:[0,-.1],shadow:false,z:6}],
  props:[{z:3,x:214,y:404,draw(x){contact(x,0,70,120,12,.4);SN.put(x,caseLid(),0,0,{sx:.9,sy:.9})}},{z:5,x:214,y:406,draw(x){SN.put(x,sockPile(),0,0,{sx:.9,sy:.9})}},{z:9,x:214,y:400,draw(x){SN.put(x,caseFront(),0,0,{sx:.9,sy:.9})}}] },
{ mem:1,music:'tender',sfx:[[.6,'purr',{v:.5}]],move:{zoom:1.05,at:[200,220]},
  light:{amb:'#F6E3DC',pools:[[200,220,170,'#FFFFFF',.8]],vig:.36},
  back:{paint:x=>{at(x,0,0,2.4,g=>K.wall(g,-6,-6,172,196,{col:'#8E3A50',motif:'damask',rail:0,skirt:0}));el(x,200,226,156,186,'rgba(43,16,48,.3)');el(x,200,220,154,184,lin(x,46,36,354,404,[0,'#F6DE9C'],[.4,'#D9A441'],[.6,'#F3D48E'],[1,'#9A6A2C']),'#7E5520',2.4);el(x,200,220,132,162,rad(x,180,180,220,[0,'#6E7AA8'],[.7,'#3E4470'],[1,'#2A2A50']),'#7E5520',2);for(let i=0;i<20;i++){const a=i*TAU/20;el(x,200+cos(a)*143,220+sin(a)*173,4,4,'#FFF3C8','#B9822E',1)}
      inside(x,'M68 220a132 162 0 1 0 264 0a132 162 0 1 0 -264 0z',()=>{path(x,'M60 60Q120 120 90 240T60 400z','#B9435A',dk('#B9435A',.4),1.4);shape(x,'M100 330Q200 296 300 330Q318 360 300 400H100Q82 360 100 330z',90,310,220,90,{col:'#B9435A',lw:1.6,tex(){K.stitch(x,'M108 336Q200 306 292 336','#F2C777',2)}})});K.box(x,140,412,120,26,{col:'#E2B45C',r:4});pen(x,ru()?'Баронесса':'The Baroness',200,431,20,'#5B2744',0,'center',108)}},
  cast:[{who:'baron',x:204,y:338,k:5,dir:1,anim:'sit',look:[0,-.1],wear:{hat:'crown'},shadow:false,z:3}],
  props:[{z:5,x:0,y:0,draw(x,T){kits(x,200,346,3,T,[[1,-84,4,'sit',1],[2,-50,14,'sleep',1],[3,82,4,'sit',-1],[4,48,14,'sleep',-1]])}}] }];

/* ================= photographs 7-12 =================
   360 x 150. The left 225 are what the newspaper wanted. The better picture begins about there. */
const PH=SN.photos,man=(x,n,X,Y,k,o={})=>who(x,n,X,Y,k,{t:4+(SN.hash(n)%5)*.13,shadow:true,id:'ph'+n+(o.n||''),...o});
const wash=(x,c,op='multiply')=>{x.globalCompositeOperation=op;fill(x,c,0,0,360,150);x.globalCompositeOperation='source-over'};
const sunny=(x,X,Y,r,c='rgba(255,236,190,.3)')=>{x.globalCompositeOperation='screen';fill(x,rad(x,X,Y,r,[0,c],[1,'rgba(255,236,190,0)']),0,0,360,150);x.globalCompositeOperation='source-over'};
/* 7: persons unknown, on a train. One moustache will not stay on, and one person sees to it */
PH[7]={w:360,h:150,dasha:258,paint(x){at(x,0,0,1.3,g=>{K.boards(g,-2,-2,284,92,{flat:'v',col:'#A9683A',n:24,rnd:SN.rng(3)});K.carpet(g,-2,88,284,32,{col:'#8E2F42',col2:'#D9A441',motif:'none'});for(const X of[10,104,198])win(g,X,12,60,40,()=>{fill(g,lin(g,0,12,0,52,[0,'#26306E'],[1,'#6A66AE']),X,12,60,40);const R=SN.rng(X);for(let i=0;i<9;i++)path(g,`M${X+i*8} 52v${-10-R()*14}l4 24z`,'#232A5C');for(let i=0;i<8;i++)el(g,X+R()*60,14+R()*14,.5,.5,'#FFF6D8')},{col:'#C98B52',bars:'none',curtain:'#C9525E'})});
  man(x,'rex',36,134,1.95,{dir:1,face:'flat',t:1,outfit:{moustache:1,hat:'beanie',tacheY:2}});man(x,'violetta',142,132,1.95,{dir:-1,face:'flat',t:1,outfit:{moustache:1}});man(x,'gloria',88,138,2.05,{dir:1,face:'proud',anim:'hips',outfit:{moustache:1}});man(x,'max',178,143,1.85,{dir:1,face:'proud',t:1,outfit:{moustache:1}});man(x,'biscuit',212,146,1.35,{dir:-1,anim:'sit',wear:{moustache:1}});
  man(x,'coco',302,140,2,{dir:-1,anim:'sit',face:'joy',outfit:{moustache:1,tacheR:.35,tacheY:1.5}});man(x,'dasha',256,143,1.95,{dir:1,anim:'point',face:'joy',look:[1,.5]});sunny(x,110,60,180,'rgba(255,200,120,.35)');sunny(x,270,80,120,'rgba(255,200,120,.3)')}};
/* 8: Rex catching the train. The train is being held */
PH[8]={w:360,h:150,dasha:256,paint(x){fill(x,lin(x,0,0,0,110,[0,'#26306E'],[1,'#7A78BE']),0,0,360,150);S.wagon(x,-32,122,.52,{n:7,door:4,name:0});fill(x,lin(x,0,122,0,150,[0,'#77719A'],[1,'#B0A8C6']),0,121,360,30);x.fillStyle='#F3E3B8';x.fillRect(0,123,360,2.4);for(const[a,b]of[[20,100],[60,112],[8,124]])SN.put(x,smoke(),a,b,{sx:2,sy:1.4,a:.8});
  man(x,'rex',96,143,2.05,{dir:1,anim:'run',ph:1.1,face:'o',look:[1,-.2],outfit:{shoes:0}});SN.put(x,pies(),132,96,{sx:.72,sy:.72,rot:.3});for(const[a,b]of[[160,60],[178,84]])at(x,a,b,.62,g=>{shape(g,rd(-9,-7,18,14,7),-9,-7,18,14,{col:'#E0A24E',ink:1,lw:1.7,round:1})});
  man(x,'raisa',302,122,1.6,{dir:-1,anim:'read',face:'flat',shadow:false});man(x,'dasha',256,126,1.85,{dir:-1,anim:'point',face:'joy',look:[-1,.2],shadow:false});sunny(x,250,70,120,'rgba(255,200,120,.45)');sunny(x,60,90,120,'rgba(200,190,255,.25)')}};
/* 9: dumplings */
PH[9]={w:360,h:150,dasha:250,paint(x){at(x,0,0,1.3,g=>{K.log(g,-2,-2,284,96,{col:'#C69664',size:13});K.boards(g,-2,92,284,26,{col:'#AE6240',rnd:SN.rng(3)})});at(x,20,8,1.3,g=>K.carpet(g,0,0,92,52,{kind:'rug',col:'#A63A3F',col2:'#E9C98A'}));at(x,276,14,1.4,g=>win(g,0,0,38,34,()=>{fill(g,lin(g,0,0,0,34,[0,'#A9CBE2'],[1,'#F9EBCB']),0,0,38,34);S.elbrus(g,19,33,.14)},{curtain:'#D98A8A'}));
  man(x,'gloria',50,128,1.95,{dir:1,face:'proud',anim:'clap',t:.05,shadow:false});man(x,'zoya',206,128,1.8,{dir:-1,face:'smile',anim:'clap',t:.05,look:[-1,.4],shadow:false});man(x,'max',106,130,1.95,{dir:1,face:'joy',anim:'cheer',t:0,shadow:false});man(x,'rex',156,126,1.8,{dir:-1,face:'joy',shadow:false,t:1});
  shape(x,'M-8 108H224L234 156H-8z',-8,108,242,48,{col:'#C08A56',lw:1.2,tex(){for(let i=0;i<70;i++)el(x,(i*31.7)%230,112+(i*13.3)%38,1.2+i%3,.8,'rgba(255,255,255,.6)')}});for(let i=0;i<22;i++)at(x,18+(i%11)*19+(i>10?8:0),122+(i>10?12:0),.86,g=>SN.items.O.dumpling[4](g));at(x,118,114,.75,g=>{shape(g,'M-7 0V-12Q0 -24 7 -12V0z',-7,-22,14,22,{col:'#FFF3DC',ink:1,lw:1.2});for(const s of[-1,1])path(g,`M${s*7} -6l${s*4} 6h${-s*4}z`,'#FFF3DC',INK,1)});
  man(x,'coco',322,142,2.1,{dir:-1,anim:'sit',face:'joy'});man(x,'dasha',256,144,1.95,{dir:1,anim:'wipe',t:1.05,face:'joy',look:[1,.6]});flour(x,[[298,96,5],[318,108,6],[290,118,4],[270,84,3],[60,60,4]]);sunny(x,120,20,200);wash(x,'#FFF0E0')}};
/* 10: the first snow. Somebody has to tie the scarves */
PH[10]={w:360,h:150,dasha:254,paint(x){fill(x,lin(x,0,0,0,100,[0,'#AEB9D8'],[1,'#EEE6EC']),0,0,360,150);S.elbrus(x,250,86,.62);S.izba(x,56,108,.72,{lit:1,snow:1});for(let i=0;i<4;i++)SN.put(x,smoke(),86+i*7,8-i*4,{sx:.5+i*.2,sy:.5+i*.2,a:.8});at(x,0,96,1.3,g=>K.snow(g,-2,0,284,46,{kind:'field',rnd:SN.rng(4)}));
  man(x,'rex',132,132,1.85,{dir:1,face:'joy',anim:'cheer',t:0,outfit:{hat:'beanie'}});man(x,'max',84,142,1.85,{dir:1,face:'joy',anim:'cheer',t:.2});man(x,'gloria',182,136,1.9,{dir:-1,face:'joy',look:[0,-1],outfit:{hat:'knit'}});man(x,'biscuit',34,146,1.5,{dir:1,anim:'jump',p:.4});
  man(x,'ruby',306,142,1.9,{dir:-1,face:'flat',t:1,look:[-1,-.1],outfit:{hat:'beanie'}});man(x,'dasha',254,145,2,{dir:1,anim:'clap',t:.05,face:'smile',look:[1,.2],outfit:{coat:true}});ribbon(x,[[282,96],[292,101],[305,104],[319,101],[324,108],[322,122]],8,{col:'#C4683F'});const R=SN.rng(9);for(let i=0;i<110;i++){const r=.7+R()*1.7;el2(x,R()*360,R()*150,r,'rgba(255,255,255,.95)')}sunny(x,180,40,220,'rgba(255,240,250,.25)')}};
/* 11: Gloria hanging the star. The ladder hardly shook */
PH[11]={w:360,h:150,dasha:236,paint(x){at(x,0,0,1.3,g=>{K.wall(g,-2,-2,284,94,{col:'#F0D9A2',motif:'damask',rail:20,rnd:SN.rng(2)});K.boards(g,-2,90,284,28,{col:'#CF935A',rnd:SN.rng(3)})});at(x,300,14,1.4,g=>win(g,0,0,34,38,()=>{fill(g,lin(g,0,0,0,38,[0,'#3A4690'],[1,'#A99CC8']),0,0,34,38);K.snow(g,0,30,34,9,{kind:'drift'})},{curtain:'#4F8E7E'}));
  /* the tree */const c='#2F6B52',R=SN.rng(3);rr(x,86,132,14,14,1,'#8E5A3C',INK,1);for(let j=0;j<5;j++){const y=136-j*24,w=66-j*11;shape(x,`M93 ${y-44}Q${93+w*.4} ${y-14} ${93+w} ${y}Q93 ${y+9} ${93-w} ${y}Q${93-w*.4} ${y-14} 93 ${y-44}z`,93-w,y-44,2*w,50,{col:mix(c,'#5E9A78',j*.12),ink:1,lw:1.2,tex(){for(let i=0;i<60;i++){const a=93+(R()*2-1)*w,b=y-R()*40;path(x,`M${a} ${b}l${(R()-.5)*3} 5`,null,R()<.5?'rgba(170,220,180,.5)':'rgba(20,50,50,.35)',.8)}}})}for(let i=0;i<17;i++){const j=i%5,y=126-j*24,w=54-j*9.5,a=93+((i*.37)%1*2-1)*w;el(x,a,y+3-abs(a-93)*.06,3.8,3.8,rad(x,a-1,y+1,6,[0,'#fff'],[.4,['#E9425E','#F2B632','#3E8EDB','#9B6BD0'][i%4]],[1,dk(['#E9425E','#F2B632','#3E8EDB','#9B6BD0'][i%4],.3)]),INK,.7)}
  /* the ladder, and the star not quite there */for(const[a,b]of[[158,146],[196,146]]){path(x,`M${a} ${b}L${lerp(a,176,.7)} 34`,null,INK,5);path(x,`M${a} ${b}L${lerp(a,176,.7)} 34`,null,'#C98B52',3)}for(let i=0;i<6;i++){const y=134-i*17,u=(146-y)/160;path(x,`M${lerp(158,170,u*1.4)} ${y}H${lerp(196,182,u*1.4)}`,null,INK,4.4);path(x,`M${lerp(158,170,u*1.4)} ${y}H${lerp(196,182,u*1.4)}`,null,'#D9A668',2.4)}
  man(x,'gloria',170,96,1.62,{dir:-1,anim:'point',face:'joy',look:[-1,-.3],shadow:false});path(x,star(116,42,14),rad(x,112,36,20,[0,'#FFFBE0'],[.5,'#F2C14E'],[1,'#C98A24']),INK,1.3);man(x,'max',30,144,1.75,{dir:1,face:'o',anim:'point',look:[1,-1]});
  man(x,'dasha',238,145,2,{dir:-1,anim:'push',t:.8,face:'worry',look:[-.7,-1]});man(x,'baron',312,144,1.7,{dir:-1,anim:'sit',look:[-1,-.6]});sunny(x,110,60,160,'rgba(255,210,130,.35)');wash(x,'#FBEAE0')}};
/* 12: midnight. In all twelve only one person ever looked into the lens, and only once */
PH[12]={w:360,h:150,dasha:262,paint(x){at(x,0,0,1.3,g=>{K.wall(g,-2,-2,284,92,{col:'#B9CCE6',motif:'damask',rail:20,rnd:SN.rng(2)});K.boards(g,-2,88,284,30,{col:'#B97A4E',rnd:SN.rng(3)})});garl(x,-6,2,366,2,10,20);el(x,128,34,24,24,'#8E5434',INK,1.4);el(x,128,34,20,20,rad(x,122,28,28,[0,'#FFFDF2'],[1,'#F0E0C0']),INK,1);for(let i=0;i<12;i++){const a=i*TAU/12;path(x,`M${128+cos(a)*15} ${34+sin(a)*15}L${128+cos(a)*18} ${34+sin(a)*18}`,null,INK,i%3?.8:1.6)}path(x,'M128 34V19',null,INK,2.4);path(x,'M128 34L126.6 21',null,INK,1.6);
  man(x,'rex',36,134,1.95,{dir:1,face:'joy',anim:'cheer',t:0});man(x,'zoya',186,136,1.85,{dir:-1,face:'proud',anim:'hips'});man(x,'gloria',88,138,2.05,{dir:1,face:'joy',anim:'cheer',t:.1,outfit:{coat:'evening'}});man(x,'violetta',140,136,1.95,{dir:-1,face:'laugh',anim:'giggle'});man(x,'ruby',30,146,1.7,{dir:1,face:'proud',anim:'write'});man(x,'max',214,146,1.75,{dir:-1,face:'joy',anim:'cheer',t:.2,outfit:{hat:'party'}});
  man(x,'dasha',264,145,2.15,{dir:-1,anim:'clap',t:.05,face:'smile',look:[0,0]});/* asleep on her arm since ten */x.save();x.translate(266,116);x.rotate(-.1);SN.cast.draw(x,'coco',14,6,{k:1.75,dir:-1,anim:'sleep',face:'sleep',shadow:false,id:'ph12c',t:2});x.restore();at(x,328,136,1.2,g=>K.box(g,-14,-26,28,34,{col:'#C98350',shadow:true}));SN.put(x,mugC(0,1),326,106,{sx:.8,sy:.8});sunny(x,128,30,200,'rgba(255,210,130,.35)');sunny(x,270,60,110,'rgba(255,220,150,.3)');const c=['#FFC936','#F45F8A','#2FA9AE','#FFF6E6'],Q=SN.rng(8);for(let i=0;i<60;i++){x.save();x.translate(Q()*360,Q()*130);x.rotate(Q()*3);rr(x,-1.8,-1,3.6,2,.4,c[i%4]);x.restore()}wash(x,'#FFF0E4')}};

/* ================= the credits, and the last page =================
   SN.scene.credits(done,{at})   the album opens by itself after s27: Tim's one line, then twelve photographs whose frames
                                 slide over to the person they were always about, one name to each. Then the tea.
                                 Then, if somebody has typed one in, the dedication, alone. A tap goes on, Skip ends.
                                 after: lies under the scene that is just fading out. at: start with step 0 (Tim) .. 12, 13 (tea), 14 (dedication); for tests */
let open26=null;
function credits(done,o={}){const U=SN.ui,E=U.el,A=SN.audio,V=SN.view,D=SN.save&&SN.save.d||{flags:{}},T=k=>SN.t(k),calm=!!SN.calm,w=min(V.vw-46,392,(V.vh-250)*1.5),h=w*2/3,q=min(2.5,window.devicePixelRatio||1),P={over:false,n:-1,cards:[],t0:0,raf:0};
  if(open26)open26.end(true);
  /* whatever happens from here on, the story is finished: a closed tab must not take the ending away */
  if(D.done>=40&&o.at==null){D.flags.end=1;(D.seen=D.seen||{}).s27=1;SN.save.write()}
  const css=(e,s)=>{Object.assign(e.style,s);return e},fade=(e,a,b,d=500,delay=0,ease='ease')=>{e.style.opacity=b;if(!calm&&e.animate)e.animate([{opacity:a},{opacity:b}],{duration:d,delay,easing:ease,fill:'backwards'});return e};
  const root=css(E('div','',document.getElementById('stage')),{position:'absolute',inset:0,zIndex:o.after?29:31,overflow:'hidden',background:'#6E3A4E',cursor:'pointer',touchAction:'none',pointerEvents:'auto'});root.id='credits';root.setAttribute('role','dialog');U.skin(root,'cover');
  const top=V.vh*.5-h*.5-46,pile=css(E('div','',root),{position:'absolute',left:0,right:0,top:top+'px',height:h+44+'px'}),say=css(E('div','',root),{position:'absolute',left:'20px',right:'20px',top:top+h+58+'px',minHeight:'84px',textAlign:'center',font:'600 27px/1.12 var(--hand)',color:'#FFF3D8',textShadow:'0 1px 3px rgba(43,16,48,.6)',textWrap:'balance'});say.setAttribute('aria-live','polite');
  const skip=U.btn(T('scene.skip'),()=>end(),{cls:'plain',id:'bSkipCredits',fx:'paper'});css(skip,{position:'absolute',right:'8px',top:'calc(2px + var(--st))',minHeight:'48px',padding:'4px 12px 6px',zIndex:3,color:'#FFF3D8'});root.append(skip);
  const words=(t,d=0)=>{say.textContent='';fade(E('div','',say,t),0,1,600,d)};
  /* a photograph is laid on the pile */
  function lay(i){const r=((i*37)%7-3)*.55,c=css(E('div','',pile),{position:'absolute',left:'50%',top:0,width:w+20+'px',height:h+38+'px',marginLeft:-(w+20)/2+'px',transform:`rotate(${r}deg)`});U.skin(c,'photo',{seed:i});const cv=css(document.createElement('canvas'),{position:'absolute',left:'10px',top:'10px',width:w+'px',height:h+'px',borderRadius:'1px'});cv.width=w*q;cv.height=h*q;c.append(cv);
    const card={i,el:c,cv,x:cv.getContext('2d')};draw(card,0);if(!calm&&c.animate)c.animate([{transform:`translate(${i%2?60:-60}px,-46px) rotate(${r*5+(i%2?7:-7)}deg)`,opacity:0},{transform:`rotate(${r}deg)`,opacity:1}],{duration:480,easing:'cubic-bezier(.2,.8,.3,1)'});P.cards.push(card);while(P.cards.length>3){const o=P.cards.shift();o.cv.width=0;U.bin(o.el)}return card}
  function draw(c,f){c.f=f;c.x.setTransform(q,0,0,q,0,0);SN.scene.photo(c.x,c.i,w,h,{full:f,keep:1})}
  const clear=()=>{for(const c of P.cards)c.cv.width=0;P.cards=[];U.bin(pile);say.textContent=''};
  /* what the pages are. Each returns the second at which it turns by itself */
  function step(n){P.n=n;P.t0=performance.now();P.slide=null;
    if(n===0){lay(1);words(T('credits.tim'),700);return 6.4}
    if(n<=12){if(n>1)A.fx('paper',{v:.6});const c=n===1&&P.cards[0]&&P.cards[0].i===1?P.cards[0]:lay(n);P.slide={c,a:n===1?.3:1.1,b:n===1?2.5:3.1};words(T('credits.'+n),n===1?200:900);return n===12?8:n===1?4.6:5}
    if(n===13){clear();const b=css(E('div','',root),{position:'absolute',left:0,right:0,top:V.vh*.5-130+'px',textAlign:'center'}),cv=document.createElement('canvas');cv.width=200*q;cv.height=190*q;css(cv,{width:'200px',height:'190px',display:'block',margin:'0 auto'});b.append(cv);P.mug=cv.getContext('2d');fade(b,0,1,900);const t=css(E('div','',b,T('tea.d40')),{font:'600 36px/1.1 var(--hand)',color:'#FFF3D8',textShadow:'0 1px 3px rgba(43,16,48,.6)',marginTop:'4px'});fade(t,0,1,900,1100);A.fx('sip',{v:.5});return 6.5}
    /* the last page: paper, one line, nothing else */
    root.textContent='';P.mug=null;U.strip(root);css(root,{background:'#FBF0DC',display:'flex',alignItems:'center',justifyContent:'center'});const pg=document.createElement('canvas');pg.width=V.vw;pg.height=V.vh;css(pg,{position:'absolute',inset:0,width:'100%',height:'100%'});const g=pg.getContext('2d');g.fillStyle=lin(g,0,0,V.vw*.2,V.vh,[0,'#FFF8E8'],[.5,'#FBF0DC'],[1,'#F0DCBD']);g.fillRect(0,0,V.vw,V.vh);g.scale(2,2);grain(g,0,0,V.vw/2,V.vh/2,.5);root.append(pg);
    fade(css(E('p','',root,D.ded),{position:'relative',maxWidth:'310px',margin:'0 28px',textAlign:'center',font:'600 34px/1.16 var(--hand)',color:'#5B2744',textWrap:'balance',overflowWrap:'anywhere'}),0,1,1800,700);if(!calm&&pg.animate)pg.animate([{opacity:0},{opacity:1}],{duration:700});mark();return 1/0}
  const key=()=>1+SN.hash(String(D.ded))%999983,mark=()=>{if(o.at==null&&D.flags){D.flags.ded=key();SN.save.write()}},hasDed=()=>!!D.ded&&(o.at!=null||!D.flags||D.flags.ded!==key());
  function go(n){if(P.over)return;if(n>13&&!hasDed())return end();if(n>14)return end();P.until=step(n)}
  function tick(){if(P.over)return;P.raf=requestAnimationFrame(tick);const now=performance.now();if(P.last&&now-P.last>400)P.t0+=now-P.last-16;P.last=now;const t=(now-P.t0)/1000;
    try{const s=P.slide;if(s){const f=calm?(t>1?1:0):clamp((t-s.a)/(s.b-s.a),0,1);if(f!==s.c.f)draw(s.c,f);if(f===1)P.slide=null}
      if(P.mug){const x=P.mug;x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,200,190);SN.put(x,mugC(0,1),96,170,{sx:3.7,sy:3.7});steam(x,94,96,{t},2.2,.9)}}catch(e){SN.fail(e,'credits');return end()}
    if(t>P.until)go(P.n+1)}
  function end(quiet){if(P.over)return;P.over=true;open26=null;cancelAnimationFrame(P.raf);removeEventListener('keydown',keys);root.style.pointerEvents='none';const bye=()=>{for(const c of P.cards)c.cv.width=0;U.bin(root);const c=document.createElement('canvas');c.width=c.height=4;SN.scene.photo(c.getContext('2d'),1,4,4)};if(quiet||calm||!root.animate)bye();else{root.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'});setTimeout(bye,430)}if(!quiet&&done)done()}
  const tap=()=>{const t=(performance.now()-P.t0)/1000;if(t<.35)return;if(P.n>=1&&P.n<=12&&P.slide&&t<P.slide.b){draw(P.slide.c,1);P.slide=null;P.until=min(P.until,t+1.6);return}go(P.n+1)},keys=e=>{if(e.key==='Escape')end();else if(e.key==='Enter'||e.key===' '||e.key==='ArrowRight'){if(!(e.target&&e.target.tagName==='BUTTON'))tap()}};
  root.addEventListener('click',e=>{if(!e.target.closest('button'))tap()});addEventListener('keydown',keys);open26={end,get step(){return P.n}};
  A.track('credits',{fade:1});if(!calm&&!o.after&&root.animate)root.animate([{opacity:0},{opacity:1}],{duration:500});go(o.at||0);tick();return open26}
/* the player shows s27; whoever asked for it gets the credits too. A single panel (tests) stays a single panel */
const play0=SN.scene.play,stop0=SN.scene.stop;
SN.scene.play=(id,done,o={})=>id==='s27'&&o.panel==null?play0(id,()=>{layer.n=0;try{credits(done,{after:1})}catch(e){SN.fail(e,'credits');if(open26)open26.end(true);if(done)done()}},o):play0(id,done,o);
SN.scene.stop=()=>{if(open26)open26.end(true);stop0()};
SN.scene.credits=credits;
})(globalThis.SN=globalThis.SN||{});
