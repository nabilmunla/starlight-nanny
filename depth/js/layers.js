/* Turns the drawings of the game into things in space, without touching them.
   The game paints a sofa as a pile of boxes from back to front, each box whole before the next one covers it. This file stands between
   js/art/iso.js and the drawings: it listens to every box, face, cylinder, cushion ... and so knows where in the room each stroke belongs.
   SN.layers.record(paint) runs a drawing once to write the pile down, then once for every member of the pile with all others mute. Out come
   pictures that are complete behind what covers them, each with the surfaces it lies on. Hung up in the same order they give the picture of
   the game when seen from the game's angle, and a solid thing from every other one.

   Units as in the game: a picture point X,Y; gx,gy cells; z height. A point of space is [X,Y,D]: where it is in the picture, and how far it
   stands out towards the viewer, in the same units. */
(function(SN){'use strict';
const iso=SN.iso,TAU=Math.PI*2;
/* depth of a point with q=gx+gy at height h: 30 degrees from above */
const DQ=24*Math.cos(Math.PI/6),DH=Math.tan(Math.PI/6),depth=(q,h)=>q*DQ+h*DH;
/* the planes a picture point can lie on */
const on={T:z=>(X,Y)=>depth((Y+z)/12,z),
  L:b=>(X,Y)=>{const q=X/24+2*b;return depth(q,12*q-Y)},
  R:a=>(X,Y)=>{const q=2*a-X/24;return depth(q,12*q-Y)},
  card:q=>(X,Y)=>depth(q,12*q-Y),
  /* leaves: between standing and lying, from where they grow */
  lean:(q,Y0)=>(X,Y)=>depth(q,12*q-Y0)+(Y-Y0)*.45};
const pic=(gx,gy,z)=>[(gx-gy)*24,(gx+gy)*12-z];

/* ---------- what is being recorded ---------- */
let R=null;                                       // {list, at: index of the layer now, only: the one to paint or -1 while planning}
let inside=0,pts=[];                              // inside a brush that already has its layer; the points asked for since the last stroke
const same=(a,b)=>Math.abs(a-b)<.03;
function begin(d){const l=R.list,c=l[R.at];R.at++;if(R.only<0)l.push(d);R.d=d;return c}
/* d: {k:'box',a:[x,y,z,w,d,h]} {k:'T',v} {k:'L',v} {k:'R',v} {k:'card',v:q} {k:'lean',v:q,y} {k:'cyl',a} {k:'prism',a} {k:'raw',p:[]} */
function enter(d){pts=[];const c=R.d;if(c){if(c.k===d.k&&(d.k==='card'||d.k==='lean')&&Math.abs(c.v-d.v)<.12&&(d.k==='card'||Math.abs(c.y-d.y)<2))return;
    if(c.k===d.k&&'TLR'.includes(d.k)&&Math.abs(c.v-d.v)<(d.k==='T'?1.5:.03))return;
    if(c.k==='box'){const a=c.a,o=d.o;if(o&&(o[0]<a[0]-.2||o[0]>a[0]+a[3]+.1||o[1]<a[1]-.2||o[1]>a[1]+a[4]+.1))return begin(d);if(d.k==='L'&&same(d.v,a[1]+a[4])||d.k==='R'&&same(d.v,a[0]+a[3])||d.k==='T'&&Math.abs(d.v-a[2]-a[5])<1.2)return}
    if((c.k==='prism'||c.k==='cyl')&&d.k==='T'&&Math.abs(d.v-c.top)<1.2)return}
  begin(d)}
/* mirrored pieces: their two sides are exchanged */
const flip=()=>iso.flip<0,turn=d=>{if(!flip())return d;if(d.o)d.o.reverse();if(d.k==='L')d.k='R';else if(d.k==='R')d.k='L';else if(d.k==='box'){const[x,y,z,w,e,h]=d.a;d.a=[y,x,z,e,w,h]}else if(d.k==='cyl')d.a=[d.a[1],d.a[0],...d.a.slice(2)];else if(d.k==='prism')d.a=[d.a[0].map(p=>[p[1],p[0]]),...d.a.slice(1)];return d};
/* a brush of the game, told where it paints */
const brush=(f,where)=>function(...a){if(!R||inside)return f.apply(this,a);enter(turn(where(a)));inside++;try{return f.apply(this,a)}finally{inside--;pts=[]}};
/* several strokes as one layer: group(x,{k:'T',v:0},fn) */
function group(x,d,fn){if(!R)return fn(x);begin(d);inside++;try{fn(x)}finally{inside--;pts=[]}}

/* a bare stroke. If points of the room were asked for it, it lies where they are, else it belongs to what was painted before it */
function stroke(){if(inside)return;if(pts.length){const q=pts.reduce((s,p)=>s+p[0]+p[1],0)/pts.length,c=R.d;
    if(c&&c.k==='raw'&&(Math.abs(c.q-q)<1.2||pts.every(p=>same(p[2],c.p[0][2]))&&c.p.every(p=>same(p[2],c.p[0][2]))))c.p.push(...pts);else begin({k:'raw',p:pts,q});pts=[]}
  else if(!R.d)begin({k:'raw',p:[[0,0,0]],q:0})}
/* the plane of a bare stroke, from its points */
function settle(d){const p=d.p,all=i=>p.every(q=>Math.abs(q[i]-p[0][i])<(i===2?.6:.03));
  if(p.length>2&&all(2))return{k:'T',v:p[0][2]};if(p.length>1&&all(1))return{k:'L',v:p[0][1]};if(p.length>1&&all(0))return{k:'R',v:p[0][0]};
  return{k:'card',v:p.reduce((s,q)=>s+q[0]+q[1],0)/p.length}}

/* ---------- the brushes ---------- */
const P=SN.P;SN.P=(gx,gy,z=0)=>{const p=P(gx,gy,z);if(R&&!inside){pts.push(flip()?[gy,gx,z]:[gx,gy,z]);last.push([p[0],p[1],gx+gy]);if(last.length>24)last.shift()}return p};
const last=[];
/* the depth of a picture point: that of the room point it was made from, or of the nearest one */
const near=(X,Y)=>{let b=null,m=1e9;for(const l of last){const e=Math.hypot(l[0]-X,l[1]-Y);if(e<=m){m=e;b=l}}return b?b[2]:0};
iso.box=brush(iso.box,a=>({k:'box',a:a.slice(1,7)}));
iso.onL=brush(iso.onL,a=>({k:'L',v:a[2],o:[a[1],a[2]]}));iso.onR=brush(iso.onR,a=>({k:'R',v:a[1],o:[a[1],a[2]]}));iso.onT=brush(iso.onT,a=>({k:'T',v:a[3],o:[a[1],a[2]]}));
iso.floorShadow=brush(iso.floorShadow,()=>({k:'T',v:0}));
const spot=(i=1)=>a=>({k:'card',v:a[i]+a[i+1]}),at=a=>({k:'card',v:near(a[1],a[2])}),grows=a=>({k:'lean',v:near(a[1],a[2]),y:a[2]}),flat=i=>a=>({k:'T',v:i<0?0:a[i]});
const KIT={ball:at,cush:at,bush:at,flower:at,sock:at,teddy:at,leaf:grows,frond:grows,
  vase:spot(),mug:spot(),frame:spot(),lamp:spot(),wrap:spot(),palm:spot(),tree:spot(),pot:spot(),parasol:spot(),lantern:spot(),
  flat:flat(3),plate:flat(3),paper:flat(3),spilt:flat(3),crumbs:flat(6),bed:flat(-1),rug:flat(-1),quad:flat(-1),
  cyl:a=>{const[,x,y,z,r0,h,r1=r0]=a;return Math.max(r0,r1)<.15?{k:'card',v:x+y}:{k:'cyl',a:[x,y,z,r0,h,r1],top:z+h}},
  prism:a=>({k:'prism',a:[a[1],a[2],a[3],(a[4]||{}).taper||0],top:a[2]+a[3]})};
/* to be called after kit.js and again after furn-a.js, which adds some of its own */
const known=new Set();
function listen(){for(const k in KIT)if(SN.kit[k]&&!known.has(k)){known.add(k);SN.kit[k]=brush(SN.kit[k],KIT[k])}}

/* ---------- surfaces ---------- */
/* each: polygons of [X,Y,D], a little larger than the thing, so that its outline has room. b: [l,t,r,b] of what was really painted */
const sheet=(f,[l,t,r,b])=>[[[l,t],[r,t],[r,b],[l,b]].map(p=>[...p,f(...p)])];
function boxFaces([x,y,z,w,d,h],b){const B=pic(x,y,z+h),R1=pic(x+w,y,z+h),N1=pic(x+w,y+d,z+h),L1=pic(x,y+d,z+h),R0=pic(x+w,y,z),N0=pic(x+w,y+d,z),L0=pic(x,y+d,z);
  const m=v=>Math.max(.7,v),ml=m(L1[0]-b[0]),mr=m(b[2]-R1[0]),mt=m(B[1]-b[1]),mb=m(b[3]-N0[1]);
  L1[0]-=ml;L0[0]-=ml;L1[1]+=ml/2-mt;L0[1]+=mb-ml/2;R1[0]+=mr;R0[0]+=mr;R1[1]+=mr/2-mt;R0[1]+=mb-mr/2;B[1]-=mt;N0[1]+=mb;
  const lay=(f,l)=>l.map(p=>[p[0],p[1],f(p[0],p[1])]);return[lay(on.L(y+d),[L1,N1,N0,L0]),lay(on.R(x+w),[N1,R1,R0,N0]),lay(on.T(z+h),[B,R1,N1,L1])]}
function cylFaces([x,y,z,r0,h,r1]){const n=8,rim=(r,z,i)=>{const a=Math.PI*(i/n)-Math.PI/4,q=[x+Math.cos(a)*r,y+Math.sin(a)*r],p=pic(...q,z);return[...p,depth(q[0]+q[1],z)]},out=[];
  for(let i=0;i<n;i++)out.push([rim(r1+.03,z+h,i),rim(r1+.03,z+h,i+1),rim(r0+.03,z-.8,i+1),rim(r0+.03,z-.8,i)]);
  const top=[];for(let i=0;i<16;i++){const a=i/16*TAU,q=[x+Math.cos(a)*(r1+.04),y+Math.sin(a)*(r1+.04)];top.push([...pic(...q,z+h),depth(q[0]+q[1],z+h)])}out.push(top);return out}
function prismFaces([plan,z,h,taper]){const n=plan.length,mx=plan.reduce((s,p)=>s+p[0],0)/n,my=plan.reduce((s,p)=>s+p[1],0)/n,k=1-taper;let A=0;plan.forEach((p,i)=>{const q=plan[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]});
  const put=(p,s,z)=>{const dx=(p[0]-mx)*s,dy=(p[1]-my)*s,l=Math.hypot(dx,dy)||1,q=[mx+dx+dx/l*.03,my+dy+dy/l*.03];return[...pic(...q,z),depth(q[0]+q[1],z)]},out=[];
  for(let i=0;i<n;i++){const a=plan[i],b=plan[(i+1)%n],s=A<0?-1:1;if(((b[1]-a[1])-(b[0]-a[0]))*s>0)out.push([put(a,1,z+h),put(b,1,z+h),put(b,k,z-.6),put(a,k,z-.6)])}
  out.push(plan.map(p=>put(p,1,z+h)));return out}
const faces=(d,b)=>{if(d.k==='raw')d=settle(d);return d.k==='box'?boxFaces(d.a,b):d.k==='cyl'?cylFaces(d.a):d.k==='prism'?prismFaces(d.a):sheet(d.k==='lean'?on.lean(d.v,d.y):on[d.k](d.v),b)};

/* ---------- recording ---------- */
const PEN=['fill','stroke','fillRect','strokeRect','drawImage','clearRect'],own=CanvasRenderingContext2D.prototype;let board=null;
function context(){if(!board){board=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    for(const k of PEN){const f=own[k];board[k]=function(...a){if(R){stroke();if(R.only!==R.at-1)return}f.apply(this,a)}}}return board}
/* paint(x) draws round 0,0 inside [l,t,r,b] units; q pixels per unit. -> [{faces, img: ImageData, x,y: unit of its first pixel, q}] */
function record(paint,[l,t,r,b],q){const x=context(),W=Math.ceil((r-l)*q),H=Math.ceil((b-t)*q),out=[];if(x.canvas.width<W||x.canvas.height<H){x.canvas.width=Math.max(W,x.canvas.width);x.canvas.height=Math.max(H,x.canvas.height)}
  R={list:[],only:-1,at:0,d:null};const run=()=>{R.at=0;R.d=null;pts=[];last.length=0;x.save();x.setTransform(q,0,0,q,-l*q,-t*q);x.beginPath();x.rect(l,t,r-l,b-t);x.clip();paint(x);x.restore()};
  try{run();const list=R.list;for(let i=0;i<list.length;i++){x.setTransform(1,0,0,1,0,0);own.clearRect.call(x,0,0,W,H);R.only=i;run();
      const k=x.getImageData(0,0,W,H),v=new Uint32Array(k.data.buffer);let a=W,e=-1,c=H,g=-1;for(let j=0,n=0;j<H;j++)for(let u=0;u<W;u++,n++)if(v[n]){if(u<a)a=u;if(u>e)e=u;if(j<c)c=j;g=j}
      if(e<0)continue;const img=new ImageData(e-a+1,g-c+1);for(let j=c;j<=g;j++)img.data.set(k.data.subarray((j*W+a)*4,(j*W+e+1)*4),(j-c)*(e-a+1)*4);
      const X=l+a/q,Y=t+c/q;out.push({img,q,x:X,y:Y,k:list[i].k,faces:faces(list[i],[X,Y,X+img.width/q,Y+img.height/q])})}}
  finally{R=null;inside=0}
  return out}
/* the board can be large: give it back once everything is painted */
const rest=()=>{if(board)board.canvas.width=board.canvas.height=1};

SN.layers={record,group,listen,depth,on,rest};
})(globalThis.SN=globalThis.SN||{});
