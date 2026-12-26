/* Four small games: flip (pancakes), lullaby (stars on strings), seek (hide and seek), photo (say cheese).

   SN.mini.open(id,opts,done)    done({score:0..1,...}) is called exactly once; "Skip" ends it with what there is
     flip     {n:3}              -> {score,golden,n}
     lullaby  {notes:16}         -> {score,hits}         a missed note plays softly by itself
     seek     {n:4}              -> {score,found,n}      the board is the house as it stands (SN.flow.S)
     photo    {who:[...],place}  -> {score,blinked}      blinked = who spoiled the best shot, null = nobody
   SN.mini.hint()                [x,y] in css px of the stage: where a thumb should press at this moment, or null (tests)
   SN.mini.id, SN.mini.close()

   Nothing can be lost here. The clock of the day stands still meanwhile. Without the day's clock (S.relaxed)
   the windows are wider. Every game is a table {how, init, step(dt), draw(x), tap(X,Y), hint()}, drawn in units:
   the stage is 400 wide and G.h high. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape}=K,{dk,lt,mix,alpha:al,clamp,lerp}=SN,INK=SN.INK,TAU=Math.PI*2,{sin,cos,min,max,abs,PI}=Math,L=()=>SN.scene.lib,S0=()=>SN.scene.sets;
SN.text({
'mini.skip':['Пропустить','Skip'],
'mini.flip.how':['Кольцо стало золотым — жмите!','Tap when the ring turns gold!'],
'mini.lullaby.how':['Ловите звёзды в лунном свете','Catch the stars in the moonlight'],
'mini.seek.how':['Кто-то хихикает. Где?','Somebody is giggling. Where?'],
'mini.seek.all':['Нашлись все. Требуют реванша.','Found, every one. They demand a rematch.'],
'mini.seek.some':['Остальным надоело сидеть тихо.','The rest got tired of being quiet.'],
'mini.photo.how':['Снимайте, когда никто не моргает','Shoot when nobody is blinking'],
'mini.photo.left':['Снимков: {n}','Shots left: {n}']});
const word=(k,v)=>SN.t(k,v),lines=k=>SN.lines(k),fx=(n,o)=>SN.audio.fx(n,o);
const spr=(k,w,h,ax,ay,f,q)=>SN.spr('mini/'+k,w,h,ax,ay,f,q);
const N=(a,b,t)=>clamp((t-a)/(b-a),0,1),mix3=(a,b,c,u)=>u<.5?mix(a,b,u*2):mix(b,c,u*2-1);
let G=null;const GAMES={};

/* ================= pancakes ================= */
const BATTER='#F6DFA0',GOLD='#F0B04E',BURNT='#7E4A30';
/* a rocket, a country, Rex, a cat, a cloud, a sock: the order of mini.flip.odd. Radius about 60 */
const ODD=['M0 -66C20 -50 24 -26 22 4L42 28V46L20 36Q0 44 -20 36L-42 46V28L-22 4C-24 -26 -20 -50 0 -66z',
 'M-54 -20C-46 -44 -24 -34 -14 -48C4 -60 14 -38 34 -44C58 -46 52 -18 62 -4C68 18 42 18 40 34C30 54 14 34 2 46C-14 60 -20 38 -34 40C-54 38 -44 18 -58 8C-66 -2 -58 -10 -54 -20z',
 'M-34 -46C-20 -62 24 -60 36 -44C44 -30 40 -14 42 -2C62 -14 66 6 52 14C38 24 14 20 0 10C-14 20 -38 24 -52 14C-66 6 -62 -14 -42 -2C-40 -16 -44 -30 -34 -46zM-24 24C-10 34 10 34 24 24C26 48 12 58 0 58C-12 58 -26 48 -24 24z',
 'M-44 -58L-22 -38Q0 -46 22 -38L44 -58C52 -36 52 -14 48 4C44 34 22 46 0 46C-22 46 -44 34 -48 4C-52 -14 -52 -36 -44 -58z',
 'M-40 26C-66 24 -66 -6 -42 -8C-44 -36 -10 -44 0 -26C16 -48 50 -34 44 -8C68 -8 66 24 42 26C28 40 14 28 0 34C-14 40 -28 36 -40 26z',
 'M-26 -60H16V-4C18 10 46 12 52 30C54 50 30 54 10 50C-14 46 -30 34 -28 10z'];
