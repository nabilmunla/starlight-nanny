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
const pen=(x,s,X,Y,size,c='#3F2A58',r=0,al0='center')=>{x.save();x.translate(X,Y);x.rotate(r);x.font=hand().replace('1px',size+'px');x.textAlign=al0;x.fillStyle=c;x.fillText(s,0,0);x.restore()};
const ru=()=>SN.lang!=='en';
/* a soft ribbon through points: a scarf in the hand. w wide */
const ribbon=(x,p,w,o={})=>{const c=o.col||'#8ED0D6',go=()=>{x.beginPath();x.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length-1;i++){const e=i===p.length-2?p[i+1]:[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];x.quadraticCurveTo(p[i][0],p[i][1],e[0],e[1])}};
  x.save();x.lineJoin='round';x.lineCap='butt';
  const n=p.length,a=p[n-1],b=p[n-2],d=Math.atan2(a[1]-b[1],a[0]-b[0]),u=cos(d),v=sin(d);if(o.fringe!==0)for(let i=0;i<5;i++){const f=(i-2)*w*.2;for(const[c2,l]of[[INK,3.4],[c,1.7]]){x.strokeStyle=c2;x.lineWidth=l;x.lineCap='round';x.beginPath();x.moveTo(a[0]-v*f-u,a[1]+u*f-v);x.lineTo(a[0]-v*f*1.15+u*w*.42,a[1]+u*f*1.15+v*w*.42);x.stroke()}}
  x.lineCap='butt';go();x.strokeStyle=INK;x.lineWidth=w+4;x.stroke();go();x.strokeStyle=dk(c,.16);x.lineWidth=w;x.stroke();go();x.strokeStyle=c;x.lineWidth=w*.72;x.stroke();x.save();x.translate(-w*.06,-w*.12);go();x.strokeStyle=lt(c,.5);x.lineWidth=w*.2;x.stroke();x.restore();go();x.strokeStyle='rgba(47,120,140,.35)';x.lineWidth=w*.06;x.setLineDash([w*.5,w*.35]);x.stroke();x.restore()};
const smoke=()=>spr('smoke2',40,40,20,20,g=>{g.fillStyle=rad(g,0,0,20,[0,'rgba(238,236,250,.75)'],[.5,'rgba(230,228,246,.35)'],[1,'rgba(230,228,246,0)']);g.fillRect(-20,-20,40,40)},2);
/* sock over a shoe: everybody is in socks in the end */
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
  shape(g,'M-6 -32C6 -36 26 -35 33 -25C36 -15 33 -9 28 -8C24 -11 19 -9 16 -7C11 -11 6 -7 2 -9C-4 -10 -9 -22 -6 -32z',-9,-35,44,28,{col:'#A5D8D0',ink:1,lw:1.1,tex(){folds(g,[[4,-33,0,-10,5],[18,-34,18,-8,5]],'#A5D8D0',.5);K.stitch(g,'M-4 -13q6 5 10 1q6 -3 10 1q7 -3 14 0','rgba(255,250,235,.9)',.7)}})});
