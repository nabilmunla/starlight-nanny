/* The night train: its paintings. Three carriages like strips of a comic, joined in a snake by two folding passages.
   Lamps, red velvet and tea inside; outside a dark country that goes past at three depths, painted small under the
   holes of the base picture. Everything that travels hangs on one number, `pos` (seconds of full speed), which stands
   still when the train does. Jokes are listed at the bottom. */
(function(SN){'use strict';
const K=SN.kit,{lin,rad,path,rd,rr,el,soft,contact,inside,grain,shape,folds,stitch,inset}=K,mix=SN.mix,dk=SN.dk,lt=SN.lt,al=SN.alpha,lerp=SN.lerp,clamp=SN.clamp,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max;
const P=SN.places.train,INK=SN.INK,room=id=>P.rooms.find(r=>r.id===id),wins=id=>P.windows.filter(w=>w.room===id),R0=s=>SN.rng('train'+s);
const WOOD='#B4754A',DARK='#7E4A38',GREEN='#3E7363',DEEP='#24443F',VELVET='#A33A4E',BRASS='#D9A441',LINEN='#F3EBDD',LAMP='#FFC774',IRON='#4B5166';
const dot=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
const line=(x,d,c,w)=>path(x,d,null,c,w);
const at=(x,X,Y,r,k,f)=>{x.save();x.translate(X,Y);if(r)x.rotate(r);if(k!==1)x.scale(k,k);f(x);x.restore()};
const wood=(x,X,Y,w,h,r,c,o)=>shape(x,rd(X,Y,w,h,r),X,Y,w,h,{col:c,lw:.6,tex:g=>K.fibres(g,X,Y,w,h,R0('w'+X+Y),w>=h?'h':'v',.12),...o});
const brass=(x,X,Y,w,h,o)=>K.metal(x,X,Y,w,h,{col:BRASS,dir:w>=h?'v':'h',r:min(w,h)/2,lw:.4,...o});
const star=(x,X,Y,r,c,s,lw=.5)=>{let d='';for(let k=0;k<10;k++){const a=k*.6283-1.5708,q=k%2?r*.46:r;d+=(k?'L':'M')+(X+cos(a)*q).toFixed(2)+' '+(Y+sin(a)*q).toFixed(2)}return path(x,d+'z',c,s,lw)};
const heart=(X,Y,r)=>`M${X} ${Y+r}C${X-r*1.7} ${Y-r*.1} ${X-r*.9} ${Y-r*1.2} ${X} ${Y-r*.35}C${X+r*.9} ${Y-r*1.2} ${X+r*1.7} ${Y-r*.1} ${X} ${Y+r}z`;
const s1=(k,w,h,ax,ay,f,q)=>SN.spr('train/'+k,w,h,ax,ay,f,q);
const PO={},pose=(sx,sy,rot,a)=>{PO.sx=sx==null?1:sx;PO.sy=sy==null?PO.sx:sy;PO.rot=rot||0;PO.a=a==null?1:a;return PO};
const ru=()=>SN.lang!=='en';
const text=(x,s,X,Y,size,c,o={})=>{x.save();x.font=(o.w||'700')+' '+size+'px '+(o.f||'Georgia,serif');x.textAlign=o.al||'center';x.textBaseline='middle';x.fillStyle=c;if(o.sp&&'letterSpacing'in x)x.letterSpacing=o.sp+'px';x.fillText(s,X,Y,o.max);x.restore()};

/* ================= motion ================= */
let pos=0,was=null;
const speed=S=>S.m&&S.m.stops&&S.m.stops.speed!=null?S.m.stops.speed:1;
function travel(S,clock){if(S.still||was==null||clock<was){pos=clock+20;was=clock;return}pos+=min(.1,clock-was)*speed(S)*(SN.calm?.35:1);was=clock}
/* where the station is: comes from the right, goes away to the left. 0 = in place, null = out of sight */
function platform(S){const m=S.m&&S.m.stops;if(!m||!(m.slide>0))return null;const s=1-SN.ease.out(min(1,m.slide));return(m.on?1:-1)*s*486}
/* the rails: tu-dum, tu-dum. How high things hop just now, 0..1 */
function beat(S,d=0){const v=speed(S);if(v<.3||SN.calm)return 0;const p=(pos+d)%1.16,q=p-.17;return v*(Math.exp(-p*16)*(p<.6?1:0)+(q>0?.75*Math.exp(-q*16):0))}
const swing=(S,clock,a=1,f=1.7)=>SN.calm?0:a*(.35+.65*speed(S))*(.05*sin(clock*f)+.02*sin(clock*f*2.3))+(S.tilt||0)*.3;

/* ================= the country outside ================= */
/* each carriage has its own band: x 0..400, 48 units high. Only what stands in a window is drawn, straight into it */
const BH=48,TOPS=[41,222,404],BANDS=[['diner'],['c1','c2','c3'],['c4','c5','vest']],HOR=28;
let skyC=null,skyKey='',hour='';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
const pal=L=>{const n=Math.pow(L.lamp,1.7),g=max(0,1-abs(L.t-.72)/.24);return(c,far=0)=>{c=mix(c,L.sky[2],far*(1-n*.6));c=mix(c,'#E8935A',g*.46);return mix(c,far>.4?'#333E7A':far>.1?'#232C62':'#161C48',min(.93,n*1.02)*(far>.4?.86:.9))}};
/* the light map is undone at the glass */
const glassLight=L=>mix(mix(L.amb,L.win,min(1,L.winA*.85)),'#FFCB90',L.lamp*.6);
/* the sky from above to the horizon. In the evening violet, rose and gold, on purpose stronger than the table says: the panes are small */
const night=L=>{const g=min(1,1.25*max(0,1-abs(L.t-.72)/(L.t<.72?.38:.25))),n=L.lamp*L.lamp*max(0,1-g*.5);return[mix(mix(L.sky[0],'#7E7CC2',g*.8),'#1B2350',n*.8),mix(mix(L.sky[1],'#F2919A',g*.86),'#333D7E',n*.8),mix(mix(L.sky[2],'#FFC566',g*.9),'#7472B4',n*.68)]};
const fir=(x,X,Y,h,c,R)=>{const w=h*.24;let d=`M${X} ${Y-h}`;for(let i=1;i<=4;i++)d+=`L${X+w*i/4*1.1} ${Y-h+h*i/4.4}L${X+w*i/4*.5} ${Y-h+h*i/4.6}`;d+=`L${X+1} ${Y}H${X-1}`;for(let i=4;i>0;i--)d+=`L${X-w*i/4*.5} ${Y-h+h*i/4.6}L${X-w*i/4*1.1} ${Y-h+h*i/4.4}`;path(x,d+'z',c)};
const birch=(x,X,Y,h,c,t)=>{line(x,`M${X} ${Y}Q${X+h*.03} ${Y-h*.5} ${X-h*.02} ${Y-h}`,t,h*.05);for(const[a,b,r]of[[-.1,-.94,.2],[.12,-.8,.19],[-.14,-.7,.17],[.04,-1.02,.16]])el(x,X+a*h,Y+b*h,r*h*.8,r*h,c)};
/* a wooden house with its lamps lit. Somebody is still up */
const izba=(x,X,Y,k,u,lit,o={})=>at(x,X,Y,0,k,g=>{path(g,'M-8 0V-8H8V0z',u(o.c||'#8E6A5A',.12));path(g,'M-10 -7.4L0 -15.5L10 -7.4z',u('#6E4A52',.12));if(o.ch)path(g,'M4 -12v-6h2.6v8z',u('#8E6A6A',.12));for(const q of o.w||[-4,3]){g.fillStyle=al(lit,.28);g.fillRect(q-2.4,-7.4,5.4,6);g.fillStyle=lit;g.fillRect(q-1.2,-6.2,3,3.6);g.fillStyle=u('#6E4A52',.1);g.fillRect(q+.1,-6.2,.5,3.6)}
  if(o.ch)for(let i=0;i<4;i++)el(g,6.4+i*2.6,-19.6-i*2.6,1.3+i*.7,1+i*.5,al('#C9CBE9',.24-.045*i))});
const W1=560,W2=1080,W3=420;                                       // lengths of the three layers
const tile=(k,w,f)=>s1('out/'+hour+'/'+k,w+1,BH,0,0,x=>{x.save();x.beginPath();x.rect(0,0,w+1,BH);x.clip();for(const o of[-w,0,w]){x.save();x.translate(o,0);f(x);x.restore()}x.restore()},1.7);
function layers(L){const T=pal(L),un=c=>SN.light.un(c,glassLight(L)),u=(c,f)=>un(T(c,f)),n=L.lamp,lit=n>.25?mix('#F0DDB0','#FFA544',n):u('#5E6E8E',.1),N=night(L);
  return{
  sky:s1('out/'+hour+'/sky',400,BH,0,0,x=>{x.fillStyle=lin(x,0,0,0,HOR+3,[0,un(mix(N[0],N[1],.15))],[.5,un(N[1])],[.95,un(N[2])]);x.fillRect(0,0,400,BH);const R=R0('st');if(n>.3){x.globalAlpha=(n-.3)*1.4;for(let i=0;i<120;i++)dot(x,R()*400,R()*R()*24,.25+R()*.45,'#FFFBE8');x.globalAlpha=1}},1.7),
  /* far: hills, a wood along their foot, one light on a mast that hardly moves */
  far:tile('far',W1,x=>{const h=(k,a,p,c,f)=>{let d=`M0 ${BH}V${HOR}`;for(let i=0;i<=56;i++){const X=i*10,t=X/W1*TAU;d+=`L${X} ${(HOR-a*(.5+.5*sin(t*2+p))*(.62+.38*sin(t*3+p*2))-k).toFixed(1)}`}path(x,d+`V${BH}z`,lin(x,0,HOR-a-2,0,HOR+6,[0,u(c,f)],[1,u(lt(c,.2),f)]))};h(2,11,1,'#6E8EA0',.62);h(0,6.4,3.4,'#5E8478',.42);
    const R=R0('wd');for(let i=0;i<150;i++){const X=R()*W1,q=2.4+R()*3.6;path(x,`M${X-q*.3} ${HOR+1.6}L${X} ${HOR+1.6-q}L${X+q*.3} ${HOR+1.6}z`,u('#3E6A5E',.3))}
    line(x,`M392 ${HOR}V${HOR-19}M389.6 ${HOR}L392 ${HOR-19}L394.4 ${HOR}`,u('#4E5A7A',.3),.5);if(n>.2)for(const y of[19,12])dot(x,392,HOR-y,.9,un('#FF6A5E'));
    if(n>.2)for(let i=0;i<9;i++)dot(x,206+i*4.4+R()*3,HOR+.6-R()*2,.5,lit)}),
  /* middle: fields, a village, a lake with the moon's road in it, a wood, a mill */
  mid:tile('mid',W2,x=>{const R=R0('md');x.fillStyle=lin(x,0,HOR,0,BH,[0,u('#8FA06A',.24)],[.4,u('#7E8E5A',.12)],[1,u('#5E6E4A')]);x.fillRect(0,HOR+1,W2,BH);for(let i=0;i<60;i++){const X=R()*W2,Y=HOR+3+R()*12;line(x,`M${X} ${Y}h${20+R()*50}`,u(i%2?'#B0A870':'#5E7A52',.12),.6)}
    /* the lake */
    path(x,`M560 ${HOR+5}Q640 ${HOR+1.6} 760 ${HOR+4}T860 ${HOR+7}Q780 ${HOR+12} 680 ${HOR+11}T560 ${HOR+5}z`,un(n>.4?mix(N[1],'#5E6CB4',.45):N[2]));for(let i=0;i<34;i++){const y=HOR+4+R()*7;line(x,`M${712+(R()-.5)*(10+(y-HOR)*3)} ${y}h${2+R()*7}`,al(n>.4?'#FFF3CC':'#FFFFFF',.6),.5)}
    /* a boat nobody has taken in */
    path(x,`M772 ${HOR+6.6}h11l-2 2h-7z`,u('#5E3E4A',.1));
    for(let i=0;i<54;i++){const X=870+R()*230,q=9+R()*13;fir(x,X,HOR+4+R()*4,q,u('#3E6A56',.16-.1*(i/54)),R)}
    for(let i=0;i<9;i++)birch(x,330+i*11+R()*6,HOR+6+R()*3,12+R()*7,u('#D9A24E',.12),u('#EDE6DC',.1));
    for(let i=0;i<8;i++)fir(x,20+i*9+R()*5,HOR+5,8+R()*8,u('#3E6A56',.12),R);
    /* village: five houses, a well, a fence, and a wheel on a pole for the storks */
    izba(x,128,HOR+6,.95,u,lit,{ch:1});izba(x,160,HOR+4,.7,u,lit,{c:'#7E7A6A',w:[-1]});izba(x,190,HOR+8,1.12,u,lit,{ch:1,c:'#9A7A5E'});izba(x,228,HOR+5,.78,u,lit,{w:[2]});izba(x,268,HOR+7,1,u,u('#4E4A6E',.1),{c:'#7E6A6A'});
    line(x,`M104 ${HOR+10}h190`,u('#8E7A6A',.1),.5);for(let i=0;i<44;i++)line(x,`M${105+i*4.3} ${HOR+11}v-3.4`,u('#8E7A6A',.1),.7);
    line(x,`M246 ${HOR+7}V${HOR-14}`,u('#6E5A5A',.12),.8);line(x,`M242 ${HOR-14}h8`,u('#6E5A5A',.12),1);
    /* a windmill, standing */
    at(x,476,HOR+5,0,1,g=>{path(g,'M-5 0L-3 -15H3L5 0z',u('#7E6A6A',.14));path(g,'M-4 -15L0 -19L4 -15z',u('#5E4A5A',.14));for(let i=0;i<4;i++)at(g,0,-15,i*1.571+.5,1,q=>{q.fillStyle=u('#B9A89E',.16);q.fillRect(-.4,-13,.8,13);q.fillRect(.2,-12.6,2.4,9)});g.fillStyle=lit;g.fillRect(-1,-8,2,2.6)})}),
  /* near: bushes and posts, soft, because they are quick */
  near:tile('near',W3,x=>{const R=R0('nr');for(let i=0;i<34;i++){const X=R()*W3,q=3+R()*7;for(const e of[1.25,1])el(x,X,BH+1,q*1.8*e,q*e,al(u('#3E5A4A'),.55))}for(const X of[60,200,340])line(x,`M${X} ${BH}V6M${X-5} 9h10M${X-4} 13h8`,al(u('#4A3E4E'),.35),1.7)}),
  /* and between the posts the wires, up and down, up and down */
  wire:tile('wire',W3,x=>{for(const[y,s]of[[9,7],[13,6]]){let d='M-80 '+y;for(const X of[60,200,340,480])d+=`Q${X-70} ${y+2*s} ${X} ${y}`;line(x,d,al(u('#5E5670',.1),.5),.6)}}),
  /* a level crossing. Somebody has been waiting there since yesterday, with his lamps on */
  cross:s1('out/'+hour+'/cross',110,BH,55,0,x=>{const Y=HOR+9;path(x,`M-30 ${BH}L-6 ${HOR+3}H4L38 ${BH}z`,u('#8E8A8E',.1));for(const[a,q]of[[.5,1],[.7,.7]])path(x,`M-7 ${Y-4}L-50 ${Y-9*q}V${Y+7*q}L-7 ${Y-1}z`,al('#FFE9A8',(.1+.3*n)*a));
    path(x,`M-6 ${Y+2}Q-7 ${Y-3} -2 ${Y-4}Q1 ${Y-10} 6 ${Y-10}H15Q20 ${Y-10} 22 ${Y-4}Q27 ${Y-3} 26 ${Y+2}z`,u('#D9705E'));path(x,`M1 ${Y-4.6}Q3 ${Y-8.6} 6 ${Y-8.6}H9V${Y-4.6}zM10.4 ${Y-8.6}H15Q18 ${Y-8} 19 ${Y-4.6}H10.4z`,n>.3?un('#F2B45E'):u('#A9C9D9'));dot(x,6.4,Y-6.6,1.5,u('#3E2A44'));for(const q of[0,20])for(const[r,c]of[[2.8,'#2A2440'],[1.2,'#8E8A9E']])dot(x,q,Y+2.4,r,u(c));dot(x,-5.4,Y-1.6,1.4,n>.2?'#FFFBE0':u('#F6EBC8'));
    line(x,`M-34 ${Y+4}V${Y-16}`,u('#E9E2DC'),1.4);for(const s of[-1,1])line(x,`M${-34-s*4} ${Y-20}L${-34+s*4} ${Y-14}`,un(mix('#F3E9E0','#C9B9D0',n*.5)),1.6)}),
  /* the station house on the other side of the rails */
  halt:s1('out/'+hour+'/halt',130,BH,65,0,x=>{const Y=HOR+11;x.fillStyle=u('#A99A9E',.06);x.fillRect(-62,Y,124,BH);x.fillStyle=lin(x,0,Y-22,0,Y,[0,u('#E3B45E',.04)],[1,un(mix('#E9C98E','#B9804E',n))]);x.fillRect(-36,Y-19,72,19);path(x,`M-42 ${Y-18}L-30 ${Y-30}H30L42 ${Y-18}z`,u('#7E4A4E',.06));path(x,`M-8 ${Y-24}L0 ${Y-33}L8 ${Y-24}z`,u('#8E5A56',.04));dot(x,0,Y-26,2.7,un('#FFF6DA'));line(x,`M0 ${Y-26}v-1.8M0 ${Y-26}l1.3 .6`,'#4A1F3D',.5);
    for(const q of[-28,-14,8,22]){x.fillStyle=al(lit,.3);x.fillRect(q-1,Y-15,9,11);x.fillStyle=lit;x.fillRect(q,Y-14,7,9);x.fillStyle=u('#7E4A4E',.04);x.fillRect(q+3.1,Y-14,.8,9);x.fillRect(q,Y-10.4,7,.7)}
    for(const s of[-1,1]){line(x,`M${s*52} ${Y+1}V${Y-20}`,u('#4A4A5E',.04),1.2);for(const[r,a]of[[8,.16],[5,.25],[1.9,1]])dot(x,s*52,Y-21,r,al(lit,a))}})}}
const LY={k:null},moonS=()=>s1('moon',44,44,22,22,x=>{x.fillStyle=rad(x,0,0,21,[0,'rgba(255,240,200,.55)'],[.35,'rgba(255,236,196,.2)'],[1,'rgba(255,236,196,0)']);x.fillRect(-22,-22,44,44);dot(x,0,0,5,'#FFF6DA');dot(x,-1.6,-1,1.1,'rgba(214,196,190,.6)');dot(x,1.4,1.8,.8,'rgba(214,196,190,.6)')},2);
/* one window: [left, top, right, bottom] of its glass on the screen and the carriage it belongs to */
function strip(x,s,v,off,w,c,Y){for(let X=-((pos*v+off)%w);X<c[2];X+=w)if(X+w+1>c[0])SN.putIn(x,s,X,Y,c[0],c[1],c[2],c[3])}
const OFF=[0,370,730],COFF=[0,900,1700],HALT=[46,206,262],MOON=[122,0,198];
function outside(x,b,L,h,clock){const l=LY,i=b[4],Y=b[5],o=OFF[i];
  SN.putIn(x,l.sky,0,Y,b[0],b[1],b[2],b[3]);strip(x,l.far,4,o*.4,W1,b,Y);strip(x,l.mid,24,o,W2,b,Y);
  const c=470-((pos*62+COFF[i])%2300);if(c>-60&&c-55<b[2]&&c+55>b[0]){SN.putIn(x,l.cross,c,Y,b[0],b[1],b[2],b[3]);const on=sin(clock*5)>0;for(let s=0;s<2;s++){const X=c-37+s*6;if(X>b[0]-1&&X<b[2]+1)dot(x,X,Y+HOR-4.4,on===!!s?1.9:1.2,on===!!s?'#FF5A4E':'#7E3044')}}
  if(h!=null)SN.putIn(x,l.halt,HALT[i]+h,Y,b[0],b[1],b[2],b[3]);
  if(L.lamp>.5&&i!==1){x.globalAlpha=(L.lamp-.5)*2;SN.putIn(x,moonS(),MOON[i],Y+8.4,b[0],b[1],b[2],b[3]);x.globalAlpha=1}
  strip(x,l.wire,100,o,W3,b,Y);strip(x,l.near,100,o,W3,b,Y)}
/* above, below and at the sides, seen on tall and on wide screens */
const A0={x:-40,y:-125,w:480,h:870},SQ=1.25;
function paintSky(L){const x=skyC.getContext('2d'),un=c=>SN.light.un(c,L.out),T=pal(L),u=(c,f)=>un(T(c,f)),n=L.lamp,N=night(L),R=R0('sky');x.setTransform(SQ,0,0,SQ,-A0.x*SQ,-A0.y*SQ);
  x.fillStyle=lin(x,0,-125,0,560,[0,un(dk(N[0],.06))],[.11,un(N[0])],[.185,un(N[1])],[.235,un(N[2])],[.6,un(N[2])],[1,un(lt(N[2],.12))]);x.fillRect(-40,-125,480,870);
  /* long clouds, lit from below while the sun goes */
  {const g=max(0,1-abs(L.t-.7)/.28);if(g>.05)for(const[X,Y,w,h]of[[40,-92,120,7],[250,-78,150,8],[120,-56,170,6],[360,-44,110,6],[20,-30,130,5],[250,-20,160,4.5],[110,-2,150,3.6],[330,6,120,3]])for(const[o,c,a]of[[0,mix(N[0],'#8E5E94',.5),.34],[h*.34,mix(N[2],'#FF9E7A',.4),.75]]){x.save();x.translate(X,Y+o);x.scale(1,h/w);x.globalAlpha=g*a;x.fillStyle=rad(x,0,0,w,[0,un(c)],[.5,al(un(c),.7)],[1,al(un(c),0)]);x.fillRect(-w,-w,2*w,2*w);x.restore()}}
  if(n>.3){x.globalAlpha=(n-.3)*1.4;for(let i=0;i<9;i++){const X=-20+i*52,Y=-20-i*9;x.fillStyle=rad(x,X,Y,42,[0,'rgba(190,196,255,.12)'],[1,'rgba(190,196,255,0)']);x.fillRect(X-42,Y-42,84,84)}for(let i=0;i<190;i++){const b=i%4,X=-40+R()*480,Y=b?-125+R()*400:-6-(X+20)*.17+(R()-.5)*40;dot(x,X,Y,.3+R()*R()*.8,i%5?'#FFFBE8':'#CFD8FF')}star(x,96,-66,2,'#FFFBE8');star(x,214,-92,1.6,'#FFFBE8');
    x.fillStyle=rad(x,318,-52,60,[0,'rgba(255,244,208,.5)'],[.3,'rgba(255,240,205,.18)'],[1,'rgba(255,240,205,0)']);x.fillRect(258,-112,120,120);dot(x,318,-52,15,'#FFF5D4');for(const[a,b,r]of[[-5,-4,3.2],[4,5,2.4],[6,-5,1.7],[-3,7,1.5]])dot(x,318+a,-52+b,r,'rgba(214,196,190,.45)');x.globalAlpha=1}
  else{x.fillStyle=rad(x,80+L.t*250,-74+L.t*110,80,[0,'rgba(255,250,225,.95)'],[.16,'rgba(255,246,214,.6)'],[1,'rgba(255,240,200,0)']);x.fillRect(-40,-125,480,200)}
  /* the ground: grass that goes down from the embankment */
  x.fillStyle=lin(x,0,560,0,745,[0,u('#8E8A6A',.05)],[.3,u('#6E7A4E')],[1,u('#3E4E3A')]);x.fillRect(-40,560,480,190)}
/* the way itself: rails, sleepers, stones. Two sprites: as it is, and as it looks at speed */
const bed=()=>s1('out/'+hour+'/bed',441,42,0,0,x=>{const L=SN.light.at(+hour/12),un=c=>SN.light.un(c,L.out),u=c=>un(mix(pal(L)(c,.05),'#7E7AA6',L.lamp*.22)),R=R0('bed');path(x,'M0 8H441V42H0z',lin(x,0,8,0,42,[0,u('#9A8E8E')],[1,u('#7E7A72')]));for(let i=0;i<1100;i++){const Y=9+R()*33;el(x,R()*441,Y,.8+R()*1.2,.6+R()*.7,u(['#B9ADA8','#8E8488','#6E6674','#A99C92'][i%4]))}
  for(let i=0;i<21;i++)wood(x,i*21+2,12,11,12,.8,u('#6E5248'),{lw:.4});for(const y of[11,20]){x.fillStyle=al('#2A1838',.35);x.fillRect(0,y+3,441,2);K.metal(x,-4,y,449,3,{col:u('#B9BED0'),dir:'v',r:0,lw:.4})}x.globalCompositeOperation='destination-out';x.fillStyle=lin(x,0,32,0,42,[0,'rgba(0,0,0,0)'],[1,'#000']);x.fillRect(-10,32,470,12);},2);
const blur=()=>s1('out/'+hour+'/blur',421,42,0,0,x=>{const L=SN.light.at(+hour/12),un=c=>SN.light.un(c,L.out),u=c=>un(mix(pal(L)(c,.05),'#7E7AA6',L.lamp*.22)),R=R0('bl');path(x,'M0 8H421V42H0z',lin(x,0,8,0,42,[0,u('#8E8286')],[1,u('#746E70')]));for(let i=0;i<150;i++){const Y=9+R()*33,X=R()*420,w=30+R()*70,c=al(u(i%2?'#B0A6A8':'#5E5868'),.3);for(const o of[0,-420])line(x,`M${X+o} ${Y}h${w}`,c,.7+R()*1.1)}for(const y of[11,20]){x.fillStyle=al('#2A1838',.35);x.fillRect(0,y+3,421,2);K.metal(x,-4,y,429,3,{col:u('#C9CEE0'),dir:'v',r:0,lw:.4})}x.globalCompositeOperation='destination-out';x.fillStyle=lin(x,0,32,0,42,[0,'rgba(0,0,0,0)'],[1,'#000']);x.fillRect(-10,32,470,12);},1.5);
const verge=()=>s1('out/'+hour+'/verge',481,60,0,0,x=>{const L=SN.light.at(+hour/12),u=c=>SN.light.un(pal(L)(c,.03),L.out),R=R0('vg');x.save();x.beginPath();x.rect(0,0,481,60);x.clip();for(let i=0;i<120;i++){const X=R()*480,Y=14+R()*44,q=3+R()*6;for(const o of[-480,0,480]){for(let j=0;j<4;j++)line(x,`M${X+o+j*1.4} ${Y}q${j-2} ${-q*.6} ${(j-2)*1.6} ${-q}`,al(u(i%3?'#8EA05E':'#C9A24E'),.6),.7);if(i%7===0)dot(x,X+o,Y-q,1.3,u('#F3EBDD'))}}x.restore()},1.4);
/* tree tops behind the train, for screens tall enough to see them */
const tops=()=>s1('out/'+hour+'/tops',481,70,0,0,x=>{const L=SN.light.at(+hour/12),u=(c,f)=>SN.light.un(pal(L)(c,f),L.out),R=R0('tp');x.save();x.beginPath();x.rect(0,0,481,70);x.clip();for(let i=0;i<46;i++){const X=R()*480,h=22+R()*36;for(const o of[-480,0,480])fir(x,X+o,72,h,u('#3E6A5E',.24-.2*i/46),R)}x.globalCompositeOperation='destination-out';x.fillStyle=lin(x,0,40,0,70,[0,'rgba(0,0,0,0)'],[1,'#000']);x.fillRect(0,40,481,31);x.restore()},1.2);
function sky(x,S,L,clock=0){travel(S,clock);const k=''+Math.round(L.t*12);if(!skyC){skyC=cv(A0.w*SQ,A0.h*SQ);skyKey='';LY.k=null}
  if(k!==skyKey){if(hour)SN.spr.free('train/out/'+hour);hour=k;skyKey=k;const l=SN.light.at(+k/12);paintSky(l);Object.assign(LY,layers(l),{k})}
  /* what lies outside the carriages: the air above, two strips at the sides, the way below */
  const V=SN.view,side=V.ox>3*V.k,part=(X,Y,w,h)=>x.drawImage(skyC,(X-A0.x)*SQ,(Y-A0.y)*SQ,w*SQ,h*SQ,X,Y,w,h);
  const up=max(-125,Math.floor(-V.oy/V.k)-1),low=min(745,Math.ceil((V.vh-V.oy)/V.k)+1),here=platform(S)===0;   // what the platform covers is not drawn
  if(side){part(-40,28,48,544);part(392,28,48,544)}part(-40,up,480,30-up);if(!here){part(-40,560,480,26);if(low>610)part(-40,610,480,low-610)}
  {const s=tops();for(let X=-40-((pos*20)%480);X<440;X+=480)SN.put(x,s,X,-34)}
  if(side){const s=tops();for(let j=0;j<3;j++){const y=TY[j];for(let X=-40-((pos*24+TO[j])%480);X<440;X+=480){SN.putIn(x,s,X,y,-40,30,6,570);SN.putIn(x,s,X,y,394,30,440,570)}}}
  if(!here){const v=speed(S),a=clamp(v*2.4-.5,0,1);if(a<1)for(let X=-40-((pos*170)%441);X<440;X+=441)SN.put(x,bed(),X,574);if(a>0){x.globalAlpha=a;for(let X=-40-((pos*170)%420);X<440;X+=420)SN.put(x,blur(),X,574);x.globalAlpha=1}
  for(let X=-40-((pos*130)%480);X<440;X+=480)SN.put(x,verge(),X,604)}
  /* the windows, and the thin strip of night between two carriages */
  {const h=platform(S);for(const b of cells)outside(x,b,L,h,clock)}}
const TY=[150,332,514],TO=[90,300,200],cells=[];BANDS.forEach((l,i)=>{for(const id of l)for(const w of wins(id))cells.push([w.x-1,Math.max(TOPS[i],w.y-1),w.x+w.w+1,Math.min(TOPS[i]+BH,w.y+w.h+1),i,TOPS[i]])});
for(const[i,y]of[[1,200],[2,382]])cells.push([0,y,400,y+6,i,y-HOR+3]);

/* ================= carriages from outside ================= */
const ROOFS=[22,206,388];
function body(x){
  /* a carriage each: side walls as thick as they are, a rounded roof, a steel frame underneath */
  ROOFS.forEach((T,i)=>{const B=[196,378,560][i],y=[30,212,394][i];
    shape(x,rd(-3,y-4,406,B-y+8,3),-3,y-4,406,B-y+8,{col:DEEP,lw:.8,light:.2,dark:.3});brass(x,-3,y+88,3,1.2);
    for(const s of[-1,1]){const X=s<0?-2.6:400;for(let q=y+8;q<B-6;q+=12)dot(x,X+1.4,q,.7,'rgba(255,230,170,.45)')}
    roof(x,T,y);
    /* frame */
    const f=B-.4;x.fillStyle=lin(x,0,f,0,f+4,[0,'#6E7488'],[.3,IRON],[1,'#2E3044']);x.fillRect(-4,f,408,4.4);x.fillStyle='rgba(255,246,224,.35)';x.fillRect(-4,f+.3,408,.6);for(let q=8;q<400;q+=16)dot(x,q,f+2.3,.65,'rgba(200,206,224,.5)')});
  /* holes for the ribbon of night */
  x.save();x.globalCompositeOperation='destination-out';for(const y of[200.4,382.4])x.fillRect(-60,y,520,5.2);x.restore();
  for(const y of[200.4,382.4]){x.fillStyle='rgba(22,16,56,.42)';x.fillRect(-4,y,408,5.2);for(const X of[52,150,250,344]){rr(x,X-9,y-.4,18,3.4,.8,lin(x,0,y,0,y+3.4,[0,'#5E6478'],[1,'#2E3044']),'#2A2440',.4)}}}
function roof(x,T,y){const d=`M-6 ${y}V${T+5}Q-5 ${T} 6 ${T}H394Q405 ${T} 406 ${T+5}V${y}z`;shape(x,d,-6,T,412,y-T,{col:'#4E7E70',light:.42,dark:.36,lw:.7});if(y-T>7)for(const X of[56,122,196,338]){shape(x,rd(X-11,T-4,22,5,2.2),X-11,T-4,22,5,{col:'#6E8E86',lw:.6});for(let i=0;i<5;i++)line(x,`M${X-7+i*3.4} ${T-2.8}v2.6`,'rgba(30,20,50,.4)',.6)}x.fillStyle='rgba(255,250,225,.4)';x.fillRect(0,T+.8,400,.7);brass(x,-6,y-1.8,412,1.8,{r:.5})}
/* wheels stand on the rail at y 585; the platform comes to stand before them */
function under(x){const y=564;for(const[X,w]of[[34,60],[262,60]]){path(x,`M${X-6} ${y}h${w+12}l-6 11h-${w}z`,lin(x,0,y,0,y+11,[0,'#4B5166'],[1,'#262A3E']),'#1E1A34',.6);for(const q of[.2,.8]){const c=X+w*q;for(let i=0;i<3;i++)line(x,`M${c-3.6} ${y+2+i*2.2}h7.2`,'#8E94AA',1)}}
  /* battery boxes, a water tank, the box with the coal, one more box */
  for(const[X,w,h]of[[118,38,11],[162,24,9],[192,46,12]]){shape(x,rd(X,y-1,w,h,1.4),X,y-1,w,h,{col:'#5A6076',lw:.6});for(let i=1;i<w/9;i++)line(x,`M${X+i*9} ${y+1}v${h-4}`,'rgba(20,14,40,.4)',.5);dot(x,X+w-3,y+3,.8,BRASS)}
  /* somebody rides without a ticket: two eyes and a tail */
  brass(x,-4,y-.6,408,1)}
/* the tail lamp, the buffers; and the folded leather of the two bends, for those who see the sides */
function ends(x){for(const y of[164,176]){K.metal(x,-13,y,11,4,{col:'#8E94AA',dir:'v',r:1,lw:.5});K.metal(x,-16,y-2.6,3.6,9.4,{col:'#A9AFC2',r:1.4,lw:.5})}
  shape(x,rd(-12,112,10,13,2),-12,112,10,13,{col:'#5A6076',lw:.7});dot(x,-7,118.6,3.7,'#7E2A3A');dot(x,-7,118.6,2.9,'#FF6A5E');dot(x,-8,117.6,1,'#FFD9C9');
  for(const[X,s,a,b]of[[398,1,70,360],[2,-1,252,542]]){const c=(a+b)/2,h=(b-a)/2,n=22,o=`M${X} ${a}C${X+s*46} ${a} ${X+s*46} ${b} ${X} ${b}z`;path(x,o,lin(x,X,0,X+s*36,0,[0,'#3A2A40'],[.6,'#6E4A56'],[1,'#3E2A40']),'#2A1C34',.9);inside(x,o,()=>{for(let i=0;i<=n;i++){const t=-1.571+i/n*3.1416,Y=c+sin(t)*h*1.05;line(x,`M${X-s*4} ${c+(Y-c)*.72}L${X+s*48} ${Y}`,'rgba(24,12,34,.7)',2.4);line(x,`M${X-s*4} ${c+(Y-c)*.72+1.6}L${X+s*48} ${Y+2.2}`,'rgba(226,176,160,.3)',1)}});path(x,o,null,'#2A1C34',.9)}
  /* the way ahead */
  shape(x,rd(402,540,12,9,2),402,540,12,9,{col:'#5A6076',lw:.7});el(x,414,544.4,2.4,4.2,'#FFF6D8','#5A4A3A',.6)}

/* ================= the bends ================= */
/* leather folds left and right, steps between them: one goes down round the corner */
function bend(x,X,top,y0,y1,bot,id){const w=26,cx=X+13,R=R0(id);x.save();x.beginPath();x.rect(X,top,w,bot-top);x.clip();
  x.fillStyle=lin(x,X,0,X+w,0,[0,'#4A2E42'],[.25,'#7E5058'],[.5,'#8E5E60'],[.75,'#7E5058'],[1,'#4A2E42']);x.fillRect(X,top,w,y1-top+4);
  for(let y=top;y<y1+4;y+=7){const d=`M${X-1} ${y}Q${X+3} ${y+3.5} ${X+w/2} ${y+3.5}T${X+w+1} ${y}`;line(x,d,'rgba(36,14,40,.55)',2.6);line(x,`M${X-1} ${y+2.6}Q${X+3} ${y+6} ${X+w/2} ${y+6}T${X+w+1} ${y+2.6}`,'rgba(255,206,176,.28)',1.1)}
  /* steps */
  const n=Math.round((y1-y0)/9.6),hw=9;for(let i=0;i<n;i++){const b=lerp(y1,y0,i/n),a=lerp(y1,y0,(i+1)/n),h=b-a,c=mix(WOOD,lt(WOOD,.3),R()*.5),q=hw-i*.1;x.fillStyle=lin(x,0,a,0,b,[0,lt(c,.32)],[.44,c],[.48,dk(c,.42)],[1,dk(c,.22)]);x.fillRect(cx-q,a,2*q,h);
    x.fillStyle=lin(x,0,a,0,b,[0,'#C4566A'],[.44,VELVET],[.48,'#6E2438'],[1,'#8E2F42']);x.fillRect(cx-5,a,10,h);x.fillStyle='rgba(243,214,150,.75)';for(const s of[-4.6,4])x.fillRect(cx+s,a,.6,h);brass(x,cx-q,a+h*.4,2*q,1,{r:.3,lw:.2})}
  for(const s of[-1,1]){line(x,`M${cx+s*10.2} ${y1+2}L${cx+s*9.6} ${y0-14}`,'#6E4424',2.3);line(x,`M${cx+s*10.2-.3} ${y1+2}L${cx+s*9.6-.3} ${y0-14}`,BRASS,1.4);line(x,`M${cx+s*10.2-.6} ${y1+2}L${cx+s*9.6-.6} ${y0-14}`,'#FFF0BE',.4)}
  /* landing */
  x.fillStyle=lin(x,0,y1,0,bot,[0,dk(WOOD,.36)],[.3,dk(WOOD,.1)],[1,WOOD]);x.fillRect(X,y1,w,bot-y1);for(let i=0;i<4;i++)line(x,`M${X+3+i*7} ${y1}L${X+1+i*8} ${bot}`,'rgba(70,26,30,.35)',.5);grain(x,X,top,w,bot-top,.55);
  x.fillStyle=lin(x,0,top,0,top+16,[0,'rgba(40,14,50,.55)'],[1,'rgba(40,14,50,0)']);x.fillRect(X,top,w,16);x.restore();
  K.lamp(x,cx-4.6,id==='b1'?219:401,9.2,13,{kind:'lantern',shadow:false,col2:BRASS})}
/* the opening in the floor where the steps begin */
function hatch(x,X,y0,y1){const w=26;x.fillStyle='#3E2438';x.fillRect(X,y0,w,y1-y0);const n=2;for(let i=0;i<n;i++){const a=lerp(y0,y1,i/n),h=(y1-y0)/n;x.fillStyle=lin(x,0,a,0,a+h,[0,lt(WOOD,.2-.16*i)],[.5,dk(WOOD,.1*i)],[.54,dk(WOOD,.5)],[1,dk(WOOD,.34)]);x.fillRect(X+3,a,w-6,h);x.fillStyle=lin(x,0,a,0,a+h,[0,'#C4566A'],[.5,VELVET],[.54,'#6E2438'],[1,'#8E2F42']);x.fillRect(X+7,a,w-14,h);brass(x,X+3,a+h*.44,w-6,1.2,{r:.3,lw:.2})}
  x.fillStyle=lin(x,0,y0,0,y0+8,[0,'rgba(40,14,50,.5)'],[1,'rgba(40,14,50,0)']);x.fillRect(X,y0,w,8);brass(x,X-.6,y0-1.4,w+1.2,2);
  for(const s of[0,1]){const a=X+(s?w-1.4:1.4);contact(x,a,y1-1,3,1.3,.4);brass(x,a-1,y0-20,2,y1-y0+19,{dir:'h'});el(x,a,y0-21,2.1,2.1,rad(x,a-.6,y0-21.7,2.8,[0,'#FFF3C8'],[.5,BRASS],[1,'#9A6A2C']),'#7E5424',.5)}
  for(const s of[0,1]){const a=X+(s?w-1.4:1.4);line(x,`M${a} ${y0-14}V${y1-1}`,'rgba(110,68,36,.3)',.4)}}

/* ================= compartments ================= */
/* a box with depth: u across, h up, t from the back wall (0) to the aisle (1) */
const mapper=r=>{const X=r.x,w=r.w,Y=r.y,B=r.line,F=Y+140,i=10;return(u,h,t)=>[lerp(X+i+u*(w-2*i),X+u*w,t),lerp(B-h*(B-Y),F-h*(F-Y),t)]};
const poly=(m,...p)=>'M'+p.map(q=>{const[a,b]=m(...q);return a.toFixed(2)+' '+b.toFixed(2)}).join('L')+'z';
const bounds=(m,...p)=>{const l=p.map(q=>m(...q)),X=min(...l.map(a=>a[0])),Y=min(...l.map(a=>a[1]));return[X,Y,max(...l.map(a=>a[0]))-X,max(...l.map(a=>a[1]))-Y]};
const face=(x,m,c,o,...p)=>{const b=bounds(m,...p);return shape(x,poly(m,...p),...b,{col:c,lw:.6,...o})};
function shell(x,r,o){const m=mapper(r),X=r.x,Y=r.y,w=r.w,B=r.line,F=Y+140,R=R0(r.id),wc=o.wall,pc=o.panel;
  /* back wall: lacquer above, varnished panels below */
  K.wall(x,X+9,Y,w-18,B-Y,{col:wc,rail:0,motif:o.motif||'diamond',col2:lt(wc,.32),rnd:R,skirt:0});
  const ry=B-27;K.boards(x,X+9,ry,w-18,27,{flat:'v',n:Math.round((w-18)/9),col:pc,rnd:R});x.fillStyle=al(pc,.4);x.fillRect(X+9,ry,w-18,27);x.fillStyle=lin(x,0,ry,0,ry+5,[0,'rgba(58,18,56,.4)'],[1,'rgba(58,18,56,0)']);x.fillRect(X+9,ry,w-18,5);wood(x,X+9,ry-2.4,w-18,3.4,.6,lt(pc,.1),{lw:.4});x.fillStyle=lin(x,0,B-4,0,B,[0,lt(pc,.1)],[1,dk(pc,.4)]);x.fillRect(X+9,B-4,w-18,4);
  /* side walls */
  for(const s of[0,1]){const q=[[s,1,0],[s,1,1],[s,0,1],[s,0,0]];const d=poly(m,...q),b=bounds(m,...q);path(x,d,s?lin(x,b[0],0,b[0]+b[2],0,[0,dk(wc,.12)],[1,dk(wc,.34)]):lin(x,b[0],0,b[0]+b[2],0,[0,dk(wc,.34)],[1,dk(wc,.12)]));inside(x,d,()=>{path(x,poly(m,[s,.3,0],[s,.3,1],[s,0,1],[s,0,0]),s?lin(x,b[0],0,b[0]+b[2],0,[0,dk(pc,.16)],[1,dk(pc,.42)]):lin(x,b[0],0,b[0]+b[2],0,[0,dk(pc,.42)],[1,dk(pc,.16)]));grain(x,...b,.5)});line(x,poly(m,[s,1,0],[s,0,0],[s,0,0],[s,1,0]),'rgba(40,14,40,.45)',.9)}
  /* floor: boards that run to the window */
  const fd=poly(m,[0,0,0],[1,0,0],[1,0,1],[0,0,1]);inside(x,fd,()=>{K.boards(x,X,B,w,F-B+1,{col:o.floor||'#A66E48',vp:120,rnd:R0(r.id+'f')})});
  aisle(x,X,F,w+(/c[1245]/.test(r.id)?4:0),Y+166-F,R);
  /* shade under the ceiling, and a thin vault with the light in it */
  x.fillStyle=lin(x,0,Y,0,Y+14,[0,'rgba(58,18,56,.42)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y,w,14);return m}
/* one red runner through the whole carriage */
function aisle(x,X,F,w,h,R){x.save();x.beginPath();x.rect(X,F,w,h);x.clip();K.boards(x,X-20,F,w+40,h,{flat:'h',n:3,col:'#8E5A40',rnd:R});const c='#9A3148',y=F+2.4,H=h-5;x.fillStyle=lin(x,0,y,0,y+H,[0,dk(c,.18)],[.4,c],[1,lt(c,.12)]);x.fillRect(X,y,w,H);for(const q of[1.7,H-2.7]){x.fillStyle='rgba(233,196,138,.8)';x.fillRect(X,y+q,w,1)}x.fillStyle='rgba(233,196,138,.3)';for(const q of[3.8,H-4.3])x.fillRect(X,y+q,w,.5);
  x.fillStyle='rgba(240,190,160,.22)';x.beginPath();for(let q=(Math.ceil(X/14))*14;q<X+w+8;q+=14){x.moveTo(q,y+H/2-3.4);x.lineTo(q+4.6,y+H/2);x.lineTo(q,y+H/2+3.4);x.lineTo(q-4.6,y+H/2);x.closePath()}x.fill();
  const Q=SN.rng(Math.round(X*7+F));for(const l of[0,1]){x.strokeStyle=l?'rgba(255,190,180,.16)':'rgba(60,10,40,.16)';x.lineWidth=.42;x.beginPath();for(let i=0;i<w*4;i++){const a=X+Q()*w,b=y+1+Q()*(H-1);x.moveTo(a,b);x.lineTo(a+.3,b-.95)}x.stroke()}
  x.fillStyle=lin(x,0,F,0,F+5,[0,'rgba(40,14,40,.4)'],[1,'rgba(40,14,40,0)']);x.fillRect(X,F,w,5);grain(x,X,F,w,h,.55);x.restore()}
/* the lower bench along a side wall, seen from its end: a back with a rolled top, a broad seat one could put a cup on, a round
   front edge where the knees go, and under it nothing but the heating. Painted on the left; the right one is its mirror */
function bench(x,m,s,c,o={}){const q=(u,h,t)=>{const p=m(s?1-u:u,h,t);return s?[mx-p[0],p[1]]:p},mx=s?m(0,0,1)[0]+m(1,0,1)[0]:0,T0=.4,T1=.93,H=.2,W=.275,V=.09,hb=.42,pl=(...l)=>'M'+l.map(p=>q(...p).map(v=>v.toFixed(2)).join(' ')).join('L')+'z';
  x.save();if(s){x.translate(mx,0);x.scale(-1,1)}
  const[X,Y]=q(0,H,T1),[E]=q(W,H,T1),w=E-X,yb=q(0,H,T0)[1],F=q(0,0,T1)[1],top=q(0,hb,T1)[1],cap=w*.33;
  /* its shadow on the floor; the heating pipe and two turned legs in the dark */
  contact(x,X+w*.55,F-1,w*.6,4.6,.5);path(x,`M${X} ${Y}H${E-1}L${E-2.4} ${F-1}H${X}z`,lin(x,0,Y,0,F,[0,'#2A1428'],[.55,'#452434'],[1,'#6A3E3C']));
  for(const y of[F-9,F-5.4])brass(x,X+2,y,w-6,1.7,{r:.8,lw:.3});for(const a of[X+1.4,E-6])K.metal(x,a,F-4,3.6,4,{col:BRASS,r:.6,lw:.4});for(const a of[X+1.6,E-5.8])wood(x,a,Y+3,3.2,F-Y-7,.6,DARK,{side:true,lw:.5});
  /* the seat: light, because the lamp and the window both look at it */
  const sd=pl([0,H,T0],[W,H,T0],[W+.004,H,T1],[0,H,T1]);path(x,sd,lin(x,0,yb,0,Y,[0,dk(c,.12)],[.3,lt(c,.12)],[1,lt(c,.34)]),dk(c,.5),.6);
  inside(x,sd,()=>{x.save();x.translate(X+w*.66,lerp(yb,Y,.62));x.scale(1,.42);x.fillStyle=rad(x,0,0,w*.42,[0,'rgba(255,226,196,.36)'],[1,'rgba(255,226,196,0)']);x.fillRect(-w,-w,2*w,2*w);x.restore();
    const R=R0('b'+c+s+(o.id||''));x.strokeStyle='rgba(255,240,215,.15)';x.lineWidth=.4;x.beginPath();for(let i=0;i<120;i++){const a=X+R()*w,b=yb+R()*(Y-yb);x.moveTo(a,b);x.lineTo(a+1.8,b-.5)}x.stroke();
    x.fillStyle=lin(x,X+cap-1,0,X+cap+7,0,[0,'rgba(40,10,40,.42)'],[1,'rgba(40,10,40,0)']);x.fillRect(X,yb-1,cap+7,Y-yb+2)});
  line(x,`M${q(W-.02,H,T0+.03)}L${E-1.9} ${Y-1}`,'rgba(255,240,215,.38)',.6);
  /* its front edge, rounded, with a piping */
  shape(x,rd(X-.2,Y-1.6,w+1,8.6,4),X,Y-1.6,w+1,8.6,{col:lt(c,.1),lw:.8,light:.42,dark:.34});line(x,`M${X+3} ${Y+4.4}H${E-2.6}`,'rgba(255,236,206,.38)',.55);x.fillStyle=lin(x,0,Y+7,0,Y+11,[0,'rgba(20,6,30,.5)'],[1,'rgba(20,6,30,0)']);x.fillRect(X,Y+7,w-1,4);
  /* the back: its face, its rolled top, its end towards us */
  path(x,pl([V,hb,T0],[V,hb,T1],[V,H,T1],[V,H,T0]),dk(c,.2),dk(c,.5),.5);path(x,pl([0,hb+.03,T0],[V,hb+.01,T0],[V,hb+.01,T1],[0,hb+.03,T1]),lin(x,X,0,X+cap+3,0,[0,lt(c,.1)],[1,lt(c,.32)]),dk(c,.5),.5);
  shape(x,`M${X} ${Y+3}V${top+3}Q${X} ${top-3} ${X+5} ${top-3}H${X+cap-4}Q${X+cap+1} ${top-3} ${X+cap+1} ${top+3}V${Y}Q${X+cap+1} ${Y+3} ${X+cap-2} ${Y+3}z`,X,top-3,cap+1,Y-top+6,{col:lt(c,.04),lw:.8,side:true,light:.3});
  /* a linen cloth over the top of it, for heads */
  if(o.cloth!==0){const B=top+9,n=4,g=(cap+3)/n;let d=`M${X-1} ${B}V${top+2}Q${X-1} ${top-4} ${X+5} ${top-4}H${X+cap-4}Q${X+cap+2} ${top-4} ${X+cap+2} ${top+2}V${B}`;for(let i=0;i<n;i++)d+=`q${-g/2} ${3.4} ${-g} 0`;
    x.save();x.translate(0,1.4);soft(x,d+'z','#2a0e2a',1.6,.35);x.restore();path(x,pl([0,hb+.045,T1-.26],[V+.004,hb+.025,T1-.26],[V+.012,hb+.02,T1],[0,hb+.04,T1]),'#F1E8E6','#A995AC',.4);
    path(x,d+'z',lin(x,X,0,X+cap+2,0,[0,'#E9DDE0'],[.4,'#FFFDF6'],[1,'#F3EAE4']),'#A08CA6',.5);line(x,`M${X+.4} ${B-1.8}H${X+cap+.8}`,'#C9576A',.7);for(let i=0;i<n;i++)dot(x,X-1+g*(i+.5),B+.4,.45,'#A08CA6')}
  x.restore()}
/* the upper one: a shelf on straps with somebody's night on it. o.who: colour of the blanket, o.feet: colour of the socks */
function bunk(x,m,s,o={}){const U=v=>s?1-v:v,H=o.h||.62,c=o.col||DARK,a0=m(U(0),H,.04),a1=m(U(.2),H,.04),b0=m(U(0),H,.9),b1=m(U(.245),H,.9),X=min(b0[0],b1[0]),w=abs(b1[0]-b0[0]);
  /* its shadow on the wall */
  path(x,`M${a0[0]} ${a0[1]+3}L${a1[0]} ${a1[1]+3}L${a1[0]} ${a1[1]+13}L${a0[0]} ${a0[1]+13}z`,'rgba(40,14,40,.25)');
  for(const t of[.12,.82]){const p=m(U(.21),H,t),q=m(U(0),H+.3,t);line(x,`M${p}L${q}`,'#4A2A30',1.3);line(x,`M${p[0]-.2} ${p[1]-.3}L${q[0]-.2} ${q[1]-.3}`,'#C99A6A',.6)}
  face(x,m,c,{light:.3},[U(0),H,.04],[U(.2),H,.04],[U(.245),H,.9],[U(0),H,.9]);
  if(o.who){const hh=o.lump||9,p=[m(U(.015),H,.1),m(U(.19),H,.1),m(U(.235),H,.88),m(U(.01),H,.88)],dir=s?-1:1;
    const e=`M${p[0][0]} ${p[0][1]-1}Q${lerp(p[0][0],p[1][0],.5)} ${p[0][1]-hh*.9} ${p[1][0]} ${p[1][1]-1}L${p[2][0]} ${p[2][1]-1}L${p[3][0]} ${p[3][1]-1}z`,b=[min(p[3][0],p[2][0]),p[0][1]-hh,w,p[3][1]-p[0][1]+hh];
    shape(x,e,...b,{col:o.who,lw:.6,dark:.3,tex:g=>{for(const t of[.3,.42])line(g,`M${b[0]} ${lerp(b[1]+4,b[1]+b[3],t)}h${w}`,'rgba(255,244,220,.5)',1.2);folds(g,[[b[0]+w*.3,b[1]+2,b[0]+w*.2,b[1]+b[3],2.6],[b[0]+w*.7,b[1]+3,b[0]+w*.74,b[1]+b[3],2.4]],o.who,.6)}});
    path(x,`M${p[3][0]} ${p[3][1]-1}Q${p[3][0]+dir} ${p[3][1]-hh-2} ${lerp(p[3][0],p[2][0],.5)} ${p[2][1]-hh-2}Q${p[2][0]-dir} ${p[2][1]-hh-2} ${p[2][0]} ${p[2][1]-1}z`,lin(x,0,p[3][1]-hh-2,0,p[3][1],[0,dk(o.who,.3)],[1,dk(o.who,.62)]),dk(o.who,.5),.6);line(x,`M${p[3][0]+dir*.6} ${p[3][1]-2.6}Q${p[3][0]+dir*1.6} ${p[3][1]-hh-.8} ${lerp(p[3][0],p[2][0],.5)} ${p[2][1]-hh-.8}T${p[2][0]-dir*.6} ${p[2][1]-2.6}`,'#F6EEE6',1.3)}
  wood(x,X-.4,b0[1]-1,w+.8,4.4,1,lt(c,.12),{lw:.6});brass(x,X+2,b0[1]+3.2,w-4,1,{r:.4,lw:.25});
  if(o.feet)socks(x,X+w*(s?.42:.58),b0[1]-1,o.feet,o.hole);return[X,b0[1],w]}
/* feet, soles towards us */
function socks(x,X,Y,c,hole){for(const s of[-1,1])at(x,X+s*4,Y,s*.16,1,g=>{const d='M-3 1Q-3.8 -5 -3.2 -8.6Q-2.4 -11.4 .2 -11.4Q3 -11.2 3.3 -8Q3.6 -4 2.8 1z';shape(g,d,-3.6,-11.4,7,12.6,{col:c,lw:.7,side:s<0});inside(g,d,()=>{el(g,0,-8.6,3.6,2.6,al(dk(c,.3),.55));el(g,0,-.6,2.6,2.2,al(dk(c,.3),.55));for(let i=0;i<3;i++)line(g,`M-3 ${-6+i*1.6}q3 .8 6 0`,'rgba(255,245,225,.35)',.5)});if(hole&&s>0){el(g,-1,-10.6,1.9,2,'#F6CBA8',dk(c,.5),.45);el(g,-1,-11.4,.9,.6,'#FCE3D0')}})}
/* the rack above: brass tubes, a net, luggage */
function rack(x,m,s,f){const U=v=>s?1-v:v,H=.86,a=m(U(0),H,.9),b=m(U(.22),H,.9),X=min(a[0],b[0]),w=abs(b[0]-a[0]),Y=a[1];x.fillStyle='rgba(40,14,40,.28)';x.fillRect(X,Y+1.4,w,6);if(f)f(X,Y,w);for(let i=0;i<=w/3.4;i++)line(x,`M${X+i*3.4} ${Y-.6}l2 4.6M${X+i*3.4+2} ${Y-.6}l-2 4.6`,'rgba(232,206,160,.55)',.4);brass(x,X,Y-1.2,w,1.6);brass(x,X,Y+3.4,w,1.2);return[X,Y,w]}
/* window with a brass rail, short curtains, and below it the folding table */
function pane(x,w,o={}){K.windowFrame(x,w.x,w.y,w.w,w.h,{col:o.frame||'#A8683E',bars:o.bars||'none',sill:0,rnd:R0('p'+w.x)});
  x.save();x.globalCompositeOperation='destination-out';x.fillRect(w.x,w.y,w.w,w.h);x.restore();x.save();x.beginPath();x.rect(w.x,w.y,w.w,w.h);x.clip();path(x,`M${w.x+w.w*.12} ${w.y+w.h}L${w.x+w.w*.42} ${w.y}h${w.w*.12}L${w.x+w.w*.24} ${w.y+w.h}z`,'rgba(255,240,215,.075)');x.fillStyle=lin(x,0,w.y,0,w.y+5,[0,'rgba(40,14,50,.4)'],[1,'rgba(40,14,50,0)']);x.fillRect(w.x,w.y,w.w,5);x.restore();line(x,`M${w.x} ${w.y}h${w.w}v${w.h}h${-w.w}z`,'rgba(60,24,40,.5)',.6);
  if(o.bars==='cross'){wood(x,w.x+w.w/2-1,w.y,2,w.h,.3,'#A8683E',{lw:.35});wood(x,w.x,w.y+w.h*.45,w.w,1.8,.3,'#A8683E',{lw:.35})}
  /* the lower half opens; two brass catches */
  if(o.sash!==0){x.fillStyle=lin(x,0,w.y+w.h*.36,0,w.y+w.h*.36+2.2,[0,'#C98A58'],[1,'#7E4A38']);x.fillRect(w.x,w.y+w.h*.36,w.w,2.2);for(const q of[.22,.72])brass(x,w.x+w.w*q-1,w.y+w.h*.36-1,4,2.4,{r:.8})}
  if(o.cur!==0)K.curtain(x,w.x,w.y,w.w,w.h,{col:o.cur||'#A33A4E',tie:BRASS,rod:BRASS,wide:o.wide||.2,drop:3,rnd:R0('cu'+w.x)})}
function leaf(x,cx,y,w){const c='#C08A5A';path(x,`M${cx-w/2+3} ${y+3}L${cx-3} ${y+19}h6L${cx+w/2-3} ${y+3}z`,'rgba(58,18,56,.22)');wood(x,cx-1.6,y+3,3.2,18,.6,dk(c,.2),{side:true});shape(x,`M${cx-w/2+2} ${y-4}H${cx+w/2-2}L${cx+w/2} ${y+2}H${cx-w/2}z`,cx-w/2,y-4,w,6,{col:lt(c,.12),lw:.6});wood(x,cx-w/2,y+1.4,w,2.6,.8,c)}
/* the lamp on that table */
const tableLamp=(x,X,Y,k=1,c='#F0A06A')=>K.lamp(x,X-7*k,Y-18*k,14*k,18*k,{kind:'table',col:c,col2:BRASS});
/* tea in a glass in a silver holder: the whole railway is in it */
const teaS=()=>s1('tea',14,18,7,15,x=>{contact(x,0,.4,5.6,1.6,.4);x.save();line(x,'M2.6 -10L4.4 -15.4','#8E94AA',1);line(x,'M2.4 -10L4.2 -15.2','#F6F8FF',.5);x.restore();path(x,'M-3.4 -12.4H3.4L3 -1H-3z',lin(x,0,-12,0,0,[0,'rgba(255,250,240,.6)'],[.16,'rgba(255,250,240,.35)'],[.2,'#E88A2E'],[1,'#A8461E']),'#8E5A4A',.5);el(x,-.4,-9.4,2.2,.8,'#FFE07A','#D9A02E',.3);K.metal(x,-4,-6.8,8,7,{col:'#C9D0DC',r:1.2,lw:.6});for(const q of[-2,0,2])dot(x,q,-3.4,.65,'#6E7488');line(x,'M4 -5.8q3.6 0 3.4 2.4t-3.4 2','#5E6478',1.5);line(x,'M4 -5.8q3.6 0 3.4 2.4t-3.4 2','#DDE3EC',.7);line(x,'M-2.6 -11.6v4','rgba(255,255,255,.8)',.5)});
/* what stands at the front of every wall between two compartments */
function post(x,X,Y,B,w=4){contact(x,X+w/2,B+1,6,2,.45);wood(x,X-.6,Y,w+1.2,B-Y,.4,'#8E5640',{side:true,lw:.6});x.fillStyle='rgba(255,224,180,.35)';x.fillRect(X+.4,Y,.7,B-Y);for(const y of[Y+84])brass(x,X-1.2,y,w+2.4,2.2,{r:.8});brass(x,X-1,B-5,w+2,5,{r:.6,dir:'v'})}
/* luggage that has arrived where it belongs is quiet: half in the shade of the ceiling */
const suitcase=(x,X,Y,w,h,c,o={})=>{c=mix(c,'#80604F',.46);path(x,`M${X+w*.38} ${Y+.6}q0 -2.8 ${w*.12} -2.8t${w*.12} 2.8`,null,dk(c,.45),1);shape(x,rd(X,Y,w,h,1.6),X,Y,w,h,{col:c,lw:.6});for(const q of[.18,.74]){x.fillStyle=al(dk(c,.5),.6);x.fillRect(X+w*q,Y,1.6,h);x.fillStyle=mix(BRASS,c,.45);x.fillRect(X+w*q-.1,Y+h*.4,1.8,1.5)}if(o.tag)at(x,X+w*.5,Y+h*.55,o.tag,1,g=>rr(g,-2.2,-1.4,4.4,2.8,.4,mix('#FFF6E6',c,.4),dk(c,.4),.3))};

/* ---------- 1: the fisherman, and whoever sleeps above him ---------- */
const OAK={wall:'#B98458',panel:'#9A5E40',motif:'none'},LACK={wall:'#4F8474',panel:'#9A5E40',motif:'diamond'};
function c1(x){const r=room('c1'),m=shell(x,r,LACK),w=wins('c1')[0];pane(x,w,{cur:'#C9707A'});leaf(x,68,274,40);
  bunk(x,m,0,{who:'#5E7FA6',feet:'#D9A24E',hole:1});bunk(x,m,1,{who:'#A9705E',feet:'#7FA88E'});
  rack(x,m,0,(X,Y,W)=>{suitcase(x,X+4,Y-13,20,12,'#B9805A',{tag:.1})});rack(x,m,1,(X,Y,W)=>{suitcase(x,X+8,Y-10,16,9,'#6E8EA0');});
  /* on the straps his catch is drying: seven socks and one perch */
  line(x,'M40 220Q68 229 97 220','#D9C09A',.6);['#D9705E','#F0D49C','#6E9ABA','f','#E3A0A8','#8FB07E'].forEach((c,i)=>{const X=45+i*8.8,Y=222.4+sin(i/5*3.14)*3.6;if(c==='f'){shape(x,`M${X} ${Y-1}Q${X+3.4} ${Y+4} ${X+.4} ${Y+9}l2.6 3h-5.4l1.8 -3Q${X-3.4} ${Y+4} ${X} ${Y-1}z`,X-3,Y,6,12,{col:'#A9BCC4',lw:.5});dot(x,X,Y+2,.6,'#3E2A44')}else{shape(x,`M${X-1.6} ${Y}h3.2v5q3 .6 3 2.4q-3.4 1 -6.2 0z`,X-2,Y,6,8,{col:c,lw:.45})}x.fillStyle='#E9C99A';x.fillRect(X-.4,Y-1.4,.9,2.6)});
  bench(x,m,0,VELVET,{id:1});bench(x,m,1,VELVET,{id:1});tableLamp(x,82,274,.84);
  /* rods in the corner by the window, and their case */
  for(const[a,b]of[[41,.05],[43.6,.09]])at(x,a,292,b,1,g=>{line(g,'M0 0V-64','#5E3A2E',1.3);line(g,'M-.2 0V-64','#D9A874',.6);dot(g,0,-14,1.3,BRASS)})}
/* ---------- 2: the family with the smallest ---------- */
function c2(x){const r=room('c2'),m=shell(x,r,OAK),w=wins('c2')[0];pane(x,w,{cur:'#5E9484'});leaf(x,200,274,38);
  bunk(x,m,0,{who:'#7E9A6A',feet:'#C9576A'});
  rack(x,m,0,(X,Y,W)=>{suitcase(x,X+3,Y-12,22,11,'#5E8A7A',{tag:-.12})});rack(x,m,1,(X,Y,W)=>{for(let i=0;i<3;i++){const c=['#FBF4E6','#E9D3DA','#CFE0DC'][i];shape(x,rd(X+4,Y-4.6-i*3.6,20,3.8,1.5),X+4,Y-5-i*3.6,20,4,{col:c,lw:.45})}});
  bench(x,m,0,'#3F7A68',{id:2});tableLamp(x,214,274,.84);
  /* over the cot hangs a mobile made of the restaurant's spoons */
  contact(x,242,327,24,4,.35)}
const spoons=()=>s1('mob',34,30,17,1,x=>{line(x,'M0 0V6','#C9B08A',.6);line(x,'M-12 7Q0 4 12 7',BRASS,1.2);[-12,-4,4,12].forEach((q,i)=>{const h=[8,12,10,7][i];line(x,`M${q} 7v${h-3}`,'#C9B08A',.45);at(x,q,7+h-3,0,1,g=>{el(g,0,2,1.5,2.1,rad(g,-.5,1.4,2.6,[0,'#FFFFFF'],[1,'#A9B0C2']),'#6E7488',.4);line(g,'M0 4v6','#A9B0C2',.9)})})});
/* ---------- 3: a lady travels here with nine hat boxes. The cello has a ticket of its own ---------- */
function c3(x){const r=room('c3'),m=shell(x,r,{...LACK,wall:'#6E4A5E',motif:'damask'}),w=wins('c3')[0];pane(x,w,{cur:'#D98A94',wide:.16});
  bench(x,m,0,'#C08A4A',{id:3,cloth:0});
  rack(x,m,0,(X,Y,W)=>{hat(x,X+8,Y-1,12,8,'#D98A9E');hat(x,X+20,Y-1,10,6,'#8FB4B0')});
  /* on the wall: three more, on pegs, and a poster of a film nobody has finished */
  leaf(x,316,274,26);tableLamp(x,309,274,.84);
  hat(x,354,250,17,8,'#E9C98A');hat(x,355,241.6,14,7,'#C97A8E');hat(x,353,234.4,12,6,'#7FA8A4');wood(x,343,250,25,2.4,.8,'#A8683E')}
const hat=(x,cx,B,w,h,c)=>{shape(x,rd(cx-w/2,B-h,w,h,1),cx-w/2,B-h,w,h,{col:c,lw:.5,side:true,tex:g=>{for(let q=0;q<w;q+=3){g.fillStyle='rgba(255,250,235,.28)';g.fillRect(cx-w/2+q,B-h,1.4,h)}}});shape(x,rd(cx-w/2-.7,B-h-.6,w+1.4,2.6,.9),cx-w/2-1,B-h-1,w+2,3,{col:lt(c,.2),lw:.5});line(x,`M${cx} ${B-h-.4}q-3 -2.6 -3.4 -.4t3.4 .4q3 -2.6 3.4 -.4t-3.4 .4`,dk(c,.35),.6)};
/* ---------- 4: children ---------- */
function c4(x){const r=room('c4'),m=shell(x,r,{...OAK,wall:'#5E8FA0',motif:'star'}),w=wins('c4')[0];pane(x,w,{cur:'#E0B45E',wide:.2});
  rack(x,m,0,(X,Y,W)=>{suitcase(x,X+2,Y-11,17,10,'#C9705E',{tag:.14})});rack(x,m,1,(X,Y,W)=>{const c='#E9C89A';shape(x,`M${X+4} ${Y}V${Y-9}L${X+10} ${Y-14}L${X+16} ${Y-9}V${Y}z`,X+4,Y-14,12,14,{col:c,lw:.5});dot(x,X+10,Y-7,2,'#8FC4D9')});
  /* two tins and a string: the line between the beds works even when the train does not */
  const tin=(X,Y)=>K.metal(x,X-2.6,Y,5.2,6,{col:'#B9C4CE',r:.8,lw:.45});tin(38,436);tin(124,436);line(x,'M40.6 439Q81 455 121.4 439','#E9D9B8',.6);
  /* the train as Max sees it: all three strips, and a rocket at the end */
  at(x,113,428,.05,1,g=>{rr(g,-8,-6.4,16,12.4,.5,'#FFFBEE','#C9B39A',.4);for(let i=0;i<3;i++){rr(g,-6,-4.8+i*3.4,10,2.2,.4,['#D9705E','#5E9484','#5E7FA6'][i]);for(let j=0;j<3;j++){g.fillStyle='#FFE9A8';g.fillRect(-5+j*3,-4.3+i*3.4,1.4,1)}}path(g,'M4.6 3.4l1.6 -4 1.6 4z','#F2A03A');dot(g,0,-6,.7,'#D9545E')});
  /* night stand */
  contact(x,81,484,12,3,.45);wood(x,71,468,20,16,1.2,'#A9704A');inset(x,73,471.6,16,9.4,{col:'#A9704A'});dot(x,81,476,.9,BRASS);wood(x,69.6,465.8,22.8,3,1,'#C08A5A');K.lamp(x,75,450,12,16,{kind:'table',col:'#FFD98A',col2:'#D9705E'})}
/* ---------- 5: Dasha's, by the window. From above hangs a slipper with a feather ---------- */
function c5(x){const r=room('c5'),m=shell(x,r,LACK),w=wins('c5')[0];pane(x,w,{cur:'#C9707A'});leaf(x,200,456,40);
  bunk(x,m,0,{});bunk(x,m,1,{who:'#C9647E',lump:10});
  rack(x,m,0,(X,Y,W)=>{suitcase(x,X+4,Y-13,21,12,'#A66A4A',{tag:.1});at(x,X+22,Y-3,.1,1,g=>{star(g,-7,-5,2,'#F2C777','#8A5A2A',.4)})});rack(x,m,1,(X,Y)=>{suitcase(x,X+3,Y-11,13,10,'#D98A9E');suitcase(x,X+14,Y-9,12,8,'#E9B0B8')});
  at(x,150,436,0,1,g=>{for(let i=0;i<2;i++)shape(g,rd(-10,-5-i*4.6,20,5,2.2),-10,-5-i*4.6,20,5,{col:i?'#EFE3EE':'#8FA0B8',lw:.5})});
  bench(x,m,0,VELVET,{id:5});bench(x,m,1,VELVET,{id:5});tableLamp(x,213,456,.84)}
const slipper=()=>s1('slip',16,22,8,2,x=>{line(x,'M0 -2V3','#F2B0C0',1);shape(x,'M-4 3Q-5 9 -2.6 14Q0 17 2.6 14Q5 9 4 3Q0 1 -4 3z',-5,2,10,15,{col:'#F07F9E',lw:.7,line:INK});el(x,0,5,2.9,1.8,'#7E2E4A');for(let i=0;i<7;i++)at(x,0,14,i*.45-1.35,1,g=>path(g,'M0 0Q-1.6 3 0 6Q1.6 3 0 0z',i%2?'#FFF1F5':'#FFD3DE'))});

/* ---------- the conductor's end ---------- */
function vest(x){const r=room('vest'),X=r.x,Y=r.y,w=r.w,B=r.line,R=R0('vest'),H=B-Y;K.boards(x,X,Y,w,H,{flat:'v',n:15,col:'#C08A5C',rnd:R});x.fillStyle=al('#C08A5C',.5);x.fillRect(X,Y,w,H);x.fillStyle=lin(x,0,Y,0,Y+14,[0,'rgba(58,18,56,.4)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y,w,14);
  K.tiles(x,X,B-39,w,39,{flat:true,size:6.6,col:'#DCE4D6',col2:'#B9D0C4',rnd:R});brass(x,X,B-40.6,w,2);
  x.fillStyle=lin(x,X,0,X+12,0,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y,12,H);x.fillStyle=lin(x,X+w-12,0,X+w,0,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.3)']);x.fillRect(X+w-12,Y,12,H);
  K.tiles(x,X,B,w,Y+140-B,{col:'#D6C2A6',col2:'#B8967C',size:15,vp:130,rnd:R0('vf'),gloss:.3});aisle(x,X,Y+140,w,26,R);
  pane(x,wins('vest')[0],{cur:0,sash:0});
  /* the holders: two rows, all handles to the right. Each one has been counted */
  for(const y of[415,429]){wood(x,366-20,y,46,2.4,.6,'#9A5E40');x.fillStyle='rgba(58,18,56,.22)';x.fillRect(347,y+2.4,44,2)}
  /* regulations. Everything in the pictures is crossed out; the heart is crossed out twice, and drawn again */
  at(x,383,461,0,1,g=>{soft(g,rd(-9,-13,20,28,1),'#3a1238',2,.3);rr(g,-9.6,-14,19.2,28,.8,'#FBF3E0','#8E5640',1.2);x.fillStyle='#A33A4E';x.fillRect(-7.6,-12,15.2,2.6);const ic=[q=>line(q,'M-1 1.4V-1.6L1.6 -2v2.8','#4A1F3D',.6),q=>{el(q,0,.4,1.7,1.1,null,'#4A1F3D',.6);line(q,'M-1 -1.4v-.8M.6 -1.4v-.8','#4A1F3D',.5)},q=>path(q,'M-1.8 1.4h3.6l-.6 -3h-2.4z','#4A1F3D'),q=>path(q,heart(0,0,1.8),'#C9404E'),q=>line(q,'M-1.8 0h1.4l.6 -1.4.6 2.4.6 -1h.8','#4A1F3D',.5),q=>dot(q,0,0,1.1,'#4A1F3D')];ic.forEach((f,i)=>at(g,-4.2+(i%2)*8.4,-5.6+(i>>1)*6.8,0,1,q=>{el(q,0,0,2.9,2.9,'#FFFDF6','#C9404E',.6);f(q);if(i!==3)line(q,'M-2 -2L2 2','#C9404E',.6)}))});
  /* folding seat with a knitted cushion; under the timetable a corner of something pink */
  contact(x,381,496,12,3,.4);wood(x,371,484,20,3.4,1,DARK);line(x,'M374 487L388 497','#5E6478',1.4);K.knit(x,372,480,18,5,{col:'#C9576A',col2:'#F2C777',r:2.2,lw:.5});
  /* backsplash shelf that joins boiler, warmer and sink */
  wood(x,302,446,15,2.4,.6,'#9A5E40');}
function holders(x){for(let j=0;j<2;j++)for(let i=0;i<6;i++){const X=350.4+i*7,y=415+j*14;if(j&&i===4)continue;K.metal(x,X-2.4,y-6,4.8,6,{col:'#C9D0DC',r:.8,lw:.45});line(x,`M${X+2.4} ${y-5}q2.4 0 2.2 1.8t-2.2 1.6`,'#8E94AA',.8);path(x,`M${X-2.1} ${y-9}h4.2v3.2h-4.2z`,'rgba(235,248,255,.45)','rgba(255,255,255,.7)',.35);dot(x,X,y-3,.6,'#6E7488')}}
function ficus(x){contact(x,0,1,12,3.4,.5);K.plant(x,-13,-54,26,54,{kind:'ficus',pot:'#B9604A',rnd:R0('fic')})}

/* ---------- the restaurant car ---------- */
function diner(x){const r=room('diner'),X=r.x,Y=r.y,B=r.line,R=R0('din'),sx=216;
  K.boards(x,X,Y,r.w,B-Y,{flat:'v',n:38,col:'#BC7E50',rnd:R});x.fillStyle=al('#BC7E50',.55);x.fillRect(X,Y,r.w,B-Y);
  /* vault */
  x.fillStyle=lin(x,0,Y,0,Y+9,[0,'#D9C4A4'],[1,'#F3E3C6']);x.fillRect(X,Y,r.w,7);brass(x,X,Y+6.4,r.w,1.6);x.fillStyle=lin(x,0,Y+8,0,Y+17,[0,'rgba(58,18,56,.34)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y+8,r.w,9);
  /* panels under the windows */
  const py=B-24;x.fillStyle=lin(x,0,py,0,B,[0,'#9A5A3E'],[1,'#7E4634']);x.fillRect(X,py,sx-X,24);K.fibres(x,X,py,sx-X,24,R,'h',.12);for(let q=X+4;q<sx-14;q+=27)inset(x,q,py+5,23,14,{col:'#8E5038'});wood(x,X,py-2,sx-X,3.6,.6,'#C98A5A',{lw:.5});x.fillStyle=lin(x,0,B-4,0,B,[0,'#A8684A'],[1,'#6E3A34']);x.fillRect(X,B-4,r.w,4);
  /* floor: carpet for the guests, tiles for the stove */
  K.boards(x,X,B,r.w,r.y+r.h-B,{col:'#A66E48',vp:140,rnd:R0('dinf')});x.save();x.beginPath();x.moveTo(218,B);x.lineTo(396,B);x.lineTo(396,196);x.lineTo(212,196);x.closePath();x.clip();K.tiles(x,210,B,188,82,{col:'#DCC7A8',col2:'#BF9A7E',size:15,vp:140,rnd:R0('dint'),gloss:.3});x.restore();line(x,'M218 115L212 196','rgba(90,40,40,.4)',.8);
  carpetD(x);aisle(x,X,170,366,26,R0('dina'));
  for(const w of wins('diner'))if(w.x<200)pane(x,w,{cur:'#A33A4E',wide:.17});else pane(x,w,{cur:0,sash:0,bars:'cross'});
  /* half curtains of lace on the guests' windows */
  /* pictures of dishes that are off today */
  galley(x);
  contact(x,383,116,14,2.4,.4);shape(x,rd(371,48,25,67,2),371,48,25,67,{col:'#8E5640',lw:.6});shape(x,rd(373.4,51,20.6,64,1.4),373,51,21,64,{col:'#3E7363',lw:.6,side:true});inset(x,376.4,88,14.6,21,{col:'#3E7363'});rr(x,376.6,56,14.2,25,5,lin(x,0,56,0,81,[0,'#33305E'],[1,'#7E5A72']),BRASS,1.1);line(x,'M379 78L386 58','rgba(255,240,220,.25)',2);brass(x,374.4,84,2,7,{dir:'h'});
  x.fillStyle=lin(x,X,0,X+14,0,[0,'rgba(58,18,56,.3)'],[1,'rgba(58,18,56,0)']);x.fillRect(X,Y,14,r.h);x.fillStyle=lin(x,X+r.w-14,0,X+r.w,0,[0,'rgba(58,18,56,0)'],[1,'rgba(58,18,56,.3)']);x.fillRect(X+r.w-14,Y,14,r.h);
  hatch(x,370,172,196)}
function carpetD(x){const c='#3F6E66',d='M20 125H200L206.6 164H11z';contact(x,110,148,108,26,.2);const p=path(x,d,lin(x,0,125,0,164,[0,dk(c,.2)],[.5,c],[1,lt(c,.1)]));inside(x,p,()=>{path(x,'M25 129H196L201.4 160H17.6z',null,'rgba(236,200,142,.8)',1.2);path(x,'M29 132H193L197.6 157.4H22z',null,'rgba(236,200,142,.45)',.5);x.fillStyle='rgba(226,214,160,.2)';x.beginPath();for(let j=0;j<3;j++)for(let i=0;i<11;i++){const X=30+i*17+(j%2)*8,Y=137.4+j*8;x.moveTo(X,Y-3);x.lineTo(X+5,Y);x.lineTo(X,Y+3);x.lineTo(X-5,Y);x.closePath()}x.fill();const R=R0('cp');for(const l of[0,1]){x.strokeStyle=l?'rgba(210,240,210,.17)':'rgba(30,20,40,.17)';x.lineWidth=.42;x.beginPath();for(let i=0;i<1500;i++){const a=12+R()*196,b=126+R()*39;x.moveTo(a,b);x.lineTo(a+.3,b-.95)}x.stroke()}grain(x,12,126,196,46,.6)});path(x,p,null,dk(c,.4),.6)}
function galley(x){/* one zinc counter from the sink to the stove, a copper hood, a rail with pans */
  contact(x,262,124.6,54,4,.4);const c='#6E9A88';shape(x,rd(222.4,96,40,27,1),222.4,96,40,27,{col:c,lw:.6});K.tiles(x,218,74,152,22,{flat:true,size:6.4,col:'#EBDDC4',col2:'#D9BE9E',rnd:R0('dt')});brass(x,218,72.6,152,1.6);
  K.metal(x,272,30,11,12,{copper:true,r:0,lw:.5});K.metal(x,261,41,34,13,{copper:true,d:'M272 41h12l11 9v4H261v-4z',lw:.6});
  /* the menu: a pie, a pie, a pie; soup is crossed out */
  at(x,349,87,.03,1,g=>{soft(g,rd(-9,-13,19,27,1),'#3a1238',2,.3);rr(g,-9.6,-14,19.2,27,.8,'#3F5A54','#A8683E',1.6);for(let i=0;i<3;i++){path(g,`M-6 ${-6+i*6}q3 -4.4 6 0z`,'#F2D09A');line(g,`M2 ${-7+i*6}h4.6`,'rgba(255,253,240,.7)',.6)}path(g,'M-6 9.4h5q-.4 2.4 -2.5 2.4t-2.5 -2.4z','#D9E3DC');line(g,'M-7 12.4L7 8.6','#F2A08A',.8)});
  /* partition between guests and pots: a rail with a curtain */
  wood(x,212.6,38,4,77,.4,'#8E5640',{side:true})}
/* the chess player has not moved since boarding. His men have: one a day, and on the last evening the black king lies down */
const MOVES=[[1,1,0],[5,5,2],[2,3,2],[0,3,0],[4,4,1]],dayNo=S=>clamp((+String(S.spec&&S.spec.id||'').replace(/\D/g,'')||25)-24,1,5);
const CH={k:1,dir:1,anim:'sit',clock:1.2,ph:0,p:0,face:'think',look:[.8,.5],hold:null,tool:null,shadow:true};
const chair=(x,s)=>{contact(x,0,.6,11,2.6,.45);for(const q of[-6.4,5])wood(x,q,-12,1.8,12,.6,DARK,{side:true});wood(x,-8,-14.6,16,4,1.4,DARK);shape(x,rd(-7,-17,14,4,1.8),-7,-17,14,4,{col:VELVET,lw:.6});wood(x,s<0?-8.4:6.4,-38,2.2,25,.8,DARK,{side:true});shape(x,rd(s<0?-8:-6.6,-37,14.6,17,3),-8,-37,15,17,{col:VELVET,lw:.7})};
function chessTable(x,day=0){contact(x,0,1,24,5,.5);line(x,'M0 0V-20',DARK,3);wood(x,-8,-2.4,16,3,1,DARK);const c='#F6EEE0',d='M-19 -26H19L22 -11Q17 -7.6 11.4 -10.6T0 -10T-11.4 -10.6T-22 -11z',p=shape(x,d,-22,-26,44,18,{col:c,lw:.9,line:'#8E6E86',dark:.14});inside(x,p,()=>folds(x,[[-12,-24,-15,-8,3],[0,-24,1,-8,3],[12,-24,15,-8,3]],'#C9B4CC',.45));shape(x,'M-18 -31H18L20 -25H-20z',-20,-31,40,6,{col:'#FFFBF2',lw:.8,line:'#8E6E86',under:.1});
  /* the board: white to move, for eleven hours */
  const q=(u,v)=>[-9.6+u*19.2-(1-v)*0+(u-.5)*(v*2),-30.4+v*4.6];path(x,`M${q(0,0)}L${q(1,0)}L${q(1,1)}L${q(0,1)}z`,'#F0D9AE','#7E4A38',.6);for(let i=0;i<6;i++)for(let j=0;j<3;j++)if((i+j)%2)path(x,`M${q(i/6,j/3)}L${q((i+1)/6,j/3)}L${q((i+1)/6,(j+1)/3)}L${q(i/6,(j+1)/3)}z`,'#8E5640');
  const men=[[0,0,1,4],[1,1,1,3],[2,2,1,3],[3,0,0,3],[4,1,0,5],[5,1,0,3.4]];                          // file, rank, white?, height
  MOVES.slice(0,day).forEach(([i,f,r])=>{men[i][0]=f;men[i][1]=r});men.sort((a,b)=>a[1]-b[1]);
  for(const[f,r,w,h]of men){const[a,b]=q((f+.5)/6,(r+.62)/3),k=day>4&&!w&&h===5;at(x,a,b,k?1.45:0,1,g=>{path(g,`M-1.1 0L-.5 ${-h}h1L1.1 0z`,w?'#FFFBEE':'#4A2A3E','#5E3A48',.35);dot(g,0,-h-.5,.85,w?'#FFFBEE':'#4A2A3E')})}
  K.lamp(x,11,-49,13,19,{kind:'table',col:'#F07F5A',col2:BRASS})}
const web=x=>{for(const[a,b]of[[0,0],[5,-1],[10,-4],[13,-9]])line(x,`M0 0L${a+3} ${b+9}`,'rgba(250,248,255,.6)',.35);line(x,'M1 3Q5 3 8 1M2 6Q8 6 12 1','rgba(250,248,255,.6)',.35)};
const props=[
  {id:'chess0',x:20,y:141,w:30,h:46,ax:15,ay:42,paint:x=>chair(x,-1)},
  {id:'chess1',x:20,y:141.4,w:70,h:100,ax:30,ay:90,paint:x=>SN.cast.draw(x,'guest6',0,0,CH),when:S=>!S.npc.some(p=>p.who==='guest6')},
  {id:'chess2',x:70,y:141,w:30,h:46,ax:15,ay:42,paint:x=>chair(x,1)},
  ...[1,2,3,4,5].map(d=>({id:'chess3'+d,x:45,y:147,w:56,h:62,ax:28,ay:56,paint:x=>{chessTable(x,d);at(x,-13,-34,0,.8,web)},when:S=>dayNo(S)===d})),
  /* the cello: a ticket on its case, the best place by the window, and a blanket */
  {id:'cello',x:290,y:334,w:40,h:86,ax:18,ay:80,paint:cello},
  {id:'stool',x:81,y:500,w:26,h:24,ax:13,ay:20,paint:x=>{contact(x,0,.4,11,2.6,.45);for(const q of[-7,5.4])wood(x,q,-11,1.8,11,.6,DARK,{side:true});wood(x,-8.6,-13,17.2,3,1,'#A9704A');K.knit(x,-8,-16,16,4.4,{col:'#5E86B4',col2:'#F2C777',r:2,lw:.5})}},
  {id:'ficus',x:388,y:535,w:44,h:64,ax:22,ay:59,paint:x=>at(x,0,0,0,.74,ficus)}];
function cello(x){contact(x,0,-3,13,3,.45);const d='M-3.4 -74Q-3.6 -78 0 -78T3.4 -74L4 -56Q12 -54 11.4 -45Q11 -39 8 -36Q14 -30 14 -18Q13 -3 0 -3T-14 -18Q-14 -30 -8 -36Q-11 -39 -11.4 -45Q-12 -54 -4 -56z';shape(x,d,-14,-78,28,75,{col:'#6E3E4A',lw:1,light:.4,line:'#3E1E34'});path(x,d,null,'rgba(255,220,190,.18)',.6);for(const y of[-48,-24])for(const s of[-1,1])brass(x,s*11.6-2,y,4,3,{r:.8});K.metal(x,-1,-40,5,2,{col:BRASS,r:.8,lw:.4});
  /* tucked in */
  const b='M-15 -20Q0 -26 15 -20L17 -4Q0 1 -17 -4z',p=shape(x,b,-17,-25,34,26,{col:'#5E8A8E',lw:.9,line:'#3E4A5E'});inside(x,p,()=>{for(const y of[-14,-9])line(x,`M-18 ${y}Q0 ${y+4} 18 ${y}`,'rgba(255,246,225,.65)',1.6);folds(x,[[-7,-22,-9,-2,3],[7,-22,8,-2,3]],'#5E8A8E',.6)});path(x,'M-15.4 -21Q0 -27.4 15.4 -21L15 -16.6Q0 -22 -15 -16.6z','#FFFBF2','#8E7E98',.6);
  at(x,6,-62,.18,1,g=>{line(g,'M-6 0L-2 -1','#C9B08A',.6);rr(g,-3,-3,11,6.4,.6,'#FFF3D0','#8E5A3A',.5);line(g,'M-1 -.8h7M-1 1h5','#8E5A3A',.6);dot(g,6,1.2,.8,'#C9404E')})}

/* ================= front ================= */
function front(x){for(const y of[196,378,560]){x.fillStyle=lin(x,0,y-2.4,0,y+.6,[0,'#F0CE8A'],[.5,BRASS],[1,'#7E5424']);const a=y===378?4:y===560?30:4,b=y===196?396:y===378?370:396;x.fillRect(a,y-2.2,b-a,2.6)}}

/* ================= small living things ================= */
const zed=()=>s1('zed',10,10,5,5,x=>{line(x,'M-2.4 -2.6H2.4L-2.4 2.6H2.6','rgba(74,31,61,.55)',2.4);line(x,'M-2.4 -2.6H2.4L-2.4 2.6H2.6','#FFF6E6',1.2)});
const puffS=()=>s1('puff',30,30,15,15,x=>{x.fillStyle=rad(x,0,0,14,[0,'rgba(206,206,236,.55)'],[.5,'rgba(190,190,226,.26)'],[1,'rgba(180,180,220,0)']);x.fillRect(-15,-15,30,30)},1.4);
const vapS=()=>s1('vap',12,16,6,8,x=>{x.save();x.scale(.7,1);x.fillStyle=rad(x,0,0,7,[0,'rgba(255,255,255,.6)'],[.5,'rgba(255,255,255,.26)'],[1,'rgba(255,255,255,0)']);x.fillRect(-7,-7,14,14);x.restore()});
const steam=(x,X,Y,c,n,h,a)=>{for(let i=0;i<n;i++){const u=(c*.36+i/n)%1;SN.put(x,vapS(),X+sin(c*1.2+u*5+i)*1.6,Y-u*h,pose(.4+u*.6,.5+u*.7,0,a*min(1,u*5)*(1-u)))}};
const panS=i=>s1('pan'+i,14,24,7,1,g=>{const r=[4.2,3.4,2.8][i];line(g,`M0 0v${r*1.5}`,'#8E5A3C',1);const cy=r*2.4;el(g,0,cy,r,r,rad(g,-r*.35,cy-r*.4,r*1.7,[0,'#F6C9A0'],[.4,'#CE8458'],[1,'#8E4A2C']),'#7A3E28',.6);el(g,0,cy,r*.7,r*.7,null,'rgba(110,50,30,.4)',.5)});
const wheelS=()=>s1('wheel',26,26,13,13,x=>{el(x,0,0,11,11,rad(x,-3,-4,16,[0,'#8E94AA'],[.6,'#5A6076'],[1,'#2E3044']),'#1E1A34',.9);el(x,0,0,8.4,8.4,'#3E4258','#A9AFC2',.9);for(let i=0;i<5;i++)at(x,0,0,i*TAU/5,1,g=>K.metal(g,-1.1,-8,2.2,8,{col:'#8E94AA',r:.4,lw:.3}));el(x,0,0,2.6,2.6,BRASS,'#7E5424',.5)});
const pendS=()=>s1('pend',26,26,13,1,g=>K.lamp(g,-10,0,20,18,{kind:'pendant',col:'#5E9484',col2:BRASS}));
const sconS=()=>s1('scon',18,26,9,13,g=>K.lamp(g,-7,-11,14,20,{kind:'sconce',col:'#F0906A',col2:BRASS}));
const bobS=()=>s1('bob',8,26,4,1,g=>{line(g,'M0 0V16','rgba(240,232,214,.7)',.4);el(g,0,18,2.2,2.8,'#FFFDF6','#7E3A48',.5);path(g,'M-2.2 18a2.2 2.8 0 0 1 4.4 0z','#E0525E')});
const GL=[['c1',56,274,0],['c1',66,275,.3],['c2',192,274,.1]];
function live(x,S,clock){const low=SN.render.low,sw=swing(S,clock);sweep(x,S);
  /* 1 smoke of the restaurant's stove, over the roof */
  const v=speed(S);for(let i=0;i<(low?3:6);i++){const u=(clock*.3+i/6)%1;SN.put(x,puffS(),277-u*u*150*v+sin(clock+i)*2,12-u*(20+30*(1-v)),pose(.4+u*1.3,null,0,.75*(1-u)*min(1,u*6)))}
  SN.put(x,s1('pipe',14,18,7,16,g=>{K.metal(g,-3.4,-12,6.8,14,{col:'#8E94AA',r:.6,lw:.6});K.metal(g,-5,-14.4,10,3,{col:'#A9AFC2',dir:'v',r:1,lw:.5})}),277,24);
  /* 2 lamps on the wall, the lamp over the stove, the lamp of the conductor */
  for(const X of[80,152])SN.put(x,sconS(),X,69);SN.put(x,pendS(),262,37,pose(.78,.78,sw*1.2));SN.put(x,pendS(),340.5,394,pose(.74,.74,sw*1.2));
  /* 3 pans */
  SN.put(x,s1('rail',36,4,18,2,g=>brass(g,-17,-.8,34,1.6)),318,43);for(let i=0;i<3;i++)SN.put(x,panS(i),308+i*9.4,43,pose(1,1,swing(S,clock+i*.2,1.6,2.1)));
  /* 4 tea on the tables: at every joint of the rails the spoons say something */
  for(const[,X,Y,d]of GL){const b=beat(S,d*.1);SN.put(x,teaS(),X+b*.4*sin(clock*60),Y-b*.9,pose(.82,.82,b*.05*sin(clock*47+X)));if(!low)steam(x,X,Y-11,clock+d*7,2,11,.55)}
  /* 5 what hangs: spoons over the cot, a float, a slipper */
  SN.put(x,spoons(),242,213,pose(1,1,sw*1.6));SN.put(x,bobS(),48,238,pose(1,1,sw*2.6));SN.put(x,slipper(),247,446,pose(.95,.95,swing(S,clock,2.4,1.5)));
  /* 6 the sleepers above */
  if(!low)for(const[X,Y,d]of[[34,240,0],[104,240,1.7],[166,240,.9],[234,424,2.4]]){const u=((clock+d)*.24)%1;if(u<.8)SN.put(x,zed(),X+u*9+sin(clock+d)*1.4,Y-u*15,pose(.42+u*.5,null,.2*sin(clock*.8+d),min(1,u*6)*(1-u/.8)*.85))}
  /* 7 wheels */
  const w=wheelS();for(const X of[46,82,274,310])SN.put(x,w,X,573,pose(1,1,pos*9%TAU));
  /* 8 the platform */
  const h=platform(S);if(h!=null){SN.put(x,brickS(),200+h,622);SN.put(x,platS(),200+h,564)}
  holdersLive(x,S,clock)}
const holdS=()=>s1('holders',54,32,2,14,x=>{x.translate(-346,-415);holders(x)});
const holdersLive=(x,S,clock)=>{const b=beat(S);SN.put(x,holdS(),346+b*.5*sin(clock*55),415-b*.4)};
/* boards, a yellow line, two lamps, a bench of snowless October, a name to remember by its pies */
const platS=()=>s1('plat/'+(ru()?'r':'e'),484,126,242,66,x=>{const R=R0('pl');shape(x,rd(-241,0,482,70,2),-241,0,482,70,{col:'#8E8494',lw:.8,light:.3,dark:.35});
  x.fillStyle=lin(x,0,2,0,58,[0,'#A99EA6'],[1,'#C9BDB6']);x.fillRect(-241,2,482,56);for(let j=0;j<4;j++){const y=[9,20,33,48][j];line(x,`M-241 ${y}H241`,'rgba(74,40,80,.28)',.7);line(x,`M-241 ${y+.8}H241`,'rgba(255,248,232,.35)',.5);const n=[34,30,26,23][j];for(let i=0;i<n;i++){const a=-241+(i+(j%2)*.5)*482/n;line(x,`M${a} ${y}l${(a)*.02} ${[11,13,15,10][j]}`,'rgba(74,40,80,.2)',.6)}}
  x.fillStyle='#E9C46A';x.fillRect(-241,3.4,482,2.6);x.fillStyle='rgba(120,80,40,.35)';x.fillRect(-241,6,482,.5);x.fillStyle='rgba(255,252,240,.6)';x.fillRect(-241,1,482,1);
  for(const X of[-66,66])at(x,X,26,0,1,g=>{g.scale(1,.36);g.fillStyle=rad(g,0,0,76,[0,'rgba(255,214,140,.85)'],[.45,'rgba(255,196,120,.4)'],[1,'rgba(255,190,110,0)']);g.fillRect(-76,-60,152,150)});
  for(let i=0;i<34;i++){const X=-236+R()*472,Y=10+R()*46;at(x,X,Y,R()*3,1,g=>path(g,'M-2 0Q0 -1.8 2.4 0Q0 1.4 -2 0z',['#D9A24E','#C4683F','#B9905A'][i%3],'rgba(90,40,40,.35)',.3))}grain(x,-241,0,482,60,.6);
  for(const X of[-66,66])lampPost(x,X);
  /* name board: hangs under the lower carriage's floor, low enough to read */
  at(x,-158,30,0,1,g=>{contact(g,0,1,32,3.6,.45);for(const s of[-1,1])wood(g,s*24-1.4,-20,2.8,21,.6,'#5E6478',{side:true});rr(g,-31,-25,62,13,1.6,'#FBF3E0','#3F5A7A',1.6);text(g,ru()?'ПИРОЖКОВО':'PIEBURY',0,-18.2,8.6,'#33425E',{sp:.6,max:54})})});
const brickS=()=>s1('plat/b',484,126,242,0,x=>{x.save();x.beginPath();x.rect(-241,0,482,126);x.clip();x.translate(0,-58);K.brick(x,-241,58,482,126,{col:'#8E5E5E',col2:'#A99A9A',size:[17,7],rnd:R0('br')});x.fillStyle=lin(x,0,58,0,150,[0,'rgba(40,20,60,.35)'],[1,'rgba(30,16,56,.72)']);x.fillRect(-241,58,482,126);x.restore()},1.3);
const lampPost=(x,X)=>{contact(x,X,14,7,2.4,.5);K.metal(x,X-1.2,-52,2.4,65,{col:'#4E566E',r:.6,lw:.5});K.metal(x,X-3,8,6,6,{col:'#4E566E',r:1,lw:.5});path(x,`M${X-4.6} -53L${X-3} -62H${X+3}L${X+4.6} -53z`,rad(x,X,-56,8,[0,'#FFFBE0'],[1,'#FFC45E']),'#3E4258',.8);path(x,`M${X-4.4} -62L${X} -66H${X}L${X+4.4} -62z`,'#4E566E','#2A2440',.6);K.metal(x,X-5,-53.6,10,2,{col:'#4E566E',dir:'v',r:.6,lw:.4})};

/* ================= light of its own ================= */
/* a window made of light, leaning, with the shadow of its bars; it lies on walls and floors only, never on people */
const patch=()=>s1('patch',84,100,42,0,x=>{const X=(u,v)=>(u-.5)*(40+v*20)-v*18+9,Y=v=>4+v*88;for(const e of[1.6,.6,-.4])for(const[a,b]of[[0,.47],[.53,1]])for(const[c,d]of[[0,.36],[.41,1]]){const k=e/50,l=e/90;path(x,`M${X(a-k,c-l)} ${Y(c-l)}L${X(b+k,c-l)} ${Y(c-l)}L${X(b+k,d+l)} ${Y(d+l)}L${X(a-k,d+l)} ${Y(d+l)}z`,lin(x,0,4,0,92,[0,'rgba(255,226,170,.24)'],[.35,'rgba(255,226,170,.4)'],[1,'rgba(255,214,150,.22)']))}},1);
const SWEEP=['c1','c2','c3','c4','c5','vest','diner'].map((id,i)=>({r:room(id),T:[6.1,7.3,8.4,6.7,7.9,8.8,5.6][i],d:i*2.17}));
function sweep(x,S){const v=speed(S),h=platform(S),L=SN.light.at(S.tod),k=(SN.calm?.4:1)*(.4+.6*L.lamp)*(1-(S.dark||0)*.4);if(v>.02&&!(S.still&&h===0))for(const s of SWEEP){const r=s.r;let u,a;
    /* the lamps of a station go past the lowest carriage in their own time; elsewhere it is somebody else's lamp */
    if(h!=null&&r.y>390){const l=h+(abs(134+h-r.x-r.w/2)<abs(266+h-r.x-r.w/2)?134:266);u=.5-(l-r.x-r.w/2)/(r.w+90);if(u<=0||u>=1)continue;a=sin(u*3.1416)*min(1,v*4)}
    else{if(v<.3)continue;u=((pos+s.d)%s.T)/1.5;if(u>=1)continue;a=sin(u*3.1416)*v}
    const X=lerp(r.x-30,r.x+r.w+30,u);x.save();x.beginPath();x.rect(r.x,r.y+4,r.w,r.h-6);x.clip();SN.put(x,patch(),X,r.y+30,pose(1.1,1.2,0,a*k));x.restore()}}
function glow(x,S,L,clock){const dark=1-(S.dark||0);
  /* the lamps on the tables; they burn by day too, only less: it is a train of principles */
  const n=max(L.lamp,.22)*dark*(S.phase==='over'?0:1);for(const[id,X,Y,c]of[['diner',62.6,106,1],['c5',213,448,1],['c3',309,266,1],['c1',82,266,1],['c2',214,266,1]]){const r=S.rooms[id];if(r&&r.lamp===0)continue;x.globalAlpha=n*.42;SN.put(x,K.glow(26,'#FF9A55'),X,Y);x.globalAlpha=n*.7;SN.put(x,K.glow(8,'#FFF0C8'),X,Y)}
  /* tail lamp, and the beam ahead */
  if(SN.view.ox>3*SN.view.k){x.globalAlpha=.4+.6*L.lamp;SN.put(x,K.glow(18,'#FF4A3E'),-7,118.6);SN.put(x,K.glow(26,'#FFE3A0'),424,545)}
  const h=platform(S);if(h!=null){const a=max(.2,L.lamp);for(const X of[134,266]){x.globalAlpha=a*.75;SN.put(x,K.glow(44,'#FFB25E'),X+h,507);x.globalAlpha=a;SN.put(x,K.glow(11,'#FFF3CF'),X+h,507);x.globalAlpha=a*.3;SN.put(x,K.glow(70,'#FF9A3E'),X+h,590,pose(1.3,.42))}x.globalAlpha=a*.6;SN.put(x,K.glow(34,'#FFB25E'),316+h,574)}
  x.globalAlpha=1}

/* ================= stations of its own ================= */
/* a berth made up for a child: leather, starched linen, the railway's grey blanket with its two stripes */
const BER={bedM:['#5E86B4','#F2C777','dino'],bedR:['#C97A94','#FFF1DC','bear']},L2='#5E3A48';
const berth=(id,k)=>s1('berth/'+id+k,56,64,28,56,g=>{const[c,s,t]=BER[id];
  if(k!=='q'){contact(g,0,1,21,4.4,.5);const d='M-17 -6V-40Q-17 -47 -10 -47H10Q17 -47 17 -40V-6z';shape(g,d,-17,-47,34,41,{col:VELVET,lw:1.05,line:L2});inside(g,d,()=>{for(let i=0;i<3;i++)for(let j=0;j<2;j++)dot(g,-10+i*10,-41+j*7,1,dk(VELVET,.45))});brass(g,-17.6,-48,35.2,2.4);
    rr(g,-16.4,-27,32.8,19,2,lin(g,0,-27,0,-8,[0,'#FFFDF8'],[1,'#DDD0E6']),'#8E7E98',.8);
    if(k==='b')shape(g,'M-13 -34Q0 -37.6 13 -34Q15.4 -28 13 -23.4H-13Q-15.4 -28 -13 -34z',-14,-37,28,14,{col:'#FFFBF2',lw:.95,line:L2,dark:.12})}
  if(k==='d'){for(const q of[-8,2,9])soft(g,`M${q} -25q3 7 -1 15`,'#8d7bb8',1.6,.4);at(g,-8,-33,-.42,1,q=>shape(q,rd(-9,-4.8,18,9.6,4),-9,-5,18,10,{col:'#FFFBF2',lw:1.05,line:INK}));
    const d='M-9 -20Q-6 -30 3 -26Q12 -32 18 -23Q24 -16 20 -6Q22 3 12 2Q2 6 -4 0Q-14 1 -12 -9Q-14 -16 -9 -20z',p=shape(g,d,-14,-31,37,36,{col:c,lw:1.3,line:INK});inside(g,p,()=>{at(g,3,-10,.5,1,q=>{for(const y of[-6,-1]){q.fillStyle=s;q.fillRect(-30,y,60,2.4)}});folds(g,[[-2,-24,-6,0,3],[9,-26,8,0,3.2],[17,-20,17,-2,3]],c,.75)});SN.items.brush.use(g,t,-15,2,.55,-.2)}
  if(k==='q'){const d='M-17 -23Q0 -25.6 17 -23L18 -5Q0 -2.4 -18 -5z',p=shape(g,d,-18,-26,36,23,{col:c,lw:1.05,line:L2,dark:.26});inside(g,p,()=>{for(const y of[-12,-8.4])line(g,`M-19 ${y}Q0 ${y+2.6} 19 ${y}`,s,1.7);folds(g,[[-9,-22,-11,-3,2.6],[0,-22,1,-3,2.6],[9,-22,11,-3,2.6]],c,.5)});shape(g,'M-17.4 -24Q0 -27 17.4 -24L17.4 -18.6Q0 -21.4 -17.4 -18.6z',-18,-27,36,8,{col:'#FFFDF6',lw:.9,line:L2,dark:.1});wood(g,-18,-7.4,36,8,2,DARK,{line:L2,lw:.95});brass(g,-6,-4.6,12,2)}});
const HEAD={k:.8,dir:1,anim:'inbed',ph:0,p:0,face:'sleep',look:null,hold:null,tool:null,shadow:false,clock:0};
const hits={};if(typeof document!=='undefined')for(const e of['pick','drop','chore'])SN.on(e,({S,thing})=>{if(S&&S.P===P&&thing&&thing.type==='station')hits[thing.id]=-1});
const jolt=(id,c)=>{let h=hits[id];if(h==null)return 0;if(h<0||h>c+.01)h=hits[id]=c;const a=c-h;return a<.5?sin(a*24)*Math.exp(-a*8)*.07:0};
const cartS=()=>s1('cart',68,66,34,58,x=>{const c='#C9574E',w='#F6EBD6';contact(x,0,1,27,4.4,.5);for(const s of[-1,1])wood(x,s*20-1.2,-44,2.4,26,.8,'#8E5640',{side:true,line:L2});
  const b=shape(x,rd(-23,-24,46,19,2.4),-23,-24,46,19,{col:'#4F8A96',lw:1.05,line:'#2E4458'});inside(x,b,()=>{path(x,heart(0,-14,5),'#F6EBD6');path(x,heart(0,-14,3.4),'#D9545E');for(const s of[-1,1]){path(x,`M${s*13-5} -12q5 -7 10 0z`,'#F2D09A','#8E5A3A',.5)}});wood(x,-25,-26.6,50,4,1.2,'#D9A066',{line:L2,lw:1});
  /* pies under a cloth, one tasted */
  for(const[X,Y]of[[-16,-27],[-8,-27],[-12,-31.4],[1,-27]])shape(x,`M${X-5} ${Y+.6}Q${X-4} ${Y-5} ${X} ${Y-5}T${X+5} ${Y+.6}z`,X-5,Y-5,10,6,{col:'#E9A85A',lw:.8,line:'#7E4424',round:true});K.metal(x,9,-38,10,11.6,{copper:true,r:3,lw:.8});tube(x);
  for(const s of[-1,1]){el(x,s*14,-3.4,4.6,4.6,'#5E4A56',INK,1.1);el(x,s*14,-3.4,2.6,2.6,'#E9C27A','#7E5424',.5)}line(x,'M24 -20L31 -29',INK,3);line(x,'M24 -20L31 -29','#B98250',1.7);
  const n=8,W=54;for(let i=0;i<n;i++){const a=-W/2+i*W/n,k=i%2?w:c,q=.86;path(x,`M${a*q} -54H${(a+W/n)*q}L${a+W/n} -43q0 3.4 ${-W/n/2} 3.4t${-W/n/2} -3.4z`,lin(x,0,-54,0,-40,[0,lt(k,.25)],[.7,k],[1,dk(k,.18)]),L2,.7)}line(x,`M${-W/2*.86} -54H${W/2*.86}`,'#8E3A3E',1.6)});
const tube=x=>{line(x,'M19 -31h3v3','#8E4A2C',1.6);dot(x,14,-39.6,1.4,'#E9425E')};
const stepS=o=>s1('step'+o,48,56,24,40,x=>{for(const s of[-1,1]){const X=s*15;contact(x,X,1,4,1.6,.4);line(x,`M${X} 1V-20Q${X} -26 ${X-s*4} -27`,'#5E3A1E',3.4);line(x,`M${X} 1V-20Q${X} -26 ${X-s*4} -27`,BRASS,2);line(x,`M${X-.5} 1V-20Q${X-.5} -25.4 ${X-s*4} -26.4`,'#FFF0BE',.6)}
  x.fillStyle='#4B5166';rr(x,-13.4,-3,26.8,5.4,1,lin(x,0,-3,0,2.4,[0,'#B9BFD0'],[1,'#6E7488']),INK,1);for(let i=0;i<7;i++)line(x,`M${-10+i*3.3} -1.8l1.6 2.6`,'rgba(40,30,60,.45)',.6);
  if(o)for(const[y,w]of[[6,25],[12,28]]){for(const s of[-1,1])line(x,`M${s*(w/2-1)} ${y-5}V${y+1}`,'#3E4258',1.4);rr(x,-w/2,y-1.6,w,4,1,lin(x,0,y-1.6,0,y+2.4,[0,'#C9CEDC'],[1,'#6E7488']),INK,.95)}
  else{line(x,'M-14.4 -13H14.4','#5E3A1E',2.2);line(x,'M-14.4 -13H14.4','#C9576A',1.3);rr(x,-5.6,-16,11.2,7.4,1,'#FBF3E0','#C9404E',1);line(x,'M-3 -12.4h6','#C9404E',1.5)}});
const flaskS=()=>s1('flask',14,26,7,23,x=>{contact(x,0,.4,5.4,1.6,.45);shape(x,'M-3.8 -14.6Q-3.8 -17.6 -2 -18.4H2Q3.8 -17.6 3.8 -14.6V-1.2Q0 .6 -3.8 -1.2z',-4,-19,8,19,{col:'#3F7A8E',side:true,lw:1,line:INK,light:.5});for(const y of[-13,-3.4])K.metal(x,-4,y,8,1.5,{col:BRASS,dir:'v',r:.4,lw:.3});path(x,heart(0,-8,1.9),'#FFF1DC');K.metal(x,-2.2,-20.6,4.4,2.8,{col:'#C9D0DC',r:.8,lw:.6})});
const lidS=f=>s1('lid'+(f?1:0),12,10,6,8,x=>{contact(x,0,.2,4.4,1.3,.4);line(x,'M3 -4.6q3 .2 2.6 2t-2.8 1.2',INK,1.7);line(x,'M3 -4.6q3 .2 2.6 2t-2.8 1.2','#C9D0DC',.8);shape(x,'M-3.4 -5.6H3.4L2.8 -.4Q0 .5 -2.8 -.4z',-3.4,-5.6,7,6,{col:'#C9D0DC',side:true,lw:.95,line:INK});el(x,0,-5.6,3.4,1.1,f?'#6E3E2A':'#8E94AA',INK,.6)});
const station={
  bed(x,S,st,c){if(!BER[st.id])return false;const j=jolt(st.id,c),X=st.x,Y=st.y;if(st.dirty){SN.put(x,berth(st.id,'d'),X,Y,pose(1+j,1-j));return}SN.put(x,berth(st.id,'b'),X,Y,pose(1+j,1-j));
    const p=st.who&&SN.stations.sleepers&&S.npc?S.npc.find(p=>(p.id===st.who||p.who===st.who)&&(p.bed===st.id||p.asleep)):null;if(p){HEAD.clock=c;HEAD.face=p.asleep?'sleep':p.face||'tired';SN.cast.draw(x,p.who,X,Y-23,HEAD)}SN.put(x,berth(st.id,'q'),X,Y,pose(1+j,(1-j)*(p?1+.012*sin(c*1.5):1)))},
  /* a thermos and its lid: full it steams, empty it waits for the next boiling */
  coffee(x,S,st,c){const j=jolt(st.id,c),b=beat(S,.02),X=st.x,Y=st.y,full=st.state==='done';SN.put(x,flaskS(),X-4.4,Y-b*.5,pose(1+j,1-j,st.state==='run'?.02*sin(c*18):0,1));SN.put(x,lidS(full),X+4.6,Y+.6-b*.8);if(full)steam(x,X+4.6,Y-6,c,3,13,.8)},
  door(x,S,st){const m=S.m&&S.m.stops;SN.put(x,stepS(m&&m.on&&m.slide>.8?1:0),st.x,st.y)},
  kiosk(x,S,st,c){const h=platform(S);if(h==null)return;SN.put(x,cartS(),st.x+h,st.y+1,pose(.88,.88));steam(x,st.x+h-8,st.y-30,c,3,16,.8);steam(x,st.x+h+12,st.y-35,c+3,2,12,.5)},
  platbin(x,S,st,c){const h=platform(S);if(h==null)return;x.save();x.translate(h,0);SN.stations.painted.platbin(x,S,st,c);x.restore()}};

const each=(f)=>x=>f(x);
const joints=x=>{post(x,132,212,357);post(x,264,212,357);post(x,132,394,539);post(x,264,394,539);bendLip(x)};
const bendLip=x=>{wood(x,368,212,3,145,.4,'#8E5640',{side:true,lw:.5});wood(x,29,394,3,145,.4,'#8E5640',{side:true,lw:.5})};
const bends=x=>{bend(x,370,200,206,330,378,'b1');bend(x,4,382,388,512,560,'b2')};
const parts=[x=>{ends(x);body(x)},under,diner,c1,c2,c3,c4,c5,vest,bends,x=>{hatch(x,4,352,378);joints(x)}];
P.art={parts:parts.map(each),props,sky,live,glow,front,station,
  base(x,opt){for(const f of parts){x.save();f(x,opt);x.restore()}},
  drop(){if(skyC){skyC.width=0;skyC=null}hour='';skyKey='';was=null},bytes(){return skyC?skyC.width*skyC.height*4:0}};
/* Jokes in the scenery. The chess player has not moved since boarding: a spider lives between him and the pawns,
   which do move, one a day. The cello has
   a ticket and the best bench, and is tucked in. The fisherman dries a week of socks and one fish. The menu: a pie, a pie,
   a pie, no soup. Regulations forbid everything but one heart. Of the counted tea-glass holders one is missing. At the level
   crossing a car has been waiting since yesterday. The station is called after its pies. */
})(globalThis.SN=globalThis.SN||{});
