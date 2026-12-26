/* Rooms, walking, free spots. Knows the layout of a place (ARCHITECTURE 3) and nothing else.
   A room is entered through one of its doors; whatever has no door (halls, ladders, stairs) is
   "corridor": there people walk along the links, and may join a link anywhere, not only at its ends. */
(function(SN){'use strict';
const hyp=Math.hypot, cache=new WeakMap();

/* everything about a place that never changes, worked out once */
function plan(P){let G=cache.get(P);if(G&&G.nodes===P.nodes&&G.links===P.links&&G.doors===P.doors)return G;
  const ids=Object.keys(P.nodes),N=ids.length,at=ids.map(k=>P.nodes[k]),ix={};ids.forEach((k,i)=>ix[k]=i);
  const D=at.map((_,i)=>at.map((_,j)=>i===j?0:Infinity)),nx=at.map(()=>at.map(()=>-1)),kind=at.map(()=>at.map(()=>null));
  const links=P.links.map(l=>({a:ix[l[0]],b:ix[l[1]],kind:l[2]||'hall'}));
  for(const l of links){const d=hyp(at[l.a][0]-at[l.b][0],at[l.a][1]-at[l.b][1])*cost(l.kind);
    if(d<D[l.a][l.b]){D[l.a][l.b]=D[l.b][l.a]=d;nx[l.a][l.b]=l.b;nx[l.b][l.a]=l.a;kind[l.a][l.b]=kind[l.b][l.a]=l.kind}}
  for(let k=0;k<N;k++)for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(D[i][k]+D[k][j]<D[i][j]-1e-9){D[i][j]=D[i][k]+D[k][j];nx[i][j]=nx[i][k]}
  const doors={};for(const d of P.doors)(doors[d.room]=doors[d.room]||[]).push({x:d.at[0],y:d.at[1],n:ix[d.node]});
  const rooms={};for(const r of P.rooms)rooms[r.id]=r;
  G={nodes:P.nodes,links:P.links,doors:P.doors,at,D,nx,kind,seg:links,door:doors,rooms};cache.set(P,G);return G}
/* halls and stairs are for hurrying, ladders are not: how much longer a unit takes than on a room's floor */
const cost=k=>k==='ladder'?1/SN.tune.ladder:k==='hall'?1/SN.tune.hall:1;

const room=(P,x,y)=>{for(const r of P.rooms)if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return r.id;return'hall'};
const def=(P,id)=>plan(P).rooms[id]||null;

/* the nearest point of the corridor network */
function onLink(G,x,y){let best=null,bd=Infinity;
  for(const s of G.seg){const[ax,ay]=G.at[s.a],[bx,by]=G.at[s.b],l=(bx-ax)**2+(by-ay)**2,t=l?SN.clamp(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l,0,1):0,px=ax+(bx-ax)*t,py=ay+(by-ay)*t,d=hyp(px-x,py-y);
    if(d<bd-1e-6){bd=d;best={x:px,y:py,s}}}
  if(!best&&G.at.length)best={x:G.at[0][0],y:G.at[0][1],s:{a:0,b:0,kind:'hall'}};
  return best}
/* ways from a point into the network: through each door, or along the link it stands on */
function ways(G,p,rm){const d=G.door[rm];
  if(d)return d.map(o=>({n:o.n,c:hyp(o.x-p.x,o.y-p.y)+hyp(G.at[o.n][0]-o.x,G.at[o.n][1]-o.y),via:o,kind:null}));
  const o=onLink(G,p.x,p.y);if(!o)return[];
  const c=hyp(o.x-p.x,o.y-p.y),via=c>3?o:null;
  return[...new Set([o.s.a,o.s.b])].map(n=>({n,c:c+hyp(G.at[n][0]-o.x,G.at[n][1]-o.y)*cost(o.s.kind),via,kind:o.s.kind,s:o.s}))}

/* the way from a to b as points to walk through; `link` says how the last leg to that point is walked:
   'hall', 'ladder', or nothing inside a room */
function route(P,a,b){const G=plan(P),ra=room(P,a.x,a.y),rb=room(P,b.x,b.y),end={x:b.x,y:b.y};
  if(ra===rb&&G.door[ra])return[end];
  const A=ways(G,a,ra),B=ways(G,b,rb);let best=null,bc=Infinity;
  if(A.length&&B.length&&A[0].s&&A[0].s===B[0].s){if(A[0].s.kind)end.link=A[0].s.kind;return[end]} // same corridor
  for(const p of A)for(const q of B){const c=p.c+G.D[p.n][q.n]+q.c;if(c<bc-1e-9){bc=c;best=[p,q]}}
  if(!best)return[end];
  const[p,q]=best,out=[];let x=a.x,y=a.y;
  const add=(X,Y,link)=>{if(hyp(X-x,Y-y)<.5)return;out.push(link?{x:X,y:Y,link}:{x:X,y:Y});x=X;y=Y};
  if(p.via)add(p.via.x,p.via.y);
  add(G.at[p.n][0],G.at[p.n][1],p.kind);
  for(let i=p.n;i!==q.n;){const j=G.nx[i][q.n];add(G.at[j][0],G.at[j][1],G.kind[i][j]);i=j}
  if(q.via)add(q.via.x,q.via.y,q.kind);
  if(q.kind&&!q.via)end.link=q.kind;
  if(hyp(end.x-x,end.y-y)>=.5||!out.length)out.push(end);
  return out}
/* length of that way; a ladder counts for as long as it takes */
const dist=(P,a,b)=>{let d=0,x=a.x,y=a.y;for(const q of route(P,a,b)){d+=hyp(q.x-x,q.y-y)*cost(q.link);x=q.x;y=q.y}return d};

/* the nearest point where feet may stand: for taps on the empty floor */
function floor(P,x,y){const G=plan(P),id=room(P,x,y),r=G.rooms[id];
  if(r&&G.door[id])return{x:SN.clamp(x,r.x+12,r.x+r.w-12),y:SN.clamp(y,r.floor[0]+2,r.floor[1])};
  const o=onLink(G,x,y);return o?{x:o.x,y:o.y}:{x,y}}
/* a random point on the floor of a room */
function anywhere(S,id){const r=def(S.P,id);if(!r)return null;
  let x=r.x+18+S.rnd()*(r.w-36);
  if(r.out)for(const h of S.P.hedge||[])if(Math.abs(x-h.x)<26)x=h.x+(x<h.x&&h.x-26>r.x+10||h.x+26>r.x+r.w-10?-26:26);   // nobody strolls where a camera rises
  return{x,y:SN.lerp(r.floor[0]+8,r.floor[1]-2,S.rnd()),room:id}}

/* rooms in use today, and rooms that shone a moment ago */
const open=(S,id)=>!S.only||S.only.includes(id);
const calm=(S,id)=>{const r=S.rooms[id];return!!r&&S.now-r.shineAt<SN.tune.shine.calm};
const taken=(S,x,y,m)=>{for(const i of S.items)if(Math.abs(i.x-x)<m&&Math.abs(i.y-y)<m)return true;for(const i of S.pops)if(Math.abs(i.x-x)<m&&Math.abs(i.y-y)<m)return true;return false};

/* Trouble gathers: today's busy rooms (S.busy) get most of it, and nothing falls out of doors unless
   somebody is there to drop it. Otherwise a day is nothing but walking.
   a free spot or null. near: somebody or something it should lie close to. force: a shining room is no excuse */
function spot(S,near,rm,force){const n=S.n;let f=[];
  for(const s of S.P.spots)if((rm?s[2]===rm:open(S,s[2]))&&(force||!calm(S,s[2]))&&!taken(S,s[0],s[1],18)&&hyp(s[0]-n.x,s[1]-n.y)>16)f.push(s);
  if(!f.length)return null;
  if(!rm&&!near){const G=plan(S.P),inn=f.filter(s=>!G.rooms[s[2]].out),hot=S.busy&&S.rnd()<SN.tune.busy.share?inn.filter(s=>S.busy.includes(s[2])):[];f=hot.length?hot:inn.length?inn:f}
  if(near){const r=room(S.P,near.x,near.y),d=s=>hyp(s[0]-near.x,s[1]-near.y)+(s[2]===r?0:200);f=f.map(s=>[d(s),s]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(e=>e[1])}
  const s=f[Math.floor(S.rnd()*f.length)];return{x:s[0],y:s[1],room:s[2]}}

SN.world={room,def,route,dist,floor,anywhere,spot,open,calm,plan};
})(globalThis.SN=globalThis.SN||{});
