/* The maps and the levels: nothing overlaps, everything is reached, everything is seen and can be tapped. node tests/house.js [map|all]
   all: with the houses that are not out yet */
'use strict';
const load=require('./load.js'),SN=process.argv[2]==='all'?load.all():load.all(5),N=SN.nav,bad=[],P=SN.P,key=(x,y)=>x+','+y,said=[];
/* how much of a piece stands behind others: points of its outline against everything in front of it. Of legs and rails one sees through half */
const THIN=/table|chair|iron|crib|plant|stand|rail|rack|cage|lounger|stool|tray/;
function outline(o){const l=[];for(let u=.1;u<1;u+=.2)for(let v=.1;v<1;v+=.2)l.push(P(o.x+o.w*u,o.y+o.d*v,o.h));for(let u=.1;u<1;u+=.2)for(let z=.15;z<1;z+=.3)l.push(P(o.x+o.w*u,o.y+o.d,o.h*z),P(o.x+o.w,o.y+o.d*u,o.h*z));return l}
function behind(H,o){let n=0;const pts=outline(o);for(const[X,Y]of pts)for(const q of H.f){if(q===o||q.open||!(o.x+o.w<=q.x||o.y+o.d<=q.y)||q.x+q.w<=o.x||q.y+q.d<=o.y)continue;const h=q.h*(THIN.test(q.kind)?.5:1),l=(q.x-q.y-q.d)*24,r=(q.x+q.w-q.y)*24,b=(q.x-q.y)*24,f=(q.x+q.w-q.y-q.d)*24;if(X<l||X>r)continue;
    if(Y>(q.x+q.y)*12+Math.abs(X-b)*.5-h&&Y<(q.x+q.w+q.y+q.d)*12-Math.abs(X-f)*.5){n++;break}}return n/pts.length}

for(const house of Object.keys(SN.houses.byId)){const H=SN.at(house),{W,D}=H,no=t=>bad.push(house+': '+t);
/* ---------- rooms and furniture ---------- */
const room=new Map(),own=new Map();
for(const r of H.rooms)for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++){if(room.has(key(x,y)))no('rooms '+r.id+' and '+room.get(key(x,y))+' overlap at '+key(x,y));if(x<0||y<0||x>=W||y>=D)no(r.id+' leaves the house');room.set(key(x,y),r.id)}
for(const o of H.f){if(H.byId[o.id]!==o)no(o.id+' twice');if(o.open){if(!o.use.length)no(o.id+': nobody can stand at it');continue}
  for(let y=o.y;y<o.y+o.d;y++)for(let x=o.x;x<o.x+o.w;x++){if(own.has(key(x,y)))no(o.id+' stands in '+own.get(key(x,y)));if(!room.has(key(x,y)))no(o.id+' stands outside at '+key(x,y));own.set(key(x,y),o.id)}
  if((o.w+o.d)*24*.84<40)no(o.id+' is narrower than 40 px');
  if(o.h>58&&o.x>0&&o.y>0&&!/plant|coatstand/.test(o.kind))no(o.id+' is taller than 58 in the middle of the house');
  /* a bin she finds by herself */
  if(o.kind!=='bin'&&(o.mess||o.use.length)){const b=behind(H,o);if(b>.55)no(`${o.id} is ${Math.round(b*100)}% hidden`)}}