const ROUND='M-58 0C-60 -34 -34 -56 0 -57C36 -58 60 -32 58 2C58 36 32 57 -2 57C-36 56 -58 34 -58 0z';
const cakeArt=(d,c)=>g=>{g.save();g.translate(0,5);path(g,d,'rgba(58,18,56,.3)');g.restore();shape(g,d,-60,-60,120,120,{col:c,ink:1,lw:2.6,fill:rad(g,-12,-16,84,[0,lt(c,.4)],[.55,c],[.86,dk(c,.1)],[1,dk(c,.34)]),tex(){const R=SN.rng(d.length);for(let i=0;i<46;i++){const a=R()*TAU,q=Math.sqrt(R())*54,r=1.6+R()*3.4;el(g,cos(a)*q,sin(a)*q,r,r*.8,al(R()<.6?dk(c,.45):lt(c,.6),.28))}}})};
GAMES.flip={how:'mini.flip.how',
  init(){const g=this;g.n=G.o.n||3;g.i=0;g.gold=0;g.done=[];g.cy=G.h-Math.max(172,G.h*.27);g.next();
    const vil=G.place==='villa',who=vil?'violetta':'gloria';g.who=who;G.paint(x=>{const y=g.cy-150;x.save();x.scale(1,1);const z=2.4;
      if(vil)K.concrete(x,0,0,400,y,{col:'#F1E6D8'});else{x.save();x.scale(z,z);K.wall(x,0,0,400/z,y/z,{col:'#F2C3A4',motif:'dot',rail:0,skirt:0,rnd:SN.rng(3)});K.tiles(x,0,y/z-34,400/z,34,{flat:true,size:9,col:'#F6EBDD',col2:'#EAD2BC',rnd:SN.rng(4)});x.restore()}
      L().at(x,28,30,z,q=>L().win(q,0,0,44,min(44,y/z-46),()=>{const c=vil?'#D9803A':'#F0BCCB';q.fillStyle=lin(q,0,0,0,44,[0,'#9FD8EA'],[1,'#FDEEC8']);q.fillRect(0,0,44,46);S0().trees(q,[[14,46,16],[36,48,19]],c)},{curtain:vil?'#C4683F':'#EC819C'}));
      L().at(x,286,max(26,G.top-34),z,q=>{K.box(q,0,22,40,3,{col:'#B98255',r:.6});for(const[a,n]of[[6,'flour'],[20,'milk'],[33,'berries']])L().item(q,n,a,21.4,.62)});
      /* the stove */x.fillStyle=lin(x,0,y,0,G.h,[0,'#E9E4EC'],[.05,'#C9C3D3'],[1,'#8E87A2']);x.fillRect(0,y,400,G.h-y);x.fillStyle='rgba(255,255,255,.9)';x.fillRect(0,y,400,3);soft(x,`M0 ${y-3}H400`,'#3a1238',7,.3);for(const[X,r]of[[200,150]]){el(x,X,g.cy+8,r,r*.98,rad(x,X,g.cy,r,[0,'#4A3E5E'],[.8,'#5E5374'],[1,'#4A3E5E']),INK,3);for(const q of[.96,.8])el(x,X,g.cy+8,r*q,r*q*.98,null,'rgba(255,150,80,.7)',5)}
      /* the pan, heavy and black */L().at(x,200,g.cy,1,q=>{q.save();q.rotate(-.5);shape(q,rd(118,-17,170,34,15),118,-17,170,34,{col:'#8E5434',ink:1,lw:3,tex(){K.fibres(q,118,-17,170,34,SN.rng(3),'h',.16)}});K.metal(q,120,-13,30,26,{col:'#6E6A84',r:4,ink:1,lw:2.4});q.restore();el(q,0,7,136,136,'rgba(43,16,48,.5)');el(q,0,0,134,134,rad(q,-40,-50,230,[0,'#7E7A96'],[.6,'#4B4662'],[1,'#2E2844']),INK,3.4);el(q,0,0,116,116,rad(q,-30,-40,190,[0,'#5E5976'],[.7,'#3E3854'],[1,'#2E2844']),'rgba(20,10,30,.7)',2);path(q,'M-104 -46A114 114 0 0 1 -30 -110',null,'rgba(255,255,255,.4)',5)});x.restore()})},
  next(){this.t=0;this.st='wait';this.close=G&&G.slow?2.6:2;this.win=G&&G.slow?.8:.56;this.odd=null;this.fly=0},
  phase(){return this.t-this.close},                                     // 0 = the best moment
  step(dt){const g=this;if(g.end){if((g.end+=dt)>2.1)G.finish();return}g.t+=dt;if(g.st==='wait'&&g.phase()>g.win/2+.5)g.flip(false);
    if(g.st==='fly'){g.fly+=dt/.85;if(g.fly>=1){g.st='rest';g.rest=0;fx('plate',{v:.7});G.shake=.2;if(!g.odd)for(let i=0;i<8;i++)G.spark(200+cos(i*.8)*70,g.cy+sin(i*.8)*62)}}
    else if(g.st==='rest'&&(g.rest+=dt)>1.5){g.done.push(g.odd==null?-1:g.odd);g.i++;if(g.i>=g.n){g.st='all';g.end=.01;fx(g.gold?'win':'plate')}else g.next()}},
  flip(ok){const g=this;g.st='fly';g.fly=0;g.late=g.phase()>0;fx('stoveready',{v:.4});fx('fabric');if(ok){g.gold++;G.say(lines('mini.flip.good')[(g.i+G.seed)%3].text);G.word('+2',200,g.cy-130)}else{g.odd=(g.i*2+G.seed)%6;if(g.late)fx('burn',{v:.5});G.say(g.i===0?word('mini.flip.first'):lines('mini.flip.odd')[g.odd].text)}},
  tap(){if(this.st==='wait'&&this.t>.35)this.flip(abs(this.phase())<=this.win/2+.03)},
  hint(){return this.st==='wait'&&abs(this.phase())<.1?[200,this.cy]:null},result(){return{score:this.gold/this.n,golden:this.gold,n:this.n}},
  draw(x){const g=this,y=g.cy-150,T=G.t,k=clamp((y-70)/62/1.16,2,3.6),R=g.st==='rest'||g.end;
    x.save();x.beginPath();x.rect(0,0,400,y);x.clip();SN.cast.draw(x,'dasha',118,y+k*13,{k,t:T,anim:'idle',face:R?(g.odd!=null?'laugh':'proud'):g.st==='fly'?'o':'smile',look:[.5,g.st==='fly'?-.4:1],outfit:{hat:null}});SN.cast.draw(x,g.who,280,y+k*13,{k,t:T,dir:-1,anim:g.st==='fly'?'cheer':'idle',face:R?(g.odd!=null?'worry':'joy'):g.st==='fly'?'o':'think',look:[-.5,1]});x.restore();x.fillStyle='rgba(255,255,255,.95)';x.fillRect(0,y-1,400,4);
    /* finished ones wait on a plate */for(let i=0;i<g.n;i++){const X=48+i*0,Y=G.h-44;if(i===0){SN.put(x,spr('plate',120,60,60,32,q=>{contact(q,0,4,52,15,.4);el(q,0,0,48,17,rad(q,-10,-6,70,[0,'#fff'],[1,'#D9D3E4']),INK,2);el(q,0,-1,33,10.5,null,'#C9BFD6',1.6)}),66,Y)}if(i<g.done.length){const d=g.done[i];SN.put(x,cakeS(d<0?ROUND:ODD[d],d<0?GOLD:mix(GOLD,BURNT,.35),d),66+(i%2?4:-3),Y-7-i*8,{sx:.56,sy:.2,rot:d<0?0:.1})}}
    if(g.end)return;const f=g.st==='fly'?g.fly:0,q=N(0,g.close,g.t),grow=SN.ease.out(N(0,.6,g.t)),jump=sin(f*PI)*Math.min(230,g.cy-60),half=f<.5?0:1,sq=g.st==='fly'?abs(cos(f*PI*3)):1;
    /* the ring: far, near, gold */if(g.st==='wait'&&g.t>.15){const p=g.phase(),r=58+max(0,-p/g.close)*78-(p>0?p*16:0),hot=abs(p)<=g.win/2;x.lineWidth=hot?13:8;x.strokeStyle='rgba(43,16,48,.45)';x.beginPath();x.arc(200,g.cy,r+3,0,TAU);x.stroke();x.lineWidth=hot?9:5;x.strokeStyle=hot?'#FFD24A':p>0?'#E4574D':'#FFF6E6';x.stroke();if(hot){x.save();x.globalCompositeOperation='screen';x.globalAlpha=.7;SN.put(x,K.glow(64,'#FFC94E'),200,g.cy,{sx:2.1,sy:2.1});x.restore()}}
    const col=half||g.st==='rest'?(g.odd==null?GOLD:g.late?mix(GOLD,BURNT,.6):mix(BATTER,GOLD,.5)):BATTER,d=(half||g.st==='rest')&&g.odd!=null?ODD[g.odd]:ROUND;
    if(f)el(x,200,g.cy+6,58*(1-f*(1-f)*1.6),50*(1-f*(1-f)*1.6),'rgba(20,6,30,.35)');const s=cakeS(d,col,d===ROUND?'r':g.odd);SN.put(x,s,200,g.cy-jump,{sx:grow*(1+.03*sin(T*7)*(1-f)),sy:grow*max(.12,sq),rot:f*2.2});
    if(g.st==='wait')for(let i=0;i<7;i++){const u=(T*1.3+i*.37)%1,a=i*2.4+Math.floor(T*1.3+i*.37);el(x,200+cos(a)*36*grow,g.cy+sin(a)*32*grow,2+u*3,1.6+u*2.6,null,`rgba(150,90,40,${.5*(1-u)})`,1.2)}
    if(g.st==='rest'&&g.odd==null&&d===ROUND){for(const s of[-1,1])path(x,`M${200+s*20-6} ${g.cy-8}q6 -8 12 0`,null,'#8E5430',3);path(x,`M188 ${g.cy+10}q12 11 24 0`,null,'#8E5430',3)}
    if(g.st==='rest'&&g.odd===2){for(const s of[-1,1])el(x,200+s*15,g.cy-22,3,3.6,'#6E3E28')}if(g.st==='rest'&&g.odd===3){for(const s of[-1,1])path(x,`M${200+s*20-7} ${g.cy-10}h14`,null,'#6E3E28',3.4);path(x,`M190 ${g.cy+18}q10 -9 20 0`,null,'#6E3E28',3)}
    if(g.st==='rest'&&g.odd===0)el(x,200,g.cy-22,10,10,'#BFE6F0','#6E3E28',3);if(g.st==='rest'&&g.odd===5)for(let i=0;i<4;i++)path(x,`M172 ${g.cy-48+i*13}h42`,null,'rgba(150,84,30,.45)',4);
    if(g.st==='rest'&&g.late&&g.odd!=null)for(let i=0;i<3;i++)L().puff(x,180+i*22,g.cy-20-g.rest*50-i*8,N(0,1.4,g.rest-i*.12),1.3,'110,96,120')}};
