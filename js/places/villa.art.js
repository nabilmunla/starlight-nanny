/* Villa Veil: its paintings, twice. Every room is painted cold (concrete, white, nobody home) into the base
   picture and warm (plaster, oak, wool) into a second picture that belongs to this file. live() lays warm walls and
   floors over the cold ones, room by room, as far as S.rooms[id].warm says: warmth spreads from one point (the fire,
   the stove, a lamp). Things do not fade: each changes whole, with a tiny jump, when the warmth reaches it.
   Both versions share their geometry: same windows, same furniture in the same places, other cloth.

   What was not in the base picture before: the staircase (it passes through four rooms) and all furniture with a
   cold and a warm look are sprites. There is no front picture: that memory pays for the other two.
   Lamps of a cold room are small and blue: lightKey() sets that in P.lamps before the light map is painted.
   Jokes hidden in the scenery are listed at the bottom. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape,stitch,box,inset}=K, mix=SN.mix,dk=SN.dk,lt=SN.lt,al=SN.alpha,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const P=SN.places.villa, room=id=>P.rooms.find(r=>r.id===id), wins=id=>P.windows.filter(w=>w.room===id);
const R0=s=>SN.rng('villa'+s);
const dot=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const E=(x,X,Y,a,b,c,o)=>shape(x,`M${X-a} ${Y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0z`,X-a,Y-b,2*a,2*b,{col:c,round:true,lw:.6,...o});
const B=(x,X,Y,w,h,r,c,o)=>shape(x,rd(X,Y,w,h,r),X,Y,w,h,{col:c,lw:.6,...o});
const wallShadow=(x,X,Y,w,h,a=.2)=>{x.save();x.translate(1.2,2);soft(x,rd(X,Y,w,h,1.5),'#3a1238',2.6,a);x.restore()};
/* cold: white, pale blue, graphite. warm: oak, mustard, rust, moss */
const WALL='#D3DBE5', FLOOR='#BAC5D1', WHITE='#E9EEF4', STEEL='#9AA6B6', GRAPH='#5B667A';
const OAK='#C48E5C', OAK2='#9C6640', MUST='#DCA244', RUST='#C0683F', MOSS='#7E9460', CREAM='#F5E6CF', SHELL='#E4E8EC';
const warmth=(S,id)=>{const r=S.rooms&&S.rooms[id];return r?SN.clamp(r.warm||0,0,1):0};
const whole=S=>{let n=0;for(const id of['loft','living','kitchen','bath','gallery'])n+=warmth(S,id);return n/5};

/* ================= materials of the cold house ================= */
const concrete=(x,r,o)=>{K.concrete(x,r.x,r.y,r.w,r.line-r.y,{col:WALL,step:48,rnd:R0(r.id+'c'),...o});
  const e=16;x.fillStyle=lin(x,r.x,0,r.x+r.w,0,[0,'rgba(58,40,86,.13)'],[e/r.w,'rgba(58,40,86,0)'],[1-e/r.w,'rgba(58,40,86,0)'],[1,'rgba(58,40,86,.13)']);x.fillRect(r.x,r.y,r.w,r.line-r.y);
  /* a slit of light under the ceiling, and no skirting board: a shadow gap instead */
  x.fillStyle=lin(x,0,r.y,0,r.y+13,[0,'rgba(246,251,255,.95)'],[.12,'rgba(236,245,255,.55)'],[1,'rgba(236,245,255,0)']);x.fillRect(r.x,r.y+1.4,r.w,13);
  x.fillStyle='rgba(58,40,86,.38)';x.fillRect(r.x,r.line-1.5,r.w,1.5)};
/* polished floor: four joints, no more, and everything mirrored in it a little */
function slab(x,r,o={}){const X=r.x,Y=r.line,w=r.w,h=r.y+r.h-Y,c=o.col||FLOOR,R=R0(r.id+'s'),vx=X+w/2,t=168/(168+h),n=o.n||Math.round(w/44),m=o.m||Math.max(1,Math.round(h/34));
  x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=lin(x,0,Y,0,Y+h,[0,dk(c,.17)],[.16,dk(c,.04)],[.55,c],[1,lt(c,.22)]);x.fillRect(X,Y,w,h);
  for(let i=0;i<7;i++){const a=X+R()*w,b=Y+R()*h,q=16+R()*26;x.save();x.translate(a,b);x.scale(1,.3);x.fillStyle=rad(x,0,0,q,[0,R()<.6?'rgba(255,255,255,.2)':'rgba(70,60,110,.08)'],[1,'rgba(255,255,255,0)']);x.fillRect(-q,-q,2*q,2*q);x.restore()}
  /* the windows, upside down */
  for(const q of wins(r.id)){const a=q.x+1,b=q.w-2;x.fillStyle=lin(x,0,Y,0,Y+h*.8,[0,'rgba(255,255,255,.34)'],[1,'rgba(255,255,255,0)']);x.beginPath();x.moveTo(a,Y);x.lineTo(a+b,Y);x.lineTo(a+b+(a+b-vx)*.12,Y+h*.8);x.lineTo(a+(a-vx)*.12,Y+h*.8);x.fill()}
  const J=d=>{path(x,d,null,al(dk(c,.6),.3),.55);x.save();x.translate(.5,.5);path(x,d,null,'rgba(255,255,255,.5)',.45);x.restore()};
  const ex=2;for(let i=-ex;i<=n+ex;i++){const a=X+i*w/n;J(`M${vx+(a-vx)*t} ${Y}L${a} ${Y+h}`)}for(let j=1;j<=m;j++){const f=j/(m+1);J(`M${X} ${Y+h*f*f*.5+h*f*.5}h${w}`)}
  grain(x,X,Y,w,h,.35);x.restore();sides(x,r)}
const sides=(x,r,a=.17)=>{const y=r.line,h=r.y+r.h-y;x.fillStyle=lin(x,r.x,0,r.x+13,0,[0,`rgba(58,18,56,${a})`],[1,'rgba(58,18,56,0)']);x.fillRect(r.x,y,13,h);x.fillStyle=lin(x,r.x+r.w-13,0,r.x+r.w,0,[0,'rgba(58,18,56,0)'],[1,`rgba(58,18,56,${a})`]);x.fillRect(r.x+r.w-13,y,13,h)};
const wallW=(x,r,o)=>K.wall(x,r.x,r.y,r.w,r.line-r.y,{rail:0,motif:'none',rnd:R0(r.id+'w'),...o});
const oak=(x,r,o)=>{K.boards(x,r.x,r.line,r.w,r.y+r.h-r.line,{col:OAK,rnd:R0(r.id+'f'),...o});sides(x,r,.24)};
/* a white thing with sharp edges */
const block=(x,X,Y,w,h,c=WHITE,o)=>{B(x,X,Y,w,h,.7,c,{light:.12,dark:.14,line:mix(dk(c,.3),GRAPH,.4),...o})};
/* fairy lights: [points], also used by glow() */
const BULBS=[];
function string(x,pts,n,cols){let d='M'+pts[0];const at=[];for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,e]=pts[i],m=[(a+c)/2,Math.max(b,e)+Math.abs(c-a)*.13];d+=`Q${m} ${c} ${e}`;for(let k=0;k<n;k++){const t=(k+.5)/n,u=1-t;at.push([u*u*a+2*u*t*m[0]+t*t*c,u*u*b+2*u*t*m[1]+t*t*e])}}
  if(x){path(x,d,null,'#8A6A52',.6);at.forEach(([a,b],i)=>{const c=cols?cols[i%cols.length]:'#FFE3A0';path(x,`M${a} ${b}v1.4`,null,'#6E5444',.8);el(x,a,b+2.8,1.3,1.7,rad(x,a-.3,b+2.3,2,[0,'#FFFBE4'],[1,c]),dk(c,.4),.35)})}return at}

/* ================= shell: white frame of the house ================= */
const slabEdge=(x,X,Y,w,h)=>{x.fillStyle=lin(x,0,Y,0,Y+h,[0,lt(SHELL,.7)],[.3,SHELL],[1,dk(SHELL,.2)]);x.fillRect(X,Y,w,h);x.fillStyle='rgba(255,255,255,.85)';x.fillRect(X,Y,w,.6);x.fillStyle=al(dk(SHELL,.6),.55);x.fillRect(X,Y+h-.5,w,.5);grain(x,X,Y,w,h,.45)};
const post=(x,X,Y,w,h)=>{x.fillStyle=lin(x,X,0,X+w,0,[0,lt(SHELL,.6)],[.4,SHELL],[1,dk(SHELL,.18)]);x.fillRect(X,Y,w,h);x.fillStyle=al(dk(SHELL,.6),.45);x.fillRect(X,Y,.5,h);x.fillRect(X+w-.5,Y,.5,h);grain(x,X,Y,w,h,.45)};
function shell(x){
  /* loft box floats on the lower one and sticks out on the right */
  slabEdge(x,46,32,362,12);x.fillStyle='rgba(58,18,56,.22)';x.fillRect(46,43.4,362,1.2);
  post(x,56,44,4,126);post(x,396,44,4,480);post(x,0,170,4,354);post(x,232,174,4,206);
  slabEdge(x,-6,170,412,4.4);slabEdge(x,0,380,400,4);slabEdge(x,236,275,160,4);
  x.fillStyle=lin(x,0,520,0,526,[0,'#CBD1D8'],[1,'#8E96A4']);x.fillRect(-4,520,408,6)}

/* the flue over the terrace, the terrace itself */
function terrace(x){const G='#C8D2DC';
  post(x,26,92,24,79);slabEdge(x,23,88,30,5);x.fillStyle='rgba(58,40,86,.35)';x.fillRect(29,93,18,1.4);
  /* one chair, facing away from the view */
  contact(x,12,169,12,2,.4);path(x,'M4 169L8 158H18L21 169M8 158L3 144',null,STEEL,1.3);path(x,'M3.4 144L8.4 157.6H19',null,WHITE,2.8);path(x,'M3 143.4L8 157H19',null,'rgba(255,255,255,.8)',.7);
  for(const a of[-4,57]){x.fillStyle=STEEL;x.fillRect(a,146,1.2,24)}x.fillStyle=al(G,.34);x.fillRect(-4,149,62,21);path(x,'M6 170L18 149h7L13 170z','rgba(255,255,255,.24)');path(x,'M36 170L48 149h4L40 170z','rgba(255,255,255,.2)');x.fillStyle=lin(x,0,146.4,0,149,[0,'#fff'],[1,G]);x.fillRect(-4,146.6,62,2)}

/* ================= staircase: one spiral through the whole house ================= */
const ST={x:234,top:150,bot:470,n:40,da:.46,r:17.4,land:[250,346]};
function stair(x,w){const n=ST.n,dy=(ST.bot-ST.top)/n,c=w?'#C99564':'#DCE3EB',ed=w?OAK2:'#8D99AB',A=i=>i*ST.da+.9,pt=(i,r)=>[ST.x+cos(A(i))*r,ST.bot-i*dy+sin(A(i))*r*.32],back=i=>sin(A(i))<0;
  /* holes in three floors for it to pass through */
  for(const y of[170,380]){x.fillStyle=lin(x,0,y,0,y+4.4,[0,'rgba(48,34,66,.36)'],[1,'rgba(48,34,66,.16)']);x.fillRect(ST.x-14,y,28,4.4)}
  el(x,ST.x,157,18.4,7.6,w?'#8A5A3A':'#9AA6B8');el(x,ST.x,157.6,17,6.6,lin(x,0,150,0,165,[0,'#3E3452'],[1,'#6A6484']));path(x,`M${ST.x-17} 157.6a17 6.6 0 0 0 34 0q-3 4.4 -17 4.4t-17 -4.4z`,w?'#B98658':'#D3DBE5');
  /* a step: a solid wedge with a face of its own and light on its upper edge */
  const tread=i=>{const[a,b]=pt(i-.86,ST.r),[p,q]=pt(i+.86,ST.r),[m,k]=pt(i,ST.r*1.09),y=ST.bot-i*dy,f=back(i)?dk(c,.16):lt(c,.1),h=4.6;
    path(x,`M${a} ${b}Q${m} ${k} ${p} ${q}v${h}Q${m} ${k+h} ${a} ${b+h}z`,lin(x,0,k,0,k+h,[0,dk(c,.2)],[1,dk(c,back(i)?.5:.42)]));path(x,`M${ST.x} ${y}L${a} ${b}v${h}L${ST.x} ${y+h}zM${ST.x} ${y}L${p} ${q}v${h}L${ST.x} ${y+h}z`,dk(c,back(i)?.46:.36));
    path(x,`M${ST.x} ${y}L${a} ${b}Q${m} ${k} ${p} ${q}z`,f,al(dk(c,.55),.7),.4);path(x,`M${a} ${b}Q${m} ${k} ${p} ${q}`,null,w?'#FFE6BC':'#FFFFFF',back(i)?.7:1.1)};
  /* a landing at every door: whoever waits there has a floor under the feet */
  const landing=Y=>{const a=21,h=4.4;x.save();x.translate(0,3.4);soft(x,`M${ST.x-a} ${Y}a${a} 6.4 0 0 0 ${2*a} 0z`,'#3a1238',3,.3);x.restore();path(x,`M${ST.x-a} ${Y}v${h}a${a} 6.4 0 0 0 ${2*a} 0v${-h}z`,lin(x,0,Y,0,Y+h+6,[0,dk(c,.14)],[1,dk(c,.4)]),al(dk(c,.6),.8),.5);
    el(x,ST.x,Y,a,6.4,lin(x,ST.x-a,0,ST.x+a,0,[0,lt(c,.05)],[.4,lt(c,.3)],[1,c]),al(dk(c,.55),.7),.5);path(x,`M${ST.x-a+1} ${Y+1}a${a-1} 5.8 0 0 0 ${2*a-2} 0`,null,w?'#FFE6BC':'#FFFFFF',1.1)};
  const rail=front=>{let d='';for(let i=0;i<n;i++){if(back(i)===front)continue;const[a,b]=pt(i,ST.r+.4),[p,q]=pt(i+1,ST.r+.4);if(b-17<143)continue;if(i%2===0)path(x,`M${a} ${b}V${b-17}`,null,al(ed,front?.8:.5),.5);d+=`M${a} ${b-17}L${p} ${q-17}`}path(x,d,null,front?dk(ed,.1):mix(ed,c,.4),1.8);if(front){x.save();x.translate(0,-.5);path(x,d,null,w?'rgba(255,230,190,.65)':'rgba(255,255,255,.85)',.55);x.restore()}};
  const N=n-2;contact(x,ST.x,ST.bot+3,22,5,.45);rail(false);for(let i=N;i>=0;i--)if(back(i))tread(i);
  K.metal(x,ST.x-2.2,ST.top-16,4.4,ST.bot-ST.top+18,{col:w?'#EADCC4':'#CBD4DF',r:1,lw:.5,dull:true});
  for(const Y of ST.land)landing(Y);K.metal(x,ST.x-2.2,ST.top-16,4.4,ST.bot-ST.top+18,{col:w?'#EADCC4':'#CBD4DF',r:1,lw:.5,dull:true});
  for(let i=0;i<=N;i++)if(!back(i)&&!ST.land.some(Y=>{const y=ST.bot-i*dy;return y>Y-9&&y<Y+5}))tread(i);rail(true);E(x,ST.x,ST.top-17,3,3,w?MUST:'#EEF2F6',{lw:.5});
  if(w){/* somebody has wound a garland of leaves round the rail */
    const R=R0('gar');for(let i=0;i<n*4;i++){if(back(i/4))continue;const[a,b]=pt(i/4,ST.r+.6);if(R()<.8)K.leaf(x,a,b-16.6,3.8+R()*2,2.8,{rot:R()*TAU,col:mix(['#D98A3A','#B9502F','#8FA05A'][R()*3|0],'#E9B860',R()*.4),lw:.3})}}}