const cradle=(x,X,Y,k,T,o={})=>{const r=T.calm?0:sin(T.t*1.7)*.008;x.save();x.translate(X,Y);x.rotate(r);x.scale(k*(o.dir||1),k);SN.put(x,basketB(),0,0);x.restore();
  if(o.scarf){x.save();x.translate(X,Y);x.scale(k*(o.dir||1),k);const s=o.scarf;ribbon(x,[[-3,-27],[-12,-23],[-21,-24],[-29,-20-s*2],[-33,-12]],6.4);x.restore()}
  who(x,'coco',X-9*k*(o.dir||1),Y-22.4*k,k*.98,{anim:'inbed',face:o.face||'sleep',t:T.t+1,dir:o.dir||1});
  x.save();x.translate(X,Y);x.rotate(r);x.scale(k*(o.dir||1),k);SN.put(x,basketF(),0,0,{sy:1+.012*sin(T.t*1.5)});x.restore()};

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
  light:{amb:'#837FB4',pools:[[206,262,200,'#FFCB8E',1],[206,250,90,'#FFEBC4',.85],[150,390,170,'#FFC384',.7]],glow:[[214,236,70,'#FF9A45',.45]],vig:.52},
  back:{paint:x=>{S.coupe(x);at(x,0,0,2.4,g=>{/* the berth on the left is rather full tonight */SN.cast.draw(g,'coco',4,25,{k:.74,anim:'inbed',face:'o',t:1,shadow:false});SN.put(g,big('pomp',30,24,15,20,q=>{shape(q,'M-10 2C-11 -9 11 -9 10 2z',-10,-9,20,11,{col:'#E3A93B',ink:1,lw:1.2});for(const s of[-1,1])el(q,s*2.4,-10,3.6,3.6,'#F6E7CE',INK,1)},5),21,21);shape(g,'M-7 34C-5 23 2 25 7 24C11 20 17 20 21 23C26 21 32 25 34 34z',-7,18,42,16,{col:'#C9525E',lw:.8,tex(){folds(g,[[4,24,2,33,3],[14,21,15,33,3],[25,23,25,33,3]],'#C9525E',.5)}})})}},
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
const NIGHTAMB='#66629C',LAMP=[[200,262,190,'#FFC98A',1],[200,258,100,'#FFEBC8',.95]];
const lampT=(x,X,Y,k)=>at(x,X,Y,k,g=>SN.put(g,big('tlamp',30,36,15,34,q=>K.lamp(q,-9,-28,18,28,{kind:'table',col:'#E9725E',col2:'#D9A441'}),5),0,0));
/* the compartment from nearer: the same painting through a longer lens. z times, dx,dy = shift */
const near=(z,dx,dy)=>({paint:x=>at(x,dx,dy,z,g=>S.coupe(g)),win:[WIN[0]*z+dx,WIN[1]*z+dy,WIN[2]*z,WIN[3]*z]});
const E2=near(1.7,-20,-60),E3=near(2.6,-330,-196),E4=near(2.1,-300,-90),E6=near(1.62,-128,-48),E7=near(1.9,-330,-120);
/* two people in a dark window, faint, like people in dark windows */
const mirror=(x,T,r,list,a=.34)=>{x.save();x.beginPath();x.rect(...r);x.clip();x.globalAlpha=a;for(const c of list)SN.cast.draw(x,c.who,c.x,c.y,{shadow:false,t:T.t+2,...c,id:'mir'+c.who});x.restore()};
Z.s18=[
/* 1. nobody looks at anybody */
{ music:'tender',tod:1,loop:'wheels',sfx:[[.6,'cup',{v:.4}]],delay:2,wait:1.4,still:4,move:{zoom:1.06,at:[200,300],dur:22},
  light:{amb:NIGHTAMB,pools:[...LAMP,[200,400,150,'#FFC384',.8]],glow:[[200,244,84,'#FF9A45',.5],[200,240,22,'#FFF0C8',.6]],vig:.6},
  back:{paint:x=>S.coupe(x)},live(x,T){nightPass(x,T,WIN,{off:3})},
  cast:[{who:'dasha',x:72,y:424,k:3.15,dir:1,anim:'sit',sit:true,tool:'glass',face:T=>T.l(0)>1.2?'think':'calm',look:T=>T.t<1.6?[.8,.9]:T.l(0)>1.4?[1,-.1]:[.6,.9],z:400},{who:'gloria',x:326,y:426,k:3.15,dir:-1,anim:'sit',sit:true,face:T=>T.l(0)<0?'calm':'sad',look:T=>T.l(0)<1.6?[-.7,.9]:[-.2,1],z:401}],
  props:[{z:300,x:200,y:300,draw(x){SN.put(x,tableS(),0,0)}},{z:301,x:0,y:0,draw(x,T){lampT(x,200,296,1.9);tea(x,164,297,.66,T);tea(x,240,297,.66,T,{steam:.4})}},{z:440,x:0,y:0,draw(x,T){cradle(x,200,446,2.1,T,{scarf:.6})}}],
  over(x,T){sweep(x,T,.13,2.6)} },
/* 2. */
{ sfx:[[.2,'sip',{v:.3}]],delay:1,wait:1,move:{zoom:1.05,at:[170,240],dur:20},
  light:{amb:NIGHTAMB,pools:[[250,300,240,'#FFC98A',1],[200,270,140,'#FFE9CC',.95],[150,420,130,'#FFC384',.6]],glow:[[330,330,120,'#FF9A45',.5]],vig:.6},
  back:{paint:E2.paint},live(x,T){nightPass(x,T,E2.win,{off:7})},
  cast:[{who:'dasha',x:160,y:520,k:5.3,dir:1,anim:'sit',sit:true,tool:'glass',face:T=>T.l(0)<0?'calm':T.l(0)<2.6?'smile':'think',look:T=>T.l(0)<.9?[1,-.1]:T.l(0)<2.4?[.5,.8]:[1,0]}],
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
  cast:[{who:'gloria',x:236,y:640,k:7,dir:-1,anim:'sit',sit:true,shadow:false,face:T=>T.l(0)<0?'flat':T.l(0)<1.7?'smile':'sad',look:T=>T.l(0)<0?[-.3,1]:T.l(0)<1.9?[-1,0]:[-.5,1]}],
  over(x,T){sweep(x,T,.15,1.2)} },
/* 5. said to the window. We are outside, in the dark, and hear it anyway */
{ music:'hush',delay:1.6,wait:1.4,still:5.6,sfx:[[.2,'wind',{v:.3}]],move:{zoom:1.05,at:[200,220],dur:24},
  light:{amb:'#837FB6',pools:[[200,210,210,'#FFE0B4',1],[200,230,130,'#FFFFFF',.5]],glow:[[200,200,190,'#FF9A45',.2]],vig:.6},
  back:{paint:x=>{const c='#2F5D50';fill(x,lin(x,0,0,0,474,[0,dk(c,.25)],[.4,c],[1,dk(c,.4)]));for(let i=0;i<9;i++){x.fillStyle='rgba(20,30,50,.22)';x.fillRect(-4+i*56,-M,2,H+28);x.fillStyle='rgba(255,250,220,.12)';x.fillRect(-1+i*56,-M,1.6,H+28)}x.fillStyle='#E9D9B0';x.fillRect(-M,398,W+28,11);x.fillRect(-M,415,W+28,3);grain(x,-M,-M,W+28,H+28,.5);
      shape(x,rd(34,28,332,334,26),34,28,332,334,{col:'#C98B52',lw:2.6,tex(){K.fibres(x,34,28,332,334,SN.rng(7),'v',.14)}});path(x,rd(54,48,292,294,16),rad(x,200,180,240,[0,'#E9B676'],[.55,'#B9793E'],[1,'#6E4038']),dk('#C98B52',.5),2);
      inside(x,rd(54,48,292,294,16),()=>{at(x,60,18,1,g=>{K.boards(g,-20,20,320,330,{flat:'v',col:'#B97A48',n:7,rnd:SN.rng(61)});g.fillStyle='rgba(74,31,61,.16)';g.fillRect(-20,20,320,330)});K.box(x,40,96,320,14,{col:'#8E5430',r:2});at(x,0,0,1,g=>K.cloth(g,40,70,320,28,{col:'#D9C7A8',pattern:'stripe',step:14,col2:'#B96A72',flare:0,hem:'flat',folds:6}))})}},
  cast:[{who:'dasha',x:100,y:356,k:2.5,dir:1,anim:'sit',sit:true,face:'sad',look:[1,.2],clip:[54,48,292,294],shadow:false,z:1,a:.9},{who:'gloria',x:252,y:496,k:5.9,dir:-1,anim:'idle',t:1,face:T=>T.l(0)<0?'calm':T.l(0)<3.4?'sad':'tired',look:T=>T.l(0)<.6?[-.5,.6]:T.l(0)<3.4?[-.8,.1]:[-.2,1],clip:[54,48,292,294],shadow:false,z:2}],
  over(x,T){/* the night lies on the glass */const t=T.calm?2:T.t;x.save();x.beginPath();x.rect(56,50,288,290);x.clip();x.fillStyle=lin(x,0,50,0,340,[0,'rgba(38,44,104,.42)'],[.5,'rgba(38,44,104,.12)'],[1,'rgba(38,44,104,.3)']);x.fillRect(50,44,300,300);x.globalAlpha=.3;const s=big('refl2',300,300,0,0,g=>{const R=SN.rng(12);for(let i=0;i<13;i++)soft(g,`M${-20+R()*60} ${150+R()*140}H${200+R()*120}`,'#1E2454',5+R()*9,.8)},1);
      for(let i=-1;i<2;i++){const f=((-t*170)%300+300)%300;x.drawImage(s.c,56+f+i*300,40,301,300)}x.globalAlpha=1;x.globalCompositeOperation='screen';for(let i=0;i<2;i++){const u=((t*.13+i*.5)%1),X=460-u*560;x.globalAlpha=.8;SN.put(x,K.glow(64,'#FFC774'),X,120+i*70,{sx:.8,sy:.8});x.globalAlpha=.9;SN.put(x,K.glow(64,'#FFF4D0'),X,120+i*70,{sx:.2,sy:.2})}x.restore();
    path(x,'M96 338L164 52H196L128 338z','rgba(255,255,255,.09)');path(x,'M212 338L280 52H290L222 338z','rgba(255,255,255,.09)');/* where she breathes */const b=.5+.5*sin(t*1.2);x.globalAlpha=.5*b;SN.put(x,smoke(),186,268,{sx:1.5,sy:.9});x.globalAlpha=1} },
/* 6. out of the blanket comes something blue */
{ music:'tender',delay:2.6,wait:1.5,still:5,sfx:[[.7,'fabric',{v:.7}]],move:{zoom:1.05,at:[190,320],dur:22},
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
  cast:[{who:'gloria',x:216,y:520,k:5.8,dir:-1,shadow:false,sit:true,anim:T=>T.l(0)<5.2?'clap':'sit',t:T=>T.l(0)<5.2?.04+.006*sin(T.t*2):T.t,face:T=>T.l(0)<0?T.t<1.6?'o':'sad':T.l(0)<2.2?'smile':T.l(0)<5.2?'calm':'calm',look:T=>T.l(0)<0||T.l(0)>5.2?[-.3,1]:[-.9,.1],z:300}],
  props:[{z:305,x:0,y:0,draw(x,T){const q=T.l(0),a=io(N(2.2,3,q)),b=io(N(5.2,6.8,q));if(b>=1)return;/* held; then to the eyes; then given back */const X=lerp(212,150,b),Y=lerp(lerp(384,318,a),432,b),w=lerp(24,30,a),f=sin(T.t*1.3)*2;
      ribbon(x,[[X+lerp(40,30,a),Y+lerp(76,96,a)],[X+lerp(44,36,a),Y+34],[X+lerp(24,26,a),Y-2],[X,Y+lerp(5,-6,a)],[X-lerp(26,28,a),Y-2],[X-lerp(46,38,a)+f,Y+36],[X-lerp(42,32,a)+f,Y+lerp(82,104,a)]],w);if(b<.4)for(const s of[-1,1])SN.put(x,fist(),X+s*lerp(24,26,a),Y+lerp(4,8,a),{sx:5.6*s,sy:5.6,rot:s*-.5})}},
    {z:440,x:0,y:0,draw(x,T){const b=T.l(0)>6.6?1:0;cradle(x,92,476,2.5,T,{scarf:b,dir:1})}}] }];