const cakeS=(d,c,k)=>spr('cake'+k+c,136,146,68,72,cakeArt(d,c),2.6);

/* ================= the lullaby ================= */
const BEAT=.62,FALL=2.7;
GAMES.lullaby={how:'mini.lullaby.how',
  init(){const g=this,n=g.n=clamp(G.o.notes||16,4,33),P=SN.LULLABY||[];g.notes=[];let t=FALL+.4;const pitch=s=>{const m=/^([A-G])(b?)(\d)$/.exec(s);return'C.D.EF.G.A.B'.indexOf(m[1])-(m[2]?1:0)+12*m[3]};const all=P.slice(0,n).map(p=>pitch(p[0])),sorted=all.slice().sort((a,b)=>a-b),lo=sorted[n/3|0],hi=sorted[n*2/3|0];
    for(let i=0;i<n;i++){const p=all[i]||0;g.notes.push({i,t,lane:p<=lo?0:p<=hi?1:2,st:0});t+=(P[i]?P[i][1]:1)*BEAT}g.last=t;g.w=G.slow?.65:.5;g.hits=0;g.y=G.h-236;g.X=[78,200,322];g.lit=[0,0,0];
    const cast=G.S?['max','ruby','coco'].filter(w=>G.S.npc.some(p=>p.who===w)):['max','ruby','coco'];g.kids=cast.length?cast:['coco'];
    G.paint(x=>{const B=G.h-150;L().sky(x,['#1B2358','#3A4390','#8A7EC0'],G.h+14,{stars:110,seed:6});L().moon(x,200,66,34);for(const[a,b,k]of[[40,150,1.4],[352,190,1.6],[90,B-120,1.9],[330,B-90,2]])L().cloud(x,a,b,k,'#6E74B8','#4A4F96',.55);
      /* moonlight lies across the strings */const y=g.y;x.save();x.globalCompositeOperation='screen';for(const h of[46,34,22]){x.fillStyle=lin(x,0,y-h,0,y+h,[0,'rgba(190,205,255,0)'],[.5,'rgba(190,205,255,.2)'],[1,'rgba(190,205,255,0)']);x.fillRect(0,y-h,400,h*2)}L().beam(x,200,90,50,200,G.h,420,'#C8D4FF',.24);x.restore();
      for(const X of g.X){path(x,`M200 98Q${lerp(200,X,.75)} 150 ${X} 230V${B+20}`,null,'rgba(255,244,214,.22)',5);path(x,`M200 98Q${lerp(200,X,.75)} 150 ${X} 230V${B+20}`,null,'rgba(255,248,226,.75)',1.6);el(x,X,y,27,27,'rgba(220,228,255,.12)','rgba(255,248,226,.8)',2.2)}
      /* one wide bed */L().at(x,0,B-52,2.4,q=>{shape(q,'M4 60V16Q4 4 20 6Q83 -14 146 6Q163 4 163 16V60z',4,-4,159,64,{col:'#B98255',lw:1.2,tex(){K.fibres(q,0,-6,166,70,SN.rng(4),'h',.14)}});path(q,L().W?SN.items.brush.star(83,8,6):'', '#F2D08A','#8E5A34',.6)});for(let i=0;i<g.kids.length;i++){const X=200+(i-(g.kids.length-1)/2)*118;shape(x,rd(X-52,B-14,104,60,22),X-52,B-14,104,60,{col:'#F3EDFA',ink:1,lw:2,dark:.2})}})},
  step(dt){const g=this,t=g.t=(g.t||0)+dt;for(const n of g.notes)if(n.st===0&&t>n.t+g.w){n.st=2;SN.audio.chime(n.i);g.sung=n.i}for(let i=0;i<3;i++)g.lit[i]=max(0,g.lit[i]-dt*2.4);if(t>g.last+1.4)G.finish()},
  now(){return this.notes.find(n=>n.st===0&&abs(this.t-n.t)<=this.w)},
  tap(X){const g=this,lane=X<139?0:X<261?1:2,c=g.notes.filter(n=>n.st===0&&n.lane===lane&&abs(g.t-n.t)<=g.w)[0];g.lit[lane]=1;if(!c)return;c.st=1;c.at=g.t;g.hits++;SN.audio.chime(c.i);for(let i=0;i<7;i++)G.spark(g.X[lane]+cos(i*.9)*24,g.y+sin(i*.9)*24,.8)},
  hint(){const n=this.notes.find(n=>n.st===0&&abs(this.t-n.t)<.12);return n?[this.X[n.lane],this.y]:null},result(){return{score:this.hits/this.n,hits:this.hits}},
  draw(x){const g=this,t=g.t||0,B=G.h-150,past=g.notes.filter(n=>n.st).length/g.n;
    for(let i=0;i<3;i++)if(g.lit[i]>0){x.globalCompositeOperation='screen';SN.put(x,K.glow(64,'#C8D4FF'),g.X[i],g.y,{sx:1.1,sy:1.1,a:g.lit[i]});x.globalCompositeOperation='source-over'}
    for(const n of g.notes){const u=(t-n.t)/FALL+1;if(u<0||n.st===2&&t>n.t+g.w+.5)continue;if(n.st===1){const v=(t-n.at)/.5;if(v<1)SN.put(x,starS(1),g.X[n.lane],g.y-v*34,{sx:1+v*.7,sy:1+v*.7,a:1-v});continue}
      const y=lerp(96,g.y,u),X=y<230?lerp(200,g.X[n.lane],SN.ease.io(clamp((y-96)/134,0,1))):g.X[n.lane],hot=abs(t-n.t)<=g.w;SN.put(x,starS(hot?1:0),X,y,{sx:.5+min(.5,u*.7)+(hot?.1:0),sy:.5+min(.5,u*.7)+(hot?.1:0),rot:sin(t*1.4+n.i)*.2,a:min(1,u*4)*(u>1?clamp(1-(u-1)*4,0,1):1)})}
    /* eyes close one by one */const m=g.kids.length;for(let i=0;i<m;i++){const w=g.kids[i],X=200+(i-(m-1)/2)*118,s=N((i+.4)/(m+.6),(i+1)/(m+.6),past),k=w==='coco'?3.5:2.75,H=SN.cast.H(w);x.save();x.beginPath();x.rect(0,0,400,B+40);x.clip();SN.cast.draw(x,w,X,B+38+H*k*.36,{k,t:G.t,anim:'idle',shadow:false,face:s<=0?(i%2?'flat':'smile'):s<1?'tired':'sleep',look:[0,-.7]});x.restore();
      if(s>=1)for(let j=0;j<2;j++){const v=(G.t*.35+j*.5+i*.2)%1;SN.put(x,spr('z',14,14,7,7,q=>path(q,'M-4 -4H4L-4 4H4',null,'#FFF6E6',2.2),3),X+30+v*18,B-50-v*36,{sx:.9+v*.7,sy:.9+v*.7,a:sin(v*PI)})}}
    SN.put(x,spr('quilt',430,170,15,10,q=>{q.scale(2.4,2.4);K.cloth(q,-4,2,176,66,{pattern:'patch',step:13,turn:7,hem:'flat',rnd:SN.rng(8),flare:1})},2.2),0,B+30);x.globalCompositeOperation='multiply';x.fillStyle=lin(x,0,B-70,0,B+10,[0,'#FFFFFF'],[1,'#A9A6DA']);x.fillRect(0,B-70,400,G.h);x.globalCompositeOperation='source-over'}};