/* ================= loft ================= */
/* A room is painted in two halves: x given, its walls and floor; and always the list of its things for o(X, box, paint).
   Walls and floor fade from cold to warm; a thing is cold or warm, and changes in one go when the warmth has come to its X. */
const hole=(x,l)=>{x.save();x.globalCompositeOperation='destination-out';x.fillStyle='#000';for(const q of l)x.fillRect(q.x,q.y,q.w,q.h);x.restore()};
function loft(x,w,o){const r=room('loft'),[sk,wi]=wins('loft');
  if(x){if(w){wallW(x,r,{col:'#DDA98F',col2:'#F3D3B8',motif:'leaf',step:[17,12],skirt:4});oak(x,r,{col:'#CB9766'})}else{concrete(x,r);slab(x,r)}hole(x,[sk,wi])}
  o(130,[98,45,65,33],x=>K.windowFrame(x,sk.x,sk.y,sk.w,sk.h,{col:w?'#D7AE80':WHITE,bars:'one',sill:0,rnd:R0('sk')}));
  o(273,[237,43,72,63],x=>{K.windowFrame(x,wi.x,wi.y,wi.w,wi.h,{col:w?'#D7AE80':WHITE,bars:w?'cross':'none',sill:0,rnd:R0('wi')});
    if(w)K.curtain(x,wi.x,wi.y,wi.w,wi.h,{col:'#BE6A45',rod:OAK2,tie:MUST,wide:.2,drop:10,rnd:R0('cu')});
    /* the blind, one quarter down, measured */else{block(x,wi.x-1,wi.y-1,wi.w+2,10.4,'#F0F4F8',{lw:.4});for(let i=1;i<5;i++){x.fillStyle='rgba(90,100,130,.16)';x.fillRect(wi.x-1,wi.y-1+i*2,wi.w+2,.4)}}});
  /* the corner on the left: a ball on a cube. Warm: a tree that somebody waters */
  o(79,[60,75,38,60],x=>{if(w)K.plant(x,62,72,34,57,{kind:'ficus',pot:'#B9704C',col:'#6E9A58',rnd:R0('fic')});
    else{contact(x,79,128,14,3,.4);block(x,69,104,20,24);E(x,79,95,9.4,9.4,WHITE,{dark:.2});x.fillStyle='#fff';x.fillRect(74,120,10,3.6);x.fillStyle=al(GRAPH,.6);x.fillRect(75,121.3,6,.5);x.fillRect(75,122.4,4,.4)}});
  /* the stand by the bed */
  o(178,[163,107,30,24],x=>{contact(x,178,127,13,2.8,.42);if(w){box(x,167,109,22,17,{col:OAK,drawers:1,top:2.4,feet:3,lw:.6,rnd:R0('ns')})}else block(x,168,109,20,17.6)});
  /* window seat */
  o(278,[247,101,62,31],x=>{contact(x,278,128,30,3,.42);
    if(w){B(x,251,117,54,10,1,'#CFA074',{tex:g=>K.fibres(g,251,117,54,10,R0('se'),'h',.12)});for(const a of[255,280])inset(x,a,119,21,6.4,{col:'#CFA074'});K.knit(x,250,112.4,56,5.6,{col:MOSS,size:2,r:2.4,lw:.6});
      B(x,287,103,13,10,3,MUST,{});stitch(x,'M289 105.4q4.4 1.4 9 0')}
    else{block(x,250,114,55,13.4);x.fillStyle='rgba(58,40,86,.2)';x.fillRect(277.4,115,.5,12)}});
  /* beside the wardrobe */
  o(380,[366,60,28,72],x=>{if(w){contact(x,380,128,13,2.8,.42);for(const q of[371,388])path(x,`M${q} 128L${q+(q<380?3:-1)} 62`,null,OAK2,2);for(let i=0;i<5;i++)path(x,`M${371.6+i*.55} ${116-i*12}H${388-i*.25}`,null,OAK2,1.6);
      K.knit(x,371,79,17,21,{col:'#5F8F93',size:2.2,r:1,stripe:'#F5E6CF',lw:.5});K.cloth(x,372,103,16.4,15,{col:RUST,col2:CREAM,pattern:'check',step:3,flare:.4,lw:.5,rnd:R0('lad')})}
    else{contact(x,380,128,9,2.2,.38);path(x,'M380 106Q378 84 384 66M379.4 92Q374 84 372 78M380.4 84Q387 78 389 72',null,'#8C97A6',1);shape(x,'M374.4 127Q371.4 112 377.6 105h4.8Q388.6 112 385.6 127z',372,105,16,22,{col:WHITE,side:true,lw:.6,dark:.2})}});
  /* rug by the bed, slippers that do not match */
  o(131,[88,128,93,29],!w?null:x=>{K.carpet(x,92,132,78,21,{kind:'oval',col:RUST,col2:'#F1DDBE',rnd:R0('lr')});
    for(const[a,b,c]of[[168,136,'#5F8F93'],[175,137.6,MUST]]){el(x,a,b,4,1.9,dk(c,.2),dk(c,.5),.45);path(x,`M${a-4} ${b}q.4 -2.6 4 -2.4q1.4 1.4 .2 4q-3.6 .4 -4.2 -1.6z`,c,dk(c,.45),.45)}});
  o(300,[60,45,336,16],!w?null:x=>{string(x,GAR.loft,9)});
  o(230,[217,43,26,31],x=>pendant(x,230,44,66,w))}
const GAR={loft:[[62,48],[100,47.4],[206,48],[250,47],[312,47.6],[394,48]],living:[[72,181],[128,179.4],[185,181]],gallery:[[6,389],[92,388],[150,388]]};
/* the same lamp everywhere: a white ball on a wire. Later it gets a shade of wicker */
function pendant(x,X,Y,b,w,k=1){path(x,`M${X} ${Y}V${b-7*k}`,null,w?'#7E5A44':'#8C97A6',.7);
  if(w){shape(x,`M${X-2.6*k} ${b-9*k}Q${X-12*k} ${b-7*k} ${X-11*k} ${b+3*k}Q${X} ${b+6*k} ${X+11*k} ${b+3*k}Q${X+12*k} ${b-7*k} ${X+2.6*k} ${b-9*k}z`,X-12*k,b-9*k,24*k,14*k,{col:'#E2B878',side:true,lw:.6,tex:g=>{for(let i=-5;i<6;i++)path(g,`M${X+i*.5*k} ${b-9*k}Q${X+i*2.3*k} ${b-5*k} ${X+i*2.1*k} ${b+6*k}`,null,'rgba(120,74,40,.35)',.5);for(let i=0;i<4;i++)path(g,`M${X-12*k} ${b-5*k+i*2.6*k}Q${X} ${b-3*k+i*2.6*k} ${X+12*k} ${b-5*k+i*2.6*k}`,null,'rgba(255,246,214,.5)',.5)}});el(x,X,b+3.6*k,9*k,1.7*k,'#FFF2C6')}
  else{el(x,X,b,6.4*k,6.4*k,rad(x,X-2*k,b-2.4*k,10*k,[0,'#FFFFFF'],[.6,'#EDF2F8'],[1,'#BECADA']),'#97A4B6',.6)}}

/* ================= living room ================= */
/* a wall of glass: three panes, three holes */
function glassWall(x,w){const l=wins('living'),a=l[0],z=l[2],X=a.x-4,Y=a.y-4,W=z.x+z.w+4-X,H=a.h+8,c=w?'#C99A6C':'#8E99AA';
  x.save();x.translate(.8,1.8);soft(x,rd(X,Y,W,H,1),'#3a1238',2.4,.3);x.restore();B(x,X,Y,W,H,1,c,{light:.3,dark:.14});
  for(const q of l){x.save();x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.fillRect(q.x,q.y,q.w,q.h);x.restore();
    x.save();x.beginPath();x.rect(q.x,q.y,q.w,q.h);x.clip();if(!w){x.fillStyle='rgba(235,246,255,.07)';x.fillRect(q.x,q.y,q.w,q.h);path(x,`M${q.x+2} ${q.y+q.h}L${q.x+q.w*.62} ${q.y}h6L${q.x+9} ${q.y+q.h}z`,'rgba(255,255,255,.12)')}x.fillStyle=lin(x,0,q.y,0,q.y+4,[0,'rgba(58,18,56,.28)'],[1,'rgba(58,18,56,0)']);x.fillRect(q.x,q.y,q.w,4);x.restore();
    if(w){for(const f of[.34])B(x,q.x,q.y+q.h*f,q.w,1.6,0,c,{lw:.35,under:0})}rr(x,q.x,q.y,q.w,q.h,0,null,al(dk(c,.55),.55),.5)}
  if(w)B(x,X-3,Y+H-2,W+6,4,1,'#D9AE80',{lw:.5});else{x.fillStyle='rgba(58,40,86,.2)';x.fillRect(X,Y+H,W,1.4)}}
function sofa(x,X,F,W,w){const c=w?'#A9705A':'#DDE4EB',H=30,ln=w?null:mix(dk(c,.3),GRAPH,.4),o={lw:.65,line:ln||undefined};contact(x,X+W/2,F+1,W*.6,5,.45);
  if(w)for(const q of[X+5,X+W-7])B(x,q,F-4,2.4,4.6,.6,OAK2,{});
  B(x,X+2,F-H,W-4,H-8,w?6:1.4,c,o);if(w)for(let i=1;i<5;i++){const a=X+W*i/5;soft(x,`M${a} ${F-H+7}l-5 6M${a} ${F-H+7}l5 6`,dk(c,.5),1.1,.4);dot(x,a,F-H+7,.8,dk(c,.35))}
  for(const q of[0,1])B(x,X+6+q*(W/2-6),F-14.4,W/2-6.4,7,w?2.6:.8,lt(c,.12),o);
  B(x,X+3,F-8,W-6,w?5.4:7,w?1.4:.6,dk(c,.05),o);
  for(const s of[0,1]){const a=s?X+W-8:X;B(x,a,F-19,8,w?16:18,w?3.6:1,c,o)}
  if(w){/* patched on the arm */B(x,X+W-7,F-16,6,6,.6,MUST,{lw:.4});stitch(x,`M${X+W-6.2} ${F-15.2}h4.4v4.4h-4.4z`,'rgba(255,250,235,.9)',.5)}}
const seat=(x,X,F,k,c,w)=>{contact(x,X,F+1,8*k,2.2,.35);if(w){for(const s of[-1,1])B(x,X+s*6-1,F-29,2,30,.8,c,{side:true,lw:.45});B(x,X-6.6,F-29,13.2,5,1.6,lt(c,.1),{lw:.45});for(const q of[-3,0,3])B(x,X+q-.6,F-25,1.2,11,.3,c,{lw:.3,rim:0});B(x,X-7,F-14,14,4,1.4,k>1?MUST:MOSS,{lw:.45})}
  else{for(const s of[-1,1])path(x,`M${X+s*3} ${F-13}L${X+s*5.6} ${F}`,null,STEEL,1);shape(x,`M${X-6.6} ${F-28}q6.6 -2 13.2 0q1 9 -.4 15q-6.2 2 -12.4 0q-1.4 -6 -.4 -15z`,X-7,F-29,14,17,{col:WHITE,lw:.55,line:mix(dk(WHITE,.3),GRAPH,.4)})}};
