/* The yacht "Gloria III": its paintings. A ship cut open: cream boards and teak in the air, blue under water.
   The sea, the sky and what swims are painted by sky() under the holes of the base picture, so the water moves
   and the evening reaches it. Scenery keeps soft outlines of its own colour, the plum line is for what can be tapped.
   A day at sea (day 17, or spec.x.sea) has no harbour, no pier and no gangway. Jokes are listed at the bottom. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape,folds,stitch,box,inset}=K, mix=SN.mix,dk=SN.dk,lt=SN.lt,al=SN.alpha,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const P=SN.places.yacht, room=id=>P.rooms.find(r=>r.id===id), wins=id=>P.windows.filter(w=>w.room===id);
const R0=s=>SN.rng('yacht'+s), WL=P.water, HZ=92;
const dot=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const star=(x,X,Y,r,c,s,lw=.5)=>{let d='';for(let k=0;k<10;k++){const a=k*.6283-1.5708,q=k%2?r*.46:r;d+=(k?'L':'M')+(X+cos(a)*q).toFixed(2)+' '+(Y+sin(a)*q).toFixed(2)}return path(x,d+'z',c,s,lw)};
const at=(x,X,Y,r,k,f)=>{x.save();x.translate(X,Y);if(r)x.rotate(r);if(k!==1)x.scale(k,k);f(x);x.restore()};
const CREAM='#FBEFD6',NAVY='#2E4A78',TEAK='#C98F56',CORAL='#E57A64',BRASS='#D9A441',WHITE='#F7F1E6',RED='#B9564E';
const atSea=S=>!!(S&&S.spec&&(S.spec.n===17||S.spec.x&&S.spec.x.sea));
const wood=(x,X,Y,w,h,r,c,o)=>shape(x,rd(X,Y,w,h,r),X,Y,w,h,{col:c,lw:.6,tex:g=>K.fibres(g,X,Y,w,h,R0('w'+X+Y),w>=h?'h':'v',.12),...o});

/* ================= the hull ================= */
/* outline of the whole ship; it is wider than the rooms, the cut runs through its planks */
const HULL='M1 172Q0 184 2 200C5 250 8 300 14 340C20 400 30 440 40 480Q46 540 58 582Q62 598 80 598H322Q338 598 344 580Q351 530 357 480C364 430 374 380 379 336C385 280 392 230 398 172z';
function hull(x){const R=R0('hull');
  x.save();x.translate(0,2);path(x,HULL,'rgba(20,30,60,.25)');x.restore();
  path(x,HULL,lin(x,0,0,400,0,[0,dk(WHITE,.2)],[.05,WHITE],[.93,WHITE],[1,dk(WHITE,.22)]));
  inside(x,HULL,()=>{
    /* planks follow the sheer */
    for(let i=0;i<34;i++){const y=196+i*12;path(x,`M-10 ${y}Q200 ${y+5} 410 ${y-3}`,null,'rgba(90,60,90,.17)',.6);path(x,`M-10 ${y+.8}Q200 ${y+5.8} 410 ${y-2.2}`,null,'rgba(255,255,255,.55)',.5)}
    /* the painted bottom, and the white line above it */
    x.fillStyle=lin(x,0,WL,0,600,[0,'#C2645A'],[.4,'#A34F58'],[1,'#6E3F5E']);x.fillRect(-10,WL+3,430,280);x.fillStyle=NAVY;x.fillRect(-10,WL-9,430,8);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(-10,WL-9,430,.8);x.fillStyle='#FFFDF6';x.fillRect(-10,WL-1,430,4);
    for(let i=0;i<22;i++){const y=WL+12+i*12;path(x,`M-10 ${y}H410`,null,'rgba(50,16,50,.3)',.6);path(x,`M-10 ${y+.8}H410`,null,'rgba(255,220,200,.2)',.5)}
    /* weed and a few barnacles that pay no rent */
    for(let i=0;i<70;i++){const s=i%2,y=WL+5+R()*R()*230,X=s?346+R()*34-(y-WL)*.12:12+R()*24+(y-WL)*.14;if(R()<.6)path(x,`M${X} ${WL+2+R()*6}q${R()*4-2} ${4+R()*5} ${R()*2-1} ${8+R()*8}`,null,al(R()<.5?'#5E9A7A':'#3E7E72',.6),1.1);else{el(x,X,y,1.6,1.3,'#D9CFC6','rgba(70,40,70,.5)',.4);dot(x,X,y,.5,'#6E5A78')}}
    x.fillStyle=lin(x,0,170,0,600,[0,'rgba(58,18,56,0)'],[.7,'rgba(58,18,56,.04)'],[1,'rgba(30,20,70,.35)']);x.fillRect(-10,170,430,440);grain(x,-4,170,410,430,.5)});
  path(x,HULL,null,'#5E4668',1.1);
  /* fenders on the harbour side; on the other an anchor rope. The anchor is needed indoors, so: a flat iron */
  for(const[X,y,h]of[[13,238,30],[19,284,26]]){path(x,`M${X} 204V${y}`,null,'#8E6A4E',1.5);path(x,`M${X-.3} 204V${y}`,null,'#E3C48E',.7);contact(x,X+2,y+h*.6,8,h*.55,.22);shape(x,rd(X-4.6,y,9.2,h,4.6),X-4.6,y,9.2,h,{col:'#F3EDE2',side:true,lw:.7});for(const q of[.24,.66]){x.fillStyle=lin(x,X-4,0,X+4,0,[0,lt(NAVY,.3)],[1,dk(NAVY,.2)]);x.fillRect(X-4.4,y+h*q,8.8,2.6)}}
  path(x,'M391 206Q392 340 380 450T374 548',null,'#6E4E44',2.2);path(x,'M390.7 206Q391.7 340 379.7 450T373.7 548',null,'#D9B98A',1.2);
  at(x,374,558,.12,1,g=>{path(g,'M-6 -4q0 -7 7 -7t7 6',null,'#5E3A34',3);path(g,'M-6 -4q0 -7 7 -7t7 6',null,'#A8744E',1.6);shape(g,'M-12 6Q-11 -4 2 -5H11V6z',-12,-5,23,11,{col:'#6E7A8E',lw:.8});K.metal(g,-13,5.4,24.6,2.6,{col:'#A9B6C4',dir:'v',r:.8,lw:.4})});
  /* the bow leans out over the water, with a spar and a lady who looks familiar */
  {const d='M385 111Q404 122 422 134Q419 170 404 196L397 214L399 172z';shape(x,d,385,111,37,150,{col:WHITE,lw:.9,dark:.16,line:'#5E4668'});inside(x,d,()=>{for(let i=0;i<9;i++)path(x,`M384 ${120+i*15}Q404 ${128+i*14} 424 ${142+i*11}`,null,'rgba(90,60,90,.2)',.6);path(x,'M398 199Q408 193 420 180',null,NAVY,8);path(x,'M398 203.6Q408 198 420 185',null,'#F0CE8A',1.1)});path(x,'M385 111Q404 122 422 134',null,'#8E5A38',3);path(x,'M385 110.4Q404 121.4 422 133.4',null,'#D9A877',1.4);
   path(x,'M390 120L446 88',null,'#6E4634',6);path(x,'M390 120L446 88',null,'#B98250',4.4);path(x,'M390 119L446 87',null,'rgba(255,226,180,.6)',.9);path(x,'M440 91L203 -58M440 93L416 160',null,'rgba(122,92,82,.8)',.7);
   at(x,424,142,.42,1,g=>{shape(g,'M-6 4Q-8 -6 -2 -10Q5 -11 6 -4Q7 8 -1 22Q-8 14 -6 4z',-8,-11,15,33,{col:'#D9A441',lw:.8});el(g,1,-14,4.4,4.8,rad(g,0,-15,7,[0,'#FFF0BE'],[.5,'#E3B24A'],[1,'#A87632']),'#8A5A2A',.7);path(g,'M-3 -13Q-8 -8 -6 2Q-3 -4 -1 -10z','#F0C860','#8A5A2A',.6);path(g,'M4 -7Q12 -10 14 -17',null,'#8A5A2A',3);path(g,'M4 -7Q12 -10 14 -17',null,'#E3B24A',1.8);star(g,14.6,-19.4,4,'#FFE9A0','#8A5A2A',.6)})}
  /* rudder and screw */
  for(const[d,X,Y,w,h]of[['M6 492h11q3 40 7 84h-17q-3 -40 -1 -84z',4,492,20,86]])shape(x,d,X,Y,w,h,{col:'#8E4E58',side:true,lw:.8});
  for(const y of[502,566])K.metal(x,14,y,32+(y-502)*.14,3,{col:'#7E8A98',dir:'v',r:1,lw:.4});K.metal(x,33,530,18,4.4,{col:BRASS,dir:'v',r:1,lw:.4});
  /* the cut itself: the thickness of the planks round the rooms, like the crust of a loaf */
  for(const r of P.rooms)if(!r.out){const g=4.2;shape(x,rd(r.x-g,r.y-1,r.w+2*g,r.h+3,3),r.x-g,r.y-1,r.w+2*g,r.h+4,{col:'#C08A58',lw:.7,light:.2,dark:.26,tex:t=>{K.fibres(t,r.x-g,r.y-1,g,r.h+3,R0('c'+r.id),'v',.18);K.fibres(t,r.x+r.w,r.y-1,g,r.h+3,R0('d'+r.id),'v',.18);
      for(let y=r.y+7;y<r.y+r.h;y+=13)for(const X of[r.x-2.2,r.x+r.w+2.2]){dot(t,X+.2,y+.4,1.1,'rgba(58,18,56,.4)');dot(t,X,y,.9,'#F0CE8A')}}})}}

/* ================= the way up and down ================= */
/* steps between two decks: they come out of the floor above through a hatch */
function steps(x,top,land,o={}){const n=o.n||11,y=i=>land-(land-top)*(i/n),hw=i=>12.6-i*.18,R=R0('st'+top);
  x.fillStyle=lin(x,0,top,0,land,[0,'#6E4A48'],[1,'#A8785A']);x.fillRect(186,top,28,land-top);
  for(let i=0;i<n;i++){const y0=y(i+1),y1=y(i),h=y1-y0,a=hw(i),l=200-a,c=mix(TEAK,lt(TEAK,.3),R()*.5);
    x.fillStyle=lin(x,0,y0,0,y1,[0,lt(c,.34)],[.46,lt(c,.12)],[.5,dk('#EADCC6',.22)],[1,'#EADCC6']);x.fillRect(l,y0,2*a,h);
    x.fillStyle='rgba(58,18,56,.3)';x.fillRect(l,y0+h*.5,2*a,1);x.fillStyle=lin(x,l,0,l+2*a,0,[0,'#A87632'],[.3,'#F6DC9A'],[1,'#A87632']);x.fillRect(l,y0+h*.4,2*a,.9);
    /* a blue strip down the middle, worn by one pair of shoes */
    x.fillStyle=lin(x,0,y0,0,y1,[0,'#6F8FBE'],[.44,'#54749F'],[.5,'#3B5580'],[1,'#4A6A98']);x.fillRect(200-6,y0,12,h*.42);x.fillRect(200-6,y0+h*.5,12,h*.5);x.fillStyle='rgba(255,246,230,.55)';for(const s of[-5.2,4.6])x.fillRect(200+s,y0,.6,h*.4)}
  for(const s of[-1,1]){const a=200+s*13;path(x,`M${a} ${land+1}L${a-s*1.6} ${top}`,null,'#7E5138',2.6);path(x,`M${a-s*.3} ${land}L${a-s*1.9} ${top}`,null,'rgba(255,226,180,.6)',.6)}
  x.fillStyle=lin(x,0,top,0,top+22,[0,'rgba(58,18,56,.4)'],[1,'rgba(58,18,56,0)']);x.fillRect(186,top,28,22)}
function shaft(x){
  /* the walls beside the steps, floor by floor */
  for(const[a,b,c]of[[200,280,'#EADBC2'],[330,410,'#C4DCE2']]){K.boards(x,186,a,28,b-a,{flat:'v',n:5,col:c,rnd:R0('sw'+a)})}
  for(const[a,b,c]of[[262,333,TEAK],[396,470,'#B98A62']]){K.boards(x,182,a,36,b-a,{col:c,n:4,vp:120,rnd:R0('sf'+a)});x.fillStyle=lin(x,0,a,0,a+10,[0,'rgba(58,18,56,.35)'],[1,'rgba(58,18,56,0)']);x.fillRect(182,a,36,10)}
  steps(x,174,282,{n:13});hatch(x);steps(x,319,412,{n:10});
  /* landings: a hatch in each floor with a brass edge */
  for(const y of[319,447])K.metal(x,184.6,y-1.6,30.8,2.2,{col:BRASS,dir:'v',r:.8,lw:.4});
  /* the ladder into the hold */
  x.fillStyle=lin(x,0,452,0,536,[0,'#2E3E62'],[.4,'#4A6488'],[1,'rgba(74,100,136,0)']);x.fillRect(187,448,26,88);ladder(x,447,539);
  /* newel lamps and rails at the foot of the steps */
  for(const[y,c]of[[286,BRASS],[416,BRASS]])for(const s of[-1,1]){const a=200+s*14.6;contact(x,a,y+3,3,1.3,.4);wood(x,a-1.5,y-27,3,30,.8,'#9A6644',{side:true});el(x,a,y-28.6,2,2,rad(x,a-.6,y-29.4,2.8,[0,'#FFF3C8'],[.5,c],[1,'#9A6A2C']),'#8A5A2A',.5)}}
/* where the steps come out on deck: a low frame, and two brass rails to hold on to */
function hatch(x){soft(x,'M183 172H217V193M183 172V193','#3a1238',4,.4);x.fillStyle=lin(x,0,174,0,190,[0,'rgba(40,14,50,.62)'],[1,'rgba(40,14,50,0)']);x.fillRect(187,174,26,16);
  for(const X of[181.4,214])wood(x,X,170,4.6,23.4,1,'#D9A874',{side:true,lw:.7});wood(x,181.4,168.6,37.2,5,1.2,'#E3B684',{lw:.7});
  for(const s of[-1,1]){const a=200+s*16.4;path(x,`M${a} 191V170Q${a} 158 ${a-s*1} 150`,null,'#7E5424',2.6);path(x,`M${a} 191V170Q${a} 158 ${a-s*1} 150`,null,BRASS,1.6);path(x,`M${a-.4} 190V170Q${a-.4} 158 ${a-s*1-.4} 150`,null,'#FFF0BE',.5);el(x,a-s*1,149,2,2,rad(x,a-s-.6,148.3,2.8,[0,'#FFF3C8'],[.5,BRASS],[1,'#9A6A2C']),'#7E5424',.5)}}