const fist=()=>spr('fist',14,12,4,6,g=>SN.cast.brush.hand(g,'g',{l:'#fff1e2',m:'#ffdcc0',d:'#efb294',line:INK}));

/* ================= Granny's ================= */
/* the mountain with two peaks. X = middle, Y = foot, k 1 = 260 wide. One would have been lonely */
S.elbrus=(x,X,Y,k=1,o={})=>at(x,X,Y,k,g=>{const c=o.col||'#DDE6F2',s=o.sh||'#A9B8D8';const d='M-150 6C-110 -20 -92 -46 -66 -74C-54 -90 -46 -96 -38 -97C-28 -96 -20 -80 -8 -72C2 -82 10 -100 24 -106C38 -108 48 -88 62 -70C84 -44 110 -20 150 6z',p=path(g,d,lin(g,0,-106,0,6,[0,'#FFFFFF'],[.5,c],[1,mix(c,s,.7)]),al(dk(s,.2),.5),.8);
  inside(g,p,()=>{for(const q of['M-38 -97C-34 -76 -46 -60 -36 -44C-30 -34 -44 -20 -30 6H-8C-14 -16 -2 -34 -8 -50C-10 -62 -8 -70 -8 -72C-20 -80 -28 -96 -38 -97z','M24 -106C28 -84 18 -70 30 -52C40 -36 28 -20 44 6H152C110 -20 84 -44 62 -70C48 -88 38 -108 24 -106z'])path(g,q,al(s,.62));for(const q of['M-66 -74q8 14 -2 26t4 30','M-20 -60q-8 14 0 26','M52 -74q-6 18 6 28t0 26','M4 -76q6 16 -2 30t6 26','M84 -40q-4 12 6 22'])soft(g,q,mix(s,'#7E8FBC',.4),2.4,.35);for(const q of['M-44 -90q-12 22 -30 44','M18 -100q-14 22 -14 44'])soft(g,q,'#fff',3,.8);grain(g,-150,-108,300,114,.4)})});
