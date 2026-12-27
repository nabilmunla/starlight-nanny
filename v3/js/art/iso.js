/* Projection, brushes, sprites, glow (DESIGN 4 and 5).
   Units: 1 cell = 48 x 24, height in units. Faces of a box: L looks towards gy+ (lower left), R towards gx+ (lower right). */
(function(SN){'use strict';
const HW=24,HH=12,P=SN.P,INK='#3B2A33';
/* ---------- colours: '#rrggbb' in and out. Remembered: people ask for the same ones in every frame ---------- */
const memo=new Map(),rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),hx=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');
const keep=(k,f)=>{let v=memo.get(k);if(v===undefined){if(memo.size>4000)memo.clear();v=f();memo.set(k,v)}return v};
const mix=(a,b,t)=>keep(a+b+t,()=>{const p=rgb(a),q=rgb(b);return'#'+p.map((v,i)=>hx(v+(q[i]-v)*t)).join('')});
const lt=(c,t)=>mix(c,'#ffffff',t),dk=(c,t)=>mix(c,'#2a1a3a',t),al=(c,a)=>keep(c+'/'+a,()=>`rgba(${rgb(c)},${SN.clamp(a,0,1)})`);
/* gradient between two points: grad(x,[x0,y0],[x1,y1],[0,colour],[1,colour]) */
const grad=(x,a,b,...s)=>{const g=x.createLinearGradient(a[0],a[1],b[0],b[1]);for(const q of s)g.addColorStop(q[0],q[1]);return g};

/* ---------- shapes ---------- */
/* path of a polygon with rounded corners; r one number, or one per corner */
function poly(x,pts,r=0){x.beginPath();const n=pts.length;if(!r){pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.closePath();return}
  for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n],q=Array.isArray(r)?r[i]:r,la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),m=Math.min(q,la*.48,lc*.48);
    const p=[b[0]+(a[0]-b[0])/la*m,b[1]+(a[1]-b[1])/la*m],s=[b[0]+(c[0]-b[0])/lc*m,b[1]+(c[1]-b[1])/lc*m];x[i?'lineTo':'moveTo'](p[0],p[1]);x.quadraticCurveTo(b[0],b[1],s[0],s[1])}x.closePath()}
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
const el=(x,X,Y,a,b,col,rot=0)=>{x.beginPath();x.ellipse(X,Y,a,b,rot,0,7);if(col){x.fillStyle=col;x.fill()}};
/* a drawing written as 'M x y L x y Q a b x y z', prepared once: path('M..')(x) lays it down as the current path */
function path(d){const t=d.match(/[MLQCz]|-?[\d.]+/g),c=[];for(let i=0;i<t.length;){const k=t[i++],n={M:2,L:2,Q:4,C:6,z:0}[k];c.push(k);for(let j=0;j<n;j++)c.push(+t[i++])}
  return x=>{x.beginPath();for(let i=0;i<c.length;){const k=c[i++];if(k==='M'){x.moveTo(c[i],c[i+1]);i+=2}else if(k==='L'){x.lineTo(c[i],c[i+1]);i+=2}else if(k==='Q'){x.quadraticCurveTo(c[i],c[i+1],c[i+2],c[i+3]);i+=4}else if(k==='C'){x.bezierCurveTo(c[i],c[i+1],c[i+2],c[i+3],c[i+4],c[i+5]);i+=6}else x.closePath()}}}

/* X,Y,Z = back corner; w along gx, d along gy, h up */
const face={top:(X,Y,Z,w,d,h)=>[P(X,Y,Z+h),P(X+w,Y,Z+h),P(X+w,Y+d,Z+h),P(X,Y+d,Z+h)],
  L:(X,Y,Z,w,d,h)=>[P(X,Y+d,Z+h),P(X+w,Y+d,Z+h),P(X+w,Y+d,Z),P(X,Y+d,Z)],
  R:(X,Y,Z,w,d,h)=>[P(X+w,Y+d,Z+h),P(X+w,Y,Z+h),P(X+w,Y,Z),P(X+w,Y+d,Z)],
  sil:(X,Y,Z,w,d,h)=>[P(X,Y,Z+h),P(X+w,Y,Z+h),P(X+w,Y,Z),P(X+w,Y+d,Z),P(X,Y+d,Z),P(X,Y+d,Z+h)]};
/* o: c colour, r rounding, top/left/right other colours, line colour of the edge (0: none), lw its width.
   SN.iso.flip=-1 while a piece is painted mirrored: the light still comes from the upper left, so the two sides change their shades */