const starS=h=>spr('star'+h,76,76,38,38,g=>{g.fillStyle=rad(g,0,0,38,[0,h?'rgba(255,226,130,.85)':'rgba(255,244,200,.45)'],[1,'rgba(255,240,190,0)']);g.fillRect(-38,-38,76,76);path(g,SN.items.brush.star(0,1,21,.52),rad(g,-5,-7,30,[0,'#FFFEF0'],[.5,h?'#FFD24A':'#FFE9A8'],[1,h?'#F2A93A':'#E9C878']),INK,2.4);for(const s of[-1,1])el(g,s*5,-1,1.5,2.1,INK);path(g,'M-3 5q3 3 6 0',null,INK,1.5)},2.6);

/* ================= hide and seek ================= */
const SHOE={max:'#E4475D',ruby:'#F58FB4',coco:'#A5E8D0',biscuit:'#E0A25C',baron:'#8A8FA3'};
GAMES.seek={how:'mini.seek.how',field:1,
  init(){const g=this;let S=G.S;if(!S||!S.P){const d=SN.days.find(d=>d.place==='mansion')||SN.days[0];S=SN.sim.begin(d,{seed:1});S.tod=.3;g.own=1}g.S=S;const P=S.P,R=SN.rng(G.seed+7),V=SN.view;
    const kids=['max','ruby','coco','biscuit','baron'],here=kids.filter(k=>k!=='baron'&&S.npc.some(p=>p.who===k)||g.own),list=(here.length>=2?here:['max','ruby']).slice(0,G.o.n||4);while(list.length<(G.o.n||4)&&list.length<kids.length){const m=kids.find(k=>!list.includes(k));if(!m)break;list.push(m)}
    const free=P.hides.slice();for(let i=free.length-1;i>0;i--){const j=R()*(i+1)|0;[free[i],free[j]]=[free[j],free[i]]}g.all=free.slice(0,8).map((h,i)=>({h,who:list[i]||null,t0:R()*1.6+i*.35,per:2.3+R()*.8,found:0}));g.n=min(list.length,g.all.length);g.found=0;g.t=0;g.len=G.slow?20:14;
    /* the house as it stands, without those who hide and without marks */
    G.raw(x=>{const s=Object.create(S);s.still=1;s.q=[];s.tilt=0;s.npc=S.npc.filter(p=>!list.includes(p.who)).map(p=>{const q=Object.create(p);q.bubble=null;q.ring=0;return q});s.pops=[];const st={};for(const id in S.st){st[id]=Object.create(S.st[id]);st[id].bubble=null}s.st=st;const oy=V.oy;x.save();x.setTransform(V.k*V.dpr,0,0,V.k*V.dpr,V.ox*V.dpr,V.oy*V.dpr);SN.render.frame(x,s,G.t);x.restore();V.oy=oy})},
  pos(a){const V=SN.view,k=400/V.vw;return[(a.h.x*V.k+V.ox)*k,((a.h.y-13)*V.k+V.oy)*k]},
  tells(a){const u=((this.t+a.t0)%a.per)/1.15;return u<1?sin(u*PI):0},
  step(dt){const g=this;if(g.end){if((g.end+=dt)>2.4)G.finish();return}g.t+=dt;if(g.found>=g.n||g.t>=g.len){g.end=.01;g.rest=g.all.filter(a=>a.who&&!a.found);for(const a of g.rest){a.found=g.t;a.self=1}G.say(word(g.rest.length?'mini.seek.some':'mini.seek.all'));fx(g.rest.length?'giggle':'win')}},
  tap(X,Y){const g=this;if(g.end)return;const lim=30*400/SN.view.vw;let b=null,bd=lim;for(const a of g.all){const p=g.pos(a),d=Math.hypot(p[0]-X,p[1]-Y);if(d<bd&&!a.found){bd=d;b=a}}if(!b){fx('tap',{v:.4});return}if(b.who){b.found=g.t;g.found++;fx('giggle');SN.audio.chime(g.found*2);const p=g.pos(b);G.word('+2',p[0],p[1]-40);for(let i=0;i<7;i++)G.spark(p[0]+cos(i)*20,p[1]+sin(i)*20,.7)}else{b.no=g.t;fx('fabric',{v:.6})}},
  hint(){const a=!this.end&&this.t>.6&&this.all.find(a=>a.who&&!a.found&&this.tells(a)>.5);return a?this.pos(a):null},result(){return{score:this.found/this.n,found:this.found,n:this.n}},
  draw(x){const g=this,V=SN.view,z=V.k*400/V.vw;
    for(const a of g.all){const p=g.pos(a),h=a.h;x.save();x.translate(p[0],p[1]+13*z);x.scale(z,z);
      if(a.found){const u=SN.ease.back(N(0,.4,G.t0+0||g.t-a.found+(g.end||0))),hop=abs(sin((g.t+(g.end||0))*5+a.t0))*3;if(SN.animals.is(a.who))SN.animals.draw(x,a.who,0,3-hop,{k:max(.05,u),t:G.t,anim:a.who==='baron'?'sit':'wag',face:'joy'});else SN.cast.draw(x,a.who,0,3-hop,{k:max(.05,u),t:G.t,anim:'cheer',face:'laugh',id:'seek'+a.who})}
      else if(a.no!=null&&g.t-a.no<.8){const u=(g.t-a.no)/.8;for(let i=0;i<3;i++)SN.put(x,spr('dust',16,16,8,8,q=>{q.fillStyle=rad(q,0,0,8,[0,'rgba(255,246,230,.9)'],[1,'rgba(255,246,230,0)']);q.fillRect(-8,-8,16,16)}),(i-1)*9*(1+u),-10-u*8,{a:1-u})}
      else if(a.who){const v=g.tells(a),c=SHOE[a.who];if(v>0){const w=sin(g.t*22)*v;
        if(h.tell==='feet')for(const s of[-1,1])SN.put(x,spr('toe'+a.who,14,12,7,9,q=>shape(q,'M-4.6 0C-5 -5 -2 -7 1 -6C4.6 -5.6 6 -2 5 0z',-5,-7,11,7,{col:c,ink:1,lw:1.2})),s*6+w*.6,4+(1-v)*-3,{sx:s*.95,sy:.6+v*.5});
        else if(h.tell==='curtain')SN.put(x,spr('bulge',26,34,13,30,q=>{shape(q,'M-8 0C-12 -10 -10 -24 0 -26C10 -24 12 -10 8 0z',-11,-26,22,26,{col:'#E98AA2',ink:1,lw:1.2,tex(){K.folds(q,[[-3,-22,-5,0,3],[4,-20,5,0,2.6]],'#E98AA2',.5)}})}),w*1.6,2,{sy:.7+v*.35,sx:.8+v*.25});
        else if(h.tell==='lid')SN.put(x,spr('lid',30,14,15,9,q=>{shape(q,'M-12 0Q-11 -7 0 -7T12 0Q0 3.4 -12 0z',-12,-7,24,9,{col:'#D9B27C',ink:1,lw:1.2});el(q,0,-7,2,1.6,'#B98A4E',INK,.9)}),0,-20-v*6,{rot:w*.18});
        /* everybody giggles: that is how one is always found */for(let i=0;i<2;i++){const s=i?1:-1;path(x,`M${s*(9+i*2)} ${-24-v*5}q${s*3} -3 ${s*2} -6`,null,'#FFF6E6',2.4);path(x,`M${s*(9+i*2)} ${-24-v*5}q${s*3} -3 ${s*2} -6`,null,'#F45F8A',1.3)}
        if(h.tell==='giggle')SN.put(x,spr('ha',34,26,17,22,q=>{shape(q,'M-12 -18H12Q15 -18 15 -14V-8Q15 -4 12 -4H3L-1 2L-3 -4H-12Q-15 -4 -15 -8V-14Q-15 -18 -12 -18z',-15,-18,30,20,{col:'#FFFDF6',ink:1,lw:1.2});for(const s of[-1,1])path(q,`M${s*6-2.4} -11q2.4 -3.4 4.8 0`,null,INK,1.4);path(q,'M-3 -8.4q3 3 6 0',null,INK,1.4)}),4,-22-v*4,{sx:.7+v*.35,sy:.7+v*.35,rot:w*.05})}}
      x.restore()}
    /* how long they can keep it up */const u=clamp(1-g.t/g.len,0,1),Y=G.top+14;x.lineCap='round';x.lineWidth=11;x.strokeStyle='rgba(43,16,48,.55)';x.beginPath();x.moveTo(90,Y);x.lineTo(310,Y);x.stroke();x.lineWidth=6.4;x.strokeStyle=u<.25?'#F07F5A':'#FFD24A';if(u>0){x.beginPath();x.moveTo(90,Y);x.lineTo(90+220*u,Y);x.stroke()}}};