function living(x,w,o){const r=room('living');
  if(x){if(w){wallW(x,r,{col:'#F0DBB4',col2:'#FFF3D8',motif:'diamond',step:[19,15],skirt:5});oak(x,r)}else{concrete(x,r,{step:58});slab(x,r)}hole(x,wins('living'))}
  /* chimney breast up to the ceiling */
  o(38,[3,173,74,133],x=>{x.fillStyle=lin(x,68,0,76,0,[0,'rgba(58,18,56,.26)'],[1,'rgba(58,18,56,0)']);x.fillRect(68,174,8,120);
    if(w){B(x,8,173,60,131,0,'#EAD6B8',{lw:.6,side:true,light:.2,dark:.12});K.brick(x,8.6,249,58.8,54,{col:'#C98468',col2:'#EBD5B8',size:[9.6,4.8],rnd:R0('br')});
      soft(x,'M7 250h62','#3a1238',2.4,.4);B(x,4.6,243.4,67,5.6,1.4,OAK2,{tex:g=>K.fibres(g,4,243,68,6,R0('ma'),'h',.16)});
      /* on the mantel: an apple tree in a mug, a clock nobody winds */
      K.plant(x,55,229,12,15,{kind:'geranium',pot:MUST,col2:'#E98A6A',shadow:false,rnd:R0('mp')});el(x,14,238,5,5,rad(x,12.6,236.6,7,[0,'#FFFBEE'],[1,'#EAD7B6']),OAK2,1.3);path(x,'M14 238L11.6 236.4M14 238V234.6M11 243L10 244M17 243L18 244',null,'#5B2744',.7)}
    else{B(x,8,173,60,131,0,'#DEE5ED',{lw:.6,side:true,light:.25,dark:.12,line:mix(dk(WALL,.3),GRAPH,.3)});for(const y of[212,250]){x.fillStyle=al(dk(WALL,.6),.24);x.fillRect(8,y,60,.5);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(8,y+.5,60,.5)}
      /* a ledge as thin as it could be made */block(x,6,243.4,64,2,'#EEF2F7',{lw:.4})}});
  o(128,[58,173,141,115],x=>{glassWall(x,w);const g={x:73,y:182,w:111,h:88};
    if(w){K.curtain(x,g.x,g.y,g.w,g.h,{col:MUST,rod:OAK2,tie:RUST,wide:.1,drop:14,pattern:'dot',rnd:R0('lc')});string(x,GAR.living,7);
      /* herbs and a pumpkin on the sill */
      K.plant(x,98,255,13,17,{kind:'geranium',pot:RUST,rnd:R0('s1'),shadow:false,col2:'#F0A0A8'});pumpkin(x,140,272,.62);K.plant(x,152,257,11,15,{kind:'cactus',pot:'#5F8F93',shadow:false,rnd:R0('s2')})}
    else K.curtain(x,g.x,g.y,g.w,g.h,{col:'#DCE4ED',rod:'#A9B5C4',tie:0,wide:.07,drop:14,rnd:R0('lc')})});
  o(174,[162,173,24,61],x=>pendant(x,174,174,226,w,.94));
  /* between the glass and the stairs: nothing. Then: photographs on a string */
  o(202,[186,186,33,21],!w?null:x=>{path(x,'M188 190Q203 199 217 188',null,'#8A6A52',.6);for(const[a,b,t,c]of[[192,193,.08,'#9DC0C9'],[202,195.4,-.05,'#E8B46A'],[211,193,.1,'#A9BE86']]){x.save();x.translate(a,b);x.rotate(t);rr(x,-3.8,0,7.6,9.4,.3,'#FFFBF0','#B99A80',.35);x.fillStyle=c;x.fillRect(-2.9,.9,5.8,5.8);dot(x,-.8,4,1.2,'#F6D6BC');dot(x,1.3,4.6,1,'#EAB88E');x.fillStyle='#C98350';x.fillRect(-.6,-1.2,1.2,2.2);x.restore()}});
  o(109,[61,280,96,39],x=>sofa(x,69,312,80,w));
  /* a small table for the lamp */
  o(163,[151,293,24,19],x=>{contact(x,163,308,11,2.4,.42);if(w){B(x,154,295,18,2.6,1.2,OAK2,{});for(const a of[156.6,168])B(x,a,297,1.8,11,.5,OAK2,{lw:.45});rr(x,157,303,12,1.4,.4,OAK)}else block(x,155,295,16,13)});
  /* chairs behind the table: identical, or not at all */
  for(const[a,b,k,c]of[[162,334,1,'#8E5F48'],[202,334,1.1,'#6F8F78'],[149,347,1,'#B9704C'],[215,347,1.1,'#A07A4A']])o(a,[a-10,b-31,20,35],x=>seat(x,a,b,w?k:1,w?c:WHITE,w));
  /* logs */
  o(74,[64,296,20,16],!w?null:x=>{contact(x,74,308,9,2.4,.4);for(const[a,b]of[[69,305],[75,305],[72,300.4]]){E(x,a,b,3,2.9,'#B98254',{lw:.5});el(x,a,b,1.6,1.5,'#EBC792','#9A6442',.4)}})}
function pumpkin(x,X,Y,k){x.save();x.translate(X,Y);x.scale(k,k);for(const[a,q]of[[-7,5],[7,5],[-3.6,6],[3.6,6],[0,6]])E(x,a,-7.4,q,7.4,'#DE8A3C',{lw:.6});path(x,'M0 -14q-.6 -3 1.6 -4.6',null,'#7E8A4A',2);x.restore()}

/* ================= kitchen ================= */
const CT=201;                                                        // the worktop
function kitchen(x,w,o){const r=room('kitchen'),[wi]=wins('kitchen');
  if(x){if(w){wallW(x,r,{col:'#DDAE6C',col2:'#F2D9A6',motif:'none',skirt:0});K.tiles(x,r.x,190,r.w,30,{flat:true,size:7,col:'#F0DFC2',col2:'#E8D2AE',rnd:R0('kt')});K.tiles(x,r.x,r.line,r.w,55,{col:'#D9B08A',col2:'#C99A74',size:17,gloss:.2,rnd:R0('kf')});sides(x,r,.22)}
    else{concrete(x,r,{marks:0,col:'#CFD8E2'});slab(x,r,{n:3})}hole(x,[wi])}
  o(341,[318,174,47,30],x=>K.windowFrame(x,wi.x,wi.y,wi.w,wi.h,{col:w?'#D7AE80':WHITE,bars:w?'one':'none',sill:0,rnd:R0('kw')}));
  /* one block, wall to wall */
  o(320,[237,199,160,38],x=>{contact(x,320,232,84,3.4,.4);front(x,250,146,w)});
  /* a rail with ladles and garlic. Before that the hood: a white prism that has never smelt anything */
  o(295,[277,173,36,20],x=>{if(w){path(x,'M279 178h32',null,'#A87632',1);for(const[a,l,c]of[[284,8,'#C98350'],[290,10,'#B9C4CE'],[304,7,'#C98350']]){path(x,`M${a} 178v${l}`,null,c,1);el(x,a,178+l+1.6,2,2.2,c,dk(c,.4),.4)}for(const[a,b]of[[297,182],[298.6,185],[296.4,186.6]])el(x,a,b,1.9,2.1,'#FBF3E2','#B9A48A',.4)}
    else{block(x,282,173,27,8,'#DEE5ED');x.fillStyle=al(GRAPH,.5);x.fillRect(285,179.4,21,.7)}});
  o(378,[361,175,35,13],!w?null:x=>{B(x,363,184,31,2.4,.6,OAK,{lw:.5});K.glass(x,381,177,5,7,{liquid:'#D98A3C',level:.7,lid:RUST});K.glass(x,388,178,4.6,6,{liquid:'#A9502F',level:.7,lid:MUST});K.books(x,364,175.6,9,8.4,{rnd:R0('kb'),lean:false})});
  o(319,[279,248,80,21],!w?null:x=>{K.carpet(x,284,250,70,15,{kind:'rug',col:'#7E8F6A',col2:'#F1DDBE',rnd:R0('km')})});
  o(310,[301,173,18,23],x=>pendant(x,310,174,190,w,.66))}
/* fronts of the kitchen. Cold: hairlines; nobody can find the handles. Warm: everybody has added one of their own */
const HANDLES=[
  (x,X,Y)=>{path(x,`M${X} ${Y}q-4.6 -3.6 -5 -.4q.4 2.6 5 .4q4.6 -3.6 5 -.4q-.4 2.6 -5 .4M${X} ${Y}l-2.4 6M${X} ${Y}l2.2 6.4`,null,'#C9504A',1.3)},
  (x,X,Y)=>{path(x,`M${X-5} ${Y+.6}H${X+3}`,null,'#8E5A3C',2.2);path(x,`M${X-5} ${Y+.4}H${X+3}`,null,'#D9A66E',1.2);el(x,X+4.6,Y+.5,2.4,1.7,'#D9A66E','#8E5A3C',.5)},
  (x,X,Y)=>{dot(x,X,Y+1,2.4,'#8E3F2C');dot(x,X,Y+.7,1.9,'#D8604A');for(const[a,b]of[[-.6,-.1],[.6,-.1],[-.6,1.2],[.6,1.2]])dot(x,X+a,Y+b+.1,.32,'#5E2A30')},
  (x,X,Y)=>{path(x,`M${X-4} ${Y-1}q4 6 8 0`,null,'#6E8FA8',2);path(x,`M${X-4} ${Y-1.4}q4 6 8 0`,null,'#D3E4EC',.6)}];
function front(x,X,W,w,h=30,Yb=231){const Y=Yb-h,n=Math.max(1,Math.round(W/29)),s=W/n;
  if(w){const c='#8CA08A';x.fillStyle=dk(c,.5);x.fillRect(X,Yb-3,W,3);B(x,X,Y+2,W,h-4.4,.6,c,{lw:.6,dark:.16});for(let i=0;i<n;i++){inset(x,X+i*s+1.6,Y+6,s-3.2,h-10.6,{col:c});HANDLES[(Math.round(X/29)+i+40)%4](x,X+(i+.5)*s,Y+9.4)}B(x,X-.6,Y,W+1.2,3.8,.8,'#D3A070',{lw:.55,tex:g=>K.fibres(g,X,Y,W,4,R0('ct'+X),'h',.12)})}
  else{x.fillStyle=al(GRAPH,.75);x.fillRect(X,Yb-2,W,2);x.fillStyle=lin(x,0,Y,0,Yb-2,[0,'#EEF2F7'],[.3,'#E2E8EF'],[1,'#C6D0DC']);x.fillRect(X,Y+2,W,h-4);for(let i=1;i<n;i++){x.fillStyle='rgba(80,90,120,.3)';x.fillRect(X+i*s,Y+3,.45,h-5);x.fillStyle='rgba(255,255,255,.7)';x.fillRect(X+i*s+.45,Y+3,.4,h-5)}
    x.fillStyle=lin(x,0,Y,0,Y+2.6,[0,'#FFFFFF'],[1,'#CBD4DF']);x.fillRect(X,Y,W,2.6);x.fillStyle='rgba(80,90,120,.4)';x.fillRect(X,Y+2.5,W,.6)}}

/* ================= bath ================= */
function bath(x,w,o){const r=room('bath'),[wi]=wins('bath'),h=r.line-r.y;
  if(x){if(w){K.tiles(x,r.x,r.y,r.w,h,{flat:true,size:8,col:'#C3CBA2',col2:'#B4BF94',rnd:R0('bt')});x.fillStyle=lin(x,0,r.y,0,r.y+9,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);x.fillRect(r.x,r.y,r.w,9);K.tiles(x,r.x,r.line,r.w,54,{col:'#EAD8BC',col2:'#D9A884',size:14,gloss:.3,rnd:R0('bf')});sides(x,r,.22)}
    else{K.tiles(x,r.x,r.y,r.w,h,{flat:true,size:16,col:'#D5DEE7',grout:'#E6ECF2',rnd:R0('bt')});x.fillStyle=lin(x,0,r.y,0,r.y+11,[0,'rgba(244,250,255,.9)'],[1,'rgba(244,250,255,0)']);x.fillRect(r.x,r.y,r.w,11);x.fillStyle='rgba(58,40,86,.38)';x.fillRect(r.x,r.line-1.4,r.w,1.4);slab(x,r,{n:4,col:'#C3CDD8'})}hole(x,[wi])}
  o(281,[256,281,51,29],x=>{K.windowFrame(x,wi.x,wi.y,wi.w,wi.h,{col:w?'#D7AE80':WHITE,bars:w?'one':'none',sill:0,rnd:R0('bw')});x.fillStyle='rgba(240,248,250,.34)';x.fillRect(wi.x,wi.y,wi.w,wi.h)});
  /* the ledge for a candle */
  o(311,[299,305,24,8],x=>{if(w){soft(x,'M302 309.6h18','#3a1238',2,.3);B(x,301,306.6,20,2.4,.6,OAK,{lw:.5})}else block(x,302,306.8,18,2,WHITE,{lw:.4})});
  /* The Towel */
  o(354,[332,280,44,24],x=>{if(w){path(x,'M334 285h40',null,OAK2,1.7);K.cloth(x,336,285,12,14,{col:RUST,col2:CREAM,pattern:'stripe',step:4,flare:.4,lw:.5,rnd:R0('t1')});K.cloth(x,350,285,10,12,{col:MUST,flare:.4,lw:.5,rnd:R0('t2')});K.cloth(x,362,285,10,14,{col:'#F7F3EA',flare:.6,folds:3,lw:.5,rnd:R0('t3')});
      /* a paw print on it */
      for(const[a,b,q]of[[366.6,293.6,1.3],[365,291.4,.6],[366.7,290.8,.6],[368.3,291.5,.6]])dot(x,a,b,q,'#A9805E')}
    else{block(x,342,282,22,17,'#EAF0F6',{lw:.5});x.fillStyle=lin(x,0,283,0,298,[0,'#C9D4E0'],[1,'#DDE5ED']);x.fillRect(343.6,283.6,18.8,13.8);B(x,347,285.6,12,9,.5,'#F6F8FB',{lw:.45,line:'#A9B5C4'});x.fillStyle='#C9A85C';x.fillRect(347.2,292,11.6,.7);path(x,'M344 297L351 284h3L347 297z','rgba(255,255,255,.4)');rr(x,349.4,299.8,7.4,2.2,.3,'#F2EAD0','#A99A70',.3);
      x.fillStyle=al(GRAPH,.7);x.fillRect(350.6,300.7,5,.5)}});
  o(385,[378,280,14,20],x=>K.lamp(x,379.6,281.6,11,17,{kind:'sconce',col:w?'#F3D59A':'#F2F6FA',col2:w?'#B98A4A':'#A9B5C4'}));
  o(291,[258,345,66,26],!w?null:x=>{K.carpet(x,262,349,58,18,{kind:'oval',col:'#D98A5C',col2:'#F5E6CF',rnd:R0('bm')})});
  o(246,[236,279,22,31],!w?null:x=>{K.plant(x,238,281,16,26,{kind:'ivy',pot:RUST,rnd:R0('bi')})})}