/* no kerb runs through a piece */
for(const[a,l,p,q]of H.low)for(const o of H.f)if(!o.open&&(a==='x'?o.x<l&&o.x+o.w>l&&o.y<q&&o.y+o.d>p:o.y<l&&o.y+o.d>l&&o.x<q&&o.x+o.w>p))no('a kerb runs through '+o.id);
/* ---------- everything is reached ---------- */
const reach=(c,what)=>{if(!N.free(...c))no(what+' '+c+' is taken');else if(N.dist(H.stroll[0],c)===Infinity)no(what+' '+c+' cannot be reached')};
for(let y=0;y<D;y++)for(let x=0;x<W;x++)if(N.free(x,y))reach([x,y],'cell');
for(const o of H.f){for(const c of o.use){reach(c,o.id+': use');const dx=Math.max(o.x-c[0]-1,c[0]-o.x-o.w,0),dy=Math.max(o.y-c[1]-1,c[1]-o.y-o.d,0);if(!o.open&&dx+dy>0||dx+dy>1)no(o.id+': use '+c+' is not next to it');
    for(const[a,l,p,q]of o.open?[]:H.low){if(a==='x'&&c[1]>=p&&c[1]<q&&(c[0]+1===l&&o.x>=l||c[0]===l&&o.x+o.w<=l)||a==='y'&&c[0]>=p&&c[0]<q&&(c[1]+1===l&&o.y>=l||c[1]===l&&o.y+o.d<=l))no(o.id+': a kerb between it and '+c)}}
  if(o.mess&&!o.use.length)no(o.id+' gets dirty, but nobody can stand at it');
  for(const s of o.seats){reach(s.from,o.id+': seat from');if(s.x<o.x||s.y<o.y||s.x>o.x+o.w||s.y>o.y+o.d)no(o.id+': seat outside');if(Math.hypot(s.x-s.from[0]-.5,s.y-s.from[1]-.5)>2.6)no(o.id+': a long hop to the seat')}}