/* ================= say cheese ================= */
const GROUP={yacht:['captain','gloria','rex','ruby','max','coco','biscuit'],villa:['violetta','gloria','rex','ruby','max','coco'],granny:['zoya','gloria','rex','violetta','ruby','max','coco','biscuit'],mansion:['gloria','rex','ruby','max','coco','biscuit','baron'],train:['gloria','rex','ruby','max','coco','baron']};
const BAD={gloria:{face:'calm',anim:'idle'},rex:{face:'shout',anim:'point',turn:1},max:{gone:1},ruby:{face:'proud',anim:'dance'},coco:{face:'chew',anim:'tea'},violetta:{tree:1},captain:{face:'think',turn:1,look:[1,-.4]},zoya:{face:'flat',anim:'think',turn:1,look:[1,0]},biscuit:{anim:'jump'},baron:{tail:1}};
GAMES.photo={how:'mini.photo.how',
  init(){const g=this,pl=/winter/.test(G.place)?'mansion':G.place,list=(G.o.who||GROUP[pl]||GROUP.mansion).filter(w=>BAD[w]);g.shots=[];g.fy=G.top+38;g.fh=min(372,G.h-G.top-188);g.t=0;const B=g.fy+g.fh-26,k=min(g.fh/118,2.55),R=SN.rng(G.seed+3);
    const tall=list.filter(w=>SN.cast.H(w)>=50&&!SN.animals.is(w)),low=list.filter(w=>!tall.includes(w));g.men=[];tall.forEach((w,i)=>g.men.push({w,X:200+(i-(tall.length-1)/2)*min(92,290/tall.length),Y:B-30,k:k*.92}));low.forEach((w,i)=>g.men.push({w,X:200+(i-(low.length-1)/2)*min(74,310/low.length)+4,Y:B+14,k:k*(w==='coco'?1.05:.92)}));
    for(const m of g.men){m.a=R()*4;m.p=2.3+R()*2.2;m.d=.75+R()*.5}
    G.paint(x=>{x.fillStyle=lin(x,0,0,0,G.h,[0,'#5B2F52'],[1,'#33183A']);x.fillRect(0,0,400,G.h);const s=(G.h>640?1:.96);x.save();x.beginPath();x.rect(8,g.fy,384,g.fh);x.clip();x.translate(0,g.fy-(460-g.fh)*.42);
      if(pl==='yacht')S0().deck(x,{sky:['#F29A72','#FFCB8A','#FFF0C0'],sun:[330,190,24],floor:300,line:222,sea:'#E0A070',sea2:'#8E5E78',awning:0});
      else{const w={villa:['#F2DEC2','none','#D6A878'],granny:['#E9DCC4','flower','#B5653C'],train:['#A9683A','stripe','#8E2F42']}[pl]||['#F0D9A2','damask','#CF935A'];L().room(x,{z:2.4,line:300,wall:{col:w[0],motif:w[1],rail:pl==='mansion'?24:0},floor:{col:w[2]}});L().at(x,24,110,2.4,q=>L().win(q,0,0,36,44,()=>{q.fillStyle=lin(q,0,0,0,44,[0,'#6A62A8'],[1,'#F2A98C']);q.fillRect(0,0,36,46);S0().trees(q,[[10,46,14],[28,46,18]],pl==='villa'?'#B9602F':'#5C6E86')},{curtain:'#C4683F'}));L().at(x,300,120,2.4,q=>K.frame(q,0,0,30,24,{pic:'sea',tilt:.08}));if(/winter/.test(G.place)||pl==='mansion')for(let i=0;i<9;i++)L().thing('ornament')(x,30+i*43,96+sin(i*PI/8)*22,1.1)}
      x.restore();if(pl==='yacht'){x.save();x.globalCompositeOperation='multiply';x.fillStyle='#FFE8D0';x.fillRect(8,g.fy,384,g.fh);x.restore()}});
    g.bx=200;g.by=G.h-66},
  bad(m,t){const u=((t+m.a)%m.p);return u<m.d&&t>.9?u/m.d:0},
  step(dt){const g=this;g.t+=dt;g.flash=max(0,(g.flash||0)-dt*2.6);if(g.end&&(g.end+=dt)>3.6)G.finish()},
  people(x,t){const g=this;for(const m of g.men){const b=g.bad(m,t),o=BAD[m.w],q={k:m.k,t:t+1,dir:m.X>200?-1:1,anim:'idle',face:'smile',look:[0,.1],id:'photo'+m.w};let X=m.X,Y=m.Y;
      if(b&&o.gone){for(let i=0;i<3;i++)L().puff(x,X+(i-1)*14,Y-14-i*5,clamp(b*.9,0,1),1);X+=(m.X>200?1:-1)*N(0,.5,b)*260;Object.assign(q,{anim:'run',ph:t*14,dir:m.X>200?1:-1,face:'joy'})}
      else if(b&&o.tail){X+=230*SN.ease.io(N(0,.4,b));Object.assign(q,{anim:'walk',ph:t*9,dir:1})}
      else if(b&&o.tree){S0().tree(x,X,Y,m.k,'sly',{t},{look:[-1,0]});continue}
      else if(b){if(o.face)q.face=o.face;if(o.anim)q.anim=o.anim;if(o.turn)q.dir*=-1;if(o.look)q.look=o.look;if(m.w==='gloria')q.face=b>.15&&b<.85?'sleep':'smile'}
      if(SN.animals.is(m.w))SN.animals.draw(x,m.w,X,Y,q);else SN.cast.draw(x,m.w,X,Y,q)}},
  tap(){const g=this;if(g.end||g.flash>.3||g.t<.6)return;fx('shutter');fx('flash',{v:.5});g.flash=1;const who=g.men.filter(m=>g.bad(m,g.t)).map(m=>m.w),q=2,c=L().canvas(384*q*.8,g.fh*q*.8),y=c.getContext('2d');y.scale(q*.8,q*.8);y.translate(-8,-g.fy);y.drawImage(G.bg,0,0,400,G.h);g.people(y,g.t);g.shots.push({c,who,t:g.t});if(g.shots.length>=3){g.best=g.shots.slice().sort((a,b)=>a.who.length-b.who.length)[0];g.end=.01;const w=g.best.who.find(w=>SN.has('mini.photo.'+w));g.blinked=w||null;G.say(word('mini.photo.'+(w||'good')));setTimeout(()=>fx(w?'giggle':'win'),500)}else G.say(word('mini.photo.left',{n:3-g.shots.length}))},
  hint(){const g=this;return!g.end&&g.t>.8&&!(g.flash>.3)&&!g.men.some(m=>g.bad(m,g.t))?[g.bx,g.by]:g.t>12&&!g.end&&!(g.flash>.3)?[g.bx,g.by]:null},
  result(){const g=this;for(const s of g.shots)s.c.width=0;return{score:g.shots.length?max(.6,1-(g.best?g.best.who.length:1)*.12):.5,blinked:g.blinked===undefined?null:g.blinked}},
  draw(x){const g=this,y=g.fy,h=g.fh;x.save();x.beginPath();x.rect(8,y,384,h);x.clip();g.people(x,g.t);x.restore();
    /* the viewfinder */x.strokeStyle='#FFF6E6';x.lineWidth=4;x.lineCap='round';x.lineJoin='round';for(const[a,b,s,t]of[[22,y+14,1,1],[378,y+14,-1,1],[22,y+h-14,1,-1],[378,y+h-14,-1,-1]]){x.beginPath();x.moveTo(a+s*26,b);x.lineTo(a,b);x.lineTo(a,b+t*26);x.stroke()}x.lineWidth=2;x.globalAlpha=.7;x.beginPath();x.arc(200,y+h*.46,13,0,TAU);x.moveTo(200,y+h*.46-5);x.lineTo(200,y+h*.46+5);x.moveTo(195,y+h*.46);x.lineTo(205,y+h*.46);x.stroke();x.globalAlpha=1;x.strokeStyle=INK;x.lineWidth=3;x.strokeRect(8,y,384,h);
    const ok=!g.men.some(m=>g.bad(m,g.t));if(!g.end){const s=g.flash>.3?.92:1;el(x,g.bx,g.by+4,45,45,'rgba(30,8,40,.5)');el(x,g.bx,g.by,45*s,45*s,rad(x,g.bx-12,g.by-16,70,[0,'#FFFDF4'],[1,'#D9C3B0']),INK,3);el(x,g.bx,g.by,34*s,34*s,rad(x,g.bx-10,g.by-12,50,[0,'#FF9FB8'],[.6,'#F45F8A'],[1,'#C9376B']),INK,2.4);SN.items.icon(x,'camera',g.bx,g.by,40)}
    g.shots.forEach((s,i)=>{if(s===g.best&&g.end)return;const u=SN.ease.out(N(s.t,s.t+.5,g.t)),X=i<2?66+i*0:334,Y=g.by-(i===1?0:0);polaroid(x,s.c,lerp(200,i===0?62:i===1?338:338,u),lerp(y+h/2,G.h-70,u),lerp(1,.24,u),(i?.09:-.1)*u)});
    if(g.end){const u=SN.ease.back(N(0,.6,g.end));polaroid(x,g.best.c,200,lerp(y+h/2,y+h/2+22,u),lerp(.5,.86,u),-.03*u);if(!g.blinked)for(let i=0;i<5;i++)L().spark(x,60+i*70,y+20+(i%2)*h*.9,.7+.3*sin(G.t*4+i),1)}
    if(g.flash>0){x.fillStyle=`rgba(255,255,250,${g.flash*g.flash*.95})`;x.fillRect(0,0,400,G.h)}}};
