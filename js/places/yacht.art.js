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
const CREAM='#F6ECD9',NAVY='#2E4A78',TEAK='#C98F56',CORAL='#E57A64',BRASS='#D9A441',WHITE='#F7F1E6',RED='#B9564E';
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
  /* rudder and screw */
  for(const[d,X,Y,w,h]of[['M22 486h13q6 40 13 88h-26z',20,486,28,90]])shape(x,d,X,Y,w,h,{col:'#8E4E58',side:true,lw:.8});
  for(const y of[498,528,558])K.metal(x,30+(y-498)*.16,y,16,3,{col:BRASS,dir:'v',r:1,lw:.4});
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
  steps(x,196,282);steps(x,326,412,{n:9});
  /* landings: a hatch in each floor with a brass edge */
  for(const y of[320,452]){x.fillStyle='rgba(58,18,56,.45)';x.fillRect(186,y,28,14);K.metal(x,185,y-1.6,30,2,{col:BRASS,dir:'v',r:.8,lw:.4});if(y<400)steps2(x,y);}
  /* the ladder into the hold */
  x.fillStyle=lin(x,0,452,0,536,[0,'#2E3E62'],[.4,'#4A6488'],[1,'rgba(74,100,136,0)']);x.fillRect(187,453,26,40);ladder(x,447,539);
  /* newel lamps and rails at the foot of the steps */
  for(const[y,c]of[[286,BRASS],[416,BRASS]])for(const s of[-1,1]){const a=200+s*14.6;contact(x,a,y+3,3,1.3,.4);wood(x,a-1.5,y-27,3,30,.8,'#9A6644',{side:true});el(x,a,y-28.6,2,2,rad(x,a-.6,y-29.4,2.8,[0,'#FFF3C8'],[.5,c],[1,'#9A6A2C']),'#8A5A2A',.5)}}
function steps2(x,y){for(let i=0;i<2;i++){x.fillStyle=lin(x,0,y+i*6,0,y+6+i*6,[0,lt(TEAK,.1)],[.5,dk(TEAK,.12)],[1,dk(TEAK,.4)]);x.fillRect(188,y+i*6+.6,24,5.4)}x.fillStyle=lin(x,0,y,0,y+13,[0,'rgba(58,18,56,.1)'],[1,'rgba(58,18,56,.5)']);x.fillRect(186,y,28,14)}
function ladder(x,a,b){soft(x,`M191 ${a+4}V${b}M209 ${a+4}V${b}`,'#24183e',3,.3);for(let y=a+7;y<b-3;y+=7.6){soft(x,`M191 ${y+2}H209`,'#24183e',1.6,.35);wood(x,190.4,y-1.3,19.2,3,1.1,'#D9B27E',{lw:.5})}
  for(const X of[188.6,208.2])wood(x,X,a,3.4,b-a,1.2,'#C2905E',{side:true,lw:.6})}

/* ================= rooms ================= */
const planks=(x,r,c,o={})=>{const h=r.line-r.y;K.boards(x,r.x,r.y,r.w,h,{flat:'v',n:Math.round(r.w/7.6),col:c,rnd:R0(r.id+'w')});
  /* boards of a painted wall: far quieter than a floor */
  x.fillStyle=al(c,.42);x.fillRect(r.x,r.y,r.w,h);if(o.top){x.fillStyle=o.top;x.fillRect(r.x,r.y,r.w,7);x.fillStyle='rgba(255,250,235,.6)';x.fillRect(r.x,r.y+7,r.w,.6)}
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
  /* the captain's diploma, and a photograph of the second Gloria going down with all her lights on */
  K.frame(x,144,207,17,12.4,{col:'#A8744E',rnd:R0('g2'),pic:(x,X,Y,w,h)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,'#5E6AA0'],[.55,'#E9A98C'],[.56,'#3F7F9A'],[1,'#2A5A7E']);x.fillRect(X,Y,w,h);at(x,X+w*.5,Y+h*.56,-.5,1,g=>{path(g,'M-4.6 -1h8.6l2 -1.4 -1.4 3.6h-7.6z','#FFFDF4','#6E4A58',.35);path(g,'M-.4 -1v-4.4',null,'#6E4A58',.5);for(let i=0;i<5;i++)dot(g,-3.4+i*1.6,-2-(i%2)*.8,.42,'#FFE08A')});x.fillStyle='rgba(42,90,126,.75)';x.fillRect(X,Y+h*.62,w,h*.4);path(x,`M${X} ${Y+h*.62}q${w*.25} -1 ${w*.5} 0t${w*.5} 0`,null,'rgba(255,255,255,.8)',.4)}});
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
  fl(x,r,'tiles',{col:'#EFE4D0',col2:'#B7CBD4',size:15.6,gloss:.35});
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
function kids(x){const r=room('kids');planks(x,r,'#D3EAEC',{top:'#F0B9A2'});skirt(x,r,'#EADFCB');fl(x,r,'boards',{col:'#D2A476'});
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
  for(const[a,b,o]of[[6.4,4,0],[8,5,.3],[9.6,6,.6]]){x.setLineDash([1.2,1]);path(x,`M${w*.46+1.5-a} ${9.4}a${a} ${b} 0 1 0 ${a*2} 0`,null,'#D9545E',.6);x.setLineDash([])}
  path(x,`M${w*.2} 12.6l1.6 1.6m0 -1.6l-1.6 1.6`,null,'#D9545E',.7);at(x,w*.85,h*.7,0,1,g=>{el(g,0,0,2.9,2.9,null,'#8A6A4A',.4);path(g,'M0 -3.6L.8 0L0 3.6L-.8 0z','#5E7AA6');path(g,'M-3.6 0L0 -.7L3.6 0L0 .7z','#C99A6C')});
  for(const[a,b]of[[1.4,1.4],[w-1.4,1.4]])dot(x,a,b,.8,'#D9545E');x.restore()}