/* her house from the lane. X,Y = middle of the porch step */
S.izba=(x,X,Y,k=1,o={})=>at(x,X,Y,k,g=>{const lit=o.lit||0,sn=o.snow||0,B='#5E9BC4';K.log(g,-62,-66,124,66,{col:'#BE8D5E',size:9.4,ends:'lr',rnd:SN.rng(5)});
  shape(g,'M-78 -62L0 -118L78 -62z',-78,-118,156,56,{col:'#A97A50',lw:.8,tex(){for(let i=0;i<20;i++){g.fillStyle=i%2?'rgba(84,36,24,.2)':'rgba(255,240,205,.16)';g.fillRect(-78+i*8,-118,1.2,60)}}});
  for(const[c,w]of[[dk('#9BA3AE',.45),9],['#9BA3AE',7]])path(g,'M-84 -58L0 -118L84 -58',null,c,w);if(sn)path(g,'M-85 -62L0 -123L85 -62',null,'#F4F7FD',6*sn);path(g,'M-80 -53L0 -110L80 -53',null,B,2.4);
  K.brick(g,30,-128,13,26,{col:'#C9694A',rnd:SN.rng(2)});if(sn)rr(g,28.6,-131,16,4,2,'#fff');
  const w=(a,b,q,h)=>{for(const s of[0,1])K.box(g,s?a+q+1:a-7,b,6,h,{col:B,mat:'paint',r:.6});win(g,a,b,q,h,()=>{fill(g,lit?rad(g,a+q/2,b+h*.6,h*1.1,[0,'#FFF6C6'],[.6,'#FFD27A'],[1,'#E9963F']):lin(g,0,b,0,b+h,[0,'#7E9ABA'],[1,'#BFD3E2']),a,b,q,h)},{col:'#F3EFE4'});if(sn)rr(g,a-4,b+h+1.4,q+8,2.6,1.3,'#fff')};
  w(-46,-44,20,23);w(26,-44,20,23);w(-7,-94,14,14);S.door(g,-10,-46,20,43,{col:B,knob:.84});for(const y of[-3,1])K.box(g,-16-(y>0?4:0),y,32+(y>0?8:0),4.4,{col:'#A97A50',r:.6})});