const polaroid=(x,c,X,Y,k,r)=>{const w=384,h=c.height/c.width*384;x.save();x.translate(X,Y);x.rotate(r);x.scale(k,k);x.fillStyle='rgba(30,8,40,.35)';x.fillRect(-w/2-10,-h/2-6,w+28,h+62);rr(x,-w/2-14,-h/2-14,w+28,h+62,6,'#FFFDF6','rgba(90,50,70,.6)',2/k*.8);x.drawImage(c,-w/2,-h/2,w,h);x.restore()};

/* ================= the frame round every game ================= */
const css=(e,o)=>{for(const k in o)e.style[k]=o[k];return e},div=(o,p)=>{const e=css(document.createElement('div'),o);if(p)p.append(e);return e};
function open(id,o={},cb){let called=false;const done=r=>{if(!called){called=true;if(cb)cb(r)}},game=GAMES[id];if(G)close();if(!game)return done({score:.6});
  const V=SN.view,S=SN.flow&&SN.flow.S||null,me=G={id,o,S,t:0,h:V.vh/V.vw*400,k:V.vw/400,slow:!!(S&&S.relaxed),place:o.place||S&&S.P&&S.P.id||'mansion',seed:S&&S.spec&&S.spec.n||(o.seed|0),sparks:[],words:[],shake:0,q:min(V.dpr||1,2.2)};
  const root=me.root=div({position:'absolute',inset:0,zIndex:28,overflow:'hidden',touchAction:'none',pointerEvents:'auto',background:'#3A1D3A'},document.getElementById('stage'));root.id='mini';root.setAttribute('role','dialog');
  const c=me.c=document.createElement('canvas'),x=me.x=c.getContext('2d',{alpha:false});c.width=Math.round(V.vw*me.q);c.height=Math.round(V.vh*me.q);css(c,{position:'absolute',left:0,top:0,width:V.vw+'px',height:V.vh+'px',touchAction:'none'});root.append(c);   // in px: a sliding browser bar must not stretch it
  const p=div({position:'absolute',visibility:'hidden',paddingTop:'var(--st)'},root),st=parseFloat(getComputedStyle(p).paddingTop)||0;p.remove();me.top=(st+66)/me.k;
  const bar=div({position:'absolute',left:'12px',right:'12px',top:st+8+'px',display:'flex',gap:'8px',alignItems:'center'},root),say=me.sayEl=div({position:'relative',isolation:'isolate',flex:'1 1 0',minWidth:0,minHeight:'50px',display:'flex',alignItems:'center',justifyContent:'center',padding:'5px 14px 7px',font:'700 16px/1.18 var(--text)',color:'var(--ink)',textAlign:'center',textWrap:'balance'},bar);SN.ui.skin(say,'slip',{r:10,stitch:5});me.label=document.createElement('span');say.append(me.label);say.setAttribute('aria-live','polite');
  const b=SN.ui.btn(word('mini.skip'),()=>me.finish(),{cls:'slim',id:'bSkipMini',fx:'paper'});css(b,{flex:'none',fontSize:'15px',padding:'6px 12px 8px'});bar.append(b);
  me.paint=f=>{const g=me.bg=document.createElement('canvas');g.width=c.width;g.height=c.height;const y=g.getContext('2d');y.scale(me.q*me.k,me.q*me.k);f(y)};
  me.raw=f=>{const g=me.bg=document.createElement('canvas');g.width=Math.round(V.vw*V.dpr);g.height=Math.round(V.vh*V.dpr);f(g.getContext('2d'))};
  me.say=t=>{me.label.textContent=t;if(!SN.calm&&say.animate)say.animate([{transform:'scale(.94)'},{transform:'scale(1.03)'},{transform:'none'}],{duration:260})};
  me.spark=(X,Y,k=1)=>{if(me.sparks.length<60)me.sparks.push({X,Y,k,t:me.t})};me.word=(t,X,Y)=>me.words.push({t,X,Y,at:me.t});
  me.finish=()=>{if(me.over)return;me.over=1;let r;try{r=g.result()}catch(e){r={score:.6}}end(me);done(r)};me.done=done;
  const q0=V.q,want=min(5,max(V.q,me.q*me.k*2.2));if(!game.field&&want>q0*1.1){me.q0=q0;V.q=want;SN.spr.free('')}
  const g=me.game=Object.create(game);SN.cast.reset();me.say(word(game.how));
  c.addEventListener('pointerdown',e=>{SN.audio.unlock();if(e.isPrimary===false||me.over)return;const r=c.getBoundingClientRect();g.tap((e.clientX-r.left)/me.k,(e.clientY-r.top)/me.k)});
  me.key=e=>{if(e.key==='Escape')me.finish()};addEventListener('keydown',me.key);
  if(id==='lullaby'){me.was=SN.audio.stats().track;SN.audio.track('none',{fade:.5})}
  try{g.init()}catch(e){SN.fail(e,'mini '+id);me.finish();return}
  let last=performance.now();const loop=now=>{if(me.over)return;me.raf=requestAnimationFrame(loop);const dt=clamp((now-last)/1000,0,.05);last=now;me.t+=dt;try{g.step(dt);if(!me.over)draw(me,g)}catch(e){SN.fail(e,'mini '+id);me.finish()}};draw(me,g);me.raf=requestAnimationFrame(loop);if(root.animate&&!SN.calm)root.animate([{opacity:0},{opacity:1}],{duration:220})}