/* ---------- the star's cabin ---------- */
const suitcase=(x,X,Y,w,h,c,o={})=>{path(x,`M${X+w*.38} ${Y+.6}q0 -2.8 ${w*.12} -2.8t${w*.12} 2.8`,null,dk(c,.45),1);shape(x,rd(X,Y,w,h,1.8),X,Y,w,h,{col:c,lw:o.lw||.7,tex:g=>{if(o.dots){g.fillStyle='rgba(255,246,230,.6)';for(let i=0;i<w*h/22;i++){g.beginPath();g.arc(X+2+(i*5.3)%w,Y+2+((i*5.3/w|0)*3.4)%h,.7,0,TAU);g.fill()}}}});
  for(const q of[.18,.76]){x.fillStyle=al(dk(c,.5),.65);x.fillRect(X+w*q,Y,1.8,h);x.fillStyle=BRASS;x.fillRect(X+w*q-.1,Y+h*.4,2,1.6)}if(o.tag!==0){x.save();x.translate(X+w*.5,Y+h*.52);x.rotate(o.tag||.1);rr(x,-2.6,-1.7,5.2,3.4,.4,'#FFF6E6',dk(c,.4),.35);x.restore()}};
function starRoom(x){const r=room('star');
  K.wall(x,r.x,r.y,r.w,r.line-r.y,{col:'#F2D2CC',col2:'#FBEDE2',motif:'damask',rail:16,rnd:R0('sw'),step:[14,12]});x.fillStyle='#D9A877';x.fillRect(r.x,r.y,r.w,5);x.fillStyle=lin(x,0,r.y,0,r.y+13,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);x.fillRect(r.x,r.y,r.w,13);
  fl(x,r,'carpet',{col:'#E8D3D2'});K.carpet(x,236,427,96,32,{kind:'oval',col:'#D3879A',col2:'#F9E6D2',rnd:R0('strug')});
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
  fl(x,r,'boards',{col:'#A98768',n:17,vp:120});
  /* a net with corks along the skirting, a barrel, a coil of rope */
  contact(x,306,538,15,3.6,.5);const b='M296 536Q292 524 296 513H316Q320 524 316 536Q306 538.6 296 536z';shape(x,b,293,512,26,26,{col:'#A9744E',side:true,lw:.8,tex:g=>{for(let i=1;i<6;i++)path(g,`M${294+i*4} 512v26`,null,'rgba(70,30,30,.35)',.6);K.fibres(g,293,512,26,26,R0('brl'),'v',.14)}});for(const y of[517,530])K.metal(x,293.6,y,24.8,2.4,{col:'#7E8A98',dir:'v',r:.6,lw:.4});el(x,306,513,10,2.4,lin(x,296,0,316,0,[0,'#D9A877'],[1,'#A8744E']),'#6E4634',.6);
  /* "Macaroni. Emergency." */
  rr(x,301,520.6,10,7.4,.5,'#F6EAD0','#8E6A4E',.4);path(x,'M302.6 524q1.2 -2.6 2.4 0t2.4 0t2.4 0',null,'#D99A3E',1);path(x,'M303 526.4h6',null,'rgba(90,50,60,.55)',.5);
  for(let i=0;i<4;i++){el(x,322,535-i*2.2,8.4-i*.5,2.9,null,dk('#D9B98A',.3),2.6);el(x,322,534.7-i*2.2,8.4-i*.5,2.9,null,'#D9B98A',1.7)}
  K.carpet(x,222,545,56,14,{kind:'oval',col:'#7FA9B8',col2:'#E6EFE6',rnd:R0('hmat')});beamOver(x,r)}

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
  word(en?'GLORIA III':'ГЛОРИЯ III',292,'700 6.6px Lobster,Georgia,serif','#FFDF9C');for(const s of[-1,1])star(x,292+s*30,197.4,2.1,'#FFDF9C');
  word(en?'home port: the Port':'порт приписки: Порт',108,'500 4.9px Rubik,Arial,sans-serif','#D9E4F4');
  mast(x)}