const pailS=()=>big('pailS',40,46,20,42,g=>{contact(g,0,0,14,3,.45);path(g,'M-12 -18Q-16 -36 0 -37T12 -18',null,'#6E6A78',1.6);for(let i=0;i<9;i++){const a=-8+(i*5.7)%17,b=-20-(i*3.3)%8;el(g,a,b,4.6,4.4,rad(g,a-1.4,b-1.6,6.6,[0,'#FFB09A'],[.4,'#D84B3E'],[1,'#8E1F2A']),INK,.9);path(g,`M${a} ${b-3.6}l1 -2.4`,null,'#5E3A2A',.9)}K.metal(g,-12,-18,24,18,{d:'M-12 -18H12L9.4 0Q0 2 -9.4 0z',col:'#A9B3BE',ink:1,lw:1.2});path(g,'M-11.4 -13H11.4',null,'rgba(60,64,96,.35)',.8)},4);
const fence=(x,Y,h,o={})=>{const c=o.col||'#7FA9C6',n=o.n||24,w=(W+28)/n;for(const y of[.3,.72])rr(x,-M,Y-h*y,W+28,h*.09,1,lin(x,0,Y-h*y,0,Y-h*y+h*.09,[0,lt(c,.2)],[1,dk(c,.25)]),dk(c,.4),.8);for(let i=0;i<n;i++){const X=-M+i*w+1.4;if(o.gap&&X+w/2>o.gap[0]&&X+w/2<o.gap[1])continue;const q=h+((i*7)%3)*1.6,d=`M${X} ${Y}V${Y-q+7}L${X+w*.38} ${Y-q}L${X+w*.76} ${Y-q+7}V${Y}z`;shape(x,d,X,Y-q,w*.76,q,{col:c,side:true,lw:1,grain:.3});if(o.snow)path(x,`M${X-1} ${Y-q+7}L${X+w*.38} ${Y-q-1.6}L${X+w*.76+1} ${Y-q+7}q${-w*.4} -3 ${-w*.76-2} 0z`,'#fff')}};
const gatePost=(x,X,Y,h,o={})=>{contact(x,X,Y,15,4,.5);shape(x,rd(X-9,Y-h,18,h,3),X-9,Y-h,18,h,{col:'#7FA9C6',side:true,lw:1.3});el(x,X,Y-h-8,10,10,rad(x,X-3,Y-h-12,15,[0,'#fff'],[.5,'#9CC0D8'],[1,'#5E86A6']),'#4E7492',1.2);if(o.snow){x.save();x.beginPath();x.rect(X-14,Y-h-24,28,14);x.clip();el(x,X,Y-h-9,11,11,'#fff');x.restore()}};
/* autumn, an apple tree nobody can keep up with */
const appleTree=(x,X,Y,k,o={})=>at(x,X,Y,k,g=>{contact(g,0,0,26,5,.45);shape(g,'M-6 0C-5 -26 -9 -40 -26 -58L-22 -61C-8 -48 -4 -52 -3 -72H2C2 -50 6 -46 24 -62L27 -58C10 -42 5 -26 7 0z',-26,-72,54,72,{col:'#8E6A54',lw:1,tex(){g.fillStyle='#F4F1EA';g.fillRect(-10,-24,20,26)}});const R=SN.rng(o.seed||4);for(let i=0;i<150;i++){const t=R()*TAU,q=Math.sqrt(R()),a=cos(t)*44*q,b=-78+sin(t)*30*q;if(o.snow)K.leaf(g,a,b,5,3.4,{rot:R()*TAU,col:mix('#8E6A54','#B9885E',R()),line:0});else K.leaf(g,a,b,9,6.4,{rot:R()*TAU,col:['#D9803A','#E3A93B','#B9502F','#C9A24A'][i%4],line:al('#7E3A24',.5),lw:.4})}for(let i=0;i<(o.apples==null?15:o.apples);i++){const t=i*2.4,q=.35+((i*7)%6)/9,a=cos(t)*42*q,b=-76+sin(t)*28*q;el(g,a,b,4.4,4.2,rad(g,a-1.4,b-1.6,6.4,[0,'#FFB09A'],[.4,'#D84B3E'],[1,'#8E1F2A']),INK,.8)}});
/* the lane before the gate. o: sky, snow 0..1, lit, gap */
S.lane=(x,o={})=>{const sn=o.snow||0,l=o.line||286;sky(x,o.sky||['#8FC0DE','#CFE3EC','#F9EBCB'],l);if(!sn)for(const c of[[60,60,1.1],[330,40,.8]])cloud(x,...c);S.elbrus(x,o.mx||120,l-28,o.mk||1.25);S.trees(x,[[-6,l-6,34],[26,l-4,24],[378,l-6,36],[404,l-2,30]],sn?'#A9B2CC':'#C98A4A');
  at(x,0,l-30,2.4,g=>sn?K.snow(g,-6,0,172,30,{kind:'field'}):K.grass(g,-6,0,172,30,{col:'#A8A05A',rnd:SN.rng(4)}));if(o.mid)o.mid(x,l);
  at(x,0,l+40,2.4,g=>sn?K.snow(g,-6,0,172,70,{kind:'field',rnd:SN.rng(3)}):K.grass(g,-6,0,172,70,{col:'#9E9652',rnd:SN.rng(5)}));const g0=o.path||[172,228,110,300],p=path(x,`M${g0[0]} ${l+38}H${g0[1]}L${g0[3]} 474H${g0[2]}z`,lin(x,0,l+38,0,474,sn?[0,'#D3DCEC']:[0,'#C2A07A'],sn?[1,'#EEF2F9']:[1,'#DFC49C']));inside(x,p,()=>grain(x,80,l+30,260,160,.6))};