/* ================= gallery ================= */
/* what hangs in the frames: white on white; then what children and pancakes have made of it */
const ART=[
  (x,X,Y,w,h)=>{x.fillStyle='#F3DDB4';x.fillRect(X,Y,w,h);el(x,X+w*.5,Y+h*.52,w*.33,w*.31,rad(x,X+w*.44,Y+h*.45,w*.36,[0,'#F2C06A'],[.8,'#DE9A48'],[1,'#B87434']));path(x,`M${X+w*.38} ${Y+h*.42}q${w*.1} ${h*.24} ${w*.26} ${h*.06}`,null,'#A95A3A',1.2);dot(x,X+w*.4,Y+h*.34,.7,'#7E3F2C');dot(x,X+w*.6,Y+h*.34,.7,'#7E3F2C')},
  (x,X,Y,w,h)=>{x.fillStyle='#CFE0DD';x.fillRect(X,Y,w,h);x.fillStyle='#A9BE86';x.fillRect(X,Y+h*.74,w,h*.26);path(x,`M${X+w*.3} ${Y+h*.86}v${-h*.3}`,null,'#8E5A3C',2);for(const[a,b,r]of[[.3,.42,.2],[.2,.52,.13],[.41,.52,.13]])el(x,X+w*a,Y+h*b,w*r,w*r,'#6E9A58');for(const a of[.25,.35]){dot(x,X+w*a,Y+h*.42,.7,'#3E2A38')}path(x,`M${X+w*.25} ${Y+h*.5}q${w*.05} ${h*.04} ${w*.1} 0`,null,'#3E2A38',.5);path(x,`M${X+w*.72} ${Y+h*.86}l${-w*.12} 0l${w*.12} ${-h*.36}l${w*.12} ${h*.36}z`,'#E98AA2');dot(x,X+w*.72,Y+h*.42,2,'#F6D6BC');path(x,`M${X+w*.64} ${Y+h*.34}l${w*.03} ${-h*.09} ${w*.05} ${h*.05} ${w*.05} ${-h*.05} ${w*.03} ${h*.09}z`,'#F2C14E')}];
function canvasFrame(x,X,Y,W,H,w,i){wallShadow(x,X,Y,W,H,.2);if(w)K.frame(x,X,Y,W,H,{col:['#B9704C','#A07A4A'][i],mount:0,pic:ART[i],rnd:R0('fr'+i)});
  else{block(x,X,Y,W,H,'#EDF1F6',{lw:.5});rr(x,X+2.4,Y+2.4,W-4.8,H-4.8,.3,lin(x,X,Y,X+W,Y+H,[0,'#DDE4EC'],[1,'#EAEFF5']),'rgba(110,125,150,.4)',.4);rr(x,X+W/2-4,Y+H+3,8,2.6,.2,'#F6F9FC','#A9B5C4',.3);x.fillStyle=al(GRAPH,.6);x.fillRect(X+W/2-2.8,Y+H+4.1,5.4,.5)}}
const plinth=(x,X,Y,W,H,w)=>{contact(x,X,Y+H+.6,W*.7,3,.42);if(w)B(x,X-W/2,Y,W,H,.8,'#E5D2B4',{side:true,light:.2,dark:.16});else block(x,X-W/2,Y,W,H);B(x,X-W/2-1,Y-1,W+2,2.6,.6,w?OAK:'#F3F6FA',{lw:.45})};
function gallery(x,w,o){const r=room('gallery'),[wi]=wins('gallery');
  if(x){if(w){wallW(x,r,{col:'#EEDCBC',motif:'none',rail:22,railCol:'#A7B48C'});oak(x,r,{col:'#AF7850'})}else{concrete(x,r,{step:56});slab(x,r,{n:8})}hole(x,[wi])}
  o(203,[190,388,27,43],x=>K.windowFrame(x,wi.x,wi.y,wi.w,wi.h,{col:w?'#D7AE80':WHITE,bars:'none',sill:0,rnd:R0('gw')}));
  o(60,[41,392,41,37],x=>canvasFrame(x,43,394,34,28,w,0));o(301,[282,394,41,39],x=>canvasFrame(x,284,396,34,30,w,1));
  o(78,[4,386,148,15],!w?null:x=>{string(x,GAR.gallery,8)});
  /* another table, another lamp to come */
  o(22,[8,449,28,22],x=>{contact(x,22,467,12,2.6,.42);if(w)box(x,12,451,20,15,{col:'#5F8F93',mat:'paint',drawers:1,top:2.4,feet:3,lw:.6,rnd:R0('gt')});else block(x,13,451,18,15.4)});
  /* bench */
  o(62,[37,454,50,21],x=>{contact(x,62,470,24,3.4,.42);if(w){for(const a of[43,77])B(x,a,460,3,10,.6,OAK2,{});B(x,40,456,43,5,1.2,OAK,{tex:g=>K.fibres(g,40,456,43,5,R0('bn'),'h',.14)})}else{block(x,41,457,42,12)}});
  /* the bust: a head without a face. It is much happier in a hat */
  o(100,[87,427,26,44],x=>{plinth(x,100,452,17,14,w);bust(x,100,451.4,w)});
  o(134,[116,439,36,32],x=>{plinth(x,134,442,24,24,w);if(!w){x.fillStyle='#fff';x.fillRect(128.6,456,11,4);x.fillStyle=al(GRAPH,.6);x.fillRect(130,457.4,7,.5);x.fillRect(130,458.6,5,.4)}else{for(const[a,b]of[[126,452],[140,459]])heart(x,a,b,1.5,'#D9806A')}});
  o(206,[195,423,22,46],x=>coat(x,206,465,w));
  o(346,[333,444,26,28],x=>plinth(x,346,447,17,20,w));
  o(313,[245,476,136,33],!w?null:x=>{K.carpet(x,250,478,126,26,{kind:'rug',col:'#A9543C',col2:'#F0D7AE',rnd:R0('gr')})});
  /* boots, by the door, in order of size */
  o(158,[146,456,23,16],!w?null:x=>{for(const[a,k,c]of[[152,1,'#6E8F78'],[158,.8,MUST],[163.4,.62,'#C9504A']])boot(x,a,469,k,c)});
  o(390,[383,433,12,37],!w?null:x=>{umbrella(x,392,468)});
  o(264,[251,383,26,29],x=>pendant(x,264,384,404,w,1))}
const heart=(x,X,Y,r,c)=>path(x,`M${X} ${Y+r}C${X-r*2} ${Y-r*.4} ${X-r*.8} ${Y-r*1.5} ${X} ${Y-r*.4}C${X+r*.8} ${Y-r*1.5} ${X+r*2} ${Y-r*.4} ${X} ${Y+r}z`,c);
function boot(x,X,Y,k,c){x.save();x.translate(X,Y);x.scale(k,k);contact(x,0,0,5,1.4,.35);shape(x,'M-3 -11h5v6q4 .4 4 4.4h-9z',-3,-11,9,11,{col:c,lw:.6});path(x,'M-3.4 -.2h9.8',null,dk(c,.5),1);x.restore()}
function umbrella(x,X,Y){path(x,`M${X-1} ${Y}L${X-3} ${Y-30}q-.4 -4 -3.4 -3`,null,OAK2,1.4);path(x,`M${X-1} ${Y-2}L${X-6} ${Y-20}L${X-1.6} ${Y-26}L${X+1} ${Y-20}z`,'#5F8F93',dk('#5F8F93',.45),.5)}
function bust(x,X,Y,w){const c=w?'#EDE2D2':WHITE,l=mix(dk(c,.3),GRAPH,.35);shape(x,`M${X-7} ${Y}q0 -4.6 5 -5v-3h4v3q5 .4 5 5z`,X-7,Y-8,14,8,{col:c,lw:.5,line:l});E(x,X,Y-11.6,4.6,5.4,c,{lw:.55,line:l});path(x,`M${X+.4} ${Y-12.6}q1.4 2 -.2 2.8`,null,l,.45);
  if(w){path(x,`M${X-3.4} ${Y-8.6}q1.6 -1.6 3.4 -.4q1.8 -1.2 3.4 .4q-1.8 1.4 -3.4 .2q-1.6 1.2 -3.4 -.2z`,'#5E3A38');K.knit(x,X-5.4,Y-19.6,10.8,7,{col:'#C9504A',size:1.7,d:`M${X-5.4} ${Y-13}Q${X-5.6} ${Y-20} ${X} ${Y-20}Q${X+5.6} ${Y-20} ${X+5.4} ${Y-13}z`,lw:.5});B(x,X-6,Y-14.6,12,2.8,1.3,CREAM,{lw:.45});E(x,X,Y-20.4,2,1.9,CREAM,{lw:.45})}}
/* everybody admires it. It is Violetta's coat */
function coat(x,X,Y,w){const c=w?'#B9603E':'#E4EAF1',l=w?dk(c,.5):mix(dk(c,.3),GRAPH,.45);contact(x,X,Y,9,2.4,.42);path(x,`M${X-5} ${Y}L${X} ${Y-4}L${X+5} ${Y}M${X} ${Y-3}V${Y-39}`,null,w?OAK2:STEEL,1.4);dot(x,X,Y-39.6,1.4,w?OAK2:STEEL);
  shape(x,`M${X-2.4} ${Y-36}Q${X-8} ${Y-34} ${X-8.4} ${Y-28}L${X-9.6} ${Y-14}l3.4 .6L${X-5.6} ${Y-22}L${X-7.4} ${Y-7}Q${X} ${Y-4.6} ${X+7.4} ${Y-7}L${X+5.6} ${Y-22}L${X+6.2} ${Y-13.4}l3.4 -.6L${X+8.4} ${Y-28}Q${X+8} ${Y-34} ${X+2.4} ${Y-36}Q${X} ${Y-34.4} ${X-2.4} ${Y-36}z`,X-10,Y-36,20,30,{col:c,lw:.6,line:l,dark:.2});
  K.folds(x,[[X-3,Y-28,X-4.4,Y-7,2],[X+3,Y-28,X+4.4,Y-7,2]],c,.4);path(x,`M${X} ${Y-33}V${Y-6.4}`,null,al(l,.8),.5);for(let i=0;i<3;i++)dot(x,X+1.6,Y-27+i*5,.7,w?MUST:'#A9B5C4');
  if(w){path(x,`M${X-4} ${Y-34.6}Q${X} ${Y-30} ${X+4} ${Y-34.6}L${X+4.6} ${Y-20}`,null,dk(MUST,.35),3.4);path(x,`M${X-4} ${Y-34.6}Q${X} ${Y-30} ${X+4} ${Y-34.6}L${X+4.6} ${Y-20}`,null,MUST,2.4)}
  else{rr(x,X-4.4,Y-3.4,8.8,2.8,.2,'#F6F9FC','#A9B5C4',.3);x.fillStyle=al(GRAPH,.6);x.fillRect(X-3,Y-2.2,6,.5)}}