function bulwark(x){
  /* side pieces are seen from inside */
  for(const d of['M14 112L1 170V193L14 126z','M385 112L399 168V193L385 126z'])shape(x,d,d[1]==='1'?1:385,112,14,82,{col:'#E9DDCA',lw:.7,side:true});
  shape(x,'M14 113H385V126H14z',14,113,371,13,{col:'#F3E9D8',lw:.7,light:.4,dark:.2});for(let q=22;q<384;q+=15)path(x,`M${q} 116v9.4`,null,'rgba(90,60,90,.2)',.5);
  /* scuppers, and a blue line along the boards */
  x.fillStyle='#7F97BC';x.fillRect(14.4,121.4,370,1.5);for(let q=52;q<380;q+=44)rr(x,q,123.4,8,1.8,.8,'#6E6078');
  soft(x,'M14 127H385','#3a1238',3,.34);
  /* the teak rail people lean on, and wet faces rise over */
  shape(x,rd(11,110.4,377,3.6,1.6),11,110.4,377,3.6,{col:'#C08650',lw:.7,light:.5,tex:g=>K.fibres(g,11,110,377,4,R0('rl'),'h',.14)});
  for(const s of[-1,1])path(x,s<0?'M12 112L0 170':'M387 112L400 168',null,'#8E5A38',3.4),path(x,s<0?'M11.6 111.6L-.4 169':'M386.6 111.6L399.4 167',null,'#D9A877',1.6);
  /* lifebuoys: one is regulation, the other two are the Captain's own */
  for(const X of[80,150,330])buoy(x,X,119.4,5.6)}