/* ================= 19. s19 Apples ================= */
const line9=(T,i)=>T.calm?0:sin(T.t*1.6+i)*.006;
Z.s19=[
{ music:'granny',tod:.1,sfx:[[.4,'hen',{v:.5}],[1.6,'thud',{v:.3}]],fx:'leaves',move:{zoom:1.05,at:[200,250]},
  light:{amb:'#FFF4E6',pools:[[200,220,200,'#FFFFFF',.7]],vig:.3},
  back:{paint:[x=>S.lane(x,{mx:112,mk:1.3,mid(g,l){S.izba(g,262,l+34,1.36)}}),x=>{appleTree(x,34,372,1.7);fence(x,352,60,{gap:[142,262]});gatePost(x,140,356,92);gatePost(x,264,356,92)},
    x=>{/* forty, as promised */const P=[];for(let r=0;r<4;r++)for(let i=0;i<14;i++){const X=-4+i*31+(r%2)*15,Y=372+r*27,q=N(330,474,Y);if(X>lerp(158,96,q)&&X<lerp(244,302,q))continue;P.push([X,Y,1+r*.13])}for(const[X,Y,k]of P.slice(0,40))SN.put(x,pailS(),X,Y,{sx:k,sy:k})}]},
  cast:[{who:'zoya',x:204,y:362,k:2.75,dir:-1,anim:'hips',face:T=>T.l(0)>2?'flat':'sly',look:[-.2,.7],z:362},{who:'dashaBack',x:200,y:468,k:2.4,tool:'suitcase',z:468}],
  props:[{z:900,x:0,y:0,draw(x,T){/* and one more */const u=(T.t%3.4)/.7;if(u<1&&!T.calm)SN.put(x,spr('ap1',12,14,6,8,g=>SN.items.O.apple&&at(g,0,4,.62,q=>SN.items.O.apple[4](q))),58,lerp(236,352,u*u),{sx:1.5,sy:1.5})}}] },
{ sfx:[[.8,'sneeze',{v:.4}]],move:{pan:[-8,0],zoom:1.03},
  light:{amb:'#FFF1E2',pools:[[290,240,190,'#FFFFFF',.7]],vig:.32},
  back:{paint:x=>{S.lane(x,{line:210,mx:300,mk:1.2});fence(x,356,96,{n:16})}},
  cast:[{who:'rex',x:204,y:404,k:2.6,dir:1,anim:'idle',t:1,face:'smile',look:[1,-.2],outfit:{moustache:1,hat:'beanie',tacheY:2},shadow:false,z:10},{who:'gloria',x:150,y:404,k:2.6,dir:1,anim:'idle',face:'smile',look:[1,-.1],outfit:{moustache:1},shadow:false,z:11},{who:'violetta',x:44,y:408,k:2.6,dir:1,anim:'idle',t:1,face:'flat',look:[1,0],outfit:{moustache:1},shadow:false,z:9},{who:'tim',x:92,y:410,k:2.6,dir:1,anim:'idle',t:1.4,face:'worry',look:[1,0],outfit:{},shadow:false,z:8},{who:'max',x:112,y:392,k:2.6,dir:1,anim:'idle',t:1,face:'proud',look:[1,-.3],outfit:{moustache:1},shadow:false,z:12},{who:'ruby',x:182,y:398,k:2.5,dir:1,anim:'idle',t:1,face:'flat',look:[1,-.2],outfit:{moustache:1},shadow:false,z:13},
    {who:'dasha',x:142,y:480,k:3.6,dir:1,anim:'idle',t:easy,outfit:{coat:true},face:T=>T.l(1)>=0?'flat':'calm',look:T=>T.l(1)>1.6?[1,-.1]:T.l(1)>=0?[0,-.6]:[1,0],z:30,shadow:false},{who:'zoya',x:302,y:470,k:3.9,dir:-1,anim:'hips',face:T=>T.l(1)>1?'sly':'think',look:T=>T.l(1)<0?[-1,-.4]:[-.9,.1],z:31}],
  props:[{z:20,x:0,y:0,draw(x){SN.put(x,fenceS(),0,0)}}] },
{ sfx:[[.7,'thud',{v:.4}],[1.4,'thud',{v:.4}]],wait:.5,delay:.7,still:3.6,move:{zoom:1.05,at:[180,300]},
  light:{amb:'#E9D6D2',pools:[[80,170,170,'#FFFFFF',.9],[180,360,190,'#FFF0D8',.95]],vig:.4},
  back:{paint:x=>{room(x,{z:2.4,line:296,wallKind:'log',wall:{col:'#C69664',size:15},floor:{col:'#B5744C'}});at(x,24,58,2.4,g=>S.door(g,0,0,46,99,{frame:'#5E9BC4',open:lin(g,0,0,0,99,[0,'#BFE0EC'],[.7,'#F9EBCB'],[1,'#C9B070'])}));S.elbrus(x,80,262,.36);
      at(x,208,70,2.4,g=>{K.box(g,0,18,66,3.4,{col:'#8E6040',r:1});for(let i=0;i<5;i++)path(g,`M${7+i*13} 21v6q3 3 4 -1`,null,'#6E6A78',1.4)});at(x,236,122,2.2,g=>{item(g,'coat',8,44,1.25);item(g,'scarf',44,30,1)});K.carpet(x,40,398,260,56,{kind:'rug',col:'#7E9460',col2:'#E9D3A8'})}},
  cast:[{who:'gloria',x:36,y:366,k:2.6,dir:1,anim:'idle',t:1,face:'o',look:[1,.3],z:1},{who:'max',x:92,y:372,k:2.5,dir:1,anim:'idle',t:1,face:'o',look:[1,.2],z:2},{who:'rex',x:186,y:426,k:3.5,dir:1,anim:'carry',mv:0,ph:0,face:T=>T.l(0)<1?'worry':'smile',look:[1,-.1],outfit:{shoes:0},z:10},{who:'zoya',x:322,y:434,k:3.6,dir:-1,anim:T=>T.l(0)<2?'point':'hips',face:T=>T.l(0)<2.2?'flat':'proud',look:[-1,.4],z:11}],
  props:[{z:12,x:0,y:0,draw(x){/* his shoes, held like two caught fish */for(const s of[0,1]){x.save();x.translate(184+s*24,330+s*3);x.rotate(.1-s*.2);SN.put(x,shoeB(),0,0,{sx:1.6,sy:1.6});x.restore()}}},{z:3,x:0,y:0,draw(x){for(const[a,b,c]of[[262,392,'#2FA9AE']])SN.put(x,shoeB(),a,b,{sx:1.1,sy:1.1})}}] },
{ music:'comic',move:{pan:[9,0],zoom:1.03},gap:.4,
  light:{amb:'#FFF2E2',pools:[[190,230,200,'#FFFFFF',.6]],vig:.3},
  back:{paint:x=>{S.lane(x,{line:236,mx:320,mk:.95,path:[0,400,-60,470],mid(g,l){S.izba(g,70,l+20,.8);S.izba(g,196,l+14,.66);S.izba(g,392,l+24,.86)}});fence(x,322,44,{n:28,col:'#B9A07E'})}},
  cast:[{who:'zoya',x:T=>T.calm?206:lerp(176,232,N(0,9,T.t)),y:430,k:3.4,dir:1,anim:'walk',ph:T=>T.t*3.4,face:'smile',look:[1,0],z:20},
    {who:'guest3',x:330,y:396,k:3,dir:-1,anim:T=>'bow',p:T=>.32+.1*sin(T.t*1.4),face:'calm',z:9},{who:'guest2',x:72,y:392,k:3,dir:1,anim:'wave',face:'calm',z:8},{who:'guest1',x:384,y:440,k:3.1,dir:-1,anim:'salute',face:'calm',z:30},{who:'guest5',x:18,y:446,k:2.9,dir:1,anim:'giggle',face:'calm',z:31}],
  props:[{z:21,x:T=>T.calm?250:lerp(220,276,N(0,9,T.t)),y:392,draw(x){SN.put(x,pailS(),0,10,{sx:.95,sy:.95})}}] }];