function box(x,X,Y,Z,w,d,h,o={}){const m=SN.iso.flip<0,c=o.c||'#cccccc',r=o.r||0,T=o.top||lt(c,.30),lit=o.left||c,dim=o.right||dk(c,.20),L=m?dim:lit,R=m?lit:dim,gl=m?.05:.10,gr=m?.10:.05;
  const sil=face.sil(X,Y,Z,w,d,h),t=face.top(X,Y,Z,w,d,h),l=face.L(X,Y,Z,w,d,h),q=face.R(X,Y,Z,w,d,h);
  x.save();poly(x,sil,r);x.fillStyle=L;x.fill();x.save();x.clip();
  poly(x,l);x.fillStyle=grad(x,l[0],l[3],[0,lt(L,gl)],[1,dk(L,.17-gl)]);x.fill();
  poly(x,q);x.fillStyle=grad(x,q[0],q[3],[0,lt(R,gr)],[1,dk(R,.15-gr)]);x.fill();
  poly(x,t,[r,r,r*.6,r]);x.fillStyle=grad(x,t[m?1:3],t[m?3:1],[0,lt(T,.12)],[1,T]);x.fill();
  if(r>2){/* soft edge: the top rolls over */x.lineWidth=r*.9;x.lineJoin='round';x.strokeStyle=al(lt(c,.5),.35);x.beginPath();x.moveTo(...t[3]);x.lineTo(...t[2]);x.lineTo(...t[1]);x.stroke()}
  x.lineWidth=1;x.strokeStyle=al('#ffffff',.65);x.beginPath();x.moveTo(t[3][0],t[3][1]+.5);x.lineTo(t[2][0],t[2][1]+.5);x.lineTo(t[1][0],t[1][1]+.5);x.stroke();
  x.strokeStyle=al(dk(c,.5),.25);x.lineWidth=.7;x.beginPath();x.moveTo(...l[1]);x.lineTo(...l[2]);x.stroke();
  x.restore();
  if(o.line!==0){poly(x,sil,r);x.strokeStyle=o.line||dk(c,.62);x.lineWidth=o.lw||.9;x.lineJoin='round';x.stroke()}x.restore()}
/* flat painting on a face. Sides: 33.94 units per cell along, 1 unit down; the top: cells */
function onL(x,X,Y,Z,h,fn){x.save();x.transform(HW,HH,0,1,...P(X,Y,Z+h));x.scale(1/33.94,1);fn(x);x.restore()}   // Y = the gy of the face; runs towards gx+
function onR(x,X,Y,Z,h,fn){x.save();x.transform(HW,-HH,0,1,...P(X,Y,Z+h));x.scale(1/33.94,1);fn(x);x.restore()}  // from the near corner X,Y towards gy-
function onT(x,X,Y,Z,fn){x.save();x.transform(HW,HH,-HW,HH,...P(X,Y,Z));fn(x);x.restore()}
/* contact shadow. Only for the floor picture: in a sprite it would glow, and get darker each time the sprite is drawn again */
function floorShadow(x,X,Y,w,d,a=.28,g=.12){x.save();for(let i=3;i>0;i--){poly(x,[P(X-g*i*.4,Y-g*i*.4),P(X+w+g*i*1.5,Y-g*i*.2),P(X+w+g*i*1.5,Y+d+g*i*.8),P(X-g*i*.4,Y+d+g*i*.8)],8);x.fillStyle=`rgba(60,35,50,${a/3})`;x.fill()}x.restore()}

SN.iso={INK,mix,lt,dk,al,grad,poly,rr,el,path,face,box,onL,onR,onT,floorShadow,flip:1};

/* ================= sprites =================
   SN.spr(key,w,h,ax,ay,paint): paint(x) draws round 0,0, which lies ax,ay from the upper left corner. A sprite is a handle that stays
   valid: after free() or a change of density it paints itself again the next time it is drawn. Over the limit the ones not drawn for
   longest are dropped. SN.spr.q = device px per unit, set by render.js. */
const bank=new Map(),LIMIT=45e6;let bytes=0,tick=0;
const drop=s=>{if(s.c){bytes-=s.c.width*s.c.height*4;s.c.width=s.c.height=0;s.c=null}};
function render(s){drop(s);const q=s.q=(s.fix||SN.spr.q)*(s.part||1),c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(s.w*q));c.height=Math.max(1,Math.ceil(s.h*q));
  const x=c.getContext('2d');x.scale(q,q);x.translate(s.ax,s.ay);s.c=c;s.dw=c.width/q;s.dh=c.height/q;bytes+=c.width*c.height*4;s.paint(x,s);
  if(bytes>LIMIT){const l=[...bank.values()].filter(t=>t.c&&t!==s).sort((a,b)=>a.used-b.used);for(const t of l){if(bytes<LIMIT*.85)break;drop(t)}}}