/* ================= outside ================= */
const LEAVES=['#D9803A','#B9502F','#E3A93B','#C96A34','#CF9A3E'];
/* an autumn tree: dark clumps behind, leaves catching light in front */
function tree(x,X,Y,s,R,o={}){const c=o.col||LEAVES[0],tr='#6A4A44';if(o.trunk!==0){path(x,`M${X} ${Y}C${X-s*.04} ${Y-s*.4} ${X+s*.05} ${Y-s*.7} ${X} ${Y-s*1.1}`,null,tr,s*.1);path(x,`M${X} ${Y-s*.6}L${X-s*.34} ${Y-s*1.05}M${X} ${Y-s*.7}L${X+s*.36} ${Y-s*1.1}`,null,tr,s*.05)}
  const P0=[[0,-1.45,.46],[-.42,-1.2,.4],[.42,-1.22,.4],[-.2,-.95,.34],[.26,-.94,.34],[-.62,-.98,.24],[.62,-.98,.24],[.1,-1.75,.3]];
  for(const pass of[0,1,2])for(const[a,b,r]of P0){const q=r*s;if(!pass){el(x,X+a*s,Y+b*s+q*.14,q,q*.86,dk(c,.36));continue}
    const n=Math.round(q*q*(pass===1?.42:.26)/(o.leaf||1))+5;for(let i=0;i<n;i++){const t=R()*TAU,u=Math.sqrt(R()),px=X+a*s+cos(t)*u*q*1.03,py=Y+b*s+sin(t)*u*q*.9-(pass===2?q*.22:0),k=mix(pass===1?dk(c,.18):lt(c,.26),LEAVES[R()*5|0],.45),z=(o.leaf||1)*(1.5+R()*1.2);x.save();x.translate(px,py);x.rotate(R()*3.14);el(x,0,0,z,z*.6,k);x.restore()}}}
function behind(x){const R=R0('trees');
  tree(x,18,176,86,R,{col:'#D07A38',leaf:1.5});tree(x,-34,178,62,R,{col:'#B9502F',leaf:1.4});tree(x,428,180,92,R,{col:'#CB6C34',leaf:1.6})}
/* beside the house */
function beside(x,o){const a=o&&o.area,R=R0('side');for(const[X,w]of[[-46,46],[400,46]]){if(a&&(X<0?a.x>-5:a.x+a.w<405))continue;x.save();x.beginPath();x.rect(X,20,w,506);x.clip();
    x.fillStyle=lin(x,0,176,0,526,[0,'#A9A06A'],[1,'#8C9660']);x.fillRect(X,196,w,330);for(let i=0;i<7;i++)tree(x,X+w/2+(i%2?9:-9),206+i*54,46,R,{col:LEAVES[i%5],leaf:1.6});
    x.fillStyle=X<0?lin(x,-16,0,0,0,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.35)']):lin(x,400,0,416,0,[0,'rgba(58,18,56,.35)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,176,w,350);x.restore()}}
const LAWN=[69,165,331];
function garden(x){const R=R0('gard');
  K.grass(x,-40,524,480,40,{col:'#A5A874',rnd:R0('gr1')});x.fillStyle=lin(x,0,526,0,535,[0,'rgba(58,18,56,.34)'],[1,'rgba(58,18,56,0)']);x.fillRect(-40,526,480,9);
  /* terrace of pale stone */
  x.fillStyle='rgba(58,18,56,.2)';x.fillRect(-40,553.6,480,2);K.tiles(x,-40,554,480,49,{col:'#D5D6D6',col2:'#CCCED0',size:34,vp:230,gloss:0,rnd:R0('tz')});
  /* steps up to the gallery */
  for(let i=0;i<4;i++){const W=52+i*7,Y=521+i*8.4;x.fillStyle='rgba(58,18,56,.24)';x.fillRect(234-W/2-1,Y+8,W+2,2);B(x,234-W/2,Y,W,8.8,.6,'#DADFE4',{light:.5,dark:.2,lw:.5,line:'#98A2B0'})}
  /* lights in the lawn */
  for(const a of LAWN){B(x,a-1.6,540,3.2,13,.8,'#8E99AA',{lw:.45});B(x,a-2.4,536.6,4.8,4.4,.8,'#F4F0E2',{lw:.45})}
  /* the pool. It is not for swimming, it is for being still */
  B(x,-44,602,488,7,.6,'#E0E4E8',{light:.5,lw:.5,line:'#98A2B0'});K.water(x,-40,608,480,66,{kind:'pool',col:'#7FB2BE',col2:'#3F7688',rnd:R0('po')});
  /* the house in it, upside down */
  x.save();x.beginPath();x.rect(-40,608,480,66);x.clip();x.fillStyle=lin(x,0,608,0,660,[0,'rgba(236,241,246,.5)'],[1,'rgba(236,241,246,0)']);x.fillRect(0,608,400,60);for(let i=0;i<8;i++){const a=20+i*48;x.fillStyle=lin(x,0,612,0,652,[0,'rgba(255,220,160,.1)'],[1,'rgba(255,220,160,0)']);x.fillRect(a,612,24,40)}
  for(let i=0;i<26;i++){const y=612+R()*58,a=-40+R()*480;path(x,`M${a} ${y}h${10+R()*26}`,null,'rgba(255,255,255,.3)',.6)}x.fillStyle=lin(x,0,608,0,614,[0,'rgba(30,40,80,.4)'],[1,'rgba(30,40,80,0)']);x.fillRect(-40,608,480,6);x.restore();
  /* the way across: three slabs that float */
  for(const y of[612,632,652]){x.fillStyle='rgba(24,40,70,.34)';x.fillRect(212,y+12,46,4);B(x,211,y,46,13,.8,'#DDE1E6',{light:.4,dark:.18,lw:.5,line:'#98A2B0'})}
  B(x,-44,672,488,8,.6,'#E0E4E8',{light:.5,lw:.5,line:'#98A2B0'});K.grass(x,-40,680,480,68,{col:'#9FA56E',rnd:R0('gr2')});
  /* white wall with a white gate; the bell has been disconnected */
  for(const[a,b]of[[-44,206],[262,444]]){contact(x,(a+b)/2,716,(b-a)*.52,4,.35);B(x,a,692,b-a,24,.6,'#DDE2E8',{light:.35,dark:.16,lw:.6,line:'#98A2B0'})}for(const a of[203,257]){B(x,a,684,8,33,.6,'#E6EAEF',{side:true,lw:.6,line:'#98A2B0'})}
  for(let i=0;i<6;i++){x.fillStyle='#C9D0D8';x.fillRect(213+i*7.2,692,1.8,22)}for(const y of[691,712])B(x,211,y,46,2.4,.6,'#E6EAEF',{lw:.4,line:'#98A2B0'});
  x.fillStyle=lin(x,0,680,0,746,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.25)']);x.fillRect(-40,716,480,30);
  for(let i=0;i<46;i++){const a=-40+R()*480,b=R()<.5?528+R()*24:682+R()*60;leafy(x,a,b,1.6+R(),LEAVES[R()*5|0],R()*6)}}
const leafy=(x,X,Y,s,c,rot)=>{x.save();x.translate(X,Y);x.rotate(rot);path(x,`M${-s} 0Q${-s*.2} ${-s*.9} ${s} 0Q${-s*.2} ${s*.8} ${-s} 0z`,c,dk(c,.35),.3);x.restore()};
function roofs(x){/* a very small meadow on the roof; it is the only thing here that grows as it likes */
  const R=R0('roof');x.strokeStyle='#A9A266';for(let i=0;i<260;i++){const a=50+R()*354,h=2+R()*4;path(x,`M${a} 32.4q${R()*2-1} ${-h*.6} ${R()*3-1.5} ${-h}`,null,mix('#8E9860','#D3B36A',R()),.6)}
  /* and a pipe, polished every Tuesday */
  K.metal(x,352,18,5,14.4,{col:'#C3CDD8',r:1,lw:.5});K.metal(x,350,15,9,4,{col:'#D7DEE6',r:1.4,lw:.5})}

/* ================= pictures ================= */
const ROOMS={loft,living,kitchen,bath,gallery}, IDS=Object.keys(ROOMS);
const whole1=(X,b,f,x)=>{if(!f)return;x.save();f(x);x.restore()};
const clipTo=(x,id)=>{const r=room(id);x.save();x.beginPath();x.rect(r.x,r.y,r.w,r.h);x.clip()},none=()=>{};
/* a room with all its things, or its walls and floor alone */
const paint=(x,id,w,bare)=>{clipTo(x,id);ROOMS[id](x,w,bare?none:(X,b,f)=>whole1(X,b,f,x));x.restore()};
/* ---------- warmth spreads ---------- from this x, over the room */
const FROM={loft:178,living:38,kitchen:296,bath:311,gallery:130}, SOFT=.5, FAR={};for(const id of IDS){const r=room(id);FAR[id]=Math.max(FROM[id]-r.x,r.x+r.w-FROM[id])}
const share=(w,u)=>{w=Math.pow(w,.8);const t=SN.clamp((w*(1+SOFT)-u)/SOFT,0,1);return t*t*(3-2*t)};
/* has it come as far as X? Things are changed whole */
const come=(w,id,X)=>w>.004&&share(w,Math.abs(X-FROM[id])/FAR[id])>.5?1:0;
/* the little jump of a thing that has just changed: 1 at rest */
let NOW=0;const POP=.4,jump=t=>{const u=(NOW-t)/POP;return u<0||u>=1?1:1+.09*sin(u*Math.PI)*(1-u*.4)};
/* every thing of a room, both ways: [{X,b,f:[cold,warm]}] */
const THING={};const things=id=>{if(THING[id])return THING[id];const l=[];for(const w of[0,1]){let i=0;ROOMS[id](null,w,(X,b,f)=>{(l[i]=l[i]||{X,b,f:[]}).f[w]=f;i++})}return THING[id]=l};

/* Four pictures of the house: cold walls and floors lie in the base picture, warm ones in c, the things are cut out one by one
   (ob: only as they are now), and mix is what one sees: put together, room by room, only while a room is changing. */
const HOUSE={x:0,y:44,w:400,h:476};let WARM=null;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const free=()=>{if(WARM){WARM.c.width=WARM.mix.width=0;for(const id in WARM.ob)for(const o of WARM.ob[id])if(o.c)o.c.width=0}WARM=null};
/* one thing on a sheet of its own, on whole pixels of the picture whose first pixel is the point ux,uy */
function cutOut(A,id,i,w){const t=things(id)[i],o=A.ob[id][i],q=A.q,b=t.b;o.w=w;if(!t.f[w]){if(o.c)o.c.width=0;o.c=null;return}if(!o.c)o.c=cv(b[2]*q,b[3]*q);const g=o.c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,o.c.width,o.c.height);
  o.x=Math.round((b[0]-A.ux)*q);o.y=Math.round((b[1]-A.uy)*q);g.setTransform(q,0,0,q,-A.ux*q-o.x,-A.uy*q-o.y);const r=room(id);g.save();g.beginPath();g.rect(r.x,r.y,r.w,r.h);g.clip();t.f[w](g);g.restore()}
const warmPart=id=>(x,o)=>{const a=o&&o.area,t=x.getTransform();if(!a||t.b)return;const q=t.a;
  if(id===IDS[0]){free();const sx=Math.round((HOUSE.x-a.x)*q),sy=Math.round((HOUSE.y-a.y)*q);WARM={c:cv(HOUSE.w*q+1,HOUSE.h*q+1),mix:cv(HOUSE.w*q+1,HOUSE.h*q+1),base:x.canvas,at:{},pop:{},ob:{},q,a:{x:a.x,y:a.y},sx,sy,ux:a.x+sx/q,uy:a.y+sy/q};
    WARM.mix.getContext('2d').drawImage(x.canvas,sx,sy,WARM.mix.width,WARM.mix.height,0,0,WARM.mix.width,WARM.mix.height)}
  if(!WARM||WARM.q!==q)return;const g=WARM.c.getContext('2d');g.setTransform(q,0,0,q,-a.x*q-WARM.sx,-a.y*q-WARM.sy);paint(g,id,1,1);WARM.ob[id]=things(id).map(()=>({c:null,x:0,y:0,w:-1,t:-9}));things(id).forEach((_,i)=>cutOut(WARM,id,i,0))};
const shellParts=[behind,beside,roofs,terrace,shell], cold=[...shellParts,...IDS.map(id=>x=>paint(x,id,0)),garden];
const parts=[...shellParts,...IDS.map(id=>(x,o)=>paint(x,id,0,!!(o&&o.area))),garden,...IDS.map(warmPart)];
/* what of the base picture is not hidden by the house: render.js copies only that */
const strips=[];function baseTiles(c){const A=WARM;if(!A||c.base!==A.base||!A.mix.width)return null;const W=c.base.width,H=c.base.height,x0=Math.max(0,A.sx),x1=Math.min(W,A.sx+A.mix.width),y0=A.sy,y1=A.sy+A.mix.height;strips.length=0;strips.push(0,0,W,y0,0,y1,W,H-y1);if(x0>0)strips.push(0,y0,x0,y1-y0);if(x1<W)strips.push(x1,y0,W-x1,y1-y0);return strips}

/* the pixels of a room in a picture whose first pixel is the point ux,uy of the world */
const cut=[0,0,0,0],px=(id,q,ux,uy,c)=>{const r=room(id);cut[0]=Math.max(0,Math.round((r.x-ux)*q));cut[1]=Math.max(0,Math.round((r.y-uy)*q));cut[2]=Math.min(c.width,Math.round((r.x+r.w-ux)*q))-cut[0];cut[3]=Math.min(c.height,Math.round((r.y+r.h-uy)*q))-cut[1];return cut[2]>0&&cut[3]>0};
/* lays the warm picture c over what is in x (both the same pixels), as far as w says */
function lay(x,id,w,c,q,ux,uy){if(!px(id,q,ux,uy,c))return;const[X0,Y0,W,H]=cut,X1=X0+W,f=FROM[id],far=FAR[id],st=Math.max(2,Math.round(3*q));let from=X0,was=-1;
  for(let X=X0;;X+=st){const a=X>=X1?-2:Math.round(share(w,Math.abs((X+st/2)/q+ux-f)/far)*64)/64;if(a!==was){const e=Math.min(X,X1);if(was>0){x.globalAlpha=was;x.drawImage(c,from,Y0,e-from,H,from,Y0,e-from,H)}from=X;was=a}if(X>=X1)break}
  x.globalAlpha=1}
