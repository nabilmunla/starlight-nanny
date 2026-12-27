/* The dogs (DESIGN 2 and 5). One skeleton in three dimensions like the one of the people: a point is [forward, right, up], turned by the
   walking angle and projected. A dog is a look: size, colours, spots. SN.pets.dog(name,look) makes one, SN.pets[name](x,X,Y,o) draws it.
   Poses: idle walk run sit up lie sleep shake; up: he sits and looks up at somebody. */
(function(SN){'use strict';
const{lt,dk,al,grad}=SN.iso,PI=Math.PI,TAU=PI*2,D=PI/180,sin=Math.sin,cos=Math.cos,abs=Math.abs,clamp=SN.clamp;
let x=null,k=1,X0=0,Y0=0,fx=0,fy=0,sx=0,sy=0,yaw=0,o=null,q0=0,q1=0,T=0;
const pt=(f,s,z)=>{q0=X0+(f*fx+s*sx)*k;q1=Y0+(f*fy+s*sy)*k-z*k},dep=(f,s)=>(f*fy+s*sy)*2;
/* joints: hip, chest, head, four paws (front left, front right, back left, back right): three numbers each; then single values */
const HI=0,CH=3,HD=6,PAW=9,WAG=21,TAIL=22,PITCH=23,LOOK=24,ROLL=25,MOUTH=26,SHUT=27,EAR=28,SQUAT=29,N=30,J=new Float64Array(N);
const set=(i,f,s,z)=>{J[i]=f;J[i+1]=s;J[i+2]=z},paws=(ff,fs,bf,bs)=>{set(9,ff,-fs,0);set(12,ff,fs,0);set(15,bf,-bs,0);set(18,bf,bs,0)};
const step=(i,ph,A,lift)=>{let c=ph/TAU;c-=Math.floor(c);if(c<.5)J[i]+=A*(1-4*c);else{J[i]+=-A*cos((c*2-1)*PI);J[i+2]=lift*sin((c*2-1)*PI)}};
function pose(m,ph){const q=SN.calm?.35:1,br=sin(T*2.4)*q;for(let i=WAG;i<N;i++)J[i]=0;J[TAIL]=1;
  set(HI,-5.6,0,10);set(CH,4.4,0,11);set(HD,8.4,0,20+br*.25);paws(5.2,3,-6.4,3.1);J[WAG]=sin(T*9)*.8*q;
  if(m==='idle'||m==='stand'){const s=sin(T*.8)+sin(T*.47+1);J[LOOK]=q*.6*Math.sign(s)*clamp((abs(s)-.8)*3,0,1);J[MOUTH]=.5}
  if(m==='walk'){const c=cos(ph*2);step(9,ph,4.2,2.6);step(12,ph+PI,4.2,2.6);step(15,ph+PI*1.2,4.2,2.4);step(18,ph+PI*.2,4.2,2.4);J[HI+2]+=c*.5;J[CH+2]-=c*.5;J[HD]=8.8;J[HD+1]=sin(ph)*.5;J[HD+2]=20-cos(ph*2+.8)*.7;J[EAR]=.25-cos(ph*2)*.25;J[WAG]=sin(ph*1.5)*.9;J[MOUTH]=.5}
  if(m==='run'){/* both front legs, both hind legs: stretched out, then gathered */const c=cos(ph),s=sin(ph);step(9,ph,8,4.6);step(12,ph+.5,8,4.6);step(15,ph+PI,8,4.6);step(18,ph+PI+.5,8,4.6);
    set(HI,-6-c*.8,0,11+s*2);set(CH,5+c*.8,0,12-s*1.8);set(HD,10+c*.6,0,20.4-s*1.6);J[EAR]=.95+s*.3;J[TAIL]=.55;J[WAG]=sin(T*14)*.5;J[MOUTH]=1}
  if(m==='sit'||m==='up'){set(HI,-3.6,0,6.4);set(CH,1.6,0,12.4+br*.2);set(HD,4.4,0,22.2+br*.3);paws(4.4,2.4,2.2,4.6);J[SQUAT]=1;J[TAIL]=.25;J[WAG]=sin(T*10)*1.1*q;
    if(m==='up'){J[PITCH]=1;J[HD]=3.2;J[HD+2]=22.8;J[WAG]=sin(T*16)*1.3*q;J[MOUTH]=1;J[ROLL]=sin(T*1.3)*.14*q}else{const s=sin(T*.7)+sin(T*.41+1);J[LOOK]=q*.7*Math.sign(s)*clamp((abs(s)-.8)*3,0,1);J[MOUTH]=.5}}
  if(m==='lie'||m==='sleep'){const z=m==='sleep';set(HI,-5.4,0,5.4+br*.2);set(CH,3.6,0,5.8+br*.25);set(HD,8.6,0,z?8:12);paws(9.6,3.3,-1.6,5.2);J[SQUAT]=1;J[TAIL]=0;J[WAG]=z?0:sin(T*5)*.6*q;J[SHUT]=z?1:0;J[PITCH]=z?-.5:0;if(z)J[HD+1]=.6}
  if(m==='shake'){const s=sin(T*30);J[ROLL]=s*.42;J[HI+1]=sin(T*30-1)*1.2;J[CH+1]=s*1.2;J[EAR]=.7+s*.5;J[SHUT]=1;J[WAG]=s*1.6;J[HD+2]=18.6;J[HD]=9.2}}

/* ================= brushes ================= */
const ink=(c,w=1.7)=>{x.strokeStyle=c;x.lineWidth=w;x.stroke()};
const oval=(a,b,w,h,col,edge,r=0,lw=1.4)=>{x.beginPath();x.ellipse(a,b,w,h,r,0,TAU);if(edge){x.strokeStyle=edge;x.lineWidth=lw;x.stroke()}x.fillStyle=col;x.fill()};
/* shaggy outline of two balls side by side: n tufts, amp long, all combed downwards */
function fur(ax,ay,ra,bx,by,rb,n,amp,turn=0){x.beginPath();let px=0,py=0;for(let i=0;i<=n;i++){const t=i/n*TAU+turn,c=cos(t),s=sin(t),far=ax*c+ay*s+ra>bx*c+by*s+rb,X=far?ax+c*ra:bx+c*rb,Y=far?ay+s*ra:by+s*rb;
    if(!i)x.moveTo(X,Y);else{const m=t-PI/n,mc=cos(m),ms=sin(m),g=amp*(.75+.25*((i*7)%3)),tx=(px+X)/2+mc*g+(X-px)*.16,ty=(py+Y)/2+ms*g+amp*.4;x.quadraticCurveTo(px+mc*g*.8,py+ms*g*.8,tx,ty);x.quadraticCurveTo(X+mc*g*.25,Y+ms*g*.25,X,Y)}px=X;py=Y}x.closePath()}
const wash=(a,b,c,d,p)=>{x.fillStyle=grad(x,[a,b],[c,d],[0,p.l],[.5,p.c],[1,p.d]);x.fill()};

/* ================= parts ================= */
/* a leg grows out of the wool: its outline begins below the belly */
function leg(i,back){const F=J[i],S=J[i+1],Z=J[i+2],p=o.coat;
  if(back&&J[SQUAT]){/* the thigh of one who sits */pt(J[HI]+2.2,S*.64,J[HI+2]*.8);const r=4.1*k;fur(q0,q1,r,q0,q1,r,9,.7*k,.4);ink(p.k,1.4);wash(q0-r,q1-r,q0+r,q1+r,p)}
  else{pt(back?J[HI]-.4:J[CH]+.4,S*.9,(back?J[HI+2]:J[CH+2])-3.4);const a=q0,b=q1,w=(back?2.4:2.2)*k;pt(F,S,Z+1.8);const c=q0,d=q1,m=(b+d)/2,h=(a+c)/2;x.lineCap='round';x.beginPath();x.moveTo(h-w*1.25,m-.4*k);x.quadraticCurveTo(c-w*1.2,m+(d-m)*.5,c-w,d);x.moveTo(c+w,d);x.quadraticCurveTo(c+w*1.2,m+(d-m)*.5,h+w*1.25,m-.4*k);ink(p.k);
    x.beginPath();x.moveTo(h-w*1.1,m-1.6*k);x.lineTo(h-w*1.25,m-.4*k);x.quadraticCurveTo(c-w*1.2,m+(d-m)*.5,c-w,d);x.lineTo(c+w,d);x.quadraticCurveTo(c+w*1.2,m+(d-m)*.5,h+w*1.25,m-.4*k);x.lineTo(h+w*1.1,m-1.6*k);x.quadraticCurveTo(h,m-3.4*k,h-w*1.1,m-1.6*k);x.closePath();wash(c-w,b,c+w*1.6,d+2,p)}
  /* the paw */pt(F+1,S,Z+1.5);const X=q0,Y=q1;oval(X,Y,2.75*k,1.95*k,p.c,p.k,0,1.5);if(fy>-.2){x.strokeStyle=al(p.k,.8);x.lineWidth=.6;x.beginPath();for(const e of[-.8,.8]){x.moveTo(X+e*k+fx,Y+.2*k);x.lineTo(X+e*k+fx*1.3,Y+1.5*k)}x.stroke()}}
function body(){const p=o.coat;pt(J[HI],J[HI+1],J[HI+2]);const a=q0,b=q1;pt(J[CH],J[CH+1],J[CH+2]);const c=q0,d=q1,ra=o.belly[0]*k,rb=o.belly[1]*k;fur(a,b,ra,c,d,rb,15,1.6*k,.2);ink(p.k);const l=Math.min(a-ra,c-rb),r=Math.max(a+ra,c+rb),t=Math.min(b-ra,d-rb),u=Math.max(b+ra,d+rb);wash(l,t,l+(r-l)*.6,u,p);
  /* the spot lies on the back: seen as long as the back is */
  const uf=J[CH]-J[HI],uz=J[CH+2]-J[HI+2],L=Math.hypot(uf,uz),nf=-uz/L,nz=uf/L;if(o.spot&&nf*fy*1.73+nz*.5>.12){const h=ra*.72/k;pt(J[HI]+uf*.32+nf*h,J[HI+1],J[HI+2]+uz*.32+nz*h);x.save();x.clip();o.spot(q0,q1,Math.atan2((d-b)*(c<a?-1:1),abs(c-a)+.01),(.62+.38*Math.min(1,Math.hypot(c-a,d-b)/9/k))*k);x.restore()}
  /* the coat: a few strokes */x.strokeStyle=al(p.k,.42);x.lineWidth=.8;x.lineCap='round';x.beginPath();for(const[u,v]of[[.12,.1],[.45,.45],[.8,.25],[.28,.62],[.66,.72]]){const X=a+(c-a)*u,Y=b+(d-b)*u+(v-.25)*ra*1.3;x.moveTo(X-1.3*k,Y-.5*k);x.quadraticCurveTo(X-.2*k,Y+1.3*k,X+1.3*k,Y+1*k)}x.stroke()}
/* a plume */
function tail(){const p=o.coat,l=J[TAIL],w=J[WAG];pt(J[HI]-4,J[HI+1],J[HI+2]+2.2*l+.4);const a=q0,b=q1;pt(J[HI]-7.6,J[HI+1]+w*2,J[HI+2]+1.4+4.6*l);const c=q0,d=q1;pt(J[HI]-7.8-1.2*(1-l),J[HI+1]+w*4.6,J[HI+2]+.8+9*l);const e=q0,f=q1;
  x.lineCap='round';x.beginPath();x.moveTo(a,b);x.lineTo(c,d);ink(p.k,4.6*k);fur(c,d,1.7*k,e,f,2.1*k,9,1.9*k,Math.atan2(f-d,e-c)+PI/9);ink(p.k,1.6);x.beginPath();x.moveTo(a,b);x.lineTo(c,d);ink(p.c,3*k);fur(c,d,1.7*k,e,f,2.1*k,9,1.9*k,Math.atan2(f-d,e-c)+PI/9);wash(e-3*k,f-3*k,c+3*k,d+2*k,p)}
let hy=0,hc=1,hs=0;
const at=(az,r)=>r*sin(clamp(((az*D+hy+PI*3)%TAU)-PI,-PI/2,PI/2)),facing=az=>cos(az*D+hy);
function collar(){const c=o.collar;pt(J[HD]*.42+J[CH]*.58,J[HD+1],J[HD+2]*.38+J[CH+2]*.62+.6);const X=q0,Y=q1,w=5*k,h=2.5*k;x.lineCap='round';x.beginPath();x.ellipse(X,Y,w,h,fx*.35,0,TAU);x.strokeStyle=c.k;x.lineWidth=3.4*k;x.stroke();x.strokeStyle=c.c;x.lineWidth=2.1*k;x.stroke();if(hc>-.1){const a=X+hs*4.4*k,b=Y+3.6*k+abs(hs)*-.6;oval(a,b,1.6*k,1.7*k,'#FFD34E','#8A5A10',0,1);oval(a-.4*k,b-.5*k,.5*k,.5*k,'#FFF6CC')}}
/* an ear hangs from its root at the side of the head and flies up when he runs or shakes */
function ear(s){const c=Math.max(0,facing(s*76)),p=s===o.ear?o.patch:o.coat,X=at(s*76,5.7),up=clamp(J[EAR]+.1*sin(T*2.2+s),0,1.4),g=s*(5-2*c)-hs*1.5*c,l=8.6;
  x.beginPath();x.moveTo(X-s*1.1,-4.9);x.quadraticCurveTo(X+g*.45,-8-up,X+g,-5.6-up*2.4);x.quadraticCurveTo(X+g*1.4+hs*.4,-2.6-up*4.4,X+g*1.06,l-5.4-up*4.6);x.quadraticCurveTo(X+g*.5,l-4.6-up*4,X+s*.2,-1.2-up*.6);x.closePath();ink(p.k,1.6);wash(X-3,-7,X+3,3,p);x.strokeStyle=al(p.l,.9);x.lineWidth=1;x.lineCap='round';x.beginPath();x.moveTo(X+g*.3,-5.7-up*.8);x.quadraticCurveTo(X+g*.7,-6-up*1.6,X+g*.95,-4-up*2.6);x.stroke()}
function head(){pt(J[HD],J[HD+1],J[HD+2]);x.save();x.translate(q0,q1);x.rotate(J[ROLL]*(fy>=0?-1:1));x.scale(k*o.head,k*o.head);x.lineJoin='round';const p=o.coat,up=J[PITCH],e=J[EAR],front=hc>-.2;
  const mx=hs*4.7,my=2.9+hc*.7-up*1.6;
  const muzzle=()=>{fur(mx-1.2,my,2.7,mx+1.2,my+.2,2.7,11,1,.3);ink(p.k,1.5);wash(mx-3,my-3,mx+3,my+4,p)};
  if(!front)muzzle();
  for(const s of[-1,1])if(facing(s*76)<0)ear(s);
  /* the head: a ball of wool, a tuft on top */
  fur(-1,-.4,5.9,1,-.4,5.9,13,1.3,.1);ink(p.k,1.6);wash(-5,-6,5,6,p);
  if(o.patch&&facing(o.ear*34)>.05){x.save();x.clip();const X=at(o.ear*36,5.3);oval(X,-1.7-up,3.1*(.45+.55*facing(o.ear*36)),3.5,o.patch.c);x.restore()}
  if(front){const y=-1.2-up*1.5;
    for(const s of[-1,1]){const c=facing(s*30);if(c<.12)continue;const X=at(s*32,5.3),w=Math.pow(c,.6);
      if(J[SHUT]>.5||blink()){x.strokeStyle='#2A1B22';x.lineWidth=1;x.lineCap='round';x.beginPath();x.moveTo(X-1.5*w,y);x.quadraticCurveTo(X,y+1.5,X+1.5*w,y);x.stroke()}
      else{oval(X,y,1.75*w,2.1,'#2A1B22');oval(X-.5*w+hs*.2,y-.8,.72*w,.76,'#FFFFFF');oval(X+.55*w,y+.9,.36*w,.36,'rgba(255,255,255,.8)')}
      /* brows of wool */x.strokeStyle=s===o.ear&&o.patch?o.patch.k:p.k;x.lineWidth=.9;x.lineCap='round';x.beginPath();x.moveTo(X-1.3*w,y-2.5-(s>0?.5:0));x.quadraticCurveTo(X,y-3.4,X+1.3*w,y-2.5-(s<0?.5:0));x.stroke()}
    /* mouth and tongue, then muzzle and nose */
    const m=J[MOUTH];if(m>.8){const Y=my+2.5;x.beginPath();x.moveTo(mx-2.3,Y);x.quadraticCurveTo(mx,Y+5.6,mx+2.3,Y);x.closePath();ink('#6A2430',1.3);x.fillStyle='#8E2F38';x.fill();const t=.4*sin(T*11);oval(mx+hs*.3,Y+2.6+t,1.55,2.3,'#FF8FA3','#B0405A',0,.7)}
    muzzle();x.strokeStyle='#4A2C38';x.lineWidth=.85;x.lineCap='round';x.beginPath();x.moveTo(mx+hs*.9,my+.1);x.lineTo(mx+hs*.9,my+1.1);x.moveTo(mx-1.9+hs*.5,my+1.1);x.quadraticCurveTo(mx-.7+hs*.8,my+2.7,mx+hs*.9,my+1.1);x.quadraticCurveTo(mx+.9+hs*.8,my+2.7,mx+2+hs*.3,my+1);x.stroke();if(m>.2&&m<=.8){oval(mx+hs*.8+.5,my+2.5,.95,1.1,'#FF8FA3','#B0405A',0,.6)}
    const nx=mx+hs*1.7,ny=my-1.2;oval(nx,ny,1.75,1.35,'#2A1B22');oval(nx-.5,ny-.5,.6,.38,'rgba(255,255,255,.9)')}
  for(const s of[-1,1])if(facing(s*76)>=0)ear(s);
  /* a tuft that falls to one side */const a=hs*1.6;x.beginPath();x.moveTo(a-3,-5.2);x.quadraticCurveTo(a-3,-8.4,a-.6,-7.7-e*.5);x.quadraticCurveTo(a+.2,-9.9-e*.4,a+2.8,-8.4);x.quadraticCurveTo(a+2.2,-7.6,a+3.8,-5.8);x.quadraticCurveTo(a+1.8,-5.6,a+1,-4.4);x.quadraticCurveTo(a+.2,-5.4,a-1,-4.3);x.quadraticCurveTo(a-1.6,-5,a-3,-5.2);x.closePath();ink(p.k,1.3);x.fillStyle=p.l;x.fill();x.restore()}
const blink=()=>{const u=(T*.29)%1;return u<.03||u>.46&&u<.485};

/* ================= one dog ================= */
const order=new Int8Array(8),depth=new Float64Array(8);let cnt=0;
const add=(id,d)=>{let i=cnt++;while(i>0&&depth[i-1]>d){depth[i]=depth[i-1];order[i]=order[i-1];i--}depth[i]=d;order[i]=id};
const mem={};
function draw(c,name,look,X,Y,d){x=c;o=look;k=o.k;X0=X;Y0=Y-(d.z||0);T=d.clock||0;let a=d.a||0;const m=d.anim||'idle';
  let M=null;if(SN.cam&&SN.cam.on){M=mem[name]||(mem[name]={a,m,at:-9,last:-9,old:new Float64Array(N),cur:new Float64Array(N)});const dt=T-M.last;if(dt<0||dt>.25){M.a=a;M.at=-9;M.m=m}else{let e=a-M.a;e-=Math.round(e/TAU)*TAU;M.a+=e*Math.min(1,dt*14);if(M.m!==m){M.m=m;M.at=T;M.old.set(M.cur)}}M.last=T;a=M.a}
  const co=cos(a),si=sin(a);fx=(co-si)*.7071;fy=(co+si)*.3536;sx=(-si-co)*.7071;sy=(co-si)*.3536;yaw=Math.atan2(fx,fy*2);
  pose(m,d.ph||0);if(M){const u=(T-M.at)/.16;if(u<1&&u>=0){const e=u*u*(3-2*u);for(let i=0;i<N;i++)J[i]=M.old[i]+(J[i]-M.old[i])*e}M.cur.set(J)}
  /* the head turns less than the body, so that the face can be seen */
  let v=yaw-J[LOOK];v-=Math.round(v/TAU)*TAU;const q=abs(v),e=q<PI/2?q*.7:PI*.35+(q-PI/2)*1.3;hy=v<0?-e:e;hc=cos(hy);hs=sin(hy);
  c.save();x.fillStyle='rgba(60,35,50,.24)';x.beginPath();x.ellipse(X+fx*1.2*k,Y+fy*k,(9+4*abs(fx))*k,(4.6+2*abs(fy))*k,0,0,TAU);x.fill();
  cnt=0;add(0,0);add(1,dep(-9,0));for(let i=0;i<4;i++)add(2+i,dep(J[PAW+3*i]*.5+(i<2?2:-2),J[PAW+3*i+1]*1.6)-(fy<0&&i<2?6:0));add(6,dep(J[HD],0)+(fy>-.12?9:0));
  for(let i=0;i<cnt;i++)switch(order[i]){case 0:body();if(fy<=-.12)break;collar();break;case 1:tail();break;case 6:if(fy<=-.12)collar();head();break;default:leg(PAW+3*(order[i]-2),order[i]>3)}
  if(m==='shake'&&d.spray)for(let i=0;i<9;i++){const u=(T*2.3+i*.37)%1,b=i*2.4;x.globalAlpha=1-u;oval(X+cos(b)*(13+u*17)*k,Y-12*k-sin(u*PI)*11*k+sin(b)*(7+u*8)*k,1.4*k,1.8*k,d.spray,al('#0E74A8',.5),0,.7)}
  c.restore()}

const pal=(c,k,d)=>({c,l:lt(c,.4),d:d||dk(c,.17),k:k||dk(c,.6)});
SN.pets={H:{},dog(name,look){SN.pets.H[name]=look.H;SN.pets[name]=(c,X,Y,d)=>draw(c,name,look,X,Y,d)}};
/* a ring on his back gave Bagel his name */
const G=pal('#E08A3C','#7E3F14');
SN.pets.dog('bagel',{H:28,k:1,head:1,belly:[5.9,6.1],coat:pal('#FFFCF7','#86707C','#DCD2E2'),patch:G,ear:1,collar:pal('#2E7FE0'),
  spot(X,Y,r,s){x.beginPath();x.ellipse(X,Y,4.3*s,2.9*s,r,0,TAU);x.strokeStyle=G.c;x.lineWidth=2.5*s;x.stroke()}});

/* ================= Beetle, the robot from the shop: he goes with her into every house =================
   a tin beetle with two lamps for eyes: idle he sleeps, walk he drives, eat he takes something up */
const way=(x,...l)=>{x.beginPath();x.moveTo(...l[0]);for(let i=1;i<l.length;i++){const p=l[i];p.length>4?x.bezierCurveTo(...p):p.length>2?x.quadraticCurveTo(...p):x.lineTo(...p)}};
SN.pets.H.beetle=11;
SN.pets.beetle=(x,X,Y,d)=>{const A=d.a||0,T=d.clock||0,m=d.anim||'idle',go=m!=='idle'&&m!=='sleep',co=cos(A),si=sin(A),fx=(co-si)*.7071,fy=(co+si)*.3536,sx=(-si-co)*.7071,sy=(co-si)*.3536,j=go?sin(T*38)*.35:0,G='#0F4A34',at_=(f,s,z)=>[X+f*fx+s*sx,Y+f*fy+s*sy-z+j],
  st=(c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.stroke()},ov=(p,w,h,c,e,l=1.2)=>{x.beginPath();x.ellipse(p[0],p[1],w,h,0,0,TAU);if(e)st(e,l);x.fillStyle=c;x.fill()},rod=(a,b,c,w,e)=>{x.lineCap='round';way(x,a,b);if(e)st(e,w+1.3);st(c,w)};
  x.save();ov([X,Y+.6],13,6,'rgba(60,35,50,.24)');const eyes=()=>{for(const s of[-1,1]){const p=at_(8.6,s*3.6,6),r=at_(12.4,s*(4.6+j*1.4),14+(go?sin(T*9+s):-3));ov(p,2.5,2.5,go?'#FFF3A8':'#7E8FA0','#3A3410');go?ov([p[0]+fx*.8,p[1]+fy*.6],1.1,1.2,'#2A1B22'):rod([p[0]-1.4,p[1]],[p[0]+1.4,p[1]+.3],'#22303A',.9);rod(at_(8,s*2.4,8),r,'#4A5664',1);ov(r,1.5,1.5,go?'#FF5A4A':'#C98A84','#5E1A20',1)}};
  if(fy<0)eyes();for(const s of[-1,1])for(const f of[-6,0,6])rod(at_(f,s*8.4,3),at_(f*1.2,s*(11.6+(go?sin(T*20+f+s)*.8:0)),.4),'#3A4653',1.7,'#1E262E');
  ov([X,Y-2.4+j],10.6,6.2,'#4A5664','#1E262E',1.5);way(x,[X-10,Y-3+j],[X-10.4,Y-14.4+j,X+10.4,Y-14.4+j,X+10,Y-3+j]);x.ellipse(X,Y-3+j,10,5.2,0,0,PI);x.closePath();st(G,1.6);x.fillStyle=grad(x,[X-9,Y-12],[X+9,Y],[0,'#A6EBC4'],[.4,'#2FA873'],[1,'#167050']);x.fill();
  x.save();x.clip();way(x,at_(6.5,0,9.4),[X-fx*2,Y-12.4+j,...at_(-11,0,3)]);st(G,go?1.8:1.1);way(x,at_(6.4,-9,3),[...at_(5.4,0,13),...at_(6.4,9,3)]);st(G,1.1);for(const s of[-1,1])for(const f of[-1,-6])ov(at_(f,s*4.6,9.4+f*.3),2,1.5,'#F6D24A',G,.7);x.restore();ov([X-4.4,Y-9+j],2.4,1.2,'rgba(255,255,255,.8)');if(fy>=0)eyes();x.restore()};
})(globalThis.SN=globalThis.SN||{});