SN.spr=(key,w,h,ax,ay,paint,fix)=>{let s=bank.get(key);if(!s){s={key,w,h,ax,ay,paint,fix:fix||0,part:1,c:null,q:0,dw:0,dh:0,used:0};bank.set(key,s)}if(!s.c)render(s);s.used=++tick;return s};
SN.spr.q=2;
SN.spr.free=prefix=>{for(const[k,s]of bank)if(!prefix||k.startsWith(prefix)){drop(s);bank.delete(k)}};
SN.spr.bytes=()=>bytes;SN.spr.count=()=>bank.size;SN.spr.all=()=>[...bank.values()];
const wake=s=>{if(!s.c){if(!bank.has(s.key))bank.set(s.key,s);render(s)}s.used=++tick};
/* under whatever transform x has. o: a alpha, sx, sy */
SN.put=(x,s,X,Y,o)=>{wake(s);if(!o){x.drawImage(s.c,X-s.ax,Y-s.ay,s.dw,s.dh);return}
  const a=o.a==null?1:o.a,ga=x.globalAlpha,sx=o.sx==null?1:o.sx,sy=o.sy==null?1:o.sy;if(!(a>0))return;x.globalAlpha=ga*Math.min(1,a);
  if(sx>0&&sy>0)x.drawImage(s.c,X-s.ax*sx,Y-s.ay*sy,s.dw*sx,s.dh*sy);else{x.save();x.translate(X,Y);x.scale(sx,sy);x.drawImage(s.c,-s.ax,-s.ay,s.dw,s.dh);x.restore()}x.globalAlpha=ga};
/* inside a frame: X,Y in units of the house, laid on whole device pixels: sharp, cheap, and the same each time it is drawn again.
   x must stand on the transform of the house (no translate of your own). Outside of a frame it is put() */
SN.blit=(x,s,X,Y,a)=>{const V=SN.cam;if(!V||!V.on)return SN.put(x,s,X,Y,a==null?undefined:{a});if(a!=null&&!(a>0))return;wake(s);const K=V.K,l=Math.round((X-s.ax)*K+V.OX),t=Math.round((Y-s.ay)*K+V.OY),one=Math.abs(K/s.q-1)<.002;
  x.setTransform(1,0,0,1,0,0);if(a!=null&&a<1)x.globalAlpha=a;if(one)x.drawImage(s.c,l,t);else x.drawImage(s.c,l,t,s.dw*K,s.dh*K);if(a!=null&&a<1)x.globalAlpha=1;x.setTransform(K,0,0,K,V.OX,V.OY)};

/* ================= glow =================
   The silhouette in one colour: faint wide rings (stamped small, then enlarged: soft and cheap), over them a crisp line in 16
   directions. thin: for small things on the floor. The sprite needs 14 units of air on every side (thin: 7), unless it is tight
   (furniture): then the glow brings its own, so that the many pictures without a glow do not carry empty edges about. A second colour of
   the same sprite is only dyed. */
const tmp=[null,null,null],pad=(i,w,h)=>{const c=tmp[i]||(tmp[i]=document.createElement('canvas'));c.width=w;c.height=h;return c.getContext('2d')};
SN.glow=(s,col='#F0141E',thin)=>{const base='g/'+s.key+(thin?'/t':'/w'),there=bank.get(base+col);if(there&&there.c){there.used=++tick;return there}
  /* the air of a tight one, whole px, so that glow and piece fall on the same ones */
  const q0=s.fix||SN.spr.q,ed=s.tight?Math.ceil(13*q0):0,g=ed/q0;return SN.spr(base+col,s.w+2*g,s.h+2*g,s.ax+g,s.ay+g,(x,me)=>{const W=me.c.width,H=me.c.height;x.setTransform(1,0,0,1,0,0);
    let twin=null;for(const c of SN.glow.colours){const t=bank.get(base+c);if(t&&t!==me&&t.c&&t.q===me.q)twin=t}SN.glow.colours.add(col);
    if(twin){x.drawImage(twin.c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,W,H);return}
    wake(s);const q=me.q,a=pad(0,W,H);a.drawImage(s.c,ed,ed);a.globalCompositeOperation='source-in';a.fillStyle=col;a.fillRect(0,0,W,H);
    const Z=3,w=Math.ceil(W/Z),h=Math.ceil(H/Z),b=pad(1,w,h),d=pad(2,w,h);b.imageSmoothingQuality='high';b.drawImage(tmp[0],0,0,W/Z,H/Z);
    for(const[r,v]of thin?[[5,.07],[3.6,.12]]:[[11,.05],[9,.06],[7,.08],[5,.12]]){d.globalAlpha=v;for(let i=0;i<16;i++)d.drawImage(tmp[1],Math.cos(i*.3927)*r*q/Z,Math.sin(i*.3927)*r*q/Z)}
    x.imageSmoothingQuality='high';x.drawImage(tmp[2],0,0,w*Z,h*Z);const r=(thin?1.5:2.3)*q;for(let i=0;i<16;i++)x.drawImage(tmp[0],Math.cos(i*.3927)*r,Math.sin(i*.3927)*r)},s.fix)};
