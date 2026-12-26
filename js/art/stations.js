/* Shared furniture, in every state.

   SN.stations.draw(x,S,st,clock)     a painting of the place (P.art.station[kind]) goes first, then these
   SN.stations.size[kind]=[w,h]       natural size in units, feet at st.x,st.y. A layout may give its station
                                      another size:[w,h]; the painting is then scaled as a whole
   SN.stations.states[kind]=[...]     every state there is, for sheets and tests
   SN.stations.one(kind,o)            a make-believe station for scenes and sheets
   SN.stations.edge(st,P)             [dx,dy]: the edge of the blanket, where cast 'inbed' wants its X,Y
   SN.stations.sleepers=true          lets beds and cribs draw whoever lies in them, under the blanket and behind the
                                      bars, and the perch its parrot; the renderer must then skip every person for whom inBed(S,p) is true
   A station bounces a little when something is put in or taken out: this file hears the events itself.

   What it reads from a station (all optional, everything has a sensible look without it)
     state idle|run|done|...  t,d (time left, whole time)  dirty  n (how many things)  who (sleeps there)
     washer pile   stove have[], recipe, warn 0..1, foam   table recipe, state candles|eat|plates
     vaseshelf push 0..3, tilt -1..1, state broken (patches: S.vase)   line n, wet 0..1   fire, fireplace lit 0..1 (or state)
     fuse, panel state run|blink|off   door open   box n   coop n   jars n (and `jars` = pots of jam put on any piece)   tree n, sway -1..1, fallen 0..1
     washtub water 0..1, n   activity stage 0..5   slot v (name of the thing), state empty|full|crooked */