function compose(A,id,w){const q=A.q,g=A.mix.getContext('2d'),first=A.at[id]===undefined;if(!px(id,q,A.ux,A.uy,A.c))return;const X=cut[0],Y=cut[1],W=cut[2],H=cut[3];A.at[id]=w;A.pop[id]=0;
  g.clearRect(X,Y,W,H);g.drawImage(A.base,X+A.sx,Y+A.sy,W,H,X,Y,W,H);if(w>0)lay(g,id,w,A.c,q,A.ux,A.uy);
  g.save();g.beginPath();g.rect(X,Y,W,H);g.clip();const l=things(id),ob=A.ob[id];
  for(let i=0;i<l.length;i++){const o=ob[i],v=come(w,id,l[i].X);if(o.w!==v){cutOut(A,id,i,v);if(!first){o.t=NOW}}
    if(!o.c)continue;const k=jump(o.t);if(k===1)g.drawImage(o.c,o.x,o.y);else{A.pop[id]=1;const a=o.c.width,b=o.c.height;g.drawImage(o.c,o.x-a*(k-1)/2,o.y-b*(k-1),a*k,b*k)}if(NOW-o.t<POP)A.pop[id]=1}
  g.restore()}
function warmLayer(x,S){const t=x.getTransform();
  if(S.id==='still'){if(!IDS.some(id=>warmth(S,id)>.004))return;const c=cv(x.canvas.width,x.canvas.height),d=cv(c.width,c.height),g=c.getContext('2d'),h=d.getContext('2d'),q=t.a;h.setTransform(t);   // the windows are cut into c, not into the sky
    for(const id of IDS){const w=warmth(S,id);if(w<=.004)continue;g.setTransform(t);paint(g,id,0,1);paint(h,id,1,1);g.setTransform(1,0,0,1,0,0);lay(g,id,w,d,q,-t.e/q,-t.f/q);g.setTransform(t);clipTo(g,id);for(const o of things(id))whole1(0,0,o.f[come(w,id,o.X)],g);g.restore()}
    x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(c,0,0);x.restore();c.width=d.width=0;return}
  const A=WARM;if(!A||!A.c.width||!A.base.width)return;const V=SN.view,s=V.k*V.dpr,q=A.q;
  for(const id of IDS){const w=Math.round(warmth(S,id)*60)/60;if(A.at[id]!==w||A.pop[id])compose(A,id,w)}
  if(!t.b&&Math.abs(t.a-q)<.002){x.save();x.setTransform(1,0,0,1,Math.round(V.ox*V.dpr+A.a.x*s)+A.sx,Math.round(V.oy*V.dpr+A.a.y*s)+A.sy);x.drawImage(A.mix,0,0);x.restore()}
  else x.drawImage(A.mix,A.ux,A.uy,A.mix.width/q,A.mix.height/q)}

/* ================= sky and what lies outside ================= */
const SQ=1.6,SKY={x:-40,y:-125,w:480,h:305};let skyC=null,winC=null,skyKey='',cells=null;
function land(L){const g=Math.max(0,1-Math.abs(L.t-.7)/.24),n=L.lamp;return c=>{c=mix(c,L.sky[1],.2);c=mix(c,'#EC9A6A',g*.2);return mix(c,'#2C3A6E',n*.7)}}
const skyOf=(L,w)=>{const k=(1-w)*.5*(1-L.lamp)*(L.t<.5?1:.5);return L.sky.map((c,i)=>mix(c,['#C9D5E2','#DDE4EA','#EEF0EE'][i],k))};
const blobTree=(x,X,Y,s,c,u,T,R)=>{const k=u(T(c)),d=u(T(dk(c,.28))),l=u(T(lt(c,.32)));path(x,`M${X} ${Y}v${-s*.9}`,null,u(T('#7A5648')),s*.12);for(const[a,b,r]of[[-.34,-1,.42],[.34,-1.02,.4],[0,-1.4,.46],[.02,-.92,.4]])el(x,X+a*s,Y+b*s+s*.06,r*s,r*s*.9,d);for(const[a,b,r]of[[-.36,-1.04,.36],[.32,-1.08,.34],[-.02,-1.46,.4]])el(x,X+a*s,Y+b*s,r*s,r*s*.85,k);for(let i=0;i<s*1.1;i++){const t=R()*TAU,q=Math.sqrt(R());el(x,X+cos(t)*q*s*.62,Y-s*1.24+sin(t)*q*s*.5,s*.07,s*.05,R()<.5?l:k)}};
function paintSky(L,w){const x=skyC.getContext('2d'),T=land(L),u=c=>SN.light.un(c,L.out),C=skyOf(L,w),R=R0('hills');x.setTransform(SQ,0,0,SQ,-SKY.x*SQ,-SKY.y*SQ);
  x.fillStyle=lin(x,0,SKY.y,0,120,[0,u(C[0])],[.3,u(C[0])],[.62,u(C[1])],[.8,u(C[2])],[1,u(C[2])]);x.fillRect(SKY.x,SKY.y,SKY.w,SKY.h);
  if(L.lamp>.3){const q=R0('stars');x.globalAlpha=(L.lamp-.3)*1.4;for(let i=0;i<80;i++)dot(x,-40+q()*480,-125+q()*170,.3+q()*.7,'#FFF9E0');x.globalAlpha=1}
  if(L.lamp>.5){x.globalAlpha=(L.lamp-.5)*2;x.fillStyle=rad(x,322,4,44,[0,'rgba(255,246,216,.4)'],[1,'rgba(255,246,216,0)']);x.fillRect(276,-42,92,92);dot(x,322,4,9,'#FFF6D8');dot(x,319,1.6,2,'rgba(200,190,190,.35)');dot(x,325,7,1.4,'rgba(200,190,190,.35)');x.globalAlpha=1}
  else{const sx=60+L.t*280,sy=-60+Math.pow(Math.abs(L.t-.35)*1.6,2)*80,a=.4+.6*Math.max(w,L.t);x.globalAlpha=a;x.fillStyle=rad(x,sx,sy,64,[0,al(lt(L.win,.2),.85)],[.2,al(L.win,.5)],[1,al(L.win,0)]);x.fillRect(sx-64,sy-64,128,128);dot(x,sx,sy,8,'#FFFBEA');x.globalAlpha=1}
  /* the hill it stands on, and others */
  for(const[y,c,s,h]of[[8,'#A9B4B0',.017,9],[24,'#A89E6E',.027,8],[46,'#B08A50',.038,7]]){x.beginPath();x.moveTo(-40,190);const f=q=>y+sin(q*s+y)*h;for(let q=-40;q<=440;q+=6)x.lineTo(q,f(q));x.lineTo(440,190);x.closePath();x.fillStyle=u(T(c));x.fill();
    if(y>8)for(let q=-40;q<440;q+=y>30?17:13)blobTree(x,q+R()*8,f(q)+4,(y>30?17:10)*(.8+R()*.5),LEAVES[R()*5|0],u,T,R)}}
function view(x,X,Y,w,h,L,v,warm){const T=land(L),R=R0('v'+v),lit=mix(L.amb,L.win,L.winA*.8),u=c=>SN.light.un(c,lit),C=skyOf(L,warm);x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();
  x.fillStyle=lin(x,0,Y,0,Y+h,[0,u(C[0])],[.55,u(C[1])],[1,u(C[2])]);x.fillRect(X,Y,w,h);
  if(L.lamp>.5){x.globalAlpha=L.lamp;for(let i=0;i<14;i++)dot(x,X+R()*w,Y+R()*h*.5,.35+R()*.35,'#FFF9E0');x.globalAlpha=1}
  const hill=(b,r,c,e)=>{x.fillStyle=u(T(c));x.beginPath();x.ellipse(X+w*r,Y+h*1.1,w*e,h*b,0,0,TAU);x.fill()};
  if(v==='living'){hill(.62,.1,'#B4B592',.6);hill(.5,.85,'#A8A068',.6);for(const[a,b,s,c]of[[.12,.74,20,3],[.34,.7,15,1],[.55,.72,17,4],[.95,.74,21,0]])blobTree(x,X+w*a,Y+h*b,s,LEAVES[c],u,T,R);hill(.3,.4,'#9CA062',.9);for(const[a,b,s,c]of[[.02,1,30,0],[.36,1.02,36,2],[.7,1.03,33,1],[1.02,1,30,3]])blobTree(x,X+w*a,Y+h*b,s,LEAVES[c],u,T,R)}
  else if(v==='loft1'){hill(.3,.3,'#B08A50',.8)}
  else{hill(.55,.2,'#B4B592',.7);hill(.4,.8,'#A8A068',.7);for(const[a,b,s,c]of[[.2,1.02,.6,0],[.62,.94,.46,2],[.96,1.06,.62,1]])blobTree(x,X+w*a,Y+h*b,h*s,LEAVES[c],u,T,R)}
  x.restore()}
function sky(x,S,L,clock=0){if(clock<NOW)SEEN.clear();NOW=clock;const w=Math.round(whole(S)*4)/4,k=Math.round(L.t*50)+'/'+w;
  if(!skyC){skyC=cv(SKY.w*SQ,SKY.h*SQ);skyKey='';const l=wins('living'),lf=wins('loft');cells=[{x:l[0].x,y:l[0].y,w:l[2].x+l[2].w-l[0].x,h:l[0].h,v:'living'},{...lf[0],v:'loft1'},{...lf[1],v:'loft2'},...wins('kitchen'),...wins('bath'),...wins('gallery')];let X=0,H=0;for(const c of cells){c.v=c.v||c.room;c.cx=X;X+=Math.ceil(c.w*2.4)+2;H=Math.max(H,c.h)}winC=cv(X,H*2.4)}
  if(k!==skyKey){skyKey=k;paintSky(L,w);const g=winC.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,winC.width,winC.height);for(const c of cells){g.setTransform(2.4,0,0,2.4,c.cx-c.x*2.4,-c.y*2.4);view(g,c.x,c.y,c.w,c.h,L,c.v,w)}}
  x.drawImage(skyC,SKY.x,SKY.y,SKY.w,SKY.h);
  const cl=s1('cloud',70,34,34,18,g=>{for(const[a,b,r]of[[-14,2,7],[-6,-3,9],[4,-5,10],[13,0,8],[20,3,5.6]])el(g,a*1.25,b*1.25,r*1.25,r,lin(g,0,-12,0,11,[0,'#FFFFFF'],[1,'#EDF0F4']))});x.globalAlpha=.85-.6*L.lamp;for(let i=0;i<3;i++){const q=((clock*1.4+i*190+70)%560)-80;SN.put(x,cl,q,-92+i*30,{sx:.8+i*.25,sy:.7+i*.2})}x.globalAlpha=1;
  for(const c of cells)x.drawImage(winC,c.cx,0,c.w*2.4,c.h*2.4,c.x,c.y,c.w,c.h)}

/* ================= furniture with a cold and a warm look ================= */
const s1=(k,w,h,ax,ay,f)=>SN.spr('villa/'+k,w,h,ax,ay,f);
const OP={sx:1,sy:1},SEEN=new Map();
const here=(S,id,X)=>come(warmth(S,id),id,X);     // 1 where the warmth has come
const two=(x,S,st,key,w,h,ax,ay,f)=>{const e=here(S,st.room,st.x);let m=SEEN.get(st.id);if(S.id==='still')m=null;else if(!m)SEEN.set(st.id,m={e,t:-9});else if(m.e!==e){m.e=e;m.t=NOW}
  const k=m?jump(m.t):1;OP.sx=OP.sy=k;SN.put(x,s1(key+e,w,h,ax,ay,e?g=>f(g,1):g=>f(g,0)),st.x,st.y,k===1?null:OP)};
