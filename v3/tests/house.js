/* The map and the levels: nothing overlaps, everything is reached, everything is seen and can be tapped. node tests/house.js [map] */
'use strict';
const SN=require('./load.js')(),H=SN.house,N=SN.nav,bad=[],P=SN.P,{W,D}=H;
/* ---------- rooms and furniture ---------- */
const room=new Map(),own=new Map(),key=(x,y)=>x+','+y;
for(const r of H.rooms)for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++){if(room.has(key(x,y)))bad.push('rooms '+r.id+' and '+room.get(key(x,y))+' overlap at '+key(x,y));if(x<0||y<0||x>=W||y>=D)bad.push(r.id+' leaves the house');room.set(key(x,y),r.id)}
for(const o of H.f){if(H.byId[o.id]!==o)bad.push(o.id+' twice');for(let y=o.y;y<o.y+o.d;y++)for(let x=o.x;x<o.x+o.w;x++){if(own.has(key(x,y)))bad.push(o.id+' stands in '+own.get(key(x,y)));if(!room.has(key(x,y)))bad.push(o.id+' stands outside at '+key(x,y));own.set(key(x,y),o.id)}
  if((o.w+o.d)*24*.84<40)bad.push(o.id+' is narrower than 40 px')
  if(o.h>58&&o.x>0&&o.y>0&&!/plant|coatstand/.test(o.kind))bad.push(o.id+' is taller than 58 in the middle of the house')}
/* no kerb runs through a piece */
for(const[a,l,p,q]of H.low)for(const o of H.f)if(a==='x'?o.x<l&&o.x+o.w>l&&o.y<q&&o.y+o.d>p:o.y<l&&o.y+o.d>l&&o.x<q&&o.x+o.w>p)bad.push('a kerb runs through '+o.id);
/* ---------- everything is reached ---------- */
const reach=(c,what)=>{if(!N.free(...c))bad.push(what+' '+c+' is taken');else if(N.dist([12,11],c)===Infinity)bad.push(what+' '+c+' cannot be reached')};
for(let y=0;y<D;y++)for(let x=0;x<W;x++)if(N.free(x,y))reach([x,y],'cell');
for(const o of H.f){for(const c of o.use){reach(c,o.id+': use');const dx=Math.max(o.x-c[0]-1,c[0]-o.x-o.w,0),dy=Math.max(o.y-c[1]-1,c[1]-o.y-o.d,0);if(dx+dy>0)bad.push(o.id+': use '+c+' is not next to it')}
  if(o.mess&&!o.use.length)bad.push(o.id+' gets dirty, but nobody can stand at it');
  for(const s of o.seats){reach(s.from,o.id+': seat from');if(s.x<o.x||s.y<o.y||s.x>o.x+o.w||s.y>o.y+o.d)bad.push(o.id+': seat outside');if(Math.hypot(s.x-s.from[0]-.5,s.y-s.from[1]-.5)>2.6)bad.push(o.id+': a long hop to the seat')}}
for(const c of H.stroll)reach(c,'stroll');
/* ---------- the levels ---------- */
const hidden=c=>H.hidden(...c);
const kinds=new Set(H.f.map(o=>o.id));
for(const id of SN.levels.order){const L=SN.levels[id],l=Object.entries(L.floor).flatMap(([k,v])=>v.map(c=>({k,c})));
  for(const m of l){reach(m.c,id+': '+m.k);const h=hidden(m.c);if(h>.4)bad.push(`${id}: ${m.k} ${m.c} is ${Math.round(h*100)}% hidden`)}
  for(let i=0;i<l.length;i++)for(let j=0;j<i;j++){const a=P(...l[i].c),b=P(...l[j].c),d=Math.hypot(a[0]-b[0],a[1]-b[1])*.84;if(d<40)bad.push(`${id}: ${l[i].k} ${l[i].c} and ${l[j].k} ${l[j].c} lie only ${d.toFixed(0)} px apart`)}
  for(const d of L.dirty)if(!kinds.has(d)||!H.byId[d].mess)bad.push(id+': '+d+' cannot be dirty');
  for(const w in L.ideas){if(!L.cast.includes(w))bad.push(id+': '+w+' is not there');for(const i of L.ideas[w])if(typeof i==='string'?!H.byId[i]||!H.byId[i].mess:!(i.k in L.floor))bad.push(id+': idea '+JSON.stringify(i))}
  reach(L.start,id+': start');const n=l.length+L.dirty.length;if(n!=={l1:15,l2:25,l3:32}[id])bad.push(id+' has '+n+' messes')}
for(const c of H.stroll){const h=hidden(c);if(h>.4)bad.push('stroll '+c+' is hidden: a mess dropped there would not be seen')}
/* ---------- the paths ---------- */
{const R=SN.rng(5),free=[];for(let y=0;y<D;y++)for(let x=0;x<W;x++)if(N.free(x,y))free.push([x,y]);
  for(let i=0;i<400;i++){const a=free[R()*free.length|0],b=free[R()*free.length|0],p=N.path(a,b);if(!p){bad.push('no path '+a+' -> '+b);continue}let c=a,len=0;
    for(const q of p){const n=Math.ceil(Math.hypot(q[0]-c[0],q[1]-c[1])*10);for(let j=0;j<=n;j++){const x=c[0]+.5+(q[0]-c[0])*j/n,y=c[1]+.5+(q[1]-c[1])*j/n;if(!N.free(x,y))bad.push(`the path ${a} -> ${b} runs through ${own.get(key(Math.floor(x),Math.floor(y)))||'nothing'}`)}len+=Math.hypot(q[0]-c[0],q[1]-c[1]);c=q}
    if(p.length&&String(p.at(-1))!==String(b))bad.push('path ends elsewhere');if(len>N.dist(a,b)*1.004+.01)bad.push('smoothing made the path longer')}}
if(process.argv[2]==='map')for(let y=0;y<D;y++){let s=String(y).padStart(2)+' ';for(let x=0;x<W;x++)s+=' '+(own.has(key(x,y))?own.get(key(x,y))[0]:!room.has(key(x,y))?' ':hidden([x,y])>.4?'-':'.');console.log(s)}
if(bad.length){console.error('house: FAILED\n  '+[...new Set(bad)].join('\n  '));process.exit(1)}
console.log(`house: ok, ${H.f.length} pieces, ${[...room.keys()].filter(k=>!own.has(k)).length} free cells, all of them reached`);