(function(SN){'use strict';
const K=SN.kit,INK=K.INK,{lin,rad,path,rd,rr,soft,contact,inside,shape,folds,fibres}=K,lt=SN.lt,dk=SN.dk,mix=SN.mix,al=SN.alpha,TAU=6.2832,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max;
const clamp=SN.clamp;

/* ---------- brushes: like those of items.js, but the line is softer, so that furniture stays behind the messes ---------- */
let B=null;                                                          // items.js loads later; its brushes come with the first painting
const line=c=>mix(dk(c,.55),INK,.5), LW=1.05;
const el=(cx,cy,a,b=a)=>`M${cx-a} ${cy}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0z`;
const S=(x,d,X,Y,w,h,col,o)=>shape(x,d,X,Y,w,h,{col,line:line(col),lw:LW,...o});
const E=(x,cx,cy,a,b,col,o)=>S(x,el(cx,cy,a,b),cx-a,cy-b,2*a,2*b,col,{round:1,under:.2,...o});
const R=(x,X,Y,w,h,r,col,o)=>S(x,rd(X,Y,w,h,r),X,Y,w,h,col,o);
const Wd=(x,X,Y,w,h,r,col,o)=>R(x,X,Y,w,h,r,col,{tex:g=>fibres(g,X,Y,w,h,SN.rng(w*7+h*3+X),w>=h?'h':'v',.12),...o});
const L=(x,d,col=INK,w=.8)=>path(x,d,null,col,w), F=(x,d,c)=>path(x,d,c), G=(x,d,w=1.1,a=.75)=>path(x,d,null,`rgba(255,253,244,${a})`,w);
const tube=(x,d,col,w)=>{L(x,d,line(col),w+2);L(x,d,col,w);x.save();x.translate(-w*.14,-w*.2);L(x,d,al(lt(col,.75),.75),w*.3);x.restore()};
const knob=(x,X,Y,r=1.3,c='#F2C777')=>{F(x,el(X+.2,Y+.5,r),'rgba(58,18,56,.4)');path(x,el(X,Y,r),rad(x,X-r*.3,Y-r*.4,r*1.6,[0,'#fff8df'],[.5,c],[1,dk(c,.35)]),dk(c,.6),.4)};
const top=(x,w,y,t,c='#D9A066')=>{Wd(x,-w/2-1.4,y,w+2.8,t,1.3,c,{light:.42});soft(x,`M${-w/2+1} ${y+t+1}H${w/2-1}`,'#3a1238',1.4,.35)};
/* a kitchen cabinet under everything that stands on a counter */
const KC='#8FBFB4';
const counter=(x,w,h,o={})=>{const c=o.col||KC;contact(x,0,.6,w*.62,3.6,.5);R(x,-w/2+1.4,-3.4,w-2.8,3.4,.4,dk(c,.45),{under:0,rim:0});R(x,-w/2,-h+3,w,h-5,1.2,c,{dark:.18});
  const n=o.doors||(w>28?2:1),dw=(w-3.4-(n-1)*1.6)/n;if(o.drawer)K.inset(x,-w/2+1.7,-h+6,w-3.4,5,{col:c}),knob(x,0,-h+8.6);const y=-h+(o.drawer?12.6:6);
  for(let i=0;i<n;i++){const X=-w/2+1.7+i*(dw+1.6);K.inset(x,X,y,dw,-5-y,{col:c,r:1.2});knob(x,n>1?(i?X+2.2:X+dw-2.2):X+dw-2.6,y+4)}top(x,w,-h,3.6,o.top)};

/* ---------- sprites: D[name]=[w,h,paint,up]; feet at 0,0; a margin of 8 all round (up = extra above) ---------- */
const D=Object.create(null),H=Object.create(null);
const spr=n=>H[n]||(H[n]=(d=>SN.spr('st/'+n,d[0]+16,d[1]+16+(d[3]||0),d[0]/2+8,d[1]+8+(d[3]||0),x=>{B=SN.items.brush;const w=B.ink();B.ink(1.05);d[2](x);B.ink(w)}))(D[n]));
const O1={},put=(x,n,X,Y,sx,sy,rot,a)=>{if(sx==null)return SN.put(x,spr(n),X,Y);O1.sx=sx;O1.sy=sy==null?sx:sy;O1.rot=rot||0;O1.a=a==null?1:a;SN.put(x,spr(n),X,Y,O1)};
const use=(x,n,X,Y,k,r)=>B.use(x,n,X,Y,k,r);

/* small moving things, all soft */
D.puff=[16,20,x=>{x.save();x.translate(0,-10);x.scale(.72,1);x.fillStyle=rad(x,0,0,10,[0,'rgba(255,255,255,.62)'],[.4,'rgba(255,255,255,.4)'],[.75,'rgba(236,230,246,.13)'],[1,'rgba(230,224,244,0)']);x.fillRect(-10,-10,20,20);x.restore()}];
D.smoke=[14,14,x=>{x.fillStyle=rad(x,0,-7,7,[0,'rgba(92,80,104,.85)'],[.5,'rgba(92,80,104,.45)'],[1,'rgba(92,80,104,0)']);x.fillRect(-7,-14,14,14)}];
D.sud=[7,7,x=>{path(x,el(0,-3.5,3),rad(x,-.8,-4.4,4,[0,'rgba(255,255,255,.95)'],[.6,'rgba(205,238,250,.55)'],[1,'rgba(120,190,226,.8)']),'rgba(70,130,176,.75)',.55);F(x,el(-1,-4.6,.8),'#fff')}];
D.glow=[60,60,x=>{x.fillStyle=rad(x,0,-30,30,[0,'rgba(255,190,96,.55)'],[.4,'rgba(255,170,80,.2)'],[1,'rgba(255,160,70,0)']);x.fillRect(-30,-60,60,60)}];
const flame=(x,w,h)=>{F(x,`M0 ${-h}Q${w*.62} ${-h*.62} ${w*.5} ${-h*.26}Q${w*.4} 0 0 0Q${-w*.44} 0 ${-w*.5} ${-h*.3}Q${-w*.5} ${-h*.52} ${-w*.2} ${-h*.66}Q${-w*.16} ${-h*.5} ${-w*.05} ${-h*.5}Q${-w*.14} ${-h*.8} 0 ${-h}z`,lin(x,0,-h,0,0,[0,'#FF7A2A'],[.6,'#FF9A34'],[1,'#FFB948']));F(x,`M${w*.02} ${-h*.62}Q${w*.32} ${-h*.36} ${w*.24} ${-h*.12}Q0 ${h*.04} ${-w*.24} ${-h*.12}Q${-w*.28} ${-h*.3} ${w*.02} ${-h*.62}z`,'#FFE27A');F(x,el(0,-h*.13,w*.1,h*.1),'#FFFBE6')};
D.flame=[14,20,x=>flame(x,13,20)];D.flamelet=[6,7,x=>{F(x,'M0 -7Q3 -3.4 1.8 -.8Q0 .4 -1.8 -.8Q-3 -3.4 0 -7z','#58B4F0');F(x,'M0 -4Q1.4 -1.8 0 -.4Q-1.4 -1.8 0 -4z','#DDF4FF')}];
D.drop=[4,6,x=>path(x,'M0 -5.6Q2.6 -2 0 -.4Q-2.6 -2 0 -5.6z','#7CC8F0','#2F78A8',.6)];
D.heart=[9,8,x=>path(x,B.heart(0,-3.8,3.4),'#F45F8A','#fff',.9)];
const steam=(x,X,Y,c,n=3,h=14,w=3,a=.75,k=1,name='puff')=>{if(name==='puff')n*=2;for(let i=0;i<n;i++){const u=(c*.42+i/n)%1;put(x,name,X+sin(c*1.3+u*5)*w*(.25+u*.75),Y+3-u*h,(.32+u*.7)*k,(.42+u*.75)*k,sin(c+i)*.2,a*min(1,u*5)*(1-u))}};
const fire=(x,X,Y,c,k=1,n=3,w=7)=>{for(let i=n-1;i>=0;i--){const q=c*(6+i*1.7)+i*2,o=(i-(n-1)/2)*w;put(x,'flame',X+o*k,Y,k*(.8+.1*sin(q*.7)-abs(o)*.016),k*(.86+.2*sin(q)-abs(o)*.026),sin(q*.6)*.07)}};

/* ---------- memory of what just happened: a bounce, an open door ---------- */
const hit=Object.create(null),ago=(id,c)=>{const h=hit[id];if(!h)return 99;if(h.c==null)h.c=c;const a=c-h.c;if(a<0||a>3){delete hit[id];return 99}return a};
const knock=(th,what)=>{if(th&&th.type==='station')hit[th.id]={c:null,what}};
if(typeof document!=='undefined'){SN.on('drop',d=>knock(d.thing,'in'));SN.on('pick',d=>knock(d.thing,'out'));SN.on('machine',d=>knock(d.st,d.state));SN.on('chore',d=>knock(d.thing,'chore'));SN.on('begin',()=>{for(const k in hit)delete hit[k]})}

/* ================= beds ================= */
const BED={bedM:{w:48,wood:'#B9784A',col:'#5C9BD8',pat:'check',pil:'#F6FAFF',mark:'star'},bedR:{w:48,wood:'#F1E2E8',col:'#C99BE0',pat:'dot',pil:'#FFF1F6',mark:'heart'},bedP:{w:58,wood:'#D9A85A',col:'#D8647E',pat:'none',pil:'#FFF6EA',mark:'crown'},bedZ:{w:50,wood:'#A9714A',pat:'patch',pil:'#FFFDF6',mark:'none'}};
const bedOf=st=>BED[st.id]?st.id:st.look||'bedZ';
const headboard=(x,t,W,h)=>{const w=W/2,c=t.wood,T=-h+8;contact(x,0,.8,W*.6,4.6,.5);const d=`M${-w} -4V${T+4}Q${-w} ${T+1} ${-w+3} ${T+1}Q${-w*.6} ${T+1} ${-w*.4} ${T-3}Q0 ${T-8.6} ${w*.4} ${T-3}Q${w*.6} ${T+1} ${w-3} ${T+1}Q${w} ${T+1} ${w} ${T+4}V-4z`;
  S(x,d,-w,T-8,2*w,h-12,c,{tex:g=>fibres(g,-w,T-8,2*w,h-12,SN.rng(5),'v',.11)});K.inset(x,-w+4,T+5,2*w-8,h*.36,{col:c,r:3});for(const s of[-1,1]){Wd(x,s*(w-1)-2.2,T-2,4.4,h-6,1.8,c);E(x,s*(w-1),T-3,3,2.9,lt(c,.2))}
  if(t.mark==='star')F(x,B.star(0,T+.8,4),'#FFE19A');else if(t.mark==='heart')F(x,B.heart(0,T+.6,3),'#F58FB4');else if(t.mark==='crown'){E(x,0,T-1,4.4,3.6,'#F4C6D0');F(x,B.star(0,T-1,2.6),'#FFF6E6')}};
const pillow=(x,X,Y,w,h,c,r=0)=>B.at(x,X,Y,r,1,g=>{S(g,`M${-w/2} ${-h/2+1}Q${-w/2+1} ${-h/2-2} ${-w/2+4} ${-h/2}Q0 ${-h/2-2.6} ${w/2-4} ${-h/2}Q${w/2-1} ${-h/2-2} ${w/2} ${-h/2+1}Q${w/2+1.6} 0 ${w/2} ${h/2-1}Q0 ${h/2+2.4} ${-w/2} ${h/2-1}Q${-w/2-1.6} 0 ${-w/2} ${-h/2+1}z`,-w/2,-h/2,w,h,c,{dark:.13,light:.6});soft(g,`M${-w*.24} ${h*.1}Q0 ${h*.3} ${w*.24} ${h*.06}`,'#7d6da8',2.2,.35)});
const edgeOf=h=>-Math.round(h*.48);
const quilt=(x,t,W,y)=>K.cloth(x,-W/2+.6,y,W-1.2,-y-2,{col:t.col,pattern:t.pat,turn:6,turnCol:t.pil,flare:1.6,step:t.pat==='patch'?W/6:W<40?5:6,col2:'#fffaf0',line:line(t.col||'#C98A96'),lw:LW,rnd:SN.rng(3)});
const messy=(x,id,t,w,h)=>{const e=edgeOf(h);headboard(x,t,w,h);R(x,-w/2+1,e-3,w-2,-e-1,2,'#FBF6FF',{dark:.16});for(const[a,b,c,z]of[[-.2,1,-.28,.3],[.08,1,.16,.2],[.28,.94,.24,.36]])soft(x,`M${a*w} ${b*e}Q${(a+c)/2*w+3} ${(b+z)/2*e} ${c*w} ${z*e}`,'#8d7bb8',2,.45);
    pillow(x,-w*.17,e-8,w*.62,h*.22,t.pil,-.28);
    const c=t.col||'#C98A96',k=-e/27,Y=v=>v*k,d=`M${-w*.34} ${Y(-24)}Q${-w*.2} ${Y(-33)} ${w*.02} ${Y(-28)}Q${w*.12} ${Y(-37)} ${w*.34} ${Y(-32)}Q${w*.56} ${Y(-28)} ${w*.5} ${Y(-18)}Q${w*.62} ${Y(-9)} ${w*.56} -1.6Q${w*.36} 2.4 ${w*.2} -1Q${w*.02} 3 ${-w*.14} -4Q${-w*.36} -4 ${-w*.3} ${Y(-13)}Q${-w*.44} ${Y(-17)} ${-w*.34} ${Y(-24)}z`;
    const p=S(x,d,-w*.44,Y(-36),w,Y(38),c,{line:INK,lw:1.25,tex:g=>{const Q=(f,...a)=>f(g,d,-w/2,Y(-37),w+8,Y(40),...a);if(t.pat==='check'){Q(B.bars,'rgba(255,250,240,.26)',9,4.4,.5);Q(B.bars,'rgba(255,250,240,.26)',9,4.4,-1.07)}else if(t.pat==='dot')Q(B.dots,'rgba(255,250,240,.85)',6,1);else if(t.pat==='patch')Q(B.bars,'rgba(255,220,120,.6)',12,6,.6)}});
    inside(x,p,()=>{folds(x,[[w*.04,Y(-28),-w*.12,-6,3.2,-2],[w*.3,Y(-31),w*.12,-2,3.6,3],[w*.42,Y(-26),w*.44,-2,3.2,-2]],c,.75);soft(x,`M${-w*.3} ${Y(-14)}Q${-w*.02} ${Y(-20)} ${w*.14} ${Y(-12)}T${w*.5} ${Y(-14)}`,'#fff3d6',2,.6)});
    if(id==='bedM')use(x,'dino',-w*.2,Y(-18),.62,-.2);else if(id==='bedP')B.at(x,-w*.3,Y(-14),-.4,.9,g=>use(g,'book',0,0,1));else use(x,'bear',-w*.24,Y(-14),.62,-.35)};
/* the three pictures of one bed, painted when first asked for */
const bedName=(id,w,h)=>{const n='bed/'+id+w+'x'+h;if(!D[n]){const t=BED[id];D[n]=[w+8,h+2,x=>{headboard(x,t,w,h);pillow(x,0,edgeOf(h)-6.4,w*.76,h*.24,t.pil);quilt(x,t,w,edgeOf(h))}];D[n+'c']=[w+8,h+2,x=>quilt(x,t,w,edgeOf(h))];D[n+'d']=[w+14,h+2,x=>messy(x,id,t,w,h)]}return n};
D['crib/back']=[46,48,x=>{const c='#BFE3D2';contact(x,0,.8,27,4.4,.5);S(x,'M-21 -8V-40Q-21 -44 -17 -44Q0 -50 17 -44Q21 -44 21 -40V-8z',-21,-48,42,40,c,{dark:.14});K.inset(x,-17,-40,34,18,{col:c,r:3});F(x,B.star(0,-41.6,2.8),'#FFF1B0');R(x,-19,-17,38,8,2,'#FFFDF6',{dark:.12});pillow(x,0,-22,20,9,'#FFF1F6')}];
D['crib/front']=[46,48,x=>{const c='#F6EBDD';R(x,-21,-17.4,42,11,1.4,'#F7C9D6',{dark:.14,tex:g=>B.dots(g,rd(-21,-18,42,12),-21,-18,42,12,'#fffaf0',5,.9)});for(let i=0;i<8;i++){const X=-18+i*5.14;R(x,X-1,-27,2,22,.8,c,{under:0,lw:.7})}for(const s of[-1,1]){R(x,s*20-2.2,-34,4.4,34,1.8,c);E(x,s*20,-35.4,2.9,2.7,'#F2A8BC')}R(x,-22,-29.4,44,3.8,1.8,'#F2A8BC');R(x,-21,-7.4,42,3.6,1.4,c)}];

/* ================= bathroom ================= */
const drum=(x,c,ring)=>{E(x,0,-16,11,11,ring,{light:.4});E(x,0,-16,8.6,8.6,c,{under:0,lw:.8,round:0,light:0,dark:.3})};
const machine=(x,c,c2,dry)=>{contact(x,0,.6,20,3.8,.55);for(const s of[-1,1])R(x,s*11.4-2,-2.8,4,2.8,.6,dk(c,.5),{under:0,rim:0});R(x,-16,-38,32,36,3,c,{dark:.17});R(x,-16,-38,32,8.4,[3,3,.4,.4],c2,{under:.1});
  if(dry){for(const a of[-10,-5.4])knob(x,a,-33.8,1.9,'#FFF1C4');for(const a of[4,7.4,10.8])R(x,a-.9,-35.6,1.8,3.8,.6,'#A8583A',{under:0,lw:.4})}else{R(x,-13.6,-36,11,4.6,1,lt(c2,.45),{under:0,lw:.7});knob(x,5,-33.8,2.3,'#FFFDF6');L(x,'M5 -33.8V-35.4',INK,.7);F(x,el(11,-33.8,1.3),'#FFF1C4')}};
D.washer=[36,40,x=>{machine(x,'#E8F0F6','#7FB6DA');drum(x,'#4A6480','#B4CADB');G(x,'M-5.4 -18.6Q-4 -22 -.6 -22.8',1.5,.7)}];
D['washer/run']=[36,40,x=>{machine(x,'#E8F0F6','#7FB6DA');drum(x,'#8FD0EC','#B4CADB')}];
D['washer/done']=[46,40,x=>{machine(x,'#E8F0F6','#7FB6DA');drum(x,'#33485F','#B4CADB');for(const[a,b,r,c]of[[-3,-13,5,'#F58FB4'],[4,-12,4.6,'#FFC936'],[.6,-17,4.4,'#6FCFE0']])E(x,a,b,r,r*.8,c,{lw:.9});S(x,'M-3 -12Q-1 -5 3 -8Q6 -4 8 -9L7 -13z',-3,-13,11,9,'#F58FB4',{under:0});
  S(x,'M-10.4 -26Q-19.6 -25 -19.6 -16Q-19.6 -7 -10.4 -6Q-13 -10 -13 -16Q-13 -22 -10.4 -26z',-20,-26,10,20,'#C9DCEA',{side:1});F(x,'M-12.4 -23Q-17.4 -21 -17.4 -16Q-17.4 -11 -12.4 -9Q-14.4 -16 -12.4 -23z','rgba(160,214,240,.75)')}];
D.swirl=[18,10,x=>{inside(x,el(0,0,8),()=>{x.fillStyle='#6CC3EA';x.fillRect(-9,-9,18,18);for(const[a,c]of[[0,'#F45F8A'],[1.7,'#FFC936'],[3.2,'#FFFDF6'],[4.7,'#7B5AA6']]){x.save();x.rotate(a);path(x,'M1 -1Q6 -1.4 7.6 2.6Q5 6.4 1.6 4.6Q3.4 1.6 1 -1z',c,INK,.7);x.restore()}F(x,el(0,0,1.6),'#D6F1FA')})}];
D.washglass=[18,10,x=>{x.fillStyle=rad(x,-2,-3,10,[0,'rgba(255,255,255,.1)'],[.7,'rgba(255,255,255,0)'],[1,'rgba(30,70,110,.45)']);x.beginPath();x.arc(0,0,8.4,0,7);x.fill();for(const[a,b,r]of[[-4,4.6,1.7],[-1,5.6,1.4],[2,4.8,1.9],[4.8,3.6,1.3]])path(x,el(a,b,r),'rgba(255,255,255,.85)','rgba(90,150,190,.6)',.3);G(x,'M-5.4 -2.6Q-4 -6 -.6 -6.8',1.6,.9);L(x,el(0,0,8.4),line('#B4CADB'),.9)}];
D.pile=[28,12,x=>{for(const[a,b,w,c]of[[-4,-2.6,16,'#3E8EDB'],[3,-4.4,16,'#FFC936'],[-1,-7.4,14,'#F45F8A']])S(x,`M${a-w/2} ${b+2}Q${a-w/2-2} ${b-2.4} ${a-w/4} ${b-2.6}Q${a+1} ${b-5} ${a+w/3} ${b-2.4}Q${a+w/2+2} ${b-2} ${a+w/2} ${b+2}Q${a} ${b+4} ${a-w/2} ${b+2}z`,a-w/2,b-4,w,7,c,{under:.1})}];
D.dryer=[36,40,x=>{machine(x,'#F6E6CF','#E89A6A',1);drum(x,'#7A4A3E','#E8B48A');G(x,'M-5.4 -18.6Q-4 -22 -.6 -22.8',1.5,.7)}];
D['dryer/run']=[36,40,x=>{machine(x,'#F6E6CF','#E89A6A',1);drum(x,'#FFC261','#E8B48A');x.fillStyle=rad(x,0,-14,9,[0,'#FFF2B8'],[.6,'rgba(255,190,80,.7)'],[1,'rgba(232,110,50,.7)']);x.beginPath();x.arc(0,-16,8.2,0,7);x.fill()}];
D['dryer/done']=[46,40,x=>{machine(x,'#F6E6CF','#E89A6A',1);drum(x,'#8A4A34','#E8B48A');x.fillStyle=rad(x,0,-14,9,[0,'rgba(255,220,140,.95)'],[1,'rgba(255,180,80,.1)']);x.beginPath();x.arc(0,-16,8.2,0,7);x.fill();for(const[y,c]of[[-9.4,'#F58FB4'],[-12.8,'#FFFDF6'],[-16.2,'#6FCFE0'],[-19.4,'#FFC936']])R(x,-6.6,y-1.6,13.2,3.8,1.7,c,{under:0,lw:.8});
  S(x,'M10.4 -26Q19.6 -25 19.6 -16Q19.6 -7 10.4 -6Q13 -10 13 -16Q13 -22 10.4 -26z',10,-26,10,20,'#EFC6A0',{side:1});F(x,'M12.4 -23Q17.4 -21 17.4 -16Q17.4 -11 12.4 -9Q14.4 -16 12.4 -23z','rgba(255,214,150,.8)')}];
['#F45F8A','#FFFDF6','#3FA3C8'].forEach((c,i)=>{D['lump'+i]=[9,6,x=>S(x,'M-3.6 1.6Q-4.2 -2.8 -1 -2.4Q1.2 -4.2 3 -1.8Q4.4 1 2.2 2.6Q-1 4 -3.6 1.6z',-4,-4,8,8,c,{under:0,lw:.8})]});
D.shine=[18,10,x=>{path(x,el(0,0,9.8),null,'#E8B48A',2);G(x,'M-5.4 -2.6Q-4 -6 -.6 -6.8',1.6,.9);L(x,el(0,0,8.4),line('#E8B48A'),.9)}];
const tub=(x,dirty)=>{contact(x,0,.6,34,4,.5);tube(x,'M23 -27V-40Q23 -43 19.6 -43Q16.4 -43 16.4 -39.4','#D9A441',2.2);for(const a of[19.4,26.6])knob(x,a,-33,1.9);for(const s of[-1,1]){S(x,`M${s*17} -6L${s*21} -7L${s*23.4} -.6H${s*18.4}z`,s<0?-24:17,-7,7,7,'#D9A441',{under:0})}
  S(x,'M-31 -27H31Q31 -5 17 -4H-17Q-31 -5 -31 -27z',-31,-27,62,23,'#FCFBF6',{dark:.17});soft(x,'M-22 -9Q0 -4.6 22 -9','#7d6da8',3,.3);G(x,'M-26.4 -20Q-25 -12 -19 -8.6',2,.9);
  E(x,0,-27.6,32.6,5.6,'#FCFBF6',{under:0,light:.5});const w=el(0,-27.4,28.4,3.7);path(x,w,dirty?'#B3A37A':'#8FD6EC',line(dirty?'#B3A37A':'#8FD6EC'),.7);inside(x,w,()=>G(x,'M-20 -27.6q5 -1.4 10 0t10 0',.9,.7))};
D.tub=[72,44,x=>tub(x,0)];
D['tub/dirty']=[72,46,x=>{tub(x,1);const m='#A48C5A';S(x,'M-27 -25Q-14 -21.6 0 -21.6T27 -25Q27.4 -19 24.4 -19.4Q22 -19.8 20 -21.4Q15 -20 13.6 -16.4Q11 -13.4 8.6 -16.6Q7 -20 1 -20Q-5 -20.4 -7 -17Q-9 -15 -11 -18Q-13 -21 -17 -20Q-19 -13 -21.6 -14Q-24 -15 -23 -20Q-26 -20 -27 -25z',-27,-25,54,12,m,{under:0,lw:.9,line:INK});for(const[a,b,r]of[[-14,-11,1.6],[4,-10,2],[15,-10.6,1.4]])F(x,el(a,b,r,r*.7),al(m,.75));for(const[a,b,r]of[[-19,-30,5],[-11,-32,5.6],[-3,-30.6,4.6],[-24.6,-28,3.6]])E(x,a,b,r,r*.86,'#E6DECB',{under:.1,line:INK,lw:.9});
  S(x,'M6 -31Q12 -35 20 -31Q27 -30 27.4 -22L24 -13Q20 -16 17 -13L15 -24z',6,-34,22,21,'#F07F5A',{line:INK,lw:1.2,tex:g=>B.bars(g,rd(5,-36,24,24),5,-36,24,24,'rgba(255,246,230,.8)',5,1.8,.2)});for(const[a,b]of[[-28,-4],[28,-3]])E(x,a,b+2,3,1.4,'#9FCBDD',{under:0,lw:.7})}];
D.duckie=[12,12,x=>{S(x,'M-4.6 -4Q-6 -7 -4.6 -7.6Q-3 -6 -.8 -6.2Q-1.4 -11 2.2 -11Q5.2 -10.6 4.6 -7.4Q5.8 -2 1 -1.6H-2.4Q-4 -2 -4.6 -4z',-6,-11,12,10,'#FFCB2E',{round:1,under:0,lw:.9});F(x,'M4.4 -9l2.6 .8l-2.6 .9z','#F07F2A');F(x,el(2.8,-8.8,.6),INK)}];
const vanity=(x,d)=>{const c='#F6E9E2';contact(x,0,.6,23,3.6,.5);for(const s of[-1,1])S(x,`M${s*17} -14L${s*15.6} 0H${s*13}L${s*13} -14z`,s<0?-17:13,-14,4,14,c,{under:0});
  E(x,0,-42,14,16,'#F0B8C6',{light:.45});E(x,0,-42,11,13,'#CFEAF2',{under:0,round:0,light:.5});inside(x,el(0,-42,10.6,12.6),()=>{F(x,'M-9 -30L2 -56H7L-4 -30z','rgba(255,255,255,.45)');F(x,'M-1 -30L9 -52H11L2 -30z','rgba(255,255,255,.35)')});for(let i=0;i<9;i++){const a=Math.PI*(1+i/8);path(x,el(cos(a)*14,-42+sin(a)*16,1.9),rad(x,cos(a)*14-.5,-42.6+sin(a)*16,2.4,[0,'#FFFFF2'],[.6,'#FFEFB0'],[1,'#F2C264']),line('#F2C264'),.6)}
  Wd(x,-19.4,-27.4,38.8,4.4,1.6,lt(c,.3));R(x,-18,-23,36,11,1.4,c,{dark:.14});for(const s of[-1,1]){K.inset(x,s<0?-15.6:1.4,-21,14.2,7,{col:c});knob(x,s*8.5,-17.4,1.3)}
  if(!d){R(x,-14,-33,5,5.8,1,'#9AD0DC',{under:0,lw:.7});R(x,-13,-35.4,3,2.6,.6,'#D9A441',{under:0,lw:.6});E(x,-5,-29.4,3.4,2.4,'#F7B6C8',{under:0,lw:.7});R(x,8,-34,2.6,6.8,.5,'#D9A441',{under:0,lw:.6});S(x,'M8 -34L10.6 -36.4V-34z',8,-36,3,3,'#E0315C',{under:0,lw:.6});B.at(x,14.4,-27.6,0,.36,g=>use(g,'flowers',0,0,1))}
  else{L(x,'M-6 -48Q-1 -53 3 -47T8 -43M-6 -39Q0 -34 6 -39',INK,2.6);L(x,'M-6 -48Q-1 -53 3 -47T8 -43M-6 -39Q0 -34 6 -39','#E0315C',1.6);S(x,'M-18 -27Q-17 -31.6 -11 -31Q-7 -34 -3 -30.6Q2 -30 2.6 -27Q-2 -20 -6 -22Q-8 -17 -11 -21Q-17 -21 -18 -27z',-18,-33,21,14,'#F9C4D2',{line:INK,lw:1.05,under:.1});for(const[a,b]of[[-15,-15],[-3,-12],[-9,-8]])F(x,el(a,b,1.1),'#F9C4D2');
    B.at(x,9,-28.6,1.45,1,g=>{R(g,-2.4,-8,4.8,8,.8,'#D9A441',{line:INK,lw:1});S(g,'M-1.8 -8V-11.4L1.8 -13.4V-8z',-2,-13,4,5,'#E0315C',{line:INK,lw:1,under:0})});E(x,13,-31.6,4.4,4.2,'#FFE3EC',{line:INK,lw:1.05})}};
D.vanity=[42,62,x=>vanity(x,0)];D['vanity/dirty']=[42,62,x=>vanity(x,1)];
const ward=(x,open)=>{const c='#C98A58';contact(x,0,.6,26,4,.5);for(const s of[-1,1])E(x,s*16,-2.4,3,2.6,dk(c,.2));S(x,'M-22 -59Q0 -68 22 -59V-56H-22z',-22,-66,44,10,lt(c,.12),{tex:g=>fibres(g,-22,-66,44,10,SN.rng(2),'h',.1)});Wd(x,-21,-57,42,53,1.6,c);F(x,B.heart(0,-59.6,2.4),'#F7D9A8');
  if(!open){for(const s of[-1,1]){const X=s<0?-18.6:1;K.inset(x,X,-53,17.6,24,{col:c,r:8});K.inset(x,X,-26.4,17.6,17,{col:c,r:1.6});knob(x,s*2.8,-28,1.5)}L(x,'M0 -55.6V-6',line(c),1)}
  else{R(x,-17,-53.4,34,46,1,'#6B3E30',{under:0,light:0,rim:0});L(x,'M-16 -49H16','#E8C07A',1.5);const g=['#F45F8A','#3E8EDB','#FFC936','#7FB77A','#8A5CC0'];g.forEach((k,i)=>{const X=-12+i*6,h=24+(i*7%9);L(x,`M${X} -49V-47`,'#E8C07A',.8);S(x,`M${X-1.6} -47H${X+1.6}L${X+4.4} -44.6L${X+3.8} ${-47+h}Q${X} ${-46+h} ${X-3.8} ${-47+h}L${X-4.4} -44.6z`,X-4,-47,8,h,k,{under:.1,lw:.8})});R(x,-14,-14,13,6,1,'#D9A25E',{under:0,lw:.7});E(x,8,-10.4,5.4,2.6,'#F2D08A',{under:0,lw:.7});
    for(const s of[-1,1]){S(x,`M${s*20.4} -57L${s*24.4} -55.4V-3L${s*20.4} -5z`,s<0?-24.4:20.4,-57,4,54,lt(c,.06));knob(x,s*23.2,-30,1)}}
  };
D['wardrobe/top']=[40,30,x=>{use(x,'suitcase',8,2,.62);E(x,-9,0,6,3.2,'#F0B8C6',{lw:.8});R(x,-13.4,-4.4,8.8,4.6,1.6,'#F0B8C6',{lw:.8,under:0});R(x,-13.6,-1,9.2,1.8,.4,'#7B5AA6',{lw:.5,under:0})}];
D.wardrobe=[48,70,x=>ward(x,0)];D['wardrobe/open']=[60,70,x=>ward(x,1)];

/* ================= living room ================= */
D.perch=[30,58,x=>{contact(x,0,.6,13,3,.5);E(x,0,-1.8,10.4,2.7,'#C98A58');tube(x,'M0 -3V-41','#D9A441',2.2);Wd(x,-12.4,-43.4,24.8,3.4,1.7,'#B9784A');for(const s of[-1,1])S(x,`M${s*7} -47H${s*13.6}L${s*12} -42.6H${s*8.6}z`,s<0?-14:7,-47,7,5,'#9FC4CE',{lw:.8,under:0})}];
D['perch/food']=[32,58,x=>{for(const[a,b,c]of[[8.2,-47.4,'#E2394A'],[10.4,-48,'#F2C14E'],[12.4,-47.2,'#6CB552']])E(x,a,b,1.6,1.5,c,{under:0,lw:.6});F(x,el(-10.3,-46.8,2.6,.8),'#7CC8F0')}];
D['perch/dirt']=[36,58,x=>{B.at(x,10.6,-39.6,.9,1,g=>S(g,'M-3.8 -2.2H3.8L2.2 2.2H-2.2z',-4,-2,8,4,'#9FC4CE',{line:INK,lw:1,under:0}));for(const[a,b]of[[-9,-1],[-5,1.4],[5,1.6],[9,-.6],[1,2.6],[12.4,2]])E(x,a,b,1.5,.9,'#4A2F3A',{under:0,lw:.5});B.at(x,-11,-1,.7,.74,g=>use(g,'feather',0,0,1));B.at(x,8.6,-3,-.3,.5,g=>use(g,'core',0,0,1))}];
D.shelf=[44,64,x=>{K.shelf(x,-21,-60,42,60,{rows:3,shadow:true,col:'#C08656',line:line('#C08656'),lw:LW,rnd:SN.rng(12)});B.at(x,-9,-60,0,.52,g=>use(g,'lantern',0,0,1));B.at(x,10,-60,0,.5,g=>K.plant(g,-13,-26,26,26,{kind:'fern',pot:'#E98AA2',shadow:false}))}];
D['shelf/wall']=[44,34,x=>{const c='#C08656';soft(x,'M-18 2H18','#3a1238',4,.3);for(const s of[-1,1])S(x,`M${s*15-1.4} 0H${s*15+1.4}V5Q${s*13} 4 ${s*15-1.4} 0z`,s*15-2,0,4,5,dk(c,.2),{under:0,lw:.7});K.books(x,-18,-17,21,17,{rnd:SN.rng(31)});B.at(x,8,0,0,.62,g=>use(g,'lantern',0,0,1));B.at(x,16,0,0,.42,g=>use(g,'bear',0,0,1));Wd(x,-20,-1,40,4,1.2,c,{light:.4})}];
D.vaseshelf=[38,32,x=>{const c='#A9704A';contact(x,0,.6,18,3.2,.5);for(const s of[-1,1])S(x,`M${s*14} -22Q${s*11.4} -11 ${s*15} 0H${s*12.4}Q${s*8.6} -11 ${s*10.6} -22z`,s<0?-15:8,-22,7,22,c,{under:0});R(x,-14,-25,28,8,1.2,c);K.inset(x,-8,-23.4,16,4.6,{col:c});knob(x,0,-21);Wd(x,-16.5,-29,33,4.4,1.6,lt(c,.12));S(x,'M-11 -29Q0 -27.6 11 -29L8.6 -23.6Q5.6 -25.6 3 -23.6Q0 -21.4 -3 -23.6Q-5.6 -25.6 -8.6 -23.6z',-11,-29,22,8,'#FFF6E6',{lw:.7,under:0,dark:.12})}];
/* the vase: every repair stays on it for good */
const PATCH=[[-3,-9,.3],[3.4,-6,-.5],[-1,-4,.1],[4,-11,.6],[-4.6,-5.6,-.2],[1,-13,.4],[-1.6,-15,-.3],[2,-9,.9],[5.4,-8,.2]];
for(let n=0;n<10;n++)D['vase'+n]=[22,34,x=>{for(const[a,b,c]of[[-5,-27,'#F58FB4'],[5,-28,'#F2C14E'],[0,-31,'#F07F5A']]){L(x,`M0 -17Q${a*.3} -22 ${a} ${b}`,'#4E9A58',1.2);for(let i=0;i<6;i++)path(x,el(a+cos(i*1.05)*2.2,b+sin(i*1.05)*2.2,1.7),c,line(c),.45);F(x,el(a,b,1.3),'#FFF6E6')}
  S(x,'M-3.6 -18H3.6L2.8 -14.6Q9 -11 7.6 -4.6Q6.6 -.2 4 0H-4Q-6.6 -.2 -7.6 -4.6Q-9 -11 -2.8 -14.6z',-8,-18,16,18,'#4FB9BE',{side:1,light:.55,line:INK,lw:1.15});L(x,'M-7.4 -9Q0 -6.6 7.4 -9M-7 -4Q0 -1.8 7 -4','#FFD166',1);G(x,'M-5 -11q-1.2 3 -.6 6',1.2,.8);
  for(let i=0;i<n;i++){const[a,b,r]=PATCH[i];B.at(x,a,b,r,1,g=>{rr(g,-2.1,-1.5,4.2,3,.7,['#F7E3C8','#F7B6C8','#FFF1C4'][i%3],INK,.6);L(g,'M-1 -.6v1.2M1 -.6v1.2',INK,.45)})}},4];
D.sideboard=[54,46,x=>{const c='#A9704A';contact(x,0,.6,30,4,.5);for(const s of[-1,1])R(x,s*21-1.8,-5,3.6,5,.8,dk(c,.15),{under:0});Wd(x,-25,-28,50,24,2,c);for(const X of[-22.6,8]){K.inset(x,X,-23.6,14.6,16.4,{col:c,r:1.6});knob(x,X<0?-10.6:10.6,-15.4)}for(const y of[-23.6,-15]){K.inset(x,-6.4,y,12.8,7.4,{col:c});knob(x,0,y+3.7)}Wd(x,-27,-31,54,4,1.6,lt(c,.12));
  }];
D['sideboard/cups']=[54,46,x=>{for(const[X,k]of[[-16,1],[-7,.8]])B.at(x,X,-31,0,k,g=>{S(g,'M-3 -13H3Q3 -6.6 0 -6Q-3 -6.6 -3 -13z',-3,-13,6,7,'#E8BE5C',{under:0,lw:.8});L(g,'M-3 -12Q-6 -11 -3 -8M3 -12Q6 -11 3 -8',line('#E8BE5C'),.9);R(g,-.8,-6.4,1.6,3.4,0,'#E8BE5C',{under:0,lw:.5});R(g,-3,-3.2,6,3.2,.6,'#6E4A3A',{under:0,lw:.7})})}];
D['sideboard/things']=[54,46,x=>{K.frame(x,4,-44,10,13,{pic:'portrait',shadow:0,lw:.7});B.at(x,20,-31,0,.5,g=>use(g,'flowers',0,0,1))}];
D.cupboard=[42,64,x=>{const c='#8FBFB4';contact(x,0,.6,24,4,.5);R(x,-19,-26,38,24,1.4,c,{dark:.16});R(x,-17.6,-2.8,35.2,2.8,.4,dk(c,.45),{under:0,rim:0});for(const s of[-1,1]){K.inset(x,s<0?-17:1,-22,16,17,{col:c});knob(x,s*3,-14)}Wd(x,-20.4,-29,40.8,3.8,1.4,'#D9A066');R(x,-18,-60,36,31,1.6,c,{dark:.1});R(x,-19.6,-63,39.2,4.4,1.6,lt(c,.15),{under:.1});
  for(const s of[-1,1]){const X=s<0?-15.6:1.2;rr(x,X,-56,14.4,24.6,1.2,lin(x,0,-56,0,-31,[0,'#6E8E8A'],[1,'#8FAEA6']),line(c),.8);x.fillStyle='#E9D2AE';x.fillRect(X+.6,-44.6,13.2,1.4);x.fillRect(X+.6,-33,13.2,1.4)}
  for(const[n,X,Y,k]of[['flour',-11.6,-33,.5],['berries',-4.4,-33,.34],['sugar',5.4,-33,.44],['jam',12,-33,.42],['pasta',-12,-44.6,.42],['mug',-5,-44.6,.42],['milk',5,-44.6,.4],['honey',12,-44.6,.4]])use(x,n==='honey'?'jam':n,X,Y,k);for(const s of[-1,1]){const X=s<0?-15.6:1.2;F(x,`M${X+2} -32L${X+8} -56h3L${X+5} -32z`,'rgba(255,255,255,.28)')}}];

/* ================= kitchen ================= */
const fridge=(x,open)=>{const c='#A9D3CC';contact(x,0,.6,19,3.8,.52);for(const s of[-1,1])R(x,s*11-2,-3,4,3,.6,dk(c,.5),{under:0,rim:0});R(x,-15,-61,30,58.6,5,c,{dark:.17});
  if(!open){L(x,'M-14.6 -40H14.6',line(c),1.1);G(x,'M-14 -38.8H14',.7,.7);for(const[y,h]of[[-52,8],[-35,11]])tube(x,`M-10.6 ${y}V${y+h}`,'#E4EAEE',1.6);G(x,'M9.4 -57V-44M9.4 -36V-20',1.7,.5);B.at(x,3.4,-30,.06,1,g=>{rr(g,-5,-6,10,12,.4,'#FFFDF6',line('#D9CBB8'),.6);L(g,'M-3.4 -3h6.8M-3.4 -.8h6.8M-3.4 1.4h4.6',al('#6A5AA0',.8),.6);F(g,el(0,-5.6,1.3),'#E9425E')});F(x,B.heart(-2,-48.6,2),'#E9425E');F(x,B.star(4.6,-50,2.4),'#FFC936');rr(x,1,-17,6,5,.5,'#FFE19A',line('#D9A441'),.5)}
  else{R(x,-12.4,-57.6,24.8,50,2,'#F4FBFF',{light:.4,dark:.08,under:0});for(const y of[-44,-31,-19])R(x,-12,y,24,1.4,.4,'#B9D6E6',{under:0,lw:.4});for(const[n,X,Y,k]of[['milk',-7,-44,.48],['cake',4,-44,.44],['cheese',-5.6,-31,.5],['berries',6,-31,.42],['carrot',-7,-19,.44],['apple',0,-19,.44],['pot',7,-19,.4],['egg',-7.4,-8,.5],['egg',-2,-8,.5],['peas',6,-8,.4]])use(x,n,X,Y,k);S(x,'M15 -61L23.4 -57.6V-1.6L15 -4z',15,-61,9,59,lt(c,.1),{side:1});tube(x,'M21.4 -40V-28','#E4EAEE',1.3)}};
D.fridge=[34,64,x=>fridge(x,0)];D['fridge/open']=[58,64,x=>{x.fillStyle=rad(x,0,-30,34,[0,'rgba(220,244,255,.75)'],[1,'rgba(220,244,255,0)']);x.fillRect(-34,-64,68,68);fridge(x,1)}];
D['fridge/left']=[58,64,x=>{x.save();x.scale(-1,1);D['fridge/open'][2](x);x.restore()}];
const stove=(x,lit)=>{const c='#F3E4CE';contact(x,0,.6,20,3.6,.52);R(x,-15,-3.4,30,3.4,.4,dk(c,.5),{under:0,rim:0});R(x,-16.4,-35.6,32.8,33.6,1.6,c,{dark:.17});R(x,-16.4,-35.6,32.8,7.4,[1.4,1.4,0,0],'#D9705E',{under:.1});for(const a of[-12.4,-7.4,7.4,12.4])knob(x,a,-31.8,1.7,'#FFF6E6');rr(x,-3.4,-34,6.8,4,.8,'#3E3648',line(c),.5);L(x,'M-1.8 -32h3.6','#8FE39A',.9);
  R(x,-13,-24,26,18,2,'#4B4458',{under:0,light:.1,rim:.2});rr(x,-10.4,-20.4,20.8,11.8,1.4,lit?rad(x,0,-13,13,[0,'#FFD98A'],[1,'#E0752E']):lin(x,0,-20,0,-8,[0,'#2E2838'],[1,'#6B6076']),line('#4B4458'),.5);G(x,'M-7 -9.6L-1 -19.6h2.8L-4 -9.6z',.3,.3);tube(x,'M-11.6 -25.6H11.6','#E4EAEE',1.5);R(x,-17,-39,34,4.2,1.4,'#5E586C',{light:.35,under:0});L(x,'M-8 -39.4H8',line('#4B4458'),2)};
D.stove=[42,42,x=>stove(x,0)];D['stove/lit']=[42,42,x=>stove(x,1)];
const pot=(x,food)=>{const c='#CF4F5E';for(const s of[-1,1])tube(x,`M${s*11} -8.4h${s*2.6}`,'#4B4458',1.5);R(x,-11.4,-12.4,22.8,12,[1,1,4,4],c);if(food){E(x,0,-12.6,12,3.4,'#E8808A',{under:0});path(x,el(0,-12.4,9.6,2.3),food,line(food),.6)}G(x,'M-8 -9v5',1.6,.7)};
D.pot=[32,18,x=>pot(x,0)];D.lid=[26,10,x=>{E(x,0,-1.8,12.2,3,'#E0707C',{under:0});E(x,0,-5.6,2.2,1.8,'#F2C14E',{under:0})}];
const FOOD={soup:'#F0913A',macaroni:'#FFD34E',cake:'#F7D9A8',porridge:'#F7E7C8',pancakes:'#E8B05A',jam:'#C4264C',eggs:'#FFF6D8',dumplings:'#FBEBD0',salad:'#9AD46A',pies:'#DE9540'};
for(const k in FOOD)D['pot/'+k]=[32,20,x=>{pot(x,FOOD[k]);if(k==='macaroni')for(const a of[-5,0,5])L(x,`M${a-2} -12q2 -2.4 4 0`,'#FFF1B8',1.3);else if(k==='soup')for(const[a,c]of[[-5,'#6CB552'],[1,'#F2C14E'],[5,'#E2394A']])F(x,el(a,-12.4,1.3,.8),c);else if(k==='dumplings')for(const a of[-5,0,5])E(x,a,-13,2.8,1.8,'#FFF6E6',{under:0,lw:.6});else if(k==='eggs')for(const a of[-4,4]){F(x,el(a,-12.5,3,1.4),'#fff');F(x,el(a,-12.7,1.3,.8),'#FFB52E')}}];
D.burnt=[32,20,x=>pot(x,'#3A2A33')];
D.foam=[28,14,x=>{for(const[a,b,r]of[[-8,-3,4],[8,-3,4],[-3,-5,5],[4,-6,5],[0,-2.6,4]])E(x,a,b,r,r*.85,'#F9A9BE',{under:.1,line:INK,lw:.95,rim:.9})}];
D.cab22=[24,32,x=>counter(x,22,29,{drawer:1})];D.cab24=[26,32,x=>counter(x,24,29,{drawer:1})];D.cab38=[40,32,x=>counter(x,38,29,{doors:2})];
D.warmer=[24,46,x=>{x.translate(0,29);contact(x,0,-28.6,10,2,.4);R(x,-8,-39.4,16,10.6,3,'#EFA7B8');rr(x,-5.6,-34.4,5,2.6,.8,'#FFF6E6',line('#EFA7B8'),.5);path(x,el(4.4,-33,1.3),'#A8667A')}];
D['warmer/bottle']=[14,24,x=>use(x,'bottle',0,0,.68)];
D['warmer/front']=[24,46,x=>{x.translate(0,29);R(x,-8,-37,16,8.2,[1,1,3,3],'#EFA7B8');rr(x,-5.6,-34,5,2.6,.8,'#FFF6E6',line('#EFA7B8'),.5);path(x,el(4.4,-32.8,1.4),'#A8667A')}];
D.led0=[6,6,x=>{x.fillStyle=rad(x,0,-3,3,[0,'#FF9A5A'],[.4,'#FF7A3A'],[1,'rgba(255,110,50,0)']);x.fillRect(-3,-6,6,6)}];D.led1=[6,6,x=>{x.fillStyle=rad(x,0,-3,3,[0,'#E6FFD8'],[.4,'#7FE07A'],[1,'rgba(110,220,110,0)']);x.fillRect(-3,-6,6,6)}];
D.coffee=[26,30,x=>{x.translate(0,29);contact(x,0,-28.6,13,2.2,.4);const c='#C9505E';R(x,-10,-53,20,8,2.4,c);R(x,-10,-47,6.4,18,1,c);R(x,-10.6,-31.6,21.2,2.8,1,'#4B4458',{under:0});R(x,-1.4,-46,7,3.4,.8,'#D9E2EC',{under:0,lw:.7});knob(x,5.6,-49,1.4,'#FFF1C4');G(x,'M-7.4 -51v4M-7.4 -44v10',1.2,.6)}];
D['coffee/cup']=[14,12,x=>{L(x,'M3.4 -6Q7.4 -6 6 -3Q5 -1.6 3 -2',line('#FFFDF6'),2.2);L(x,'M3.4 -6Q7.4 -6 6 -3Q5 -1.6 3 -2','#FFFDF6',.9);S(x,'M-4.6 -7.6H4.6Q4.4 0 1.4 0H-1.4Q-4.4 0 -4.6 -7.6z',-4.6,-8,9,8,'#FFFDF6',{line:INK,lw:.95});F(x,B.heart(0,-3.8,1.5),'#E9425E')}];
D['coffee/full']=[12,4,x=>path(x,el(0,-1.6,4.4,1.4),'#7A4430',INK,.6)];
D.dish=[40,48,x=>{counter(x,38,29,{doors:2});tube(x,'M-9 -30V-42Q-9 -46 -5 -46Q-1.6 -46 -1.6 -41','#D9E2EC',2);R(x,-17,-31,20,3,1.2,'#D9E2EC',{under:0});L(x,'M5 -30.4H17M5 -35H17M5 -30V-36M17 -30V-36',line('#B9C6D4'),1.1);for(let i=0;i<3;i++)B.at(x,8+i*3.4,-31,.16,1,g=>E(g,0,-6,2.4,6,i%2?'#CFE6F4':'#FFFDF6',{under:0,lw:.8}))}];
const dishw=(x,o)=>{const c='#E3EAEC';contact(x,0,.6,17,3.4,.5);R(x,-14,-3,28,3,.4,dk(c,.5),{under:0,rim:0});R(x,-15,-34,30,32,1.6,c,{dark:.16});R(x,-15,-34,30,6.6,[1.6,1.6,0,0],'#8FBFB4',{under:.1});knob(x,9.6,-30.8,1.5,'#FFF6E6');for(const a of[-10.6,-7])F(x,el(a,-30.8,1.1),a<-9?'#FFC936':'#FFF6E6');
  if(o===2){R(x,-13,-27,26,20,1,'#3F5566',{light:0,rim:0,under:0});for(let i=0;i<5;i++)E(x,-8.6+i*4.4,-15.6,2.4,7,i%2?'#CFE6F4':'#FFFDF6',{under:0,lw:.8});for(const y of[-11,-9])L(x,`M-12 ${y}H12`,'#C9D3DF',1.2);S(x,'M-15 -7H15L17 1H-17z',-17,-7,34,8,lt(c,.1),{under:0})}
  else{tube(x,'M-9.6 -24.4H9.6','#C9D3DF',1.6);E(x,0,-13.4,8,8,o?'#8FD0EC':'#C9DDE6',{under:0});E(x,0,-13.4,5,5,o?'#D6F1FF':'#EEF5F7',{under:0,lw:.7});if(!o){L(x,'M-10.8 -18v9M-12 -18v3M-9.6 -18v3',line('#8E9BB0'),.9);L(x,'M10.8 -18v9',line('#8E9BB0'),1.2)}}};
D.dishw=[36,36,x=>dishw(x,0)];D['dishw/run']=[36,36,x=>dishw(x,1)];D['dishw/open']=[40,36,x=>dishw(x,2)];
D.bin=[26,30,x=>{contact(x,0,.6,13,3,.55);const c='#7FA78E';S(x,'M-10 -21H10L8.4 -1.4Q0 .6 -8.4 -1.4z',-10,-21,20,21,c,{side:1});for(const a of[-5,0,5])soft(x,`M${a} -18L${a*.86} -3`,dk(c,.5),1.3,.4);R(x,-4,-3.4,8,2.6,1,'#4B4458',{under:0});G(x,'M-7.4 -17L-6.4 -6',1.4,.5)}];
D['bin/lid']=[26,8,x=>{S(x,'M-11.4 0Q-11 -5.4 0 -5.6Q11 -5.4 11.4 0Q0 1.6 -11.4 0z',-11.4,-6,23,6,'#8FB99E');R(x,-3,-7.4,6,2.6,1.2,'#5E7F6C',{under:0,lw:.8})}];
D['bin/full']=[24,12,x=>{use(x,'wad',-4,0,.62,.2);use(x,'banana',4,1,.52,.3)}];
D.bowl=[26,12,x=>{contact(x,0,.4,14,2.8,.5);S(x,'M-8 -8.4H8L11.4 -.8Q0 1.4 -11.4 -.8z',-11,-8,23,9,'#2FA0A6',{light:.4});E(x,0,-8.4,8.6,2.4,'#25787E',{under:0,round:0,light:0});B.paw2(x,0,-3,.42)}];
D['bowl/food']=[26,14,x=>{for(const[a,b]of[[-4.6,-8.6],[4.6,-8.6],[0,-10.4],[-2,-8.4],[2.4,-9]])E(x,a,b,2.5,1.9,'#B5703C',{under:0,lw:.7})}];
D['bowl/dirt']=[36,14,x=>{for(const[a,b]of[[-14,-1],[-11,1.6],[13,.4],[15,-2.4],[10,2]])E(x,a,b,1.4,1.1,'#B5703C',{under:0,lw:.7,line:INK});L(x,'M-4 -8.4q1.6 .8 3 .2M2 -8q1 .4 2 .2','rgba(255,255,255,.7)',.7)}];

/* ================= the table ================= */
const table=(x,c)=>{contact(x,0,1,49,5.4,.5);for(const a of[-31,31])S(x,`M${a-2.2} -14H${a+2.2}L${a+1.5} 0H${a-1.5}z`,a-2,-14,4,14,'#A9704A',{under:0});R(x,-3.4,-14,6.8,12,1,'#A9704A',{under:0});S(x,'M-11 -.4Q0 -5 11 -.4z',-11,-4,22,4,'#A9704A',{under:0});
  let d='M-45.6 -26Q-47 -17 -44.6 -9.6';for(let i=0;i<9;i++)d+=`q4.95 ${i%2?1.6:4.4} 9.91 ${[.7,.5,.3,.1,0,-.1,-.3,-.5,-.7][i]}`;d+='Q47 -17 45.6 -26z';const p=S(x,d,-46,-27,92,21,c,{dark:.16});inside(x,p,()=>{folds(x,[[-37,-20,-40,-6,3.4],[-25,-18,-27,-5,3.4],[-11,-17,-12,-4,3.4],[3,-17,3,-4,3.4],[17,-17,18,-5,3.4],[29,-19,32,-5,3.4],[39,-21,42,-7,3]],mix(c,'#9a86b8',.35),.6);L(x,'M-46 -12.6Q-26 -8.6 0 -10.6T46 -12.6','rgba(217,84,104,.55)',1.2)});
  E(x,0,-26.2,45.8,7.8,c,{light:.35,dark:.07,under:0});L(x,el(0,-26.2,40.6,6),'rgba(217,84,104,.45)',.9)};
const plate=(x,X,Y,f)=>{E(x,X,Y,7,2.3,'#FFFFFF',{under:0,lw:.75,light:.6});if(f)E(x,X,Y-.8,4.4,1.5,f,{under:0,lw:.5});else F(x,el(X,Y,4.4,1.2),al('#B9A7D0',.4))};
D.table=[96,38,x=>table(x,'#FBF4EA')];
D['table/idle']=[40,26,x=>{B.at(x,-1,0,0,.66,g=>use(g,'applebowl',0,0,1));B.at(x,15,1.4,0,.5,g=>use(g,'mug',0,0,1))}];
D['table/lay']=[86,14,x=>{for(const[a,b]of[[-30,-3.6],[30,-3.6],[-17,.8],[17,.8]]){plate(x,a,b);L(x,`M${a-9} ${b+1}l1 -3.4M${a+9} ${b+1}l-1 -3.4`,line('#B9C6D4'),1)}}];
for(const k in FOOD)D['table/'+k]=[86,34,x=>{for(const[a,b]of[[-30,-3.6],[30,-3.6],[-17,.8],[17,.8]])plate(x,a,b,FOOD[k]);use(x,{eggs:'friedeggs'}[k]||k,0,.6,k==='cake'?.86:.8)}];
D['table/plates']=[80,28,x=>{use(x,'plates',-4,1,.8);for(const[a,b]of[[-25,-4],[23,-3]]){plate(x,a,b);for(const q of[-2,0,2.4])F(x,el(a+q,b-.4+q*.1,.7,.45),'#B5703C')}B.at(x,14,1,0,.6,g=>use(g,'glass',0,0,1));for(const[a,b]of[[-14,0],[4,2.4],[10,-6],[28,1]])F(x,el(a,b,.8,.5),'#B5703C')}];

/* ================= hall, cupboards in the wall, doors ================= */
D.doormat=[42,16,x=>{contact(x,0,-5,23,8,.3);const d='M-15.4 -11.4H15.4L19 -.6H-19z';for(let i=0;i<13;i++){L(x,`M${-15+i*2.5} -11.6v-1.6`,'#8E5A38',.8);L(x,`M${-18.6+i*3.1} -.6v1.8`,'#8E5A38',.9)}const p=S(x,d,-19,-12,38,11,'#C08A56',{under:.2});inside(x,p,()=>{const q=SN.rng(4);for(let i=0;i<120;i++)L(x,`M${q()*38-19} ${-q()*12}l${q()-.5} -1.2`,q()<.5?'rgba(255,236,196,.35)':'rgba(90,40,30,.3)',.5)});L(x,'M-13.4 -10H13.4L16 -2.4H-16z','rgba(122,50,60,.75)',1);F(x,B.heart(0,-5.6,2.9),'#A83A4E')}];
D.activity=[46,16,x=>{contact(x,0,0,25,4,.35);S(x,'M-20 -1L-13 -7H12L20 -1Q0 2 -20 -1z',-20,-7,40,8,'#F3E3C4',{under:0});L(x,'M-13 -3l5 -1.6 3 2 4 -2.4','#3E8EDB',.8);for(const[a,b,r,c]of[[-15,-1.6,.4,'#E9425E'],[14,-3,-.5,'#5AA85C'],[17,-.6,.2,'#FFC936']])B.at(x,a,b,r+1.57,1,g=>{R(g,-1,-3.4,2,6.4,.5,c,{under:0,lw:.7});F(g,'M-.8 -3.4L0 -5L.8 -3.4z',c)})}];
for(let g=0;g<6;g++)D['rocket'+g]=[34,46,x=>B.rocket(x,0,0,1,g)];
D.fuse=[24,56,x=>{const c='#8E9BA8';soft(x,'M0 -52V-60','#4B4458',1.6,.9);L(x,'M0 -53V-62',line(c),1.6);R(x,-11,-54,22,28,2,c,{dark:.2});R(x,-8.6,-51,17.2,22,1,'#4B5468',{under:0,light:0,rim:.15});for(const a of[-5,0,5]){R(x,a-1.8,-49,3.6,9,.8,'#FFF1D6',{under:0,lw:.6})}F(x,B.star(-7.4,-28,1.2),'#FFE19A')}];
D['fuse/bolt']=[12,12,x=>S(x,'M1.6 -11L-4 -4.6H-.6L-1.8 0L4 -6.4H.6z',-4,-11,8,11,'#FFC936',{under:0,line:INK,lw:.9})];
D['fuse/lever']=[8,12,x=>{tube(x,'M0 0V-8','#E4EAEE',1.6);E(x,0,-9,2.5,2.4,'#E9425E',{under:0})}];
D.spark=[12,12,x=>{x.fillStyle=rad(x,0,-6,6,[0,'rgba(255,246,190,.95)'],[1,'rgba(255,210,100,0)']);x.fillRect(-6,-12,12,12);F(x,B.star(0,-6,5,.25,6),'#FFFDE8')}];
D.panel=[22,60,x=>{R(x,-9.6,-57,19.2,25,4,'#EEF1F4',{dark:.12});rr(x,-7.2,-54.4,14.4,14.4,3,lin(x,0,-54,0,-40,[0,'#33425E'],[1,'#22304A']),line('#C9D3DF'),.7);path(x,el(0,-36,1.9),'#C9D3DF',line('#C9D3DF'),.6)}];
D['panel/calm']=[14,10,x=>{L(x,'M-4.4 -6.4q1.4 -1.6 2.8 0M1.6 -6.4q1.4 -1.6 2.8 0','#8FE8EE',1.1);L(x,'M-2.4 -3q2.4 1.8 4.8 0','#8FE8EE',1.1)}];
D['panel/ask']=[14,12,x=>{F(x,el(-3.2,-6.4,1.4,1.8)+el(3.2,-6.4,1.4,1.8),'#FFD166');L(x,'M-5 -9.4q1.6 -1.4 3 -.8M2 -11q1.6 -1 3.2 .4','#FFD166',1.1);L(x,'M-1.6 -2.2q1.6 -1.4 3.2 0','#FFD166',1.2)}];
const door=(x,c,open)=>{contact(x,0,.4,20,3,.4);R(x,-17,-65,34,65,[3,3,0,0],'#F3E9DC',{dark:.14});if(!open){Wd(x,-14,-62,28,61,[2,2,0,0],c,{dark:.2});rr(x,-10,-57,20,18,3,lin(x,0,-57,0,-39,[0,'#CFE6EE'],[1,'#F4EBD0']),line(c),.9);L(x,'M0 -57V-39M-10 -48H10',line(c),1.4);G(x,'M-8 -42L-3 -55',1.6,.5);K.inset(x,-10,-34,20,13,{col:c});K.inset(x,-10,-18,20,13,{col:c});knob(x,10.6,-30,1.9)}
  else{rr(x,-14,-62,28,61,[2,2,0,0],lin(x,0,-62,0,0,[0,'#3F4A70'],[.6,'#7A6FAE'],[1,'#B9A0B8']),line(c),.9);S(x,'M-14 -62L-25 -58V3L-14 -1z',-25,-62,11,65,c,{side:1});knob(x,-22.4,-29,1.7)}};
D.door=[38,68,x=>door(x,'#B9604A',0)];D['door/open']=[54,68,x=>door(x,'#B9604A',1)];D['door/train']=[38,68,x=>door(x,'#3F6E60',0)];D['door/train/open']=[54,68,x=>door(x,'#3F6E60',1)];D['door/granny']=[38,68,x=>door(x,'#5E93B4',0)];D['door/granny/open']=[54,68,x=>door(x,'#5E93B4',1)];
D.bell=[14,16,x=>use(x,'bell',0,0,.6)];

/* ================= villa ================= */
D.fireplace=[64,60,x=>{const c='#C98A74';contact(x,0,.8,36,4,.5);K.brick(x,-28,-50,56,50,{col:c,size:[10,5.4]});L(x,rd(-28,-50,56,50,1),line(c),LW);S(x,'M-15 -2V-22Q-15 -34 0 -34Q15 -34 15 -22V-2z',-15,-34,30,32,'#4A2F38',{light:0,rim:0,under:0});for(let i=0;i<7;i++){const a=Math.PI*(1+(i+.5)/7);B.at(x,cos(a)*17,-21+sin(a)*15.4,a+1.57,1,g=>R(g,-3,-3,6,5.4,.6,lt(c,.2),{under:0,lw:.7}))}Wd(x,-32,-54,64,5.4,1.6,'#A9704A');R(x,-20,-3,40,3.4,1,'#A99A9E',{under:0});for(const[a,b,r]of[[-5,-3.4,.12],[5,-3.4,-.12],[0,-6.6,.02]])B.at(x,a,b,r,1,g=>{Wd(g,-8,-2.2,16,4.4,2,'#8E5A38',{lw:.8});E(g,8,0,1.8,2.2,'#E3BE8A',{under:0,lw:.6})});B.at(x,-22,-54,0,.62,g=>use(g,'candle',0,0,1));B.at(x,20,-54,0,.6,g=>use(g,'flowers',0,0,1));K.frame(x,-7,-66,14,12,{lw:.7,shadow:0})},12];
D.ember=[34,12,x=>{x.fillStyle=rad(x,0,-4,16,[0,'rgba(255,150,60,.95)'],[1,'rgba(255,110,40,0)']);x.save();x.translate(0,-2);x.scale(1,.45);x.fillRect(-17,-17,34,34);x.restore()}];
const boxd=(x,n)=>{const c='#D8A872';contact(x,0,.6,22,3.6,.5);if(n){R(x,-15,-24,30,9,.6,dk(c,.45),{light:0,rim:0,under:0});if(n>3)use(x,'rug',13,-18,.62,-1.2);if(n>2)use(x,'lamp',7,-17,.7,.14);if(n>1)use(x,'flowers',-2,-18,.6);use(x,'cushion',-7,-15.4,.72,-.2)}
  R(x,-17,-19,34,19,.8,c);if(!n){S(x,'M-17 -19L-12 -24H12L17 -19z',-17,-24,34,5,lt(c,.25),{under:0});R(x,-3,-24,6,12,0,'#E98A6A',{under:0,lw:.6})}else for(const s of[-1,1])S(x,`M${s*17} -19L${s*24} -14.6L${s*22.4} -9.6L${s*17} -14.6z`,s<0?-24:17,-19,7,10,lt(c,.2),{under:0});F(x,B.heart(-8,-8,2.4),'rgba(217,84,104,.8)');L(x,'M5 -9.4v5M3.4 -8l1.6 -1.6 1.6 1.6M10 -9.4v5M8.4 -8l1.6 -1.6 1.6 1.6','rgba(110,60,50,.75)',.9)};
for(let n=0;n<5;n++)D['box'+n]=[52,40,x=>boxd(x,n)];
D.dock=[36,26,x=>{contact(x,0,.4,18,3,.45);S(x,'M-12 -6V-20Q-12 -23.4 -8 -23.4H8Q12 -23.4 12 -20V-6z',-12,-23,24,17,'#E6EAF0',{dark:.14});rr(x,-6,-19.6,12,5,1.4,'#33425E',line('#C9D3DF'),.6);F(x,B.heart(0,-17,1.5),'#8FE8EE');S(x,'M-16 -.4L-13 -7H13L16 -.4z',-16,-7,32,7,'#C9D1DC',{under:0});L(x,'M-9 -3.6H9',al(INK,.3),1);L(x,'M12 -16Q18 -16 17 -4',line('#8E9BB0'),1.4)}];

/* ================= train ================= */
const small=(x,w=24,h=22,c='#B9804E')=>{contact(x,0,.5,w*.6,3,.5);for(const s of[-1,1])S(x,`M${s*(w/2-2)} ${-h+3}L${s*(w/2-1)} 0H${s*(w/2-4)}L${s*(w/2-5)} ${-h+3}z`,s<0?-w/2:w/2-5,-h,5,h,c,{under:0});Wd(x,-w/2-1,-h,w+2,4,1.4,c)};
D['kettle/train']=[34,64,x=>{contact(x,0,.6,17,3.6,.5);R(x,-12,-9,24,9,1.4,'#4B5468',{under:.1});K.metal(x,-12,-55,24,46.6,{copper:true,r:[4,4,2,2],line:line('#E39A63'),lw:LW});for(const y of[-49,-15])R(x,-13,y,26,3,1.2,'#D9A441',{under:0,lw:.8});S(x,'M-10 -55Q-8 -62 0 -62Q8 -62 10 -55z',-10,-62,20,7,'#D98E5C');tube(x,'M0 -62V-68','#8E9BB0',2.4);E(x,0,-38,5.4,5.4,'#FFFDF6',{under:0});L(x,'M0 -38L2.8 -41',INK,.9);F(x,el(0,-38,.8),'#E9425E');tube(x,'M-2.4 -21H2.4Q4 -21 4 -18','#D9A441',2);E(x,0,-24,2.2,2,'#CF4F5E',{under:0,lw:.8});R(x,-7,-11.4,14,2,.6,'#B9C6D4',{under:0,lw:.6})}];
D['kettle/granny']=[32,60,x=>{small(x,26,22);const y=-22;for(const s of[-1,1])R(x,s*5-1.4,y-3,2.8,3,.6,'#B9822A',{under:0});S(x,`M-7 ${y-3}Q-13.6 ${y-12} -11 ${y-22}Q-6 ${y-27} 0 ${y-27}Q6 ${y-27} 11 ${y-22}Q13.6 ${y-12} 7 ${y-3}z`,-12,y-27,24,24,'#E3AE4A',{side:1,light:.6});for(const s of[-1,1])L(x,`M${s*11} ${y-20}q${s*5} 1 ${s*2.4} 6`,line('#E3AE4A'),2.4);R(x,-8,y-29.4,16,3,1.2,'#C98A2E',{under:0});tube(x,`M-3 ${y-9.4}H1.6Q3.6 ${y-9.4} 3.6 ${y-6}`,'#C98A2E',1.9);E(x,-.6,y-12.4,2,1.9,'#D9546A',{under:0,lw:.8});L(x,`M-10.6 ${y-17}Q0 ${y-14} 10.6 ${y-17}`,line('#E3AE4A'),.8);G(x,`M-6.4 ${y-21}q-2 5 -.6 11`,1.8,.8);S(x,`M-4.4 ${y-29}Q-5.4 ${y-35} 0 ${y-35}Q5.4 ${y-35} 4.4 ${y-29}z`,-5,y-35,10,6,'#D9546A',{under:0});E(x,0,y-35.6,1.3,1.2,'#F2C777',{under:0,lw:.6})}];
D.kettle=[28,56,x=>{counter(x,24,29,{drawer:1});R(x,-9,-31,18,2.6,1,'#4B4458',{under:0});use(x,'kettle',-1,-30.4,.9)}];
D.sink=[36,54,x=>{const c='#EAF0F2';contact(x,0,.6,14,3,.5);S(x,'M-6 -18H6L7.6 0H-7.6z',-8,-18,16,18,c,{side:1});tube(x,'M0 -27V-36Q0 -40 4 -40Q7.4 -40 7.4 -36','#D9A441',2);for(const a of[-4.6,4.6])knob(x,a,-29.4,1.5);S(x,'M-16 -27H16Q14.4 -15.4 0 -15.4Q-14.4 -15.4 -16 -27z',-16,-27,32,12,c,{dark:.16});E(x,0,-27,16.6,2.8,c,{under:0});path(x,el(0,-26.8,13,1.7),'#A9D6E6',line('#A9D6E6'),.5);G(x,'M-12 -22q1.6 3 4.6 4',1.4,.8)}];
D.seat=[64,50,x=>{const c='#9A4254';contact(x,0,.6,35,4,.5);for(const s of[-1,1])R(x,s*26-2,-6,4,6,.8,'#6E4A3A',{under:0});Wd(x,-31,-47,62,8,3,'#A9683A');R(x,-29,-42,58,25,3,c,{tex:g=>{for(let i=0;i<4;i++)for(let j=0;j<2;j++)F(g,el(-21+i*14,-35+j*9,1.1),dk(c,.4))}});for(const a of[-14,14])S(x,`M${a-8} -43H${a+8}V-33Q${a+5} -31 ${a+3} -33T${a-2} -33T${a-8} -33z`,a-8,-43,16,11,'#F7F0E4',{under:0,lw:.7,dark:.1});R(x,-31,-19,62,10,3.4,lt(c,.1));Wd(x,-30,-9.4,60,4.4,1.2,'#A9683A')}];
D.kiosk=[68,74,x=>{const c='#5E93B4';contact(x,0,.6,38,4.4,.5);R(x,-29,-54,58,54,1.4,'#F3E9DC',{dark:.14});R(x,-23,-46,46,21,1,'#6B4A3A',{light:0,rim:0,under:0});x.fillStyle=rad(x,0,-44,30,[0,'rgba(255,214,130,.9)'],[1,'rgba(255,180,90,.12)']);x.fillRect(-23,-46,46,21);Wd(x,-28,-26,56,4,1.2,'#C98A58');Wd(x,-26,-22,52,20,1,c);for(const a of[-17,0,17])L(x,`M${a-8.6} -21V-3`,line(c),.8);use(x,'pies',-11,-26,.72);use(x,'tea',6,-26,.6);use(x,'jam',16,-26,.56);
  for(let i=0;i<8;i++){const X=-34+i*8.5;S(x,`M${-28+i*7} -62h7L${X+8.5} -48.6q-4.2 4 -8.5 0z`,X,-62,9,17,i%2?'#FFFDF6':'#D9546A',{under:.15,lw:.8})}R(x,-29,-65,58,4,1.4,'#C98A58',{under:0});E(x,0,-66,8,5.6,'#FFE08A');use(x,'pies',0,-62.6,.42)}];
D.platbin=[26,32,x=>{contact(x,0,.6,13,3,.5);const c='#5B7FA0';S(x,'M-10 -24H10L8.4 -1Q0 1 -8.4 -1z',-10,-24,20,24,c,{side:1});R(x,-11.4,-27,22.8,4,1.6,lt(c,.15),{under:0});E(x,0,-26,8,1.6,'#33425E',{under:0,round:0,light:0});F(x,B.star(0,-13,4),'#FFE19A')}];

/* ================= Granny's ================= */
D.fire=[40,64,x=>{const c='#5E5A66';contact(x,0,.6,20,3.8,.5);tube(x,'M0 -38V-64','#6E6A78',5);for(const s of[-1,1])S(x,`M${s*13} -6L${s*16} 0H${s*11}z`,s<0?-16:11,-6,5,6,c,{under:0});R(x,-17,-40,34,35,3,c,{light:.3});R(x,-19,-43,38,4.6,1.8,lt(c,.12),{under:0});R(x,-11.6,-33,23.2,18,3,'#3A3340',{light:0,rim:0,under:0});for(const a of[-8,-3,3,8])F(x,el(a,-9.6,1.1),'#3A3340');G(x,'M-14 -36v22',1.3,.35)}];
D['fire/door']=[40,64,x=>{L(x,rd(-11.6,-33,23.2,18,3),line('#5E5A66'),2.4);L(x,'M0 -32.6V-15.4M-11 -24H11',line('#5E5A66'),1.2);knob(x,14,-24,1.7,'#D9A441')}];
D.washtub=[50,40,x=>{const c='#B9804E';contact(x,0,.6,27,4,.5);S(x,'M-22 -21H22L18.4 -1Q0 1.4 -18.4 -1z',-22,-21,44,22,c,{tex:g=>{for(let a=-22;a<23;a+=6)L(g,`M${a} -22L${a*.84} 1`,al(dk(c,.6),.6),.8);fibres(g,-22,-21,44,22,SN.rng(6),'v',.12)}});for(const[a,b]of[[-15,21.4],[-6,19.6]])L(x,`M${-b} ${a}Q0 ${a+3} ${b} ${a}`,line('#8E9BB0'),2.6),L(x,`M${-b} ${a}Q0 ${a+3} ${b} ${a}`,'#B9C6D4',1.4);E(x,0,-21,22.4,4.6,c,{under:0});path(x,el(0,-20.8,19.6,3.3),'#6E4A3A',line(c),.6)}];
D['washtub/water']=[44,8,x=>{path(x,el(0,-4,19.4,3.2),'#8FCBE6',line('#6FB0D0'),.6);G(x,'M-12 -4.4q5 -1.4 9 0M3 -3q4 .8 8 -.6',.9,.8)}];
D['washtub/board']=[22,30,x=>B.at(x,0,0,.22,1,g=>{Wd(g,-8,-28,16,28,1.4,'#D9A25E');R(g,-5.8,-22,11.6,16,.6,'#C9D3DF',{under:0,lw:.7});for(let y=-20;y<-7;y+=2.4)L(g,`M-5 ${y}q2.6 1.4 5 0t5 0`,al(INK,.4),.7)})];
D['washtub/suds']=[44,16,x=>{for(const[a,b,r]of[[-13,-5,5],[-5,-7,6],[4,-6,5.4],[12,-5,5],[0,-3.4,5]])E(x,a,b,r,r*.8,'#EEF8FD',{under:.1,lw:.8});E(x,8,-9,4,3,'#F58FB4',{under:0,lw:.8});E(x,-9,-9.4,3.6,2.8,'#FFC936',{under:0,lw:.8})}];
D.jars=[56,64,x=>{Wd(x,-27,-60,54,60,1.6,'#A9704A');contact(x,0,1,30,3.6,.4);for(const y of[-56,-37.6,-19.2])rr(x,-24.6,y,49.2,16,.4,lin(x,0,y,0,y+16,[0,'#4A2C28'],[1,'#7A4E3C']),line('#A9704A'),.7)}];
['#C4264C','#E8A02E','#7FA33A','#8A3A6E'].forEach((c,i)=>{D['jar'+i]=[14,18,x=>{R(x,-5,-12,10,12,2.2,c,{side:1,light:.45,lw:.85});G(x,'M-3.2 -9.6v5.6',1.1,.8);S(x,'M-5.8 -12Q-6 -15.4 0 -15.4Q6 -15.4 5.8 -12L6.2 -10L3.4 -11L0 -9.8L-3.4 -11L-6.2 -10z',-6,-15,12,6,['#FFF6E6','#F7B6C8','#CFE6F4','#FFE19A'][i],{under:0,lw:.8});rr(x,-2.8,-8,5.6,4,.5,'#FFF6E6',line(c),.4)}]});
D.sugar=[30,36,x=>{contact(x,0,.6,16,3.4,.5);E(x,0,-26,9,4,'#FFFDF6',{under:0});for(const[a,b]of[[-3,-28],[3,-28.6],[0,-30]])rr(x,a-1.8,b-1.6,3.6,3.4,.5,'#FFFFFF',line('#D9CBDD'),.6);S(x,'M-10 -25Q-15 -12 -12.6 -1Q0 1.6 12.6 -1Q15 -12 10 -25Q0 -20.6 -10 -25z',-14,-25,28,26,'#E3CFA8',{tex:g=>{for(let a=-15;a<15;a+=2)L(g,`M${a} -26v28`,'rgba(110,70,40,.13)',.5);for(let b=-26;b<2;b+=2)L(g,`M-15 ${b}h30`,'rgba(110,70,40,.13)',.5)}});S(x,'M-11 -25.6Q0 -20 11 -25.6L12.4 -21.6Q0 -16 -12.4 -21.6z',-12,-26,25,8,'#F0E0C0',{under:0});rr(x,-6,-14,12,9,1,'#FFF6E6',line('#C98A58'),.7);rr(x,-2.4,-11.8,4.8,4.6,.6,'#fff',al(INK,.7),.7);tube(x,'M8 -26L14 -34','#C98A58',2)}];
D.well=[52,74,x=>{const c='#A8A2B2';contact(x,0,.8,28,4.6,.5);for(const s of[-1,1])Wd(x,s*18-2,-58,4,42,.8,'#9A6A48');S(x,'M-21 -22H21L20 -1Q0 2 -20 -1z',-21,-22,42,23,c,{tex:g=>{for(let j=0;j<4;j++)for(let a=-24+(j%2)*5;a<24;a+=10)rr(g,a+.5,-21+j*5.6,9,4.8,1.6,al(j%2?lt(c,.4):dk(c,.2),.45),al(dk(c,.6),.6),.6)}});E(x,0,-22,21.6,5,lt(c,.15),{under:0});path(x,el(0,-21.8,17.4,3.4),'#33425E',line(c),.8);Wd(x,-19,-51,38,3.6,1.6,'#B9804E');for(const a of[-3,0,3])L(x,`M${a} -51.4v4.4`,'#EAD9B8',1.6);L(x,'M0 -47V-34','#EAD9B8',1.1);L(x,'M19 -49h4v5h3',line('#6E6A78'),1.7);S(x,'M-27 -56L0 -73L27 -56L24 -52.6L0 -67L-24 -52.6z',-27,-73,54,21,'#B9604A');S(x,'M-24 -54L0 -69L24 -54z',-24,-69,48,15,'#D98A6A',{under:0,tex:g=>{for(let y=-68;y<-54;y+=4)L(g,`M-26 ${y}H26`,'rgba(110,40,40,.35)',.7)}})}];
D['well/bucket']=[20,22,x=>use(x,'bucket',0,0,.62)];
D.coop=[58,58,x=>{const c='#D9A968';contact(x,0,.8,32,4.4,.5);for(const s of[-1,1])R(x,s*20-2,-8,4,8,.6,'#8E5A38',{under:0});Wd(x,-23,-36,46,29,1,c);for(let a=-17;a<20;a+=6.6)L(x,`M${a} -35.6V-7.6`,al(dk(c,.6),.5),.7);S(x,'M-28 -34L0 -55L28 -34L25 -30L0 -48L-25 -30z',-28,-55,56,25,'#B9604A');S(x,'M-24.4 -31.6L0 -49.4L24.4 -31.6z',-24,-49,49,18,'#E3B87A',{under:0});path(x,B.heart(0,-38.4,3.2),'#6B3E30');S(x,'M-7 -8V-20Q-7 -26 0 -26Q7 -26 7 -20V-8z',-7,-26,14,18,'#4A2F38',{light:0,rim:0,under:0});for(const s of[-1,1])rr(x,s*15-4.6,-25,9.2,9,1,'#5A3640',line(c),.8);S(x,'M-6 -8H6L10 0H-10z',-10,-8,20,8,'#A9704A',{under:0});L(x,'M-7.4 -5.4H7.4M-8.6 -2.6H8.6',line('#A9704A'),1)}];
D['coop/hen']=[14,14,x=>use(x,'hen',0,0,.5)];D['coop/egg']=[8,8,x=>use(x,'egg',0,0,.42)];
D.log=[26,10,x=>{Wd(x,-8,-8.6,19,8.4,3,'#9A6442',{lw:.95});E(x,-8,-4.4,4.4,4.3,'#EBC792',{under:0});L(x,el(-8,-4.4,2.5),al('#9A6442',.8),.6);F(x,el(-8,-4.4,.8),'#9A6442')}];
D.woodpile=[54,34,x=>{contact(x,0,.6,29,4,.5);for(const s of[-1,1])Wd(x,s*24-1.6,-31,3.2,31,.8,'#7A5038')}];
D.bench=[56,34,x=>{const c='#A9784E';contact(x,0,.6,30,3.6,.45);for(const s of[-1,1]){Wd(x,s*21-1.8,-29,3.6,29,.8,dk(c,.15));}for(const y of[-30,-23.4])Wd(x,-26,y,52,5,1.4,c);Wd(x,-27,-15,54,5.4,1.6,lt(c,.12))}];
/* ================= deck, winter ================= */
D.lifeboat=[78,42,x=>{const c='#E8876A';contact(x,0,.6,40,4,.5);for(const s of[-1,1])S(x,`M${s*18} -7L${s*24} 0H${s*13}z`,s<0?-24:13,-7,11,7,'#8E5A38',{under:0});S(x,'M-36 -26Q0 -19 36 -26Q32 -5 14 -4H-14Q-32 -5 -36 -26z',-36,-26,72,22,c);L(x,'M-34 -20Q0 -13 34 -20','#FFFDF6',2.6);const d='M-36 -26Q-20 -37 0 -37Q20 -37 36 -26Q0 -19 -36 -26z',p=S(x,d,-36,-37,72,17,'#F3EBDD',{dark:.14});inside(x,p,()=>folds(x,[[-18,-36,-22,-22,3],[0,-37,0,-20,3],[18,-36,22,-22,3]],'#C9BBA8',.6));for(const a of[-24,-8,8,24])L(x,`M${a} ${-23+Math.abs(a)*-.06}v3.4`,line('#C98A58'),1.1);E(x,0,-12,6,6,'#FFFDF6',{lw:.9});E(x,0,-12,2.8,2.8,c,{under:0,lw:.8});for(let i=0;i<4;i++){const a=i*1.571+.78;L(x,`M${cos(a)*3} ${-12+sin(a)*3}L${cos(a)*5.8} ${-12+sin(a)*5.8}`,'#E9425E',2)}}];
D.post=[8,58,x=>{contact(x,0,.4,5,1.8,.45);Wd(x,-1.7,-56,3.4,56,1.2,'#B9804E');E(x,0,-57,2.4,2,'#D9A441',{under:0,lw:.8})}];
D.shade=[84,10,x=>contact(x,0,-1,38,6,.5)];
D.tree=[74,98,x=>{R(x,-4,-14,8,10,1,'#8E5A38');S(x,'M-10 -11H10L8 0H-8z',-10,-11,20,11,'#B9604A');const q=SN.rng(8),c='#2F7A56';for(const[y,w,h]of[[-9,34,30],[-28,27,28],[-46,20,26],[-62,13,24]]){let d=`M0 ${y-h}Q${w*.4} ${y-h*.4} ${w} ${y-2}`;const n=7;for(let i=0;i<n;i++)d+=`q${-w/n*.6} ${3.4} ${-2*w/n} ${i<n/2?1.4:-1.4}`;d+=`Q${-w*.4} ${y-h*.4} 0 ${y-h}z`;const p=S(x,d,-w,y-h,2*w,h,c,{light:.2,dark:.34});inside(x,p,()=>{for(let i=0;i<w*4;i++){const a=(q()*2-1)*w,b=y-q()*h;L(x,`M${a} ${b}l${a*.09+q()-.5} ${2.4+q()}`,q()<.55?'rgba(190,232,170,.5)':'rgba(10,50,50,.4)',.7)}})}
  for(const[y,w]of[[-16,27],[-35,21],[-52,14]])for(let i=0;i<=8;i++){const u=i/8,X=-w+2*w*u,Y=y+sin(u*3.1416)*5;path(x,el(X,Y,1.2),'#FFF1B0','rgba(200,140,60,.8)',.35)}F(x,B.star(0,-86,7),INK);S(x,B.star(0,-86,6.2,.5),-6,-92,12,12,'#FFD34E',{light:.6,lw:.8})}];
const BALLS=[[-20,-13],[4,-13],[22,-16],[-9,-21],[14,-28],[-16,-32],[2,-33],[-7,-43],[11,-46],[-4,-56],[6,-63],[0,-72]];
for(let i=0;i<3;i++)D['bauble'+i]=[12,14,x=>use(x,['ornament','ornament2','ornament3'][i],0,2,.5)];
/* cosy things in their places */
D.rugflat=[70,22,x=>K.carpet(x,-33,-19,66,18,{kind:'oval',col:'#D9803A',col2:'#FBE9CC'})];
const COSY={rug:['rugflat',1],lamp:[null,1.5],cushion:[null,.95],flowers:[null,1],picture:[null,1.2],books:[null,.9],book:[null,.9],blanket:[null,1],applebowl:[null,1],drawing:[null,.95],candle:[null,.9],mug:[null,.7],bear:[null,.9],scarf:[null,.9],kettle:[null,.9],garland:[null,1.4]};
for(const k in COSY)if(!COSY[k][0])D['cosy/'+k]=[44,46,x=>{if(!/picture|drawing|garland/.test(k))contact(x,0,.2,13,2.6,.4);use(x,k,0,0,COSY[k][1])}];
/* washing on the line */
[['#F58FB4',0],['#FFF3DC',1],['#6FA8DC',2],['#F2C14E',0],['#8ED0B0',3],['#C3A0E8',1],['#F07F5A',2],['#FFF6E6',3]].forEach(([c,k],i)=>{D['hang'+i]=[16,26,x=>{const y=-23,T=['M-4 0Q0 2 4 0L7.4 3L5.4 6.6L4.4 5.6V17Q0 18.6 -4.4 17V5.6L-5.4 6.6L-7.4 3z','M-3.4 0Q0 1.6 3.4 0L3 6Q7 12 7 19Q0 21 -7 19Q-7 12 -3 6z','M-5 0H5L6 20H1L0 8L-1 20H-6z','M-6.4 0H6.4L6.6 18Q0 16.6 -6.6 18z'][k];x.save();x.translate(0,y);S(x,T,-7,0,14,20,c,{under:.1,tex:i%2?g=>B.dots(g,rd(-8,-1,16,24),-8,-1,16,24,'rgba(233,84,110,.6)',4,.8):undefined});for(const a of k===2||k===3?[-4,4]:[-2.6,2.6])R(x,a-.8,-1.8,1.6,4,.4,'#D9A25E',{under:0,lw:.5});x.restore()},2]});

/* ================= states ================= */
const V={};
const run=st=>st.state==='run',done=st=>st.state==='done'||st.state==='ready',lit=st=>st.lit!=null?st.lit:run(st)||st.state==='lit'?1:0,part=st=>st.d?clamp(1-st.t/st.d,0,1):.5;
const sleeper=(S,st)=>st.who&&S.npc&&S.npc.find(p=>(p.id===st.who||p.who===st.who)&&(p.bed===st.id||p.asleep));
const lie=(x,S,st,c,dy,dx=0)=>{if(!SN.stations.sleepers)return false;const p=sleeper(S,st);if(!p)return false;const o=LIE;o.clock=c;o.face=p.asleep?'sleep':p.face||'tired';o.p=0;SN.cast.draw(x,p.who,st.x+dx,st.y+dy,o);return true};
const LIE={k:1,dir:1,anim:'inbed',ph:0,p:0,face:'sleep',look:null,hold:null,tool:null,shadow:false,clock:0};
/* a bunk is seen from the side: pillow at the left, room for one above it */
for(const id in BED){const t=BED[id],c=t.wood;D['bunk/'+id]=[62,34,x=>{R(x,-26,-13,52,9,2,'#FBF6FF',{dark:.16});pillow(x,-17,-15.4,16,8,t.pil);D['bunk/'+id+'/cover'][2](x);for(const s of[-1,1])Wd(x,s*26.4-1.8,-27,3.6,27,1.2,c);Wd(x,-27,-6.6,54,5,1.4,c)}];
  D['bunk/'+id+'/cover']=[62,34,x=>{const d='M-9.4 -15.4Q8 -18.4 24.6 -15.4V-6.4H-9.4z';const p=S(x,d,-10,-18,35,12,t.col||'#C98A96',{tex:g=>{if(t.pat==='check')B.bars(g,d,-10,-18,36,13,'rgba(255,250,240,.28)',6,3);else if(t.pat==='dot')B.dots(g,d,-10,-18,36,13,'rgba(255,250,240,.85)',5,.9);else if(t.pat==='patch')B.bars(g,d,-10,-18,36,13,'rgba(255,220,120,.6)',9,4.5,.6)}});inside(x,p,()=>folds(x,[[0,-16,-2,-6,2.4],[11,-16,12,-6,2.4],[20,-16,20,-6,2.2]],t.col||'#C98A96',.6));R(x,-10.6,-16,4,9.6,1.4,'#FFFDF6',{under:0,lw:.8})}];
  D['bunk/'+id+'/dirty']=[62,38,x=>{R(x,-26,-13,52,9,2,'#FBF6FF',{dark:.16});pillow(x,-18,-17.4,16,8.4,t.pil,-.4);for(const s of[-1,1])Wd(x,s*26.4-1.8,-27,3.6,27,1.2,c);Wd(x,-27,-6.6,54,5,1.4,c);const k=t.col||'#C98A96',d='M-7 -12Q-5 -20 3 -17.4Q9 -24 16 -18.6Q23 -20 22.4 -13Q26 -5 20 .6Q14 3 10.4 -1Q4 3 .6 -3Q-8 -4 -7 -12z',p=S(x,d,-8,-22,33,24,k,{line:INK,lw:1.2,tex:g=>{if(t.pat==='check'){B.bars(g,d,-8,-22,34,26,'rgba(255,250,240,.26)',7,3.4,.5);B.bars(g,d,-8,-22,34,26,'rgba(255,250,240,.26)',7,3.4,-1.07)}else if(t.pat==='dot')B.dots(g,d,-8,-22,34,26,'rgba(255,250,240,.85)',5,.9)}});inside(x,p,()=>folds(x,[[4,-16,-1,-4,2.8,-2],[15,-18,9,-1,3,2],[20,-15,20,-2,2.8]],k,.75));use(x,id==='bedM'?'dino':'bear',-9,-9,.5,-.3)}]}
D.trunk=[46,40,x=>{const c='#8E5F9A';contact(x,0,.6,25,4,.5);R(x,-20,-19,40,18.6,1.4,c,{dark:.24});S(x,'M-21 -18Q-21 -31 0 -31Q21 -31 21 -18z',-21,-31,42,13,lt(c,.12));for(const a of[-12,12]){R(x,a-1.8,-19,3.6,18.6,.2,'#D9A441',{under:0,lw:.7});L(x,`M${a} -28V-18`,'#D9A441',3)}R(x,-22,-20,44,3.6,1.2,'#D9A441',{under:0,lw:.8});R(x,-3.4,-20.4,6.8,7,1.2,'#D9A441',{under:0,lw:.8});F(x,el(0,-16.8,1.1)+'M-.6 -16.6h1.2v2.4h-1.2z',INK);F(x,B.star(-6.4,-9,2.6)+B.star(6.4,-9,2.6),al('#FFE19A',.8))}];
D['trunk/open']=[46,50,x=>{const c='#8E5F9A';contact(x,0,.6,25,4,.5);S(x,'M-20 -20L-18 -40Q0 -46 18 -40L20 -20z',-20,-44,40,24,dk(c,.2),{under:0});for(const[a,b,w,k]of[[-10,-21,16,'#F45F8A'],[8,-22,18,'#3E8EDB'],[0,-25,18,'#FFC936']])R(x,a-w/2,b-3,w,6,2.6,k,{under:.1,lw:.9});R(x,-20,-19,40,18.6,1.4,c,{dark:.24});for(const a of[-12,12])R(x,a-1.8,-19,3.6,18.6,.2,'#D9A441',{under:0,lw:.7});R(x,-22,-20,44,3.4,1.2,'#D9A441',{under:0,lw:.8})}];
V.bed=(x,S,st,c,z)=>{if(z[1]<40){const n='bunk/'+bedOf(st);if(st.dirty)return put(x,n+'/dirty',st.x,st.y);put(x,n,st.x,st.y);if(st.who&&lie(x,S,st,c,-14,-17))put(x,n+'/cover',st.x,st.y);return}
  const n=bedName(bedOf(st),z[0],z[1]);if(st.dirty)return put(x,n+'d',st.x,st.y);put(x,n,st.x,st.y);if(st.who&&lie(x,S,st,c,edgeOf(z[1])))put(x,n+'c',st.x,st.y,1,1+sin(c*1.5)*.012)};
const CRIB=-26;
V.crib=(x,S,st,c)=>{put(x,'crib/back',st.x,st.y);if(st.who)lie(x,S,st,c,CRIB);put(x,'crib/front',st.x,st.y)};
V.washer=(x,S,st,c)=>{const X=st.x,Y=st.y,r=run(st);if(r){const j=sin(c*38)*.35,k=part(st)>.8?1.6:1;put(x,'washer/run',X+j*k,Y);put(x,'swirl',X+j*k,Y-16,1,1,(part(st)>.8?c*13:sin(c*2.2)*2.4+c*1.6));put(x,'washglass',X+j*k,Y-16);for(let i=0;i<4;i++){const u=(c*.34+i/4)%1,z=.35+.55*sin(u*3.14);put(x,'sud',X-9+i*6+sin(c*2+i*2)*2.4,Y-37-u*17,z,z,0,min(1,(1-u)*3))}}
  else if(done(st)){put(x,'washer/done',X,Y);put(x,'led1',X+11,Y-31,1.2+.3*sin(c*6));for(let i=0;i<2;i++){const u=(c*.8+i*.5)%1;put(x,'drop',X+2+i*4,Y-6+u*5,.8,.8,0,1-u)}}else put(x,'washer',X,Y);
  if(st.pile>0)put(x,'pile',X,Y-37,min(1,.7+st.pile*.06))};
V.dryer=(x,S,st,c)=>{const X=st.x,Y=st.y;if(run(st)){const j=sin(c*21)*.3;put(x,'dryer/run',X+j,Y);for(let i=0;i<3;i++){const a=c*4.2+i*2.09,u=((c*.67+i/3)%1),q=u*6.283,rx=4.2*sin(q),ry=4*cos(q);put(x,'lump'+i,X+j+rx,Y-15.6-ry,.95,.95,a)}put(x,'shine',X+j,Y-16);for(let i=0;i<3;i++){const u=(c*.4+i/3)%1;put(x,'puff',X+14+u*9,Y-32-u*12+sin(c*3+i)*1.4,.4+u*.6,null,.6,.9*min(1,u*5)*(1-u))}}
  else if(done(st)){put(x,'dryer/done',X,Y);put(x,'led1',X-10,Y-31,1.2+.3*sin(c*6));steam(x,X,Y-22,c,2,12,2,.5)}else put(x,'dryer',X,Y)};
V.tub=(x,S,st,c)=>{const X=st.x,Y=st.y;if(st.dirty){put(x,'tub/dirty',X,Y);return}put(x,'tub',X,Y);put(x,'duckie',X-8+sin(c*.5)*7,Y-26.6+sin(c*1.9)*.7,1,1,sin(c*1.9)*.09);for(let i=0;i<3;i++){const u=(c*.16+i/3)%1;put(x,'sud',X+4+i*6+sin(c+i)*2,Y-27-u*13,.5+.2*i,null,0,min(1,u*6)*(1-u))}};
V.vanity=(x,S,st)=>put(x,st.dirty?'vanity/dirty':'vanity',st.x,st.y);
V.wardrobe=(x,S,st,c,z,own)=>{if(z[1]<=40)return put(x,st.open||ago(st.id,c)<.9?'trunk/open':'trunk',st.x,st.y);put(x,st.open||ago(st.id,c)<.9?'wardrobe/open':'wardrobe',st.x,st.y);if(!own)put(x,'wardrobe/top',st.x,st.y-64)};
const home=S=>SN.stations.sleepers&&S.npc&&S.npc.find(p=>p.who==='oscar'&&p.own&&!p.hidden);
const BIRD={k:1,dir:1,anim:'idle',ph:0,p:0,face:'smile',clock:0,shadow:false};
V.perch=(x,S,st,c)=>{put(x,'perch',st.x,st.y);const b=home(S);if(b&&abs(b.x-st.x)<3&&abs(b.y-st.y)<3){BIRD.clock=c;BIRD.dir=b.dir||1;BIRD.anim=b.anim||'idle';BIRD.face=b.face||'smile';SN.animals.draw(x,'oscar',st.x,st.y-43,BIRD)}put(x,st.dirty?'perch/dirt':'perch/food',st.x,st.y)};
V.shelf=(x,S,st,c,z)=>put(x,z[1]<34?'shelf/wall':'shelf',st.x,st.y);V.sideboard=(x,S,st,c,z,own)=>{put(x,'sideboard',st.x,st.y);put(x,'sideboard/things',st.x,st.y);if(!own)put(x,'sideboard/cups',st.x,st.y)};V.cupboard=(x,S,st)=>put(x,'cupboard',st.x,st.y);
V.vaseshelf=(x,S,st,c)=>{put(x,'vaseshelf',st.x,st.y);if(st.state==='broken'||st.gone)return;const p=st.push||0,w=st.tilt!=null?st.tilt*.2:p?sin(c*(7+p*3))*.03*p:0;const v=S.P&&S.P.vase,d=v&&v.cat&&v.cat[0]>v.x?-1:1;put(x,'vase'+clamp(S.vase|0,0,9),(v?v.x:st.x)+p*2.4*d,v?v.y+.6:st.y-28.6,1,1,w)};
const roomOf=(S,st)=>S.P&&S.P.rooms&&S.P.rooms.find(r=>r.id===st.room);
V.fridge=(x,S,st,c)=>{let n='fridge';if(st.open||ago(st.id,c)<.75){const r=roomOf(S,st);n=r&&st.x-r.x>r.x+r.w-st.x?'fridge/left':'fridge/open'}put(x,n,st.x,st.y)};
const POTY=-38.4;
V.stove=(x,S,st,c)=>{const X=st.x,Y=st.y,r=run(st),d=done(st),P=Y+POTY;put(x,r||d?'stove/lit':'stove',X,Y);
  if(r){for(let i=0;i<5;i++)put(x,'flamelet',X-8+i*4,P+1.2,1,.8+.35*sin(c*19+i*2.3),sin(c*13+i)*.12);const h=abs(sin(c*9))*(sin(c*2.3)>0?1.6:.5);put(x,'pot',X+sin(c*26)*.25,P);if(st.foam>0){const k=.55+.55*clamp(1-st.foam/8,0,1)+.05*sin(c*9);put(x,'foam',X,P-10.6,k,k);for(let i=0;i<3;i++){const u=(c*.9+i/3)%1;put(x,'drop',X-11+i*11,P-9+u*8,1,1,0,1-u)}}put(x,'lid',X+sin(c*5)*.6,P-12.4-h-(st.foam>0?8:0),1,1,sin(c*9)*.07+(st.foam>0?.18:0));steam(x,X,P-14-h,c,4,20,4,.8)}
  else if(d){const k='pot/'+(FOOD[st.recipe]?st.recipe:'soup'),w=st.warn||0;put(x,k,X+(w?sin(c*30)*.4*w:0),P);put(x,'lid',X+15.6,P-.2,.62,.62,.5);if(w>0)steam(x,X,P-13,c*(1+w*.6),4,26,5,.5+.5*w,1+w*.5,'smoke');else{steam(x,X,P-13,c,3,17,3,.9);const u=(c*.55)%1;put(x,'heart',X+sin(c*2)*4,P-20-u*12,.5+.3*u,null,0,sin(u*3.14)*.9)}}
  else{const h=st.have&&st.have.length||0;put(x,'pot',X,P);if(!h)put(x,'lid',X,P-12.4);else{put(x,'lid',X-15.4,P-.2,.62,.62,-.5);for(let i=0;i<min(3,h);i++)SN.items.icon(x,st.have[i],X+(i-(min(3,h)-1)/2)*8,P-15-(i%2)*2,11)}}
  if(ago(st.id,c)<2.4&&hit[st.id].what==='burnt')steam(x,X,P-6,c*1.6,6,34,8,1,1.7,'smoke')};
V.warmer=(x,S,st,c,z)=>{const X=st.x,Y=st.y+(z[1]>30?0:29),r=run(st),d=done(st);if(z[1]>30)put(x,'cab22',X,Y);put(x,'warmer',X,Y-29);if(r||d)put(x,'warmer/bottle',X+(r?sin(c*17)*.3:0),Y-33.4-(d?1.6+abs(sin(c*3))*1.6:0));if(r||d)put(x,'warmer/front',X,Y-29);
  if(r){put(x,'led0',X+4.4,Y-30,.9+.3*sin(c*8));steam(x,X,Y-49,c,3,11,3,.7,.8)}if(d){put(x,'led1',X+4.4,Y-30,1.1+.25*sin(c*5));const u=(c*.6)%1;put(x,'heart',X+6+sin(c*2)*2,Y-50-u*10,.55+.25*u,null,0,sin(u*3.14)*.95)}};
V.coffee=(x,S,st,c,z)=>{const X=st.x,Y=st.y+(z[1]>32?0:29),r=run(st),d=done(st);if(z[1]>32)put(x,'cab24',X,Y);put(x,'coffee',X,Y-29);if(st.state==='off')return;put(x,'coffee/cup',X+2.2,Y-31.2);
  if(r){const q=part(st);if(q>.25)put(x,'coffee/full',X+2.2,Y-37.4,.55+.45*q,null,0,q);const u=(c*1.9)%1;x.fillStyle='#7A4430';x.fillRect(X+1.6,Y-42.6+u*2,1.2,3.4);put(x,'led0',X+5.6,Y-46,.8+.2*sin(c*7));steam(x,X+2,Y-41,c,2,8,2,.45*q,.7)}
  if(d){put(x,'coffee/full',X+2.2,Y-37.4);put(x,'led1',X+5.6,Y-46,1+.25*sin(c*5));steam(x,X+3,Y-40,c,3,16,3,.95)}};
V.dish=(x,S,st,c,z)=>{const a=ago(st.id,c),r=run(st),X=st.x,Y=st.y;if(z[1]<40){const o=a<1;put(x,o?'dishw/open':r||a<3?'dishw/run':'dishw',X+(r||a<3&&!o?sin(c*31)*.25:0),Y);if(!o&&(r||a<3))for(let i=0;i<4;i++){const u=(c*.6+i/4)%1;put(x,'sud',X-9+i*6+sin(c*3+i)*1.4,Y-24-u*15,.6+.3*(i%2),null,0,min(1,u*6)*(1-u))}return}
  put(x,'dish',X,Y);if(r||a<1.6){for(let i=0;i<5;i++){const u=(c*.7+i/5)%1;put(x,'sud',X-13+i*4+sin(c*3+i)*1.4,Y-30-u*13,.6+.3*(i%2),null,0,min(1,u*6)*(1-u))}x.fillStyle='rgba(143,208,240,.9)';x.fillRect(X-2.4,Y-40,1.6,10)}};
V.bin=(x,S,st,c)=>{const a=ago(st.id,c),o=a<.7?sin(a/.7*3.14):0;put(x,'bin',st.x,st.y);if(st.n>0||o)put(x,'bin/full',st.x,st.y-18-o,.95);put(x,'bin/lid',st.x+(st.n>4?0:0)+o*8,st.y-20.6-(st.n>0?3:0)-o*9,1,1,o*.9)};
V.bowl=(x,S,st)=>{put(x,'bowl',st.x,st.y);put(x,st.dirty?'bowl/dirt':'bowl/food',st.x,st.y)};
/* everybody's dumplings on the board: Dasha's are neat, Max makes rockets, Gloria's have a wave, Granny's are all the same */
D.board=[60,12,x=>{Wd(x,-28,-9,56,9.4,2,'#D9A968');x.fillStyle='rgba(255,252,240,.55)';for(const[a,b,r]of[[-18,-5,5],[4,-4,7],[19,-6,4]]){x.beginPath();x.ellipse(a,b,r,r*.32,0,0,7);x.fill()}}];
D['table/flour']=[20,20,x=>use(x,'flour',0,0,.62)];D['table/filling']=[20,14,x=>use(x,'filling',0,0,.6)];
const DU={dasha:g=>S(g,'M-2.7 0Q-2.6 -3.4 0 -3.4Q2.6 -3.4 2.7 0z',-3,-4,6,4,'#FFF6E2',{under:0,lw:.7}),max:g=>{S(g,'M-1.6 0V-2.6L0 -5.4L1.6 -2.6V0z',-2,-5,4,5,'#FFF1D0',{under:0,lw:.7});for(const q of[-1,1])S(g,`M${q*1.6} -1.6L${q*3} 0H${q*1.6}z`,q<0?-3:1,-2,2,2,'#FFF1D0',{under:0,lw:.6})},gloria:g=>S(g,'M-3 0Q-3.4 -3 -1.6 -3.6Q0 -1.8 1.4 -4.2Q3.4 -3.4 3 0z',-3,-4,6,4,'#FFEFE6',{under:0,lw:.7}),zoya:g=>{S(g,'M-2.4 0V-1.6Q-2.4 -3.2 0 -3.2Q2.4 -3.2 2.4 -1.6V0z',-3,-4,5,4,'#FFF6E2',{under:0,lw:.7});L(g,'M-1.2 -3v1M0 -3.2v1M1.2 -3v1',line('#C98A58'),.45)}};DU.rex=DU.dasha;
for(const k in DU)D['du/'+k]=[8,7,DU[k]];
const dough=(x,X,T,m)=>{put(x,'board',X,T+2);if(m.st==='need'){m.got.forEach((k,i)=>put(x,k==='filling'?'table/filling':'table/flour',X-9+i*18,T+1));return}
  const l=m.row,n=min(l.length,24);for(let i=0;i<n;i++){const r=i/8|0;put(x,'du/'+(DU[l[i]]?l[i]:'dasha'),X-23+(i%8)*6.6,T-3.4+r*2.6)}put(x,'table/flour',X-37,T+1,.8);put(x,'table/filling',X+36,T,.9)};
V.table=(x,S,st,c)=>{const X=st.x,Y=st.y,T=Y-24,k=FOOD[st.recipe]?st.recipe:'soup';put(x,'table',X,Y);const dm=S.m&&S.m.dumplings;if(dm&&st.state!=='eat'&&st.state!=='plates'&&/need|make|tray/.test(dm.st)){dough(x,X,T,dm);return}
  if(st.state==='plates')put(x,'table/plates',X,T);else if(st.state==='eat'||st.state==='served'||st.state==='candles'){put(x,'table/'+(st.state==='candles'?'cake':k),X,T);if(k!=='cake'&&k!=='salad'&&k!=='jam')steam(x,X,T-15,c,3,16,4,.85);if(k==='cake'||st.state==='candles')for(let i=0;i<3;i++)put(x,'led0',X-5.2+i*5.2,T-18.6+sin(c*11+i*2)*.3,.55+.1*sin(c*17+i),null,0,.6)}else if(st.recipe||st.state==='hungry')put(x,'table/lay',X,T);else put(x,'table/idle',X,T)};
V.doormat=(x,S,st)=>put(x,'doormat',st.x,st.y);
V.activity=(x,S,st,c)=>{const g=st.stage!=null?st.stage:clamp(Math.floor(((S.spec&&S.spec.n)||1)/3),0,5),b=S.npc&&S.npc.some(p=>p.busy==='play'&&p.play>0);put(x,'activity',st.x,st.y);put(x,'rocket'+clamp(g|0,0,5),st.x+(b?sin(c*16)*.4:0),st.y-3,.92,.92*(b?1+sin(c*8)*.015:1));if(b)for(let i=0;i<2;i++){const u=(c*.7+i*.5)%1;put(x,'spark',st.x-10+i*18+u*4,st.y-12-u*14,.5*sin(u*3.14))}};
const INB={k:'basket',n:4};
V.line=(x,S,st,c)=>{const w=(st.w||92)/2,X=st.x,Y=st.y,n=min(8,st.n||0),wet=st.wet!=null?st.wet:run(st)?1-part(st):st.state==='wet'?1:0,wind=.09+(S.rain||0)*.12,sag=5+n*.5;put(x,'post',X-w,Y);put(x,'post',X+w,Y);x.strokeStyle='#5B4650';x.lineWidth=1.1;x.beginPath();x.moveTo(X-w,Y-54);x.quadraticCurveTo(X,Y-54+sag*2,X+w,Y-54);x.stroke();
  if(st.in>0){SN.items.held(x,INB,X-w+17,Y-7);if(n)return}
  for(let i=0;i<n;i++){const u=(i+.5)/n,hx=X-w+2*w*(.04+.92*u),v=.04+.92*u,hy=Y-54+4*v*(1-v)*sag,a=sin(c*1.7+i*.8)*wind;put(x,'hang'+i,hx,hy+22.4,1,1,0);/* swing from the pegs */if(wet>.1){const q=(c*.9+i*.37)%1;put(x,'drop',hx+sin(i*3)*3+a*8,hy+24+q*8,.9,.9,0,wet*(1-q))}else if(done(st)&&i%2===0){const q=(c*.5+i*.3)%1;put(x,'spark',hx+4,hy+4+i%3*3,.45*sin(q*3.14))}}};
V.fuse=(x,S,st,c)=>{const now=st.state==='blink',off=st.state==='off'||S.dark>.3&&!st.lit&&!run(st)&&!done(st),b=now||off;put(x,'fuse',st.x,st.y);put(x,'fuse/lever',st.x+7.2,st.y-(b?44:37),1,1,b?3.14:0);const f=now?1:off?.25:1,g=now?1.25+.15*sin(c*14):1;put(x,'fuse/bolt',st.x-1,st.y-28,g,g,0,f);if(now)put(x,'glow',st.x,st.y-10,.8,null,0,.7+.3*sin(c*14));if(b&&!(st.lit)){const u=(c*1.3)%1;put(x,'spark',st.x-6+((c*1.3|0)%3)*6,st.y-39+u*3,.9*(1-u))}else put(x,'led1',st.x-7.6,st.y-28,1)};
V.panel=(x,S,st,c)=>{const b=st.state==='blink'||st.bubble;put(x,'panel',st.x,st.y);if(st.state==='off')return;const l=c%4.3<.12;if(b){put(x,'panel/ask',st.x,st.y-41,1,l?.2:1);put(x,'led0',st.x,st.y-33,1.3+.6*sin(c*9))}else{put(x,'panel/calm',st.x,st.y-42+sin(c*1.3)*.5);put(x,'led1',st.x,st.y-33,1)}};
V.door=(x,S,st)=>{const p=S.P&&S.P.id,t=p==='train'?'/train':p==='granny'?'/granny':'';put(x,'door'+t+(st.open||st.state==='open'?'/open':''),st.x,st.y)};
const flames=(x,X,Y,c,k,n)=>{put(x,'ember',X,Y+1,1.1,1,0,.7+.2*sin(c*5));fire(x,X,Y,c,k,n)};
V.fireplace=(x,S,st,c)=>{put(x,'fireplace',st.x,st.y);const l=lit(st);if(l>0){flames(x,st.x,st.y-6,c,.7+.35*l,3);put(x,'glow',st.x,st.y+14,1.1+.04*sin(c*7),null,0,.8*l);const u=(c*.7)%1;put(x,'spark',st.x+sin(c*3)*6,st.y-14-u*14,.3*(1-u))}};
V.fire=(x,S,st,c)=>{const l=st.burn!=null?st.burn:st.lit!=null?st.lit:st.state==='out'||st.state==='idle'?0:1;put(x,'fire',st.x,st.y);if(l>0){flames(x,st.x,st.y-15.4,c,.42+.3*l,3);put(x,'glow',st.x,st.y+6,.9+.04*sin(c*7),null,0,.75*l)}put(x,'fire/door',st.x,st.y);if(l<=0){const u=(c*.3)%1;put(x,'smoke',st.x,st.y-16-u*8,.4+u*.4,null,0,.4*(1-u))}};
V.box=(x,S,st)=>put(x,'box'+clamp(st.n==null?0:Math.ceil(st.n>4?4:st.n),0,4),st.x,st.y);
V.dock=(x,S,st,c)=>{put(x,'dock',st.x,st.y);put(x,'led1',st.x+8,st.y-18,.8+.3*sin(c*3))};
V.kettle=(x,S,st,c)=>{const p=S.P&&S.P.id,n=p==='train'?'kettle/train':p==='granny'?'kettle/granny':'kettle',r=run(st),d=done(st),sx=n==='kettle'?10:0,sy=n==='kettle'?-44:p==='train'?-67:-58;put(x,n,st.x+(r?sin(c*24)*.3:0),st.y);if(r||d||n!=='kettle')steam(x,st.x+sx,st.y+sy,c*(r?1.6:1),r||d?4:2,r||d?18:10,3,r||d?.9:.5)};
V.sink=(x,S,st,c)=>{put(x,'sink',st.x,st.y);if(ago(st.id,c)<1.4||run(st)){x.fillStyle='rgba(143,208,240,.9)';x.fillRect(st.x+6.6,st.y-35.6,1.6,9);for(let i=0;i<3;i++){const u=(c*.8+i/3)%1;put(x,'sud',st.x-6+i*6,st.y-27-u*9,.7,null,0,1-u)}}};
V.seat=(x,S,st)=>put(x,'seat',st.x,st.y);V.kiosk=(x,S,st,c)=>{put(x,'kiosk',st.x,st.y);steam(x,st.x-11,st.y-34,c,2,10,2,.7,.8)};V.platbin=(x,S,st)=>put(x,'platbin',st.x,st.y);
V.washtub=(x,S,st,c)=>{const w=st.water!=null?st.water:run(st)||done(st)||st.n?1:0,r=run(st);put(x,'washtub/board',st.x+11,st.y-17,1,1,r?sin(c*9)*.06:0);put(x,'washtub',st.x,st.y);if(w>0)put(x,'washtub/water',st.x,st.y-16.8+(1-w)*1.4,1,.8+.2*w);if(st.n||r)put(x,'washtub/suds',st.x+(r?sin(c*9)*1.6:0),st.y-17,.95,.95+.05*sin(c*(r?12:2)));if(r)for(let i=0;i<4;i++){const u=(c*.6+i/4)%1;put(x,'sud',st.x-14+i*9+sin(c*2+i)*2,st.y-24-u*16,.6+.3*(i%2),null,0,min(1,u*6)*(1-u))}};
V.jars=(x,S,st)=>{put(x,'jars',st.x,st.y);const n=st.n==null||st.n===0&&st.max==null?12:st.n;for(let i=0;i<min(12,n);i++)put(x,'jar'+(i*7+(i/4|0))%4,st.x-18+(i%4)*12,st.y-3.6-(i/4|0)*18.4)};
V.sugar=(x,S,st)=>put(x,'sugar',st.x,st.y);
V.well=(x,S,st,c)=>{put(x,'well',st.x,st.y);const a=ago(st.id,c);put(x,'well/bucket',st.x+sin(c*1.4)*.8,st.y-26+(run(st)?abs(sin(c*2))*4:0)-(a<1?sin(a*3.14)*5:0),1,1,sin(c*1.4)*.05)};
V.coop=(x,S,st,c)=>{put(x,'coop',st.x,st.y);const n=st.n||0;for(let i=0;i<min(3,n);i++)put(x,'coop/hen',st.x+[0,-15,15][i],st.y-[9,16.6,16.6][i]+abs(sin(c*2.4+i*1.9))*-.9,i?.62:.9);if(st.eggs>0)for(let i=0;i<min(4,st.eggs);i++)put(x,'coop/egg',st.x+14+i*4,st.y+1-(i%2))};
V.woodpile=(x,S,st)=>{put(x,'woodpile',st.x,st.y);const n=st.n==null||st.n===0&&st.max==null?9:st.n;for(let i=0;i<min(12,n);i++){const r=i<5?0:i<9?1:2,q=r?r>1?i-9:i-5:i;put(x,'log',st.x-15+r*3.6+q*8,st.y-.4-r*7.4)}};
V.bench=(x,S,st)=>put(x,'bench',st.x,st.y);
V.lifeboat=(x,S,st,c)=>put(x,'lifeboat',st.x,st.y,1,1,sin(c*.9)*.008);
V.tree=(x,S,st,c)=>{const f=clamp(st.fallen||(st.state==='fallen'?1:0),0,1),a=f*1.45+(st.sway?sin(c*5)*.09*abs(st.sway):sin(c*.8)*.004),n=st.n==null?0:st.n;put(x,'shade',st.x+f*42,st.y+2+f*3);x.save();x.translate(st.x+f*4,st.y-f*17);x.rotate(a);put(x,'tree',0,0);for(let i=0;i<min(12,n);i++)put(x,'bauble'+i%3,BALLS[i][0],BALLS[i][1]+5,1,1,sin(c*2+i)*.06-a*.6);for(let i=0;i<5;i++){const u=sin(c*2.2+i*1.7);if(u>0)put(x,'spark',[-18,12,-6,8,0][i],[-14,-20,-34,-46,-84][i]+6,.55*u)}x.restore()};
V.slot=(x,S,st,c)=>{const k=st.v||'cushion',h=COSY[k]?COSY[k][0]||'cosy/'+k:'cosy/cushion',full=st.state==='full'||st.state==='crooked'||done(st);if(full)put(x,h,st.x,st.y,1,1,st.state==='crooked'?.16:0);else{const g=.5+.5*sin(c*3);put(x,h,st.x,st.y,1,1,0,.16+.1*g);if(k!=='rug')SN.items.rim(x,k,st.x,st.y,{a:.55+.45*g})}};
V.bunk=V.bed;V.cot=V.crib;V.samovar=V.kettle;V.cellar=V.jars;V.stool=V.bench;
/* a plain box with a question on it: a kind nobody has painted yet must be seen, not crash */
D.unknown=[26,28,x=>{contact(x,0,.6,15,3,.5);R(x,-12,-26,24,26,3,'#D8A872');B.at(x,0,-13,0,.9,B.question||(g=>SN.items.ICONS.question(g)))}];

const size={bed:[50,58],crib:[44,48],bunk:[50,58],cot:[44,48],washer:[32,38],dryer:[32,38],tub:[66,38],vanity:[40,60],wardrobe:[44,68],perch:[26,48],shelf:[42,62],vaseshelf:[33,29],sideboard:[54,32],cupboard:[40,63],fridge:[30,61],stove:[34,40],warmer:[24,46],coffee:[26,53],dish:[40,46],bin:[23,27],bowl:[23,11],table:[92,34],doormat:[38,12],activity:[40,46],line:[92,58],
  fuse:[22,54],panel:[20,57],door:[34,65],fireplace:[64,60],fire:[38,64],box:[36,30],dock:[32,24],kettle:[26,54],samovar:[26,58],sink:[34,40],seat:[62,47],kiosk:[68,72],platbin:[23,27],washtub:[45,40],jars:[54,60],cellar:[54,60],sugar:[28,34],well:[54,73],coop:[56,55],woodpile:[50,31],bench:[54,30],stool:[54,30],lifeboat:[72,37],tree:[68,92],slot:[30,30]};
/* kinds whose width decides when a place gives another box, and those that are painted anew for every box */
const WIDE={tub:1,table:1,doormat:1,sideboard:1,shelf:1},FREE={bed:1,bunk:1};
const D1=['clean','dirty'],M1=['idle','run','done'];
const states={bed:D1,crib:['idle'],tub:D1,vanity:D1,bowl:D1,perch:D1,washer:['idle','pile','run','done'],dryer:M1,wardrobe:['idle','open'],shelf:['idle'],vaseshelf:['idle','push','broken'],sideboard:['idle'],cupboard:['idle'],fridge:['idle','open'],stove:['idle','have','run','foam','done','smoke'],warmer:M1,coffee:['off','run','done'],dish:M1.slice(0,2),bin:['idle','full'],
  table:['idle','hungry','eat','candles','plates'],doormat:['idle'],activity:['s0','s1','s2','s3','s4','s5'],line:['idle','run','done','in'],fuse:['idle','off','blink'],panel:['idle','blink','off'],door:['idle','open'],fireplace:['idle','lit'],fire:['out','lit'],box:['n0','n1','n2','n3','n4'],dock:['idle'],kettle:M1,samovar:M1,sink:['idle','run'],seat:['idle'],kiosk:['idle'],platbin:['idle'],washtub:['idle','water','run','full'],jars:['n4','n12'],sugar:['idle'],well:['idle','run'],coop:['n0','n1','n3'],woodpile:['n4','n12'],bench:['idle'],lifeboat:['idle'],tree:['n0','n6','n12','sway','fallen'],slot:['empty','full','crooked']};
/* a make-believe station from the name of a state in the list above */
const one=(k,o={})=>{const s=o.look||o.state||'idle',st={id:o.id||k,type:'station',k,x:0,y:0,room:'x',state:s,n:0,t:4,d:8,dirty:0,ring:0,bubble:null};
  if(s==='dirty')st.dirty=1;if(s==='pile'){st.state='idle';st.pile=4}if(s==='push')st.push=2;if(s==='open')st.open=1;if(/^n\d+$/.test(s)){st.n=+s.slice(1);st.max=12;st.state='idle'}if(/^s\d$/.test(s))st.stage=+s[1];
  if(k==='stove'){st.recipe='soup';if(s==='have'){st.state='idle';st.have=['milk','flour','berries']}if(s==='foam'){st.state='run';st.foam=3}if(s==='smoke'){st.state='done';st.warn=.8}}if(k==='table'){if(s!=='idle')st.recipe='soup'}
  if(k==='line'&&s!=='idle')st.n=6;if(k==='line'&&s==='in'){st.n=0;st.in=6}if(k==='washtub'){if(s==='full'){st.n=3;st.water=1}if(s==='water')st.water=1}if(k==='bin'&&s==='full')st.n=2;if(k==='tree'){if(s==='sway'){st.n=9;st.sway=1}if(s==='fallen'){st.n=6;st.fallen=1}}if(k==='slot')st.v='lamp';
  for(const q in o)if(q!=='look')st[q]=o[q];if(o.look)st.state=st.state===o.look&&o.state?o.state:st.state;return st};

/* where a jar stands on each piece: height above the foot, first and next place */
const TOP={sideboard:[31,-21,8],shelf:[60,-14,9],cupboard:[63,-13,9],fridge:[61,-9,9],vaseshelf:[28,-12,24],vanity:[27,14,0],jars:[60,-18,12],tub:[27,27,0]};
const jarsOn=(x,S,st,d)=>{const t=TOP[st.k];if(!t)return;const z=d&&d.size,n=size[st.k],k=z&&n&&!FREE[st.k]?clamp(WIDE[st.k]?z[0]/n[0]:min(z[0]/n[0],z[1]/n[1]),.55,1.6):1,low=st.k==='shelf'&&!!d&&(d.z>d.y+20||z&&z[1]<34); // a board on the wall: its things stand at y
  for(let i=0;i<min(5,st.jars);i++)put(x,'jar'+(i*3)%4,st.x+(low?-12+i*7:(t[1]+(i%4)*t[2])*k),st.y-(low?0:t[0]*k)-(i>3?11:0),.72)};
SN.stations={size,states,one,painted:V,sleepers:false,
  draw(x,S,st,clock=0){SN.stations.body(x,S,st,clock);if(st.jars>0)jarsOn(x,S,st,S.P&&S.P.stations&&S.P.stations[st.id])},
  body(x,S,st,clock){const A=S.P&&S.P.art,own=A&&A.station&&A.station[st.k];if(own&&own(x,S,st,clock)!==false)return;
    const f=V[st.k],d=S.P&&S.P.stations&&S.P.stations[st.id],z=d&&d.size,n=size[st.k],a=ago(st.id,clock);let sx=1,sy=1;
    if(z&&n){const lone=z[1]<=32&&(st.k==='warmer'||st.k==='coffee')||st.k==='dish'&&z[1]<40||st.k==='wardrobe'&&z[1]<=40;
      if(!FREE[st.k]&&!lone){const k=clamp(WIDE[st.k]?z[0]/n[0]:Math.min(z[0]/n[0],z[1]/n[1]),.55,1.6);if(abs(k-1)>.03)sx=sy=k}}
    const box=z||n;
    if(a<.5){const w=sin(a*24)*Math.exp(-a*8)*.07;sy*=1-w;sx*=1+w}
    if(!f){put(x,'unknown',st.x,st.y);return}
    if(sx===1&&sy===1)return f(x,S,st,clock,box,!!z);
    x.save();x.translate(st.x,st.y);x.scale(sx,sy);x.translate(-st.x,-st.y);f(x,S,st,clock,box,!!z);x.restore()},
  edge:(st,P)=>{const z=P&&P.stations[st.id]&&P.stations[st.id].size||size[st.k];return st.k==='crib'||st.k==='cot'?[0,CRIB*z[1]/size.crib[1]]:z[1]<40?[-17,-14]:[0,edgeOf(z[1])]},
  inBed:(S,p)=>{if(!SN.stations.sleepers)return false;if(p.bed)return!!(S.st[p.bed]&&S.st[p.bed].who===p.id);if(p.who!=='oscar'||!p.own)return false;for(const id in S.st){const s=S.st[id];if(s.k==='perch')return abs(p.x-s.x)<3&&abs(p.y-s.y)<3}return false}};
if(typeof document!=='undefined')SN.on('burn',d=>{const th=d.thing;if(th)hit[th.id]={c:null,what:'burnt'}});
})(globalThis.SN=globalThis.SN||{});