function buoy(x,X,Y,r){x.save();x.translate(.8,1.6);el(x,X,Y,r,r,null,'rgba(58,18,56,.25)',r*.5);x.restore();el(x,X,Y,r,r,null,'#8E5A60',r*.56+1);el(x,X,Y,r,r,null,'#FBF4E8',r*.56);for(let i=0;i<4;i++){const a=i*1.5708+.5;x.beginPath();x.arc(X,Y,r,a,a+.62);x.strokeStyle='#DD7A66';x.lineWidth=r*.56;x.stroke()}el(x,X-.2,Y-.5,r*1.12,r*1.12,null,'rgba(255,255,255,.5)',.5)}
function mast(x){
  /* rope ladders to the masthead */
  for(const s of[-1,1]){const T=[200+s*2,-64];for(const q of[30,38,46])path(x,`M${T[0]} ${T[1]}L${200+s*q} 112`,null,'rgba(122,92,82,.75)',.7);for(let i=2;i<24;i++){const t=i/24,Y=SN.lerp(-64,112,t);path(x,`M${200+s*(2+28*t)} ${Y}q${s*8*t} 1.4 ${s*16*t} 0`,null,'rgba(122,92,82,.6)',.55)}}
  contact(x,200,128,9,2.6,.5);wood(x,196.4,-130,7.2,258,2,'#C48E58',{side:true,lw:.8});for(const y of[-30,56,104])K.metal(x,195.6,y,8.8,3.4,{col:BRASS,r:.8,lw:.45});
  /* the boom with the sail rolled up on it. It has been rolled up since the ship was bought */
  wood(x,203,59,141,4.6,2,'#B98250',{lw:.7});shape(x,'M206 58Q208 48.6 220 49.4Q240 48 262 50Q300 49 330 52Q341 53 342 58.6z',206,48,136,11,{col:'#F3E8D2',lw:.7,dark:.2});inside(x,'M206 58Q208 48.6 220 49.4Q240 48 262 50Q300 49 330 52Q341 53 342 58.6z',()=>{soft(x,'M208 55Q260 52 340 56.6','#8E7AA0',2,.4);soft(x,'M212 52.4Q260 50 336 54','#ffffff',1.4,.6)});
  for(const X of[222,254,286,316]){path(x,`M${X-1} 49.6q-2 6 .6 12.6`,null,'#8E6A4E',1.6);path(x,`M${X-1.2} 49.6q-2 6 .6 12.6`,null,'#E3C48E',.7)}
  path(x,'M343 59L372 111M340 58L203 -40',null,'rgba(122,92,82,.8)',.7);
  /* lines for flags and lamps */
  for(const k in RIG){const[a,b,s]=RIG[k],m=[(a[0]+b[0])/2,(a[1]+b[1])/2+2*s];path(x,`M${a[0]} ${a[1]}Q${m[0]} ${m[1]} ${b[0]} ${b[1]}`,null,'rgba(100,74,80,.8)',.6)}
  for(const k of['bulbR','bulbL']){const[a,b,s]=RIG[k];for(let i=1;i<9;i++){const[X,Y]=sagAt(a,b,s,i/9);K.metal(x,X-1,Y,2,2,{col:'#8C7A78',r:.4,lw:.3});el(x,X,Y+3.6,2,2.4,rad(x,X-.6,Y+2.8,3,[0,'#FFFFF4'],[.6,'#FFE9B0'],[1,'#E0AE62']),'#A8794A',.4)}}
  /* the awning over the table */
  const X=228,W=106,T=64;for(const q of[X+2,X+W-2])path(x,`M${q} ${T+4}L${q+(q<280?-7:7)} 111`,null,'#9A6E4E',1),0;
  K.cloth(x,X,T,W,15,{col:'#E08A74',col2:'#FFF6E6',pattern:'stripe',step:6.2,hem:'wave',flare:5,folds:6,lw:.7,line:'#9A4E48',rnd:R0('aw')});
  /* deck hose on its hook */
  el(x,200,119,5.4,4.6,null,'#4E8A74',2);el(x,200,119,3,2.6,null,'#6FAE92',1.4);
  /* ship's bell */
  path(x,'M344 62v5',null,'#7E5A2A',.9);shape(x,'M340 73q1.4 -1 1.4 -4q0 -2.6 2.6 -2.6t2.6 2.6q0 3 1.4 4z',340,66,8,7,{col:BRASS,side:true,lw:.6});dot(x,344,73.8,.9,'#8A5A2A')}

/* ================= what people can walk behind ================= */
const props=[
  {id:'gangway',x:-10,y:131,w:64,h:48,ax:32,ay:18,when:S=>!atSea(S),paint(x){soft(x,'M-26 26L24 26','#1a2a4a',4,.3);shape(x,'M-34 12L30 14L27 30L-34 28z',-34,12,64,18,{col:'#BE8C5C',lw:.8});for(let i=0;i<10;i++)path(x,`M${-32+i*6.4} 12.4L${-32.6+i*6.4} 28.6`,null,'rgba(74,40,50,.4)',.7);
    for(const y of[12,29])for(const q of[-28,-6,16]){wood(x,q-1,y-15,2,16,.6,'#8E5F48',{side:true})}for(const y of[-2,15])path(x,`M-34 ${y}q8 4 7 1M-27 ${y+.6}q11 5 22 0q11 5 22 0`,null,'#E3C48E',1.1)}},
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
  {id:'cases',x:345,y:458,w:42,h:42,ax:24,ay:38,paint(x){contact(x,-2,1,17,3.6,.5);suitcase(x,-18,-9.4,28,9.4,'#B9656E',{tag:-.08});suitcase(x,-15,-17.8,22,8.4,'#D9A86A',{dots:1});suitcase(x,-12.4,-24.8,15,7,'#5E7AA6',{tag:.16});at(x,9,-8,.12,1,g=>suitcase(g,-3.6,-5.6,8,14,'#7E9E86',{tag:0}))}},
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

/* what hangs in front of people */
function front(x){
  /* ends of the cut floors: a lit brass edge at the lip of every deck */
  for(const r of P.rooms)if(!r.out){const y=r.y+r.h;wood(x,r.x-3,y-1,r.w+6,4,1.2,'#B07A4C',{lw:.6});x.fillStyle='rgba(255,236,196,.55)';x.fillRect(r.x-2,y-.8,r.w+4,.7)}}