function draw(me,g){const x=me.x,s=me.q*me.k;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(me.bg,0,0,me.c.width,me.c.height);me.shake=max(0,me.shake-.016);const j=SN.calm?0:me.shake*14*sin(me.t*50);x.setTransform(s,0,0,s,0,j*s*.3);g.draw(x);
  x.setTransform(s,0,0,s,0,0);for(let i=me.sparks.length-1;i>=0;i--){const p=me.sparks[i],u=(me.t-p.t)/.7;if(u>=1){me.sparks.splice(i,1);continue}L().spark(x,p.X,p.Y-u*16,p.k*(1-u*.5),1-u,u)}
  for(let i=me.words.length-1;i>=0;i--){const w=me.words[i],u=(me.t-w.at)/1.1;if(u>=1){me.words.splice(i,1);continue}x.globalAlpha=min(1,(1-u)*2);x.font='900 30px Rubik,sans-serif';x.textAlign='center';x.lineJoin='round';x.lineWidth=7;x.strokeStyle=INK;x.strokeText(w.t,w.X,w.Y-u*38);x.fillStyle='#FFD24A';x.fillText(w.t,w.X,w.Y-u*38);x.globalAlpha=1}}
function end(me){cancelAnimationFrame(me.raf);removeEventListener('keydown',me.key);if(G===me)G=null;if(me.q0!=null){SN.view.q=me.q0;SN.spr.free('')}else SN.spr.free('mini/');SN.cast.reset();if(me.was&&me.was!=='none')SN.audio.track(me.was,{fade:.8});
  const bye=()=>{me.c.width=0;if(me.bg)me.bg.width=0;me.root.remove()};me.root.style.pointerEvents='none';if(me.root.animate&&!SN.calm){me.root.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'});setTimeout(bye,250)}else bye()}
const close=()=>{if(G){G.over=1;const m=G;end(m);m.done({score:.6})}};
/* the phone was turned or the bar slid away: a small game simply ends well */
if(typeof addEventListener!=='undefined')addEventListener('resize',()=>{const m=G;if(m)setTimeout(()=>{if(G===m&&(abs(SN.view.vw-m.k*400)>2||abs(SN.view.vh-m.h*m.k)>90))m.finish()},260)});
SN.mini={open,close,get id(){return G&&G.id},hint(){if(!G||G.over)return null;const p=G.game.hint();return p?[p[0]*G.k,p[1]*G.k]:null}};
})(globalThis.SN=globalThis.SN||{});