for(const c of H.stroll){reach(c,'stroll');const h=H.hidden(...c);if(h>.4)no('stroll '+c+' is hidden: a mess dropped there would not be seen')}
for(const v of H.views)reach(v.cell,'view');
if(H.dock){reach(H.dock,'dock');if(H.hidden(...H.dock)>.4)no('the dock of the robot is hidden')}
for(const l of[H.family,H.pets])for(const w in l){const h=l[w].home;if(typeof h!=='string')reach(h,'home of '+w);else if(!H.byId[h])no('no '+h+' for '+w)}
for(const k of['mess','seats'])for(const id in H[k])if(!H.byId[id])no(k+' of a thing that is not there: '+id);
for(const b of H.babies)if(!H.byId[b.crib])no('no crib for '+b.id);
for(const s in H.drips){if(s!=='roof'&&!H.byId[s])no('nothing there that leaks: '+s);reach(H.drips[s].near,'drip');for(const r of H.drips[s].rooms||[])if(!H.rooms.some(q=>q.id===r))no(s+': no room '+r)}
for(const id of H.song||[])if(!H.byId[id]||!H.byId[id].mess)no(id+' cannot be shaken crooked');
/* ---------- the levels ---------- */
for(const id in SN.levels){const L=SN.levels[id];if(L.house!==house)continue;const no=t=>bad.push(id+': '+t),l=Object.entries(L.floor).flatMap(([k,v])=>v.map(c=>({k,c}))).concat(L.hunt?L.hunt.clues.map(c=>({k:'clue',c})):[]),here=[...L.cast,...L.guests||[]];
  if(SN.houses.of(id)!==house)no('belongs to '+SN.houses.of(id));
  for(const m of l){reach(m.c,id+': '+m.k);const h=H.hidden(...m.c);if(h>.4)no(`${m.k} ${m.c} is ${Math.round(h*100)}% hidden`)}
  for(let i=0;i<l.length;i++)for(let j=0;j<i;j++){const a=P(...l[i].c),b=P(...l[j].c),d=Math.hypot(a[0]-b[0],a[1]-b[1])*.84;if(d<40)no(`${l[i].k} ${l[i].c} and ${l[j].k} ${l[j].c} lie only ${d.toFixed(0)} px apart`)}
  for(const d of L.dirty)if(!H.byId[d]||!H.byId[d].mess)no(d+' cannot be dirty');
  for(const w of L.cast)if(!H.family[w])no(w+' does not live here');
  for(const w of L.guests||[]){if(!H.guests[w])no('no guest '+w);else reach(H.guests[w].home,id+': home of '+w)}for(const w of L.pets)if(!H.pets[w])no('no pet '+w);
  for(const w in L.ideas){if(!here.includes(w))no(w+' is not there');for(const i of L.ideas[w])if(typeof i==='string'?!H.byId[i]||!H.byId[i].mess:!(i.k in SN.tune.floor||i.k==='song'&&H.song))no('idea '+JSON.stringify(i))}
  for(const[,a,b]of L.fights)if(!H.family[a].kid||!H.family[b].kid||!here.includes(a)||!here.includes(b))no('a quarrel of '+a+' and '+b);
  for(const[,s]of L.leaks)if(!SN.tune.leaks[s]||!H.drips[s])no('nothing leaks at '+s);
  for(const[,k,p]of L.calls){if(!SN.tune.calls[k])no('no call '+k);if(H.byId[p]&&!H.byId[p].use.length)no(k+' at '+p+', and nobody can stand at it');if(!H.byId[p]&&!here.includes(p))no('call '+k+' at '+p);if(k==='dog'&&!L.pets.length)no('a dog wants out, and there is none')}
  for(const[,k,w,v]of L.wishes||[]){const d=SN.tune.wishes[k];if(k==='claim'){if(!here.includes(w)||!H.byId[SN.tune.haul.parcel.to[v]])no('claim of '+w);continue}if(!d||!H.byId[d.from]||d.via&&!H.byId[d.via]||(d.to?w!==d.to||!H.byId[w]:!here.includes(w)))no('wish '+k+' of '+w)}
  if(L.sleep&&!L.cast.includes(L.sleep))no(L.sleep+' walks in his sleep and is not there');
  for(const[,w]of L.runs||[])if(!SN.tune.runners[w]||!L.pets.includes(w)||!H.byId[SN.tune.runners[w].home])no('nothing runs: '+w);
  /* the courier comes from outside; a door in the middle of the plan is a lift, and who rings there must be a guest */
  {const bells=L.calls.filter(c=>c[1]==='bell').length;if(bells&&H.byId.door.x<H.W-1&&(L.guests||[]).length<bells)no('a doorbell without a guest to let in')}
  /* what is new in the houses 5 to 8 */
  for(const k in L.floor)if(!SN.tune.floor[k])no('nothing known of '+k);
  if(L.floor.parcel){for(const p of SN.tune.haul.parcel.to)if(!H.byId[p])no('no rack '+p);for(let v=0;v<3;v++)if((L.wishes||[]).filter(w=>w[1]==='claim'&&w[3]===v).length>L.floor.parcel.filter((_,i)=>i%3===v).length)no('more guests than parcels of mark '+v)}
  for(const k in L.tail||{})if(!SN.tune.tail[k]||SN.tune.tail[k].to!==L.tail[k]||!H.byId[L.tail[k]])no('nowhere to lead '+k);
  for(const[,to,n]of L.waves||[])if(!/^[NESW]$/.test(to)||!(n>0))no('a wave to '+to);
  if(L.veil)for(const id of[...L.veil.lamps,...L.veil.lit])if(!H.byId[id]||!L.veil.lamps.includes(id))no('no lamp '+id);
  for(const[,id]of L.gates||[]){if(!H.rooms.some(r=>r.id===id))no('no gangway '+id);for(const m of l)if(N.room(...m.c)===id)no(m.k+' lies on the gangway');for(const o of H.f)if(N.room(o.x,o.y)===id)no(o.id+' stands on the gangway')}
  if(L.gates){const w=n=>H.f.filter(o=>o.kind==='bin'&&o.use.some(c=>N.part(...c)===n)).length;for(const[,id]of L.gates)N.gate(id,0);const n=N.parts();for(let i=1;i<=n;i++)if(!w(i))no('no bin on one side of the gangway');N.restore()}
  if(L.drift){const s=require('fs').readFileSync(load.ROOT+'/js/houses/'+house+'/shell.js','utf8'),m=/drift=\{z:WL,line:(\[\[.*?\]\])\}/.exec(s);if(!m||JSON.stringify(eval(m[1]))!==JSON.stringify(L.drift.path))no('the line of shell.js is another one');
    /* where the net does not reach, the river soon brings it nearer; nothing swims through ship or barge */
    const p=L.drift.path;let far=0,most=0;for(let i=0;i<2*p.length;i++){const a=p[i%p.length],b=p[(i+1)%p.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let u=0;u<len;u+=.05){const x=a[0]+(b[0]-a[0])*u/len,y=a[1]+(b[1]-a[1])*u/len;let d=99;for(let gy=0;gy<D;gy++)for(let gx=0;gx<W;gx++)if(N.free(gx,gy)&&[[1,0],[-1,0],[0,1],[0,-1]].some(q=>!N.room(gx+q[0],gy+q[1])))d=Math.min(d,Math.hypot(gx+.5-x,gy+.5-y));far=d>SN.tune.haul.letter.net?far+.05:0;most=Math.max(most,far);if(N.free(x,y))no('a letter lies on the deck at '+x+','+y)}}
    if(most/L.drift.speed>5)no('letters stay out of reach for '+(most/L.drift.speed).toFixed(1)+' s')}
  if(L.hunt){if(!L.hunt.places.includes(L.hunt.at)||new Set(L.hunt.places).size!==1+SN.tune.hunt.gone.reduce((a,b)=>a+b))no('the clues do not leave one place');for(const p of L.hunt.places)if(!H.byId[p]||!H.byId[p].use.length||L.dirty.includes(p)||Object.values(L.ideas).flat().includes(p))no('the hare cannot sit in '+p)}
  for(const[g,n]of L.orders||[]){const all=l.filter(m=>SN.tune.floor[m.k].group===g).length+L.dirty.filter(d=>H.byId[d].mess.group===g).length;if(all<n)no('an order of '+n+' '+g+', and there are '+all)}
  if(L.orders&&(!H.byId[L.chest]||L.dirty.includes(L.chest)))no('no place for the chest');
  for(const w of L.help)if(!H.family[w].kid||!L.cast.includes(w))no(w+' cannot help');
  for(const k of['calls','wishes','runs','leaks','fights','waves','gates'])for(let i=1;i<(L[k]||[]).length;i++)if(L[k][i][0]<L[k][i-1][0])no(k+' are not in order');
  if(L.perfect*2>L.limit)no('the limit is less than twice the perfect time');
  reach(L.start,id+': start')}