const fenceS=()=>big('fence19',432,130,16,20,g=>{g.translate(0,-260);fence(g,358,92,{n:16})},2.2);
const shoeB=()=>spr('shoeB',40,30,14,6,g=>{shape(g,'M-9 -3H4C4 5 9 9 18 11C24 13 24 20 20 20H-10C-12 12 -10 4 -9 -3z',-12,-3,34,23,{col:'#5E4038',ink:1,lw:1.6});shape(g,rd(-11,17,34,4.6,1.6),-11,17,34,4.6,{col:'#3A2A34',ink:1,lw:1.2});path(g,'M4 2l5 -2M5 6l5 -2',null,'#E9D3A8',1.2)});

/* ================= 20. s20 Open wide ================= */
const dentist=()=>big('dchair',170,210,85,196,g=>{contact(g,0,0,52,8,.5);shape(g,rd(-34,-12,68,12,6),-34,-12,68,12,{col:'#8E98A8',ink:1,lw:2});K.metal(g,-8,-44,16,34,{col:'#A9B3BE',ink:1,lw:2});shape(g,rd(-46,-62,96,20,8),-46,-62,96,20,{col:'#6FA39A',ink:1,lw:2.4});shape(g,'M-58 -156C-60 -164 -30 -168 -26 -156L-18 -58H-44z',-60,-166,42,108,{col:'#7FB3A9',ink:1,lw:2.4});shape(g,rd(-66,-186,40,28,11),-66,-186,40,28,{col:'#8FC3B9',ink:1,lw:2.4});shape(g,'M44 -58L74 -14L60 -8L30 -46z',30,-58,44,50,{col:'#6FA39A',ink:1,lw:2.2});K.metal(g,56,-14,30,8,{col:'#A9B3BE',ink:1,lw:2})});
const veranda=(x,o={})=>{room(x,{z:2.4,line:300,wallKind:'boards',wall:{flat:'v',col:'#D9C39C',n:16},floor:{col:'#B98256'}});at(x,26,52,2.4,g=>{win(g,0,0,108,60,()=>{fill(g,lin(g,0,0,0,60,[0,'#A9CBE2'],[1,'#F9EBCB']),0,0,108,60);S.elbrus(g,30,52,.3);S.trees(g,[[96,64,16]],'#D9803A')},{col:'#E9F0F0',bars:'none'});for(let i=1;i<4;i++)K.box(g,i*27-1.2,0,2.4,60,{col:'#DCE8EA',mat:'paint',r:.4});for(let i=0;i<8;i++){const c=['#E4574D','#F2B632','#5E9BC4','#7EB06A'][i%4];x.globalAlpha=.8;rr(g,i*13.5+.8,1,12,9,.6,al(c,.75),'#DCE8EA',1.2);x.globalAlpha=1}})};
Z.s20=[
{ music:'comic',tod:.3,sfx:[[.3,'plate',{v:.3}],[1.8,'babylaugh',{v:0}]],move:{zoom:1.05,at:[200,240]},
  light:{amb:'#EADAD8',pools:[[186,200,150,'#FFFFFF',1],[186,300,180,'#FFF0D8',.8]],glow:[[214,108,70,'#FFE9B0',.5]],vig:.42},
  back:{paint:x=>{veranda(x);at(x,300,404,1,g=>K.box(g,0,-44,80,56,{col:'#F3EBDD',mat:'paint',r:3,shadow:true}))}},
  cast:[{who:'tim',x:176,y:446,k:3.7,dir:1,anim:'sit',sit:true,face:T=>T.l(1)>=0?'shout':T.l(0)>1?'o':'worry',talk:false,look:[.6,-1],shadow:false,z:20,rot:-.1},{who:'zoya',x:310,y:446,k:3.6,dir:-1,anim:'point',face:'think',look:[-1,-.1],z:30}],
  props:[{z:10,x:182,y:452,draw(x){SN.put(x,dentist(),0,0,{sx:1.32,sy:1.32})}},{z:31,x:240,y:336,draw(x){/* the little mirror */path(x,'M-2 2L-24 -14',null,INK,5);path(x,'M-2 2L-24 -14',null,'#D3DCE6',2.6);el(x,-29,-17,8,8,rad(x,-31,-20,10,[0,'#fff'],[1,'#9CC0D8']),INK,1.6)}},
    {z:40,x:330,y:362,draw(x){thing('apple')(x,0,0,1.7);SN.put(x,big('teeth',50,36,25,30,g=>{for(const s of[0,1]){shape(g,s?'M-16 -8Q0 -2 16 -8L14 2Q0 8 -14 2z':'M-16 -12Q0 -6 16 -12L15 -22Q0 -17 -15 -22z',-16,-24,32,26,{col:'#E9808E',ink:1,lw:1.4});for(let i=0;i<6;i++)rr(g,-13+i*4.5,s?-9.4+abs(i-2.5)*-.4:-15+abs(i-2.5)*-.9,4,5.4,1.4,'#FFFDF6',INK,.7)}}),34,0)}}],
  over(x,T){/* the lamp above him has a long memory */SN.put(x,big('dlamp',150,90,30,20,g=>{path(g,'M0 -30L40 6L84 -4',null,INK,8);path(g,'M0 -30L40 6L84 -4',null,'#A9B3BE',4.6);el(g,40,6,6,6,'#C9D1DC',INK,2);shape(g,'M74 -14L108 0L98 34Q78 36 66 18z',66,-14,42,48,{col:'#DCE8EA',ink:1,lw:2.2})}),118,56)} },
{ sfx:[[.8,'button']],move:{zoom:1.05,at:[220,250]},still:2.6,
  light:{amb:'#EADAD8',pools:[[200,240,190,'#FFFFFF',.95]],vig:.42},
  back:{paint:x=>at(x,-170,-80,1.5,g=>veranda(g))},
  cast:[{who:'tim',x:116,y:500,k:4.7,dir:1,anim:'idle',t:1.4,face:T=>T.l(0)<1.6?'o':'love',look:T=>T.l(0)<1.6?[1,.1]:[1,.6],shadow:false,z:1},{who:'zoya',x:300,y:500,k:4.6,dir:-1,anim:'talk',face:T=>T.l(0)<1.2?'think':'smile',look:[-1,-.3],shadow:false,z:2}],
  props:[{z:3,x:T=>lerp(262,232,io(N(1.2,2.1,T.t))),y:382,draw(x,T){x.rotate(-.5);SN.put(x,hammer(),0,0,{sx:1.7,sy:1.7})}},{z:4,x:T=>lerp(262,232,io(N(1.2,2.1,T.t))),y:382,draw(x){SN.put(x,fist(),-4,2,{sx:-4.8,sy:4.8,rot:.2})}}] },
{ music:'tender',tod:.7,wait:.5,delay:1.2,still:5.2,sfx:[[.3,'thud',{v:.25}],[4.8,'hen']],move:{zoom:1.06,at:[200,240],dur:20},
  light:{amb:'#F2C6B0',pools:[[200,250,220,'#FFE9C8',.95]],glow:[[64,206,150,'#FFC070',.4]],vig:.42},
  back:{paint:[x=>{sky(x,['#F0A07C','#FFCE94','#FFF0C4'],330);x.fillStyle=rad(x,60,216,120,[0,'rgba(255,250,220,1)'],[.2,'rgba(255,230,160,.7)'],[1,'rgba(255,220,150,0)']);x.fillRect(-M,90,260,260);cloud(x,300,80,1.4,'#FFE0B0','#F2A98C',.85);cloud(x,110,50,.9,'#FFE0B0','#F2A98C',.7);S.elbrus(x,262,330,1.35,{col:'#F6D3C4',sh:'#C99AB4'});S.trees(x,[[10,372,50],[60,372,40]],'#B9703A')},
    x=>{/* the ridge, and shingles that wait for him */const p=path(x,'M-14 392L200 330L414 392V474H-14z','#8E98A4');inside(x,p,()=>{for(let j=0;j<9;j++)for(let i=0;i<18;i++){const X=-30+i*27+(j%2)*13,Y=336+j*19+abs(X-190)*.29,c=mix('#A9B1BC','#7E8898',((i*7+j*5)%9)/9);shape(x,`M${X} ${Y}h25v17q-12 6 -25 0z`,X,Y,25,20,{col:c,lw:1,grain:.3})}x.fillStyle=lin(x,0,340,0,474,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.3)']);x.fillRect(-M,330,W+28,150)});path(x,'M-14 390L200 328L414 390',null,'#4E6E8A',12);path(x,'M-14 389L200 327L414 389',null,'#6FA3C2',8);path(x,'M-14 387L200 325L414 387',null,'rgba(255,240,210,.6)',2)}]},
  cast:[{who:'tim',x:T=>lerp(114,132,io(N(1.2,4,T.t))),y:392,k:3.7,dir:1,anim:'sit',sit:true,face:T=>T.t<4.6?(T.l(0)>1?'love':'smile'):'o',look:[1,0],shadow:false,z:10,lean:T=>.7*io(N(2.2,4.4,T.t))},{who:'dasha',x:T=>lerp(290,272,io(N(1.6,4.2,T.t))),y:392,k:3.6,dir:-1,anim:'sit',sit:true,face:T=>T.t<4.6?(T.l(0)>2?'calm':'smile'):'o',look:[-1,0],shadow:false,z:11,lean:T=>.7*io(N(2.4,4.4,T.t))},
    {who:'hen5',x:202,y:T=>T.t<4.4?500:lerp(420,352,out(N(4.4,4.8,T.t))),k:3.4,dir:1,anim:T=>T.t<5.4?'idle':'talk',z:20,shadow:false,look:[0,0],when:T=>T.t>4.4}],
  props:[{z:12,x:0,y:0,draw(x){for(const[a,b,r]of[[274,212,.5],[300,204,-.3],[252,222,.2]])at(x,a,b,1,g=>path(g,'M-9 2L9 -3',null,'#E9C24A',2.6),r)}},{z:9,x:74,y:392,draw(x){x.rotate(-1.2);SN.put(x,hammer(),0,0,{sx:1.2,sy:1.2})}}] }];
const hammer=()=>spr('hammer',30,70,15,40,g=>{shape(g,rd(-3,-30,6,56,2.4),-3,-30,6,56,{col:'#C98B52',ink:1,lw:1.4,side:1});shape(g,'M-12 -36H8Q13 -36 12 -27H-9Q-13 -31 -12 -36z',-12,-37,25,11,{col:'#7E8A9A',ink:1,lw:1.4})});
})(globalThis.SN=globalThis.SN||{});