const INK2='#6B4058', INKC='#6E7890', ln=w=>w?INK2:INKC;
/* one pillow, exactly in the middle */
function bed(x,w,d){const L=ln(w);contact(x,0,.6,35,5,.5);
  if(w){B(x,-30,-46,60,36,[13,13,2,2],OAK,{line:L,lw:1.05,tex:g=>K.fibres(g,-30,-46,60,36,R0('hb'),'h',.14)});inset(x,-24,-41,48,16,{col:OAK,r:5});for(const s of[-1,1])E(x,s*28.6,-46,2.6,2.6,OAK,{line:L,lw:.9})}
  else B(x,-30,-40,60,34,1,'#E3E9F0',{line:L,lw:1,light:.2,dark:.14});
  B(x,-28,-24,56,22,w?3:1,w?'#FBF1E2':'#F3F6FA',{line:L,lw:.95});
  const pil=(X,Y,W,H,c,r)=>{x.save();x.translate(X,Y);x.rotate(r);shape(x,`M${-W/2} ${-H/2+1}Q0 ${-H/2-1.4} ${W/2} ${-H/2+1}Q${W/2+1.4} 0 ${W/2} ${H/2-1}Q0 ${H/2+1.4} ${-W/2} ${H/2-1}Q${-W/2-1.4} 0 ${-W/2} ${-H/2+1}z`,-W/2,-H/2,W,H,{col:c,line:L,lw:.9,dark:.12});x.restore()};
  if(w){pil(-12,-27,23,12,'#FFF8EC',d?-.3:-.06);pil(12,-27,23,12,'#F4D9A8',d?.4:.08);if(!d)pil(1,-23.4,15,9.4,'#C0683F',.05)}else pil(d?-5:0,-26,24,11,'#FFFFFF',d?-.34:0);
  const c=w?'#C98A96':'#DCE4EE',top=d?-14:-19;
  if(d){const D='M-29 -5Q-27 -17 -17 -13Q-10 -19 -3 -13Q6 -20 13 -13Q21 -18 27 -10Q31 -4 27 -.6Q12 2 0 -.6Q-14 2.4 -29 -1z';if(w){x.save();x.clip(new Path2D(D));K.cloth(x,-31,-20,62,22,{pattern:'patch',step:7,rnd:R0('q')});x.restore();path(x,D,null,L,1.05)}else shape(x,D,-30,-20,60,20,{col:c,line:L,lw:1});K.folds(x,[[-18,-12,-22,-1,3],[-3,-13,-6,0,3],[13,-12,16,-1,3]],w?'#A9707A':'#9AA9C0',.5)}
  else if(w)K.cloth(x,-29,top,58,18.4,{pattern:'patch',step:7,flare:1.4,lw:1.05,line:L,turn:4,turnCol:'#FFF6E6',rnd:R0('q')});
  else{B(x,-29.6,top,59.2,18.6,.8,c,{line:L,lw:1,light:.35,dark:.14});B(x,-29.6,top,59.2,4.4,.6,'#FFFFFF',{line:L,lw:.8,under:0})}}
function wardrobe(x,w){const L=ln(w);contact(x,0,.6,26,4,.48);
  if(w){B(x,-22,-64,44,64,1.6,'#B98055',{line:L,lw:1.05,tex:g=>K.fibres(g,-22,-64,44,64,R0('wd'),'v',.14)});for(const s of[-1,1]){inset(x,s<0?-19.4:1.4,-60,18,54,{col:'#B98055',r:1.6})}path(x,'M0 -63V-2',null,al(L,.7),.7);
    /* handles: a ribbon, and a wooden horse's tail nobody asks about */
    HANDLES[0](x,-3.6,-30);HANDLES[1](x,6.4,-30);
    /* a hat, a box, a bag that will be needed some day */
    B(x,-19,-73,17,9,1,'#D3A97C',{line:L,lw:.8});path(x,'M-19 -69h17',null,'#F5E6CF',1);E(x,9,-65,9,2,'#7E9460',{line:L,lw:.8});E(x,9,-68.6,5,3.8,'#7E9460',{line:L,lw:.8})}
  else{B(x,-22,-64,44,64,.6,'#E6ECF3',{line:L,lw:1,light:.2,dark:.13});for(const a of[-7.4,7.4]){x.fillStyle='rgba(80,90,120,.36)';x.fillRect(a,-63,.5,62);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(a+.5,-63,.5,62)}path(x,'M-18 -4L4 -60h6L-12 -4z','rgba(255,255,255,.3)')}}
function fridge(x,w){const L=ln(w);contact(x,0,.6,16,3.4,.48);
  if(w){B(x,-13.5,-50,27,50,3,'#D9A04A',{line:L,lw:1.05,side:true});path(x,'M-13 -31H13',null,al(L,.8),.9);B(x,9.4,-46,1.8,11,.8,'#F5E6CF',{line:L,lw:.6,under:0});B(x,9.4,-28,1.8,14,.8,'#F5E6CF',{line:L,lw:.6,under:0});
    /* complaint No. 21 */
    x.save();x.translate(-2,-20);x.rotate(-.07);rr(x,-6,-6.4,12,14,.4,'#FFFDF4','#A98A78',.5);for(let i=0;i<4;i++)path(x,`M-4 ${-3+i*2.4}h${i===3?4:8}`,null,'#8C7BA8',.6);dot(x,0,-6,1.3,'#C9504A');x.restore();dot(x,-7,-40,1.6,'#5F8F93');heart(x,1,-41,1.8,'#C9504A');rr(x,-10,-46,6,4,.4,'#CFE0DD','#7E9A98',.4)}
  else{B(x,-13.5,-50,27,50,.5,'#E6ECF3',{line:L,lw:1,light:.2,dark:.13});x.fillStyle='rgba(80,90,120,.34)';x.fillRect(-13,-31.4,26,.5);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(-13,-30.9,26,.5);path(x,'M-10 -4L1 -47h4L-6 -4z','rgba(255,255,255,.35)');dot(x,9.6,-46,.8,'#8FE8EE')}}
/* cooking, boiling and washing are painted by stations.js; the front under it is ours */
const over=(kind,k,dy)=>(x,S,st,c)=>{const f=SN.stations.painted[kind];x.save();x.translate(st.x,st.y+dy);x.scale(k,k);x.translate(-st.x,-st.y);f(x,S,st,c,SN.stations.size[kind],true);x.restore()};
const under={stove:over('stove',.8,0),kettle:over('kettle',.96,-2),dish:over('dish',.86,-4.6)};
const facade=(kind,W)=>(x,S,st,c)=>{under[kind](x,S,st,c);two(x,S,st,'front/'+kind,W+4,36,W/2+2,32,(g,w)=>{g.save();g.translate(0,-231);
    front(g,-W/2,W,w);if(kind==='stove'){if(w){rr(g,-9,213,18,11,1.6,lin(g,0,213,0,224,[0,'#5E3A38'],[1,'#8E5A44']),'#4E3038',.7);path(g,'M-6 222L1 214h3L-3 222z','rgba(255,240,210,.3)')}else{g.fillStyle='rgba(70,82,104,.85)';g.fillRect(-W/2+1,200.6,W-2,1.4);dot(g,8,206,.7,'#F09A8A')}}g.restore()})};
/* the fire. Cold: a black slot with six white stones in a row */
function hearth(x,w){const L=ln(w);
  if(w){contact(x,0,1,34,4.4,.5);const d='M-17 -2V-26Q-17 -40 0 -40Q17 -40 17 -26V-2z';for(let i=0;i<9;i++){const a=Math.PI*(1+(i+.5)/9);x.save();x.translate(cos(a)*19.4,-25+sin(a)*17.8);x.rotate(a+1.57);B(x,-3.2,-3.2,6.4,6,.6,i===4?MUST:'#D9967A',{lw:.7,line:L});x.restore()}for(const s of[-1,1])for(let i=0;i<4;i++)B(x,s*20-3.2,-24+i*5.6,6.4,5.4,.6,i%2?'#C98468':'#D9967A',{lw:.7,line:L});
    path(x,d,lin(x,0,-40,0,0,[0,'#2E1A2A'],[.6,'#4A2630'],[1,'#7A3E34']),L,1);for(const[a,b,r]of[[-6,-5,.12],[5,-5,-.12],[0,-9,.02]]){x.save();x.translate(a,b);x.rotate(r);B(x,-9,-2.6,18,5,2.2,'#8E5A38',{lw:.7,line:L});E(x,9,0,2,2.5,'#E3BE8A',{lw:.6,line:L});x.restore()}B(x,-29,-3,58,4,1,'#B9A08E',{line:L,lw:.8})}
  else{x.save();x.translate(0,1);soft(x,rd(-24,-28,48,20,.6),'#3a1238',2,.2);x.restore();rr(x,-24,-28,48,20,.6,lin(x,0,-28,0,-8,[0,'#3E4860'],[.7,'#586480'],[1,'#7885A0']),L,1);path(x,'M-20 -9L-6 -27h9L-11 -9z','rgba(255,255,255,.13)');for(let i=0;i<6;i++)E(x,-17.5+i*7,-10.6,3,2.1,'#F0F4F8',{lw:.5,line:L});block(x,-29,-2.4,58,3,'#DDE4EC',{lw:.5})}}
const flame=()=>s1('flame',14,20,7,18,g=>{path(g,'M0 0C-6 0 -6 -6 -3 -9C-3 -6 -1 -7 -1.4 -10C-1.6 -13 1 -15 1 -17C5 -12 6.4 -8 5.4 -4C5 -1 3 0 0 0z',lin(g,0,-17,0,0,[0,'#F6A04A'],[.6,'#F9BC5A'],[1,'#E9703C']));path(g,'M0 0C-3 0 -3 -3.6 -1 -6C0 -4 2 -6 1.6 -9C4 -6 3.6 0 0 0z','#FFF0B4')});
const burning=S=>{const f=S.st&&S.st.fireplace;if(f&&(f.lit||f.state==='lit'))return 1;return S.id==='still'&&warmth(S,'living')>.9?1:0};
/* the front door: a slab with a slit. Then rust red, with a wreath */
function door(x,w,open){const L=ln(w);contact(x,0,.4,20,3,.4);B(x,-17,-62,34,62,w?[3,3,0,0]:.6,w?'#F0DEC2':'#EEF2F6',{line:L,lw:.95,dark:.14});
  if(open){rr(x,-14,-59,28,58.4,1,lin(x,0,-59,0,0,[0,'#C9DCE6'],[.55,'#F3E3C0'],[1,'#C9A878']),L,.9);tree(x,3,-6,20,R0('dt'),{col:LEAVES[0],leaf:.8});path(x,'M-14 -1L-4 -14H6L14 -1z','#DADDE0');shape(x,'M-14 -59L-23 -56V3L-14 -.6z',-23,-59,9,62,{col:w?RUST:'#D5DDE7',side:true,line:L,lw:.9});return}
  if(w){B(x,-14,-59,28,58.4,[2,2,0,0],RUST,{line:L,lw:.95,tex:g=>K.fibres(g,-14,-59,28,59,R0('do'),'v',.14)});for(const a of[-10,1.2])inset(x,a,-20,8.8,15,{col:RUST});rr(x,-9,-55,18,9,1.4,lin(x,0,-55,0,-46,[0,'#CFE6EE'],[1,'#F4EBD0']),L,.7);
    const R=R0('wr');for(let i=0;i<34;i++){const a=i/34*TAU;K.leaf(x,cos(a)*7,-34+sin(a)*7,5,3.2,{rot:a+1.2+R(),col:LEAVES[i%5],lw:.4})}for(let i=0;i<7;i++){const a=i*.9;dot(x,cos(a)*7,-34+sin(a)*7,1.1,'#A83A3A')}HANDLES[0](x,0,-27);E(x,10.6,-28,1.7,1.7,'#F2C777',{lw:.6,line:L})}
  else{B(x,-14,-59,28,58.4,.4,'#DFE6EE',{line:L,lw:.9,light:.2,dark:.12});rr(x,6.6,-54,3,48,.6,lin(x,0,-54,0,-6,[0,'#A9C3D3'],[1,'#D3E0E8']),'#8995A8',.5)}}
/* things that belong to nobody's list, for scenes: with warm = 1 and no outlines, everything stands in its place */
const FAKE={state:'full'};
/* a candle that was meant for a cushion's or a picture's place stands on the nearest thing that holds a candle (villa.js, candle) */
const CAN={type:'station',k:'slot'};
const slot=(x,S,st,c)=>{const e=COSY[st.id];if(!e)return false;const k=e.k||(st.v==='candle'&&e.v!=='candle'?.9:0);if(!k)return false;if(st.v==='candle'&&e.candle){CAN.id=st.id;CAN.v=st.v;CAN.state=st.state;CAN.x=e.candle[0];CAN.y=e.candle[1];st=CAN}x.save();x.translate(st.x,st.y);x.scale(k,k);x.translate(-st.x,-st.y);SN.stations.painted.slot(x,S,st,c);x.restore()};
const COSY={};for(const e of P.cosy)COSY['cosy_'+e.id]=e;
const station={
  bed:(x,S,st)=>two(x,S,st,st.dirty?'bedD':'bed',72,64,36,55,(g,w)=>bed(g,w,st.dirty)),
  wardrobe:(x,S,st)=>two(x,S,st,'wardrobe',56,86,28,78,wardrobe),
  fridge:(x,S,st)=>st.open?false:two(x,S,st,'fridge',36,60,18,54,fridge),
  stove:facade('stove',29),kettle:facade('kettle',28),dish:facade('dish',38),slot,
  door:(x,S,st)=>two(x,S,st,st.open||st.state==='open'?'doorO':'door',50,74,28,67,(g,w)=>door(g,w,st.open||st.state==='open')),
  /* laid for nobody. As soon as somebody eats, or the room thaws, the usual table with its cloth */
  table(x,S,st){if(here(S,'living',st.x)>.5||st.recipe||st.state&&st.state!=='idle')return false;SN.put(x,s1('table',78,40,39,34,g=>{contact(g,0,.6,33,4.6,.45);shape(g,'M-3 -20h6l1.4 17q8 .4 9 3.4h-26.8q1 -3 9 -3.4z',-13,-20,26,21,{col:'#D3DBE5',side:true,lw:.9,line:INKC});el(g,0,-20.6,31,6.4,'#B9C4D2',INKC,.9);el(g,0,-22.4,31,6.4,lin(g,-31,0,31,0,[0,'#FFFFFF'],[.4,'#EEF2F7'],[1,'#D3DCE7']),INKC,.95);path(g,'M-18 -23.4q8 -3 20 -3',null,'rgba(255,255,255,.95)',1.2);for(const q of[-14,14]){el(g,q,-22.6,6.4,1.7,'#FFFFFF','#A9B5C4',.45)}}),st.x,st.y)},
  fireplace(x,S,st,c){two(x,S,st,'hearth',72,52,36,46,hearth);const f=burning(S);if(!f)return;const w=here(S,'living',38)>.5,Y=st.y-(w?6:9),g=flame(),n=w?3:5;for(let i=0;i<n;i++)SN.put(x,g,st.x+(i-(n-1)/2)*(w?8:8.4),Y,{sx:(w?1:.6)*(1+.12*sin(c*8+i*2))*(i%2?-1:1),sy:(w?(i===1?1.7:1.2):.8)*(1+.14*sin(c*11+i*1.7)),rot:.07*sin(c*6+i)})}};