/* ---------- the paths ---------- */
{const R=SN.rng(5),free=[];for(let y=0;y<D;y++)for(let x=0;x<W;x++)if(N.free(x,y))free.push([x,y]);
  for(let i=0;i<400;i++){const a=free[R()*free.length|0],b=free[R()*free.length|0],p=N.path(a,b);if(!p){no('no path '+a+' -> '+b);continue}let c=a,len=0;
    for(const q of p){const n=Math.ceil(Math.hypot(q[0]-c[0],q[1]-c[1])*10);for(let j=0;j<=n;j++){const x=c[0]+.5+(q[0]-c[0])*j/n,y=c[1]+.5+(q[1]-c[1])*j/n;if(!N.free(x,y))no(`the path ${a} -> ${b} runs through ${own.get(key(Math.floor(x),Math.floor(y)))||'nothing'}`)}len+=Math.hypot(q[0]-c[0],q[1]-c[1]);c=q}
    if(p.length&&String(p.at(-1))!==String(b))no('path ends elsewhere');if(len>N.dist(a,b)*1.004+.01)no('smoothing made the path longer')}}
if(process.argv[2]==='map'){console.log(house);for(let y=0;y<D;y++){let s=String(y).padStart(2)+' ';for(let x=0;x<W;x++)s+=' '+(own.has(key(x,y))?own.get(key(x,y))[0]:!room.has(key(x,y))?' ':H.hidden(x,y)>.4?'-':'.');console.log(s)}}
said.push(`${house} ${H.f.length} pieces, ${[...room.keys()].filter(k=>!own.has(k)).length} free cells`)}
for(const id in SN.levels)if(!SN.houses.byId[SN.levels[id].house])bad.push(id+': no house');
if(bad.length){console.error('house: FAILED\n  '+[...new Set(bad)].join('\n  '));process.exit(1)}
console.log(`house: ok, ${said.join('; ')}, all of them reached; ${Object.keys(SN.levels).length} levels`);