function ladder(x,a,b){soft(x,`M191 ${a+4}V${b}M209 ${a+4}V${b}`,'#24183e',3,.3);for(let y=a+7;y<b-3;y+=7.6){soft(x,`M191 ${y+2}H209`,'#24183e',1.6,.35);wood(x,190.4,y-1.3,19.2,3,1.1,'#D9B27E',{lw:.5})}
  for(const X of[188.6,208.2])wood(x,X,a,3.4,b-a,1.2,'#C2905E',{side:true,lw:.6})}

/* ================= rooms ================= */
const planks=(x,r,c,o={})=>{const h=r.line-r.y;K.boards(x,r.x,r.y,r.w,h,{flat:'v',n:Math.round(r.w/7.6),col:c,rnd:R0(r.id+'w')});
  /* boards of a painted wall: far quieter than a floor */
  x.fillStyle=al(c,.62);x.fillRect(r.x,r.y,r.w,h);if(o.top){x.fillStyle=o.top;x.fillRect(r.x,r.y,r.w,7);x.fillStyle='rgba(255,250,235,.6)';x.fillRect(r.x,r.y+7,r.w,.6)}
  x.fillStyle=lin(x,0,r.y,0,r.y+13,[0,'rgba(58,18,56,.36)'],[1,'rgba(58,18,56,0)']);x.fillRect(r.x,r.y,r.w,13);
  x.fillStyle=lin(x,r.x,0,r.x+r.w,0,[0,'rgba(58,18,56,.2)'],[.1,'rgba(58,18,56,0)'],[.9,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.2)']);x.fillRect(r.x,r.y,r.w,h)};
const skirt=(x,r,c)=>{x.fillStyle=lin(x,0,r.line-4.4,0,r.line,[0,lt(c,.3)],[1,dk(c,.16)]);x.fillRect(r.x,r.line-4.4,r.w,4.4);x.fillStyle=al(dk(c,.6),.35);x.fillRect(r.x,r.line-4.8,r.w,.5)};
const sides=(x,r)=>{const y=r.line,h=r.y+r.h-y;x.fillStyle=lin(x,r.x,0,r.x+13,0,[0,'rgba(58,18,56,.26)'],[1,'rgba(58,18,56,0)']);x.fillRect(r.x,y,13,h);x.fillStyle=lin(x,r.x+r.w-13,0,r.x+r.w,0,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.26)']);x.fillRect(r.x+r.w-13,y,13,h)};
const fl=(x,r,kind,o)=>{K[kind](x,r.x,r.line,r.w,r.y+r.h-r.line,Object.assign({rnd:R0(r.id+'f'),vp:140},o));sides(x,r)};
/* a porthole in brass, with its hinge and two wing nuts */
const port=(x,w,o)=>{K.windowFrame(x,w.x,w.y,w.w,w.h,Object.assign({kind:'round',col:BRASS,rnd:R0('p'+w.x)},o));const cx=w.x+w.w/2,cy=w.y+w.h/2,r=w.w/2+3.2;
  for(const a of[.9,5.4]){const X=cx+cos(a)*r,Y=cy+sin(a)*r;el(x,X,Y,1.9,1.5,rad(x,X-.5,Y-.5,2.4,[0,'#FFF3C8'],[.6,BRASS],[1,'#8A5A2A']),'#7E5424',.45)}K.metal(x,cx-r-2,cy-3,3,6,{col:BRASS,r:.8,lw:.4})};
const beamOver=(x,r)=>{x.fillStyle=lin(x,0,r.y-2,0,r.y+3,[0,'#D9A877'],[1,'#8E5C42']);x.fillRect(r.x,r.y-2,r.w,5);x.fillStyle='rgba(255,240,205,.6)';x.fillRect(r.x,r.y-2,r.w,.6)};
/* knees: the curved timbers in the upper corners say "ship" even without the sea */
const knees=(x,r,c)=>{for(const s of[-1,1]){const a=s<0?r.x:r.x+r.w,d=`M${a} ${r.y+3}h${-s*20}Q${a-s*5} ${r.y+7} ${a-s*4} ${r.y+25}H${a}z`;x.save();x.translate(-s*.8,1.6);path(x,d,'rgba(58,18,56,.2)');x.restore();shape(x,d,s<0?a:a-20,r.y+3,20,22,{col:c,lw:.6,tex:g=>K.fibres(g,a-22,r.y,44,26,R0('k'+a),'h',.1)});dot(x,a-s*13,r.y+5.6,.8,'#F0CE8A');dot(x,a-s*2.4,r.y+18,.8,'#F0CE8A')}};

/* ---------- saloon ---------- */
function saloon(x){const r=room('saloon');planks(x,r,CREAM,{top:'#7F97BC'});
  /* navy and cream stripes below, under a brass rail */
  const y0=r.line-22;for(let i=0;i<Math.ceil(r.w/6);i++){x.fillStyle=i%2?'#EFE4D0':'#8199BC';x.fillRect(r.x+i*6,y0,Math.min(6,r.w-i*6),22)}
  x.fillStyle=lin(x,0,y0,0,r.line,[0,'rgba(58,18,56,.24)'],[.25,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.1)']);x.fillRect(r.x,y0,r.w,22);grain(x,r.x,y0,r.w,22,.45);K.metal(x,r.x,y0-1.6,r.w,2.4,{col:BRASS,dir:'v',r:1,lw:.4});skirt(x,r,'#E9DCC4');
  fl(x,r,'boards',{col:TEAK});K.carpet(x,84,284,88,38,{kind:'oval',col:'#5B78A4',col2:'#F0DFC4',rnd:R0('srug')});
  for(const w of wins('saloon'))port(x,w);
  piano(x,111,270);
  knees(x,r,'#C08A58');beamOver(x,r)}
/* an upright piano. It has been nailed down, by somebody who does not play */
function piano(x,cx,B){const c='#8E5A48',w=46,X=cx-w/2,T=B-34;contact(x,cx,B+1,30,4.4,.55);
  shape(x,rd(X,T,w,34,1.4),X,T,w,34,{col:c,lw:.8,tex:g=>K.fibres(g,X,T,w,34,R0('pi'),'v',.13)});inset(x,X+3,T+4,w-6,9,{col:c,r:1.2});wood(x,X-1.6,T-2.4,w+3.2,3.4,1,lt(c,.14));
  path(x,`M${cx-6} ${T+11}q0 -6 6 -6t6 6`,null,al(BRASS,.7),.7);star(x,cx,T+8.4,2,BRASS,'#8A5A2A',.35);
  wood(x,X-1,T+15,w+2,3,1,lt(c,.1));rr(x,X+2,T+17.4,w-4,4,.4,'#FFFBF0','#7E5A50',.5);for(let i=1;i<17;i++)path(x,`M${X+2+i*2.47} ${T+17.6}v3.6`,null,'rgba(90,60,70,.5)',.3);for(let i=0;i<16;i++)if(i%7!==2&&i%7!==6){x.fillStyle='#3E2A3E';x.fillRect(X+3.7+i*2.47,T+17.4,1.4,2.3)}
  wood(x,X-1.4,T+21,w+2.8,2.6,.8,c);for(const s of[-1,1]){const a=cx+s*(w/2-3);wood(x,a-1.7,T+23,3.4,11,.8,c,{side:true})}inset(x,X+8,T+25,w-16,6.4,{col:c});for(const q of[-3,0,3])rr(x,cx+q-.8,B-2.4,1.6,1.6,.6,BRASS,'#8A5A2A',.3);
  /* the iron, and the nails, four sizes too large */
  for(const s of[-1,1]){const a=cx+s*(w/2+1.4);K.metal(x,a-2.4,B-8,4.8,9,{col:'#8E9BA8',d:`M${a-2} ${B-8}h4v7h${s>0?3.6:0}v2.4h${s>0?-7.6:-4}${s<0?`h-3.6v-2.4h3.6`:''}z`,lw:.5});for(const[p,q]of[[0,-5.8],[s*3,0]]){el(x,a+p,B+q,1.5,1.1,'#D9E0E6','#5E6A78',.45);path(x,`M${a+p-.6} ${B+q}h1.2`,null,'#5E6A78',.35)}}
  /* and the hammer, forgotten on the lid beside the notes */
  at(x,X+34,T-2.6,-.06,1,g=>{wood(g,-7,-1.7,11,1.7,.6,'#D9B27E',{lw:.4});K.metal(g,2.8,-3.6,3,4,{col:'#7E8A98',r:.5,lw:.4})});at(x,X+8,T-2.6,-.05,1,g=>{rr(g,-5,-6.6,10,6.6,.3,'#FFFBEE','#C9B39A',.4);for(let i=0;i<3;i++)path(g,`M-4 ${-5.2+i*1.8}h8`,null,'rgba(90,60,80,.4)',.3);for(const[a,b]of[[-2.4,-4.6],[0,-3.4],[2.4,-2.4]])dot(g,a,b,.5,'#5B2744')})}

/* ---------- galley ---------- */
function galley(x){const r=room('galley');planks(x,r,'#F3E4C8',{top:'#E2A08C'});
  K.tiles(x,r.x,232,r.w,r.line-232,{flat:true,size:6.6,col:'#DDEBE6',col2:'#C5DDDC',rnd:R0('gt')});x.fillStyle='rgba(60,60,90,.25)';x.fillRect(r.x,231.6,r.w,.7);skirt(x,r,'#E9DCC4');
  fl(x,r,'tiles',{col:'#EFE4D0',col2:'#CBD6D4',size:15.6,gloss:.35});
  for(const w of wins('galley'))port(x,w);
  /* copper hood */
  K.metal(x,256,203,13,5,{copper:true,r:0,lw:.5});K.metal(x,246,207,34,10,{copper:true,d:'M256 207h13l10 7v3H246v-3z',lw:.6});
  /* the counter that joins everything */
  const c='#8FBFB4';contact(x,321,272,54,4,.4);shape(x,rd(280,243,89,27.4,1),280,243,89,27.4,{col:c,lw:.7});x.fillStyle='rgba(58,18,56,.35)';x.fillRect(281,266.8,87,3.6);
  shape(x,rd(279,240.4,90.4,4,1.2),279,240.4,90.4,4,{col:'#D9A066',lw:.7,tex:g=>K.fibres(g,279,240,91,5,R0('ct'),'h',.13)});soft(x,'M281 245.6h87','#3a1238',1.8,.4);
  /* a rim along the counter, for days with weather; what stands behind it is tied on */
  for(let q=283;q<368;q+=7)K.metal(x,q,237.6,1,3,{col:BRASS,r:.2,line:0});K.metal(x,281,236.8,88,1.3,{col:BRASS,dir:'v',r:.6,lw:.3});
  K.metal(x,331,205.4,36,1.6,{col:BRASS,dir:'v',r:.8,lw:.4});
  /* the week's menu: macaroni, macaroni, macaroni, fish, but the fish is crossed out */
  at(x,277.6,222,.04,1,g=>{rr(g,-4.4,-6,8.8,12.6,.5,'#5E7A76','#A8744E',1);for(let i=0;i<4;i++){path(g,`M-2.8 ${-3.6+i*2.5}q.7 -1 1.4 0t1.4 0t1.4 0`,null,'#FFFDF0',.55)}path(g,'M-3.2 4h6.4',null,'#F2A08A',.7)});
  knees(x,r,'#C08A58');beamOver(x,r);
  K.carpet(x,246,281,48,8,{kind:'rug',col:'#B9705E',col2:'#F0DFC4',rnd:R0('grug')})}

/* ---------- children's cabin ---------- */
function kids(x){const r=room('kids');planks(x,r,'#CDEBEE',{top:'#F0A890'});skirt(x,r,'#EADFCB');fl(x,r,'boards',{col:'#A3CBCF'});
  /* the rug is a lifebuoy; the Captain chose it */
  buoyRug(x,122,440,44,16);
  for(const w of wins('kids'))port(x,w);
  /* berths: a cupboard with two holes, one child in each */
  const X=41,W=59,T=340,B=404,c='#CF9A68';contact(x,X+W/2,B+1,34,4.6,.5);shape(x,rd(X,T,W,B-T,2.4),X,T,W,B-T,{col:c,lw:.8,tex:g=>K.fibres(g,X,T,W,B-T,R0('bk'),'v',.12)});
  for(const y of[345,376]){const d=rd(X+3,y,W-6,22.4,5);path(x,d,lin(x,0,y,0,y+22,[0,'#4E5E86'],[1,'#7E94B4']),dk(c,.5),.8);inside(x,d,()=>{for(let i=0;i<9;i++)path(x,`M${X+4+i*6.6} ${y}v22`,null,'rgba(30,20,60,.22)',.5);x.fillStyle=lin(x,0,y,0,y+9,[0,'rgba(40,14,50,.5)'],[1,'rgba(40,14,50,0)']);x.fillRect(X,y,W,9);
      const R=R0('ns'+y);for(let i=0;i<7;i++)star(x,X+8+R()*44,y+3+R()*8,.9+R()*.5,'rgba(255,232,160,.85)')})}
  /* steps for the upper one */
  for(let i=0;i<3;i++){wood(x,X+W-1,T+36+i*9.4,5.4,2.4,.8,'#A8744E',{lw:.5})}
  /* sea chest under the porthole, with an atlas and a jar of something that moved this morning */
  contact(x,119,405,16,3.6,.5);shape(x,'M105 390q0 -4.6 4 -4.6h20q4 0 4 4.6v14h-28z',105,385,28,19,{col:'#A9704A',lw:.7,tex:g=>K.fibres(g,105,385,28,19,R0('ch'),'h',.14)});path(x,'M105 391.4h28',null,'rgba(58,18,56,.4)',.8);for(const q of[109,126.6])K.metal(x,q,385.4,2.4,18.4,{col:BRASS,r:.4,lw:.35});rr(x,116.8,389.4,4.4,5,.8,BRASS,'#8A5A2A',.4);dot(x,119,392,.7,'#5B2744');
  K.books(x,108,380.8,9,4.6,{rnd:R0('kb'),lean:false});
  chart(x,145,339,33,18);
  /* a hammock for those who have come to live here and did not say how long */
  path(x,'M101 338Q118 351 141 338',null,'#C9A878',.8);const h='M103 338.8Q119 353 139 338.8Q120 347 103 338.8z';path(x,h,'#E9C9A0','#A8845C',.5);
  knees(x,r,'#C99A6C');beamOver(x,r)}
const buoyRug=(x,cx,cy,a,b)=>{contact(x,cx,cy+1.4,a*1.06,b*1.1,.32);el(x,cx,cy,a,b,lin(x,0,cy-b,0,cy+b,[0,'#EBDCC9'],[1,'#FBF1E2']),'#B09A8A',.6);x.save();x.beginPath();x.ellipse(cx,cy,a,b,0,0,TAU);x.clip();
  for(let i=0;i<4;i++){const t=i*TAU/4+.38;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+cos(t)*a*1.5,cy+sin(t)*b*1.5);x.lineTo(cx+cos(t+.8)*a*1.6,cy+sin(t+.8)*b*1.6);x.closePath();x.fillStyle='#DD8672';x.fill()}
  const R=R0('br');for(let i=0;i<900;i++){const X=cx-a+R()*2*a,Y=cy-b+R()*2*b;path(x,`M${X} ${Y}l${R()-.5} -1`,null,i%2?'rgba(255,250,235,.3)':'rgba(90,40,60,.14)',.4)}grain(x,cx-a,cy-b,2*a,2*b,.6);x.restore();
  el(x,cx,cy,a*.45,b*.45,'#A9CAD2','#B09A8A',.6);path(x,`M${cx-a+2} ${cy}a${a-2} ${b-1.4} 0 0 1 ${2*a-4} 0`,null,'rgba(120,70,80,.25)',.7);for(const t of[.0,1.57,3.14,4.71])path(x,`M${cx+cos(t+.38+.4)*a*.98} ${cy+sin(t+.78)*b*.98}`,null,'#fff',.5)};
/* round the world: out of the harbour, round the pier, round the pier, round the pier, home for lunch */
function chart(x,X,Y,w,h){soft(x,rd(X+1,Y+2,w,h,1),'#3a1238',2.4,.24);x.save();x.translate(X+w/2,Y+h/2);x.rotate(.03);x.translate(-w/2,-h/2);rr(x,0,0,w,h,.6,lin(x,0,0,w,h,[0,'#FBF0D6'],[1,'#E9D3AC']),'#B08A5E',.5);
  path(x,`M0 0h${w}v3Q${w*.8} 6.6 ${w*.64} 4T${w*.34} 5T0 7z`,'#B9CF9C','#8AA672',.4);path(x,`M${w*.46} 4.4v5.6h3v-5.6z`,'#C99A6C','#7E5138',.4);
  for(const[a,b,o]of[[6.4,4,0],[8,5,.3],[9.6,6,.6]]){x.setLineDash([1.3,.9]);path(x,`M${w*.46+1.5-a} 8.4a${a} ${b+.6} 0 1 0 ${a*2} 0`,null,'#C9404E',.75);x.setLineDash([])}
  path(x,`M${w*.2} 12.6l1.6 1.6m0 -1.6l-1.6 1.6`,null,'#D9545E',.7);at(x,w*.85,h*.7,0,1,g=>{el(g,0,0,2.9,2.9,null,'#8A6A4A',.4);path(g,'M0 -3.6L.8 0L0 3.6L-.8 0z','#5E7AA6');path(g,'M-3.6 0L0 -.7L3.6 0L0 .7z','#C99A6C')});
  for(const[a,b]of[[1.4,1.4],[w-1.4,1.4]])dot(x,a,b,.8,'#D9545E');x.restore()}

/* ---------- the star's cabin ---------- */
const suitcase=(x,X,Y,w,h,c,o={})=>{path(x,`M${X+w*.38} ${Y+.6}q0 -2.8 ${w*.12} -2.8t${w*.12} 2.8`,null,dk(c,.45),1);shape(x,rd(X,Y,w,h,1.8),X,Y,w,h,{col:c,lw:o.lw||.7,tex:g=>{if(o.dots){g.fillStyle='rgba(255,246,230,.6)';for(let i=0;i<w*h/22;i++){g.beginPath();g.arc(X+2+(i*5.3)%w,Y+2+((i*5.3/w|0)*3.4)%h,.7,0,TAU);g.fill()}}}});
  for(const q of[.18,.76]){x.fillStyle=al(dk(c,.5),.65);x.fillRect(X+w*q,Y,1.8,h);x.fillStyle=BRASS;x.fillRect(X+w*q-.1,Y+h*.4,2,1.6)}if(o.tag!==0){x.save();x.translate(X+w*.5,Y+h*.52);x.rotate(o.tag||.1);rr(x,-2.6,-1.7,5.2,3.4,.4,'#FFF6E6',dk(c,.4),.35);x.restore()}};
function starRoom(x){const r=room('star');
  K.wall(x,r.x,r.y,r.w,r.line-r.y,{col:'#F2D2CC',col2:'#FBEDE2',motif:'damask',rail:16,rnd:R0('sw'),step:[14,12]});x.fillStyle='#D9A877';x.fillRect(r.x,r.y,r.w,5);x.fillStyle=lin(x,0,r.y,0,r.y+13,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);x.fillRect(r.x,r.y,r.w,13);
  fl(x,r,'carpet',{col:'#F0D3CC'});K.carpet(x,236,427,96,32,{kind:'oval',col:'#D3879A',col2:'#F9E6D2',rnd:R0('strug')});
  for(const w of wins('star'))port(x,w);
  /* three of the nine suitcases live under the porthole; nobody has ever seen them open */
  contact(x,304,404,15,3.4,.5);suitcase(x,293.4,391.4,20,12.6,'#8C6BA8',{tag:-.1});suitcase(x,294.6,380.8,17,10.4,'#D98A6A',{dots:1});suitcase(x,296.4,372.4,13.4,8.4,'#5E93A8',{tag:.14});
  /* silk over the bed */
  const c='#D9788A';for(const s of[-1,1]){const a=335+s*21,d=`M335 337Q${335+s*13} 340 ${a+s*2} 353Q${a+s*4} 376 ${a+s*1} 397h${-s*5}Q${a-s*2} 372 ${a-s*5} 357Q${335+s*9} 347 335 344z`;x.save();x.translate(-s,2);path(x,d,'rgba(58,18,56,.18)');x.restore();shape(x,d,s<0?308:335,337,28,60,{col:c,lw:.6});inside(x,d,()=>{soft(x,`M335 341Q${335+s*13} 345 ${a-s*1} 358Q${a+s*1} 376 ${a-s*1.6} 396`,dk(c,.5),1.6,.4);soft(x,`M335 339Q${335+s*13} 342 ${a+s*1} 356Q${a+s*2.6} 376 ${a} 396`,lt(c,.7),1,.5)});rr(x,a-3.2+s*.4,380,6,2,1,BRASS,'#8A5A2A',.4)}
  star(x,335,340,4.6,rad(x,333.6,338,7,[0,'#FFF0BE'],[.5,BRASS],[1,'#A87632']),'#8A5A2A',.6);
  knees(x,r,'#C99A6C');beamOver(x,r)}

/* ---------- hold ---------- */
function hold(x){const r=room('hold'),R=R0('hold'),c='#8FAFC4';
  /* steel plates and rivets, and wooden ribs as wide as a hand */
  x.fillStyle=lin(x,0,r.y,0,r.line,[0,dk(c,.24)],[.4,c],[1,lt(c,.12)]);x.fillRect(r.x,r.y,r.w,r.line-r.y);
  for(const y of[r.y+19,r.y+38]){path(x,`M${r.x} ${y}h${r.w}`,null,al(dk(c,.6),.4),.7);path(x,`M${r.x} ${y+.8}h${r.w}`,null,'rgba(240,250,255,.4)',.5);for(let q=r.x+3;q<r.x+r.w;q+=6.8){dot(x,q+.2,y-1.6,.75,'rgba(40,30,70,.35)');dot(x,q,y-2,.6,lt(c,.5))}}
  for(let i=0;i<9;i++){const a=r.x+R()*r.w,b=r.y+R()*50,q=8+R()*16;x.fillStyle=rad(x,a,b,q,[0,R()<.5?'rgba(160,110,90,.12)':'rgba(230,250,255,.16)'],[1,'rgba(230,250,255,0)']);x.fillRect(a-q,b-q,2*q,2*q)}
  grain(x,r.x,r.y,r.w,r.line-r.y,.5);
  for(const w of wins('hold'))port(x,w);
  for(const X of[r.x+1,137,218,284,r.x+r.w-8]){x.save();x.translate(1.4,0);x.fillStyle='rgba(40,20,60,.22)';x.fillRect(X,r.y,7,r.line-r.y);x.restore();wood(x,X,r.y,7,r.line-r.y+1,.6,'#A67C5C',{side:true})}
  /* pipes: the cold one, the hot one, and the one nobody has ever found the end of */
  for(const[y,k]of[[474,'#B9705A'],[479.6,'#7E9A8E']]){soft(x,`M66 ${y+4}H334`,'#2a1840',2,.3);K.metal(x,64,y,272,3.2,{col:k,dir:'v',r:1.4,lw:.4,dull:true});for(let q=90;q<330;q+=54)K.metal(x,q,y-.7,3.4,4.6,{col:BRASS,r:.6,lw:.35})}
  K.metal(x,161,482,3,17,{col:'#7E9A8E',r:.6,lw:.4,dull:true});K.metal(x,270,477,3,16,{col:'#B9705A',r:.6,lw:.4,dull:true});el(x,271.6,489,3.4,3.4,null,CORAL,1.5);dot(x,271.6,489,.9,'#8A3A3A');
  /* a gauge that has settled on "well..." */
  el(x,146.6,492,4.6,4.6,rad(x,145,490,6,[0,'#FFFDF4'],[1,'#E3D9C6']),BRASS,1.2);path(x,'M143.6 493.4a3.2 3.2 0 0 1 6 0',null,'#D9657F',.7);path(x,'M146.6 492.6l2 -2',null,'#5B2744',.7);
  x.fillStyle=lin(x,0,r.y,0,r.y+14,[0,'rgba(30,14,60,.45)'],[1,'rgba(30,14,60,0)']);x.fillRect(r.x,r.y,r.w,14);
  fl(x,r,'boards',{col:'#7F9FB2',n:17,vp:120});
  /* a net with corks along the skirting, a barrel, a coil of rope */
  contact(x,306,538,15,3.6,.5);const b='M296 536Q292 524 296 513H316Q320 524 316 536Q306 538.6 296 536z';shape(x,b,293,512,26,26,{col:'#A9744E',side:true,lw:.8,tex:g=>{for(let i=1;i<6;i++)path(g,`M${294+i*4} 512v26`,null,'rgba(70,30,30,.35)',.6);K.fibres(g,293,512,26,26,R0('brl'),'v',.14)}});for(const y of[517,530])K.metal(x,293.6,y,24.8,2.4,{col:'#7E8A98',dir:'v',r:.6,lw:.4});el(x,306,513,10,2.4,lin(x,296,0,316,0,[0,'#D9A877'],[1,'#A8744E']),'#6E4634',.6);
  /* "Macaroni. Emergency." */
  rr(x,301,520.6,10,7.4,.5,'#F6EAD0','#8E6A4E',.4);path(x,'M302.6 524q1.2 -2.6 2.4 0t2.4 0t2.4 0',null,'#D99A3E',1);path(x,'M303 526.4h6',null,'rgba(90,50,60,.55)',.5);
  for(let i=0;i<4;i++){el(x,322,535-i*2.2,8.4-i*.5,2.9,null,dk('#D9B98A',.3),2.6);el(x,322,534.7-i*2.2,8.4-i*.5,2.9,null,'#D9B98A',1.7)}
  K.carpet(x,222,545,56,14,{kind:'oval',col:'#DE8C74',col2:'#FFF0D6',rnd:R0('hmat')});beamOver(x,r)}

/* ================= the deck ================= */
const DECK='M14 124H385L399 193H1z';
/* a rope hanging between two points; what hangs on it asks for places along it */
const sagAt=(a,b,s,t)=>[SN.lerp(a[0],b[0],t),SN.lerp(a[1],b[1],t)+4*s*t*(1-t)];
const RIG={flags:[[197,4],[12,86],9],bulbR:[[203,-6],[397,78],13],bulbL:[[197,-16],[-30,72],9]};
function deck(x){const R=R0('deck');
  /* planks run from stern to bow, narrow far away and wide in front */
  inside(x,DECK,()=>{let y=124;for(let i=0;i<11;i++){const h=3.6+i*.62;K.boards(x,-2,y,404,h,{flat:'h',n:1,col:mix('#D6AA78','#C99660',R()),rnd:R0('dk'+i)});x.fillStyle='rgba(74,40,50,.42)';x.fillRect(0,y,400,.7);for(let q=20+R()*70;q<400;q+=60+R()*70){x.fillStyle='rgba(74,40,50,.4)';x.fillRect(q,y,.7,h)}y+=h}
    x.fillStyle=lin(x,0,124,0,193,[0,'rgba(80,30,50,.26)'],[.2,'rgba(80,30,50,.06)'],[1,'rgba(255,244,214,.16)']);x.fillRect(0,124,400,70);
    /* shade under the awning */
    x.save();x.translate(282,158);x.scale(1,.3);x.fillStyle=rad(x,0,0,78,[0,'rgba(70,40,90,.3)'],[.6,'rgba(70,40,90,.2)'],[1,'rgba(70,40,90,0)']);x.fillRect(-80,-80,160,160);x.restore()});
  bulwark(x);
  /* the front edge: a navy band with a gold rope */
  shape(x,'M1 193H399L398 204.4H2z',1,193,398,11.4,{col:NAVY,lw:.8,light:.22});K.metal(x,1,191.4,398,2.6,{col:'#E3C48E',dir:'v',r:1,lw:.5,dull:true});
  path(x,'M4 202.4H396',null,'#7E5A2A',1.7);x.setLineDash([2.2,1]);path(x,'M4 202.2H396',null,'#F0CE8A',1.1);x.setLineDash([]);
  const en=SN.lang==='en';x.textBaseline='middle';x.textAlign='center';
  const word=(s,X,f,c)=>{x.font=f;x.fillStyle='rgba(20,10,40,.6)';x.fillText(s,X+.4,198.2);x.fillStyle=c;x.fillText(s,X,197.6)};
  /* upright letters: the script face draws a Russian G like a T */
  if('letterSpacing'in x)x.letterSpacing='.7px';word(en?'GLORIA III':'ГЛОРИЯ III',292,'700 6.8px Georgia,"Times New Roman",serif','#FFDF9C');if('letterSpacing'in x)x.letterSpacing='0px';for(const s of[-1,1])star(x,292+s*33,197.4,2.1,'#FFDF9C');
  word(en?'home port: the Port':'порт приписки: Порт',108,'500 4.9px Rubik,Arial,sans-serif','#D9E4F4');
  /* Ruby's hopscotch: it goes from one to three and then into the sea, which she has marked */
  x.save();x.globalAlpha=.5;for(let i=0;i<5;i++){const a=98+i*15,q=i%2;for(const k of q?[0,1]:[.5])path(x,`M${a+(1-k)*3} ${171+k*8}h13l-1.6 7.4h-13z`,null,'#FFF9EC',.8)}path(x,'M176 170q3 3 0 6t0 6t0 6',null,'#BFE4EE',1);x.restore();
  mast(x);rail(x)}
/* the back rail. It is painted once more in front of whoever rises behind it (see props) */
function rail(x){
  shape(x,'M14 113H385V126H14z',14,113,371,13,{col:'#FFF8EA',lw:.7,light:.5,dark:.1,grain:.25,line:'#A08E90'});for(let q=22;q<384;q+=15)path(x,`M${q} 116v9.4`,null,'rgba(90,60,90,.2)',.5);
  /* scuppers, and a blue line along the boards */
  x.fillStyle='#7F97BC';x.fillRect(14.4,121.4,370,1.5);for(let q=52;q<380;q+=44)rr(x,q,123.4,8,1.8,.8,'#6E6078');
  /* the teak rail people lean on, and wet faces rise over */
  shape(x,rd(11,110.4,377,3.6,1.6),11,110.4,377,3.6,{col:'#C08650',lw:.7,light:.5,tex:g=>K.fibres(g,11,110,377,4,R0('rl'),'h',.14)});
  /* lifebuoys: one is regulation, the other two are the Captain's own */
  for(const X of[80,150,330])buoy(x,X,119.4,5.6);
  wood(x,196.4,100,7.2,28,1,'#C48E58',{side:true,lw:.8});K.metal(x,195.6,104,8.8,3.4,{col:BRASS,r:.8,lw:.45});
  /* deck hose on its hook */
  el(x,200,119,5.4,4.6,null,'#4E8A74',2);el(x,200,119,3,2.6,null,'#6FAE92',1.4);
  /* a rope coiled by someone with time on his hands */
  contact(x,224,128,11,3,.4);for(let i=0;i<4;i++){el(x,224,126.6-i*2,9.6-i*1.1,3,null,dk('#E3C48E',.4),2.5);el(x,224,126.3-i*2,9.6-i*1.1,3,null,'#E3C48E',1.6)}}
function bulwark(x){
  /* side pieces are seen from inside */
  for(const d of['M14 112L1 170V193L14 126z','M385 112L399 168V193L385 126z'])shape(x,d,d[1]==='1'?1:385,112,14,82,{col:'#F0E4D2',lw:.7,side:true,dark:.14});
  soft(x,'M14 127H385','#3a1238',3,.34);
  for(const s of[-1,1])path(x,s<0?'M12 112L0 170':'M387 112L400 168',null,'#8E5A38',3.4),path(x,s<0?'M11.6 111.6L-.4 169':'M386.6 111.6L399.4 167',null,'#D9A877',1.6);}
function buoy(x,X,Y,r){x.save();x.translate(.8,1.6);el(x,X,Y,r,r,null,'rgba(58,18,56,.25)',r*.5);x.restore();el(x,X,Y,r,r,null,'#8E5A60',r*.56+1);el(x,X,Y,r,r,null,'#FBF4E8',r*.56);for(let i=0;i<4;i++){const a=i*1.5708+.5;x.beginPath();x.arc(X,Y,r,a,a+.62);x.strokeStyle='#DD7A66';x.lineWidth=r*.56;x.stroke()}el(x,X-.2,Y-.5,r*1.12,r*1.12,null,'rgba(255,255,255,.5)',.5)}
function mast(x){
  /* rope ladders to the masthead */
  for(const s of[-1,1]){const T=[200+s*2,-64];for(const q of[30,38,46])path(x,`M${T[0]} ${T[1]}L${200+s*q} 112`,null,'rgba(122,92,82,.75)',.7);for(let i=2;i<24;i++){const t=i/24,Y=SN.lerp(-64,112,t);path(x,`M${200+s*(2+28*t)} ${Y}q${s*8*t} 1.4 ${s*16*t} 0`,null,'rgba(122,92,82,.6)',.55)}}
  contact(x,200,128,9,2.6,.5);wood(x,196.4,-130,7.2,258,2,'#C48E58',{side:true,lw:.8});for(const y of[-30,56,104])K.metal(x,195.6,y,8.8,3.4,{col:BRASS,r:.8,lw:.45});
  /* the boom with the sail rolled up on it. It has been rolled up since the ship was bought */
  wood(x,203,59,141,4.6,2,'#B98250',{lw:.7});shape(x,'M206 58Q208 48.6 220 49.4Q240 48 262 50Q300 49 330 52Q341 53 342 58.6z',206,48,136,11,{col:'#FFF6E2',lw:.7,dark:.12,line:'#A08A80'});inside(x,'M206 58Q208 48.6 220 49.4Q240 48 262 50Q300 49 330 52Q341 53 342 58.6z',()=>{soft(x,'M208 55Q260 52 340 56.6','#8E7AA0',2,.4);soft(x,'M212 52.4Q260 50 336 54','#ffffff',1.4,.6)});
  for(const X of[222,254,286,316]){path(x,`M${X-1} 49.6q-2 6 .6 12.6`,null,'#8E6A4E',1.6);path(x,`M${X-1.2} 49.6q-2 6 .6 12.6`,null,'#E3C48E',.7)}
  path(x,'M343 59L372 111M340 58L203 -40',null,'rgba(122,92,82,.8)',.7);
  /* lines for flags and lamps */
  for(const k in RIG){const[a,b,s]=RIG[k],m=[(a[0]+b[0])/2,(a[1]+b[1])/2+2*s];path(x,`M${a[0]} ${a[1]}Q${m[0]} ${m[1]} ${b[0]} ${b[1]}`,null,'rgba(100,74,80,.8)',.6)}
  for(const k of['bulbR','bulbL']){const[a,b,s]=RIG[k];for(let i=1;i<9;i++){const[X,Y]=sagAt(a,b,s,i/9);K.metal(x,X-1,Y,2,2,{col:'#8C7A78',r:.4,lw:.3});el(x,X,Y+3.6,2,2.4,rad(x,X-.6,Y+2.8,3,[0,'#FFFFF4'],[.6,'#FFE9B0'],[1,'#E0AE62']),'#A8794A',.4)}}
  /* the awning over the table */
  const X=228,W=106,T=64;for(const q of[X+2,X+W-2])path(x,`M${q} ${T+4}L${q+(q<280?-7:7)} 111`,null,'#9A6E4E',1),0;
  K.cloth(x,X,T,W,15,{col:'#E08A74',col2:'#FFF6E6',pattern:'stripe',step:6.2,hem:'wave',flare:5,folds:6,lw:.7,line:'#9A4E48',rnd:R0('aw')});
  /* the lantern dinner is eaten by */
  path(x,'M216 63v6',null,'#7E5A2A',.9);K.lamp(x,210.6,68,10.8,16,{kind:'lantern',shadow:false,col2:BRASS});
  /* ship's bell */
  path(x,'M344 62v5',null,'#7E5A2A',.9);shape(x,'M340 73q1.4 -1 1.4 -4q0 -2.6 2.6 -2.6t2.6 2.6q0 3 1.4 4z',340,66,8,7,{col:BRASS,side:true,lw:.6});dot(x,344,73.8,.9,'#8A5A2A')}

/* ================= what people can walk behind ================= */
const chair=(x,X,k)=>{const w='#B98250',c=k===1?'#D98A78':'#6E8FBC';for(const s of[-1,1]){path(x,`M${X-s*6} 0L${X+s*6.4} -15`,null,dk(w,.45),2.4);path(x,`M${X-s*6} 0L${X+s*6.4} -15`,null,w,1.4);wood(x,X+s*7-.9,-31,1.8,17,.6,w,{side:true,lw:.5})}
  shape(x,rd(X-7.4,-31,14.8,8,1),X-7.4,-31,14.8,8,{col:c,lw:.6});stitch(x,`M${X-6.4} -24.4h12.8`,'rgba(255,246,230,.6)',.45);if(k===2)star(x,X,-27,2.8,'#FFE19A','#8A5A2A',.35);shape(x,rd(X-7.6,-16,15.2,3,1.2),X-7.6,-16,15.2,3,{col:lt(c,.1),lw:.6})};
const props=[
  {id:'rail',x:200,y:124,z:123.2,w:384,h:24,ax:192,ay:17,when:S=>S.pops.some(p=>p.k==='pap'),paint(x){x.translate(-200,-124);rail(x);x.translate(200,124)}},
  {id:'gangway',x:-10,y:131,w:64,h:48,ax:32,ay:18,when:S=>!atSea(S),paint(x){soft(x,'M-26 26L24 26','#1a2a4a',4,.3);shape(x,'M-34 12L30 14L27 30L-34 28z',-34,12,64,18,{col:'#BE8C5C',lw:.8});for(let i=0;i<10;i++)path(x,`M${-32+i*6.4} 12.4L${-32.6+i*6.4} 28.6`,null,'rgba(74,40,50,.4)',.7);
    for(const y of[12,29])for(const q of[-28,-6,16]){wood(x,q-1,y-15,2,16,.6,'#8E5F48',{side:true})}for(const y of[-2,15])path(x,`M-34 ${y}q8 4 7 1M-27 ${y+.6}q11 5 22 0q11 5 22 0`,null,'#E3C48E',1.1)}},
  /* folding chairs. The one with the star is taken, also when it is empty */
  {id:'chairs',x:278,y:132.6,w:84,h:38,ax:42,ay:34,paint(x){for(const[q,k]of[[-32,0],[-11,1],[11,0],[32,2]]){contact(x,q,1,9,2.2,.35);chair(x,q,k)}}},
  {id:'chairL',x:228,y:147.6,w:26,h:38,ax:13,ay:34,paint(x){contact(x,0,1,9,2.4,.4);chair(x,0,0)}},{id:'chairR',x:328,y:147.6,w:26,h:38,ax:13,ay:34,paint(x){contact(x,0,1,9,2.4,.4);chair(x,0,0)}},
  /* the lifeboat. Provisions: one tin, opened */
  {id:'lifeboat',x:44,y:188,w:64,h:44,ax:32,ay:38,paint(x){const c='#D98068';contact(x,0,.6,29,4,.5);for(const s of[-1,1])shape(x,`M${s*13} -6L${s*18} .4H${s*8}z`,s<0?-18:8,-6,10,7,{col:'#8E5F48',lw:.6});
    shape(x,'M-27 -20Q0 -14 28 -21Q25 -5 12 -3.4H-11Q-24 -5 -27 -20z',-27,-21,55,18,{col:c,lw:.9});path(x,'M-25.6 -15Q0 -9.6 26 -15.6',null,'#FBF1E2',2);const d='M-27 -20Q-14 -29 2 -29Q18 -29 28 -21Q0 -14 -27 -20z',p=shape(x,d,-27,-29,55,14,{col:'#EADFCB',lw:.8});inside(x,p,()=>folds(x,[[-13,-28,-16,-16,2.6],[2,-29,2,-15,2.6],[15,-28,18,-17,2.6]],'#C9BBA8',.6));
    for(const a of[-19,-7,6,18])path(x,`M${a} ${-18.4+Math.abs(a)*-.06}v3`,null,'#8E6A4E',1);el(x,0,-9,3.8,3.6,'#FBF1E2',dk(c,.45),.6);x.fillStyle=NAVY;x.font='700 3.6px Rubik,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('III',0,-8.8);
    path(x,'M20 -25l7 -9',null,'#7E5138',2);path(x,'M20 -25l7 -9',null,'#D9B27E',1.1)}},
  /* the wheel, with the Captain's swimming sleeves on it, blown up and ready */
  {id:'wheel',x:367,y:172,w:46,h:58,ax:23,ay:53,paint(x){contact(x,0,1,14,3.6,.5);shape(x,'M-5 -26H5L8 0H-8z',-8,-26,16,26,{col:'#A9704A',side:true,lw:.8});inset(x,-4,-16,8,12,{col:'#A9704A'});K.metal(x,-7,-30,14,5,{col:BRASS,r:2,lw:.5});
    const cy=-33;for(let i=0;i<8;i++){const a=i*.7854+.2;path(x,`M0 ${cy}L${cos(a)*17.4} ${cy+sin(a)*17.4}`,null,'#6E4634',3.2);path(x,`M0 ${cy}L${cos(a)*17} ${cy+sin(a)*17}`,null,'#C68E58',1.9);el(x,cos(a)*16.6,cy+sin(a)*16.6,1.7,1.7,'#D9A877','#6E4634',.5)}
    el(x,0,cy,11.6,11.6,null,'#6E4634',4.2);el(x,0,cy,11.6,11.6,null,'#C08650',2.8);el(x,-.4,cy-.7,12.2,12.2,null,'rgba(255,232,190,.6)',.6);el(x,0,cy,3.2,3.2,rad(x,-1,cy-1,4,[0,'#FFF3C8'],[.5,BRASS],[1,'#8A5A2A']),'#6E4634',.6);
    for(const[a,b,r]of[[-12.6,-20.6,.3],[-6,-17.6,-.2]])at(x,a,b,r,1,g=>{shape(g,rd(-3.6,-4.4,7.2,8.8,3),-3.6,-4.4,7.2,8.8,{col:'#F09A4E',lw:.7,light:.5});el(g,0,0,1.5,2.2,'#C9682E');dot(g,2,-2.6,.6,'#FFF6E6')})}},
  {id:'deckchair',x:318,y:184,w:62,h:42,ax:31,ay:36,paint(x){contact(x,0,1,25,4.6,.45);const leg=(a,b,c,d)=>{path(x,`M${a} ${b}L${c} ${d}`,null,'#6E4634',3);path(x,`M${a} ${b}L${c} ${d}`,null,'#C68E58',1.8)};leg(20,-30,-12,0);leg(-20,-9,14,1);leg(23,-26,-9,2.4);
    const d='M-21 -11Q-8 -2 4 -7Q14 -13 20 -31L26 -28Q20 -9 7 -2Q-8 3 -18 -5z';shape(x,d,-21,-31,47,34,{col:'#7F9CC4',lw:.8,tex:g=>{for(let i=0;i<3;i++)path(g,`M${-20+i*1.6} ${-9.4+i*2}Q${-7+i} ${0+i*1.6} ${5+i} ${-5.4+i*1.7}Q${15+i} ${-11.6+i} ${21.6+i*1.7} ${-30+i*.8}`,null,'rgba(255,246,230,.85)',1)}});rr(x,16.4,-31,9.6,6,2.4,lin(x,0,-31,0,-25,[0,'#FFF9EE'],[1,'#E3D2D8']),'#9A8AA0',.5)}},
  {id:'stool',x:111,y:280,w:24,h:22,ax:12,ay:18,paint(x){contact(x,0,.6,9,2.4,.45);for(const s of[-1,1])path(x,`M${s*2} -9L${s*6} 0`,null,'#6E4634',1.8);shape(x,rd(-7.6,-13,15.2,5.4,2.4),-7.6,-13,15.2,5.4,{col:'#8A5A78',lw:.7});stitch(x,'M-6.6 -8.8h13.2',BRASS,.6)}},
  {id:'cases',x:345,y:458,z:456.4,w:42,h:42,ax:24,ay:38,paint(x){contact(x,-2,1,17,3.6,.5);suitcase(x,-18,-9.4,28,9.4,'#B9656E',{tag:-.08});suitcase(x,-15,-17.8,22,8.4,'#D9A86A',{dots:1});suitcase(x,-12.4,-24.8,15,7,'#5E7AA6',{tag:.16});at(x,9,-8,.12,1,g=>suitcase(g,-3.6,-5.6,8,14,'#7E9E86',{tag:0}))}},
  {id:'cases2',x:227,y:459,w:28,h:30,ax:14,ay:27,paint(x){contact(x,0,1,11,3,.5);suitcase(x,-8.6,-12.6,17,12.6,'#C98AA4',{tag:.12});shape(x,rd(-6.4,-21,12.4,8.4,3),-6.4,-21,12.4,8.4,{col:'#E9CFA0',lw:.7});rr(x,-7.2,-21.6,14,2.8,1.2,'#F6E4BE','#8E6A4E',.5);path(x,'M-3 -13q3 -3 6 0',null,'#C8506A',.8)}},
  /* the anchor. In harbour somebody has to hold the coats */
  {id:'anchor',x:86,y:561,w:60,h:74,ax:30,ay:68,paint(x){contact(x,0,1,20,4,.5);const c='#66748A';
    el(x,0,-60,3.6,3.8,null,dk(c,.5),3);el(x,0,-60,3.6,3.8,null,lt(c,.2),1.6);shape(x,'M-2.6 -56h5.2l1.4 50h-8z',-4,-56,8,50,{col:c,side:true,lw:.9});
    shape(x,'M-20 -17Q-17 -1 0 -.6Q17 -1 20 -17L22.6 -9.6L15.6 -11Q11 -5.6 0 -5.4Q-11 -5.6 -15.6 -11L-22.6 -9.6z',-22,-17,45,17,{col:c,lw:.9});wood(x,-19,-53,38,3.6,1.6,'#9A6644',{lw:.8});
    /* the Captain's jacket, an oilskin, an umbrella which has never been needed so far from the bar */
    shape(x,'M-21 -50Q-14 -54.6 -8 -50L-5.6 -25Q-13 -22 -20.4 -25.6L-23 -38z',-23,-54,18,31,{col:'#3E5C8E',lw:.8});path(x,'M-14 -51L-13 -24',null,'rgba(20,20,50,.45)',.7);for(let i=0;i<4;i++){dot(x,-16,-45+i*5,.8,BRASS);dot(x,-11.4,-45+i*5,.8,BRASS)}path(x,'M-22 -40l3 .4M-21.6 -38l2.6 .4',null,BRASS,.7);
    shape(x,'M9 -50Q14 -53.6 19.6 -50L23 -28Q16 -25 8 -27.6z',8,-53,15,28,{col:'#E3B24A',lw:.8});folds(x,[[13,-49,12,-28,2],[17,-49,18.6,-28,2]],'#A87A2A',.6);path(x,'M3 -51.6q0 -3 2.4 -3t2.2 2.6V-28',null,'#5B3A4A',1.2);shape(x,'M5.6 -47Q9.4 -42 8.4 -29L7.4 -27L6 -29Q3.6 -40 5.6 -47z',4,-47,5,20,{col:'#A8505E',lw:.6});
    /* cap on the ring */
    at(x,1,-63,.14,1,g=>{shape(g,'M-7.6 -2Q-8.6 -8 0 -8.4T7.8 -2z',-8,-8,16,7,{col:'#F6F1E8',lw:.8});rr(g,-6.6,-3,13.4,2.8,.8,NAVY,'#22304E',.4);path(g,'M-6 -.2Q0 2.4 7 -.4',null,'#22304E',1.5);dot(g,0,-4.4,1.1,BRASS)})}}];

/* ends of the cut floors: a lit edge at the lip of every deck. Nobody's feet come so low, so the yacht needs no front
   picture, which saves 12 MB; what stands before people are props */
function lips(x){
  for(const r of P.rooms)if(!r.out){const y=r.y+r.h;wood(x,r.x-3,y-1,r.w+6,4,1.2,'#B07A4C',{lw:.6});x.fillStyle='rgba(255,236,196,.55)';x.fillRect(r.x-2,y-.8,r.w+4,.7)}}

/* ================= sky, sea and what lies at the bottom ================= */
const SQ=1.25,A0={x:-40,y:-125,w:480,h:870};let skyC=null,winC=null,skyKey='',cells=null;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
/* the colour of a far thing at this hour, before the light map is undone */
function hour(L,rain){const g=Math.max(0,1-Math.abs(L.t-.72)/.24),n=L.lamp;return(c,wet=0)=>{c=mix(c,L.sky[1],.2*(1-wet));c=mix(c,wet?'#5C86A8':'#E79C94',g*(wet?.22:.26));c=mix(c,wet?'#0E2350':'#2A3568',n*(wet?.66:.7));return rain?mix(c,'#6A7690',rain*.45):c}}
const TOWN=[];
const cloud=(x,X,Y,k,c1,c2)=>{for(const[a,b,r]of[[-14,2,7],[-6,-3,9],[4,-5,10],[13,0,8],[20,3,5.6]])el(x,X+a*k,Y+b*k,r*k,r*k*.72,lin(x,0,Y-10*k,0,Y+9*k,[0,c1],[1,c2]))};
const seaCols=(L,T)=>{const g=Math.max(0,1-Math.abs(L.t-.72)/.26),q=Math.min(1,g*1.7);return[mix(T('#A9DCE0'),'#FFD29A',q*.95),mix(T('#5DB7C6'),'#B0A4DC',q*.8),mix(T('#3A9DB4'),'#4A8CB4',g*.9)]},deepCols=(T)=>[T('#4FAFC8',1),T('#2C7CA2',1),T('#174E78',1),T('#123F63',1)];
function paintSky(L,rain,sea){const x=skyC.getContext('2d'),T=hour(L,rain),un=c=>SN.light.un(c,rain?mix(L.out,'#8f97b4',rain*.5):L.out),u=(c,w)=>un(T(c,w)),R=R0('sky');x.setTransform(SQ,0,0,SQ,-A0.x*SQ,-A0.y*SQ);
  const sk=i=>un(rain?mix(L.sky[i],L.lamp>.5?'#2A3050':'#8E9AB0',rain*.7):L.sky[i]);
  x.fillStyle=lin(x,0,-125,0,HZ,[0,sk(0)],[.32,sk(0)],[.74,sk(1)],[1,sk(2)]);   /* most phones see it from y -30 on */
  x.fillRect(A0.x,A0.y,A0.w,HZ+126);
  const clear=1-rain;
  if(L.lamp>.3&&clear>.2){x.globalAlpha=(L.lamp-.3)*1.4*clear;for(let i=0;i<110;i++)dot(x,-40+R()*480,-125+R()*195,.3+R()*.7,'#FFF9E0');x.globalAlpha=1}
  const sx=L.lamp>.5?70:330-L.t*250,sy=L.lamp>.5?-8:-40+Math.pow(Math.abs(L.t-.3)*1.7,2)*150;
  if(L.lamp>.5){x.globalAlpha=(L.lamp-.5)*2*clear;x.fillStyle=rad(x,sx,sy,48,[0,'rgba(255,246,216,.42)'],[1,'rgba(255,246,216,0)']);x.fillRect(sx-50,sy-50,100,100);dot(x,sx,sy,12,'#FFF6D8');dot(x,sx-4,sy-3,2.6,'rgba(200,190,190,.35)');dot(x,sx+4,sy+4,1.8,'rgba(200,190,190,.35)');x.globalAlpha=1}
  else{x.globalAlpha=clear;x.fillStyle=rad(x,sx,sy,90,[0,al(lt(L.win,.2),.9)],[.2,al(L.win,.55)],[1,al(L.win,0)]);x.fillRect(sx-90,sy-90,180,180);dot(x,sx,sy,10,'#FFFBEA');
    /* thin evening clouds, lit from below */
    const g=Math.max(0,1-Math.abs(L.t-.72)/.26);if(g>.05){x.globalAlpha=clear*g*.8;for(let i=0;i<11;i++){const X=-30+R()*460,Y=-70+i*13+R()*6,w=40+R()*70;for(const[q,c]of[[0,'#E98A7E'],[1.6,'#FFD69A']])el(x,X,Y+q,w,1.6+R()*1.6,al(un(c),.34))}}x.globalAlpha=1}
  /* the sea, from the horizon to the cut */
  const sc=seaCols(L,c=>T(c)).map(un);x.fillStyle=lin(x,0,HZ,0,WL,[0,sc[0]],[.12,sc[1]],[1,sc[2]]);x.fillRect(A0.x,HZ,A0.w,WL-HZ+4);
  /* light on the water under the sun or the moon */
  x.globalAlpha=(L.lamp>.5?.6:.85)*clear;for(let i=0;i<46;i++){const f=R(),y=HZ+2+f*f*240,w=(3+f*22)*(R()*.7+.4);el(x,sx+(R()-.5)*(26+f*70),y,w,.35+f*1.1,al(L.lamp>.5?'#FFF3D0':lt(L.win,.35),.75-.35*f))}x.globalAlpha=1;
  for(let i=0;i<190;i++){const f=Math.pow(R(),1.5),y=HZ+1.5+f*(WL-HZ),w=3+f*17,X=-40+R()*480;path(x,`M${X} ${y}q${w*.3} ${-f*2.4-.3} ${w*.6} 0t${w*.5} .3`,null,R()<.6?al('#ffffff',.18+.22*(1-f)):al(u('#1E6E8E'),.3),.4+f*.8)}
  TOWN.length=0;if(!sea){ /* home port: a small town that has been waving goodbye for a month */
    const h=(p,c,b)=>path(x,p,lin(x,0,HZ-30,0,HZ,[0,u(lt(c,.2))],[1,u(c)]),b?al(u(dk(c,.4)),.5):null,.4);
    h(`M-40 ${HZ}V62Q-10 50 24 60T84 70T128 ${HZ}z`,'#9CC0A4');h(`M284 ${HZ}Q316 72 350 76T440 60V${HZ}z`,'#A5C4B4');h(`M330 ${HZ}Q372 80 440 74V${HZ}z`,'#86B096');
    const cs=['#F3DCC0','#EFC4B0','#F6EAD6','#D9C3D6','#F0D49C'];for(let i=0;i<17;i++){const X=-38+i*9.2+R()*3,w=7+R()*4,H=8+R()*10,y=HZ-(i%3===1?5:1),c=cs[R()*5|0];x.fillStyle=u(c);x.fillRect(X,y-H,w,H);path(x,`M${X-1} ${y-H}l${w/2+1} -4.4 ${w/2+1} 4.4z`,u(R()<.7?'#C9705A':'#7E8EA8'));for(let q=0;q<3;q++){const a=X+1.4+(q%2)*(w-4.4),b=y-H+2+(q>>1)*4;x.fillStyle=u('#8E8FA8');x.fillRect(a,b,1.5,2.1);if(R()<.7)TOWN.push(a,b)}}
    /* lighthouse on the end of the pier: the whole world, as far as the Captain is concerned */
    x.fillStyle=u('#B9A89E');x.fillRect(118,HZ-3,48,4);x.fillStyle=u('#EBDCC9');x.fillRect(118,HZ-3.4,48,1);path(x,`M154 ${HZ-3}l1.6 -26h5l1.6 26z`,u('#F6EEE0'));for(const q of[7,16])path(x,`M${154.6+q*.06} ${HZ-3-q}h${7-q*.1}v-4.4h${-6.8+q*.1}z`,u('#D9705E'));x.fillStyle=u('#5E5A70');x.fillRect(155.4,HZ-34,5.4,5);x.fillStyle=L.lamp>.3?un('#FFF0B4'):u('#F6E7B4');x.fillRect(156.2,HZ-33.4,3.8,3.8);path(x,`M154.6 ${HZ-34}l3.5 -3.6 3.5 3.6z`,u('#D9705E'))}
  /* somebody who does sail */
  for(const[X,k,c]of[[362,.9,'#F6EEE0'],[392,.55,'#E9A08E'],[20,.5,'#F6EEE0']])at(x,X,HZ+3+k*3,0,k,g=>{path(g,'M-6 0h12l-2 3h-8z',u('#8E5A50'));path(g,'M0 -1V-15q7 6 6 14z',u(c));path(g,'M-1 -1V-12q-5 6 -5 11z',u(mix(c,'#C9B9D0',.3)))});
  /* the pier the gangway stands on */
  if(!sea){x.fillStyle=lin(x,-40,0,-3,0,[0,u('#A8968E')],[1,u('#8E7C80')]);x.fillRect(-40,158,37,WL+120);x.fillStyle=u('#D2C0AE');x.fillRect(-40,155,38,4);for(let i=0;i<22;i++)path(x,`M-40 ${168+i*13}H-3M${-34+(i%2)*14} ${168+i*13}v13`,null,al(u('#5E4C5A'),.4),.7);path(x,'M-17 155v-9q-3 -3 1 -3.4h7q4 .4 1 3.4v9z',u('#5E6478'))}
  /* below: lit from above, darker with every fathom */
  const dc=deepCols(u);x.fillStyle=lin(x,0,WL,0,745,[0,dc[0]],[.2,dc[1]],[.62,dc[2]],[1,dc[3]]);x.fillRect(A0.x,WL,A0.w,412);
  for(let i=0;i<9;i++){const X=-30+R()*500,w=10+R()*22;for(const e of[1.5,1.25,1,.75,.5,.25]){const v=w*e;path(x,`M${X-v/2} ${WL}h${v}l${-70+(w-v)*.2} 260h${-v*1.7}z`,lin(x,0,WL,0,WL+260,[0,'rgba(220,255,250,'+(.042*(1-L.lamp*.6))+')'],[1,'rgba(220,255,250,0)']))}}
  bottom(x,u,L)}
/* the first Gloria, and the second, which sank beautifully */
function bottom(x,u,L){const R=R0('bot');
  path(x,'M-40 745V640Q20 622 92 634T230 628T352 636T440 624V745z',lin(x,0,622,0,700,[0,u('#B9C4A0',1)],[.2,u('#8FB0A0',1)],[1,u('#4E7E8A',1)]));
  for(let i=0;i<120;i++){const X=-40+R()*480,Y=642+R()*90;el(x,X,Y,1+R()*2.4,.5+R()*.6,al(R()<.5?u('#D9E4C4',1):u('#2E5E72',1),.4))}
  /* number one: went down like a brick, standing on her nose */
  at(x,88,642,-1.15,1,g=>{path(g,'M-22 -9h44q-3 14 -12 15h-22q-8 -2 -10 -15z',u('#7E6A6E',1),al('#1E2E4E',.6),.8);for(let i=0;i<3;i++)el(g,-8+i*8,-2,1.8,1.8,u('#2E4A66',1));path(g,'M-4 -9v-12M-4 -19l9 4',null,u('#6E5A5E',1),1.4);path(g,'M6 -9v-7h9v7',null,u('#7E6A6E',1),1.4)});
  /* number two: on an even keel, garlanded, and somebody has put a shell on the bow */
  at(x,300,634,.05,1.12,g=>{path(g,'M-34 -8Q0 -4 38 -11Q32 6 22 8H-24Q-32 4 -34 -8z',u('#C9B7B8',1),al('#1E2E4E',.55),.8);path(g,'M-32 -3Q0 0 35 -5',null,u('#D98A7E',1),1.6);for(let i=0;i<4;i++){el(g,-19+i*12,2,2.3,2.3,u('#2E4A66',1),u('#D9B064',1),.8)}path(g,'M-15 -7v-10h24v9',u('#B9A9B4',1),al('#1E2E4E',.5),.7);path(g,'M0 -17V-34M0 -32Q-20 -24 -32 -9M0 -32Q20 -26 36 -11',null,u('#8E7E8A',1),.9);
    for(const s of[-1,1])for(let i=1;i<6;i++){const t=i/6,X=s*34*t,Y=-32+22*t+4*3*t*(1-t);dot(g,X,Y+1,1.1,u(i%2?'#F0C070':'#E9907E',1))}star(g,33,-12,2.6,u('#F0C8A0',1))});
  /* weed, small corals, a star that needs no award */
  const weed=(X,Y,h,c)=>{for(let i=0;i<4;i++){const a=X+i*3.4-5,H=h*(.6+((i*7)%5)*.1);path(x,`M${a} ${Y}q${i%2?4:-4} ${-H*.3} 0 ${-H*.5}t${i%2?-3:3} ${-H*.5}`,null,u(c,1),1.9);path(x,`M${a-.4} ${Y}q${i%2?4:-4} ${-H*.3} 0 ${-H*.5}t${i%2?-3:3} ${-H*.5}`,null,al('#D9FFE0',.2),.5)}};
  const cor=(X,Y,s,c)=>{for(let i=0;i<5;i++){const a=-1.57+(i-2)*.36;path(x,`M${X} ${Y}Q${X+cos(a)*s*.3} ${Y+sin(a)*s*.7} ${X+cos(a)*s} ${Y+sin(a)*s}m${-cos(a)*s*.35} ${-sin(a)*s*.35}l${s*.14} ${-s*.3}`,null,u(c,1),1.7)}};
  weed(36,640,34,'#3F8E7A');weed(142,640,26,'#4E9E7E');weed(212,634,30,'#3F8E7A');weed(366,640,36,'#4E9E7E');weed(-24,644,40,'#3F8E7A');weed(422,630,40,'#3F8E7A');weed(256,636,18,'#5EA886');
  cor(170,641,10,'#C97A80');cor(226,636,8,'#B98AB4');cor(18,640,9,'#CF9A6A');cor(388,637,10,'#C97A80');star(x,196,642,3.4,u('#E9A070',1));
  /* the far water swallows it all a little */
  x.fillStyle=lin(x,0,600,0,745,[0,al(u('#1E5E86',1),0)],[.25,al(u('#1E5E86',1),.24)],[1,al(u('#123F63',1),.55)]);x.fillRect(-40,600,480,145)}

/* one porthole's view; the light map of its room is undone */
function view(x,w,L,rain,sea){const T=hour(L,rain),r=room(w.room),wet=!!r.amb,c0=w.win||L.win;let lit=mix(L.amb,c0,Math.min(1,L.winA*.85));if(wet)lit=mix(mix(r.amb,L.amb,.4),c0,L.winA*.8);lit=mix(lit,'#FFCB90',L.lamp*.62);const un=c=>SN.light.un(c,lit),u=(c,q)=>un(T(c,q)),R=R0('v'+w.x),X=w.x-1,Y=w.y-1,W=w.w+2,H=w.h+2;x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();
  if(wet){const d=Math.min(1,(w.y-WL)/300),dc=deepCols(u);x.fillStyle=lin(x,0,Y,0,Y+H,[0,mix(dc[0],dc[1],.2+d)],[1,mix(dc[1],dc[2],.25+d*.6)]);x.fillRect(X,Y,W,H);
    for(let i=0;i<3;i++){const a=X+R()*W;path(x,`M${a} ${Y}h${3+R()*4}l-9 ${H}h-6z`,'rgba(225,255,250,.18)')}
    for(let i=0;i<5;i++){const a=X+W*(.06+R()*.88),h=H*(.2+R()*.28);path(x,`M${a} ${Y+H}q${R()*4-2} ${-h*.5} ${R()*3-1.5} ${-h}`,null,u(i%2?'#4E9A84':'#3A7E78',1),1.6)}}
  else{const hz=Y+H*.56;x.fillStyle=lin(x,0,Y,0,hz,[0,un(mix(L.sky[0],L.sky[1],.4))],[1,un(L.sky[2])]);x.fillRect(X,Y,W,H);if(L.lamp<.5){x.globalAlpha=.8;cloud(x,X+W*(.2+R()*.6),Y+H*.28,.26,un('#ffffff'),un(L.sky[1]));x.globalAlpha=1}else for(let i=0;i<7;i++)dot(x,X+R()*W,Y+R()*H*.5,.35,'#FFF9E0');
    const s=seaCols(L,c=>T(c)).map(un);x.fillStyle=lin(x,0,hz,0,Y+H,[0,s[0]],[.3,s[1]],[1,s[2]]);x.fillRect(X,hz,W,H);for(let i=0;i<9;i++){const y=hz+1+R()*H*.4;path(x,`M${X+R()*W} ${y}h${2+R()*4}`,null,'rgba(255,255,255,.5)',.45)}
    if(w.x<100&&!sea){path(x,`M${X+W*.5} ${hz}l.8 -8h2.6l.8 8z`,u('#F6EEE0'));x.fillStyle=u('#D9705E');x.fillRect(X+W*.5+.7,hz-5,2.9,2)}
    if(w.x>280)at(x,X+W*.62,hz+1.4,0,.45,g=>{path(g,'M-6 0h12l-2 3h-8z',u('#8E5A50'));path(g,'M0 -1V-14q7 6 6 13z',u('#F6EEE0'))})}
  x.restore()}

const s1=(k,w,h,ax,ay,f,q)=>SN.spr('yacht/'+k,w,h,ax,ay,f,q);
const O={k:1,dir:1,anim:'idle',clock:0},fishAt=(x,who,X,Y,k,dir,clock,anim)=>{O.k=k;O.dir=dir;O.clock=clock;O.anim=anim||'idle';SN.animals.draw(x,who,X,Y,O)};
/* who swims by: y, speed, size, start. They pass behind the ship, so they look in at every porthole on their way */
const SWIM=[['fish1',365,13,.62,0],['fish2',497,-17,.6,120],['fish3',430,-11,.6,260],['fish4',560,9,.7,330],['fish3',612,15,.55,60],['fish2',359,-9,.5,420]];
/* the one who stays and judges: it chooses a porthole, comes close, looks, goes away */
const LOOK=[[118,365],[305,496],[304,355],[90,496]];
const WHALE=64,LID={sy:1},DEEP=[...wins('kids'),...wins('star')];let was=0,stare=0;
const whale=()=>s1('whale',300,70,150,35,g=>{path(g,'M-150 6Q-110 -33 -20 -33Q80 -33 150 -4Q100 33 0 34Q-110 34 -150 6z',lin(g,0,-34,0,34,[0,'#7E9CCB'],[.45,'#5A78AE'],[.62,'#6E8CC0'],[1,'#C6D6EC']));
  for(let i=0;i<6;i++)path(g,`M${-120+i*3} ${14+i*3.2}Q-20 ${22+i*2.2} ${96-i*6} ${13+i*3}`,null,'rgba(52,72,120,.45)',.9);const R=R0('wh');for(let i=0;i<30;i++)dot(g,-120+R()*240,-24+R()*30,.5+R()*1.3,'rgba(214,228,248,.4)');
  path(g,'M-13 -8Q0 -16 13 -7',null,'rgba(44,60,108,.7)',1.3);path(g,'M-12 9Q0 14 12 8',null,'rgba(44,60,108,.55)',1);path(g,'M-10 12.4Q0 17 10 11.6',null,'rgba(44,60,108,.35)',.8)},1.6);
const whaleEye=()=>s1('whaleEye',24,20,12,10,g=>{el(g,0,0,9.4,7.6,'#EAF2FF','#2E3E70',1.2);el(g,0,.2,5.8,5.8,rad(g,-1,-1,7,[0,'#8E6AC0'],[1,'#3A2A68']),'#241A48',.6);dot(g,0,.3,3.2,'#160F30');dot(g,-1.9,-2,1.7,'#FFFFFF');dot(g,1.8,2,.8,'rgba(255,255,255,.8)')});
const crest=()=>s1('crest',100,16,0,8,g=>{let d='M0 9V0';for(let i=0;i<4;i++)d+='q6.25 -5 12.5 -1.6t12.5 1.6';path(g,d+'V9z',lin(g,0,-4,0,9,[0,'rgba(236,255,252,.85)'],[.3,'rgba(150,222,230,.5)'],[1,'rgba(90,180,205,0)']));d='M0 0';for(let i=0;i<4;i++)d+='q6.25 -5 12.5 -1.6t12.5 1.6';path(g,d,null,'rgba(255,255,255,.95)',1.1)},2);
const glint=()=>s1('glint',160,46,0,0,g=>{const R=R0('gl');for(let i=0;i<34;i++){const f=R(),X=4+R()*146,w=2+f*7;path(g,`M${X} ${2+f*41}q${w*.5} ${-.6-f} ${w} 0`,null,`rgba(255,255,255,${.3+R()*.4})`,.4+f*.6)}},1.6);
const bub=()=>s1('bub',7,7,3.5,3.5,g=>{el(g,0,0,2.6,2.6,rad(g,-.8,-.9,3.4,[0,'rgba(255,255,255,.5)'],[.6,'rgba(210,245,250,.12)'],[1,'rgba(225,252,255,.7)']),'rgba(235,255,255,.8)',.4);dot(g,-1,-1.1,.6,'#fff')});
/* Sky and seabed are copied pixel on pixel from a picture made whenever the hour changes: stretching the small one in
   every frame cost three times as much */
const BIG=[[-125,253.6],[576.6,168.4]];let big=null,bigKey='';
function wide(x,k){const V=SN.view,s=V.k*V.dpr,t=x.getTransform();if(!s||t.b||Math.abs(t.a-s)>.002)return false;const l=Math.max(A0.x,Math.floor(-V.ox/V.k)-1),w=Math.min(440,Math.ceil((V.vw-V.ox)/V.k)+1)-l,key=k+'/'+s+'/'+l+'/'+w;
  if(key!==bigKey){bigKey=key;if(!big)big=BIG.map(()=>cv(1,1));BIG.forEach(([y,h],i)=>{const c=big[i],W=Math.ceil(w*s),H=Math.ceil(h*s);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const g=c.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(skyC,(l-A0.x)*SQ,(y-A0.y)*SQ,w*SQ,h*SQ,0,0,w*s,h*s)})}
  x.save();x.setTransform(1,0,0,1,Math.round(t.e+l*s),0);for(let i=0;i<2;i++)x.drawImage(big[i],0,Math.round(t.f+BIG[i][0]*s));x.restore();return true}
/* the parts of the sea that the ship does not cover: x, y, w, h, on whole pixels of the small canvas */
const VIS=[-40,-125,480,253.6, -40,128.6,78.4,208, 360,128.6,80,208, -40,336.6,92,136, 348,336.6,92,136, -40,472.6,112,104, 328,472.6,112,104, -40,576.6,480,168.4];
function sky(x,S,L,clock=0){const rain=Math.round((S.rain||0)*5)/5,sea=atSea(S),k=Math.round(L.t*60)+'/'+rain+sea;
  if(!skyC){skyC=cv(A0.w*SQ,A0.h*SQ);skyKey='';let X=0,H=0;cells=P.windows.map(w=>{const c={w,X};X+=Math.ceil((w.w+2)*2.6)+2;H=Math.max(H,w.h+2);return c});winC=cv(X,H*2.6)}
  if(k!==skyKey){skyKey=k;paintSky(L,rain,sea);const g=winC.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,winC.width,winC.height);for(const c of cells){g.setTransform(2.6,0,0,2.6,c.X-(c.w.x-1)*2.6,-(c.w.y-1)*2.6);view(g,c.w,L,rain,sea)}}
  /* before a swell it is the horizon that leans */
  const h=S.m&&S.m.swell&&!SN.calm?S.m.swell.horizon||0:0;if(h){x.save();x.translate(200,200);x.rotate(-h*.022);x.scale(1.05,1.05);x.translate(-200,-200)}
  if(h)x.drawImage(skyC,A0.x,A0.y,A0.w,A0.h);else{const o=wide(x,k)?4:0;for(let i=o;i<VIS.length-o;i+=4){const X=VIS[i],Y=VIS[i+1],W=VIS[i+2],H=VIS[i+3];x.drawImage(skyC,(X-A0.x)*SQ,(Y-A0.y)*SQ,W*SQ,H*SQ,X,Y,W,H)}}
  const cl=s1('cloud',70,34,34,18,g=>cloud(g,0,0,1.2,'#FFFFFF','#EEF3F8'),1.5);x.globalAlpha=(.85-.6*L.lamp)*(1-rain*.5);for(let i=0;i<4;i++)SN.put(x,cl,((clock*(1.3+i*.3)+i*151+40)%560)-80,-84+i*34,{sx:.6+i%3*.24,sy:.55+i%3*.2});
  const gl=glint(),ga=(.75-.35*L.lamp)*(1-rain*.4);x.globalAlpha=ga;for(let j=0;j<5;j++)SN.put(x,gl,-56+j*108+sin(clock*.35+j)*7,HZ+3,{sx:.75,sy:.5,a:.6+.4*sin(clock*.8+j*1.7)});for(let i=0;i<2;i++)for(let j=0;j<3;j++)SN.put(x,gl,(i?366:-54)+sin(clock*.3+j*2+i)*6,150+j*56,{sx:.55,sy:.8+j*.3,a:.6+.4*sin(clock*.7+j*2+i)});x.globalAlpha=1;
  if(h)x.restore();
  for(const c of cells)x.drawImage(winC,c.X,0,(c.w.w+2)*2.6,(c.w.h+2)*2.6,c.w.x-1,c.w.y-1,c.w.w+2,c.w.h+2);
  /* fish */
  for(let i=0;i<(SN.render.low?3:6);i++){const f=SWIM[i],q=((clock*Math.abs(f[2])+f[4]*1.4)%680)-140;fishAt(x,f[0],f[2]>0?q:400-q,f[1]+sin(clock*.6+i)*3,f[3],f[2],clock)}
  /* when Gloria is in her cabin it is hers alone: it stops at her porthole and stares, whichever way she turns */
  const night=Math.max(0,L.lamp*2-1),wh=night>.3&&S.phase!=='over'?(clock%WHALE)/22:9,g=S.id==='still'?null:S.npc.find(p=>p.who==='gloria'&&p.room==='star'&&!p.hidden),dt=SN.clamp(clock-was,0,.1);was=clock;stare+=SN.clamp((g&&wh>1.2?1:0)-stare,-dt*1.2,dt*.8);
  if(stare>.01)fishAt(x,'fish4',LOOK[2][0]+26*(1-stare),LOOK[2][1]+1+sin(clock*.8)*.5,.98,g&&g.x<LOOK[2][0]?-1:1,clock*.3);
  const T=17,n=Math.floor(clock/T)%LOOK.length,u=clock%T/T,s=stare>.01&&n===2||wh<1.2?0:u<.18?SN.ease.out(u/.18):u>.8?1-SN.ease.io((u-.8)/.2):1,p=LOOK[n];if(s>0)fishAt(x,'fish4',p[0]+(n%2?-3:3)+(n%2?-32:32)*(1-s)*(u>.5?-1:1),p[1]+1+(1-s)*4,.98,n%2?1:-1,clock*.6);
  /* at night somebody very large swims by and has a look, first at the children, then at the star */
  if(wh<1){const e=whale(),X=-150+wh*640,Y=358.5+sin(clock*.5)*2;for(const w of DEEP)SN.putIn(x,e,X,Y,w.x-1,w.y-1,w.x+w.w+1,w.y+w.h+1);
    const b=Math.sin(clock*1.1)>.985?.1:1;for(const w of DEEP)if(Math.abs(X-w.x-w.w/2)<w.w){x.save();x.beginPath();x.rect(w.x-1,w.y-1,w.w+2,w.h+2);x.clip();LID.sy=b;SN.put(x,whaleEye(),X+SN.clamp((w.x+w.w/2-X)*.06,-1,1),Y,LID);x.restore()}}
  /* bubbles from under the keel and past the glass */
  const b=bub();for(let i=0;i<9;i++){const v=(clock*(.05+i%3*.014)+i*.37)%1,X=[24,366,118,305,90,304,30,372,16][i]+sin(clock*1.6+i*2)*3,z=.5+i%3*.3;SN.put(x,b,X,WL+290-v*286,{sx:z,sy:z,a:Math.min(1,(1-v)*6,v*8)})}
  /* the surface, seen from the side, a little up and a little down */
  const w=crest(),y=WL+sin(clock*.9)*1.3;for(let i=0;i<6;i++){let X=-150+i*100+(clock*7)%100;if(X<20||X>280)SN.put(x,w,X,y-1.6,{sy:.8,a:.55});X=-90+i*100-(clock*5)%100;if(X<20||X>280)SN.put(x,w,X,y+1)}}

/* ================= small living things (at most 12) ================= */
const FLAG=[['#E58A74','#FFF6E6',0],['#5E7FB0','#FFF6E6',1],['#F0CE74','#5E7FB0',2],['#FFF6E6','#E58A74',1],['#7FB0A8','#FFF6E6',3],['#5E7FB0','#F0CE74',0],['#FFF6E6','#5E7FB0',2],['#E58A74','#F0CE74',3]];
const flag=i=>s1('flag'+i%8,13,14,6.5,1,g=>{const[a,b,k]=FLAG[i%8],d='M-5 0h10l-.6 10.6h-8.8z';path(g,d,lin(g,0,0,0,11,[0,lt(a,.2)],[1,dk(a,.1)]));inside(g,d,()=>{g.fillStyle=b;if(k===0)g.fillRect(-1.6,0,3.2,12);else if(k===1)g.fillRect(-6,3.6,12,3.6);else if(k===2)dot(g,0,5.2,2.5,b);else{path(g,'M-5 0L5 10.6V0z',b)}g.fillStyle='rgba(58,18,56,.16)';g.fillRect(-6,0,12,1.4)});path(g,d,null,dk(a,.35),.45)});
const lampS=()=>s1('pend',22,30,11,1,g=>{K.lamp(g,-8.4,0,16.8,22,{kind:'pendant',col:'#7F9CC4',col2:BRASS})});
const panS=i=>s1('pan'+i,14,24,7,1,g=>{const r=[4.2,3.4,2.8][i];path(g,`M0 0v${r*1.5}`,null,'#8E5A3C',1);const cy=r*2.4;el(g,0,cy,r,r,rad(g,-r*.35,cy-r*.4,r*1.7,[0,'#F6C9A0'],[.4,'#CE8458'],[1,'#8E4A2C']),'#7A3E28',.6);el(g,0,cy,r*.7,r*.7,null,'rgba(110,50,30,.4)',.5);path(g,`M${-r*.6} ${cy-r*.2}q${r*.2} ${-r*.5} ${r*.7} ${-r*.5}`,null,'rgba(255,246,225,.8)',.8)});
const toy=(x,X,Y,k)=>SN.put(x,s1('bear',12,14,6,13,g=>{const q=(a,b,r,s=r)=>el(g,a,b,r,s,rad(g,a-r*.35,b-r*.4,r*1.6,[0,'#E9C294'],[.6,'#C99667'],[1,'#9A6847']),'#7E5138',.6);q(-2.7,-9.4,1.4);q(2.7,-9.4,1.4);q(0,-3,3.2);q(0,-7.4,3.6,3.3);el(g,0,-6.4,1.6,1.2,'#F6E3C6');for(const s of[-1.4,1.4])dot(g,s,-8,.5,'#4A2A38');dot(g,0,-6.8,.5,'#4A2A38')}),X,Y,{sx:k,sy:k});
function live(x,S,clock){const low=SN.render.low,t=S.tilt||0,rk=(a,s)=>sin(clock*s)*a+t*.3;
  /* 1 flags, 2 the sea against the hull, 3 lamps, 4 pans, 5 the hammock, 6 the screw */
  {const[a,b,s]=RIG.flags;for(let i=0;i<9;i++){const p=(i+.6)/9.4,X=SN.lerp(a[0],b[0],p),Y=SN.lerp(a[1],b[1],p)+4*s*p*(1-p);SN.put(x,flag(i),X,Y,{rot:.16*sin(clock*2.1+i*.9)+(S.rain||0)*.2,sx:1-.12*Math.abs(sin(clock*1.7+i))})}}
  {const w=crest(),y=WL+sin(clock*.9)*1.3;x.save();x.beginPath();x.rect(-40,WL-10,56,24);x.rect(377,WL-10,63,24);x.clip();SN.put(x,w,-86+(clock*6)%50,y+.4);SN.put(x,w,350-(clock*6)%50,y+.4);SN.put(x,w,400-(clock*6)%50,y+.4);x.restore()}
  SN.put(x,lampS(),146,203,{rot:rk(.05,.9)});SN.put(x,lampS(),318,203,{rot:rk(.05,.9)});
  for(let i=0;i<3;i++)SN.put(x,panS(i),349+i*7.4,206.4,{rot:rk(.09,1.1+i*.13)});
  if(!low){toy(x,115+rk(4,.9),349+Math.abs(sin(clock*.9))*.3,.72);toy(x,125+rk(4,.9),348.4,.6)}
  const go=atSea(S)?9:.7;SN.put(x,s1('screw',12,42,6,21,g=>{for(const s of[-1,1])shape(g,`M0 0Q${s*5} ${s*8} 0 ${s*18}Q${-s*5} ${s*8} 0 0z`,-5,s<0?-18:0,10,18,{col:BRASS,lw:.7});el(g,0,0,2.6,3.4,BRASS,'#8A5A2A',.6)}),33,532,{sy:.25+.75*Math.abs(cos(clock*go)),sx:1});
  if(S.rain>.02)wetDeck(x,S);
  waterlight(x,S,clock)}
/* sun through a round window makes a round spot; under water it makes a net that never keeps still. Behind people */
const spot=g1=>s1('sun'+g1,60,30,30,15,g=>{const c=g1?'255,196,104':'255,236,184';for(const[e,a]of[[1.1,.12],[1.03,.2],[.97,.42]])el(g,0,0,15.4*e,6.6*e,`rgba(${c},${a})`);g.save();g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.6)';g.fillRect(-.8,-8,1.6,16);g.fillRect(-17,-.5,34,1);g.restore()},2.4);
const ray=()=>s1('ray',60,100,30,4,g=>{for(const e of[1,.75])path(g,`M${-9*e} 0h${18*e}L${17*e} 84h${-34*e}z`,lin(g,0,0,0,84,[0,'rgba(255,246,222,.05)'],[.2,'rgba(255,246,222,.24)'],[1,'rgba(255,246,222,.05)']))},1);
const AIR=['saloon','galley'].flatMap(wins),SEEN={kids:wins('kids'),star:wins('star'),hold:wins('hold')};
const NET={a:1,sx:1,sy:1};
function waterlight(x,S,clock){const L=SN.light.at(S.tod),dk1=1-(S.dark||0),day=(1-L.lamp*.72)*(1-(S.dark||0)*.5),sun=L.sun*(1-(S.rain||0))*dk1;x.globalCompositeOperation='screen';
  if(sun>.03)for(const w of AIR){const r=room(w.room),cx=w.x+w.w/2,cy=w.y+w.h/2,Y=r.line+27,X=cx+L.slant*(Y-cy)*.62;if(X>r.x+r.w-12)continue;x.globalAlpha=Math.min(1,sun*1.05);SN.put(x,spot(L.t>.5?1:0),X,Y,{sx:1+L.slant*.3});if(!SN.render.low){x.globalAlpha=sun*.24;SN.put(x,ray(),cx,cy,{rot:-Math.atan(L.slant*.62)})}}
  /* 'lighter' costs half of 'screen', and these lights are faint */
  x.globalAlpha=1;x.globalCompositeOperation='lighter';const n=net(),b=beam();for(const r of dim){if(SN.render.low&&r.id!=='hold')continue;x.save();x.beginPath();x.rect(r.x,r.y,r.w,r.h);x.clip();const cx=r.x+r.w/2,k=r.id==='hold'?1.3:1;
    /* the net lies on the floor only: over whole rooms it cost as much as all the people */
    NET.a=.15*k*day;NET.sx=1.02+.1*sin(clock*.5+r.x);NET.sy=.9+.1*sin(clock*.37);x.save();x.beginPath();x.rect(r.x,r.line,r.w,r.y+r.h-r.line);x.clip();SN.put(x,n,cx+sin(clock*.31+r.x)*9,(r.line+r.y+r.h)/2+cos(clock*.23+r.x)*6,NET);x.restore();
    for(const w of SEEN[r.id])SN.put(x,b,w.x+w.w/2,w.y+w.h*.5,{a:(.24+.05*sin(clock*.7+w.x))*(.3+.7*day),rot:.05*sin(clock*.4)});x.restore()}
  x.globalAlpha=1;x.globalCompositeOperation='source-over'}
const wetDeck=(x,S)=>{const s=s1('wet',400,70,0,0,g=>{inside(g,'M14 2H385L399 69H1z',()=>{const R=R0('wet');for(let i=0;i<40;i++){const X=R()*400,Y=6+R()*60,w=8+R()*26;el(g,X,Y,w,w*.09,'rgba(220,236,250,.4)')}g.fillStyle='rgba(60,70,120,.16)';g.fillRect(0,0,400,70)})},1.4);SN.put(x,s,0,124,{a:Math.min(1,S.rain*1.2)})};

/* ================= light of its own ================= */
const net=()=>s1('net',320,170,160,85,g=>{const s=17,pt=(i,j)=>{const q=SN.rng(i*71+j*977+5);return[-160+i*s+(q()-.5)*s*1.1,-85+j*s*.66+(q()-.5)*s*.6]},R=R0('net');for(let j=0;j<17;j++)for(let i=-1;i<21;i++){const a=pt(i,j);for(const b of[pt(i+1,j),(i+j)&1?pt(i,j+1):null])if(b){const mx=(a[0]+b[0])/2+(R()-.5)*6,my=(a[1]+b[1])/2+(R()-.5)*4;for(const[l,p]of[[4,.12],[1.9,.25],[.8,.6]])path(g,`M${a[0]} ${a[1]}Q${mx} ${my} ${b[0]} ${b[1]}`,null,`rgba(196,246,255,${p})`,l)}}},1.1);
const beam=()=>s1('beam',90,110,45,8,g=>{for(const e of[1,.8,.6])path(g,`M${-9*e} 0h${18*e}L${34*e} 96Q0 ${96+10*e} ${-34*e} 96z`,lin(g,0,0,0,102,[0,'rgba(150,226,245,.26)'],[.6,'rgba(130,214,240,.1)'],[1,'rgba(130,214,240,0)']))},1);
const dim=['kids','star','hold'].map(room);
function glow(x,S,L,clock){if(S.phase==='over'&&L.lamp>.9){const m=.5;x.globalAlpha=m}const day=1-L.lamp*.72,dark=1-(S.dark||0)*.5;
  /* lamps under water burn by day too */
  for(let i=2;i<6;i++){const o=P.lamps[i],q=(1-L.lamp)*dark*(S.rooms[o.room]&&S.rooms[o.room].lamp===0?0:1);if(q>.05){x.globalAlpha=q*.34;SN.put(x,K.glow(40,'#FFA85A'),o.x,o.y);x.globalAlpha=q*.6;SN.put(x,K.glow(13,'#FFF0C8'),o.x,o.y)}}
  /* bulbs along the rigging: one of them has its own rhythm */
  const v=L.lamp*(S.phase==='over'?.25:1)*(1-(S.dark||0));if(v>.05){const g=K.glow(15,'#FFB45E'),c=K.glow(4,'#FFF3CF');for(const k of['bulbR','bulbL']){const[p,q,s]=RIG[k];for(let i=1;i<9;i++){const t=i/9,X=SN.lerp(p[0],q[0],t),Y=SN.lerp(p[1],q[1],t)+4*s*t*(1-t)+3.6,f=k==='bulbR'&&i===6?.45+.55*(sin(clock*13)*sin(clock*3.1)>-.3?1:0):1;x.globalAlpha=v*f*.8;SN.put(x,g,X,Y);x.globalAlpha=v*f;SN.put(x,c,X,Y)}}
    /* the town goes to bed late; the lighthouse is always turning: somebody is expected */
    if(!atSea(S)){x.globalAlpha=v*.9;x.fillStyle='#FFC870';for(let i=0;i<TOWN.length;i+=2)x.fillRect(TOWN[i],TOWN[i+1],1.5,2.1);const o=K.glow(26,'#FFB45E');x.globalAlpha=v*.9;x.globalAlpha=v*.7;SN.put(x,K.glow(20,'#FFE3A0'),158,HZ-31.4,{sx:.35+.9*Math.pow(Math.abs(sin(clock*.6)),6),sy:.5+.4*Math.pow(Math.abs(sin(clock*.6)),6)})}}
  /* the lantern on the boom stays lit when everybody is asleep */
  const q=(S.phase==='over'?1:L.lamp)*(1-(S.dark||0));if(q>.05){x.globalAlpha=q*(.85+.05*sin(clock*6.3));SN.put(x,K.glow(30,'#FFB45E'),216,79);SN.put(x,K.glow(8,'#FFF0C8'),216,79)}
  x.globalAlpha=1}

/* never lit: rain, over the open deck and the sea only */
const drops=()=>s1('rain',120,120,0,0,g=>{const R=R0('rain');for(let i=0;i<44;i++){const X=R()*116+4,Y=R()*104,l=5+R()*7;path(g,`M${X} ${Y}l${-l*.22} ${l}`,null,`rgba(222,236,250,${.35+R()*.4})`,.55+R()*.35)}},1.5);
function over(x,S,clock){const r=S.rain||0;if(r<.3)return;const d=drops(),a=Math.min(1,(r-.28)*1.6)*.8,o=(clock*300)%120,p=(clock*66)%120;x.save();x.beginPath();x.rect(-40,-125,480,317);x.rect(-40,190,42,146);x.rect(398,190,42,146);x.clip();for(let i=-1;i<5;i++)for(let j=-2;j<4;j++)SN.put(x,d,-40+i*120+120-p,-125+j*120+o,{a});x.restore()}

/* the day of the mutiny: every ball is a cannonball, and the Captain is tied up, loosely, with a bow */
const POPB={sx:1,sy:1},shot=()=>s1('shot',30,30,15,26,g=>{contact(g,0,.4,10,2.6,.45);el(g,0,-10.6,11.6,11.6,'#FFF3D6');el(g,0,-10.6,10.2,10.2,rad(g,-3.6,-14.6,15,[0,'#9AA6BE'],[.3,'#5E6880'],[.75,'#353C52'],[1,'#22273A']),'#1C1830',1);
  path(g,'M-8.6 -7.6Q0 -3 8.8 -8',null,'rgba(200,214,240,.28)',.9);el(g,-3.8,-14.8,2.6,1.7,'rgba(255,255,255,.75)');for(const[a,b]of[[4,-6],[-2,-4.6],[5.6,-13]])dot(g,a,b,.8,'rgba(16,18,34,.6)');
  /* and a skull that means it kindly */el(g,1.4,-10.4,3.4,3,'#F4EEE0');rr(g,-.4,-8.6,3.6,2.6,.7,'#F4EEE0');dot(g,.1,-10.4,.9,'#2A2F44');dot(g,2.7,-10.4,.9,'#2A2F44')});
function item(x,S,t,clock){if(t.k!=='ball'||!(S.spec&&S.spec.x&&S.spec.x.mutiny))return false;const u=SN.clamp((S.t-t.born)/.42,0,1),b=u<1?SN.ease.back(u):1;POPB.sx=.35+.65*b;POPB.sy=.2+.8*b;SN.put(x,shot(),t.x,t.y,POPB);return true}
const ropeS=()=>s1('tie',52,30,26,15,g=>{const line=(d,w)=>{path(g,d,null,'#5E3A34',w+1.3);path(g,d,null,'#E9CB94',w);g.setLineDash([1.1,1.5]);path(g,d,null,'rgba(140,92,56,.75)',w*.8);g.setLineDash([])};
  for(let i=0;i<3;i++)line(`M-15.5 ${-4.6+i*4}Q0 ${1+i*4} 15.5 ${-4.6+i*4}`,2.3);line('M4 1Q-4 -7 -6 -1Q-5 3 4 1Q12 -7 14 -1Q13 4 4 1M4 1Q1 7 -1 11M4 1Q8 7 10 10',1.7);el(g,4,1,2.2,2,'#E9CB94','#5E3A34',.7)});
const TIE={sx:1,sy:1};
function tied(x,S,p,clock){const h=SN.cast.H(p.who);TIE.sx=.86*(p.dir||1);TIE.sy=.9+.03*sin(clock*2);SN.put(x,ropeS(),p.x,p.y-h*.27,TIE)}

/* ================= stations of its own ================= */
/* a berth: mattress, pillow, quilt; whoever sleeps there looks out over the edge of the board */
const BER={bedR:['#C7A2DC','dot','#FFF1F6'],bedM:['#6A9ED0','check','#F6FAFF']},I2='#5E3A48';
const berth=(id,k)=>s1('berth/'+id+k,72,46,36,38,g=>{const[c,pat,pil]=BER[id];
  if(k==='b'||k==='d'){rr(g,-24,-10.6,48,6,2,lin(g,0,-11,0,-4,[0,'#FFFDF8'],[1,'#D9CDE2']),I2,.7);
    if(k==='b'){shape(g,'M-23 -11Q-24.6 -20 -20 -20.4H-5Q-1 -20 -2.6 -11Q-12 -9 -23 -11z',-24,-21,23,12,{col:pil,line:I2,lw:.9,dark:.14});soft(g,'M-17 -14q5 2.4 10 0','#7d6da8',1.6,.35)}
    else{at(g,-15,-15,-.5,1,q=>shape(q,rd(-9,-5,18,10,4),-9,-5,18,10,{col:pil,line:I2,lw:1,dark:.14}));
      /* a quilt that has been a tent, a volcano and a sail */
      const d='M-10 -7Q-12 -17 -3 -17Q0 -25 9 -21Q18 -25 21 -16Q28 -13 25 -6Q28 3 20 4Q12 8 6 2Q-4 6 -8 0Q-14 -2 -10 -7z',p=shape(g,d,-13,-25,41,32,{col:c,line:K.INK,lw:1.3});inside(g,p,()=>{if(pat==='check')for(let i=0;i<9;i++){g.fillStyle='rgba(255,250,240,.28)';g.fillRect(-14+i*8,-26,4,40);g.fillRect(-14,-26+i*8,44,4)}else for(let i=0;i<40;i++)dot(g,-13+(i%8)*5.4+(i>>3)%2*2.7,-24+(i>>3)*6,1.05,'rgba(255,250,240,.85)');folds(g,[[-2,-16,-6,2,3],[9,-20,7,2,3.2],[19,-17,21,2,3]],c,.75)});
      SN.items.brush.use(g,id==='bedM'?'dino':'bear',-17,1,id==='bedM'?.62:.56,-.25)}}
  else{const d='M-11 -13Q-10 -18.6 2 -18.4T25 -14V-4H-10z',p=shape(g,d,-11,-19,36,15,{col:c,line:I2,lw:.9,dark:.24});inside(g,p,()=>{if(pat==='check')for(let i=0;i<7;i++){g.fillStyle='rgba(255,250,240,.24)';g.fillRect(-12+i*6.4,-20,3.2,18);g.fillRect(-12,-20+i*6.4,40,3.2)}else for(let i=0;i<32;i++)dot(g,-10+(i%8)*4.8+(i>>3)%2*2.4,-17+(i>>3)*4,.9,'rgba(255,250,240,.85)');folds(g,[[0,-18,-2,-4,2.4],[11,-18,10,-4,2.4],[20,-16,21,-4,2.2]],c,.5)});path(g,'M-11 -13.4Q-12.6 -8 -10.6 -4',null,I2,4.4);path(g,'M-11 -13.4Q-12.6 -8 -10.6 -4',null,pil,3)}});
const board=()=>s1('berth/lip',66,16,33,12,g=>{wood(g,-28,-7.4,56,8.4,2,'#D9A874',{line:I2,lw:.9});for(const s of[-1,1])star(g,s*22,-3.2,2,'#F6E3B4');stitch(g,'M-16 -3.2h32','rgba(90,40,40,.35)',.6)});
const curt=()=>s1('berth/cur',18,34,4,2,g=>{shape(g,'M-1 0h9Q8 10 4 17Q6 22 4 27H-1z',-1,0,9,27,{col:'#E08A74',lw:.6});for(const q of[1.4,4])soft(g,`M${q} 1Q${q+.6} 10 ${q*.6} 26`,'#8E3A3A',1,.4);rr(g,-1.6,15.6,6.4,2,1,BRASS,'#8A5A2A',.35)});
const HEAD={k:.8,dir:1,anim:'inbed',ph:0,p:0,face:'sleep',look:null,hold:null,tool:null,shadow:false,clock:0};
function bed(x,S,st,clock){if(!BER[st.id])return false;const X=st.x+1,Y=st.y;
  if(st.dirty){SN.put(x,board(),X,Y);SN.put(x,berth(st.id,'d'),X,Y-3.6);SN.put(x,curt(),X+31,Y-28,{sx:-1});return}
  SN.put(x,berth(st.id,'b'),X,Y-3);const p=st.who&&S.npc&&S.npc.find(p=>(p.id===st.who||p.who===st.who)&&(p.bed===st.id||p.asleep));
  if(p&&SN.stations.sleepers){HEAD.clock=clock;HEAD.face=p.asleep?'sleep':p.face||'tired';SN.cast.draw(x,p.who,X-12,Y-9.6,HEAD)}
  SN.put(x,berth(st.id,'q'),X,Y-3,{sy:p?1+.014*sin(clock*1.5):1});SN.put(x,board(),X,Y);SN.put(x,curt(),X-29,Y-28);SN.put(x,curt(),X+31,Y-28,{sx:-1})}

/* the ship's bookcase: a brass rail along every row, because books here travel */
const caseS=()=>s1('case',50,68,25,63,g=>{const L1='#7A4A3C';K.shelf(g,-20,-58,40,58,{rows:3,shadow:true,col:'#B98056',line:L1,lw:1,rnd:R0('cs')});for(let i=0;i<3;i++){const y=-58+2.4+(i+1)*18.53-6;K.metal(g,-18,y,36,1.4,{col:BRASS,dir:'v',r:.6,lw:.4});for(const q of[-12,0,12])K.metal(g,q-.6,y,1.2,5,{col:BRASS,r:.3,line:0})}
  /* a bottle with a ship in it; the ship is Gloria the First, and there is water inside */
  shape(g,rd(-20.8,-60,41.6,4,1.2),-20.8,-60,41.6,4,{col:'#CB9264',line:L1,lw:.9})});
const each=id=>x=>({saloon,galley,kids,star:starRoom,hold})[id](x);
const parts=[hull,each('saloon'),each('galley'),each('kids'),each('star'),each('hold'),lips,deck,shaft,shipLamps];
/* lamps that do not swing: a night light by the berths, two caged ones in the hold, small ones by the steps */
function shipLamps(x){K.lamp(x,96.6,343,9.4,15,{kind:'lantern',shadow:false,col2:BRASS});for(const X of[140,271]){const y=479;K.metal(x,X-3.4,y-1,6.8,2.6,{col:'#7E8A98',r:.8,lw:.4});rr(x,X-3,y+1.4,6,8,[1,1,3,3],rad(x,X,y+5,6,[0,'#FFFDF0'],[1,'#F2C98A']),'#8A6A4A',.5);for(const q of[-1.4,1.4])path(x,`M${X+q} ${y+1.4}v7.6`,null,'#6E7A88',.6);path(x,`M${X-3} ${y+4.6}h6`,null,'#6E7A88',.6)}
  for(const y of[203,336])K.lamp(x,195.6,y,8.8,12,{kind:'lantern',shadow:false,col2:BRASS})}

SN.places.yacht.art={parts,props,sky,live,glow,over,item,tied,station:{bed,shelf(x,S,st){SN.put(x,caseS(),st.x,st.y)}},
  base(x,opt){for(const f of parts){x.save();f(x,opt);x.restore()}},
  drop(){if(skyC){skyC.width=winC.width=0;skyC=winC=null}if(big)for(const c of big)c.width=0;big=null;bigKey='';stare=0},
  bytes(){return(skyC?(skyC.width*skyC.height+winC.width*winC.height)*4:0)+(big?big.reduce((a,c)=>a+c.width*c.height*4,0):0)}};
/* Jokes in the scenery. The board on the hull: "home port: the Port". The Captain has two lifebuoys more than
   regulations ask, swimming sleeves on the wheel, a sail nobody has unrolled. The piano is nailed down and the
   hammer lies on it. Gloria II, which sank beautifully, lies under the keel in
   her garlands, Gloria I beside her on her nose. Round the world on the children's map: three times round the pier.
   The galley's menu is three waves and a line. Nine suitcases. The anchor holds coats, so a flat iron does its work. "Macaroni" in a barrel.
   One fish comes to a porthole and judges; when Gloria is in it does not leave. At night a whale's eye goes past. */
})(globalThis.SN=globalThis.SN||{});