/* ================= hedge: squared with a ruler ================= */
const props=[];
for(const[i,h]of P.hedge.entries())props.push({id:'hedge'+i,x:h.x,y:h.y+3,z:h.y+3,w:60,h:36,ax:30,ay:30,paint(x){contact(x,0,1,30,4,.42);K.bush(x,-26,-24,52,25,{square:true,col:'#7C8C58',step:3.6,rnd:R0('hg'+i),shadow:false,line:'#4E5A3C',lw:.8});
  /* one twig has got away */if(i===2){path(x,'M9 -23q1 -4 3 -5',null,'#5E6A44',.8);K.leaf(x,12,-28,4,2.6,{rot:-.6,col:'#A9B46A'});K.leaf(x,10.4,-25.6,3,2,{rot:-2.4,col:'#A9B46A'})}}});

/* ================= small living things (at most 12) ================= */
function live(x,S,clock){warmLayer(x,S);const low=SN.render.low,W=whole(S),L=SN.light.at(S.tod);
  /* 1 the staircase stands before all rooms, so it lies over both pictures */
  SN.put(x,W>.5?s1('stair1',52,370,26,352,g=>{g.translate(-ST.x,-ST.bot);stair(g,1)}):s1('stair0',52,370,26,352,g=>{g.translate(-ST.x,-ST.bot);stair(g,0)}),ST.x,ST.bot);
  /* in scenes nobody has carried the things in: they are simply there */
  if(S.id==='still'&&!S.st.cosy_rug1)for(const e of P.cosy)if(warmth(S,e.room)>.9){FAKE.id='cosy_'+e.id;FAKE.v=e.v;FAKE.x=e.x;FAKE.y=e.y;FAKE.room=e.room;if(slot(x,S,FAKE,clock)===false)SN.stations.painted.slot(x,S,FAKE,clock)}
  /* 2 birds: one, for the look of it. With every warm room another one comes */
  const n=1+Math.floor(W*4.2),bd=s1('bird',12,10,6,9,g=>{path(g,'M-1 -1v1.4M1 -1v1.4',null,'#8E5A3C',.5);E(g,0,-3.6,3.6,2.8,'#7E8AA0',{lw:.5});E(g,2.6,-6,2,1.9,'#8E9AB0',{lw:.5});path(g,'M4.4 -6l2 .5 -2 .5z','#E3A93B');dot(g,3.2,-6.3,.4,'#3a2038');path(g,'M-3 -4L-6 -2.6 -3 -2.6z','#66728A')});
  for(let i=0;i<n;i++){const a=[72,82,96,300,311][i]+sin(clock*.2+i*3)*2,h=Math.max(0,sin(clock*1.9+i*2.1)-.86)*9;SN.put(x,bd,a,32.4-h,{sx:sin(clock*.2+i*3+1.4)>0?1:-1,sy:1})}
  /* 3 the clock on the mantel is painted; its pendulum would only disturb */
  if(low>0)return;
  /* 4 smoke, once somebody has lit the fire */
  if(burning(S)){const sm=s1('smoke',16,16,8,8,g=>{g.fillStyle=rad(g,0,0,8,[0,'rgba(255,252,246,.65)'],[1,'rgba(255,252,246,0)']);g.fillRect(-8,-8,16,16)});for(let i=0;i<5;i++){const u=(clock*.12+i/5)%1;SN.put(x,sm,38+u*20+sin(clock*.7+i)*2,86-u*56,{sx:.6+u*1.6,sy:.6+u*1.4,a:sin(u*3.14)*.75})}}
  /* 5 leaves: they fall on the lawn whatever anybody says, and lie on the water */
  const lf=i=>s1('leaf'+i%5,9,7,4.5,3.5,g=>leafy(g,0,0,3.2,LEAVES[i%5],0));
  for(let i=0;i<5;i++){const u=(clock*.05+i*.23)%1,X=-6+((i*83)%64)+sin(clock*.9+i*2)*9,Y=30+u*130;SN.put(x,lf(i),X,Y,{rot:clock*.8+i,sx:.5+.5*Math.abs(sin(clock*1.3+i)),a:Math.min(1,(1-u)*5,u*6)})}
  for(let i=0;i<4;i++){const u=(clock*.07+i*.27)%1,X=30+i*104+sin(clock+i*2)*10;SN.put(x,lf(i+2),X,526+u*70,{rot:clock*.9+i,sx:.5+.5*Math.abs(sin(clock*1.2+i)),a:Math.min(1,(1-u)*5,u*6)})}
  for(let i=0;i<4+W*7;i++){const X=((i*97+clock*1.1)%470)-35,Y=618+((i*37)%46);if(X>206&&X<262)continue;SN.put(x,lf(i),X,Y+sin(clock*.6+i)*.6,{rot:i+sin(clock*.2+i)*.3,sy:.6,sx:1})}
  /* 6 steam over a bath somebody wants to stay in */
  const wb=warmth(S,'bath');if(wb>.3){const sm=s1('steam',16,16,8,8,g=>{g.fillStyle=rad(g,0,0,8,[0,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']);g.fillRect(-8,-8,16,16)});for(let i=0;i<3;i++){const u=(clock*.16+i/3)%1;SN.put(x,sm,272+i*10+sin(clock*.8+i*2)*3,304-u*22,{sx:.5+u*.7,sy:.6+u*.8,a:sin(u*3.14)*.5*wb})}}}

/* ================= light ================= */
/* The base lamp values of the layout are kept here; lightKey() runs before the light map is painted */
const LAMPS=P.lamps.map(o=>({r:o.r,x:o.x,y:o.floor[1],slot:o.x===178?'cosy_lamp1':o.x===163?'cosy_lamp2':o.x===22?'cosy_lamp3':null})), q5=v=>Math.round(v*5)/5;
const lampThere=(S,id,room)=>{const s=S.st&&S.st[id];return s?s.state!=='empty':S.id==='still'&&warmth(S,room)>.9};
function lightKey(S){let k='w';for(const id of IDS)k+=Math.round(warmth(S,id)*20)+',';P.lamps.forEach((o,i)=>{const b=LAMPS[i],w=q5(warmth(S,o.room)),on=w>.1&&(!b.slot||lampThere(S,b.slot,o.room));o.x=on?b.x:-900;o.r=on?b.r*(.42+.66*w):8;
    /* the pool on the floor sinks through it when the room is cold */o.floor[1]=b.y+(1-w)*(1-w)*170+(on?0:300);o.low=!on;o.col=mix('#9DB8E6','#FF9A45',w);o.g=on?24+w*26:8;k+=on?1:0});return k}
/* a cold room is lit evenly, from nowhere, in blue: you see everything and want to sit nowhere */
const memo=new Map();
function amb(r,S,L){if(r.out)return null;const w=Math.round(warmth(S,r.id)*20)/20,s=S.rooms[r.id],dark=s&&s.lit?0:Math.round((S.dark||0)*20)/20,rain=Math.round((S.rain||0)*10)/10,k=L.t+'/'+w+'/'+dark+'/'+rain;let c=memo.get(k);if(c)return c;
  const cool=mix(mix(L.amb,'#E9F0FB',.62),'#9FB1DA',L.lamp*.62),warm=mix(L.amb,L.lamp>.5?'#D9A08C':'#FFEFD9',L.lamp>.5?.26*(L.lamp-.5)*2:.4*(1-L.lamp*2));c=mix(cool,warm,w);if(rain)c=mix(c,'#8f97b4',rain*.4);if(dark)c=mix(c,'#575694',dark*.9);if(memo.size>600)memo.clear();memo.set(k,c);return c}
const BU={loft:string(null,GAR.loft,9),living:string(null,GAR.living,7),gallery:string(null,GAR.gallery,8)};
/* each warm room lies in the pool, upside down and a little out of breath */
const POOL={gallery:[4,611,392,17],living:[4,630,204,17],kitchen:[260,630,136,8],bath:[260,640,136,8],loft:[60,649,336,14]};
const mirror=id=>s1('pool/'+id,POOL[id][2]+20,POOL[id][3]+12,10,6,g=>{const[,,w,h]=POOL[id],R=R0('mi'+id),n=Math.round(w/34);
  g.fillStyle=lin(g,0,-4,0,h+4,[0,'rgba(255,140,50,0)'],[.25,'rgba(255,140,50,.42)'],[.7,'rgba(255,140,50,.26)'],[1,'rgba(255,140,50,0)']);g.fillRect(0,-5,w,h+10);
  /* lit windows, broken by the ripples */
  for(let i=0;i<n;i++){const c=(i+.5)*w/n;for(let y=0;y<h;y+=2.6){const e=y/h,k=w/n*(.3-e*.07),o=(R()-.5)*4.4;for(const[q,a]of[[1.25,.2],[1,.3],[.7,.4]])el(g,c+o,y+.6,k*q,1.5*q,`rgba(255,${190-e*30|0},${104-e*40|0},${a*(1-e*.4)})`)}}});
function pool(x,S,L,clock){for(const id of IDS){const w=warmth(S,id);if(w<.06||S.rooms[id].lamp===0)continue;const p=POOL[id],m=mirror(id),Y=p[1]+.5*sin(clock*1.1+p[1]),X=p[0]+.8*sin(clock*.7+p[1]);x.globalAlpha=Math.min(1,Math.pow(w,1.4)*(.4+.6*L.lamp)*(1-(S.dark||0)*.8)*(.93+.07*sin(clock*1.7+p[1])));
    SN.putIn(x,m,X,Y,-40,600,211,672);SN.putIn(x,m,X,Y,257,600,440,672)}
  /* the slabs across the water stay stone */x.globalAlpha=1}
function glow(x,S,L,clock){if(S.phase==='over')return;pool(x,S,L,clock);const lamp=L.lamp*(1-(S.dark||0));
  if(lamp>.05){const g=K.glow(7,'#FFB45E');
    for(const id in BU){const w=warmth(S,id);if(w<.05||S.rooms[id].lamp===0)continue;const f=FROM[id],far=FAR[id];BU[id].forEach((p,i)=>{const a=lamp*share(w,Math.abs(p[0]-f)/far)*(.75+.2*sin(clock*2+i*1.7));if(a<.03)return;x.globalAlpha=a;SN.put(x,g,p[0],p[1]+2.8)})}
    /* a cold lamp gives light and nothing else */
    LAMPS.forEach((b,i)=>{const o=P.lamps[i],w=warmth(S,o.room);if(w>.1||S.rooms[o.room].lamp===0||b.slot&&!lampThere(S,b.slot,o.room))return;x.globalAlpha=lamp*.55;SN.put(x,K.glow(42,'#A9C8FF'),b.x,o.y);x.globalAlpha=lamp*.8;SN.put(x,K.glow(12,'#F4F9FF'),b.x,o.y)});
    /* lights in the lawn, and in the water under them */
    const q=K.glow(17,'#FFC774');x.globalAlpha=lamp*.85;for(const a of LAWN){SN.put(x,q,a,539);SN.put(x,q,a,618)}
    
    x.globalAlpha=1}}

/* between two floors Quiet goes through the pipe: he sinks into one landing and comes out of the next */
const FLOORS=[150,250,346,470,512],AT={y:0,k:1};
function lift(t){if(t.who!=='robot'||Math.abs(t.x-ST.x)>9)return null;let b=FLOORS[0];for(const y of FLOORS)if(Math.abs(y-t.y)<Math.abs(b-t.y))b=y;AT.y=b;AT.k=1-SN.clamp((Math.abs(b-t.y)-3)/14,0,1);return AT}

SN.places.villa.art={lift,parts,props,baseTiles,sky,live,glow,amb,lightKey,station,
  base(x,opt){for(const f of cold){x.save();f(x,opt);x.restore()}},
  fireOn:burning,
  drop(){if(skyC){skyC.width=winC.width=0;skyC=winC=null}SEEN.clear();free()},
  bytes(){return(skyC?(skyC.width*skyC.height+winC.width*winC.height)*4:0)+(WARM?WARM.c.width*WARM.c.height*8+Object.values(WARM.ob).flat().reduce((a,o)=>a+(o.c?o.c.width*o.c.height*4:0),0):0)}};
/* Jokes in the scenery
   Loft: a ball on a cube, with a label; the blind is down by exactly a quarter. Later the slippers do not match.
   Stairs: the vacuum cleaner does not take them; it takes the pipe.
   Kitchen: nobody can find the handles. Everybody then adds one: a bow, a wooden spoon, a coat button, a cup's ear.
   Living room: six white stones instead of a fire; the sofa is patched on the arm; the mantel clock is never wound.
   Bath: The Towel, under glass, with a label. Later it hangs with the others and has a paw print on it.
   Gallery: two white pictures of nothing become a pancake with a face and Tree Number Two behind a princess;
   the coffee machine is an exhibit; the bust gets a hat and a moustache; the white sculpture by the door is a coat.
   Outside: one twig of the third bush has got away; one pigeon on the roof, and one more for every warm room. */
})(globalThis.SN=globalThis.SN||{});