SN.glow.colours=new Set();
SN.glow.rest=()=>{for(const c of tmp)if(c)c.width=c.height=1};

/* ================= furniture: the registry. The drawings are in furn-a.js, furn-b.js and houses/<id>/furn.js =================
   SN.furn[kind]=(x,o,v): origin = the back corner of the piece on the floor; o = entry of the house; v={dirty,state,look}. Colours come
   from o.skin, each with a default. SN.furn.skins(house,{id:{...}}): what the pieces of a house look like; keys in ARCHITECTURE 5.
   SN.furn.side[kind]='S'|'E': the side a drawing was made for. A piece that faces the other way is painted mirrored: it is given to the
   drawing as turned(o), with w and d exchanged. Kinds without a side are round, or look at o.face themselves.
   SN.furn.states[kind]=['run',...]: states of S.f[id].state that have a picture of their own. Every other state shows the clean one.
   SN.furn.late[kind]=1: its states are for one or two levels only and are painted when they are first seen, not in advance.
   SN.furn.air[kind]=[left,top,right,bottom]: units by which the drawing leaves its box (default 6,10,6,6), airOf(o) as it stands in the
   house. SN.test.edges() finds the ones that do not fit. One more on every side is for the outline; the air for the glow comes with it.
   SN.furn.live[kind]=(x,o,S,clock): small movement on top, same origin, at most 6 paths. SN.furn.inside[kind]=(x,o,S,clock),
   SN.furn.front[kind]=(x,o,v): who lies in it, and what of the piece stands in front of him. Both are called through move() and lie(). */
const known=new Map(),turns=new Map(),skins={};
const wear=()=>{const l=SN.house&&skins[SN.house.id];if(l)for(const o of SN.house.f)if(l[o.id])o.skin=Object.assign({},l[o.id],o.skin)};
const F=SN.furn={states:{},late:{},air:{},side:{},live:{},inside:{},front:{},
  skins(house,l){skins[house]=l;wear()},
  turned(o){if(!F.side[o.kind]||F.side[o.kind]===o.face)return o;let t=turns.get(o);if(!t)turns.set(o,t=Object.assign({},o,{w:o.d,d:o.w,face:F.side[o.kind]}));return t},
  airOf(o){const a=F.air[o.kind]||[6,10,6,6];return F.turned(o)===o?a:[a[2],a[1],a[0],a[3]]},
  move:(x,o,S,clock)=>mirror(x,o,t=>F.live[o.kind](x,t,S,clock)),
  lie:(x,o,S,clock)=>mirror(x,o,t=>F.inside[o.kind](x,t,S,clock)),
  variants:o=>(o.mess?['clean','dirty']:['clean']).concat(F.states[o.kind]||[]),
  /* which picture this state shows */
  variant:(o,f)=>f?f.dirty?'dirty':f.state&&F.states[o.kind]&&F.states[o.kind].includes(f.state)?f.state:'clean':'clean',
  sprite(o,variant='clean'){let m=known.get(o);if(!m)known.set(o,m={});const s=m[variant];if(s&&s.c&&bank.get(s.key)===s){s.used=++tick;return s}
    const a=F.airOf(o),l=o.d*24+a[0]+1,t=o.h+a[1]+1,w=l+o.w*24+a[2]+1,h=t+(o.w+o.d)*12+a[3]+1,part=/^front/.test(variant),v={dirty:variant==='dirty',state:variant==='clean'||variant==='dirty'||part?null:variant,look:SN.hash(o.id)%4};
    const n=m[variant]=SN.spr('f/'+o.id+'/'+variant,w,h,l,t,x=>mirror(x,o,t=>{const f=part?F.front[o.kind]:F[o.kind];if(f)f(x,t,v);else box(x,0,0,0,t.w,t.d,t.h,{c:'#D8A0C0'})}));n.tight=true;return n}};
const mirror=(x,o,fn)=>{const t=F.turned(o);if(t===o)return fn(o);x.save();x.scale(-1,1);SN.iso.flip=-1;try{fn(t)}finally{SN.iso.flip=1;x.restore()}};
/* another house: nothing painted for the old one stays */
SN.build(()=>{SN.spr.free();known.clear();turns.clear();wear()});
})(globalThis.SN=globalThis.SN||{});
